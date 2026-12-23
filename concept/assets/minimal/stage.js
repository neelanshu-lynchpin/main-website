// The scroll story: a chair comes apart, its worn part (red) is swapped, it goes back together,
// then a sofa, a leather chair and a workstation take its place. The capybara tests them all.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, ease, span, V, M, meshChair, sofa, leatherChair, workstation, gasLift, capybara } from './models.js';

/* ---------- the stage ---------- */
/* Renderer, light and floor, shared by the scroll story and the play section */
export function studio(canvas, fov) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .98;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, .1, 30);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .035).texture; scene.environmentIntensity = .5;
  const key = new THREE.DirectionalLight(0xfff6ea, 2.5); key.position.set(-2.2, 4.2, 2.6); key.castShadow = true; key.shadow.mapSize.setScalar(innerWidth < 820 ? 1024 : 2048); key.shadow.radius = 9; key.shadow.blurSamples = 20; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: .5, far: 11 });
  const rim = new THREE.DirectionalLight(0xffffff, 1.5); rim.position.set(3, 2.4, -3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(key, rim, floor);
  return { renderer, scene, camera, floor };
}

export function start({ canvas, section, beats, calm, onMove }) {
  const { min, max, abs, sin, cos, tan, PI } = Math, { renderer, scene, camera, floor } = studio(canvas, 26);

  const { root: chair, P } = meshChair();
  const wornMat = [M.satin.clone(), M.chrome.clone()], worn = gasLift(...wornMat); chair.add(worn);
  const RED = new THREE.Color(0xe3181f), base = wornMat.map((m) => m.color.clone());
  // The capybara rides the first chair, steps off while it is in pieces, and tries out everything after it
  const rider = capybara(true), helper = capybara(false); chair.add(rider.root, helper.root);
  const deskChair = meshChair().root, acts = [sofa(), leatherChair(), workstation(deskChair)], turn = [chair];
  const guests = [[acts[0].root, -.45, .44, .13], [acts[1].root, 0, .5, .03], [deskChair, 0, .525, -.02]].map(([o, x, y, z]) => { const c = capybara(true); c.root.position.set(x, y, z); o.add(c.root); return c; });
  guests[1].arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .55; });
  acts.forEach((a) => { a.root.visible = false; turn.push(a.root); }); scene.add(...turn);

  // Where each part of the chair goes when it comes apart
  const out = [[P.castors, 0, -.36, 0], [P.base, 0, -.24, 0], [P.lift, 0, -.03, 0], [worn, 0, -.03, 0], [P.mechanism, 0, .1, 0], [P.pan, 0, .19, 0], [P.seat, 0, .32, 0], [P.back, 0, .4, -.1], [P.arms[0], -.2, .24, 0], [P.arms[1], .2, .24, 0]].map(([o, x, y, z]) => ({ o, from: o.position.clone(), by: V(x, y, z) }));
  const YAW = [-.62, -.5, -.42, .42], look = V(0, .5, 0);

  let W = 0, H = 0, wide = true, now = 0, want = 0, px = 0, py = 0, seen = true, last = -1;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; wide = W / H > 1; renderer.setPixelRatio(min(devicePixelRatio, wide ? 2 : 2.2)); renderer.setSize(W, H, false); camera.aspect = W / H; last = -1; };
  const read = () => { const r = section.getBoundingClientRect(); want = clamp(-r.top / (r.height - innerHeight)) * (beats - 1); };
  addEventListener('resize', () => { size(); read(); }); addEventListener('scroll', read, { passive: true });
  if (!calm) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; } }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(section);

  let sx = 0, sy = 0, spin = 0, spinTo = 0;
  const seat = V(0, .525, -.02), floorAt = V(.84, 0, .1), floorNear = V(.6, 0, .34), beside = V(0, 0, 0), UP = V(0, 1, 0);
  function frame(ms) {
    requestAnimationFrame(frame); if (!seen || document.hidden) return;
    now += (want - now) * (calm ? 1 : .11); if (abs(want - now) < .0004) now = want; sx += (px - sx) * .05; sy += (py - sy) * .05;
    spin += (spinTo - spin) * .045; if (spinTo - spin < .003) spin = spinTo = 0;
    if (calm && now === last && !spin) return; last = now;
    const t = calm ? 0 : ms / 1000, b = now;
    // Beats: 0 whole, 1 apart, 2 one part red, 3 swapped and whole, 4 sofa, 5 leather, 6 workstation
    const apart = span(b, .25, 1) * (1 - span(b, 2.62, 3)), red = span(b, 1.4, 1.9), away = span(b, 2.05, 2.42), fresh = span(b, 2.22, 2.66);
    for (const { o, from, by } of out) o.position.copy(from).addScaledVector(by, apart);
    // The worn part goes to the capybara and the new one comes from him
    for (const [o, k] of [[worn, away], [P.lift, 1 - fresh]]) {
      const reach = (wide ? .8 : .56) * k, a = chair.rotation.y;
      o.position.x += reach * cos(a); o.position.z += reach * sin(a); o.position.y += sin(k * PI) * .16 + .1 * k; o.scale.setScalar(max(.001, 1 - ease((k - .7) / .3)));
    }
    worn.visible = away < .99; P.lift.visible = fresh > .01;
    wornMat.forEach((m, i) => { m.color.copy(base[i]).lerp(RED, red); m.metalness = (i ? 1 : .25) * (1 - red * .85); });

    const off = span(b, .22, .72) * (1 - span(b, 2.6, 2.98)), hop = sin(off * PI) * .16, face = chair.rotation.y; beside.copy(wide ? floorAt : floorNear).applyAxisAngle(UP, -face); // he stays put while the chair turns
    for (const c of [rider, helper]) { c.root.position.lerpVectors(seat, beside, off); c.root.position.y += hop; c.root.rotation.y = off * (-2 * PI - .5 - face); }
    rider.root.visible = off < .5; helper.root.visible = off >= .5;
    helper.arms[0].rotation.x = -1.5 * span(b, 1.35, 1.7) * (1 - span(b, 2.3, 2.6)) - 2.6 * span(b, 2.45, 2.7); // points at the red part, takes it, hands over a new one
    for (const c of [rider, helper, ...guests]) { c.head.rotation.y = sx * .9 + sin(t * .7) * .08; c.head.rotation.x = sy * .4 + sin(t * 1.1) * .03; c.body.scale.y = 1 + sin(t * 2.2) * .008; }

    // One piece leaves as the next arrives
    const show = [1 - span(b, 3.25, 3.64), span(b, 3.52, 3.96) * (1 - span(b, 4.25, 4.64)), span(b, 4.52, 4.96) * (1 - span(b, 5.25, 5.64)), span(b, 5.52, 5.96)];
    turn.forEach((o, i) => {
      const s = show[i], side = wide ? 3.3 : 2.3; o.visible = s > .002; if (!o.visible) return;
      const leaving = i < 3 && b > 3.3 + i ? 1 - s : 0, coming = i && b < 3 + i ? 1 - s : 0;
      o.position.set((coming + leaving) * side - (i ? 0 : (wide ? .36 : .28) * off), 0, 0); // in and out on the right, away from the words
      o.rotation.y = YAW[i] + (coming - leaving) * 1.1 + sx * .5 + sin(t * .35) * .06 + (i ? (b - 3 - i) * .35 : b * .5 - apart * .1 + spin);
      if (i) acts[i - 1].play(clamp((b - (2.5 + i)) / .5)) /* settled by the time its words are read */;
    });
    // Framing: each piece fills the space beside (laptop) or above (phone) its words
    const c = [.6, .6, .6, .6, .5, .6, .6], k = min(5, b | 0), m = ease(b - k), mix = (a) => a[k] + (a[k + 1] - a[k]) * m;
    const tall = mix([1.42, 1.42, 1.42, 1.42, 1.3, 1.5, 1.55]) + .56 * apart, broad = mix([.87, .87, .87, .87, 2.4, .87, 2.4]) + .6 * apart, half = tan(camera.fov * PI / 360);
    const free = wide ? { w: .58, h: min(.86, 1 - 200 / H) } : { w: .92, h: min(.54, 1 - 350 / H) }, dist = max(tall / free.h, broad / free.w / camera.aspect) / 2 / half;
    look.y = mix(c) - .04 * apart; camera.position.set(0, look.y + dist * (.2 - sy * .06), dist); camera.lookAt(look);
    camera.setViewOffset(W, H, wide ? -W * .2 : 0, wide ? -26 : H * (1 - free.h) / 2 - 72, W, H);
    floor.material.opacity = .2 - apart * .06;
    renderer.render(scene, camera); onMove?.(b);
  }
  size(); read(); now = want; requestAnimationFrame(frame);
  return { spin: () => { spinTo += PI * 4; } };
}
