// Everything on the page that moves or answers back.
// Phones get pictures and short, one-time animations. Larger screens also load the 3D (scene.js) and the scenes that hold while you scroll.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clip = (x) => Math.min(1, Math.max(0, x));
const phone = matchMedia('(max-width:820px),(max-height:500px) and (pointer:coarse)'); // keep in step with site.css
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', b === on));
const near = (el, run, margin = '700px') => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { rootMargin: margin }); o.observe(el); };
let scene; const load3d = () => scene ||= import('./scene.js');

/* ---------- the scroll story ---------- */
const stage = $('#stage'), beats = $$('.beat');
const GROUND = ['E9E8E5', 'E9E8E5', 'EFECE8', 'E9E8E5', 'DAE1D5', 'EBDFD1', 'D8E1E8'].map((h) => h.match(/../g).map((x) => parseInt(x, 16)));
const words = (b) => {
  beats.forEach((el, i) => { const d = b - i, near = clip(1 - Math.max(0, Math.abs(d) - .22) / .2); el.style.opacity = near; el.style.setProperty('--y', (calm ? 0 : -d * 90) + 'px'); el.classList.toggle('on', near > .5); });
  const k = Math.min(GROUND.length - 2, Math.floor(b)), m = clip((b - k - .3) / .5);
  stage.style.backgroundColor = `rgb(${GROUND[k].map((v, c) => Math.round(v + (GROUND[k + 1][c] - v) * m))})`;
};
beats.forEach((el, i) => el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scrollTo(0, stage.offsetTop + (stage.offsetHeight - innerHeight) * i / (beats.length - 1)); }));
let show3d, begun = false;
async function story() {
  if (begun || phone.matches) return; begun = true;
  try { const { start } = await load3d(); show3d = start({ canvas: $('#canvas'), section: stage, beats: beats.length, calm, onMove: (b) => { if (phone.matches) return; stage.classList.add('ready'); words(b); } }); }
  catch (e) { // no WebGL: the still picture stays and the words keep moving
    const go = () => words(clip(scrollY / (stage.offsetHeight - innerHeight)) * (beats.length - 1)); addEventListener('scroll', go, { passive: true }); go(); $('#spin').hidden = true;
  }
}
story();
/* Phones: the same story as a short film, playing only while it is on screen */
const film = $('#film'), cap = $('#cap'), LINES = [[0, 'This chair sinks.'], [1.9, 'A chair is a set of parts.'], [4.2, 'Often, only one has worn out.'], [6.4, 'We replace the part. You keep the chair.'], [9.4, 'Sofas get new covers, foam and springs.'], [11.9, 'Leather gets its colour back.'], [14.3, 'And desks work, down to the last drawer.']];
film.onplaying = () => film.classList.add('on');
film.ontimeupdate = () => { const l = LINES.findLast(([t]) => film.currentTime >= t)[1]; if (cap.textContent !== l) { cap.textContent = l; cap.animate([{ opacity: 0, transform: 'translateY(6px)' }, {}], 350); } };
const roll = () => new IntersectionObserver(([e]) => { if (!phone.matches || calm || !e.isIntersecting) return film.pause(); film.src ||= 'assets/minimal/story.mp4'; film.play().catch(() => {}); }, { threshold: .15 }).observe(film);
if (document.readyState === 'complete') roll(); else addEventListener('load', roll); // the page first, then the film
$('#spin').onclick = () => show3d?.spin();

/* ---------- what's wrong with yours? ---------- */
const chips = $$('.chips button'), dx = $('#dx'), fix = $('#fix'); const pose = $('#doc-still'), docR = $('.doc-r'); let play, sick, asked = false, posed = false;
const picture = (k) => { docR.dataset.k = k; if (posed) pose.src = `assets/minimal/doc-${k}.webp`; };
function clinic() { // the 3D chair on larger screens, one picture per problem on phones or without WebGL
  if (phone.matches || docR.classList.contains('flat')) { if (posed) return; posed = true; picture(docR.dataset.k); pose.onload = () => { pose.onload = null; [...chips.map((c) => c.dataset.k), 'fixed'].forEach((k) => { new Image().src = `assets/minimal/doc-${k}.webp`; }); }; return; }
  if (asked) return; asked = true;
  load3d().then(({ doctor }) => { play = doctor({ canvas: $('#doc'), calm }); play.show(docR.dataset.k === 'fixed' ? null : docR.dataset.k); }).catch(() => { docR.classList.add('flat'); clinic(); });
}
pose.onerror = () => { const k = docR.dataset.k; setTimeout(() => { if (k === docR.dataset.k && !pose.naturalWidth) pose.src = `assets/minimal/doc-${k}.webp?again=${Date.now()}`; }, 1500); };
near(docR, clinic); phone.addEventListener('change', () => { story(); near(docR, clinic); move(); });
function diagnose(b) { sick = b; press(chips, b); play?.show(b.dataset.k); picture(b.dataset.k); $('.why', dx).textContent = b.dataset.why; $('.cure', dx).textContent = b.dataset.fix; fix.hidden = false; }
chips.forEach((b) => { b.onclick = () => diagnose(b); });
fix.onclick = () => { play?.fix(); picture('fixed'); press(chips, null); $('.why', dx).textContent = 'Good as new.'; fix.hidden = true; };
diagnose(chips[0]);

/* ---------- contract planner ---------- */
const year = $('#year'), seg = $$('.seg button'); let every = 3;
year.innerHTML = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((m, i) => `<div style="--i:${i}">${m}<img src="assets/minimal/capy/${['wrench', 'screwdriver', 'proud'][i % 3]}.webp" alt="" loading="lazy"></div>`).join('');
const plan = (b) => { every = +b.dataset.n; press(seg, b); year.setAttribute('aria-label', 'A year with visits: ' + b.textContent.toLowerCase()); [...year.children].forEach((d, i) => d.classList.toggle('on', i % every === 0)); };
seg.forEach((b) => { b.onclick = () => plan(b); });

/* ---------- things tied to scrolling ---------- */
const bar = $('.bar'), how = $('.how'), track = $('.track'), walker = $('.road img'), strip = $('.strip'), crate = $('.crate'), promise = $('.promise'), trees = $$('.promise path'), quote = $('.promise blockquote'), guard = $('.promise .pin > img'), map = $('#map');
quote.innerHTML = quote.textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' '); const said = $$('span', quote);
// How far through a held section the page has scrolled, 0 to 1
const held = (el) => { const r = el.getBoundingClientRect(); return clip(-r.top / (r.height - innerHeight)); };
// Every scroll-driven value eases towards where the scroll says it should be, at the same pace on any screen
const flow = { how: 0, crate: 0, wood: 0 }; let flowing = false, last = 0;
const goal = () => ({ how: held(how), crate: held($('#where')), wood: held(promise) });
function paint() {
  const t = flow.how;
  track.style.transform = `translateX(${-t * (track.scrollWidth - innerWidth)}px)`;
  walker.style.transform = `translateX(${t * (innerWidth - walker.offsetWidth - 40) + 20}px) translateY(${-Math.abs(Math.sin(t * 24)) * 6}px) rotate(${Math.sin(t * 24) * 2}deg)`;
  // The container comes down, sways, and settles; then the map lights up and the page moves on
  const c = clip(flow.crate / .8), e = 1 - Math.pow(1 - c, 1.9);
  crate.style.transform = `translateY(${(e - 1) * (innerHeight * .75 + 60)}px) rotate(${Math.sin(c * 7) * (1 - c) * 5}deg)`; map.classList.toggle('in', c > .97);
  // The forest draws itself, the promise fills in, and he takes his place; all done before the page moves on
  const p = flow.wood; trees.forEach((x, i) => x.style.setProperty('--p', clip((p - (i * 37 % 100) / 100 * .32) / .46)));
  said.forEach((x, i) => x.style.setProperty('--w', clip((p - .04 - i / said.length * .52) / .1)));
  const g = clip((p - .6) / .22); guard.style.transform = `translate(-50%, ${Math.pow(1 - g, 3) * 130}%)`;
}
function follow(ms) {
  const dt = Math.min(.05, (ms - last) / 1000 || .016), k = 1 - Math.exp(-6 * dt), to = goal(); last = ms; let busy = false;
  for (const n in flow) { flow[n] += (to[n] - flow[n]) * k; if (Math.abs(to[n] - flow[n]) > .0004) busy = true; else flow[n] = to[n]; }
  paint(); if (busy) requestAnimationFrame(follow); else flowing = false;
}
function move() {
  bar.classList.toggle('solid', scrollY > (phone.matches ? 8 : stage.offsetHeight - 90));
  if (!calm && !flowing && !phone.matches) { flowing = true; last = performance.now(); requestAnimationFrame(follow); }
}
addEventListener('scroll', move, { passive: true }); addEventListener('resize', () => { if (!calm && !phone.matches) paint(); move(); }); addEventListener('load', move); move();
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (e.target === year) plan(seg[1]); }), { threshold: .3 });
seen.observe(year); if (calm) map.classList.add('in');
// On phones the container and the forest play once, when they come on screen
trees.forEach((x, i) => x.style.setProperty('--n', i * 37 % 100)); // a scattered order
[[map, '-25% 0px'], [$('#where'), '-20% 0px'], [promise, '-30% 0px']].forEach(([el, m]) => near(el, () => el.classList.add('in', 'once'), m));
// Moving rows: fetch their pictures together, just before they are needed
[$('.rows'), strip].forEach((el) => near(el, () => $$('img', el).forEach((i) => { i.loading = 'eager'; }), '900px'));
// Team photos drift along by themselves until someone swipes, drags or scrolls them; then they are theirs
{ let mine = calm, on = false, x = 0, way = 1, was = 0, grab = null;
  const drift = (ms) => { if (mine || !on) return; const end = strip.scrollWidth - strip.clientWidth; x += way * Math.min(50, ms - was) * .028; was = ms; if (x >= end || x <= 0) { x = Math.min(end, Math.max(0, x)); way = -way; } strip.scrollLeft = x; requestAnimationFrame(drift); };
  new IntersectionObserver(([e]) => { const go = e.isIntersecting && !on; on = e.isIntersecting; if (go && !mine) { was = performance.now(); requestAnimationFrame(drift); } }).observe(strip);
  strip.addEventListener('touchstart', () => { mine = true; }, { passive: true }); strip.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) mine = true; }, { passive: true }); strip.addEventListener('keydown', () => { mine = true; });
  strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; mine = true; grab = [e.clientX, strip.scrollLeft]; strip.setPointerCapture(e.pointerId); }); strip.addEventListener('pointermove', (e) => { if (grab) strip.scrollLeft = grab[1] - (e.clientX - grab[0]); }); ['pointerup', 'pointercancel'].forEach((n) => strip.addEventListener(n, () => { grab = null; })); }
const menu = $('.menu'); menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; }); addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; }); addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });

/* ---------- the form and its ticket ---------- */
const form = $('#enquiry'), steps = $$('fieldset', form), ticket = $('#ticket'), next = $('#next'), back = $('#back'), status = $('#status'), F = form.elements, range = $('#f-range'); let at = 0;
const picked = (n) => $$(`[name=${n}]:checked`, form).map((i) => i.value);
const line = (k, v) => { const d = $(`[data-t=${k}]`, ticket); if (d.textContent === v) return; d.textContent = v; ticket.classList.add('bump'); setTimeout(() => ticket.classList.remove('bump'), 260); };
function fill() { line('what', picked('what').join(', ') || 'Nothing yet'); line('issue', picked('issue').join(', ') || 'Not told yet'); line('pieces', F.pieces.value || '1'); line('who', [F.name.value.trim(), F.company.value.trim()].filter(Boolean).join(', ') || 'You'); }
function go(i, focus = true) { at = i; steps.forEach((s, k) => { s.hidden = k !== i; }); back.hidden = !i; next.textContent = i === 2 ? 'Send request' : 'Next'; $('#count').textContent = `Step ${i + 1} of 3`; $('.prog i').style.transform = `translateX(${(i + 1) / 3 * 100 - 100}%)`; status.textContent = ''; if (!focus) return; if (!phone.matches) return $('input', steps[i]).focus({ preventScroll: true });
  const top = $('.ask').getBoundingClientRect().top; if (top < 0) $('#contact').scrollIntoView(); } // on a phone: back to the question, and no keyboard until they tap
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
  ['walk', 'cart', 'wrench', 'proud', 'screwdriver', 'laptop'].forEach((n, i) => { const m = new Image(); m.src = `assets/minimal/capy/${n}.webp`; box.append(m); const N = 22; m.animate(Array.from({ length: N + 1 }, (_, k) => ({ transform: `translate(${-170 + (innerWidth + 340) * k / N}px,${k % 2 ? -12 : 0}px) rotate(${k % 2 ? 4 : -3}deg)` })), { duration: 8200, delay: i * 620, fill: 'both' }); });
  setTimeout(() => box.remove(), 12200);
}
function thanks(first) {
  ticket.classList.add('done'); parade();
  const box = document.createElement('div'); box.className = 'thanks'; box.tabIndex = -1; box.innerHTML = '<h2></h2><p class="lede">Our team will call you to arrange a visit.</p><a class="btn" href="/work">See our work</a>'; $('h2', box).textContent = `Thank you, ${first}.`;
  form.replaceChildren(box); box.focus({ preventScroll: true }); links(box); if (phone.matches) $('#contact').scrollIntoView();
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

// While this is a preview, its links open the matching pages in the same look
function links(root) {
  if (window.LYNCHPIN_LIVE) return;
  $$('a[href^="/"]', root).forEach((a) => { const to = a.getAttribute('href'), same = /^\/(services|blog|book|audit|catalogue|review)/.test(to); a.href = (/^http/.test(location.protocol) ? '' : 'https://main-website-concept.vercel.app') + (same ? '/founder-preview' : '') + to; if (!same) { a.target = '_blank'; a.rel = 'noopener'; } });
}
links(document);
