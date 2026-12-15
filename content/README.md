# Website content

These files hold everything that can be edited in [Pages CMS](https://pagescms.org):

- `content/sites/<site>.json`: one file per site, with its text, photos, logo, contacts, map, opening hours, steps, videos and flyer.
- `content/home.json`: the home page headline, big photo, text and round badge.

Text is stored once per language: `en` (English), `id` (Bahasa Indonesia) and `zh` (Mandarin). If `id` or `zh` is blank, the page shows the English.

Contacts are stored the way people write them (`+62 812-3456-7890`, `@name`). `tools/content.js` turns them into links.

After a change, GitHub runs `node tools/build.js` and updates the pages by itself. If something is wrong, such as a missing photo, the build stops, lists the problem under **Actions** on GitHub, and leaves the pages as they were.

The form itself is set up in `.pages.yml`. Labels and buttons are translated in `js/lang/id.js` and `js/lang/zh.js`.
