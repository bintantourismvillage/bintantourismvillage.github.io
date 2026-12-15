# Discover Bintan

A static website that helps tourists find nature, culture and community tourism sites in Bintan, Indonesia. The home page shows every site on an illustrated map and as a list of cards. Each site has its own page with a description, pictures, its location, an **Open directions** link, and its website and contact details.

It is built to the *Discover Bintan* PRD (v1.0, 11 December 2026). The look is an airy pastel style: navy line drawings, soft blue and pink sections, wavy section edges, rounded pill buttons, round site buttons and a round badge logo.

## Open it

Double-click `index.html`. No server or install is needed to view it.

## Owner dashboard

Open `admin/index.html` to use the owner dashboard. It provides a searchable site list, English/Indonesian/Mandarin editing tabs, fields for location, links, contacts and photos, approval status, and a public-page preview. Drafts are saved in the current browser; use **Export update package** to download the changes for publishing. Direct publishing requires connecting the dashboard to a CMS or backend.

## Pages CMS

The repository also includes [`.pages.yml`](.pages.yml), which configures Pages CMS to edit the Markdown content in `content/en/sites/`, `content/id/sites/` and `content/zh/sites/`, plus the site media folders. Pages CMS saves edits as GitHub commits; the GitHub Actions workflow then rebuilds the generated pages.

## Folder layout

```
index.html              Home page: map + all site cards
sites/<slug>.html       One page per site (generated, see below)
content/<language>/      Markdown content for each site's summary, description and steps
css/style.css           All styling (colours, layout, mobile rules)
js/sites-data.js        Structured data: locations, photos, contacts, links and status
js/shared.js            Map and illustration drawing, used by the pages and the build
js/home.js              Home page map pins and pop-ups
js/site.js              Photo gallery buttons on site pages
js/nav.js               Opens and closes the Menu button on smaller screens
tools/build.js          Checks the data and regenerates the pages
assets/favicon.svg      Browser tab icon
assets/map/bintan-map.svg  The home page map as a vector drawing (stays sharp at any zoom; pins are added by the page)
assets/map/bintan-map.png  Your original map picture, kept for reference
assets/images/hero.jpg  Photo at the top of the home page (upscaled to 2560 px wide)
assets/images/hero-original.jpg  Your original photo, kept as a backup
assets/images/hero.svg  Spare illustrated version of the top picture
assets/images/<slug>/   Put each site's approved photos here
assets/docs/            Flyers (PDF) and their page previews
assets/videos/          Route videos (e.g. how to reach D'Camils Bamboo from Pengudang Mangrove)
```

## Adding or changing a site

1. Edit the relevant Markdown file in `content/en/sites/`, `content/id/sites/` or `content/zh/sites/` for summaries, descriptions and workshop steps.
2. Edit `js/sites-data.js` for locations, photos, contacts, links, opening hours and approval status.
3. Run the build (needs [Node.js](https://nodejs.org) 18 or newer):

   ```
   node tools/build.js
   ```
   or `npm run build`.

4. The build checks every record first: required fields, a location inside Bintan, `https://` links, `tel:`/`mailto:` contacts, photo files and alt text. It reads the Markdown content and renders it into the generated pages. If anything is wrong it lists the problems and writes nothing. If all is well it rewrites `sites/*.html` and the cards in `index.html`.
5. Upload the whole folder to your web host.

Don't edit `sites/*.html`, or the cards and round site buttons in `index.html`, by hand: the next build replaces them.

To remove a site, delete its record, run the build, then delete its old file in `sites/`. The build reminds you.

## What still needs supplying before launch

Everything below is a placeholder and is marked as a draft on the pages.

| Item | Where it goes | Status |
| --- | --- | --- |
| Approved descriptions | `summary`, `description` | Draft copy written from public sources. Please check every fact with the site. |
| Photos and alt text | `photos` + `assets/images/<slug>/` | None yet. Cartoon illustrations show instead. |
| Directions | `directionsUrl`, `lat`, `lng` | Done for five sites from your Google Maps links. D'Camils Bamboo has no location yet; its page explains the trip with Pak Iwan from Pengudang Mangrove. |
| Madun Castle route video | `video` + `assets/videos/madun-castle-route.mp4` | Done. Compressed from your .mov (960 px wide, about 15 MB). Contacts are Pak Iwan's phone, Instagram and email. |
| D'Camils Bamboo route video | `video` + `assets/videos/` | Coming. The page shows a "video coming soon" box until it's added. |
| Map pin positions | `mapX`, `mapY` | Where each pin's tip sits on the map drawing (1390 x 1354 grid). |
| Websites | `website` | None yet. The button stays hidden until one is added. |
| Contact details (at least one per site) | `contacts` | None yet. Gudem Bee Farm has a researched phone number and Instagram, commented out until confirmed. |
| Final names | `name` | Check spellings and capitalisation. |
| Rumah Batik Bintan | | Done from its own flyer: description, workshop steps, 4 photos, website, WhatsApp and address. |
| Approval | `approved: true` | Set once a site's content is signed off; this removes the draft note. |

Per the PRD, opening hours and prices are normally **not** stored on this site. The exception is Rumah Batik Bintan, whose hours (from Google Maps) are shown at the team's request with a note that they can change; its flyer, which also shows a price, is on its page. Each page sends visitors to the operator's own channels for those.

## How it meets the PRD

- **Map and list (H2–H4):** the map is a vector drawing (`assets/map/bintan-map.svg`) traced from your original picture, with a red pin drawn for each site. Hovering over (or tabbing to) a pin shows the site's name; clicking it opens a small preview with a link to the site page. The cards list every site as normal links.
- **Works without the map (§8, criterion 8):** the cards and site pages are plain HTML. If the map script fails, a message points to the list.
- **Shareable pages (S1, search):** each site has a stable address such as `sites/madun-castle.html`, with its own title and description.
- **Directions, website, contact (S2–S4, S6, S7):** directions open Google Maps at the site's coordinates; the website button only shows when there is one; contact links use `tel:`, `mailto:` or `https://`; a note sends visitors to the site for hours, prices and bookings.
- **Accessibility:** keyboard-usable pins, a skip link, visible focus outlines, alt text for photos, and reduced-motion support.
- **Mobile:** layouts stack on narrow screens; buttons are at least 48 px tall.
- **Top picture:** `assets/images/hero.jpg`. To change it, save a new photo in `assets/images/` and update the `src` and `alt` of the hero image in `index.html`.
- **Header and footer:** edit them in `index.html`; the build copies them onto every site page.
- **Navigation bar:** Home plus a Sites dropdown containing every site, built from the data (it uses `navName` if set). On smaller screens it folds into a Menu button.

## Open items from the PRD

Still to decide: map provider (the current map is an illustration, not a street map), hosting and domain, analytics and privacy notice, and final branding.


## Languages (English, Bahasa Indonesia, Mandarin)

Every page has a language button (EN / ID / 中文) at the right of the menu bar.

- English is the main version: `index.html`, `sites/` and `content/en/`.
- The Indonesian and Mandarin text lives in `content/id/` and `content/zh/`; `node tools/build.js` renders it into `id/` and `zh/`. Don't edit generated language pages by hand.
- The translated words live in `js/lang/id.js` and `js/lang/zh.js`:
  - `ui` holds the labels and buttons.
  - `home` holds [English, translation] pairs for `index.html`. The build stops if an English line no longer matches the home page.
  - `sites` holds each site's translated summary, description, steps, hours, captions and photo descriptions.
- Photos, videos, contacts, links and map pins are shared across all three languages.
- The Indonesian text comes from the Desa Wisata Bintan version. The Mandarin text was translated for this site. Have a native speaker check it before launch.
