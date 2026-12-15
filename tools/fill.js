#!/usr/bin/env node
/*
 * Fills in what people leave blank in Pages CMS, before the pages are built (Node.js 18+, no packages).
 *
 *   node tools/fill.js
 *
 * 1. Map: reads the position out of a Google Maps link, so the pin is placed without typing coordinates.
 * 2. Languages: text written in one language is translated into the empty ones with DeepL.
 *    Wording typed by a person is never changed. A translation made here is refreshed when the text
 *    it came from changes, unless somebody has edited that translation since.
 *
 * Results are saved in content/ so they can be read and improved in Pages CMS.
 * content/auto-filled.json remembers what was filled in here; it is not meant to be edited.
 * Translation needs a key in DEEPL_API_KEY. Without one the blank languages keep showing the text that exists.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(path.resolve(__dirname, '..'), 'content');
const MEMORY = path.join(DIR, 'auto-filled.json');
const CODES = ['en', 'id', 'zh'];
const DEEPL = { en: ['EN', 'EN-GB'], id: ['ID', 'ID'], zh: ['ZH', 'ZH-HANS'] };   // [as source, as target]
const KEY = (process.env.DEEPL_API_KEY || '').trim();
// DeepL's free keys end in ":fx" and have their own address. DEEPL_URL is only for testing.
const API = process.env.DEEPL_URL || `https://${KEY.endsWith(':fx') ? 'api-free' : 'api'}.deepl.com/v2/translate`;

const str = v => (v === undefined || v === null ? '' : String(v)).trim();
const list = v => (Array.isArray(v) ? v.filter(Boolean) : []);
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const warn = msg => console.warn(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  note: ${msg}`);

// ---------- Map ----------
const inBintan = p => p && p[0] >= 0.8 && p[0] <= 1.3 && p[1] >= 104.1 && p[1] <= 104.8;
const N = '(-?\\d{1,3}\\.\\d+)';
const find = (text, patterns) => {
  for (const re of patterns) { const m = text.match(re); if (m && inBintan([+m[1], +m[2]])) return [m[1], m[2]]; }
  return null;
};
// The place itself (!3d..!4d..) comes first. The middle of the screen (@..) is only used when zoomed in close.
const inUrl = u => find(u, [new RegExp(`!3d${N}!4d${N}`), new RegExp(`[?&](?:q|query|ll|destination|daddr)=(?:loc:)?${N},[\\s+]*${N}`), new RegExp(`/(?:place|search)/${N},[\\s+]*${N}`), new RegExp(`@${N},${N},(?:1[6-9]|2\\d)(?:\\.\\d+)?z`)]);
const isGoogle = u => { try { return /(^|\.)(google\.[a-z.]+|goo\.gl|g\.co)$/.test(new URL(u).hostname); } catch { return false; } };
const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };

async function placeOf(link) {
  const direct = inUrl(decode(link));
  if (direct) return direct;
  if (!isGoogle(link)) return null;
  const get = u => fetch(u, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en' }, signal: AbortSignal.timeout(20000) });
  const res = await get(link), found = inUrl(decode(decode(res.url)));
  if (found || !isGoogle(res.url)) return found;
  // Links shared from a phone only name the place. The page then loads that place's details: read them there.
  // (A link that is only a search has no such details, and gives no position.)
  const details = (await res.text()).match(/href="(\/maps\/preview\/place\?[^"]+)"/);
  if (!details) return null;
  const data = await (await get(new URL(details[1].replace(/&amp;/g, '&'), 'https://www.google.com'))).text();
  return find(data, [new RegExp(`\\[null,null,${N},${N}\\]`)]);
}

async function fillMap(name, d, seen) {
  const map = d.map = d.map || {};
  const now = () => ({ link: str(map.link), coordinates: str(map.coordinates), pinX: str(map.pinX), pinY: str(map.pinY) });
  const a = now(), moved = seen && a.link !== seen.link, retyped = seen && a.coordinates !== seen.coordinates;
  const pinKept = seen && a.pinX === seen.pinX && a.pinY === seen.pinY;
  if (a.link && (!a.coordinates || (moved && !retyped))) {
    let p = null;
    try { p = await placeOf(a.link); } catch (e) { warn(`${name}: the Google Maps link could not be opened (${e.message})`); }
    if (!p) { warn(`${name}: no position on Bintan found in the Google Maps link. Paste the two numbers into Map coordinates instead`); return seen; }
    map.coordinates = p.map(x => Number(Number(x).toFixed(7))).join(', ');
    console.log(`  ${name}: placed on the map at ${map.coordinates}`);
  }
  // The place has moved but the pin was left where it was: let the build place it from the new position.
  if (seen && pinKept && str(map.coordinates) !== seen.coordinates && str(map.coordinates)) { map.pinX = null; map.pinY = null; }
  return now();
}

// ---------- Languages ----------
// Every text that differs per language: [record, key]. Names and addresses stay the same in all languages.
const siteTexts = d => [
  [d, 'summary'], [d, 'description'], [d, 'accessNote'],
  ...list(d.photos).map(p => [p, 'alt']), d.logo && [d.logo, 'alt'],
  ...(d.hours ? [[d.hours, 'text'], [d.hours, 'source']] : []),
  ...(d.steps ? [[d.steps, 'title'], [d.steps, 'label'], ...list(d.steps.items).flatMap(i => [[i, 'heading'], [i, 'text']])] : []),
  d.video && [d.video, 'caption'], d.flyer && [d.flyer, 'title']
].filter(Boolean);
const homeTexts = h => [
  ...['headline', 'tagline', 'intro', 'mapTitle', 'mapText', 'sitesTitle', 'sitesIntro', 'badgeName', 'searchText'].map(k => [h, k]),
  h.heroPhoto && [h.heroPhoto, 'alt']
].filter(Boolean);

const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unxml = s => s.replace(/<\/?k>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function deepl(texts, from, to, names) {
  // Names of places and {number} are wrapped in <k> so they come back untouched.
  const keep = new RegExp(`(\\{\\w+\\}${names.map(n => '|' + reEsc(xml(n))).join('')})`, 'g');
  const out = [];
  for (let i = 0; i < texts.length; i += 40) {
    const body = JSON.stringify({ text: texts.slice(i, i + 40).map(t => xml(t).replace(keep, '<k>$1</k>')), source_lang: DEEPL[from][0], target_lang: DEEPL[to][1],
      tag_handling: 'xml', ignore_tags: ['k'], preserve_formatting: true, context: 'Website for visitors to community tourism places on Bintan island, Indonesia.' });
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(API, { method: 'POST', headers: { Authorization: `DeepL-Auth-Key ${KEY}`, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(60000) });
      if (res.ok) { out.push(...(await res.json()).translations.map(t => unxml(t.text).trim())); break; }
      if ((res.status === 429 || res.status >= 500) && attempt < 4) { await new Promise(r => setTimeout(r, attempt * 2000)); continue; }
      throw new Error(res.status === 403 ? 'DeepL did not accept the key' : res.status === 456 ? "this month's free DeepL allowance is used up" : `DeepL answered ${res.status}`);
    }
  }
  // The site writes "anda" with a small a, except at the start of a sentence.
  return to === 'id' ? out.map(t => t.replace(/([\p{Ll}\d,;:)]\s+)Anda\b/gu, '$1anda')) : out;
}

async function fillLanguages(texts, names, old) {
  const memory = { en: {}, id: {}, zh: {} };
  const made = {};
  CODES.forEach(c => { made[c] = new Set(Object.values(old[c] || {})); });
  const jobs = [];
  texts.forEach(([o, k]) => {
    let v = o[k];
    if (!v) return;
    if (typeof v !== 'object') v = o[k] = { en: str(v), id: '', zh: '' };
    const from = CODES.find(c => str(v[c]) && !made[c].has(str(v[c])));      // the first language a person wrote
    if (!from) return CODES.forEach(c => Object.entries(old[c] || {}).forEach(([s, r]) => { if (r === str(v[c])) memory[c][s] = r; }));
    const source = str(v[from]);
    CODES.filter(c => c !== from).forEach(to => {
      const cur = str(v[to]), known = (old[to] || {})[source];
      if (cur && !made[to].has(cur)) return;                                  // written by a person: leave it
      if (known) { v[to] = known; memory[to][source] = known; return; }
      jobs.push({ v, from, to, source });
    });
  });
  if (!jobs.length) return memory;
  const keepOld = () => jobs.forEach(j => Object.entries(old[j.to] || {}).forEach(([s, r]) => { if (r === str(j.v[j.to])) memory[j.to][s] = r; }));
  if (!KEY) { warn(`${jobs.length} text(s) are waiting to be translated. Add the DEEPL_API_KEY secret on GitHub to turn translation on`); keepOld(); return memory; }
  let done = 0;
  try {
    for (const from of CODES) for (const to of CODES) {
      const todo = [...new Set(jobs.filter(j => j.from === from && j.to === to).map(j => j.source))];
      if (!todo.length) continue;
      const result = await deepl(todo, from, to, names);
      todo.forEach((s, i) => { if (result[i]) memory[to][s] = result[i]; });
      jobs.filter(j => j.from === from && j.to === to && memory[to][j.source]).forEach(j => { j.v[to] = memory[to][j.source]; j.done = true; done++; });
    }
  } catch (e) { warn(`Some text was not translated: ${e.message}. It will be tried again at the next change`); }
  jobs.filter(j => !j.done).forEach(j => Object.entries(old[j.to] || {}).forEach(([s, r]) => { if (r === str(j.v[j.to])) memory[j.to][s] = r; }));
  console.log(`  Translated ${done} text(s).`);
  return memory;
}

// ---------- Run ----------
(async () => {
  const dir = path.join(DIR, 'sites');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => path.join(dir, f));
  const docs = [];
  // A file that cannot be read is reported by the build.
  [...files, path.join(DIR, 'home.json')].forEach(f => { try { const d = read(f); docs.push({ f, d, home: path.basename(f) === 'home.json', before: JSON.stringify(d) }); } catch (e) { warn(`${path.basename(f)} could not be read`); } });
  let old = {}; try { old = read(MEMORY); } catch { /* first run */ }
  const memory = { note: 'Kept by tools/fill.js: positions and translations it filled in. Do not edit.', map: {} };
  const nameOf = d => str(d.name && typeof d.name === 'object' ? d.name.en : d.name);

  for (const { f, d, home } of docs) if (!home) {
    const slug = path.basename(f, '.json'), seen = await fillMap(nameOf(d) || slug, d, (old.map || {})[slug]);
    if (seen) memory.map[slug] = seen;
  }
  const names = [...new Set(docs.filter(x => !x.home).flatMap(({ d }) => [nameOf(d), str(d.menuName), ...list(d.contacts).map(c => str(c.person))]))].filter(n => n.length > 3).sort((a, b) => b.length - a.length);
  memory.text = await fillLanguages(docs.flatMap(x => (x.home ? homeTexts : siteTexts)(x.d)), names, old.text || {});

  docs.forEach(({ f, d, before }) => { if (JSON.stringify(d) !== before) fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); });
  const out = JSON.stringify(memory, null, 1) + '\n';
  if (!fs.existsSync(MEMORY) || fs.readFileSync(MEMORY, 'utf8') !== out) fs.writeFileSync(MEMORY, out);
})().catch(e => { warn(`Blank fields were not filled in: ${e.message}`); });   // never stops the build
