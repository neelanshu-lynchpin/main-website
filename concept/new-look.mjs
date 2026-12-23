// Puts the service, blog, booking, audit, review, certificate and catalogue pages into the look of the
// new home page (index-minimal.html). The pages keep their own content; this swaps the frame, the
// pictures and the styles. While the new home page is a preview, the restyled pages live under
// PREFIX, are not indexed, and send nothing. At launch: PREFIX = '' and drop the preview parts.
import { LINKEDIN, INSTAGRAM, SERVICES } from './seo-pages.mjs';

const PREFIX = '/founder-preview';
const MOVED = /href="\/(services|blog|book|audit|catalogue|review)(["/])/g;

const ICON = {
  LinkedIn: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z',
  Instagram: 'M12 2.2c3.2 0 3.6 0 4.9.1 3.2.1 4.7 1.7 4.8 4.8.1 1.3.1 1.6.1 4.9s0 3.6-.1 4.9c-.1 3.1-1.6 4.7-4.8 4.8-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.2-.1-4.7-1.7-4.8-4.8-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-3.1 1.6-4.7 4.8-4.8 1.3-.1 1.7-.1 4.9-.1zM12 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z',
};
const social = (name, url) => url ? `<a href="${url}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${ICON[name]}"/></svg>${name}</a>` : '';
// Shown only once the Instagram address is filled in (seo-pages.mjs)
export const instagram = () => social('Instagram', INSTAGRAM);

const NAV = `<header class="top"><div class="wrap top-in"><a href="/" class="logo"><img src="/assets/minimal/logo.webp" alt="Lynchpin home" width="463" height="128"></a>
<nav aria-label="Main"><a href="/services">Services</a><a href="/audit">Free audit</a><a href="/catalogue">Catalogue</a><a href="/blog">Blog</a></nav><a class="btn" href="/#contact">Book a visit</a><details class="menu"><summary aria-label="Menu"><i></i><i></i></summary><div><a href="/services">Services</a><a href="/audit">Free audit</a><a href="/catalogue">Catalogue</a><a href="/book">Already a client?</a><a href="/blog">Blog</a><a href="tel:+919036615441">+91 90366 15441</a></div></details></div></header>`;
const FOOT = `<footer><div class="wrap foot"><div><img src="/assets/minimal/logo-white.webp" alt="Lynchpin" width="463" height="128" loading="lazy"><address>22, 3rd floor, 6th cross, Sampige Road,<br>Malleshwaram, Bengaluru 560003</address><div class="social">${social('LinkedIn', LINKEDIN)}${instagram()}</div></div>
<nav aria-label="Services">${SERVICES.map((s) => `<a href="/services/${s.slug}">${s.name}</a>`).join('')}</nav>
<nav aria-label="For clients"><a href="/book">Book a repair</a><a href="/audit">Free audit</a><a href="/catalogue">Catalogue</a><a href="/work">Our work</a><a href="/review">Leave a review</a><a href="/blog">Blog</a></nav>
<div><a href="tel:+919036615441">+91 90366 15441</a><a href="mailto:marketing@lynchpin.co.in">marketing@lynchpin.co.in</a></div></div><img class="roll" src="/assets/minimal/capy/cart.webp" alt="" loading="lazy"></footer>`;

// Old photos, and the furniture drawn for the new site that replaces them
const PICTURES = { 'fix/chair-after': 'still-chair', 'fix/chair2-after': 'still-chair', 'chair': 'still-chair', 'fix/sofa2-after': 'still-sofa', 'fix/armchair2-after': 'still-leather', 'fix/desk2-after': 'still-desk', 'technician': 'team-1' };
const capy = (n) => `<img class="mate" src="/assets/minimal/capy/${n}.webp" alt="">`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600;800&display=swap';
// A preview must not create real leads: its forms are answered here instead of being sent
const PRETEND = '<script>{const real=fetch;window.fetch=(u,o)=>o&&o.method==="POST"&&String(u).startsWith("/api/")?Promise.resolve(new Response("{}",{status:200,headers:{"Content-Type":"application/json"}})):real(u,o)}</script>';

function preview(html) {
  return html
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,nofollow">').replace(/<link rel="canonical"[^>]*>/, '').replace('</head>', PRETEND + '</head>')
    .replace(MOVED, `href="${PREFIX}/$1$2`).replaceAll('href="/#fix"', `href="${PREFIX}#services"`).replaceAll('href="/#contact"', `href="${PREFIX}#contact"`).replaceAll('href="/"', `href="${PREFIX}"`);
}

export function restyle(html) {
  html = html
    .replace(/https:\/\/fonts\.googleapis\.com\/css2[^"]*/, FONTS)
    .replace('<link rel="stylesheet" href="/assets/pages.css">', '<link rel="stylesheet" href="/assets/pages.css"><link rel="stylesheet" href="/assets/minimal/pages.css">')
    .replace(/<header class="top">[\s\S]*?<\/header>/, NAV).replace(/<footer>[\s\S]*?<\/footer>/, FOOT)
    .replace(/(<img[^>]*src=")\/assets\/([\w/-]+)\.webp"/g, (all, a, name) => PICTURES[name] ? `${a}/assets/minimal/${PICTURES[name]}.webp"${name === 'technician' ? '' : ' data-cut'}` : all)
    // The mascot, one pose per page
    .replace('<h1>Book a repair.</h1>', capy('walk') + '<h1>Book a repair.</h1>').replace('<h1>Free office furniture audit.</h1>', capy('laptop') + '<h1>Free office furniture audit.</h1>')
    .replace('<h1>How did we do?</h1>', capy('proud') + '<h1>How did we do?</h1>').replace('<section class="cta"><div class="wrap">', '<section class="cta"><div class="wrap">' + capy('screwdriver'));
  // The audit fits one screen: count first, then the details (a phone shows one at a time)
  html = html.replace('<section class="wrap block audit">', '<section class="wrap block audit tool" data-step="1">').replaceAll('<section class="wrap form-page">', '<section class="wrap form-page tool">')
    .replace('<h2>3. Get the report as a PDF</h2>', '<h2>3. Get the report as a PDF</h2><button class="step-back" type="button">Back to the count</button>')
    .replace('</aside>', '<button class="btn step-on" type="button">Get my report</button></aside>')
    .replace('<textarea id="b-note" name="note" rows="3"', '<textarea id="b-note" name="note" rows="2"').replace('rows="4" required></textarea>', 'rows="3" required></textarea>')
    .replace('e.g. 4th floor, Tower B, meeting room 2', 'e.g. 4th floor, Tower B').replace('Workstations or pedestals with problems', 'Desks or pedestals to fix').replace('Wobbly bases or broken castors</label>', 'Wobbly bases or castors</label>').replace('<h2>1. ', '<h2>').replace('<h2>2. ', '<h2>').replace('<h2>3. ', '<h2>').replace('Chairs with torn or flat seats', 'Torn or flat seats').replace('Sofas that are torn or sagging', 'Torn or sagging sofas');
  if (html.includes('data-step')) html = html.replace('</body>', `<script>{const a=document.querySelector('.audit'),go=(n)=>{a.dataset.step=n;scrollTo(0,0)};a.querySelector('.step-on').onclick=()=>go(2);a.querySelector('.step-back').onclick=()=>go(1);
a.querySelectorAll('#counts .fld').forEach((f)=>{const i=f.querySelector('input'),w=document.createElement('span');w.className='count-in';const b=(t,d,n)=>{const e=document.createElement('button');e.type='button';e.textContent=t;e.setAttribute('aria-label',n+' '+f.textContent.trim().toLowerCase());e.onclick=()=>{i.value=Math.max(0,(+i.value||0)+d*(i.name==='chairs'?10:1));i.dispatchEvent(new Event('input',{bubbles:true}))};return e};i.replaceWith(w);w.append(b('−',-1,'Fewer'),i,b('+',1,'More'))})}</script></body>`);
  return preview(html);
}

const ART = { chair2: ['still-chair', 'stone'], sofa2: ['still-sofa', 'sage'], armchair2: ['still-leather', 'sand'], desk2: ['still-desk', 'sky'] };
export function restyleCatalogue(html) {
  html = html
    .replace(/https:\/\/fonts\.googleapis\.com\/css2[^"]*/, FONTS).replace('</head>', '<link rel="stylesheet" href="/assets/minimal/catalogue.css"></head>')
    .replace(/<section class="slide fix"([^>]*)>\s*<div class="media ba" data-ba>[\s\S]*?fix\/(\w+)-before[\s\S]*?<\/div>/g, (all, attrs, name) => `<section class="slide fix ${ART[name][1]}"${attrs}>\n  <div class="art"><img src="/assets/minimal/${ART[name][0]}.webp" alt="" width="720" height="720"></div>`)
    .replace('class="slide cover single"', 'class="slide front"').replace('<img class="capy" src="/assets/capy/walk.webp" alt="" width="463" height="620">', '<img class="hello" src="/assets/minimal/still-wave.webp" alt="The Lynchpin capybara waving" width="720" height="720">')
    .replaceAll('/assets/logos/', '/assets/minimal/clients/').replace('theme-color" content="#16181B"', 'theme-color" content="#EBDFD1"').replace(/(\d+) companies<em>/, '$1+ organisations<em>');
  return preview(html);
}
