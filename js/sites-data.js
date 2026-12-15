/*
 * Discover Bintan: site records.
 *
 * This file holds the structured data for each site: locations, photos,
 * contacts, links, status and display metadata. The visitor-facing prose is
 * stored in content/<language>/sites/<slug>.md and rendered by tools/build.js.
 * After editing either layer, run:   node tools/build.js
 *
 * Fields
 *   slug        Page address: sites/<slug>.html. Lowercase letters, numbers, hyphens. Keep it stable once published.
 *   name        Display name (confirm spelling and capitalisation).
 *   navName     Shorter name for the navigation bar (optional; uses name if left out).
 *   lat, lng    Real location in decimal degrees (from the site's Google Maps pin).
 *   directionsUrl  The site's Google Maps link, used by the "Open directions" button.
 *               If left out, the button opens Google Maps at lat/lng instead.
 *   accessNote  Optional. For a site with no location yet: explains how visitors get there.
 *               Shown instead of the directions button.
 *   accessVia   Optional slug of the site visitors set off from (adds a button to that site's page).
 *   video       Optional { src: '../assets/videos/<file>.mp4', poster: '../assets/videos/<file>.jpg', caption: '...' }. With an empty src,
 *               the page shows a "video coming soon" box in its place.
 *   mapX, mapY  Where the TIP of the site's red pin goes on the map drawing (assets/map/bintan-map.svg),
 *               measured on its 1390 x 1354 grid (the same as pixels in assets/map/bintan-map.png).
 *   summary     One sentence for cards, map pop-ups and search results.
 *   description Paragraphs for the "About" section.
 *   photos      [{ src: '../assets/images/<slug>/cover.jpg', alt: 'What the photo shows' }]
 *               Optional per photo: fit: 'whole' (show the entire photo, no cropping) or
 *               focus: 'center 80%' (which part of the photo to keep when it is cropped).
 *               First photo is the cover. Paths are relative to the /sites folder.
 *               Leave empty to show the cartoon illustration instead.
 *   address     Optional street address, shown under the map.
 *   steps       Optional { title, items: [[heading, text], ...], video?: { src, poster, caption } } shown as a numbered list,
 *               with an optional how-to video under it.
 *   hours       Optional { text, source }: opening hours, shown with a note that they can change.
 *               (Only add hours the team has chosen to publish; the PRD's default is to leave them out.)
 *   flyer       Optional { src: PDF path, pages: [preview images], title }: shown with a download button.
 *   logo        Optional { src, alt }: the site's own logo, shown beside the page title.
 *   website     The site's own website (https://...). Leave '' if it has none; the button is then hidden.
 *   contacts    [{ type: 'phone'|'whatsapp'|'email'|'instagram'|'facebook'|'other', value: 'shown text', href: 'link' }]
 *               href examples: 'tel:+6281234567890', 'https://wa.me/6281234567890',
 *               'mailto:hello@example.com', 'https://instagram.com/handle'
 *   tag         Category, e.g. 'Nature', 'Culture', 'Food & drink' (kept for reference; not shown on the site).
 *   hue, icon   Colour and cartoon used for the placeholder illustration (bee, bamboo, tent, mangrove, castle, coffee, batik).
 *   approved    Set to true once the project team has approved the copy, photos, location and contacts.
 *               While false, the page shows a small "draft" note.
 *
 * Opening hours: only add them with the hours field (shown with a can-change note). Don't add prices.
 */
(function (root) {
  const SITES = [
    {
      slug: 'gudem-bee-farm',
      name: 'Gudem Bee Farm',
      navName: 'Gudem Bee Farm',
      lat: 1.1192064, lng: 104.4661932,
      directionsUrl: 'https://maps.app.goo.gl/PHMM2EAGjqcHFMwo8',
      mapX: 644, mapY: 298,
      hue: '#fdeeb3', icon: 'bee',
      tag: 'Nature',
      summary: "A community-run stingless bee farm and education park in Kampung Pasiran, known for its tangy multiflora honey.",
      description: [
        "Founded in 2020 during the COVID 19 pandemic to support local livelihoods, Gudem Bee Farm in Bintan Regency is a community initiative led by Indonesian Air Force (TNI Angkatan Udara) member Meldi Wahyuda alongside 14 residents from Kampung Pasiran who come from diverse backgrounds in farming, hospitality, and the private sector.",
        "Beyond serving as an educational tourism park where visitors learn about stingless beekeeping, the farm is renowned for its abundant, high quality multiflora honey. This honey is distinctive for its tangy, sour profile that changes in flavor with the seasons, nourished by both the surrounding natural forest and forage plants cultivated continuously since 2020.",
        "The farm houses seven species of stingless bees, representing 10% of Indonesia's 70 native species, including Heterotrigona itama, Lepidotrigona terminata, Tetragonula biroi, Tetragonula fuscobalteata, Lophotrigona canifrons, Tetrigona apicalis, and Tetragonula laeviceps.",
        "You’ll find the farm in Kampung Pasiran, Km 50, Sri Bintan village (Teluk Sebong district). Its work in community-based education tourism and bee conservation has won several local and national awards, including the Soedirman Award in 2023."
      ],
      photos: [
        { src: '../assets/images/gudem-bee-farm/cover.jpg', focus: 'center 30%', alt: 'The entrance to Gudem Bee Farm, with a round bee logo and a wooden “Welcome to Gudem Bee Farm” sign among the trees' },
        { src: '../assets/images/gudem-bee-farm/hive-box.jpg', focus: 'center 25%', alt: 'A hand lifting the lid of a wooden stingless bee hive box to show the honeycomb inside' },
        { src: '../assets/images/gudem-bee-farm/hive-lamp.jpg', focus: 'center 90%', alt: 'A wooden lamp shaped like a beehive hanging under a thatched shelter' },
        { src: '../assets/images/gudem-bee-farm/honey-pots.jpg', focus: 'center 50%', alt: 'Close-up of the small round honey pots stingless bees build inside their hive' },
        { src: '../assets/images/gudem-bee-farm/rubber-tapping.jpg', focus: 'center 45%', alt: 'Someone tapping a rubber tree with a small knife, with a cup to catch the latex' },
        { src: '../assets/images/gudem-bee-farm/honey-shop.jpg', focus: 'center 50%', alt: 'Bottles of honey and other products for sale on a wooden counter' }
      ],
      website: 'https://lianimul.github.io/GudemBeeFarm/',
      contacts: [
        { type: 'phone', value: '+62 812-1348-3136', href: 'tel:+6281213483136' }
      ],
      approved: true
    },
    {
      slug: 'kopi-sangit-bawah-langit',
      name: 'Kopi Sangit Bawah Langit',
      navName: 'Kopi Sangit',
      lat: 1.0982363, lng: 104.3666793,
      directionsUrl: 'https://maps.app.goo.gl/y4rVDJGFJF95ZBATA',
      mapX: 400, mapY: 352,
      hue: '#efe1d4', icon: 'coffee',
      tag: 'Food & drink',
      summary: "A local coffee plantation where you can see how coffee is grown and roasted, try pure Bintan coffee, and have a go at archery or an ATV ride.",
      description: [
        "Kopi Sangit Bawah Langit is a local coffee business with its own plantation of more than five hectares, growing coffee “under the open sky”. For over seven years the team has grown, picked, processed and roasted its own beans, and turned them into pure coffee powder with no additives.",
        "At the plantation, visitors can learn about the different coffee varieties, see how ripe cherries are picked by hand, and try roasting coffee the traditional way. Take some home: the house blends are Kopi Sangit Regular (medium roast), Kopi Sangit Dark (dark roast) and Kopi Sangit Excelsa, a fruity, floral local variety.",
        "For a change of pace, the site also offers activities such as archery and ATV rides."
      ],
      photos: [
        { src: '../assets/images/kopi-sangit-bawah-langit/cover.jpg', focus: 'center 65%', alt: 'Coffee beans roasting in a pan over a wood fire, with smoke rising' },
        { src: '../assets/images/kopi-sangit-bawah-langit/activities.jpg', alt: 'A board of activity posters at Kopi Sangit: airsoft gun and pistol shooting, archery tag, paintball and a catapult shoot' },
        { src: '../assets/images/kopi-sangit-bawah-langit/drying-beans.jpg', alt: 'Coffee beans spread out to dry on a wooden drying rack' },
        { src: '../assets/images/kopi-sangit-bawah-langit/clay-pots.jpg', focus: 'center 40%', alt: 'Rows of brown clay coffee pots with lids on a wooden tray' },
        { src: '../assets/images/kopi-sangit-bawah-langit/coffee-plant.jpg', focus: 'center 75%', alt: 'Clusters of green coffee cherries growing among the leaves of a coffee plant' },
        { src: '../assets/images/kopi-sangit-bawah-langit/products.jpg', alt: 'Bags of Kopi Sangit coffee and boxes of drip coffee bags on a wooden shelf' }
      ],
      website: 'https://kopisangitbintan.com/',
      contacts: [
        { type: 'whatsapp', value: '+62 878-7684-3686', href: 'https://wa.me/6287876843686' },
        { type: 'instagram', value: '@kopisangitbintan', href: 'https://www.instagram.com/kopisangitbintan/' }
      ],
      approved: true
    },
    {
      slug: 'rumah-batik-bintan',
      name: 'Rumah Batik Bintan',
      navName: 'Rumah Batik Bintan',
      logo: { src: '../assets/images/rumah-batik-bintan/logo.jpg', alt: 'Rumah Batik Bintan logo with a gold batik flower motif and the words Rumah Batik Bintan' },
      lat: 1.060801, lng: 104.3760831,
      directionsUrl: 'https://maps.app.goo.gl/fgQCp3aKtRxugno27',
      mapX: 423, mapY: 442,
      hue: '#fbe3ea', icon: 'batik',
      tag: 'Culture',
      summary: 'Make your own batik in a two-hour workshop with local artisans in Ekang Anculai.',
      address: 'Desa Ekang Anculai, Kec. Teluk Sebong, Bintan, Kepulauan Riau 29154',
      description: [
        "At Rumah Batik Bintan, an edu-tourism centre in Ekang Anculai village, local artisans guide you through the traditional art of batik making. Start by learning about Bintan’s batik motifs and their meanings, such as Batik Manes Bintan, the house’s cassava-leaf motif, which stands for simplicity, strength and village life. Its patterns include Manes Lestari, Manes Anculai, Surya Kencana, Kembang Sari and Sulur Kembar.",
        "Then create your own design: draw it by hand with a canting (batik tulis), use the house’s handmade stamps (batik cap), or combine both techniques (batik kombinasi). During the workshop of about two hours, you’ll apply wax, dye your fabric and take your finished piece home once it is dry.",
        "The house also sells handmade batik cloth, clothing and souvenirs in Bintan motifs, and takes custom orders.",
        "Beginners, children, families and groups are all welcome."
      ],
      steps: {
        title: 'Your batik workshop, step by step',
        items: [
          ['Learn', 'Meet the artisans and hear the story of Batik Manes Bintan, the cassava-leaf motif.'],
          ['Draw', 'Sketch your pattern on cotton, or build it from hand-made stamps.'],
          ['Wax', 'Trace your lines in hot wax with a canting, the traditional batik pen.'],
          ['Dye & take home', 'Colour your cloth, then take your finished piece home once it’s dry.']
        ]
      },
      photos: [
        { src: '../assets/images/rumah-batik-bintan/cover.jpg', alt: 'Rumah Batik Bintan\'s open-sided workshop building, above photos of children and adults drawing batik with wax' },
        { src: '../assets/images/rumah-batik-bintan/workshop-trio.jpg', focus: 'center 35%', alt: 'Three visitors in aprons tracing wax patterns onto cloth stretched on a wooden frame' },
        { src: '../assets/images/rumah-batik-bintan/group-shirts.jpg', alt: 'A group of visitors holding up their colourful finished batik in front of the Rumah Batik Bintan building' },
        { src: '../assets/images/rumah-batik-bintan/family-canting.jpg', focus: 'center 90%', alt: 'A family with a young child drawing a batik pattern together with a canting' },
        { src: '../assets/images/rumah-batik-bintan/yellow-cloth.jpg', focus: 'center 65%', alt: 'Large yellow cloths printed with batik cap motifs, stretched on frames inside the workshop' },
        { src: '../assets/images/rumah-batik-bintan/finished-paintings.jpg', focus: 'center 20%', alt: 'Three smiling visitors in aprons showing the colourful batik paintings they made' },
        { src: '../assets/images/rumah-batik-bintan/women-canting.jpg', focus: 'center 50%', alt: 'Local women working together with canting on a large cloth printed with leaf motifs' },
        { src: '../assets/images/rumah-batik-bintan/batik-display.jpg', focus: 'center 40%', alt: 'A finished red, orange and blue batik cloth hanging on a wooden stand' },
        { src: '../assets/images/rumah-batik-bintan/shop.jpg', alt: 'The Rumah Batik Bintan shop, with colourful batik shirts, dresses and cloths on display' },
        { src: '../assets/images/rumah-batik-bintan/drying.jpg', alt: 'Brightly coloured hand-painted batik cloths hanging on a line to dry inside the workshop' },
        { src: '../assets/images/rumah-batik-bintan/canting.jpg', alt: 'Visitors tracing wax patterns with a canting onto cloth stretched in embroidery hoops' },
        { src: '../assets/images/rumah-batik-bintan/wax-stove.jpg', alt: 'A small stove heating a pan of batik wax, with canting pens and cloth hoops beside it' },
        { src: '../assets/images/rumah-batik-bintan/stamps.jpg', alt: 'Shelves of metal batik stamps used for batik cap' },
        { src: '../assets/images/rumah-batik-bintan/stamped-cloth.jpg', alt: 'White cloth stamped in brown wax with rows of cassava-leaf motifs' }
      ],
      hours: { text: 'Open every day, 6.00 am – 11.00 pm (WIB)', source: 'Google Maps listing, checked 14 December 2026' },
      flyer: {
        src: '../assets/docs/rumah-batik-bintan-flyer.pdf',
        pages: ['../assets/docs/rumah-batik-bintan-flyer-p1.jpg', '../assets/docs/rumah-batik-bintan-flyer-p2.jpg'],
        title: 'Rumah Batik Bintan flyer'
      },
      website: 'https://rumahbatikbintan.com',
      contacts: [
        { type: 'whatsapp', value: '+62 851-7991-5856', href: 'https://wa.me/6285179915856' },
        { type: 'instagram', value: '@rumahbatik_bintan', href: 'https://www.instagram.com/rumahbatik_bintan/' }
      ],
      // Copy, photos and contacts come from Rumah Batik Bintan's own A5 flyer.
      approved: true
    },
    {
      slug: 'pengudang-mangrove-tours',
      logo: { src: '../assets/images/pengudang-mangrove-tours/logo.png', alt: 'Pengudang Mangrove Bintan logo' },
      name: 'Pengudang Mangrove Tours',
      navName: 'Pengudang Mangrove',
      lat: 1.1681534, lng: 104.4974207,
      directionsUrl: 'https://maps.app.goo.gl/n9pMrZ4rPxB8643J8',
      mapX: 720, mapY: 203,
      hue: '#cdeceb', icon: 'mangrove',
      tag: 'Nature',
      summary: 'An eco-tourism village where you can tour the mangroves, go kayaking and plant a mangrove.',
      description: [
        'Pengudang village set up its tourism to promote eco-tourism. For the community, tourism is not only a way to earn an income, but also a way to teach visitors and local people about the ecological value of coastal ecosystems such as mangroves, seagrass and coral reefs.',
        'Local people may cut mangroves and make use of them, as long as they keep replanting so the forest stays sustainable. Money from eco-tourism helps fund mangrove rehabilitation, and the village is passing this knowledge on to the next generation.',
        'Visitors can join a mangrove tour, go kayaking and plant mangroves themselves.'
      ],
      photos: [
        { src: '../assets/images/pengudang-mangrove-tours/sign-sunset.jpg', focus: 'center 60%', alt: 'The driftwood Pengudang Mangrove Bintan sign at sunset, with the sun setting over the water behind it' },
        { src: '../assets/images/pengudang-mangrove-tours/cover.jpg', focus: 'center 50%', alt: 'A calm river winding through a tunnel of mangrove trees, reflected in the water' },
        { src: '../assets/images/pengudang-mangrove-tours/stilt-house.jpg', focus: 'center 50%', alt: 'A wooden house on stilts over the water with boats moored in front, among coconut palms' },
        { src: '../assets/images/pengudang-mangrove-tours/guide.jpg', focus: 'center 8%', alt: 'A guide in a sun hat holding up mangrove leaves to explain them' },
        { src: '../assets/images/pengudang-mangrove-tours/trail-map.jpg', focus: 'center 55%', alt: 'An illustrated trail map board titled “Jelajah Bersama Rambo” showing the mangrove river route' },
        { src: '../assets/images/pengudang-mangrove-tours/seedlings.jpg', focus: 'center 70%', alt: 'Young mangrove seedlings planted in rows on a tidal flat under a cloudy sky' },
        { src: '../assets/images/pengudang-mangrove-tours/display.jpg', focus: 'center 60%', alt: 'A glass display cabinet with shells, crafts and certificates' }
      ],
      website: '',
      contacts: [
        { type: 'phone', value: 'Pak Iwan: +62 813-7263-6070', href: 'tel:+6281372636070' },
        { type: 'instagram', value: '@pengudangmangrovebintan_', href: 'https://www.instagram.com/pengudangmangrovebintan_/' },
        { type: 'instagram', value: '@iwanwinarto_', href: 'https://www.instagram.com/iwanwinarto_/' },
        { type: 'email', value: 'iwanpengudangbintanmangrove@gmail.com', href: 'mailto:iwanpengudangbintanmangrove@gmail.com' }
      ],
      approved: true
    },
    {
      slug: 'dcamils-bamboo',
      name: "D'Camils Bamboo",
      navName: "D'Camils Bamboo",
      // No confirmed location yet, so there is no lat/lng and no directions button.
      accessNote: 'There is no map location for D’Camils Bamboo yet. Visitors usually go with Pak Iwan, a guide from Pengudang Mangrove, on a trip that goes from Pengudang Mangrove to D’Camils Bamboo and then on to Madun Castle. Contact Pengudang Mangrove to arrange it.',
      accessVia: 'pengudang-mangrove-tours',
      // Route video from Pengudang Mangrove: add it back here when it's ready, e.g.
      // video: { src: '../assets/videos/dcamils-bamboo-route.mp4', caption: 'How to get to D’Camils Bamboo from Pengudang Mangrove' },
      mapX: 786, mapY: 195,
      hue: '#dff0d3', icon: 'bamboo',
      tag: 'Nature',
      summary: 'Make your own bamboo straw in a hands-on workshop.',
      description: [
        'At D’Camils Bamboo, you can make your own reusable bamboo straw in a hands-on workshop.',
        'It is usually visited with a guide from Pengudang Mangrove, on a trip that continues to Madun Castle.'
      ],
      steps: {
        title: 'Make a bamboo straw in four steps',
        items: [
          ['Cut', 'Cut the bamboo to length. Watch how it’s done in the video below.'],
          ['Clean', 'Clean out the inside of the bamboo.'],
          ['Smooth', 'Smooth the inside and the outside.'],
          ['Wash & dry', 'Wash it with clean water and leave it to dry.']
        ],
        video: {
          src: '../assets/videos/dcamils-bamboo-cutting.mp4',
          poster: '../assets/videos/dcamils-bamboo-cutting.jpg',
          label: 'Video of step 1, cutting the bamboo'  // read out by screen readers; no caption is shown
        }
      },
      photos: [
        { src: '../assets/images/dcamils-bamboo/cover.jpg', alt: 'A driftwood sign reading “d’Camils bamboo”, written in rope, above shelves of bamboo crafts' },
        { src: '../assets/images/dcamils-bamboo/straws-jar.jpg', alt: 'A jar full of finished bamboo straws on a table' },
        { src: '../assets/images/dcamils-bamboo/bamboo-clump.jpg', alt: 'A clump of thin bamboo growing outdoors, the kind used to make the straws' },
        { src: '../assets/images/dcamils-bamboo/bamboo-poles.jpg', alt: 'Long bamboo poles laid across a workbench, ready to be cut' },
        { src: '../assets/images/dcamils-bamboo/tools.jpg', focus: 'center 90%', alt: 'Someone using a power tool on bamboo, next to a pile of cut bamboo straws on a wooden table' },
        { src: '../assets/images/dcamils-bamboo/workbench.jpg', focus: 'center 68%', alt: 'The workshop bench with a drill, sandpaper and freshly cut bamboo straws' }
      ],
      website: '',
      contacts: [
        { type: 'phone', value: 'Pak Iwan: +62 813-7263-6070', href: 'tel:+6281372636070' },
        { type: 'instagram', value: 'Pak Iwan: @iwanwinarto_', href: 'https://www.instagram.com/iwanwinarto_/' },
        { type: 'email', value: 'iwanpengudangbintanmangrove@gmail.com', href: 'mailto:iwanpengudangbintanmangrove@gmail.com' }
      ],
      approved: true
    },
    {
      slug: 'madun-castle',
      name: 'Madun Castle',
      navName: 'Madun Castle',
      lat: 1.1904249, lng: 104.5512055,
      directionsUrl: 'https://maps.app.goo.gl/6362KgKzxxedb9FT8',
      mapX: 852, mapY: 137,
      hue: '#fbe1d3', icon: 'castle',
      tag: 'Culture',
      summary: 'A castle built over 20 years from rubbish Pak Madun collected on the beach.',
      description: [
        'For 20 years, Pak Madun has collected rubbish from the beach to build his castle. Every creation comes from his own unique sense of art and imagination, even though he has not seen the world outside or had any formal art training.',
        'The castle is his personal way of helping to protect nature, and a striking reminder of how much waste washes up on Bintan’s shores.'
      ],
      video: {
        src: '../assets/videos/madun-castle-route.mp4',
        poster: '../assets/videos/madun-castle-route.jpg',
        caption: 'How to get to Pak Madun’s castle'
      },
      photos: [
        { src: '../assets/images/madun-castle/cover.jpg', alt: 'Driftwood sculptures and old floats in front of Pak Madun’s wooden huts, with an orange life ring on the roof and palm trees behind' },
        { src: '../assets/images/madun-castle/hut.jpg', alt: 'A small hut built from driftwood and planks, decorated with a life ring, buoys and signs found on the beach' },
        { src: '../assets/images/madun-castle/path.jpg', alt: 'A grassy path through tall grass and coconut palms leading to the castle' },
        { src: '../assets/images/madun-castle/tower.jpg', alt: 'A tall tower of twisted driftwood, blue drums and a basketball, with a hut on top among the palms' },
        { src: '../assets/images/madun-castle/courtyard.jpg', alt: 'A grassy courtyard lined with driftwood fences and huts' },
        { src: '../assets/images/madun-castle/floats.jpg', alt: 'Close-up of driftwood, coloured fishing floats and other washed-up objects built into the castle' }
      ],
      website: '',
      // Pak Iwan, the guide from Pengudang Mangrove, arranges visits.
      contacts: [
        { type: 'phone', value: 'Pak Iwan: +62 813-7263-6070', href: 'tel:+6281372636070' },
        { type: 'instagram', value: 'Pak Iwan: @iwanwinarto_', href: 'https://www.instagram.com/iwanwinarto_/' },
        { type: 'email', value: 'iwanpengudangbintanmangrove@gmail.com', href: 'mailto:iwanpengudangbintanmangrove@gmail.com' }
      ],
      approved: true
    }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = SITES;
  else root.SITES = SITES;
})(typeof window !== 'undefined' ? window : globalThis);
