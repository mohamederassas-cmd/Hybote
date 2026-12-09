// Leistungs-, Projekt- und Insights-Seiten (seit 09.12.2026)
//
//   node build/pages.mjs
//
// Ein Template für alle Seiten, Texte in build/pages/{en,de,ar}.mjs (gleiche Schlüssel), Kundenstimmen aus dem
// Wörterbuch T der Startseite (kunden.N.*), Bilder mit dem aktuellen ?v=-Hash aus index.html. Schreibt die Seiten
// unter /<pfad>/index.html und /pages.css. verify.mjs prüft, dass alles einer frischen Erzeugung entspricht:
// nach Änderungen an den Texten, an T oder an den Bildern dieses Skript laufen lassen.
//
// Abgrenzung zu den am 21.10.2026 gelöschten Branchenseiten: keine Branchen-Landingpages, sondern je Leistung und
// je freigegebenem Kundenprojekt eine Seite. Neue Seiten nur mit Owner-Freigabe.
//
// iCloud: Ordner werden nur angelegt, nie gelöscht (sonst Konfliktkopien wie „ai-agents 2/“).

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readT } from './i18n-pages.mjs';
import en from './pages/en.mjs';
import de from './pages/de.mjs';
import ar from './pages/ar.mjs';
import { ROUTES, SERVICES, PROJECTS } from './pages/routes.mjs';

export { ROUTES, SERVICES, PROJECTS };

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hybote.ai';
const COPY = { en, de, ar };
const LANGS = ['en', 'de', 'ar'];
const HOME = { en: '/', de: '/de/', ar: '/ar/' };
const LOCALE = { en: 'en_US', de: 'de_DE', ar: 'ar_AE' };
const CAL = 'https://calendly.com/hybote-demo/free-intro-call';
const WA = 'https://wa.me/496920085959?text=Hi%20Hadi%20(Website)';

// Kunde N (kunden.N.* in T) → Firma, Logo, Projektseite
const CLIENTS = {
  1: { name: 'Tim Sprachendienste', logo: '/media/kunden/tim.webp', w: 153, page: 'work/tim-sprachendienste' },
  2: { name: 'Finanztime', logo: '/media/kunden/finanztime.webp', w: 188, page: 'work/finanztime' },
  3: { name: 'Bucan Automobile', logo: '/media/kunden/bucan.webp', w: 183, page: 'work/bucan-automobile' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => String(s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const route = (id, lang) => (ROUTES[id] && (ROUTES[id][lang] || ROUTES[id].en));
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const icon = {
  arrow: '<svg class="go" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.6z"/></svg>',
};

// Bilder der Startseite samt aktuellem Hash (site-images.mjs zieht ihn in index.html nach)
function heroImages(src) {
  const pick = (name) => (src.match(new RegExp(`/media/site/${name}\\.webp\\?v=[0-9a-f]{8}`)) || [])[0];
  const out = { w1280: pick('dawn-1280'), w1920: pick('dawn-1920'), p720: pick('dawn-phone-720'), p1080: pick('dawn-phone-1080') };
  for (const [k, v] of Object.entries(out)) if (!v) throw new Error(`Bild ${k} nicht in index.html gefunden`);
  return out;
}

// Einsatzbilder der Startseite (dieselbe Figur in vier Branchen, Illustrationen) samt Beschriftung aus T
function scenes(src, T, lang) {
  const imgs = [...src.matchAll(/<figure class="scene reveal">(<img [^>]+>)<figcaption[^>]*data-i18n="(svc\.scene\.\d)"/g)];
  if (imgs.length !== 4) throw new Error(`Einsatzbilder: ${imgs.length} statt 4 in index.html`);
  return `<section class="block" data-theme="day">
  <div class="wrap">
    <div class="scenes">${imgs.map(([, img, key]) => `<figure>${img.replace(/ class="[^"]*"/, '').replace(/ alt="[^"]*"/, ' alt=""')}<figcaption>${T[lang][key]}</figcaption></figure>`).join('')}</div>
    <p class="note">${T[lang]['svc.scene.note']}</p>
  </div>
</section>`;
}

function calHref(pageId, content) {
  const p = new URLSearchParams({ utm_source: 'hybote.ai', utm_medium: 'page', utm_campaign: pageId.replace('/', '_') });
  if (content) p.set('utm_content', content);
  return `${CAL}?${p.toString()}`;
}

function head({ lang, id, page, cssV }) {
  const url = SITE + route(id, lang);
  const langs = LANGS.filter((l) => ROUTES[id][l]);
  return `<!DOCTYPE html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Erzeugt von build/pages.mjs aus build/pages/${lang}.mjs. Nicht von Hand ändern. -->
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.desc)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#070b16" />
  <link rel="canonical" href="${url}" />
${langs.map((l) => `  <link rel="alternate" hreflang="${l}" href="${SITE + ROUTES[id][l]}" />`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${SITE + ROUTES[id][langs.includes('en') ? 'en' : langs[0]]}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="HYBOTE" />
  <meta property="og:locale" content="${LOCALE[lang]}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.desc)}" />
  <meta property="og:image" content="${SITE}/og-image.png?v=2" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/logo.png" />
${lang === 'ar'
    ? '  <link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin />'
    : '  <link rel="preload" href="/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossorigin />\n  <link rel="preload" href="/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin />'}
  <link href="/fonts/fonts.css" rel="stylesheet" />
  <link href="/pages.css?v=${cssV}" rel="stylesheet" />`;
}

function nav(lang, id) {
  const u = COPY[lang].ui;
  const switcher = LANGS.map((l) => {
    const href = ROUTES[id][l] || HOME[l];
    return `<a href="${href}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`;
  }).join('');
  return `<header class="nav">
  <div class="nav-inner">
    <a class="nav-logo" href="${HOME[lang]}" aria-label="HYBOTE"><img src="/logo-mobile-white.png" width="2328" height="374" alt="HYBOTE" /></a>
    <nav class="nav-links" aria-label="${esc(u.services)}">
      <a href="${HOME[lang]}#leistungen">${esc(u.services)}</a>
      <a href="${route('work', lang)}">${esc(u.work)}</a>
      <a href="${route('insights', lang)}">${esc(u.insights)}</a>
    </nav>
    <div class="nav-right">
      <div class="lang" role="group" aria-label="${esc(u.langLabel)}">${switcher}</div>
      <a class="btn btn--primary btn--small nav-cta" href="${esc(calHref(id, 'nav'))}" data-cal-popup target="_blank" rel="noopener">${esc(u.cta)}</a>
      <details class="nav-menu">
        <summary>${esc(u.menu)}</summary>
        <div class="nav-panel">
          <a href="${HOME[lang]}">${esc(u.home)}</a>
          <a href="${HOME[lang]}#leistungen">${esc(u.services)}</a>
          <a href="${route('work', lang)}">${esc(u.work)}</a>
          <a href="${route('insights', lang)}">${esc(u.insights)}</a>
          <a class="btn btn--primary" href="${esc(calHref(id, 'menu'))}" data-cal-popup target="_blank" rel="noopener">${esc(u.cta)}</a>
        </div>
      </details>
    </div>
  </div>
</header>`;
}

function hero({ lang, id, page, img, crumbs }) {
  const u = COPY[lang].ui;
  return `<section class="hero" data-theme="night">
  <picture class="hero-bg" aria-hidden="true">
    <source media="(max-aspect-ratio: 1/1)" srcset="${img.p720} 720w, ${img.p1080} 1080w" sizes="100vw" />
    <img src="${img.w1920}" srcset="${img.w1280} 1280w, ${img.w1920} 1920w" sizes="100vw" width="1920" height="1569" alt="" fetchpriority="high" />
  </picture>
  <div class="wrap hero-copy">
    <nav class="crumbs" aria-label="${esc(u.breadcrumb)}"><ol>${crumbs.map((c, i) => i === crumbs.length - 1
      ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.href}">${esc(c.name)}</a></li>`).join('')}</ol></nav>
    <p class="eyebrow">${esc(page.eyebrow)}</p>
    <h1>${esc(page.h1)}</h1>
    <p class="lead">${esc(page.lead)}</p>
    <div class="ctas">
      <a class="btn btn--primary" href="${esc(calHref(id, 'hero'))}" data-cal-popup target="_blank" rel="noopener">${esc(u.cta)} ${icon.arrow}</a>
      <a class="btn btn--glass" href="${WA}" target="_blank" rel="noopener">${icon.wa} ${esc(u.hadi)}</a>
    </div>
  </div>
</section>`;
}

function sections(list = [], lang) {
  return list.map((s) => `<section class="block" data-theme="day">
  <div class="wrap split">
    <h2>${esc(s.h)}</h2>
    <div class="split-body">
${s.p ? `      <p>${esc(s.p)}</p>\n` : ''}${s.items ? `      <ul class="items">${s.items.map((it) => `<li class="card"><h3>${esc(it.t)}</h3><p>${esc(it.b)}</p></li>`).join('')}</ul>\n` : ''}${s.link ? `      <p><a class="more" href="${s.link.href}">${esc(s.link.label)} ${icon.arrow}</a></p>\n` : ''}    </div>
  </div>
</section>`).join('\n');
}

function quote(n, lang, T, withProjectLink = true) {
  const u = COPY[lang].ui;
  const c = CLIENTS[n];
  const L = T[lang];
  const tr = lang !== 'de' && u.translated ? `<p class="tr">${esc(u.translated)}</p>` : '';
  const project = withProjectLink ? ` · <a href="${route(c.page, lang)}">${esc(u.readMore)}</a>` : '';
  return `<figure class="quote card">
      <blockquote><p class="quote-title">${L[`kunden.${n}.title`]}</p><p>${L[`kunden.${n}.text`]}</p></blockquote>
      <figcaption><img src="${c.logo}" width="${c.w}" height="120" alt="" loading="lazy" decoding="async" /><span><b>${esc(c.name)}</b>${L[`kunden.${n}.who`]} · ${L[`kunden.${n}.meta`]}</span></figcaption>
      <p class="quote-links"><a href="https://www.trustpilot.com/review/hybote.ai" target="_blank" rel="noopener">${esc(u.trustpilot)}</a>${project}</p>${tr}
    </figure>`;
}

function proof(nums, lang, T) {
  if (!nums || !nums.length) return '';
  const u = COPY[lang].ui;
  return `<section class="block" data-theme="day">
  <div class="wrap">
    <h2 class="center">${esc(u.proofTitle)}</h2>
    <div class="quotes quotes--${nums.length}">
    ${nums.map((n) => quote(n, lang, T)).join('\n    ')}
    </div>
    <p class="note">${esc(u.reviewNote)}</p>
  </div>
</section>`;
}

function steps(lang) {
  const u = COPY[lang].ui;
  return `<section class="block" data-theme="day">
  <div class="wrap split">
    <h2>${esc(u.stepsTitle)}</h2>
    <ol class="steps">${u.steps.map((s, i) => `<li class="card"><span class="num">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.b)}</p></li>`).join('')}</ol>
  </div>
</section>`;
}

function faq(list, lang) {
  if (!list || !list.length) return '';
  const u = COPY[lang].ui;
  return `<section class="block" data-theme="day">
  <div class="wrap split">
    <h2>${esc(u.faqTitle)}</h2>
    <div class="faq">${list.map((f) => `<details class="card"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div>
</section>`;
}

function related(ids, lang) {
  if (!ids || !ids.length) return '';
  const u = COPY[lang].ui;
  const P = COPY[lang].pages;
  return `<section class="block" data-theme="day">
  <div class="wrap">
    <h2 class="center">${esc(u.related)}</h2>
    <ul class="related">${ids.map((r) => `<li><a class="card" href="${route(r, lang)}"><span class="eyebrow">${esc(P[r].eyebrow)}</span><b>${esc(P[r].h1)}</b>${icon.arrow}</a></li>`).join('')}</ul>
  </div>
</section>`;
}

function ctaBand(lang, id) {
  const u = COPY[lang].ui;
  return `<section class="cta-band" data-theme="night">
  <div class="wrap">
    <h2>${esc(u.ctaTitle)}</h2>
    <p>${esc(u.ctaBody)}</p>
    <div class="ctas">
      <a class="btn btn--primary" href="${esc(calHref(id, 'closing'))}" data-cal-popup target="_blank" rel="noopener">${esc(u.cta)} ${icon.arrow}</a>
      <a class="btn btn--glass" href="${WA}" target="_blank" rel="noopener">${icon.wa} ${esc(u.hadi)}</a>
    </div>
  </div>
</section>`;
}

function footer(lang) {
  const u = COPY[lang].ui;
  const P = COPY[lang].pages;
  return `<footer class="footer" data-theme="night">
  <div class="wrap footer-grid">
    <div>
      <a href="${HOME[lang]}" aria-label="HYBOTE"><img class="footer-logo" src="/logo-mobile-white.png" width="2328" height="374" alt="HYBOTE" loading="lazy" decoding="async" /></a>
      <p>${esc(u.footerTagline)}</p>
    </div>
    <nav aria-label="${esc(u.services)}">
      <h2>${esc(u.services)}</h2>
      ${SERVICES.map((s) => `<a href="${route(s, lang)}">${esc(P[s].eyebrow)}</a>`).join('\n      ')}
    </nav>
    <nav aria-label="HYBOTE">
      <h2>HYBOTE</h2>
      <a href="${route('work', lang)}">${esc(u.work)}</a>
      <a href="${route('insights', lang)}">${esc(u.insights)}</a>
      <a href="/benchmark/">Benchmark</a>
      <a href="/datenschutz.html?lang=${lang}">${esc(u.privacy)}</a>
      <a href="/agb.html?lang=${lang}">${esc(u.terms)}</a>
    </nav>
  </div>
  <p class="wrap copy">© 2026 Hybote AI Systems LLC</p>
</footer>`;
}

const tail = `  <script defer src="/_vercel/insights/script.js"></script>
  <script defer src="/track.js"></script>
  <script defer src="/calendly-popup.js"></script>
</body>
</html>
`;

const ORG = { '@type': 'Organization', '@id': SITE + '/#organization', name: 'HYBOTE', url: SITE + '/' };

function crumbList(lang, id) {
  const u = COPY[lang].ui;
  const P = COPY[lang].pages;
  const c = [{ name: u.home, href: HOME[lang] }];
  if (SERVICES.includes(id)) c.push({ name: u.services, href: HOME[lang] + '#leistungen' });
  if (id.startsWith('work/')) c.push({ name: u.work, href: route('work', lang) });
  const name = PROJECTS.includes(id) ? CLIENTS[P[id].client].name : id === 'work' ? u.work : id === 'insights' ? u.insights : P[id].eyebrow;
  c.push({ name, href: route(id, lang) });
  return c;
}

function jsonLd(lang, id, crumbs) {
  const P = COPY[lang].pages[id];
  const url = SITE + route(id, lang);
  const out = [{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE + c.href.split('#')[0] + (c.href.includes('#') ? '#' + c.href.split('#')[1] : '') })),
  }];
  if (SERVICES.includes(id)) {
    out.push({ '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service', name: P.eyebrow, serviceType: P.eyebrow, description: P.desc, url, inLanguage: lang, provider: ORG, areaServed: 'Worldwide' });
  }
  if (P.faq && P.faq.length) {
    out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: P.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  if (PROJECTS.includes(id)) {
    out.push({ '@context': 'https://schema.org', '@type': 'WebPage', url, name: P.title, description: P.desc, inLanguage: lang, publisher: ORG,
      about: { '@type': 'Organization', name: CLIENTS[P.client].name, url: P.site } });
  }
  return out.map(ld).join('\n  ');
}

function servicePage(lang, id, ctx) {
  const P = COPY[lang].pages[id];
  const crumbs = crumbList(lang, id);
  return `${head({ lang, id, page: P, cssV: ctx.cssV })}
  ${jsonLd(lang, id, crumbs)}
</head>
<body>
${nav(lang, id)}
<main>
${hero({ lang, id, page: P, img: ctx.img, crumbs })}
${sections(P.sections.slice(0, 1), lang)}
${id === 'ai-agents' ? scenes(ctx.src, ctx.T, lang) : ''}
${sections(P.sections.slice(1), lang)}
${proof(P.proof, lang, ctx.T)}
${steps(lang)}
${faq(P.faq, lang)}
${related(P.related, lang)}
${ctaBand(lang, id)}
</main>
${footer(lang)}
${tail}`;
}

function projectPage(lang, id, ctx) {
  const P = COPY[lang].pages[id];
  const u = COPY[lang].ui;
  const crumbs = crumbList(lang, id);
  const facts = `<section class="block" data-theme="day">
  <div class="wrap split">
    <dl class="facts card">
      <div><dt>${esc(u.facts.industry)}</dt><dd>${esc(P.industry)}</dd></div>
      <div><dt>${esc(u.facts.delivered)}</dt><dd>${esc(P.delivered)}</dd></div>
      <div><dt>${esc(u.facts.date)}</dt><dd>${esc(P.date)}</dd></div>
      <div><dd><a href="${P.site}" target="_blank" rel="noopener">${esc(u.visit)}</a></dd></div>
    </dl>
    <div class="split-body">${P.sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}</div>
  </div>
</section>
<section class="block" data-theme="day">
  <div class="wrap">
    <h2 class="center">${esc(u.proofTitle)}</h2>
    <div class="quotes quotes--1">${quote(P.client, lang, ctx.T, false)}</div>
    <p class="note">${esc(u.reviewNote)}</p>
  </div>
</section>`;
  return `${head({ lang, id, page: P, cssV: ctx.cssV })}
  ${jsonLd(lang, id, crumbs)}
</head>
<body>
${nav(lang, id)}
<main>
${hero({ lang, id, page: P, img: ctx.img, crumbs })}
${facts}
${related([...P.services, 'work'].filter((r) => r !== id), lang)}
${ctaBand(lang, id)}
</main>
${footer(lang)}
${tail}`;
}

function workPage(lang, id, ctx) {
  const P = COPY[lang].pages[id];
  const crumbs = crumbList(lang, id);
  const list = PROJECTS.map((p) => {
    const q = COPY[lang].pages[p];
    const c = CLIENTS[q.client];
    return `<li><a class="card project" href="${route(p, lang)}"><img src="${c.logo}" width="${c.w}" height="120" alt="" loading="lazy" decoding="async" /><span class="eyebrow">${esc(q.delivered)} · ${esc(q.date)}</span><b>${esc(c.name)}</b><span>${esc(q.h1)}</span>${icon.arrow}</a></li>`;
  }).join('');
  return `${head({ lang, id, page: P, cssV: ctx.cssV })}
  ${jsonLd(lang, id, crumbs)}
</head>
<body>
${nav(lang, id)}
<main>
${hero({ lang, id, page: P, img: ctx.img, crumbs })}
<section class="block" data-theme="day">
  <div class="wrap"><ul class="projects">${list}</ul></div>
</section>
${related(SERVICES, lang)}
${ctaBand(lang, id)}
</main>
${footer(lang)}
${tail}`;
}

// Insights: Benchmark und alle Artikel unter /insights/<slug>/ mit Titel, Beschreibung und Datum aus ihrem Kopf
function insightsPage(lang, id, ctx) {
  const P = COPY[lang].pages[id];
  const crumbs = crumbList(lang, id);
  const dir = join(ROOT, 'insights');
  const posts = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(dir, e.name, 'index.html')))
    .map((e) => {
      const h = readFileSync(join(dir, e.name, 'index.html'), 'utf8');
      const title = (h.match(/<h1>([^<]+)<\/h1>/) || [])[1];
      const desc = (h.match(/<meta name="description" content="([^"]+)"/) || [])[1];
      const date = (h.match(/<p class="meta">(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
      if (!title || !desc) throw new Error(`Insights-Artikel ${e.name}: Titel oder Beschreibung fehlt`);
      return { href: `/insights/${e.name}/`, title, desc, date };
    }).sort((a, b) => b.date.localeCompare(a.date));
  const bm = readFileSync(join(ROOT, 'benchmark/index.html'), 'utf8');
  const items = [{ href: '/benchmark/', title: plain((bm.match(/<title>([^<|]+)/) || [])[1] || 'Benchmark'), desc: (bm.match(/<meta name="description" content="([^"]+)"/) || [])[1] || '', date: 'Research' }, ...posts];
  return `${head({ lang, id, page: P, cssV: ctx.cssV })}
  ${jsonLd(lang, id, crumbs)}
</head>
<body>
${nav(lang, id)}
<main>
${hero({ lang, id, page: P, img: ctx.img, crumbs })}
<section class="block" data-theme="day">
  <div class="wrap"><ul class="posts">${items.map((p) => `<li><a class="card" href="${p.href}"><span class="eyebrow">${esc(p.date)}</span><b>${esc(plain(p.title))}</b><span>${p.desc}</span>${icon.arrow}</a></li>`).join('')}</ul></div>
</section>
${related(SERVICES, lang)}
${ctaBand(lang, id)}
</main>
${footer(lang)}
${tail}`;
}

export function build() {
  const src = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const ctx = { src, T: readT(src), img: heroImages(src), cssV: createHash('sha1').update(CSS).digest('hex').slice(0, 8) };
  const files = { 'pages.css': CSS };
  for (const id of Object.keys(ROUTES)) {
    for (const lang of LANGS) {
      if (!ROUTES[id][lang]) continue;
      if (!COPY[lang].pages[id]) throw new Error(`${lang}: Seite ${id} fehlt`);
      const html = SERVICES.includes(id) ? servicePage(lang, id, ctx)
        : PROJECTS.includes(id) ? projectPage(lang, id, ctx)
        : id === 'work' ? workPage(lang, id, ctx) : insightsPage(lang, id, ctx);
      files[ROUTES[id][lang].slice(1) + 'index.html'] = html;
    }
  }
  return files;
}

const CSS = `/* Leistungs-, Projekt- und Insights-Seiten. Erzeugt von build/pages.mjs, nicht von Hand ändern.
   Gleiche CI-Werte und Bedeutungs-Tokens wie die Startseite (index.html): Nacht oben, Tag im Inhalt. */
:root {
  --bg: #070b16; --s1: #0c1222; --s2: #131b30; --s3: #1c2740;
  --accent: #38BDF8; --accent-lt: #7DD3FC;
  --fg: #f5f1eb; --a1: #d4cfc8; --a2: #b0a898; --a3: #8b95aa;
  --glass: rgba(19, 27, 48, 0.5); --glass-strong: rgba(12, 18, 34, 0.88); --glass-edge: rgba(255, 255, 255, 0.09);
  --serif: 'Cormorant Garamond', Georgia, serif; --sans: 'Montserrat', system-ui, sans-serif;
  --radius: 12px; --maxw: 1180px; --gutter: clamp(16px, 4.6vw, 56px); --ease: cubic-bezier(0.16, 1, 0.3, 1);
}
:root, [data-theme="night"] {
  --ground: #070b16; --card: #0e1527; --ink: #f5f1eb; --ink-2: #d4cfc8; --ink-3: #8b95aa;
  --line: rgba(255, 255, 255, 0.09); --line-2: rgba(255, 255, 255, 0.16); --accent-text: #7DD3FC; --focus: #38BDF8; --card-shadow: none;
}
[data-theme="day"] {
  --ground: #EDF1F5; --card: #FFFFFF; --ink: #0B1220; --ink-2: #3D4757; --ink-3: #5B6576;
  --line: rgba(11, 18, 32, 0.1); --line-2: rgba(11, 18, 32, 0.18); --accent-text: #0369A1; --focus: #0369A1;
  --card-shadow: 0 1px 2px rgba(11, 18, 32, 0.04), 0 12px 32px -18px rgba(11, 18, 32, 0.18);
}
html[lang="ar"] { --serif: 'Cairo', sans-serif; --sans: 'Cairo', sans-serif; }
@view-transition { navigation: auto; }
.nav-inner { view-transition-name: site-nav; }
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bg); overflow-x: clip; }
body { margin: 0; background: var(--bg); color: var(--fg); font-family: var(--sans); font-size: 1.0625rem; line-height: 1.65; -webkit-font-smoothing: antialiased; }
[data-theme] { background: var(--ground); color: var(--ink); }
img { max-width: 100%; height: auto; }
a { color: inherit; }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; border-radius: 4px; }
h1, h2, h3 { margin: 0; font-weight: 400; }
h1, h2 { font-family: var(--serif); font-variant-numeric: lining-nums; letter-spacing: -0.01em; }
html[lang="ar"] h1, html[lang="ar"] h2 { letter-spacing: 0; font-weight: 600; }
p { margin: 0; }
.wrap { width: 100%; max-width: var(--maxw); margin-inline: auto; padding-inline: var(--gutter); }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 52px; padding: 0 26px; border-radius: 999px; font: 500 1rem/1.2 var(--sans); text-decoration: none; transition: background 200ms var(--ease), transform 200ms var(--ease); }
.btn:active { transform: scale(0.97); }
.btn--primary { background: var(--accent); color: var(--bg); }
.btn--primary:hover { background: var(--accent-lt); }
.btn--glass { color: var(--fg); background: var(--glass); border: 1px solid var(--glass-edge); -webkit-backdrop-filter: blur(18px) saturate(140%); backdrop-filter: blur(18px) saturate(140%); }
.btn--glass:hover { background: rgba(255, 255, 255, 0.1); }
.btn--small { min-height: 44px; padding: 0 20px; font-size: 0.9375rem; }
.btn .go { transition: transform 200ms var(--ease); }
.btn:hover .go, a.card:hover .go, .more:hover .go { transform: translateX(3px); }
html[dir="rtl"] .go { transform: scaleX(-1); }
html[dir="rtl"] .btn:hover .go, html[dir="rtl"] a.card:hover .go, html[dir="rtl"] .more:hover .go { transform: scaleX(-1) translateX(3px); }

.nav { position: fixed; inset: 12px 0 auto; z-index: 50; padding-inline: 12px; }
.nav-inner { max-width: var(--maxw); margin-inline: auto; display: flex; align-items: center; gap: 24px; min-height: 64px; padding: 0 10px 0 22px; border-radius: 999px; background: var(--glass-strong); border: 1px solid var(--glass-edge); -webkit-backdrop-filter: blur(18px) saturate(140%); backdrop-filter: blur(18px) saturate(140%); }
html[dir="rtl"] .nav-inner { padding: 0 22px 0 10px; }
.nav-logo { display: flex; align-items: center; min-height: 44px; }
.nav-logo img { height: 17px; width: auto; }
.nav-links { display: flex; gap: clamp(18px, 2.4vw, 32px); margin-inline-start: auto; }
.nav-links a, .lang a { color: var(--a1); text-decoration: none; font-size: 0.9375rem; }
.nav-links a:hover, .lang a:hover { color: var(--fg); }
.nav-right { display: flex; align-items: center; gap: 10px; }
.lang { display: flex; }
.lang a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; height: 44px; border-radius: 999px; font-size: 0.8125rem; letter-spacing: 0.06em; }
.lang a[aria-current] { background: rgba(255, 255, 255, 0.09); color: var(--fg); }
.nav-menu { display: none; position: relative; }
.nav-menu summary { display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px; background: rgba(255, 255, 255, 0.09); color: var(--fg); font-size: 0.9375rem; cursor: pointer; list-style: none; }
.nav-menu summary::-webkit-details-marker { display: none; }
.nav-panel { position: absolute; inset-inline-end: 0; top: calc(100% + 14px); display: grid; gap: 4px; min-width: 240px; padding: 14px; border-radius: 16px; background: var(--glass-strong); border: 1px solid var(--glass-edge); -webkit-backdrop-filter: blur(18px) saturate(140%); backdrop-filter: blur(18px) saturate(140%); }
.nav-panel a:not(.btn) { display: flex; align-items: center; min-height: 44px; padding: 0 10px; color: var(--a1); text-decoration: none; }
.nav-panel .btn { margin-top: 8px; }
@media (max-width: 899px) { .nav-links { display: none; } .nav-right { margin-inline-start: auto; } .nav-menu { display: block; } }
@media (max-width: 559px) { .nav-cta { display: none; } .nav-inner { padding-inline-end: 6px; } .lang a { min-width: 40px; } }

.hero { position: relative; isolation: isolate; overflow: hidden; padding: clamp(140px, 20vh, 200px) 0 clamp(72px, 10vw, 120px); }
.hero-bg, .hero-bg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; }
.hero::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg, rgba(7, 11, 22, 0.92) 0%, rgba(7, 11, 22, 0.78) 45%, rgba(7, 11, 22, 0.35) 100%), linear-gradient(180deg, rgba(7, 11, 22, 0) 70%, #070b16 100%); }
html[dir="rtl"] .hero::after { background: linear-gradient(270deg, rgba(7, 11, 22, 0.92) 0%, rgba(7, 11, 22, 0.78) 45%, rgba(7, 11, 22, 0.35) 100%), linear-gradient(180deg, rgba(7, 11, 22, 0) 70%, #070b16 100%); }
@media (max-aspect-ratio: 1/1) { .hero::after { background: linear-gradient(180deg, rgba(7, 11, 22, 0.7) 0%, rgba(7, 11, 22, 0.85) 60%, #070b16 100%); } }
.hero-copy { max-width: var(--maxw); }
.hero-copy > * { max-width: 760px; }
.hero-copy > h1 { max-width: 980px; }
.crumbs ol { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 28px; padding: 0; list-style: none; font-size: 0.8125rem; color: var(--a3); }
.crumbs li + li::before { content: "/"; margin-inline-end: 6px; color: var(--a3); }
.crumbs a { color: var(--a1); text-decoration: none; }
.crumbs a:hover { color: var(--fg); }
.eyebrow { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 18px; font-size: 0.8125rem; font-weight: 500; letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent-text); }
html[lang="ar"] .eyebrow { letter-spacing: 0; font-size: 0.875rem; }
.eyebrow::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.hero h1 { font-size: clamp(2.6rem, 5.6vw, 4.75rem); line-height: 1.02; color: var(--fg); }
html[lang="ar"] .hero h1 { font-size: clamp(2.1rem, 4.4vw, 3.6rem); line-height: 1.3; }
.lead { margin-top: 26px; font-size: clamp(1.0625rem, 1.4vw, 1.25rem); line-height: 1.65; color: var(--a1); }
.ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 36px; }
@media (max-width: 559px) { .ctas .btn { flex: 1 1 100%; } }

.block { padding-block: clamp(64px, 8vw, 112px); }
.block + .block { padding-top: 0; }
.block h2 { font-size: clamp(2rem, 3.6vw, 3rem); line-height: 1.08; }
html[lang="ar"] .block h2 { font-size: clamp(1.7rem, 3vw, 2.5rem); line-height: 1.35; }
.center { text-align: center; margin-bottom: clamp(32px, 4vw, 48px); }
.split { display: grid; gap: 28px 64px; }
@media (min-width: 900px) { .split { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); } }
.split-body > p { color: var(--ink-2); font-size: 1.0625rem; max-width: 68ch; }
.split-body > p + p, .split-body > p + .items, .split-body > .items + p { margin-top: 22px; }
.split-body h2 { font-size: clamp(1.6rem, 2.6vw, 2.1rem); margin-bottom: 12px; }
.split-body h2:not(:first-child) { margin-top: 40px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--card-shadow); }
.items { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
@media (min-width: 640px) { .items { grid-template-columns: 1fr 1fr; } }
.items li { padding: 22px 22px 24px; }
.items h3, .steps h3 { font-size: 1.0625rem; font-weight: 600; color: var(--ink); }
.items p, .steps p { margin-top: 8px; font-size: 0.9375rem; color: var(--ink-2); }
.more { display: inline-flex; align-items: center; gap: 8px; color: var(--accent-text); font-weight: 500; text-decoration: none; }
.more:hover { text-decoration: underline; text-underline-offset: 4px; }

.steps { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.steps li { position: relative; padding: 22px 22px 24px 72px; }
html[dir="rtl"] .steps li { padding: 22px 72px 24px 22px; }
.steps .num { position: absolute; inset-inline-start: 22px; top: 20px; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--line-2); font-size: 0.875rem; font-weight: 600; color: var(--accent-text); }

.faq { display: grid; gap: 10px; }
.faq details { padding: 0 22px; }
.faq summary { display: flex; justify-content: space-between; gap: 16px; padding: 20px 0; font-weight: 500; color: var(--ink); cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; flex-shrink: 0; font-size: 1.25rem; line-height: 1; color: var(--ink-3); }
.faq details[open] summary::after { content: "\\2212"; }
.faq details p { padding-bottom: 22px; color: var(--ink-2); font-size: 0.9375rem; }

.quotes { display: grid; gap: 16px; }
@media (min-width: 900px) { .quotes--2 { grid-template-columns: 1fr 1fr; } .quotes--1 { max-width: 820px; margin-inline: auto; } }
.quote { margin: 0; padding: clamp(24px, 3vw, 36px); display: flex; flex-direction: column; gap: 20px; }
.quote blockquote { margin: 0; }
.quote-title { font-family: var(--serif); font-size: clamp(1.4rem, 2.2vw, 1.75rem); line-height: 1.2; color: var(--ink); margin-bottom: 12px; }
.quote blockquote p:not(.quote-title) { color: var(--ink-2); }
.quote figcaption { display: flex; align-items: center; gap: 14px; margin-top: auto; font-size: 0.875rem; color: var(--ink-3); }
.quote figcaption img { height: 40px; width: auto; padding: 6px 10px; border-radius: 8px; background: #0B1220; }
.quote figcaption b { display: block; color: var(--ink); font-weight: 600; }
.quote-links { font-size: 0.875rem; color: var(--ink-3); }
.quote-links a { color: var(--accent-text); }
.tr { font-size: 0.8125rem; color: var(--ink-3); }
.note { max-width: 760px; margin: 24px auto 0; text-align: center; font-size: 0.8125rem; color: var(--ink-3); }

.facts { margin: 0; padding: 24px; display: grid; gap: 18px; align-self: start; }
.facts dt { font-size: 0.8125rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-3); }
html[lang="ar"] .facts dt { letter-spacing: 0; font-size: 0.875rem; }
.facts dd { margin: 4px 0 0; color: var(--ink); font-weight: 500; }
.facts a { color: var(--accent-text); }

.related, .projects, .posts { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; }
@media (min-width: 760px) { .related { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); } .projects { grid-template-columns: repeat(3, 1fr); } .posts { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); } }
.related a, .projects a, .posts a { height: 100%; display: flex; flex-direction: column; gap: 10px; padding: 24px; text-decoration: none; color: var(--ink); transition: border-color 200ms var(--ease), transform 200ms var(--ease); }
.related a:hover, .projects a:hover, .posts a:hover { border-color: var(--line-2); transform: translateY(-2px); }
.related b, .projects b, .posts b { font-family: var(--serif); font-size: 1.5rem; line-height: 1.15; font-weight: 400; }
html[lang="ar"] .related b, html[lang="ar"] .projects b, html[lang="ar"] .posts b { font-weight: 600; font-size: 1.25rem; line-height: 1.4; }
.related .eyebrow, .projects .eyebrow, .posts .eyebrow { margin-bottom: 0; }
.projects span:not(.eyebrow), .posts span:not(.eyebrow) { color: var(--ink-2); font-size: 0.9375rem; }
.related .go, .projects .go, .posts .go { margin-top: auto; color: var(--accent-text); }
.projects img { height: 48px; width: auto; align-self: flex-start; padding: 8px 12px; border-radius: 8px; background: #0B1220; }

.scenes { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (min-width: 900px) { .scenes { grid-template-columns: repeat(4, 1fr); } }
.scenes figure { margin: 0; }
.scenes img { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: var(--radius); }
.scenes figcaption { margin-top: 10px; font-size: 0.875rem; font-weight: 500; color: var(--ink-2); }
.cta-band { padding-block: clamp(80px, 10vw, 136px); text-align: center; }
.cta-band h2 { font-size: clamp(2.2rem, 4.2vw, 3.5rem); line-height: 1.05; }
html[lang="ar"] .cta-band h2 { font-size: clamp(1.8rem, 3.4vw, 2.75rem); line-height: 1.35; }
.cta-band p { max-width: 620px; margin: 20px auto 0; color: var(--ink-2); }
.cta-band .ctas { justify-content: center; }

.footer { padding: 56px 0 32px; border-top: 1px solid var(--line); }
.footer-grid { display: grid; gap: 32px; }
@media (min-width: 760px) { .footer-grid { grid-template-columns: 2fr 1fr 1fr; } }
.footer-logo { height: 18px; width: auto; }
.footer p { margin-top: 14px; color: var(--ink-3); font-size: 0.9375rem; }
.footer nav { display: flex; flex-direction: column; gap: 4px; }
.footer h2 { font-family: var(--sans); font-size: 0.8125rem; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 8px; }
.footer nav a { padding: 6px 0; color: var(--ink-2); text-decoration: none; font-size: 0.9375rem; }
.footer nav a:hover { color: var(--ink); }
.footer .copy { margin-top: 40px; font-size: 0.8125rem; }
@media (max-width: 759px) { .footer nav { flex-direction: row; flex-wrap: wrap; column-gap: 20px; } .footer h2 { flex-basis: 100%; margin-bottom: 0; } .footer-grid { gap: 24px; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none; } @view-transition { navigation: none; } }
`;

// Aufruf als Skript: alle Seiten schreiben
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [rel, content] of Object.entries(build())) {
    const file = join(ROOT, rel);
    if (!existsSync(dirname(file))) mkdirSync(dirname(file), { recursive: true });
    const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
    if (old === content) console.log(`  unverändert  ${rel}`);
    else { writeFileSync(file, content); console.log(`  geschrieben  ${rel}`); }
  }
}
