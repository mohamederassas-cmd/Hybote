// Vorgerenderte Sprachseiten der Startseite: / (EN), /de/, /ar/
//
//   node build/i18n-pages.mjs
//
// index.html ist die Quelle: englische Inline-Texte plus das Wörterbuch T. Das Skript setzt je Sprache alle
// data-i18n-Texte und die Attribute (-ph, -alt, -aria) aus T ein, dazu <html lang dir>, den Kopf (Titel,
// Beschreibung, OG, Canonical, hreflang, Schrift-Preloads), den Sprachumschalter, die Links auf die Rechtstexte,
// das statische Demo-Transkript, das Erklärvideo und die JSON-LD-Blöcke für Video und FAQ.
// Es schreibt index.html (dort ändern sich nur Kopf und JSON-LD), de/index.html und ar/index.html.
// verify.mjs prüft, dass alle drei einer frischen Erzeugung entsprechen: nach jeder Änderung an index.html
// dieses Skript laufen lassen.
//
// Warum ohne Parser: ein Parser würde die ganze Datei neu serialisieren (Entities, <br/>) und die
// String-Prüfungen in verify.mjs brechen. Jede Ersetzung prüft, dass sie ihr Ziel findet, sonst bricht sie ab.
//
// iCloud: Ordner de/ und ar/ werden nur angelegt, wenn sie fehlen, und nie gelöscht (sonst entstehen
// Konfliktkopien wie „de 2/“, die Vercel als echte Adressen ausliefern würde).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES as PAGE_ROUTES } from './pages/routes.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LANGS = ['en', 'de', 'ar'];
export const SITE = 'https://hybote.ai';
export const PATHS = { en: '/', de: '/de/', ar: '/ar/' };
export const FILES = { en: 'index.html', de: 'de/index.html', ar: 'ar/index.html' };
const LOCALE = { en: 'en_US', de: 'de_DE', ar: 'ar_AE' };
// Das Erklärvideo gibt es auf Englisch und Deutsch; Arabisch zeigt die englische Fassung (Hinweis video.caption)
const VIDEO = {
  en: { mp4: '/media/hybote-explainer-en.mp4', poster: '/media/hybote-explainer-poster.jpg', lang: 'en' },
  de: { mp4: '/media/hybote-praesentation-de.mp4', poster: '/media/hybote-praesentation-poster-de.jpg', lang: 'de' },
};
VIDEO.ar = VIDEO.en;
// Ablauf des statischen Transkripts (ohne Skript sichtbar), wie ihn das Demo-Skript mit den ersten Antworten spielt
const DEMO_FLOW = ['u0', 'a0', 'c1a', 'a1a', 'c2a', 'a2a', 'c3a', 'a3a', 's1', 'a4'];

export function readT(html) {
  const a = html.indexOf('const T = {');
  if (a === -1) throw new Error('Wörterbuch T nicht gefunden');
  return eval('(' + html.slice(a + 'const T = '.length, html.indexOf('\n};', a) + 2) + ')');
}

const attr = (v) => String(v).replace(/"/g, '&quot;');
const plain = (v) =>
  String(v).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function once(s, find, repl, what) {
  const i = s.indexOf(find);
  if (i === -1 || s.indexOf(find, i + 1) !== -1) throw new Error(`${what}: nicht genau einmal gefunden`);
  return s.slice(0, i) + repl + s.slice(i + find.length);
}

function head(lang, L) {
  const url = SITE + PATHS[lang];
  const fonts = lang === 'ar'
    ? ['  <link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin />']
    : [
        '  <link rel="preload" href="/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin />',
        '  <link rel="preload" href="/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossorigin />',
      ];
  return [
    '<!-- i18n:head: schreibt build/i18n-pages.mjs je Sprache aus T (meta.*), hier nicht von Hand ändern -->',
    `  <title>${L['meta.title']}</title>`,
    `  <meta name="description" content="${attr(L['meta.desc'])}" />`,
    '  <meta name="robots" content="index, follow" />',
    '  <meta name="theme-color" content="#070b16" />',
    `  <link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `  <link rel="alternate" hreflang="${l}" href="${SITE + PATHS[l]}" />`),
    `  <link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
    '  <meta property="og:type" content="website" />',
    '  <meta property="og:site_name" content="HYBOTE" />',
    `  <meta property="og:locale" content="${LOCALE[lang]}" />`,
    ...LANGS.filter((l) => l !== lang).map((l) => `  <meta property="og:locale:alternate" content="${LOCALE[l]}" />`),
    `  <meta property="og:url" content="${url}" />`,
    `  <meta property="og:title" content="${attr(L['meta.title'])}" />`,
    `  <meta property="og:description" content="${attr(L['meta.desc'])}" />`,
    '  <meta property="og:image" content="https://hybote.ai/og-image.png?v=2" />',
    '  <meta property="og:image:width" content="1200" />',
    '  <meta property="og:image:height" content="630" />',
    '  <meta name="twitter:card" content="summary_large_image" />',
    `  <meta name="twitter:title" content="${attr(L['meta.title'])}" />`,
    `  <meta name="twitter:description" content="${attr(L['meta.desc'])}" />`,
    '  <meta name="twitter:image" content="https://hybote.ai/og-image.png?v=2" />',
    ...fonts,
    '  <!-- /i18n:head -->',
  ].join('\n');
}

function videoLd(lang, L) {
  const v = VIDEO[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: plain(L['video.h2']).replace(/\.$/, ''),
    description: plain(L['video.sub']),
    thumbnailUrl: SITE + v.poster,
    contentUrl: SITE + v.mp4,
    uploadDate: '2026-10-16T18:00:00+02:00',
    duration: 'PT1M17S',
    inLanguage: v.lang,
    publisher: { '@id': SITE + '/#organization' },
  };
}

function webPageLd(lang, L) {
  const url = SITE + PATHS[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url + '#webpage',
    url,
    name: plain(L['meta.title']),
    description: plain(L['meta.desc']),
    inLanguage: lang,
    isPartOf: { '@id': SITE + '/#website' },
    about: { '@id': SITE + '/#organization' },
    publisher: { '@id': SITE + '/#organization' },
  };
}

// FAQ-Strukturdaten in der Reihenfolge der sichtbaren FAQ (data-i18n="faq.qN"), Texte ohne HTML
function faqLd(src, L, lang) {
  const nums = [...src.matchAll(/data-i18n="faq\.q(\d+)"/g)].map((m) => m[1]);
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': SITE + PATHS[lang] + '#faq',
    inLanguage: lang,
    mainEntity: nums.map((n) => ({
      '@type': 'Question',
      name: plain(L['faq.q' + n]),
      acceptedAnswer: { '@type': 'Answer', text: plain(L['faq.a' + n]) },
    })),
  };
}

const ld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;

// Inhalte mit data-i18n: der Inline-Text muss T.en entsprechen (prüft auch verify.mjs), dann wird er ersetzt
function texts(seg, T, lang) {
  let out = '';
  let pos = 0;
  const re = /<([a-zA-Z][a-zA-Z0-9]*)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>/g;
  for (let m; (m = re.exec(seg)); ) {
    const [open, tag, key] = m;
    const start = m.index + open.length;
    const en = T.en[key];
    if (en === undefined) throw new Error(`data-i18n="${key}" fehlt in T.en`);
    if (!seg.startsWith(en + `</${tag}>`, start)) throw new Error(`Inline-Text von ${key} entspricht nicht T.en`);
    out += seg.slice(pos, start) + (T[lang][key] ?? en);
    pos = start + en.length;
    re.lastIndex = pos;
  }
  return out + seg.slice(pos);
}

// Attribute: Platzhalter, alt, aria-label und die Links auf die Rechtstexte
function attributes(seg, T, lang) {
  const L = T[lang];
  const set = (tag, name, value) => {
    const re = new RegExp(`(\\s${name}=")[^"]*(")`);
    if (!re.test(tag)) throw new Error(`${name} fehlt in ${tag.slice(0, 80)}`);
    return tag.replace(re, (_, a, b) => a + attr(value) + b);
  };
  return seg.replace(/<[a-zA-Z][^>]*>/g, (tag) => {
    let t = tag;
    const key = (n) => (t.match(new RegExp(`\\sdata-i18n-${n}="([^"]+)"`)) || [])[1];
    for (const [n, name] of [['ph', 'placeholder'], ['alt', 'alt'], ['aria', 'aria-label']]) {
      const k = key(n);
      if (k) t = set(t, name, L[k] ?? T.en[k]);
    }
    // Links auf Leistungs-, Projekt- und Insights-Seiten: Adresse der Seitensprache, sonst die englische
    const page = (t.match(/\sdata-page="([^"]+)"/) || [])[1];
    if (page) {
      if (!PAGE_ROUTES[page]) throw new Error(`data-page="${page}" fehlt in build/pages/routes.mjs`);
      t = set(t, 'href', PAGE_ROUTES[page][lang] || PAGE_ROUTES[page].en);
    }
    const legal = (t.match(/\sdata-legal="([^"]+)"/) || [])[1];
    if (legal) t = set(t, 'href', `${legal}?lang=${lang}`);
    return t;
  });
}

export function generate(lang, src) {
  if (!LANGS.includes(lang)) throw new Error(`Sprache ${lang} unbekannt`);
  const T = readT(src);
  const L = T[lang];
  for (const k of ['meta.title', 'meta.desc']) if (!L[k]) throw new Error(`${k} fehlt in T.${lang}`);

  // HTML und Skripte/Styles trennen: ersetzt wird nur im HTML, bei Skripten nur JSON-LD für Video und FAQ
  const parts = src.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/);
  const out = parts.map((p, i) => {
    if (i % 2) {
      if (!p.startsWith('<script type="application/ld+json">')) return p;
      const json = JSON.parse(p.replace(/^<script[^>]*>|<\/script>$/g, ''));
      if (json['@type'] === 'VideoObject') return ld(videoLd(lang, L));
      if (json['@type'] === 'FAQPage') return ld(faqLd(src, L, lang));
      if (json['@type'] === 'WebPage') return ld(webPageLd(lang, L));
      return p;
    }
    return attributes(texts(p, T, lang), T, lang);
  }).join('');

  let h = out;
  h = once(h, '<html lang="en">', `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>`, '<html>');

  // Kopf zwischen den Markierungen
  const a = h.indexOf('<!-- i18n:head');
  const b = h.indexOf('<!-- /i18n:head -->');
  if (a === -1 || b === -1) throw new Error('Kopf-Markierungen fehlen');
  h = h.slice(0, a) + head(lang, L) + h.slice(b + '<!-- /i18n:head -->'.length);

  // Sprachumschalter: echte Links, die aktuelle Sprache mit aria-current
  h = h.replace(/(<div class="lang" role="group"[^>]*>)[\s\S]*?(\n\s*<\/div>)/, (_, open, close) =>
    open + LANGS.map((l) =>
      `\n        <a id="btn-${l}" href="${PATHS[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`
    ).join('') + close);

  // Demo: Transkript ohne Skript in der Seitensprache, Sprachknöpfe der Demo
  h = h.replace(/(<div class="chat" id="demo-chat"[^>]*?) lang="en">([\s\S]*?)(\n\s*<\/div>\n\s*<div class="chips")/, (_, open, body, close) => {
    let i = 0;
    const text = DEMO_FLOW.map((k) => (L['demo.' + k] ?? T.en['demo.' + k]).replace('{slot}', L['demo.s1']));
    const msgs = body.replace(/(<div class="msg msg--(?:buyer|agent)">)[\s\S]*?(<time>)/g, (__, o, t) => o + text[i++] + t);
    if (i !== DEMO_FLOW.length) throw new Error(`Demo-Transkript: ${i} statt ${DEMO_FLOW.length} Nachrichten`);
    return `${open} lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>${msgs}${close}`;
  });
  h = h.replace(/(data-demo-lang="(en|de|ar)" aria-pressed=")(?:true|false)(")/g, (_, o, l, c) => o + String(l === lang) + c);

  // Erklärvideo
  const v = VIDEO[lang];
  h = once(h, 'poster="/media/hybote-explainer-poster.jpg"', `poster="${v.poster}"`, 'Video-Poster');
  h = once(h, '<source src="/media/hybote-explainer-en.mp4"', `<source src="${v.mp4}"`, 'Video-Quelle');
  return h;
}

// Aufruf als Skript: alle drei Seiten schreiben (EN zuerst, DE und AR aus der frischen EN-Fassung)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const en = generate('en', readFileSync(join(ROOT, FILES.en), 'utf8'));
  for (const l of LANGS) {
    const html = l === 'en' ? en : generate(l, en);
    const file = join(ROOT, FILES[l]);
    if (!existsSync(dirname(file))) mkdirSync(dirname(file));
    const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
    if (old === html) console.log(`  unverändert  ${FILES[l]}`);
    else { writeFileSync(file, html); console.log(`  geschrieben  ${FILES[l]}`); }
  }
}
