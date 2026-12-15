/*
 * Bahasa Indonesia translation of the website.
 *
 *   ui     Labels and buttons used on every page.
 *   home   The home page (index.html): each line is [ English text, translation ].
 *          The English must match index.html exactly. If you change English text on the
 *          home page, change it here too, or the build will tell you which line no longer matches.
 *          (The headline, intro, map text and photo are not here: they are in content/home.json.)
 *   sites  Left empty: each site's text is in content/sites/ (edited in Pages CMS).
 *
 * After editing, run:  node tools/build.js
 */
(function (root) {
  const LANG = {
  "ui": {
    "home": "Beranda",
    "sites": "Tempat Wisata",
    "skip": "Langsung ke konten",
    "language": "Bahasa",
    "titleSuffix": " — Jelajah Bintan",
    "galLabel": "Foto-foto {name}. Gunakan tombol panah untuk menggeser.",
    "prevPic": "Foto sebelumnya",
    "nextPic": "Foto berikutnya",
    "illustrations": "Ilustrasi ini menggantikan foto yang belum disetujui.",
    "about": "Tentang",
    "aboutName": "Tentang {name}",
    "stepsDefault": "Apa yang akan anda alami",
    "flyer": "Brosur",
    "flyerPage": "{title}, halaman {n}",
    "flyerDownload": "Unduh brosur (PDF)",
    "draft": "Deskripsi draf, akan diganti dengan konten yang sudah disetujui.",
    "sideLabel": "Lokasi dan kontak",
    "whereItIs": "Lokasi",
    "miniMap": "Peta yang menunjukkan lokasi {name} di Bintan, dilingkari",
    "videoSoon": "Video segera hadir: {caption}.",
    "videoSoonDefault": "cara menuju ke sini",
    "directions": "Buka petunjuk arah ke {name}",
    "opensMaps": " (membuka Google Maps)",
    "startAt": "Mulai dari {name}",
    "visitWebsite": "Kunjungi website {name}",
    "hours": "Jam buka",
    "source": "Sumber: {source}",
    "getInTouch": "Hubungi kami",
    "contactsTbd": "Kontak {name} akan ditambahkan setelah dikonfirmasi oleh tim proyek.",
    "opsHoursChange": "Jam buka dapat berubah, misalnya pada hari libur nasional, begitu pula harga, ketersediaan dan pemesanan.",
    "opsAllChange": "Jam buka, harga, ketersediaan dan pemesanan dapat berubah.",
    "opsCheckWebsite": "Silakan tanyakan langsung kepada {name} melalui websitenya atau kontak di atas sebelum berkunjung.",
    "opsCheckContacts": "Silakan tanyakan langsung kepada {name} melalui kontak di atas sebelum berkunjung.",
    "moreSites": "Tempat wisata lainnya",
    "backToMap": "← Kembali ke peta",
    "labels": {
      "phone": "Telepon",
      "email": "Email",
      "other": "Kontak"
    },
    "close": "Tutup",
    "viewSite": "Lihat tempat →",
    "mapFail": "Peta tidak dapat dimuat.",
    "mapFailLink": "Lihat semua tempat di daftar di bawah."
  },
  "home": [
    [
      "Discover Bintan: nature, culture and community tourism",
      "Jelajah Bintan: wisata alam, budaya dan masyarakat"
    ],
    [
      "Find six nature, culture and community tourism sites on Bintan island, Indonesia, on one map, and get in touch with the people who run them.",
      "Temukan enam tempat wisata alam, budaya dan berbasis masyarakat di Pulau Bintan, Indonesia, dalam satu peta, dan hubungi langsung para pengelolanya."
    ],
    [
      "Discover Bintan",
      "Jelajah Bintan"
    ],
    [
      "Nature, culture and community tourism sites on Bintan island, Indonesia.",
      "Tempat wisata alam, budaya dan berbasis masyarakat di Pulau Bintan, Indonesia."
    ],
    [
      "Skip to the list of sites",
      "Langsung ke daftar tempat wisata"
    ],
    [
      "Bintan Tourism Village: Forkom Deswita Bintan on Instagram (opens in a new tab)",
      "Desa Wisata Bintan: Forkom Deswita Bintan di Instagram (membuka tab baru)"
    ],
    [
      "Main",
      "Menu utama"
    ],
    [
      "Browse all sites",
      "Lihat semua tempat"
    ],
    [
      "About Bintan",
      "Tentang Bintan"
    ],
    [
      "Hover over a pin to see the name, or tap it to learn more.",
      "Arahkan kursor ke pin untuk melihat namanya, atau klik pin untuk mengetahui lebih lanjut."
    ],
    [
      "See all sites",
      "Lihat semua tempat"
    ],
    [
      "Illustrated map of Bintan island with site pins",
      "Peta ilustrasi Pulau Bintan dengan pin lokasi tempat wisata"
    ],
    [
      "The map needs JavaScript. All sites are listed below.",
      "Peta memerlukan JavaScript. Semua tempat tercantum di bawah ini."
    ],
    [
      "Nature, culture and community tourism in Bintan, Indonesia.",
      "Wisata alam, budaya dan berbasis masyarakat di Bintan, Indonesia."
    ],
    [
      "Opening hours, prices and bookings are handled by each site directly.",
      "Jam buka, harga dan pemesanan diurus langsung oleh setiap tempat."
    ]
  ],
  "sites": {
  }
};
  root.BINTAN_LANG = root.BINTAN_LANG || {};
  // Site text comes from content/sites/ (through js/sites-data.js), so keep it.
  root.BINTAN_LANG['id'] = Object.assign({}, LANG, { sites: (root.BINTAN_LANG['id'] || {}).sites || {} });
  if (typeof module !== 'undefined' && module.exports) module.exports = LANG;
})(typeof window !== 'undefined' ? window : globalThis);
