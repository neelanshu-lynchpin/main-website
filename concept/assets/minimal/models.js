// Everything on the home page that is 3D, modelled here in code (no stock photos, no model files):
// a mesh office chair in parts, a sofa, a leather chair, a workstation, and the Lynchpin capybara.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, sign, pow, min, max } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const ease = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const span = (x, a, b) => ease((x - a) / (b - a));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- textures, drawn once ---------- */
function canvasTexture(size, draw, repeat, color) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const weave = (repeat) => canvasTexture(128, (g, s) => {
  g.fillStyle = '#777'; g.fillRect(0, 0, s, s);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = (x + y) % 2 ? 165 : 80, n = (x * 37 + y * 91) % 30; g.fillStyle = `rgb(${v + n},${v + n},${v + n})`; g.fillRect(x * 8 + 1, y * 8 + 1, 6, 6); }
}, repeat);
const grain = (repeat) => canvasTexture(256, (g, s) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const v = 90 + rnd() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.beginPath(); g.arc(rnd() * s, rnd() * s, 1 + rnd() * 3, 0, 7); g.fill(); }
}, repeat);
const netting = canvasTexture(64, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.fillStyle = '#4a4a4a'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.ellipse(x, y, 12, 9, 0, 0, 7); g.fill(); } for (const [x, y] of [[48, 16], [16, 48]]) { g.beginPath(); g.ellipse(x, y, 9, 6, 0, 0, 7); g.fill(); } }, 34);
const wood = canvasTexture(512, (g, s) => {
  g.fillStyle = '#c9a57c'; g.fillRect(0, 0, s, s); let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { const y = rnd() * s; g.strokeStyle = `rgba(${110 + rnd() * 50 | 0},${74 + rnd() * 30 | 0},44,${.05 + rnd() * .16})`; g.lineWidth = .6 + rnd() * 2.2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s * .3, y + rnd() * 9 - 4, s * .7, y + rnd() * 9 - 4, s, y); g.stroke(); }
}, 1, true);

/* ---------- materials ---------- */
const mat = (o) => new THREE.MeshPhysicalMaterial(o);
export const M = {
  plastic: mat({ color: 0x17181a, roughness: .46 }),
  satin: mat({ color: 0x26272a, roughness: .34, metalness: .25 }),
  rubber: mat({ color: 0x0f0f10, roughness: .8 }),
  chrome: mat({ color: 0xd9dcdf, roughness: .14, metalness: 1 }),
  black: mat({ color: 0x1b1c1f, roughness: .95, bumpMap: weave(9), bumpScale: 1.2, sheen: .6, sheenRoughness: .6, sheenColor: new THREE.Color(0x55585e) }),
  net: mat({ color: 0x1c1d20, roughness: .85, side: THREE.DoubleSide, transparent: true, alphaMap: netting, depthWrite: false }),
  sofa: mat({ color: 0x59635b, roughness: 1, bumpMap: weave(8), bumpScale: .8, sheen: .7, sheenRoughness: .7, sheenColor: new THREE.Color(0x8d978c) }),
  leather: mat({ color: 0x6e3014, roughness: .43, bumpMap: grain(3), bumpScale: .5, clearcoat: .16, clearcoatRoughness: .5 }),
  white: mat({ color: 0xeeeeec, roughness: .4 }),
  wood: mat({ map: wood, roughness: .5 }),
  felt: mat({ color: 0x5d6268, roughness: 1, bumpMap: weave(10), bumpScale: 1 }),
};

/* ---------- shapes ---------- */
const spow = (v, e) => sign(v) * pow(abs(v), e);
// A soft, upholstered block: a superellipsoid. `edge` and `corner` run from 0 (sharp) to 1 (round)
export function pad(w, h, d, edge = .32, corner = .32, bend) {
  const nu = 64, nv = 28, p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = -PI / 2 + PI * j / nv, b = 2 * PI * (i % nu) / nu, ring = pow(max(0, cos(a)), edge);
    let x = w / 2 * ring * spow(cos(b), corner), y = h / 2 * spow(sin(a), edge), z = d / 2 * ring * spow(sin(b), corner);
    if (bend) [x, y, z] = bend(x, y, z);
    p.push(x, y, z); uv.push(x + y * .5, z + y * .5);
    if (i < nu && j < nv) { const q = j * (nu + 1) + i; ix.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  g = mergeVertices(g, 1e-5); g.computeVertexNormals(); return g;
}
export const box = (w, h, d, r = .006) => new RoundedBoxGeometry(w, h, d, 4, min(r, w / 2.01, h / 2.01, d / 2.01));
export const tube = (pts, r, closed = false, seg = 90) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', .5), seg, r, 14, closed);
export const cyl = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 48);
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
export function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = m !== M.net; o.receiveShadow = true; return o; }
export const group = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };

/* ---------- shared: five-star base, castors, gas lift ---------- */
function starBase(m) {
  const g = new THREE.Group(); g.add(mesh(cyl(.036, .044, .07), m, 0, .115, 0));
  for (let i = 0; i < 5; i++) {
    const b = new THREE.BoxGeometry(.29, .034, .05, 24, 4, 4), p = b.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = p.getX(k) / .29 + .5, taper = 1 - t * .42; p.setY(k, p.getY(k) * (1.25 - t * .6) - t * t * .036); p.setZ(k, p.getZ(k) * taper * (1 - .16 * abs(p.getY(k)) / .017)); }
    b.computeVertexNormals(); const arm = mesh(b, m, .165, .118, 0), h = group(arm); h.rotation.y = i * 2 * PI / 5 + .3; g.add(h);
  }
  return g;
}
function castors(wheel, hood) {
  const g = new THREE.Group(), w = lathe([[0, -.01], [.02, -.011], [.0275, -.0085], [.03, -.004], [.03, .004], [.0275, .0085], [.02, .011], [0, .01]]);
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Group();
    for (const s of [-1, 1]) { const x = mesh(w, wheel, 0, .03, s * .0165); x.rotation.x = PI / 2; c.add(x); }
    c.add(mesh(cyl(.0055, .0055, .05), M.chrome, 0, .066, 0), mesh(pad(.05, .03, .024, .6, .6), hood, -.004, .047, 0));
    const a = i * 2 * PI / 5 + .3; c.position.set(cos(a) * .3, 0, -sin(a) * .3); c.rotation.y = a + .8; g.add(c);
  }
  return g;
}
export const gasLift = (outer, rod) => group(mesh(cyl(.0255, .0255, .15), outer, 0, .2, 0), mesh(cyl(.03, .03, .012), outer, 0, .275, 0), mesh(cyl(.0145, .0145, .13), rod, 0, .34, 0));

/* ---------- the mesh office chair, in parts ---------- */
export function meshChair() {
  const P = {}, root = new THREE.Group();
  P.castors = castors(M.rubber, M.plastic); P.base = starBase(M.plastic); P.lift = gasLift(M.satin, M.chrome);
  const lever = mesh(tube([V(.07, .005, .03), V(.15, .004, .035), V(.21, -.004, .04)], .0055), M.satin), knob = mesh(pad(.055, .012, .024, .5, .6), M.plastic, .235, -.006, .042);
  P.mechanism = group(mesh(box(.17, .05, .22, .016), M.satin), mesh(box(.27, .014, .2, .006), M.plastic, 0, .03, 0), lever, knob); P.mechanism.position.y = .405;
  const seatBend = (x, y, z) => [x, y + .028 * pow(abs(x) / .25, 2.4) - .05 * pow(max(0, z) / .245, 3) + .012 * pow(max(0, -z) / .245, 2), z];
  P.pan = group(mesh(pad(.48, .026, .465, .5, .42, seatBend), M.plastic)); P.pan.position.y = .447;
  P.seat = group(mesh(pad(.505, .078, .49, .52, .42, seatBend), M.black)); P.seat.position.y = .492;
  // The back: one curved surface; the frame follows its edge and the netting fills it
  const at = (r, a) => { const u = spow(cos(a), .42) * r, v = (spow(sin(a), .42) * r + 1) / 2, w = .205 + .036 * sin(v * PI * .82); return V(u * w, v * .54, -.018 - .055 * sin((v - .12) * PI * 1.05) + .06 * v * v * -1 + u * u * .052 + .03 * (1 - v)); };
  const p = [], uv = [], ix = [], nr = 14, na = 96;
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const q = at(j / nr, 2 * PI * i / na); p.push(q.x, q.y, q.z); uv.push(q.x * 1.9, q.y * 1.9); if (i < na && j < nr) { const k = j * (na + 1) + i; ix.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); } }
  const net = new THREE.BufferGeometry(); net.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); net.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); net.setIndex(ix); net.computeVertexNormals();
  const edge = Array.from({ length: 72 }, (_, i) => at(1, 2 * PI * i / 72));
  const lumbar = mesh(pad(.3, .075, .016, .6, .5, (x, y, z) => [x, y, z + x * x * .9]), M.plastic, 0, .16, -.072);
  const spine = mesh(tube([V(0, -.115, .1), V(0, -.105, -.02), V(0, -.04, -.1), V(0, .1, -.118), V(0, .24, -.115)], .017), M.plastic); spine.scale.x = 1.9;
  P.back = group(mesh(net, M.net), mesh(tube(edge, .0125, true, 260), M.plastic), lumbar, spine); P.back.position.set(0, .53, -.2);
  P.arms = [-1, 1].map((s) => {
    const post = mesh(tube([V(s * .12, .428, 0), V(s * .24, .43, 0), V(s * .288, .47, 0), V(s * .292, .56, -.004), V(s * .29, .645, -.008)], .0165), M.plastic); post.scale.z = 1.5;
    return group(post, mesh(pad(.082, .026, .255, .6, .55, (x, y, z) => [x, y - .012 * pow(abs(z) / .13, 3), z]), M.rubber, s * .288, .662, .012));
  });
  root.add(P.castors, P.base, P.lift, P.mechanism, P.pan, P.seat, P.back, ...P.arms);
  return { root, P };
}

/* ---------- sofa, leather chair, workstation ---------- */
export function sofa() {
  const root = new THREE.Group(), lift = [];
  root.add(mesh(box(1.86, .13, .78, .03), M.sofa, 0, .215, 0));
  for (const s of [-1, 1]) root.add(mesh(pad(.17, .47, .84, .3, .3), M.sofa, s * .985, .385, 0));
  root.add(mesh(pad(1.86, .5, .17, .3, .22), M.sofa, 0, .5, -.35));
  for (const s of [-1, 1]) {
    const seat = mesh(pad(.9, .17, .66, .42, .2, (x, y, z) => [x, y + (y > 0 ? .018 * (1 - pow(x / .45, 2)) * (1 - pow(z / .33, 2)) : 0), z]), M.sofa, s * .452, .358, .06);
    const back = mesh(pad(.88, .4, .19, .5, .3), M.sofa, s * .45, .615, -.205); back.rotation.x = -.16;
    root.add(seat, back); lift.push([seat, .16], [back, .3]);
  }
  for (const x of [-.86, .86]) for (const z of [-.3, .3]) root.add(mesh(cyl(.013, .009, .15), M.plastic, x, .075, z));
  return { root, play: (t) => lift.forEach(([m, h], i) => { m.userData.y ??= m.position.y; m.position.y = m.userData.y + h * sin(clamp(t * 1.25 - (i % 2) * .12) * PI) * .9; }) };
}
export function leatherChair() {
  const root = new THREE.Group(), top = new THREE.Group();
  // Padded cushions laid along the side profile, held by two chrome rails
  const path = new THREE.CatmullRomCurve3([V(0, .475, .27), V(0, .492, .2), V(0, .47, 0), V(0, .478, -.13), V(0, .57, -.225), V(0, .78, -.265), V(0, 1.0, -.325), V(0, 1.13, -.375)]);
  const n = 11, len = path.getLength() / n;
  for (let i = 0; i < n; i++) { const c = path.getPointAt((i + .5) / n), d = path.getTangentAt((i + .5) / n), m = mesh(pad(.5, .062, len * 1.1, .72, .2), M.leather, c.x, c.y, c.z); m.rotation.x = -Math.atan2(d.y, d.z); top.add(m); }
  for (const s of [-1, 1]) {
    top.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.getSpacedPoints(40).map((q) => V(s * .258, q.y, q.z))), 120, .0115, 14), M.chrome));
    top.add(mesh(tube([V(s * .262, .49, .13), V(s * .292, .56, .15), V(s * .302, .665, .13), V(s * .302, .69, .05), V(s * .3, .69, -.13), V(s * .285, .67, -.21), V(s * .262, .66, -.235)], .0115), M.chrome), mesh(pad(.044, .024, .22, .7, .6), M.leather, s * .302, .703, -.025));
  }
  top.add(mesh(box(.3, .02, .2, .008), M.satin, 0, .425, .02), mesh(box(.15, .045, .16, .014), M.satin, 0, .4, .01));
  root.add(top, starBase(M.chrome), castors(M.rubber, M.plastic), gasLift(M.chrome, M.chrome));
  return { root, play: (t) => { top.rotation.y = (1 - t) * 1.6; } };
}
export function workstation(chair) {
  const root = new THREE.Group(), drawers = [];
  root.add(mesh(box(1.5, .026, .7, .005), M.wood, 0, .737, 0), mesh(box(1.5, .4, .03, .012), M.felt, 0, .95, -.34));
  for (const s of [-1, 1]) root.add(mesh(box(.04, .72, .045), M.white, s * .72, .362, .3), mesh(box(.04, .72, .045), M.white, s * .72, .362, -.3), mesh(box(.04, .035, .64), M.white, s * .72, .705, 0), mesh(box(.04, .03, .64), M.white, s * .72, .015, 0));
  root.add(mesh(box(1.4, .035, .03), M.white, 0, .69, -.28));
  const ped = group(mesh(box(.4, .56, .014), M.white, 0, .33, -.24), mesh(box(.014, .56, .5), M.white, -.193, .33, 0), mesh(box(.014, .56, .5), M.white, .193, .33, 0), mesh(box(.4, .014, .5), M.white, 0, .607, 0), mesh(box(.4, .014, .5), M.white, 0, .053, 0));
  let y = .598; for (const h of [.135, .135, .265]) { const d = group(mesh(box(.392, h - .008, .018, .004), M.white, 0, 0, .25), mesh(box(.35, h * .6, .012), M.white, 0, -.01, -.2), mesh(box(.012, h * .6, .44), M.white, -.17, -.01, .02), mesh(box(.012, h * .6, .44), M.white, .17, -.01, .02), mesh(box(.35, .01, .44), M.white, 0, -h * .3, .02), mesh(box(.1, .008, .012), M.satin, 0, h / 2 - .022, .264)); d.position.y = y - h / 2; y -= h; ped.add(d); drawers.push(d); }
  for (const x of [-.16, .16]) for (const z of [-.2, .2]) { const w = mesh(cyl(.022, .022, .02), M.rubber, x, .022, z); w.rotation.z = PI / 2; ped.add(w); }
  ped.position.set(.46, 0, .04); chair.position.set(-.24, 0, .5); chair.rotation.y = PI + .5; root.add(ped, chair);
  return { root, play: (t) => { drawers.forEach((d, i) => { d.position.z = .24 * span(t, .2 + i * .09, .52 + i * .09) * (1 - span(t, .72, .98)) * (1 - i * .2); }); chair.position.z = .72 - .2 * span(t, .1, .6); } };
}

/* ---------- the capybara ---------- */
const FUR = mat({ color: 0xa5673a, roughness: .95, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(0xc58d5c), bumpMap: grain(6), bumpScale: .35 }), SNOUT = mat({ color: 0x74472a, roughness: .9 });
const POLO = mat({ color: 0xb80f15, roughness: .9, bumpMap: weave(14), bumpScale: .5 }), EYE = mat({ color: 0x0b0b0b, roughness: .12, clearcoat: 1 }), BELT = mat({ color: 0x5a3820, roughness: .6 }), GLINT = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ball = (r) => new THREE.SphereGeometry(r, 24, 16);
const limb = (pts, r, m) => { const g = group(mesh(tube(pts, r, false, 40), m)); for (const q of [pts[0], pts.at(-1)]) g.add(mesh(ball(r), m, q.x, q.y, q.z)); return g; };
// Origin: the seat when he sits, the floor when he stands. He faces +z
export function capybara(sit = true) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  body.add(mesh(pad(.35, .4, .3, .74, .8), POLO, 0, .2, 0), mesh(pad(.345, .17, .3, .8, .85), FUR, 0, .065, 0), mesh(pad(.362, .036, .315, .5, .85), BELT, 0, .088, 0), mesh(box(.05, .04, .012, .006), M.chrome, 0, .088, .158));
  for (const s of [-1, 1]) body.add(mesh(pad(.07, .085, .045, .4, .5), BELT, s * .155, .062, .085));
  const tool = mesh(cyl(.007, .007, .07), M.chrome, .155, .12, .085), grip = mesh(pad(.024, .06, .024, .6, .7), POLO, .155, .165, .085); body.add(tool, grip);
  // Legs bend at the hip and the knee, so sitting down and standing up are one movement
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(), knee = new THREE.Group(), foot = mesh(pad(.1, .055, .15, .6, .7), SNOUT, 0, -.135, .03);
    knee.position.y = -.165; knee.add(limb([V(0, 0, 0), V(0, -.06, 0), V(0, -.12, 0)], .054, FUR), foot);
    hip.position.set(s * .09, .062, .05); hip.add(limb([V(0, 0, 0), V(0, -.08, 0), V(0, -.165, 0)], .058, FUR), knee); body.add(hip); return { hip, knee };
  });
  const arms = [-1, 1].map((s) => { const a = group(limb([V(0, 0, 0), V(s * .045, -.06, .01)], .056, POLO), limb([V(s * .045, -.06, .01), V(s * .072, -.13, .05), V(s * .06, -.165, .12)], .043, FUR), mesh(pad(.085, .075, .085, .8, .8), SNOUT, s * .058, -.168, .135)); a.position.set(s * .15, .31, .02); return a; });
  // Head: a long, blocky muzzle is what makes a capybara a capybara
  head.add(mesh(pad(.262, .25, .29, .78, .7), FUR, 0, .1, -.005), mesh(pad(.222, .195, .23, .74, .72), FUR, 0, .072, .125), mesh(pad(.15, .15, .075, .8, .8), SNOUT, 0, .078, .212));
  for (const s of [-1, 1]) {
    head.add(mesh(pad(.016, .022, .012, .9, .9), EYE, s * .024, .112, .247));
    // Happy, closed eyes, as in the drawn mascot
    head.add(mesh(tube([V(s * .078, .142, .143), V(s * .092, .16, .131), V(s * .108, .16, .115), V(s * .119, .142, .099)], .0062), EYE));
    const ear = mesh(pad(.055, .07, .03, .85, .85), FUR, s * .137, .19, -.07), inner = mesh(pad(.032, .044, .02, .85, .85), SNOUT, s * .14, .19, -.058); ear.rotation.z = inner.rotation.z = -s * .5; head.add(ear, inner);
  }
  head.add(mesh(tube([V(0, .098, .2505), V(0, .066, .2515)], .003), EYE), mesh(tube([V(-.05, .062, .238), V(-.032, .046, .2475), V(-.012, .05, .251), V(0, .064, .2515), V(.012, .05, .251), V(.032, .046, .2475), V(.05, .062, .238)], .0036), EYE));
  const dome = mesh(new THREE.SphereGeometry(.137, 40, 20, 0, 2 * PI, 0, PI / 2), POLO, 0, .175, -.02); dome.scale.set(1, .78, 1.08);
  const brim = mesh(pad(.2, .016, .15, .6, .8, (x, y, z) => [x, y - x * x * 1.3, z]), POLO, 0, .19, .125); brim.rotation.x = .1;
  const badge = mesh(cyl(.024, .024, .006), GLINT, 0, .232, .108); badge.rotation.x = 1.12;
  head.add(dome, brim, badge, mesh(ball(.012), POLO, 0, .283, -.02)); head.position.set(0, .375, .035);
  body.add(head, ...arms); root.add(body);
  const pose = (k) => { legs.forEach(({ hip, knee }) => { hip.rotation.x = -1.5 * (1 - k); knee.rotation.x = 1.5 * (1 - k); }); body.position.y = .266 * k; }; // 0 sitting, 1 standing
  pose(sit ? 0 : 1);
  return { root, body, head, arms, pose };
}
