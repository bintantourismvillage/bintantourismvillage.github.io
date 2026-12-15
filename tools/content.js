/*
 * Reads the content files that Pages CMS edits, and turns them into the site
 * records used by tools/build.js.
 *
 *   content/sites/<slug>.json   One file per site: text, photos, contacts, map, video...
 *   content/home.json           Home page headline, photo and text.
 *
 * Text is stored once per language: { en, id, zh }. A blank id or zh shows the English
 * (tools/fill.js translates blank ones before the build). Names are the same in every language.
 * Contacts are stored the way people write them (a phone number, an @name) and turned into links here.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'content');
const CODES = ['id', 'zh'];

const str = v => (v === undefined || v === null ? '' : String(v)).trim();
// One language of a text field. Plain strings (not split by language) count as English.
// Text written in only one other language stands in for the English until it is translated.
const tx = (v, code) => (v && typeof v === 'object' ? str(v[code]) || (code === 'en' ? str(v.id) || str(v.zh) : '') : code === 'en' ? str(v) : '');
const slugify = v => v.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const list = v => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []);
const paras = v => v.split(/\r?\n\s*\r?\n/).map(p => p.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean);
// Pages CMS saves /assets/...; the site pages need ../assets/...
const file = v => str(v).replace(/^(?:\.\.\/|\/)*(?=assets\/)/, '../');

// Where a pin goes on the drawn map for a real location. Worked out from the five sites with known pins.
const pinFor = (lat, lng) => [Math.round(2449.3 * lng - 255225.1), Math.round(-2292.5 * lat + 2870.9)];

const intlNumber = v => {
  const digits = v.replace(/\D/g, '');
  if (v.startsWith('+')) return digits;
  return digits.startsWith('0') ? '62' + digits.slice(1) : digits.startsWith('8') ? '62' + digits : digits;
};
const account = (v, host) => {           // "@name", "name" or a full profile link
  const m = v.match(new RegExp(`^(?:https?://)?(?:www\\.|m\\.)?${host}\\.com/([^/?#]+)`, 'i'));
  const name = (m ? m[1] : v.replace(/^@/, '')).trim();
  return /^[\w.-]+$/.test(name) ? name : '';
};
const shortLink = v => v.replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, '');

// Returns { value: text to show, href: link }, or an error message.
const contactLink = (type, v) => {
  if (type === 'phone' || type === 'whatsapp') {
    const n = intlNumber(v);
    if (/[a-z]/i.test(v) || n.length < 8 || n.length > 15) return `"${v}" is not a full phone number. Write it like +62 812-3456-7890`;
    return { value: v, href: type === 'phone' ? `tel:+${n}` : `https://wa.me/${n}` };
  }
  if (type === 'email') return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? { value: v, href: `mailto:${v}` } : `"${v}" is not an email address`;
  if (type === 'instagram') { const a = account(v, 'instagram'); return a ? { value: `@${a}`, href: `https://www.instagram.com/${a}/` } : `"${v}" is not an Instagram name. Write it like @name`; }
  if (type === 'facebook' && !/^https?:/.test(v)) { const a = account(v, 'facebook'); return a ? { value: a, href: `https://www.facebook.com/${a}` } : `"${v}" is not a Facebook page. Paste the full link`; }
  return /^https:\/\/\S+$/.test(v) ? { value: shortLink(v), href: v } : `"${v}" should be a full link starting with https://`;
};

function siteFrom(slug, d) {
  const errors = [];
  const en = k => tx(d[k], 'en');
  const name = en('name') || slug;
  const bad = msg => errors.push(msg);
  const s = { slug, name: en('name'), navName: en('menuName') || en('name') };
  const tr = {}; CODES.forEach(c => { tr[c] = {}; });
  // Copy one text field into the English record and each translation.
  const text = (key, v, as = x => x) => { if (tx(v, 'en')) s[key] = as(tx(v, 'en')); CODES.forEach(c => { if (tx(v, c)) tr[c][key] = as(tx(v, c)); }); };
  const each = (v, set) => CODES.forEach(c => { if (tx(v, c)) set(tr[c], tx(v, c)); });

  CODES.forEach(c => { if (tx(d.name, c)) tr[c].name = tx(d.name, c); const n = tx(d.menuName, c) || (tx(d.menuName, 'en') ? '' : tx(d.name, c)); if (n) tr[c].navName = n; });
  text('summary', d.summary, v => v.replace(/\s+/g, ' '));
  text('description', d.description, paras);
  text('address', d.address);
  text('accessNote', d.accessNote);
  s.description = s.description || [];

  const logo = d.logo || {};
  if (str(logo.image)) { s.logo = { src: file(logo.image), alt: tx(logo.alt, 'en') || `${name} logo` }; each(logo.alt, (o, v) => { o.logoAlt = v; }); }

  const map = d.map || {};
  if (str(map.link)) s.directionsUrl = str(map.link);
  if (str(map.coordinates)) {
    const m = str(map.coordinates).match(/^\(?\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
    if (m) { s.lat = Number(m[1]); s.lng = Number(m[2]); } else bad(`map coordinates "${str(map.coordinates)}" should look like 1.1192, 104.4662`);
  }
  const num = v => (str(v) === '' ? NaN : Number(v));
  [s.mapX, s.mapY] = [num(map.pinX), num(map.pinY)];
  if (s.lat !== undefined && (Number.isNaN(s.mapX) || Number.isNaN(s.mapY))) [s.mapX, s.mapY] = pinFor(s.lat, s.lng);
  if (str(d.accessVia)) s.accessVia = path.basename(str(d.accessVia), '.json');   // saved as content/sites/<slug>.json

  s.photos = list(d.photos).filter(p => str(p.image)).map((p, i) => {
    const o = { src: file(p.image), alt: tx(p.alt, 'en') || `${name}, photo ${i + 1}` };
    const focus = num(p.focus);
    if (!Number.isNaN(focus)) o.focus = `center ${Math.min(100, Math.max(0, focus))}%`;
    if (p.whole === true) o.fit = 'whole';
    CODES.forEach(c => { (tr[c].photos = tr[c].photos || [])[i] = tx(p.alt, c); });
    return o;
  });

  s.website = str(d.website);
  s.contacts = list(d.contacts).filter(c => str(c.value)).map(c => {
    const type = str(c.type) || 'other', r = contactLink(type, str(c.value));
    if (typeof r === 'string') { bad(`contact ${r}`); return null; }
    return { type, value: (str(c.person) ? str(c.person) + ': ' : '') + r.value, href: r.href };
  }).filter(Boolean);

  const hours = d.hours || {};
  if (tx(hours.text, 'en')) {
    s.hours = { text: tx(hours.text, 'en'), source: tx(hours.source, 'en') };
    CODES.forEach(c => { if (tx(hours.text, c)) tr[c].hours = { text: tx(hours.text, c), source: tx(hours.source, c) }; });
  }

  const steps = d.steps || {}, items = list(steps.items).filter(i => tx(i.heading, 'en') || tx(i.text, 'en'));
  if (items.length) {
    const itemsIn = c => items.map(i => [tx(i.heading, c) || tx(i.heading, 'en'), tx(i.text, c) || tx(i.text, 'en')]);
    s.steps = { title: tx(steps.title, 'en'), items: itemsIn('en') };
    if (str(steps.video)) s.steps.video = { src: file(steps.video), poster: file(steps.poster), label: tx(steps.label, 'en') };
    CODES.forEach(c => { tr[c].steps = { title: tx(steps.title, c), items: itemsIn(c), video: { label: tx(steps.label, c) } }; });
  }

  const video = d.video || {};
  if (str(video.file)) { s.video = { src: file(video.file), poster: file(video.poster), caption: tx(video.caption, 'en') }; each(video.caption, (o, v) => { o.video = { caption: v }; }); }

  const flyer = d.flyer || {}, pages = c => list((flyer.pages || {})[c]).map(file);
  if (tx(flyer.file, 'en')) {
    s.flyer = { src: file(tx(flyer.file, 'en')), pages: pages('en'), title: tx(flyer.title, 'en') };
    CODES.forEach(c => {
      if (tx(flyer.title, c)) tr[c].flyerTitle = tx(flyer.title, c);
      if (tx(flyer.file, c)) { tr[c].flyerSrc = file(tx(flyer.file, c)); if (pages(c).length) tr[c].flyerPages = pages(c); }
    });
  }

  const art = d.art || {};
  Object.assign(s, { hue: str(art.colour), icon: str(art.icon), tag: str(art.tag), approved: d.approved !== false });
  return { site: s, order: num(d.order), tr, errors };
}

const readJson = (f, errors) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { errors.push(`${path.basename(f)} could not be read: ${e.message}`); return null; }
};

function readContent() {
  const errors = [], dir = path.join(DIR, 'sites');
  const rows = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    .map(f => { const d = readJson(path.join(dir, f), errors); return d && siteFrom(slugify(path.basename(f, '.json')), d); })
    .filter(Boolean)
    .sort((a, b) => (Number.isNaN(a.order) ? 999 : a.order) - (Number.isNaN(b.order) ? 999 : b.order) || (a.site.slug < b.site.slug ? -1 : 1));
  const text = {}, siteErrors = new Map(rows.map(r => [r.site, r.errors]));
  CODES.forEach(c => { text[c] = {}; rows.forEach(r => { text[c][r.site.slug] = r.tr[c]; }); });
  return { sites: rows.map(r => r.site), text, home: readJson(path.join(DIR, 'home.json'), errors) || {}, errors, siteErrors };
}

module.exports = { readContent, tx, str };
