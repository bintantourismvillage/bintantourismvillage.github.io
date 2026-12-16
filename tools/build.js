#!/usr/bin/env node
/*
 * Discover Bintan build script (Node.js 18+, no packages needed).
 *
 *   node tools/build.js
 *
 * 1. Reads content/sites/*.json and content/home.json (the files Pages CMS edits) and checks every record.
 *    If anything required is wrong it stops and changes nothing. A new location that is not complete yet
 *    is left out, so it never holds up the rest of the website.
 * 2. Rewrites the menu, site cards and editable text on index.html, and js/sites-data.js (used by the map).
 * 3. Writes one page per site to sites/<slug>.html.
 * 4. Does the same in Bahasa Indonesia (id/) and Mandarin (zh/). Labels and buttons come from
 *    js/lang/id.js and js/lang/zh.js.
 *
 * GitHub runs this by itself after every change (see .github/workflows/build.yml).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { readContent, tx, str } = require(path.join(__dirname, 'content.js'));
const { sites: ALL_SITES, text: SITE_TEXT, home: HOME, errors: contentErrors, siteErrors } = readContent();
const { esc, hasValidLocation, hasMapSpot, MAP, dirURL, mapSVG, picture, glyph, XY, uiFor, t, localize } = require(path.join(ROOT, 'js/shared.js'));

// ---------- 1. Validate ----------
const allErrors = [...contentErrors], warnings = [], skipped = [];
const hasPage = s => fs.existsSync(path.join(ROOT, 'sites', `${s.slug}.html`));
const isHttps = u => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
const okHref = h => /^(tel:\+?[0-9]{6,}|mailto:[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(h) || isHttps(h);
const slugs = new Set();

const SITES = ALL_SITES.filter(s => {
  const where = s.name || s.slug || 'A site without a name';
  const errors = siteErrors.get(s).map(e => `${where}: ${e}`), noteCount = warnings.length;
  if (!s.name) errors.push(`${where}: missing name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug || '')) errors.push(`${where}: slug must be lowercase letters, numbers and hyphens`);
  if (slugs.has(s.slug)) errors.push(`${where}: slug "${s.slug}" is used twice`);
  slugs.add(s.slug);
  const hasLatLng = s.lat !== undefined || s.lng !== undefined;
  if (hasLatLng && !hasValidLocation(s)) errors.push(`${where}: the map coordinates are outside Bintan. Check that the two numbers are the right way round`);
  if (!hasLatLng && !s.directionsUrl && !s.accessNote) errors.push(`${where}: needs map coordinates, a Google Maps link or a note on how to get there`);
  if (s.directionsUrl && !isHttps(s.directionsUrl)) errors.push(`${where}: the Google Maps link must be a full https:// link`);
  if (s.accessVia && !ALL_SITES.some(o => o.slug === s.accessVia)) warnings.push(`${where}: "Visitors set off from" points to a location that is gone, so its button is left out`);
  if (s.video && s.video.src && !/^https?:/.test(s.video.src) && !fs.existsSync(path.join(ROOT, 'sites', s.video.src))) errors.push(`${where}: video file not found: ${s.video.src}`);
  if (s.steps && s.steps.video && s.steps.video.src && !fs.existsSync(path.join(ROOT, 'sites', s.steps.video.src))) errors.push(`${where}: step video file not found: ${s.steps.video.src}`);
  [s.logo && s.logo.src, s.flyer && s.flyer.src, ...((s.flyer && s.flyer.pages) || []), ...['id', 'zh'].flatMap(c => { const o = SITE_TEXT[c][s.slug]; return [o.flyerSrc, ...(o.flyerPages || [])]; }), s.video && s.video.poster, s.steps && s.steps.video && s.steps.video.poster]
    .filter(Boolean).forEach(f => { if (!/^https?:/.test(f) && !fs.existsSync(path.join(ROOT, 'sites', f))) errors.push(`${where}: file not found: ${f.replace('../', '')}`); });
  if (s.video && !s.video.src) warnings.push(`${where}: video not added yet, showing a "coming soon" box`);
  if (!hasMapSpot(s)) errors.push(`${where}: no place for its pin on the map. Fill in the map coordinates, or a pin position inside ${MAP.width} x ${MAP.height}`);
  if (!s.summary) errors.push(`${where}: missing summary`);
  if (!Array.isArray(s.description) || !s.description.length) errors.push(`${where}: missing description`);
  (s.photos || []).forEach((p, j) => {
    if (!p.src) errors.push(`${where}: photo ${j + 1} has no src`);
    if (!p.alt) errors.push(`${where}: photo ${j + 1} needs alt text describing it`);
    if (p.src && !/^https?:/.test(p.src) && !fs.existsSync(path.join(ROOT, 'sites', p.src))) errors.push(`${where}: photo file not found: ${p.src}`);
  });
  if (s.website && !isHttps(s.website)) errors.push(`${where}: website must be a full https:// link`);
  (s.contacts || []).forEach((c, j) => {
    if (!c.value || !c.href) errors.push(`${where}: contact ${j + 1} needs both value and href`);
    else if (!okHref(c.href)) errors.push(`${where}: contact ${j + 1} link "${c.href}" should start with tel:, mailto: or https://`);
  });
  if (!(s.contacts || []).length) warnings.push(`${where}: no contact details yet (the PRD needs at least one before launch)`);
  if (!(s.photos || []).length) warnings.push(`${where}: no photos yet, showing the cartoon placeholder`);
  if (!s.approved) warnings.push(`${where}: not marked approved, page shows a draft note`);
  if (!errors.length) return true;
  if (hasPage(s)) { allErrors.push(...errors); return true; }
  warnings.length = noteCount;                      // new and not finished: wait until it is
  skipped.push(`${where} is not on the website yet. Still needed: ${errors.map(e => e.slice(where.length + 2)).join('; ')}`);
  slugs.delete(s.slug);
  return false;
});
const errors = allErrors;
const notice = msg => console.warn(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  note: ${msg}`);
skipped.forEach(notice);

warnings.forEach(w => console.warn('  note: ' + w));
const warnCount = warnings.length;
if (errors.length) {
  errors.forEach(e => console.error((process.env.GITHUB_ACTIONS ? '::error::' : '  ERROR: ') + e));
  console.error(`\n${errors.length} problem(s) found. Nothing was written. Correct them in Pages CMS (or content/) and run again.`);
  process.exit(1);
}

// ---------- Languages ----------
// English is the main version (index.html and sites/). Each other language gets its own folder
// (id/, zh/) built from the same data plus its translation file in js/lang/.
const LANGS = [
  { code: 'en', htmlLang: 'en', name: 'English', short: 'EN', dir: '' },
  { code: 'id', htmlLang: 'id', name: 'Bahasa Indonesia', short: 'ID', dir: 'id/', locale: 'id_ID' },
  { code: 'zh', htmlLang: 'zh-Hans', name: '中文', short: '中文', dir: 'zh/', locale: 'zh_CN',
    // Chinese characters need their own font, loaded after the main one.
    font: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap' }
];
LANGS.forEach(L => { L.data = L.code === 'en' ? null : require(path.join(ROOT, 'js/lang', `${L.code}.js`)); });
LANGS.filter(L => L.data).forEach(L => { L.data.sites = SITE_TEXT[L.code]; });
const BUILT = LANGS;

// Missing translations are not errors: English shows instead. List them so they can be filled in.
BUILT.filter(L => L.data).forEach(L => SITES.forEach(s => {
  ['summary', 'description'].forEach(k => { if (!L.data.sites[s.slug][k]) warnings.push(`${L.name}: ${s.name} has no ${k} yet, showing English`); });
}));

// The language switch in the menu bar. `fromRoot` is the path from this page back to the main folder;
// `page` is this page's path inside a language folder ('index.html' or 'sites/<slug>.html').
const langSwitch = (cur, fromRoot, page) => {
  const items = LANGS.map(L => `<li><a href="${fromRoot}${L.dir}${page}" hreflang="${L.htmlLang}" lang="${L.htmlLang}"${L.code === cur.code ? ' aria-current="true"' : ''}>${esc(L.name)}</a></li>`).join('');
  return `<!-- LANG-SWITCH:START (generated by tools/build.js) -->
    <details class="langs"><summary><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span class="sr">${esc(uiFor(cur.data).language)}: ${esc(cur.name)}</span><span aria-hidden="true">${esc(cur.short)}</span></summary><ul>${items}</ul></details>
    <!-- LANG-SWITCH:END -->`;
};
const setSwitch = (html, sw) => html.replace(/<!-- LANG-SWITCH:START[\s\S]*?<!-- LANG-SWITCH:END -->/, sw);

const fill = (html, name, content) => {
  const re = new RegExp(`(<!-- ${name}:START[^>]*-->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) { console.error(`ERROR: index.html is missing the ${name} markers.`); process.exit(1); }
  return html.replace(re, (_, a, b) => `${a}\n${content}\n${b}`);
};

// Translate the home page: every [English, translation] pair in js/lang/<code>.js replaces that exact
// text (or attribute value) in index.html. A pair whose English is no longer on the page is reported.
const translateHome = (html, L) => {
  const dict = new Map((L.data.home || []).map(([en, tr]) => [en.trim(), tr]));
  const used = new Set();
  const swap = t => { const k = t.trim(); if (!dict.has(k)) return t; used.add(k); return t.replace(k, dict.get(k)); };
  const sw = html.match(/<!-- LANG-SWITCH:START[\s\S]*?<!-- LANG-SWITCH:END -->/);
  html = html
    .replace(/(<(?!script|style)[^>]*>)([^<]+)(?=<)/g, (m, tag, text) => tag + swap(text))
    .replace(/(\s(?:aria-label|alt|content|title)=")([^"]*)(")/g, (m, a, v, b) => a + swap(v) + b);
  if (sw) html = setSwitch(html, sw[0]);
  for (const k of dict.keys()) if (!used.has(k)) errors.push(`${L.name}: home page text "${k.slice(0, 60)}${k.length > 60 ? '…' : ''}" is in js/lang/${L.code}.js but no longer in index.html. Update the English side of that line.`);
  return html;
};

// Paths: pages in id/ and zh/ sit one folder deeper, so links to the shared files need one more ../
const deeper = html => html.replace(/(\s(?:href|src|content|poster)=")(?=(?:\.\.\/)*(?:assets|css|js)\/)/g, '$1../');

// ---------- 2. Home pages ----------
const indexPath = path.join(ROOT, 'index.html');
const SOURCE_HTML = fs.readFileSync(indexPath, 'utf8');
if (!SOURCE_HTML.includes('<!-- LANG-SWITCH:START')) { console.error('ERROR: index.html is missing the LANG-SWITCH markers (inside the header, after </nav>).'); process.exit(1); }

// Text, pictures and links on the home page that can be changed in Pages CMS (content/home.json).
// In index.html they are marked data-edit="<field>" (text), data-edit-img (picture) or data-edit-href (link).
// {number} (or {Number} at the start of a sentence) becomes how many locations there are.
const NUMBERS = {
  en: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),
  id: 'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split(' ').concat('dua tiga empat lima enam tujuh delapan sembilan'.split(' ').map(n => `${n} belas`), 'dua puluh'),
  zh: '零 一 两 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十'.split(' ')
};
const numbered = (text, L) => {
  const n = NUMBERS[L.code][SITES.length] || String(SITES.length);
  return text.replace(/\{number\}/g, n).replace(/\{Number\}/g, n[0].toUpperCase() + n.slice(1));
};
const homeText = (key, L) => numbered(tx(HOME[key], L.code) || tx(HOME[key], 'en'), L);
const homeImg = key => str((HOME[key] || {}).image).replace(/^\/+/, '');
['heroPhoto', 'badgeLogo'].forEach(k => { if (homeImg(k) && !fs.existsSync(path.join(ROOT, homeImg(k)))) errors.push(`Home page: picture not found: ${homeImg(k)}`); });
if (str(HOME.badgeLink) && !isHttps(str(HOME.badgeLink))) errors.push('Home page: the badge link must be a full https:// link');
const noMarks = html => html.replace(/ data-edit(?:-img|-href)?="\w+"/g, '');   // only index.html needs the marks
const attr = (tag, name, v) => tag.replace(new RegExp(`(\\s${name}=")[^"]*"`), (_, a) => `${a}${esc(v)}"`);
const applyHome = (html, L) => html
  .replace(/<meta name="description"[^>]*>/, m => (homeText('searchText', L) ? attr(m, 'content', homeText('searchText', L)) : m))
  .replace(/(<(\w+)[^>]*\sdata-edit="(\w+)"[^>]*>)[\s\S]*?(<\/\2>)/g, (m, open, _t, key, close) => (homeText(key, L) ? open + esc(homeText(key, L)).replace(/\r?\n/g, '<br>') + close : m))
  .replace(/<img[^>]*\sdata-edit-img="(\w+)"[^>]*>/g, (m, key) => {
    const p = HOME[key] || {}, alt = tx(p.alt, L.code) || tx(p.alt, 'en');
    return alt ? attr(homeImg(key) ? attr(m, 'src', homeImg(key)) : m, 'alt', alt) : homeImg(key) ? attr(m, 'src', homeImg(key)) : m;
  })
  .replace(/<a[^>]*\sdata-edit-href="(\w+)"[^>]*>/g, (m, key) => (str(HOME[key]) ? attr(m, 'href', str(HOME[key])) : m));

// The website icon for Google results, browser tabs and phones. tools/icons.js makes these files from the logo in content/home.json.
const ICONS = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icons/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">`;
// Tells search engines the name and logo of the website (https://schema.org). These need full web addresses.
const sitemapFile = path.join(ROOT, 'sitemap.xml');
const sitemap = fs.existsSync(sitemapFile) ? fs.readFileSync(sitemapFile, 'utf8') : '';
const SITE_URL = (sitemap.match(/<loc>(https?:\/\/[^/<]+\/)/) || [])[1];
const siteMeta = () => {
  if (!SITE_URL) return ICONS;
  const org = `${SITE_URL}#organization`;
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': org, name: 'Forum Komunikasi Desa Wisata Kabupaten Bintan', alternateName: ['Deswita Bintan', 'Bintan Tourism Village'], url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}assets/icons/icon-512.png`, width: 512, height: 512 },
      ...(str(HOME.badgeLink) ? { sameAs: [str(HOME.badgeLink)] } : {}) },
    { '@type': 'WebSite', '@id': `${SITE_URL}#website`, name: 'Discover Bintan', alternateName: 'Bintan Tourism Village', url: SITE_URL, inLanguage: LANGS.map(L => L.htmlLang), publisher: { '@id': org } }
  ] };
  return `${homeImg('heroPhoto') ? `<meta property="og:image" content="${esc(SITE_URL + homeImg('heroPhoto'))}">\n` : ''}${ICONS}
<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
};

const fontLink = L => (L.font ? `<link href="${L.font}" rel="stylesheet">\n` : '');

const homeFor = L => {
  const UI = uiFor(L.data), S = localize(SITES, L.data);
  const cards = S.map(s => `<li><a class="card" href="sites/${esc(s.slug)}.html">${picture(s, 0, true)}<h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p></a></li>`).join('\n');
  const siteLinks = S.map(s => `<li><a href="sites/${esc(s.slug)}.html">${esc(s.navName || s.name)}</a></li>`).join('\n');
  const navItems = `<li><a class="home" href="index.html" aria-current="page">${esc(UI.home)}</a></li>
<li class="sites-menu"><details><summary>${esc(UI.sites)}</summary><ul>${siteLinks}</ul></details></li>`;
  let html = applyHome(L.data ? translateHome(SOURCE_HTML, L) : SOURCE_HTML, L);
  html = fill(fill(fill(html, 'SITE-META', siteMeta()), 'SITE-NAV', navItems), 'SITE-CARDS', cards);
  if (html.includes('<!-- SITE-CIRCLES:START')) html = fill(html, 'SITE-CIRCLES', S.map(s => `<li><a class="circle" href="sites/${esc(s.slug)}.html">${glyph(s)}<span>${esc(s.name)}</span></a></li>`).join('\n'));
  html = setSwitch(html, langSwitch(L, L.dir ? '../' : '', 'index.html'));
  if (L.data) {
    html = noMarks(html)
      .replace(/<html lang="[^"]*"[^>]*>/, `<html lang="${L.htmlLang}" data-lang="${L.code}" data-root="../">`)
      .replace('<script src="js/home.js"></script>', `<script src="js/lang/${L.code}.js"></script>\n<script src="js/home.js"></script>`);
    html = html.replace('<link rel="stylesheet" href="css/style.css">', m => fontLink(L) + m);
    if (L.locale && !html.includes('og:locale')) html = html.replace('<meta property="og:type"', `<meta property="og:locale" content="${L.locale}">\n<meta property="og:type"`);
    html = deeper(html);
  }
  return html;
};
const HOMES = {};
BUILT.forEach(L => { HOMES[L.code] = homeFor(L); });

// ---------- 3. Site pages ----------
const isExternal = h => /^https?:/.test(h);

// The header and footer are copied from each language's home page so the site pages always match it.
const grab = (html, re, what) => { const m = html.match(re); if (!m) { console.error(`ERROR: could not find the ${what} in index.html.`); process.exit(1); } return m[0]; };
const toSitePage = html => noMarks(html)
  .replace(/src="(?=(?:assets|css|js)\/)/g, 'src="../')   // pictures in the header (e.g. the logo) sit one folder up from sites/
  .replace(/href="(\.\.\/)?index\.html"/g, (m, up) => `href="${up || ''}../index.html"`)
  .replace(/href="sites\//g, 'href="')
  .replace(' aria-current="page"', '')
  .replace(/href="#/g, 'href="../index.html#')
  .replace(' on-sky', '');

const sitePage = (L, S, s, i) => {
  const UI = uiFor(L.data);
  const up = L.dir ? '../../' : '../';           // from this page back to the main folder
  const HEADER = toSitePage(grab(HOMES[L.code], /<header>[\s\S]*?<\/header>/, 'header'))
    .replace(`<a href="${s.slug}.html">`, `<a href="${s.slug}.html" aria-current="page">`);
  const FOOTER = toSitePage(grab(HOMES[L.code], /<svg class="wave to-navy"[\s\S]*?<\/footer>/, 'footer'));
  const prev = S[(i - 1 + S.length) % S.length], next = S[(i + 1) % S.length];
  const [x, y] = XY(s);
  const pics = (s.photos || []).length ? s.photos.map((_, j) => picture(s, j)) : [0, 1, 2].map(v => picture(s, v));
  const contacts = (s.contacts || []).length
    // Contacts of the same type that sit next to each other share one label (e.g. two Instagram accounts).
    ? `<ul class="contact">${s.contacts.reduce((g, c) => { const last = g[g.length - 1]; last && last[0].type === c.type ? last.push(c) : g.push([c]); return g; }, []).map(grp => `<li><strong>${esc(UI.labels[grp[0].type] || grp[0].type)}:</strong> <span class="cvals">${grp.map(c => `<a href="${esc(c.href)}"${isExternal(c.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(c.value)}</a>`).join('<br>')}</span></li>`).join('')}</ul>`
    : `<p class="tbd">${esc(t(UI.contactsTbd, { name: s.name }))}</p>`;
  const via = s.accessVia ? S.find(o => o.slug === s.accessVia) : null;
  const video = !s.video ? '' : s.video.src
    ? `<figure class="video"><video controls playsinline preload="metadata" src="${esc(s.video.src)}"${s.video.poster ? ` poster="${esc(s.video.poster)}"` : ''}></video><figcaption>${esc(s.video.caption || '')}</figcaption></figure>`
    : `<p class="tbd">${esc(t(UI.videoSoon, { caption: (s.video.caption || UI.videoSoonDefault).replace(/^./, c => c.toLowerCase()) }))}</p>`;
  const draft = s.approved ? '' : `<p class="note">${esc(UI.draft)}</p>`;
  const sv = s.steps && s.steps.video;

  const page = `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.name)}${esc(UI.titleSuffix)}</title>
<meta name="description" content="${esc(s.summary)}">
<meta property="og:title" content="${esc(s.name)}${esc(UI.titleSuffix)}">
<meta property="og:description" content="${esc(s.summary)}">
${L.locale ? `<meta property="og:locale" content="${L.locale}">\n` : ''}<meta property="og:type" content="website">
${s.photos && s.photos[0] ? `<meta property="og:image" content="${esc(s.photos[0].src)}">\n` : ''}${ICONS}
${LANGS.map(o => `<link rel="alternate" hreflang="${o.htmlLang}" href="${up}${o.dir}sites/${esc(s.slug)}.html">`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700&display=swap" rel="stylesheet">
${fontLink(L)}<link rel="stylesheet" href="../css/style.css">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<!-- Generated by tools/build.js from content/sites/${s.slug}.json. Edit that file (or use Pages CMS), not this page. -->
<a class="skip" href="#main">${esc(UI.skip)}</a>

${HEADER}

<main id="main">
<div class="dtop">
  <div class="wrap">
    <p class="crumbs"><a href="../index.html">${esc(UI.home)}</a> › <a href="../index.html#sites">${esc(UI.sites)}</a> › ${esc(s.name)}</p>
    ${s.logo ? `<div class="title-row"><h1>${esc(s.name)}</h1><img class="site-logo" src="${esc(s.logo.src)}" alt="${esc(s.logo.alt)}" width="400" height="400"></div>` : `<h1>${esc(s.name)}</h1>`}
    <p class="lead">${esc(s.summary)}</p>
  </div>
</div>
<svg class="wave dwave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0V26C160 54 300 56 460 34s300-28 470-4 320 28 510-6V0z"/></svg>
<section id="detail">
  <div class="wrap">
  <div class="dhead">
    <div>
      <div class="gal" id="gal" tabindex="0" role="region" aria-label="${esc(t(UI.galLabel, { name: s.name }))}">${pics.map(p => `<figure>${p}</figure>`).join('')}</div>
      <div class="galnav"><button class="round" type="button" data-g="-1" aria-label="${esc(UI.prevPic)}">◂</button><button class="round" type="button" data-g="1" aria-label="${esc(UI.nextPic)}">▸</button>${(s.photos || []).length ? '' : `<span class="note">${esc(UI.illustrations)}</span>`}</div>
      <div class="body">
        <p class="eyebrow">${esc(UI.about)}</p>
        <h2>${esc(t(UI.aboutName, { name: s.name }))}</h2>
        ${s.description.map(p => `<p>${esc(p)}</p>`).join('\n        ')}
        ${s.steps ? `<h3 class="steps-title">${esc(s.steps.title || UI.stepsDefault)}</h3><ol class="steps">${s.steps.items.map(([h, tx]) => `<li><b>${esc(h)}</b> ${esc(tx)}</li>`).join('')}</ol>${sv && sv.src ? `<figure class="video step-video"><video controls playsinline preload="metadata" src="${esc(sv.src)}"${sv.poster ? ` poster="${esc(sv.poster)}"` : ''}${sv.label ? ` aria-label="${esc(sv.label)}"` : ''}></video>${sv.caption ? `<figcaption>${esc(sv.caption)}</figcaption>` : ''}</figure>` : ''}` : ''}
        ${s.flyer ? `<div class="flyer"><h3 class="steps-title">${esc(s.flyer.title || UI.flyer)}</h3><div class="flyer-pages">${(s.flyer.pages || []).map((pg, j) => `<a href="${esc(s.flyer.src)}" target="_blank" rel="noopener"><img src="${esc(pg)}" alt="${esc(t(UI.flyerPage, { title: s.flyer.title || UI.flyer, n: j + 1 }))}" loading="lazy"></a>`).join('')}</div><a class="btn" href="${esc(s.flyer.src)}" download>${esc(UI.flyerDownload)}</a></div>` : ''}
        ${draft}
      </div>
    </div>
    <aside class="side" aria-label="${esc(UI.sideLabel)}">
      <h2>${esc(UI.whereItIs)}</h2>
      <div class="mini"><svg viewBox="${Math.max(0, Math.min(MAP.width - 560, x - 280))} ${Math.max(0, Math.min(MAP.height - 364, y - 200))} 560 364" role="img" aria-label="${esc(t(UI.miniMap, { name: s.name }))}">${mapSVG(S, { base: '../', active: s })}</svg></div>
      ${s.address ? `<p class="addr">${esc(s.address)}</p>` : ''}
      ${s.accessNote ? `<p class="route">${esc(s.accessNote)}</p>` : ''}
      ${video}
      <div class="acts">
        ${dirURL(s) ? `<a class="btn navy" href="${esc(dirURL(s))}" target="_blank" rel="noopener">${esc(t(UI.directions, { name: s.name }))}<span class="sr">${esc(UI.opensMaps)}</span></a>` : ''}
        ${via ? `<a class="btn" href="${esc(via.slug)}.html">${esc(t(UI.startAt, { name: via.name }))}</a>` : ''}
        ${s.website ? `<a class="btn" href="${esc(s.website)}" target="_blank" rel="noopener">${esc(t(UI.visitWebsite, { name: s.name }))}</a>` : ''}
      </div>
      ${s.hours ? `<h2>${esc(UI.hours)}</h2><p class="hours"><b>${esc(s.hours.text)}</b>${s.hours.source ? `<span class="note">${esc(t(UI.source, { source: s.hours.source }))}</span>` : ''}</p>` : ''}
      <h2>${esc(UI.getInTouch)}</h2>
      ${contacts}
      <p class="ops">${esc(s.hours ? UI.opsHoursChange : UI.opsAllChange)} ${esc(t(s.website ? UI.opsCheckWebsite : UI.opsCheckContacts, { name: s.name }))}</p>
    </aside>
  </div>
  <nav class="more" aria-label="${esc(UI.moreSites)}">
    <a class="btn plain" href="../index.html#map">${esc(UI.backToMap)}</a>
    <a class="btn plain" href="${esc(prev.slug)}.html">◂ ${esc(prev.name)}</a>
    <a class="btn plain" href="${esc(next.slug)}.html">${esc(next.name)} ▸</a>
  </nav>
  </div>
</section>
</main>

${FOOTER}

<script src="../js/site.js"></script>
<script src="../js/nav.js"></script>
</body>
</html>
`;
  return setSwitch(L.dir ? deeper(page) : page, langSwitch(L, up, `sites/${s.slug}.html`));
};

// Stop before writing anything if a translation no longer matches the home page.
if (errors.length) {
  errors.forEach(e => console.error('  ERROR: ' + e));
  console.error(`\n${errors.length} problem(s) found. Nothing was written.`);
  process.exit(1);
}
warnings.slice(warnCount).forEach(w => console.warn('  note: ' + w));

// The same records for the browser: the home page map and its pop-ups use them.
const forBrowser = v => JSON.stringify(v, null, 1).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(ROOT, 'js/sites-data.js'), `/* Generated by tools/build.js from content/sites/*.json. Do not edit: change the site in Pages CMS or in content/sites/. */
(function (root) {
  const SITES = ${forBrowser(SITES)};
  const TEXT = ${forBrowser(SITE_TEXT)};
  root.SITES = SITES;
  root.BINTAN_LANG = root.BINTAN_LANG || {};
  Object.keys(TEXT).forEach(code => { root.BINTAN_LANG[code] = Object.assign({}, root.BINTAN_LANG[code], { sites: TEXT[code] }); });
})(typeof window !== 'undefined' ? window : globalThis);
`);

BUILT.forEach(L => {
  const S = localize(SITES, L.data);
  const base = path.join(ROOT, L.dir);
  const sitesDir = path.join(base, 'sites');
  fs.mkdirSync(sitesDir, { recursive: true });
  fs.writeFileSync(path.join(base, 'index.html'), HOMES[L.code]);
  S.forEach((s, i) => fs.writeFileSync(path.join(sitesDir, `${s.slug}.html`), sitePage(L, S, s, i)));
  // Take away pages left over from locations that were deleted (only pages this script made).
  fs.readdirSync(sitesDir).filter(f => f.endsWith('.html') && !slugs.has(f.slice(0, -5))).forEach(f => {
    const page = path.join(sitesDir, f);
    if (fs.readFileSync(page, 'utf8').includes('Generated by tools/build.js')) { fs.unlinkSync(page); console.log(`  removed ${L.dir}sites/${f}`); }
  });
});

// Keep the list of pages for search engines in step: add new locations, drop deleted ones.
if (sitemap) {
  let xml = sitemap.replace(/\s*<url>(?:(?!<\/url>)[\s\S])*?\/sites\/([a-z0-9-]+)\.html<\/loc>[\s\S]*?<\/url>/g, (m, slug) => (slugs.has(slug) ? m : ''));
  if (SITE_URL) BUILT.forEach(L => SITES.forEach(s => {
    const loc = `${SITE_URL}${L.dir}sites/${s.slug}.html`;
    if (!xml.includes(`<loc>${loc}</loc>`)) xml = xml.replace(/\s*<\/urlset>/, () => `\n  <url>\n       <loc>${loc}</loc>\n       <priority>0.8000</priority>\n  </url>\n</urlset>`);
  }));
  if (xml !== sitemap) fs.writeFileSync(sitemapFile, xml);
}

console.log(`\nBuilt ${SITES.length} site pages and the home page in ${BUILT.map(L => L.name).join(', ')}.`);
