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

function parseMarkdown(file) {
  const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const frontMatterMatch = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const frontMatter = {};
  if (frontMatterMatch) frontMatterMatch[1].split(/\r?\n/).forEach(line => {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) return;
    let value = match[2].trim();
    try { value = JSON.parse(value); } catch (error) { value = value.replace(/^['"]|['"]$/g, ''); }
    frontMatter[match[1]] = value;
  });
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
