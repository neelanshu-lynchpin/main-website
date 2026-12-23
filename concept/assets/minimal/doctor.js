// "What's wrong with yours?": pick a symptom and the chair acts it out, then gets fixed
import { studio } from './stage.js';
import { V, group, mesh, pad, meshChair, capybara } from './models.js';
import * as THREE from 'three';

export function doctor({ canvas, calm }) {
  const { sin, cos, abs, max, min, tan, PI } = Math, { renderer, scene, camera } = studio(canvas, 26);
  const { root: chair, P } = meshChair(), capy = capybara(true), upper = group(P.mechanism, P.pan, P.seat, P.back, ...P.arms, capy.root), all = group(chair);
  capy.root.position.set(0, .53, .065); chair.add(upper); scene.add(all); all.rotation.y = -.55;
  const foam = new THREE.MeshPhysicalMaterial({ color: 0xe0a93a, roughness: 1 }), tear = mesh(pad(.15, .022, .075, .7, .9), foam, .165, .526, .165); tear.rotation.set(.32, .5, -.06); upper.add(tear);
  const home = { arm: P.arms[1].position.clone(), back: P.back.position.clone() }, amt = { sink: 0, wobble: 0, torn: 0, arm: 0, roll: 0, back: 0 };
  let now = null, then = 0, turn = 0, turnTo = 0, joy = 0, seen = false, W = 0, H = 0, px = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; renderer.setPixelRatio(min(devicePixelRatio, 2)); renderer.setSize(W, H, false); camera.aspect = W / H; const d = max(1.72, 1.35 / camera.aspect) / 2 / tan(camera.fov * PI / 360); camera.position.set(0, .68 + d * .17, d); camera.lookAt(0, .64, 0); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') px = e.clientX / innerWidth - .5; }, { passive: true });
  function frame(ms) {
    requestAnimationFrame(frame); if (!seen || document.hidden || !W) return;
    const t = ms / 1000, q = calm ? .4 : 1, dt = min(.05, (ms - then) / 1000 || .016), soft = (rate) => 1 - Math.exp(-rate * dt); then = ms;
    for (const k in amt) amt[k] += ((k === now ? 1 : 0) - amt[k]) * (calm ? 1 : soft(3.2));
    turn += min(3.6 * dt, (turnTo - turn) * soft(2.2)); if (turnTo - turn < .003) turn = turnTo = 0; joy *= Math.exp(-1.3 * dt);
    const slow = (t * .2) % 1, drop = calm ? 1 : min(1, slow / .8);
    upper.position.set(0, -.1 * amt.sink * drop + abs(sin(t * 5.5)) * .026 * joy, 0);
    upper.rotation.set(0, 0, amt.wobble * .07 * (calm ? 1 : sin(t * 2.8)));
    chair.rotation.set(amt.roll * .05, 0, -amt.roll * .085); chair.position.y = amt.roll * -.004;
    P.castors.children.forEach((c, i) => { c.visible = !(i === 0 && amt.roll > .3); });
    tear.visible = amt.torn > .02; tear.scale.setScalar(max(.01, amt.torn));
    const sag = -amt.arm * (.5 + (calm ? 0 : sin(t * 2.2) * .05)), c = cos(sag), n = sin(sag); // hangs from where it meets the seat
    P.arms[1].rotation.z = sag; P.arms[1].position.copy(home.arm).add(V(.24 - (.24 * c - .43 * n), .43 - (.24 * n + .43 * c), 0));
    const lean = amt.back * (.34 + (calm ? 0 : sin(t * 1.5) * .05)); P.back.rotation.x = -lean; P.back.position.set(home.back.x, home.back.y - lean * .02, home.back.z - lean * .06);
    capy.root.rotation.x = -lean * .85; capy.root.position.y = .53 + (now === 'torn' && !calm ? abs(sin(t * 1.8)) * .014 : 0);
    const up = max(joy, amt.back * .8); capy.arms.forEach((a) => { a.rotation.x = -2.5 * up; });
    capy.head.rotation.set(amt.sink * .16, px * .8 + (calm ? 0 : sin(t * .8) * .1 * q), amt.wobble * .1);
    all.rotation.y = -.55 + turn + px * .3; renderer.render(scene, camera);
  }
  size(); requestAnimationFrame(frame);
  return { show: (k) => { now = k; }, fix: () => { now = null; joy = 1.2; if (!calm) turnTo += PI * 2; } };
}
