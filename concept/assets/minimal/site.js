// Everything on the page that moves or answers back
import { start } from './stage.js';
import { doctor } from './doctor.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clip = (x) => Math.min(1, Math.max(0, x));
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', b === on));

/* ---------- the scroll story ---------- */
const stage = $('#stage'), beats = $$('.beat');
const GROUND = ['E9E8E5', 'E9E8E5', 'EFECE8', 'E9E8E5', 'DAE1D5', 'EBDFD1', 'D8E1E8'].map((h) => h.match(/../g).map((x) => parseInt(x, 16)));
const words = (b) => {
  beats.forEach((el, i) => { const d = b - i, near = clip(1 - Math.max(0, Math.abs(d) - .22) / .2); el.style.opacity = near; el.style.setProperty('--y', (calm ? 0 : -d * 90) + 'px'); el.classList.toggle('on', near > .5); });
  const k = Math.min(GROUND.length - 2, Math.floor(b)), m = clip((b - k - .3) / .5);
  stage.style.backgroundColor = `rgb(${GROUND[k].map((v, c) => Math.round(v + (GROUND[k + 1][c] - v) * m))})`;
};
beats.forEach((el, i) => el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scrollTo(0, stage.offsetTop + (stage.offsetHeight - innerHeight) * i / (beats.length - 1)); }));
let show3d;
try { show3d = start({ canvas: $('#canvas'), section: stage, beats: beats.length, calm, onMove: (b) => { stage.classList.add('ready'); words(b); } }); }
catch (e) { // no WebGL: the still picture stays and the words keep moving
  const go = () => words(clip(scrollY / (stage.offsetHeight - innerHeight)) * (beats.length - 1)); addEventListener('scroll', go, { passive: true }); go(); $('#spin').hidden = true;
}
$('#spin').onclick = () => show3d?.spin();

/* ---------- what's wrong with yours? ---------- */
const chips = $$('.chips button'), dx = $('#dx'), fix = $('#fix'); let play, sick;
try { play = doctor({ canvas: $('#doc'), calm }); } catch (e) { $('.doc-r').innerHTML = '<img src="assets/minimal/still-wave.webp" alt="" style="margin:auto;max-height:100%">'; }
function diagnose(b) { sick = b; press(chips, b); play?.show(b.dataset.k); $('.why', dx).textContent = b.dataset.why; $('.cure', dx).textContent = b.dataset.fix; fix.hidden = false; }
chips.forEach((b) => { b.onclick = () => diagnose(b); });
fix.onclick = () => { play?.fix(); press(chips, null); $('.why', dx).textContent = 'Good as new.'; fix.hidden = true; };
diagnose(chips[0]);

/* ---------- contract planner ---------- */
const year = $('#year'), seg = $$('.seg button'); let every = 3;
year.innerHTML = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((m, i) => `<div style="--i:${i}">${m}<img src="assets/capy/${['wrench', 'screwdriver', 'proud'][i % 3]}.webp" alt=""></div>`).join('');
const plan = (b) => { every = +b.dataset.n; press(seg, b); year.setAttribute('aria-label', 'A year with visits: ' + b.textContent.toLowerCase()); [...year.children].forEach((d, i) => d.classList.toggle('on', i % every === 0)); };
seg.forEach((b) => { b.onclick = () => plan(b); });

/* ---------- things tied to scrolling ---------- */
const bar = $('.bar'), how = $('.how'), track = $('.track'), walker = $('.road img'), strip = $('.strip'), crate = $('.crate'), promise = $('.promise'), trees = $$('.promise path'), quote = $('.promise blockquote'), guard = $('.promise .pin > img'), map = $('#map');
quote.innerHTML = quote.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); const said = $$('span', quote);
// How far through a held section the page has scrolled, 0 to 1
const held = (el) => { const r = el.getBoundingClientRect(); return clip(-r.top / (r.height - innerHeight)); };
const pass = (el) => { const r = el.getBoundingClientRect(); return clip((innerHeight - r.top) / (innerHeight + r.height)); };
function move() {
  bar.classList.toggle('solid', scrollY > stage.offsetHeight - 90);
  if (calm) return;
  const t = held(how);
  track.style.transform = `translateX(${-t * (track.scrollWidth - innerWidth)}px)`;
  walker.style.transform = `translateX(${t * (innerWidth - walker.offsetWidth - 40) + 20}px) translateY(${-Math.abs(Math.sin(t * 46)) * 9}px) rotate(${Math.sin(t * 46) * 2.5}deg)`;
  strip.style.transform = `translateX(${-pass(strip) * Math.max(0, strip.scrollWidth - innerWidth + 40)}px)`;
  // The container comes down, sways, and settles; then the map lights up and the page moves on
  const c = clip(held($('#where')) / .78), e = 1 - Math.pow(1 - c, 2.2);
  crate.style.transform = `translateY(${(e - 1) * (innerHeight * .75 + 60)}px) rotate(${Math.sin(c * 11) * (1 - c) * 7}deg)`; map.classList.toggle('in', c > .97);
  // The forest draws itself, the promise fills in, and he takes his place; all done before the page moves on
  const p = held(promise); trees.forEach((x, i) => x.style.setProperty('--p', clip((p - (i * 37 % 100) / 100 * .34) / .42)));
  said.forEach((x, i) => x.style.setProperty('--w', clip((p - .06 - i / said.length * .5) / .08)));
  const g = clip((p - .62) / .16), pop = g < 1 ? 1 - Math.pow(1 - g, 3) * Math.cos(g * 7) : 1; guard.style.transform = `translate(-50%, ${(1 - pop) * 130}%)`;
}
addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); addEventListener('load', move); move();
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (e.target === year) plan(seg[1]); }), { threshold: .3 });
seen.observe(year); if (calm) map.classList.add('in');

/* ---------- the form and its ticket ---------- */
const form = $('#enquiry'), steps = $$('fieldset', form), ticket = $('#ticket'), next = $('#next'), back = $('#back'), status = $('#status'), F = form.elements, range = $('#f-range'); let at = 0;
const picked = (n) => $$(`[name=${n}]:checked`, form).map((i) => i.value);
const line = (k, v) => { const d = $(`[data-t=${k}]`, ticket); if (d.textContent === v) return; d.textContent = v; ticket.classList.add('bump'); setTimeout(() => ticket.classList.remove('bump'), 260); };
function fill() { line('what', picked('what').join(', ') || 'Nothing yet'); line('issue', picked('issue').join(', ') || 'Not told yet'); line('pieces', F.pieces.value || '1'); line('who', [F.name.value.trim(), F.company.value.trim()].filter(Boolean).join(', ') || 'You'); }
function go(i, focus = true) { at = i; steps.forEach((s, k) => { s.hidden = k !== i; }); back.hidden = !i; next.textContent = i === 2 ? 'Send request' : 'Next'; $('#count').textContent = `Step ${i + 1} of 3`; $('.prog i').style.transform = `translateX(${(i + 1) / 3 * 100 - 100}%)`; status.textContent = ''; if (focus) $('input', steps[i]).focus({ preventScroll: true }); }
// From 10 up to 1,000; past that it reads 1,000+
const pieces = (n) => { n = Math.max(10, Math.round(n) || 10); range.value = Math.min(n, 1010); F.pieces.value = n > 1000 ? '1,000+' : n; range.setAttribute('aria-valuetext', F.pieces.value + ' pieces'); fill(); };
$$('.stepper button').forEach((b) => { b.onclick = () => pieces(+range.value + +b.dataset.d); });
range.oninput = () => pieces(+range.value); F.pieces.onchange = () => pieces(+F.pieces.value.replace(/\D/g, '') + (/\+/.test(F.pieces.value) ? 10 : 0));
form.addEventListener('input', (e) => { fill(); if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); }); back.onclick = () => go(at - 1);
const ASK = { name: 'Please add your name.', phone: 'Please add a phone number with at least 10 digits.', company: 'Please add your company.', city: 'Please add your city.' };
function check(n) { const v = F[n].value.trim(), bad = n === 'phone' ? v.replace(/\D/g, '').length < 10 : !v; F[n].setAttribute('aria-invalid', bad); $('#e-' + n).textContent = bad ? ASK[n] : ''; return !bad; }
// Other sections hand their answer to the form
const jump = (step) => { fill(); go(step, false); $('#contact').scrollIntoView(); };
const tick = (name, value) => { const i = $$(`[name=${name}]`, form).find((x) => x.value === value); if (i) i.checked = true; };
$('#add').onclick = () => { tick('what', 'Chairs'); tick('issue', { sink: 'Sinking', wobble: 'Wobbly', torn: 'Torn or stained', arm: 'Loose arms', roll: 'Broken castors', back: 'Wobbly' }[sick.dataset.k]); jump(1); };
$('#plan-go').onclick = () => { tick('what', 'Contract'); F.note.value = 'Contract: visits ' + { 1: 'every month', 3: 'every quarter', 6: 'twice a year' }[every]; jump(1); };

function parade() {
  if (calm) return;
  const box = document.createElement('div'); box.className = 'parade'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  ['walk', 'cart', 'wrench', 'proud', 'screwdriver', 'laptop'].forEach((n, i) => { const m = new Image(); m.src = `assets/capy/${n}.webp`; box.append(m); const N = 26; m.animate(Array.from({ length: N + 1 }, (_, k) => ({ transform: `translate(${-170 + (innerWidth + 340) * k / N}px,${k % 2 ? -20 : 0}px) rotate(${k % 2 ? 4 : -3}deg)` })), { duration: 5200, delay: i * 420, fill: 'both' }); });
  setTimeout(() => box.remove(), 8200);
}
function thanks(first) {
  ticket.classList.add('done'); parade();
  const box = document.createElement('div'); box.className = 'thanks'; box.tabIndex = -1; box.innerHTML = '<h2></h2><p class="lede">Our team will call you to arrange a visit.</p><a class="btn" href="/work">See our work</a>'; $('h2', box).textContent = `Thank you, ${first}.`;
  form.replaceChildren(box); box.focus({ preventScroll: true }); links(box);
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (at === 0) { if (!picked('what').length) { status.textContent = 'Pick at least one, so we know what to bring.'; return; } return go(1); }
  if (at === 1) return go(2);
  const bad = ['name', 'phone', 'company', 'city'].filter((n) => !check(n)); if (bad.length) return F[bad[0]].focus();
  const first = F.name.value.trim().split(/\s+/)[0];
  if (!window.LYNCHPIN_LIVE) { thanks(first); $('.thanks .lede').textContent = 'This is a preview, so nothing was sent.'; return; }
  const data = { form: 'contact', kind: picked('what').join(', ').slice(0, 40), pieces: F.pieces.value, website: F.website.value, note: [picked('issue').length && 'Problems: ' + picked('issue').join(', '), F.note.value.trim()].filter(Boolean).join('\n') };
  for (const n of ['name', 'phone', 'company', 'city']) data[n] = F[n].value;
  next.disabled = true; status.textContent = 'Sending…';
  fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    .then((r) => { if (!r.ok) throw r; thanks(first); })
    .catch(() => { next.disabled = false; status.textContent = 'That did not go through. Please call +91 90366 15441.'; });
});
fill();

// In a preview the other pages live on the current site
function links(root) { if (!window.LYNCHPIN_LIVE) $$('a[href^="/"]', root).forEach((a) => { a.href = 'https://main-website-concept.vercel.app' + a.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener'; }); }
links(document);
