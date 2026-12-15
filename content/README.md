# Website content

These files hold everything that can be edited in [Pages CMS](https://pagescms.org):

- `content/sites/<site>.json`: one file per site, with its text, photos, logo, contacts, map, opening hours, steps, videos and flyer.
- `content/home.json`: the home page headline, big photo, text and round badge.

Text is stored once per language: `en` (English), `id` (Bahasa Indonesia) and `zh` (Mandarin). If `id` or `zh` is blank, the page shows the English.

Contacts are stored the way people write them (`+62 812-3456-7890`, `@name`). `tools/content.js` turns them into links.

After a change, GitHub runs `node tools/build.js` and updates the pages by itself. If something is wrong, such as a missing photo, the build stops, lists the problem under **Actions** on GitHub, and leaves the pages as they were.

The form itself is set up in `.pages.yml`. Labels and buttons are translated in `js/lang/id.js` and `js/lang/zh.js`.

## Adding a location

In Pages CMS open **Sites**, choose **Add a new location** and fill in the name, summary, about text, at least
one photo and the Google Maps link. The pages, home page card, menu link and map pin are made by the build.
A new location that is missing something needed is left out until it is complete; the build log says what is missing.
Deleting a location removes its pages too.

## Blank fields (`tools/fill.js`)

- The map position is read from the Google Maps link when **Map coordinates** is blank, or when the link changes.
- Text written in one language is translated into the blank ones with DeepL. Wording typed by a person is never
  replaced. A machine translation is refreshed when its source text changes, unless somebody edited it.
- The DeepL key is the GitHub secret `DEEPL_API_KEY`. Without it, blank languages show the English.
- `auto-filled.json` remembers what was filled in by machine. Do not edit it.
- `{number}` in the home page text turns into how many locations there are.
