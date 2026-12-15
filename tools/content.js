/* Markdown content loader used by tools/build.js. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONTENT_ROOT = path.join(ROOT, 'content');

const clean = value => String(value || '').trim();
const splitParagraphs = lines => {
  const paragraphs = [];
  let current = [];
  lines.forEach(line => {
    if (!clean(line)) {
      if (current.length) paragraphs.push(clean(current.join(' ')));
      current = [];
    } else if (!/^\s*\d+\.\s+/.test(line)) current.push(line.trim());
  });
  if (current.length) paragraphs.push(clean(current.join(' ')));
  return paragraphs;
};

/* Read "key: value" front matter. Pages CMS wraps long values over several
 * indented lines (often after ">-"), so those lines are joined back together. */
function parseFrontMatter(text) {
  const entries = [];
  text.split(/\r?\n/).forEach(line => {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match) entries.push({ key: match[1], first: match[2].trim(), more: [] });
    else if (entries.length && (/^\s/.test(line) || !line)) entries[entries.length - 1].more.push(line.trim());
  });
  const values = {};
  entries.forEach(({ key, first, more }) => {
    const isBlock = /^[>|][+-]?\d?[+-]?$/.test(first);
    let value = (isBlock ? more : [first, ...more]).filter(Boolean).join(' ');
    if (!isBlock) {
      try { value = JSON.parse(value); } catch (error) {
        value = /^'.*'$/.test(value) ? value.slice(1, -1).replace(/''/g, "'") : value.replace(/^['"]|['"]$/g, '');
      }
    }
    values[key] = value;
  });
  return values;
}

function parseMarkdown(file) {
  const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const frontMatterMatch = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const frontMatter = {};
  if (frontMatterMatch) Object.assign(frontMatter, parseFrontMatter(frontMatterMatch[1]));
  const lines = (frontMatterMatch ? source.slice(frontMatterMatch[0].length) : source).split(/\r?\n/);
  const titleLine = lines.find(line => /^#\s+/.test(line));
  const summaryLine = lines.find(line => /^>\s+/.test(line));
  const sections = {};
  let section = 'intro';
  sections[section] = [];
  lines.forEach(line => {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      section = heading[1].trim().toLowerCase();
      sections[section] = [];
    } else if (!/^#\s+/.test(line) && !/^>\s+/.test(line)) sections[section].push(line);
  });
  const aboutKey = Object.keys(sections).find(key => key === 'about' || key.includes('about') || key.includes('tentang') || key.includes('关于'));
  const stepsKey = Object.keys(sections).find(key => key === 'steps' || key.includes('step') || key.includes('langkah') || key.includes('步骤'));
  const stepItems = stepsKey ? sections[stepsKey].map(line => {
    const match = line.match(/^\s*\d+\.\s+\*\*(.+?)\*\*\s*[—–-]\s*(.+)$/);
    return match ? [clean(match[1]), clean(match[2])] : null;
  }).filter(Boolean) : [];
  const result = {};
  if (frontMatter.title) result.name = clean(frontMatter.title);
  else if (titleLine) result.name = clean(titleLine.replace(/^#\s+/, ''));
  if (frontMatter.summary) result.summary = clean(frontMatter.summary);
  else if (summaryLine) result.summary = clean(summaryLine.replace(/^>\s+/, ''));
  const descriptionLines = aboutKey
    ? sections[aboutKey]
    : Object.keys(sections).filter(key => key !== stepsKey).flatMap(key => sections[key]);
  if (descriptionLines.length) result.description = splitParagraphs(descriptionLines);
  if (stepItems.length) result.steps = { items: stepItems };
  return result;
}

function readSiteMarkdown(lang, slug) {
  const file = path.join(CONTENT_ROOT, lang, 'sites', `${slug}.md`);
  return fs.existsSync(file) ? parseMarkdown(file) : null;
}

module.exports = { CONTENT_ROOT, readSiteMarkdown };
