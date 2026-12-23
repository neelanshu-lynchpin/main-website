// Builds the public site into dist/ for Vercel: wraps index.html in a full document and copies
// the images it uses, the service pages and blog, the crawler files, and the team admin at /admin.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { SITE, SERVICES, POSTS, businessSchema, servicePage, servicesIndex, postPage, blogIndex, sitemap, robots, llms } from './seo-pages.mjs';
import { bookPage, auditPage, certificatePage, reviewPage } from './client-pages.mjs';
import { cataloguePage } from './catalogue-page.mjs';
import { restyle, restyleCatalogue, instagram } from './new-look.mjs';

const OUT = 'dist';
// Search results show these two lines: lead with what people type ("office chair repair Bengaluru")
const TITLE = 'Office Furniture Repair in Bengaluru | Chair, Sofa & Workstation Repair | Lynchpin';
const DESCRIPTION = 'Lynchpin repairs office chairs, sofas, workstations and pedestals at your office in Bengaluru and across India. Warranted spares and maintenance contracts. Call +91 90366 15441.';
// The live address lives in seo-pages.mjs. Change it there when the site moves to Lynchpin's own domain.

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

let page = readFileSync('index.html', 'utf8').replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`);
// Structured data: the business, and the questions answered on the page (read from its FAQ markup)
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const faq = [...page.matchAll(/<details class="qa"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => ({ '@type': 'Question', name: strip(m[1]), acceptedAnswer: { '@type': 'Answer', text: strip(m[2]) } }));
const ld = [businessSchema(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Lynchpin Associates', url: SITE + '/' }];
if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq });
const head = [
  '<!doctype html><html lang="en-IN"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  `<meta name="description" content="${DESCRIPTION}">`,
  `<link rel="canonical" href="${SITE}/"><meta name="robots" content="index,follow,max-image-preview:large">`,
  '<meta name="geo.region" content="IN-KA"><meta name="geo.placename" content="Bengaluru">',
  '<link rel="alternate" type="text/plain" title="LLM summary" href="/llms.txt">',
  ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join(''),
  `<meta property="og:title" content="${TITLE}"><meta property="og:description" content="${DESCRIPTION}">`,
  // Link previews (WhatsApp, LinkedIn, Slack) need an absolute image address
  `<meta property="og:type" content="website"><meta property="og:url" content="${SITE}/"><meta property="og:site_name" content="Lynchpin Associates">`,
  `<meta property="og:image" content="${SITE}/assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
  '<meta property="og:image:alt" content="Lynchpin: office furniture, repaired at your office">',
  `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/assets/og.jpg">`,
  // Browser tab and home-screen icons: the Lynchpin mark
  '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">',
  '<link rel="icon" type="image/png" sizes="512x512" href="/assets/icon-512.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">',
  '<meta name="theme-color" content="#E3181F">',
  // The same small reset the claude.ai preview adds around the page
  '<style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style>',
  '<script>window.LYNCHPIN_LIVE = true;</script>',
  '</head><body>',
].join('');
writeFileSync(`${OUT}/index.html`, head + page + '</body></html>');

// The team admin at /admin: the same page as the claude.ai admin, signed in with the team
// password and reading MongoDB through api/admin.js (admin-live.js stands in for claude.ai)
const admin = readFileSync('admin.html', 'utf8').replace('<script>\n(function(){', '<script src="/admin-live.js"></script>\n<script>\n(function(){');
if (!admin.includes('admin-live.js')) throw new Error('admin.html: could not find where to load admin-live.js');
writeFileSync(`${OUT}/admin.html`, [
  '<!doctype html><html lang="en"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="robots" content="noindex,nofollow"><link rel="icon" href="/favicon.ico" sizes="any">',
  '<style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style>',
  '</head><body>',
].join('') + admin + '</body></html>');
cpSync('admin-live.js', `${OUT}/admin-live.js`);

cpSync('assets', `${OUT}/assets`, { recursive: true, filter: (src) => !/[\\/]\.DS_Store$/.test(src) });
cpSync('assets/favicon.ico', `${OUT}/favicon.ico`); // browsers also ask for /favicon.ico directly

// Service pages and the blog (cleanUrls serves services/x.html at /services/x)
mkdirSync(`${OUT}/services`); mkdirSync(`${OUT}/blog`);
writeFileSync(`${OUT}/services.html`, servicesIndex());
SERVICES.forEach((s) => writeFileSync(`${OUT}/services/${s.slug}.html`, servicePage(s)));
writeFileSync(`${OUT}/blog.html`, blogIndex());
POSTS.forEach((p) => writeFileSync(`${OUT}/blog/${p.slug}.html`, postPage(p)));
// Pages for clients: the QR sticker opens /book
writeFileSync(`${OUT}/book.html`, bookPage());
writeFileSync(`${OUT}/catalogue.html`, cataloguePage()); // the catalogue QR code opens this
writeFileSync(`${OUT}/audit.html`, auditPage());
writeFileSync(`${OUT}/certificate.html`, certificatePage());
writeFileSync(`${OUT}/review.html`, reviewPage());
// Styles and scripts carry a fingerprint of their contents, so browsers can keep them for good and still get every change
const stamp = (f) => `${f}?v=${createHash('sha1').update(readFileSync(`${OUT}/${f}`)).digest('hex').slice(0, 8)}`;
const versioned = (html) => html.replace(/(["'])(\/?)(assets\/(?:minimal\/)?(?:pages\.css|site\.css|catalogue\.css|site\.js|scene\.js))\1/g, (all, q, slash, f) => q + slash + stamp(f) + q);
{ const f = `${OUT}/assets/minimal/site.js`; writeFileSync(f, readFileSync(f, 'utf8').replace("'./scene.js'", `'./${stamp('assets/minimal/scene.js').split('/').pop()}'`)); }
// The minimal home page, for the founder to review. Unlisted: no links, not in the sitemap, not indexed.
// Its form stays in preview mode (LYNCHPIN_LIVE is not set), so it sends nothing
writeFileSync(`${OUT}/founder-preview.html`, versioned([
  '<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta name="robots" content="noindex,nofollow"><link rel="icon" href="/favicon.ico" sizes="any">',
].join('') + readFileSync('index-minimal.html', 'utf8').replace('\n\n<div class="bar">', '</head><body>\n<div class="bar">').replaceAll('<!-- INSTAGRAM -->', instagram()) + '</body></html>'));
// The pages it links to, in the same look, beside it
const P = `${OUT}/founder-preview`; mkdirSync(`${P}/services`, { recursive: true }); mkdirSync(`${P}/blog`);
for (const [name, html] of [['services', servicesIndex()], ['blog', blogIndex()], ['book', bookPage()], ['audit', auditPage()], ['review', reviewPage()], ...SERVICES.map((s) => [`services/${s.slug}`, servicePage(s)]), ...POSTS.map((p) => [`blog/${p.slug}`, postPage(p)])]) writeFileSync(`${P}/${name}.html`, versioned(restyle(html)));
writeFileSync(`${P}/catalogue.html`, versioned(restyleCatalogue(cataloguePage())));

// What search engines and AI assistants read first
writeFileSync(`${OUT}/sitemap.xml`, sitemap());
writeFileSync(`${OUT}/robots.txt`, robots());
writeFileSync(`${OUT}/llms.txt`, llms());
console.log('Built', OUT);
