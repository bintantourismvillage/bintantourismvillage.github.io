/*
 * Discover Bintan: drawing helpers shared by the browser (home map) and by
 * tools/build.js (which pre-renders the cards and site pages).
 * Nothing in here needs editing to add a site; edit js/sites-data.js instead.
 */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Bintan's rough bounds, used to accept or reject a pin location.
  const BOUNDS = { latMin: 0.8, latMax: 1.3, lngMin: 104.1, lngMax: 104.8 };
  const hasValidLocation = s =>
    Number.isFinite(s.lat) && Number.isFinite(s.lng) &&
    s.lat >= BOUNDS.latMin && s.lat <= BOUNDS.latMax &&
    s.lng >= BOUNDS.lngMin && s.lng <= BOUNDS.lngMax;

  const dirURL = s => s.directionsUrl || (hasValidLocation(s) ? `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}` : '');

  // ---------- The illustrated map ----------
  // The map is a vector drawing (assets/map/bintan-map.svg), so it stays sharp at any zoom.
  // The page draws a red pin for each site on top of it. Each site's mapX/mapY in
  // js/sites-data.js is where the TIP of its pin goes, in the drawing's 1390 x 1354 grid.
  const MAP = { src: 'assets/map/bintan-map.svg', width: 1390, height: 1354 };
  const hasMapSpot = s =>
    Number.isFinite(s.mapX) && Number.isFinite(s.mapY) &&
    s.mapX >= 0 && s.mapX <= MAP.width && s.mapY >= 0 && s.mapY <= MAP.height;
  const XY = s => [s.mapX, s.mapY];

  const PIN_SCALE = 1.25; // matches the size of the pins drawn on the picture
  const DROP = 'M0 0C0 0-17-20-17-31a17 17 0 0 1 34 0C17-20 0 0 0 0z';

  // A blue pin. On the home page it can be clicked and focused; on site pages it is decoration.
  const pinSVG = (s, interactive) => {
    const [x, y] = XY(s);
    const attrs = interactive ? `tabindex="0" role="button" aria-label="${esc(s.name)}"` : 'aria-hidden="true"';
    return `<g transform="translate(${x} ${y}) scale(${PIN_SCALE})"><ellipse cx="0" cy="2" rx="9" ry="3.5" fill="#1d3463" opacity=".35"/><g class="pin" data-slug="${esc(s.slug)}" ${attrs}><path class="drop" d="${DROP}" fill="#2f6db3" stroke="#1d3463" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-31" r="6.5" fill="#fff"/></g></g>`;
  };
  // Highlight ring around one pin (site page mini map).
  const ringPin = s => {
    const [x, y] = XY(s);
    return `<circle cx="${x}" cy="${y - 38}" r="52" fill="none" stroke="#fff" stroke-width="12"/><circle cx="${x}" cy="${y - 38}" r="52" fill="none" stroke="#1d3463" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>`;
  };

  // `base` is the path from the page to the site root ('' on the home page, '../' on site pages).
  // On the home page pins are clickable; on a site page `active` is the site to ring.
  const mapSVG = (sites, { base = '', active = null } = {}) =>
    `<image href="${base}${MAP.src}" x="0" y="0" width="${MAP.width}" height="${MAP.height}"/>` +
    sites.filter(hasMapSpot).map(s => pinSVG(s, !active)).join('') +
    (active ? ringPin(active) : '');

  // Hand-drawn style line illustrations that stand in for photos until approved photos are supplied.
  // Navy outlines on soft pastel fills.
  const N = '#1d3463';
  const L = `fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const ICONS = {
    place: `<path d="M40 156q30-12 60 0t60 0 60 0 60 0" ${L} opacity=".5"/><path d="M160 146c0 0-40-44-40-72a40 40 0 0 1 80 0c0 28-40 72-40 72z" fill="#9bd3e6" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><circle cx="160" cy="74" r="15" fill="#fff" stroke="${N}" stroke-width="3"/>`,
    bee: `<path d="M60 150q50-40 100-10t100-5" ${L} opacity=".5"/><g transform="translate(160 100)"><ellipse rx="44" ry="32" fill="#ffe28a" stroke="${N}" stroke-width="3"/><path d="M-14-30v60M10-31v62" stroke="${N}" stroke-width="3"/><path d="M-22-28c-22-26-48-14-34 4 8 10 24 6 34-4zM18-29c14-30 42-22 32-2-6 12-22 10-32 2z" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="32" cy="-6" r="3" fill="${N}"/><path d="M-44 0l-10 2" ${L}/></g><path d="M70 60q8-10 16 0M240 70q8-10 16 0" ${L}/><circle cx="250" cy="150" r="10" fill="#f6b9c8" stroke="${N}" stroke-width="3"/><path d="M250 160v18M240 170l10-4 10 4" ${L}/>`,
    bamboo: `<g stroke="${N}" stroke-width="3" stroke-linejoin="round"><rect x="112" y="46" width="20" height="112" rx="8" fill="#cfe8b8"/><rect x="150" y="28" width="20" height="130" rx="8" fill="#bfe0a3"/><rect x="188" y="56" width="20" height="102" rx="8" fill="#cfe8b8"/></g><path d="M112 88h20M112 124h20M150 70h20M150 110h20M188 96h20M188 130h20" ${L}/><path d="M170 46q30-22 48-6-26 12-48 6zM150 62q-30-22-48-6 26 12 48 6z" fill="#e9f5dc" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M70 158h180" ${L}/><path d="M80 158q-6-20 6-34M240 158q6-18-4-30" ${L} opacity=".6"/>`,
    mangrove: `<path d="M30 148q22-10 44 0t44 0 44 0 44 0 44 0 44 0" ${L}/><path d="M50 172q22-10 44 0t44 0 44 0 44 0 44 0" ${L} opacity=".5"/><path d="M134 148q-8-36 26-62M160 148V86M186 148q8-36-26-62M120 148q10-20 24-30M200 148q-10-20-24-30" ${L}/><path d="M160 30c-44 0-62 34-40 52 10 8 26 6 40 2 14 4 30 6 40-2 22-18 4-52-40-52z" fill="#bfe3c4" stroke="${N}" stroke-width="3"/><path d="M222 128h48l-8 12h-34z" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M240 128v-16l12 8" ${L}/>`,
    castle: `<path d="M96 156V86h16v12h14V86h16v12h16V86h16v12h14V86h16v70z" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M146 156v-26a14 14 0 0 1 28 0v26" fill="#f8d6c4" stroke="${N}" stroke-width="3"/><path d="M160 86V48l22 8-22 8" fill="#f6b9c8" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M60 156h200" ${L}/><path d="M78 156v-40M70 126l8-10 8 10M250 156v-30M244 132l6-8 6 8" ${L}/><circle cx="118" cy="116" r="4" fill="#9bd3e6" stroke="${N}" stroke-width="2"/><circle cx="204" cy="116" r="4" fill="#ffe28a" stroke="${N}" stroke-width="2"/>`,
    coffee: `<path d="M112 84h86v36a38 38 0 0 1-38 32h-10a38 38 0 0 1-38-32z" fill="#fff" stroke="${N}" stroke-width="3"/><path d="M198 96a16 16 0 0 1 0 30" ${L}/><path d="M112 84h86" stroke="${N}" stroke-width="3"/><ellipse cx="155" cy="86" rx="40" ry="4" fill="#c8a284"/><path d="M138 70q-8-14 4-26M160 70q-8-14 4-26M182 70q-8-14 4-26" ${L} opacity=".7"/><path d="M92 158h136" ${L}/><circle cx="76" cy="50" r="14" fill="#ffe28a" stroke="${N}" stroke-width="3"/><path d="M248 126q10-14 20 0t-10 22q-20-8-10-22z" fill="#c8a284" stroke="${N}" stroke-width="3"/>`,
    batik: `<rect x="80" y="40" width="160" height="112" rx="12" fill="#fff" stroke="${N}" stroke-width="3"/><g ${L}><circle cx="120" cy="76" r="14"/><circle cx="200" cy="76" r="14"/><circle cx="160" cy="118" r="14"/><path d="M96 118q24-24 48 0M176 118q24-24 48 0M136 76q24 24 48 0"/></g><circle cx="120" cy="76" r="5" fill="#f6b9c8"/><circle cx="200" cy="76" r="5" fill="#9bd3e6"/><circle cx="160" cy="118" r="5" fill="#ffe28a"/><path d="M240 64l26-18M250 72l20-4" ${L}/>`
  };
  const art = (s, v = 0) => {
    const bgs = [s.hue || '#dff1f6', '#dff1f6', '#fbeef0'];
    return `<svg class="art" viewBox="0 0 320 200" role="img" aria-label="Illustration of ${esc(s.name)} (placeholder for an approved photo)"><rect width="320" height="200" fill="${bgs[v]}"/><g fill="none" stroke="#fff" stroke-width="2" opacity=".9">${v === 1 ? '<circle cx="40" cy="40" r="2"/><circle cx="60" cy="30" r="2"/><circle cx="280" cy="40" r="2"/>' : '<path d="M24 36q10-8 20 0t20 0"/><path d="M256 30q10-8 20 0t20 0"/>'}</g><g transform="translate(0 ${v ? 4 : 0})">${ICONS[s.icon] || ICONS.place}</g></svg>`;
  };

  // Small white line icons for the round "jump to a site" buttons.
  const W = 'fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
  const GLYPHS = {
    place: `<path d="M20 34S8 24 8 16a12 12 0 0 1 24 0c0 8-12 18-12 18z" ${W}/><circle cx="20" cy="16" r="4" ${W}/>`,
    bee: `<ellipse cx="20" cy="22" rx="10" ry="7" ${W}/><path d="M17 15v14M23 15v14M14 15c-6-7-12-2-7 2M26 15c6-7 12-2 7 2" ${W}/>`,
    bamboo: `<path d="M14 34V6M26 34V10M14 14h0M10 16h8M10 26h8M22 20h8M22 28h8M26 10q8-6 10 0q-6 4-10 0" ${W}/>`,
    mangrove: `<path d="M20 30V16M20 22l-8 8M20 22l8 8M6 34q4-3 7 0t7 0 7 0 7 0" ${W}/><path d="M10 16c0-8 20-8 20 0-4 4-16 4-20 0z" ${W}/>`,
    castle: `<path d="M9 32V16h4v3h4v-3h6v3h4v-3h4v16zM17 32v-6a3 3 0 0 1 6 0v6M20 16V7l6 2-6 2" ${W}/>`,
    coffee: `<path d="M9 16h18v8a8 8 0 0 1-8 7h-2a8 8 0 0 1-8-7zM27 19a4 4 0 0 1 0 8M14 11q-2-3 1-6M20 11q-2-3 1-6" ${W}/>`,
    batik: `<rect x="7" y="9" width="26" height="22" rx="3" ${W}/><circle cx="14" cy="16" r="3" ${W}/><circle cx="26" cy="16" r="3" ${W}/><circle cx="20" cy="24" r="3" ${W}/>`
  };
  const glyph = s => `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${GLYPHS[s.icon] || GLYPHS.place}</svg>`;

  // A real photo if one is supplied, otherwise the cartoon. `prefix` adjusts photo paths
  // (photo src values are written relative to /sites, so the home page passes '' to strip '../').
  const picture = (s, i = 0, fromHome = false) => {
    const p = (s.photos || [])[i];
    if (p) {
      const src = fromHome ? p.src.replace(/^\.\.\//, '') : p.src;
      // Optional per-photo framing: `fit: 'whole'` shows the entire photo (no cropping);
      // `focus: 'center 80%'` moves the crop to the part of the photo that matters.
      const cls = p.fit === 'whole' ? ' class="whole"' : '';
      const style = p.focus && /^[a-z0-9% .]+$/i.test(p.focus) ? ` style="object-position:${p.focus}"` : '';
      return `<img src="${esc(src)}"${cls}${style} alt="${esc(p.alt)}" loading="${i ? 'lazy' : 'eager'}" decoding="async">`;
    }
    return art(s, i % 3);
  };

  // ---------- Languages ----------
  // English text for the labels and buttons the pages are built with. Translations of these
  // live in js/lang/<code>.js (ui), next to translations of the home page and each site.
  const UI_EN = {
    home: 'Home', sites: 'Sites', skip: 'Skip to content', language: 'Language',
    titleSuffix: ' — Discover Bintan',
    galLabel: 'Pictures of {name}. Use the arrow keys to scroll.', prevPic: 'Previous picture', nextPic: 'Next picture',
    illustrations: 'Illustrations stand in for approved photos.',
    about: 'About', aboutName: 'About {name}', stepsDefault: 'What to expect',
    flyer: 'Flyer', flyerPage: '{title}, page {n}', flyerDownload: 'Download the flyer (PDF)',
    draft: 'Draft description, to be replaced with approved content.',
    sideLabel: 'Location and contact', whereItIs: 'Where it is', miniMap: 'Map showing where {name} is on Bintan, circled',
    videoSoon: 'Video coming soon: {caption}.', videoSoonDefault: 'how to get here',
    directions: 'Open directions to {name}', opensMaps: ' (opens Google Maps)',
    startAt: 'Start at {name}', visitWebsite: 'Visit the {name} website',
    hours: 'Opening hours', source: 'Source: {source}', getInTouch: 'Get in touch',
    contactsTbd: 'Contact details for {name} will be added once the project team confirms them.',
    opsHoursChange: 'Opening hours can change, for example on public holidays, and so can prices, availability and bookings.',
    opsAllChange: 'Opening hours, prices, availability and bookings can change.',
    opsCheckWebsite: 'Please check with {name} directly through its website or the contact details above before you visit.',
    opsCheckContacts: 'Please check with {name} directly using the contact details above before you visit.',
    moreSites: 'More sites', backToMap: '← Back to the map',
    labels: { phone: 'Phone', whatsapp: 'WhatsApp', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', other: 'Contact' },
    close: 'Close', viewSite: 'View site →',
    mapFail: 'The map could not load.', mapFailLink: 'Browse all sites in the list below.'
  };
  // UI text for one language (falls back to English for anything not translated).
  const uiFor = lang => {
    const ui = (lang && lang.ui) || {};
    return Object.assign({}, UI_EN, ui, { labels: Object.assign({}, UI_EN.labels, ui.labels || {}) });
  };
  // Fill {placeholders}: t('About {name}', { name: 'Madun Castle' })
  const t = (text, vars = {}) => String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  // The site list in one language: each site's text is replaced by its translation in
  // js/lang/<code>.js where one exists. Contacts, links, photos files and map pins stay the same.
  const pick = (o, keys) => keys.reduce((r, k) => (o[k] ? Object.assign(r, { [k]: o[k] }) : r), {});
  const localize = (sites, lang) => sites.map(s => {
    const tr = lang && lang.sites && lang.sites[s.slug];
    if (!tr) return s;
    const o = Object.assign({}, s);
    ['name', 'navName', 'summary', 'description', 'accessNote', 'address'].forEach(k => { if (tr[k]) o[k] = tr[k]; });
    if (s.steps && tr.steps) {
      o.steps = Object.assign({}, s.steps, { title: tr.steps.title || s.steps.title, items: tr.steps.items || s.steps.items });
      if (s.steps.video && tr.steps.video) o.steps.video = Object.assign({}, s.steps.video, pick(tr.steps.video, ['label', 'caption']));
    }
    if (s.hours && tr.hours) o.hours = Object.assign({}, s.hours, pick(tr.hours, ['text', 'source']));
    if (s.video && tr.video) o.video = Object.assign({}, s.video, pick(tr.video, ['caption']));
    if (s.flyer && tr.flyerTitle) o.flyer = Object.assign({}, s.flyer, { title: tr.flyerTitle });
    // A translated flyer of its own (flyerSrc = PDF, flyerPages = preview images), if the language has one.
    if (s.flyer && tr.flyerSrc) o.flyer = Object.assign({}, o.flyer, { src: tr.flyerSrc, pages: tr.flyerPages || o.flyer.pages });
    if (s.logo && tr.logoAlt) o.logo = Object.assign({}, s.logo, { alt: tr.logoAlt });
    if (s.photos && tr.photos) o.photos = s.photos.map((p, i) => tr.photos[i] ? Object.assign({}, p, { alt: tr.photos[i] }) : p);
    return o;
  });

  const API = { esc, BOUNDS, hasValidLocation, MAP, hasMapSpot, XY, dirURL, mapSVG, art, glyph, picture, UI_EN, uiFor, t, localize };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Bintan = API;
})(typeof window !== 'undefined' ? window : globalThis);
