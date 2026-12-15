# Website content

These Markdown files contain the visitor-facing prose for each site. The folder is split by language:

- `content/en/sites/` — English
- `content/id/sites/` — Bahasa Indonesia
- `content/zh/sites/` — Simplified Chinese

Each file uses this small structure. The front matter is what Pages CMS presents as form fields; the body is a rich-text Markdown field.

```md
---
title: "Site name"
summary: "One-sentence summary for the card and page header."
---

## About

One paragraph.

Another paragraph.

## Steps

1. **Step heading** — What visitors do.
```

Edit these files for summaries, descriptions and workshop steps. Edit `js/sites-data.js` for locations, photos, contacts, links, opening hours and approval status. Then run `npm run build` to render the Markdown into the public HTML pages.
