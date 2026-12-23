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
  const { min, max, abs, sin, cos, tan, pow, PI } = Math, { renderer, scene, camera, floor } = studio(canvas, 26);

  const { root: chair, P } = meshChair();
  const wornMat = [M.satin.clone(), M.chrome.clone()], worn = gasLift(...wornMat); chair.add(worn);
  const RED = new THREE.Color(0xe3181f), base = wornMat.map((m) => m.color.clone());
  // The capybara rides the first chair, steps off while it is in pieces, and tries out everything after it
  const capy = capybara(true); chair.add(capy.root);
  const deskChair = meshChair().root, acts = [sofa(), leatherChair(), workstation(deskChair)], turn = [chair];
  const guests = [[acts[0].root, -.45, .447, .2], [acts[1].root, 0, .507, .1], [deskChair, 0, .53, .065]].map(([o, x, y, z]) => { const c = capybara(true); c.root.position.set(x, y, z); o.add(c.root); return c; });
  guests[1].arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .55; });
  acts.forEach((a) => { a.root.visible = false; turn.push(a.root); }); scene.add(...turn);

  // Where each part of the chair goes when it comes apart
  const out = [[P.castors, 0, -.25, 0], [P.base, 0, -.16, 0], [P.lift, 0, 0, 0], [worn, 0, 0, 0], [P.mechanism, 0, .1, 0], [P.pan, 0, .16, 0], [P.seat, 0, .25, 0], [P.back, 0, .31, -.08], [P.arms[0], -.15, .2, 0], [P.arms[1], .15, .2, 0]].map(([o, x, y, z]) => ({ o, from: o.position.clone(), by: V(x, y, z) }));
  const YAW = [-.62, -.5, -.42, .42], look = V(0, .5, 0);

  let slow = 0, sharp = 1, W = 0, H = 0, wide = true, now = 0, want = 0, px = 0, py = 0, seen = true, last = -1;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; wide = W / H > 1; renderer.setPixelRatio(min(devicePixelRatio, 2) * sharp); renderer.setSize(W, H, false); camera.aspect = W / H; last = -1; };
  const read = () => { const r = section.getBoundingClientRect(); want = clamp(-r.top / (r.height - innerHeight)) * (beats - 1); };
  addEventListener('resize', () => { size(); read(); }); addEventListener('scroll', read, { passive: true });
  if (!calm) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; } }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(section);

  let sx = 0, sy = 0, spin = 0, spinTo = 0, then = 0;
  const seat = V(0, .53, .065), floorAt = V(.84, 0, .1), floorNear = V(.62, 0, .34), front = V(0, 0, 0), beside = V(0, 0, 0), UP = V(0, 1, 0);
  function frame(ms) {
    requestAnimationFrame(frame); if (!seen || document.hidden || !W) return;
    const dt = min(.05, (ms - then) / 1000 || .016), soft = (rate) => 1 - Math.exp(-rate * dt); then = ms;
    // Follows the scroll gently, and never faster than the eye can: a hard flick still plays at a watchable pace
    if (calm) now = want; else { const step = (want - now) * soft(4.2), top = 1.15 * dt; now += min(top, max(-top, step)); if (abs(want - now) < .0004) now = want; }
    // A slower computer gets a slightly softer picture instead of a jerky one
    slow = dt > .038 && dt < .05 ? slow + 1 : max(0, slow - 1); if (slow > 40 && sharp > .5) { sharp -= .25; slow = 0; size(); }
    sx += (px - sx) * soft(2.4); sy += (py - sy) * soft(2.4);
    spin += min(3.4 * dt, (spinTo - spin) * soft(1.8)); if (spinTo - spin < .003) spin = spinTo = 0;
    if (calm && now === last && !spin) return; last = now;
    const t = calm ? 0 : ms / 1000, b = now;
    // Beats: 0 whole, 1 apart, 2 one part red, 3 swapped and whole, 4 sofa, 5 leather, 6 workstation
    const apart = span(b, .3, .95) * (1 - span(b, 2.55, 2.95)), red = span(b, 1.4, 1.9), away = span(b, 2.02, 2.36), fresh = span(b, 2.28, 2.62);
    for (const { o, from, by } of out) o.position.copy(from).addScaledVector(by, apart);
    // The worn part goes to the capybara and the new one comes from him
    for (const [o, k] of [[worn, away], [P.lift, 1 - fresh]]) {
      const reach = (wide ? .8 : .56) * k, a = chair.rotation.y;
      o.position.x += reach * cos(a); o.position.z += reach * sin(a); o.position.y += sin(k * PI) * .16 + .1 * k; o.scale.setScalar(max(.001, 1 - ease((k - .7) / .3)));
    }
    worn.visible = away < .99; P.lift.visible = fresh > .01;
    wornMat.forEach((m, i) => { m.color.copy(base[i]).lerp(RED, red); m.metalness = (i ? 1 : .25) * (1 - red * .85); });

    // He stands up, walks round the front of the chair to one side, and later walks back and sits down
    const off = span(b, .1, .8) * (1 - span(b, 2.72, 3.06)), face = chair.rotation.y, q = 1 - off;
    beside.copy(wide ? floorAt : floorNear).applyAxisAngle(UP, -face); front.set(beside.x * .5, seat.y * .35, seat.z + .85);
    capy.root.position.set(0, 0, 0).addScaledVector(seat, q * q).addScaledVector(front, 2 * q * off).addScaledVector(beside, off * off);
    capy.pose(span(off, .04, .5)); capy.root.position.y = max(0, seat.y * pow(1 - span(off, .06, .52), 1)) + abs(sin(off * PI * 5)) * .014 * span(off, .4, .55) * (1 - span(off, .85, 1)); // small steps once his feet are down
    capy.root.rotation.y = span(off, .35, 1) * (-.5 - face);
    capy.arms[0].rotation.x = -1.5 * span(b, 1.35, 1.75) * (1 - span(b, 2.3, 2.6)); // points at the red part, takes it, hands over a new one
    for (const c of [capy, ...guests]) { c.head.rotation.y = sx * .9 + sin(t * .7) * .08; c.head.rotation.x = sy * .4 + sin(t * 1.1) * .03; }

    // One piece leaves as the next arrives
    const show = [1 - span(b, 3.16, 3.57), span(b, 3.5, 3.94) * (1 - span(b, 4.16, 4.57)), span(b, 4.5, 4.94) * (1 - span(b, 5.16, 5.57)), span(b, 5.5, 5.94)];
    turn.forEach((o, i) => {
      const s = show[i], side = wide ? 3.3 : 2.3; o.visible = s > .002; if (!o.visible) return;
      const leaving = i < 3 && b > 3.3 + i ? 1 - s : 0, coming = i && b < 3 + i ? 1 - s : 0;
      o.position.set((coming + leaving) * side - (i ? 0 : (wide ? .36 : .28) * off), 0, 0); // in and out on the right, away from the words
      o.rotation.y = YAW[i] + (coming - leaving) * 1.1 + sx * .5 + sin(t * .35) * .06 + (i ? (b - 3 - i) * .35 : b * .5 - apart * .1 + spin);
      if (i) acts[i - 1].play(clamp((b - (2.5 + i)) / .5)) /* settled by the time its words are read */;
    });
    // Framing: one fixed camera distance for each piece, so nothing on stage ever seems to grow or shrink
    const shown = b < 3.535 ? 0 : b < 4.535 ? 1 : b < 5.535 ? 2 : 3, tall = [1.68, 1.36, 1.56, 1.62][shown], broad = [wide ? 1.25 : 1.42, 2.3, 1.1, 2.3][shown], half = tan(camera.fov * PI / 360);
    const free = wide ? { w: .58, h: min(.86, 1 - 200 / H) } : { w: .92, h: min(.54, 1 - 350 / H) }, dist = max(tall / free.h, broad / free.w / camera.aspect) / 2 / half;
    look.y = [.56, .5, .6, .6][shown]; camera.position.set(0, look.y + dist * (.2 - sy * .06), dist); camera.lookAt(look);
    camera.setViewOffset(W, H, wide ? -W * .2 : 0, wide ? -26 : H * (1 - free.h) / 2 - 72, W, H);
    floor.material.opacity = .2 - apart * .06;
    renderer.render(scene, camera); onMove?.(b);
  }
  size(); read(); now = want; requestAnimationFrame(frame);
  return { spin: () => { spinTo += PI * 2; } };
}
