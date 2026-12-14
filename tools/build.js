#!/usr/bin/env node
/*
 * Discover Bintan build script (Node.js 18+, no packages needed).
 *
 *   node tools/build.js
 *
 * 1. Checks every record in js/sites-data.js (required fields, location, links).
 *    If anything required is wrong it stops and changes nothing.
 * 2. Writes one page per site to sites/<slug>.html.
 * 3. Rewrites the site cards on index.html so they match the data.
 *
 * Run it after every change to js/sites-data.js, then upload the whole folder.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITES = require(path.join(ROOT, 'js/sites-data.js'));
const { esc, hasValidLocation, hasMapSpot, MAP, dirURL, mapSVG, picture, glyph, XY } = require(path.join(ROOT, 'js/shared.js'));

// ---------- 1. Validate ----------
const errors = [], warnings = [];
const isHttps = u => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
const okHref = h => /^(tel:\+?[0-9]{6,}|mailto:[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(h) || isHttps(h);
const slugs = new Set();

SITES.forEach((s, i) => {
  const where = `Site ${i + 1} (${s.name || s.slug || 'unnamed'})`;
  if (!s.name) errors.push(`${where}: missing name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug || '')) errors.push(`${where}: slug must be lowercase letters, numbers and hyphens`);
  if (slugs.has(s.slug)) errors.push(`${where}: slug "${s.slug}" is used twice`);
  slugs.add(s.slug);
  const hasLatLng = s.lat !== undefined || s.lng !== undefined;
  if (hasLatLng && !hasValidLocation(s)) errors.push(`${where}: lat/lng outside Bintan, so directions would be wrong`);
  if (!hasLatLng && !s.directionsUrl && !s.accessNote) errors.push(`${where}: needs lat/lng, a directionsUrl or an accessNote so visitors can find it`);
  if (s.directionsUrl && !isHttps(s.directionsUrl)) errors.push(`${where}: directionsUrl must be a full https:// link`);
  if (s.accessVia && !SITES.some(o => o.slug === s.accessVia)) errors.push(`${where}: accessVia "${s.accessVia}" is not a site slug`);
  if (s.video && s.video.src && !/^https?:/.test(s.video.src) && !fs.existsSync(path.join(ROOT, 'sites', s.video.src))) errors.push(`${where}: video file not found: ${s.video.src}`);
  if (s.steps && s.steps.video && s.steps.video.src && !fs.existsSync(path.join(ROOT, 'sites', s.steps.video.src))) errors.push(`${where}: step video file not found: ${s.steps.video.src}`);
  if (s.video && !s.video.src) warnings.push(`${where}: video not added yet, showing a "coming soon" box`);
  if (!hasMapSpot(s)) errors.push(`${where}: mapX/mapY missing or outside the map picture (${MAP.width} x ${MAP.height}), so no pin can be shown`);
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
});

warnings.forEach(w => console.warn('  note: ' + w));
if (errors.length) {
  errors.forEach(e => console.error('  ERROR: ' + e));
  console.error(`\n${errors.length} problem(s) found. Nothing was written. Fix js/sites-data.js and run again.`);
  process.exit(1);
}

// ---------- 2. Home page: navigation, cards and round site buttons ----------
const cards = SITES.map(s =>
  `<li><a class="card" href="sites/${esc(s.slug)}.html">${picture(s, 0, true)}<h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p></a></li>`
).join('\n');
const navItems = [`<li><a class="home" href="index.html" aria-current="page">Home</a></li>`]
  .concat(SITES.map(s => `<li><a href="sites/${esc(s.slug)}.html">${esc(s.navName || s.name)}</a></li>`)).join('\n');
const circles = SITES.map(s =>
  `<li><a class="circle" href="sites/${esc(s.slug)}.html">${glyph(s)}<span>${esc(s.name)}</span></a></li>`
).join('\n');
const indexPath = path.join(ROOT, 'index.html');
const html = fs.readFileSync(indexPath, 'utf8');
const fill = (html, name, content) => {
  const re = new RegExp(`(<!-- ${name}:START[^>]*-->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) { console.error(`ERROR: index.html is missing the ${name} markers.`); process.exit(1); }
  return html.replace(re, (_, a, b) => `${a}\n${content}\n${b}`);
};
let INDEX_HTML = fill(fill(html, 'SITE-NAV', navItems), 'SITE-CARDS', cards);
// The round "jump to a site" buttons are optional (the home page no longer shows them).
if (INDEX_HTML.includes('<!-- SITE-CIRCLES:START')) INDEX_HTML = fill(INDEX_HTML, 'SITE-CIRCLES', circles);
fs.writeFileSync(indexPath, INDEX_HTML);



// ---------- 3. Site pages ----------
const LABELS = { phone: 'Phone', whatsapp: 'WhatsApp', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', other: 'Contact' };
const isExternal = h => /^https?:/.test(h);

// The header and footer are copied from index.html so the site pages always match it.
const grab = (re, what) => { const m = INDEX_HTML.match(re); if (!m) { console.error(`ERROR: could not find the ${what} in index.html.`); process.exit(1); } return m[0]; };
const toSitePage = html => html
  .replace(/href="index\.html"/g, 'href="../index.html"')
  .replace(/href="sites\//g, 'href="')
  .replace(' aria-current="page"', '')
  .replace(/href="#/g, 'href="../index.html#')
  .replace(' on-sky', '');
const HEADER = toSitePage(grab(/<header>[\s\S]*?<\/header>/, 'header'));
const headerFor = s => HEADER.replace(`<a href="${s.slug}.html">`, `<a href="${s.slug}.html" aria-current="page">`);
const FOOTER = toSitePage(grab(/<svg class="wave to-navy"[\s\S]*?<\/footer>/, 'footer'));

const sitePage = (s, i) => {
  const n = i + 1;
  const prev = SITES[(i - 1 + SITES.length) % SITES.length], next = SITES[(i + 1) % SITES.length];
  const [x, y] = XY(s);
  const pics = (s.photos || []).length ? s.photos.map((_, j) => picture(s, j)) : [0, 1, 2].map(v => picture(s, v));
  const contacts = (s.contacts || []).length
    // Contacts of the same type that sit next to each other share one label (e.g. two Instagram accounts).
    ? `<ul class="contact">${s.contacts.reduce((g, c) => { const last = g[g.length - 1]; last && last[0].type === c.type ? last.push(c) : g.push([c]); return g; }, []).map(grp => `<li><strong>${esc(LABELS[grp[0].type] || grp[0].type)}:</strong> <span class="cvals">${grp.map(c => `<a href="${esc(c.href)}"${isExternal(c.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(c.value)}</a>`).join('<br>')}</span></li>`).join('')}</ul>`
    : `<p class="tbd">Contact details for ${esc(s.name)} will be added once the project team confirms them.</p>`;
  const via = s.accessVia ? SITES.find(o => o.slug === s.accessVia) : null;
  const video = !s.video ? '' : s.video.src
    ? `<figure class="video"><video controls playsinline preload="metadata" src="${esc(s.video.src)}"${s.video.poster ? ` poster="${esc(s.video.poster)}"` : ''}></video><figcaption>${esc(s.video.caption || '')}</figcaption></figure>`
    : `<p class="tbd">Video coming soon: ${esc((s.video.caption || "how to get here").replace(/^./, c => c.toLowerCase()))}.</p>`;
  const draft = s.approved ? '' : `<p class="note">Draft description, to be replaced with approved content.</p>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.name)} — Discover Bintan</title>
<meta name="description" content="${esc(s.summary)}">
<meta property="og:title" content="${esc(s.name)} — Discover Bintan">
<meta property="og:description" content="${esc(s.summary)}">
<meta property="og:type" content="website">
${s.photos && s.photos[0] ? `<meta property="og:image" content="${esc(s.photos[0].src)}">\n` : ''}<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/style.css">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<!-- Generated by tools/build.js from js/sites-data.js. Edit the data file, not this page. -->
<a class="skip" href="#main">Skip to content</a>

${headerFor(s)}

<main id="main">
<div class="dtop">
  <div class="wrap">
    <p class="crumbs"><a href="../index.html">Home</a> › <a href="../index.html#sites">Sites</a> › ${esc(s.name)}</p>
    <h1>${esc(s.name)}</h1>
    <p class="lead">${esc(s.summary)}</p>
  </div>
</div>
<svg class="wave dwave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0V26C160 54 300 56 460 34s300-28 470-4 320 28 510-6V0z"/></svg>
<section id="detail">
  <div class="wrap">
  <div class="dhead">
    <div>
      <div class="gal" id="gal" tabindex="0" role="region" aria-label="Pictures of ${esc(s.name)}. Use the arrow keys to scroll.">${pics.map(p => `<figure>${p}</figure>`).join('')}</div>
      <div class="galnav"><button class="round" type="button" data-g="-1" aria-label="Previous picture">◂</button><button class="round" type="button" data-g="1" aria-label="Next picture">▸</button>${(s.photos || []).length ? '' : '<span class="note">Illustrations stand in for approved photos.</span>'}</div>
      <div class="body">
        <p class="eyebrow">About</p>
        <h2>About ${esc(s.name)}</h2>
        ${s.description.map(p => `<p>${esc(p)}</p>`).join('\n        ')}
        ${s.steps ? `<h3 class="steps-title">${esc(s.steps.title || 'What to expect')}</h3><ol class="steps">${s.steps.items.map(([h, t]) => `<li><b>${esc(h)}</b> ${esc(t)}</li>`).join('')}</ol>${s.steps.video && s.steps.video.src ? `<figure class="video step-video"><video controls playsinline preload="metadata" src="${esc(s.steps.video.src)}"${s.steps.video.poster ? ` poster="${esc(s.steps.video.poster)}"` : ''}${s.steps.video.label ? ` aria-label="${esc(s.steps.video.label)}"` : ''}></video>${s.steps.video.caption ? `<figcaption>${esc(s.steps.video.caption)}</figcaption>` : ''}</figure>` : ''}` : ''}
        ${s.flyer ? `<div class="flyer"><h3 class="steps-title">${esc(s.flyer.title || 'Flyer')}</h3><div class="flyer-pages">${(s.flyer.pages || []).map((pg, j) => `<a href="${esc(s.flyer.src)}" target="_blank" rel="noopener"><img src="${esc(pg)}" alt="${esc(s.flyer.title || 'Flyer')}, page ${j + 1}" loading="lazy"></a>`).join('')}</div><a class="btn" href="${esc(s.flyer.src)}" download>Download the flyer (PDF)</a></div>` : ''}
        ${draft}
      </div>
    </div>
    <aside class="side" aria-label="Location and contact">
      <h2>Where it is</h2>
      <div class="mini"><svg viewBox="${Math.max(0, Math.min(MAP.width - 560, x - 280))} ${Math.max(0, Math.min(MAP.height - 364, y - 200))} 560 364" role="img" aria-label="Map showing where ${esc(s.name)} is on Bintan, circled">${mapSVG(SITES, { base: '../', active: s })}</svg></div>
      ${s.address ? `<p class="addr">${esc(s.address)}</p>` : ''}
      ${s.accessNote ? `<p class="route">${esc(s.accessNote)}</p>` : ''}
      ${video}
      <div class="acts">
        ${dirURL(s) ? `<a class="btn navy" href="${esc(dirURL(s))}" target="_blank" rel="noopener">Open directions to ${esc(s.name)}<span class="sr"> (opens Google Maps)</span></a>` : ''}
        ${via ? `<a class="btn" href="${esc(via.slug)}.html">Start at ${esc(via.name)}</a>` : ''}
        ${s.website ? `<a class="btn" href="${esc(s.website)}" target="_blank" rel="noopener">Visit the ${esc(s.name)} website</a>` : ''}
      </div>
      ${s.hours ? `<h2>Opening hours</h2><p class="hours"><b>${esc(s.hours.text)}</b>${s.hours.source ? `<span class="note">Source: ${esc(s.hours.source)}</span>` : ''}</p>` : ''}
      <h2>Get in touch</h2>
      ${contacts}
      <p class="ops">${s.hours ? 'Opening hours can change, for example on public holidays, and so can prices, availability and bookings.' : 'Opening hours, prices, availability and bookings can change.'} Please check with ${esc(s.name)} directly${s.website ? ' through its website or' : ' using'} the contact details above before you visit.</p>
    </aside>
  </div>
  <nav class="more" aria-label="More sites">
    <a class="btn plain" href="../index.html#map">← Back to the map</a>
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
};

const sitesDir = path.join(ROOT, 'sites');
fs.mkdirSync(sitesDir, { recursive: true });
SITES.forEach((s, i) => fs.writeFileSync(path.join(sitesDir, `${s.slug}.html`), sitePage(s, i)));

// Flag pages left over from sites that were removed or renamed.
fs.readdirSync(sitesDir).filter(f => f.endsWith('.html') && !slugs.has(f.slice(0, -5)))
  .forEach(f => console.warn(`  note: sites/${f} is no longer in the data. Delete it if the site was removed.`));

console.log(`\nBuilt ${SITES.length} site pages and updated the home page cards.`);
