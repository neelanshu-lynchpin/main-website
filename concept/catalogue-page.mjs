// The catalogue: a swipeable slideshow of what Lynchpin fixes, opened by the catalogue QR code
// (/catalogue?src=qr). The last slide asks for a name and phone number; the request is saved as
// a lead ("Catalogue QR") through api/enquiry.js. build-site.mjs writes it to dist/catalogue.html.
import { readdirSync } from 'node:fs';
import { SITE, businessSchema } from './seo-pages.mjs';

const TEL = '+919036615441', PHONE = '+91 90366 15441';
// Every client logo in assets/logos, best-known names first; a new logo file shows up on the next build
const FIRST = ['wipro', 'mercedes-benz', 'cbre', 'colliers', 'embassy', 'indiqube', 'cyient', 'zensar', 'kantar', 'veolia', 'iimb', 'urban-ladder', 'himalaya', 'fis'];
const LOGOS = readdirSync(new URL('./assets/logos/', import.meta.url)).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
  .sort((a, b) => ((FIRST.indexOf(a) + 1) || 99) - ((FIRST.indexOf(b) + 1) || 99) || a.localeCompare(b));

// One slide per kind of furniture, with the same before/after photos as the main page
const FIX = [
  { k: 'Office chairs', h: 'Sinking, wobbly, torn.', img: 'chair2', items: ['Gas lifts and mechanisms', 'Castors, bases and arms', 'Seat foam and fabric'] },
  { k: 'Sofas and lounge seating', h: 'Torn, sagging, stained.', img: 'sofa2', items: ['New upholstery in fabric or leather', 'Foam and spring replacement', 'Frame repair and refinishing'] },
  { k: 'Leather', h: 'Cracked, peeling, faded.', img: 'armchair2', items: ['Leather repair and recolouring', 'Seat and arm re-covering', 'Legs and frames tightened'] },
  { k: 'Workstations and pedestals', h: 'Loose, chipped, stuck.', img: 'desk2', items: ['Panels, partitions and edge bands', 'Locks, keys and drawer channels', 'Cable trays, castors and handles'] },
];

export function cataloguePage() {
  const title = 'Lynchpin Catalogue | Office Furniture Repair in Bengaluru';
  const description = 'See what Lynchpin repairs: office chairs, sofas, leather, workstations and pedestals, before and after. Leave your number for a free visit.';
  const fixSlides = FIX.map((f, i) => `
<section class="slide fix" aria-label="${f.k}">
  <div class="media ba" data-ba><img src="/assets/fix/${f.img}-before.webp" alt="${f.k} before repair" width="507" height="380"${i ? ' loading="lazy"' : ''}><img class="after" src="/assets/fix/${f.img}-after.webp" alt="${f.k} after repair by Lynchpin" width="507" height="380" loading="lazy"><span class="chip">Before · tap to see the repair</span></div>
  <div class="copy"><span class="k">What we fix · ${i + 1} of ${FIX.length}</span><h2>${f.k}<em>${f.h}</em></h2>
  <ul class="ticks">${f.items.map((x) => `<li>${x}</li>`).join('')}</ul></div>
</section>`).join('');

  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE}/catalogue"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:url" content="${SITE}/catalogue"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#16181B">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@90,600;90,800&family=Hanken+Grotesk:wght@400;500;600;700&display=swap">
<script type="application/ld+json">${JSON.stringify(businessSchema())}</script>
<style>
:root{--red:#E3181F;--deep:#A9121A;--ink:#16181B;--mute:#5D6168;--paper:#F6F2EC;--line:#DDD6D4;--green:#1F7A4D;color-scheme:light}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0;height:100%;background:var(--ink);color:var(--ink);font:400 16px/1.5 "Hanken Grotesk",Arial,sans-serif;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%;height:auto}
h1,h2{font-family:Archivo,"Arial Narrow",Arial,sans-serif;font-variation-settings:"wdth" 90;font-weight:800;line-height:1.02;letter-spacing:-.01em;margin:0;text-wrap:balance}
h1{font-size:clamp(2.3rem,9vw,4.4rem)}
h2{font-size:clamp(1.9rem,6.5vw,3.2rem)}
h2 em,h1 em{display:block;font-style:normal;color:var(--red)}
p{margin:0 0 12px}
.k{display:block;font:700 .74rem "Hanken Grotesk",Arial;letter-spacing:.14em;text-transform:uppercase;color:var(--red);margin-bottom:10px}

/* The deck: one slide per screen, swiped sideways */
.top{position:fixed;inset:0 0 auto;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:max(12px,env(safe-area-inset-top)) 16px 10px;pointer-events:none}
.top > *{pointer-events:auto}
.top img{height:26px;width:auto}
.top .on-light{display:none}
.top.light .on-light{display:block}
.top.light .on-dark{display:none}
.top.light .call{background:var(--ink)}
.top .call{display:inline-flex;align-items:center;gap:6px;color:#fff;background:rgb(22 24 27 / .55);backdrop-filter:blur(6px);text-decoration:none;font-weight:700;font-size:.86rem;padding:8px 12px;border-radius:99px}
.deck{display:flex;height:100svh;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.deck::-webkit-scrollbar{display:none}
.slide{flex:0 0 100%;height:100svh;scroll-snap-align:start;scroll-snap-stop:always;position:relative;overflow-x:hidden;overflow-y:auto;background:var(--paper);display:grid;grid-template-rows:auto auto;padding:66px 20px 96px;gap:16px;align-content:start}
.slide .copy{max-width:560px}
.slide.dark{background:var(--ink);color:#fff}
.slide.dark .lede{color:#C9CCD1}
.lede{font-size:1.06rem;color:#3B3F45;max-width:46ch}

/* Bottom bar: dots, arrows and the one action that matters */
.bar{position:fixed;inset:auto 0 0;z-index:5;padding:18px 14px max(12px,env(safe-area-inset-bottom));display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;background:linear-gradient(to top,rgb(22 24 27 / .92) 55%,transparent)}
.dots{position:absolute;left:0;right:0;top:4px;display:flex;gap:6px;justify-content:center}
.dots button{all:unset;cursor:pointer;width:6px;height:6px;border-radius:99px;background:rgb(255 255 255 / .38);transition:width .25s,background .25s}
.dots button[aria-current="true"]{width:22px;background:#fff}
.arrow{all:unset;cursor:pointer;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:rgb(255 255 255 / .14);color:#fff;font-size:1.3rem;font-weight:700}
.arrow:disabled{opacity:.3;cursor:default}
.cta{all:unset;cursor:pointer;text-align:center;background:var(--red);color:#fff;font-weight:800;padding:12px;border-radius:2px;font-size:1rem}
.cta.gone{visibility:hidden}

/* Cover */
.cover{background:#0F1012 url(/assets/hero/after-sm.webp) center/cover no-repeat;color:#fff;display:flex;flex-direction:column;justify-content:flex-end}
.cover::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgb(15 16 18 / .45) 0%,rgb(15 16 18 / .1) 30%,rgb(15 16 18 / .82) 58%,rgb(15 16 18 / .96) 100%)}
.cover > *{position:relative;z-index:1}
.cover .lede{color:#E6E7E9}
.swipe{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#fff;margin-top:6px}
.swipe i{font-style:normal;display:inline-block;animation:nudge 1.4s ease-in-out infinite}
@keyframes nudge{50%{transform:translateX(6px)}}
.capy{position:absolute;right:10px;bottom:104px;width:clamp(96px,26vw,150px);height:auto;pointer-events:none;filter:drop-shadow(0 8px 0 rgb(0 0 0 / .15))}
.cover .capy{position:relative;right:auto;bottom:auto;align-self:flex-end;width:clamp(92px,24vw,140px);margin:0 4px -6px 0;order:-1}

/* The saving */
.save .pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.save figure{margin:0;position:relative}
.save figure img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:3px}
.save figcaption{font-size:.8rem;color:var(--mute);margin-top:6px}
.save figcaption b{display:block;font:800 clamp(1.3rem,5.5vw,2rem) Archivo,Arial;font-variation-settings:"wdth" 90;color:var(--ink)}
.save figure + figure figcaption b{color:var(--green)}

/* What we fix */
.media{position:relative;border-radius:3px;overflow:hidden;background:#E9E3E1;aspect-ratio:4/3;max-height:42svh;width:100%;cursor:pointer}
.media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.media .after{opacity:0;transition:opacity .45s}
.media.on .after{opacity:1}
.chip{position:absolute;left:10px;top:10px;background:rgb(22 24 27 / .78);color:#fff;font-size:.76rem;font-weight:700;padding:5px 9px;border-radius:2px}
.media.on .chip{background:var(--green)}
.ticks{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:8px}
.ticks li{padding-left:26px;position:relative;font-weight:600}
.ticks li::before{content:"";position:absolute;left:3px;top:.45em;width:12px;height:7px;border-left:3px solid var(--red);border-bottom:3px solid var(--red);transform:rotate(-45deg)}

/* How it works */
.steps{list-style:none;padding:0;margin:6px 0 0;display:grid;gap:10px;counter-reset:s}
.steps li{display:grid;grid-template-columns:40px 1fr;gap:12px;align-items:start;background:#fff;border:1.5px solid var(--line);padding:12px 14px}
.steps li::before{counter-increment:s;content:counter(s);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--red);color:#fff;font:800 1rem Archivo,Arial}
.steps b{display:block}
.steps span{color:var(--mute);font-size:.92rem}

/* Contracts and carbon */
.figs{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#3A3D42;margin-top:8px}
.figs div{background:var(--ink);padding:14px 2px}
.figs b{display:block;font:800 clamp(1.6rem,7vw,2.6rem) Archivo,Arial;font-variation-settings:"wdth" 90;color:#fff}
.figs b.g{color:#7BD3A1}
.figs span{color:#AEB2B8;font-size:.86rem}
.note{font-size:.78rem;color:#8A8F98;margin-top:10px}

/* Clients */
.logos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:4px}
.logos div{background:#fff;border:1px solid var(--line);aspect-ratio:16/11;display:grid;place-items:center;padding:6px}
.logos img{max-height:30px;max-width:100%;width:auto;object-fit:contain}

/* The form */
.ask{background:var(--paper)}
.form{display:grid;gap:12px;background:#fff;border:2px solid var(--ink);padding:18px;max-width:520px}
.fld{display:grid;gap:5px}
.fld label{font-weight:700;font-size:.9rem}
.fld label span{color:var(--red)}
.fld input{font:16px "Hanken Grotesk",Arial;padding:12px;border:1.5px solid #C9C3C0;background:#FCFBFB;color:var(--ink);border-radius:0;width:100%}
.fld input:focus{outline:none;border-color:var(--ink)}
.kinds{display:flex;flex-wrap:wrap;gap:6px}
.kinds label{cursor:pointer}
.kinds input{position:absolute;opacity:0;width:1px;height:1px}
.kinds span{display:inline-block;padding:7px 12px;border:1.5px solid var(--line);border-radius:99px;font-weight:600;font-size:.88rem;background:#fff}
.kinds input:checked + span{background:var(--ink);border-color:var(--ink);color:#fff}
.kinds input:focus-visible + span{outline:2px solid var(--red)}
.send{all:unset;cursor:pointer;text-align:center;background:var(--red);color:#fff;font-weight:800;padding:15px;font-size:1.02rem}
.send:disabled{opacity:.6;cursor:wait}
.status{margin:0;font-weight:600;color:var(--deep);min-height:1.2em;font-size:.92rem}
.hp{position:absolute;left:-9999px;width:1px;height:1px}
.done{background:#fff;border:2px solid var(--ink);padding:22px;max-width:520px}
.done h2{font-size:2rem;margin-bottom:8px}
.alt{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.alt a{display:inline-flex;align-items:center;padding:11px 14px;font-weight:700;text-decoration:none;border:2px solid var(--ink);color:var(--ink)}
.alt a.wa{background:#1F7A4D;border-color:#1F7A4D;color:#fff}

/* Laptop: the slide becomes two columns */
@media (min-width:900px){
  .slide{padding:96px max(48px,calc((100vw - 1180px) / 2)) 120px;grid-template-columns:1.1fr 1fr;grid-template-rows:1fr;align-items:center;gap:56px}
  .slide.cover,.slide.single{grid-template-columns:1fr}
  .slide.fix .media,.slide.save .pair{grid-column:1;max-height:none}
  .media{max-height:64svh}
  .cover .copy{max-width:720px}
  .logos{grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
  .logos img{max-height:40px}
  .capy{bottom:110px;right:max(48px,calc((100vw - 1180px) / 2))}
  .cover .capy{position:absolute;bottom:120px;width:170px;margin:0}
  .bar{grid-template-columns:auto auto auto;justify-content:center;padding:22px 0 18px}
  .cta{padding:12px 40px}
}
@media (max-height:700px) and (max-width:899px){
  .slide{padding-top:62px;gap:12px}
  .media{max-height:34svh}
  h2{font-size:1.75rem}
  .ticks{gap:5px}
  .steps li{padding:9px 12px}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.deck{scroll-behavior:auto}}
</style></head><body>

<header class="top" id="top"><a href="/" aria-label="Lynchpin home"><img class="on-dark" src="/assets/logo-white.png" alt="Lynchpin" width="463" height="128"><img class="on-light" src="/assets/logo.png" alt="" width="463" height="128"></a><a class="call" href="tel:${TEL}">Call ${PHONE}</a></header>

<main class="deck" id="deck" tabindex="0" aria-label="Lynchpin catalogue, swipe sideways">

<section class="slide cover single" aria-label="Lynchpin">
  <div class="copy"><span class="k" style="color:#FF8A8F">Lynchpin Associates · Bengaluru</span>
  <h1>Office furniture,<em>repaired at your office.</em></h1>
  <p class="lede">Chairs, sofas, workstations and pedestals, fixed on site with warranted spares, for a fraction of the cost of buying new.</p>
  <span class="swipe">Swipe to see what we fix <i>→</i></span></div>
  <img class="capy" src="/assets/capy/walk.webp" alt="" width="463" height="620">
</section>

<section class="slide save" aria-label="Repair or replace">
  <div class="pair"><figure><img src="/assets/hero/before-sm.webp" alt="A worn office floor before repair" width="768" height="512"><figcaption>Buying new for 5 worn pieces<b>₹1,47,500</b></figcaption></figure>
  <figure><img src="/assets/hero/after-sm.webp" alt="The same office after Lynchpin repaired it" width="768" height="512" loading="lazy"><figcaption>Lynchpin repaired all 5 for<b>₹25,300</b></figcaption></figure></div>
  <div class="copy"><span class="k">Repair or replace?</span><h2>Keep the frame.<em>Replace what wore out.</em></h2>
  <p class="lede">Most office furniture fails in one part: a gas lift, a seat, a lock. We replace that part and keep the rest, so you pay for the fix, not a new piece.</p></div>
</section>
${fixSlides}
<section class="slide" aria-label="How a repair visit works">
  <div class="copy"><span class="k">How it works</span><h2>Four steps,<em>one chair or a whole floor.</em></h2>
  <p class="lede">Your team keeps working while we go desk by desk.</p></div>
  <ol class="steps"><li><div><b>Assess</b><span>We inspect every piece and send a report with the fix for each.</span></div></li><li><div><b>Repair</b><span>We fix it at your office, with warranted spares.</span></div></li><li><div><b>Test</b><span>Every piece is tested under load before we sign it off.</span></div></li><li><div><b>Return</b><span>Back at the desk, with a record of what we did.</span></div></li></ol>
</section>

<section class="slide dark" aria-label="Maintenance contracts and carbon">
  <div class="copy"><span class="k">Also from Lynchpin</span><h2>Yearly contracts.<em>Less carbon.</em></h2>
  <p class="lede">A maintenance contract keeps every chair and desk working: scheduled visits, a report after each one, one contact for your facilities team. Every job also comes with a carbon certificate for your sustainability report.</p></div>
  <div><div class="figs"><div><b>94%</b><span>cheaper than a new chair, for a typical one-part fix</span></div><div><b class="g">87 kg</b><span>CO₂e avoided for every chair repaired instead of replaced</span></div></div>
  <p class="note">Guide figures: a ₹850 repair against a ₹14,000 chair; 87 kg is the lowest of three published chair declarations.</p></div>
</section>

<section class="slide" aria-label="Who we work with">
  <div class="copy"><span class="k">Who we work with</span><h2>${LOGOS.length} companies<em>already trust us.</em></h2>
  <p class="lede">From IT campuses and coworking spaces to car makers and business schools, across 17 service locations in India.</p></div>
  <div class="logos">${LOGOS.map((l) => `<div><img src="/assets/logos/${l}.webp" alt="${l.replace(/-/g, ' ')}" loading="lazy"></div>`).join('')}</div>
</section>

<section class="slide ask" id="ask" aria-label="Get a free visit">
  <div class="copy"><span class="k">Free visit</span><h2>Leave your number.<em>We call within two hours.</em></h2>
  <p class="lede">We call during business hours to understand what needs fixing, then send a team to assess it. No cost, no obligation.</p></div>
  <div>
  <form class="form" id="cat" novalidate>
    <div class="fld"><label for="c-name">Your name <span>*</span></label><input id="c-name" name="name" autocomplete="name" required></div>
    <div class="fld"><label for="c-phone">Phone <span>*</span></label><input id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></div>
    <div class="fld"><label for="c-company">Company</label><input id="c-company" name="company" autocomplete="organization"></div>
    <div class="fld"><span style="font-weight:700;font-size:.9rem">What needs fixing?</span><div class="kinds">${['Chairs', 'Sofas', 'Leather', 'Workstations', 'Pedestals', 'Not sure yet'].map((k) => `<label><input type="checkbox" name="kind" value="${k}"><span>${k}</span></label>`).join('')}</div></div>
    <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
    <button class="send" type="submit">Get a free visit</button>
    <p class="status" role="status"></p>
  </form>
  <div class="done" hidden><h2>Thank you.</h2><p>Our team calls you within two business hours. Want to talk now?</p>
  <div class="alt"><a href="tel:${TEL}">Call ${PHONE}</a><a class="wa" href="https://wa.me/919036615441?text=${encodeURIComponent('Hello Lynchpin, I saw your catalogue and need furniture repaired.')}" target="_blank" rel="noopener">WhatsApp us</a><a href="/">See the website</a></div></div>
  </div>
</section>

</main>

<nav class="bar" aria-label="Catalogue">
  <div class="dots" id="dots"></div>
  <button class="arrow" type="button" id="prev" aria-label="Previous slide">←</button>
  <button class="cta" type="button" id="jump">Get a free visit</button>
  <button class="arrow" type="button" id="next" aria-label="Next slide">→</button>
</nav>

<script>
(function(){
  var deck = document.getElementById('deck'), slides = [].slice.call(deck.querySelectorAll('.slide'));
  var dots = document.getElementById('dots'), prev = document.getElementById('prev'), next = document.getElementById('next'), jump = document.getElementById('jump');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, at = 0, top = document.getElementById('top');
  slides.forEach(function(s, i){ var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + s.getAttribute('aria-label')); b.onclick = function(){ go(i); }; dots.appendChild(b); });
  function go(i){ i = Math.max(0, Math.min(slides.length - 1, i)); deck.scrollTo({left:i * deck.clientWidth, behavior:calm ? 'auto' : 'smooth'}); }
  function mark(){
    at = Math.round(deck.scrollLeft / deck.clientWidth);
    [].forEach.call(dots.children, function(d, i){ d.setAttribute('aria-current', i === at); });
    prev.disabled = at === 0; next.disabled = at === slides.length - 1;
    jump.classList.toggle('gone', at === slides.length - 1); // the form slide is the action itself
    top.classList.toggle('light', !/\\b(cover|dark)\\b/.test(slides[at].className));
  }
  var t; deck.addEventListener('scroll', function(){ clearTimeout(t); t = setTimeout(mark, 60); }, {passive:true});
  addEventListener('resize', function(){ go(at); });
  prev.onclick = function(){ go(at - 1); }; next.onclick = function(){ go(at + 1); }; jump.onclick = function(){ go(slides.length - 1); };
  deck.addEventListener('keydown', function(e){ if (e.target.closest('form')) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
  if (location.hash === '#ask') setTimeout(function(){ go(slides.length - 1); }, 50);
  mark(); deck.focus({preventScroll:true});

  /* Before and after: tap to flip, and each one plays once the first time it comes into view */
  [].forEach.call(document.querySelectorAll('[data-ba]'), function(m){
    var chip = m.querySelector('.chip');
    function set(on){ m.classList.toggle('on', on); chip.textContent = on ? 'After repair' : 'Before · tap to see the repair'; }
    m.addEventListener('click', function(){ set(!m.classList.contains('on')); });
    if (calm || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { io.disconnect(); setTimeout(function(){ set(true); }, 900); } }); }, {root:deck, threshold:.6});
    io.observe(m);
  });

  /* The form: saved as a lead in the admin */
  var f = document.getElementById('cat');
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var s = f.querySelector('.status'), b = f.querySelector('.send');
    var d = {form:'catalogue', name:f.name.value.trim(), phone:f.phone.value.trim(), company:f.company.value.trim(), website:f.website.value,
      kind:[].map.call(f.querySelectorAll('[name=kind]:checked'), function(x){ return x.value; }).join(', ').slice(0, 40),
      note:'From the catalogue' + (new URLSearchParams(location.search).get('src') === 'qr' ? ' (scanned the QR code)' : '')};
    if (!d.name) { s.textContent = 'Add your name.'; f.name.focus(); return; }
    if (d.phone.replace(/\\D/g, '').length < 10) { s.textContent = 'Add a 10-digit phone number.'; f.phone.focus(); return; }
    b.disabled = true; s.textContent = 'Sending…';
    fetch('/api/enquiry', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d)})
      .then(function(r){ return r.json().then(function(j){ if (!r.ok) throw new Error(j.error || 'failed'); }); })
      .then(function(){ f.hidden = true; f.parentNode.querySelector('.done').hidden = false; })
      .catch(function(err){ b.disabled = false; s.textContent = (err.message && err.message !== 'failed' ? err.message : 'That did not go through.') + ' You can also call ${PHONE}.'; });
  });
})();
</script>
</body></html>`;
}
