/* Create the initial Markdown content layer from the existing site records. */
const fs = require('fs');
const path = require('path');
const SITES = require('../js/sites-data.js');
const LANGS = { id: require('../js/lang/id.js'), zh: require('../js/lang/zh.js') };
const ROOT = path.resolve(__dirname, '..');

const dir = lang => path.join(ROOT, 'content', lang, 'sites');
const text = value => String(value || '').replace(/\r?\n/g, ' ').trim();
const write = (lang, site) => {
  const tr = LANGS[lang] && LANGS[lang].sites[site.slug];
  const source = tr || {};
  const name = source.name || site.name;
  const summary = source.summary || site.summary;
  const description = source.description || site.description;
  const steps = source.steps || site.steps;
  const yaml = value => JSON.stringify(text(value));
  const body = ['---', `title: ${yaml(name)}`, `summary: ${yaml(summary)}`, '---', '', '## About', ''];
  description.forEach(paragraph => body.push(text(paragraph), ''));
  if (steps && steps.items && steps.items.length) {
    body.push('## Steps', '');
    steps.items.forEach((item, index) => body.push(`${index + 1}. **${text(item[0])}** — ${text(item[1])}`));
    body.push('');
  }
  fs.mkdirSync(dir(lang), { recursive: true });
  fs.writeFileSync(path.join(dir(lang), `${site.slug}.md`), `${body.join('\n')}\n`, 'utf8');
};

['en', 'id', 'zh'].forEach(lang => SITES.forEach(site => write(lang, site)));
console.log(`Exported ${SITES.length * 3} Markdown content files to content/<language>/sites/.`);
