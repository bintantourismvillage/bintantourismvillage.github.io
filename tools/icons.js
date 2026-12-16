#!/usr/bin/env node
/*
 * Makes the website icon (Google results, browser tab, phone home screen) from the picture chosen in
 * Pages CMS: Home page > "Logo on Google and in the browser tab" (siteLogo in content/home.json).
 *
 *   node tools/icons.js --changed   Says yes (exit code 0) when the picture is not the one the icons were made from.
 *   node tools/icons.js             Makes the icons. Needs the "sharp" package, which the GitHub workflow installs.
 *
 * The empty edges are cut off and the logo is centred on a white square, so any picture shape works.
 * If something is wrong with the picture it gives a warning and leaves the current icons as they are.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/icons');
const MEMORY = path.join(OUT, 'made-from.json');   // which picture the current icons were made from
const PNGS = { 'icon-48.png': 48, 'icon-96.png': 96, 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 };
const ICO = [16, 32, 48];
const MASTER = 1024, EDGE = 24;                     // edge: the thin white border left around the logo
const SMALLEST = 192;                               // a logo narrower than this would look blurred

const warn = msg => console.warn(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  note: ${msg}`);
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return {}; } };

const image = String(readJson(path.join(ROOT, 'content/home.json')).siteLogo || '').trim().replace(/^\/+/, '');
const file = image && path.join(ROOT, image);
const found = file && fs.existsSync(file);
if (image && !found) warn(`Website logo: picture not found: ${image}. The current logo stays.`);
const sha256 = found ? crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') : '';
const changed = found && readJson(MEMORY).sha256 !== sha256;

// An .ico file is a short list of sizes followed by the PNG pictures themselves.
const ico = pics => {
  const head = Buffer.alloc(6 + 16 * pics.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pics.length, 4);
  let at = head.length;
  pics.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size, e);
    head.writeUInt8(size, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8);
    head.writeUInt32LE(at, e + 12);
    at += data.length;
  });
  return Buffer.concat([head, ...pics.map(p => p.data)]);
};

async function make() {
  const sharp = require('sharp');
  const white = '#ffffff';
  const flat = await sharp(file).rotate().flatten({ background: white }).png().toBuffer();
  const { data, info } = await sharp(flat).trim({ threshold: 12 }).png().toBuffer({ resolveWithObject: true });
  if (Math.max(info.width, info.height) < SMALLEST) throw new Error(`the logo is only ${info.width} x ${info.height} pixels. Use a picture of at least 512 x 512`);
  const master = await sharp(data)
    .resize(MASTER - 2 * EDGE, MASTER - 2 * EDGE, { fit: 'contain', background: white })
    .extend({ top: EDGE, bottom: EDGE, left: EDGE, right: EDGE, background: white })
    .png().toBuffer();
  const at = (size, o = {}) => sharp(master).resize(size, size).png({ compressionLevel: 9, ...o }).toBuffer();
  // Make everything first and write it last, so a problem halfway never leaves a mixed set.
  const files = {};
  for (const [name, size] of Object.entries(PNGS)) files[path.join(OUT, name)] = await at(size);
  const small = [];
  for (const size of ICO) small.push({ size, data: await sharp(await at(size)).ensureAlpha().png().toBuffer() });
  files[path.join(ROOT, 'favicon.ico')] = ico(small);
  files[MEMORY] = JSON.stringify({ image: `/${image}`, sha256 }, null, 2) + '\n';
  fs.mkdirSync(OUT, { recursive: true });
  Object.entries(files).forEach(([f, d]) => fs.writeFileSync(f, d));
  console.log(`Website icons made from ${image}.`);
}

if (process.argv.includes('--changed')) process.exit(changed ? 0 : 1);
else if (!changed) console.log('The website icons are up to date.');
else make().catch(e => warn(`Website logo not changed: ${e.message.split('\n')[0]}. The current logo stays.`));
