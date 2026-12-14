# Photos

Put each site's approved photos in a folder named after its slug, for example:

    assets/images/gudem-bee-farm/cover.jpg
    assets/images/gudem-bee-farm/hives.jpg

Then list them in `js/sites-data.js` (paths are written relative to the `sites` folder):

    photos: [
      { src: '../assets/images/gudem-bee-farm/cover.jpg', alt: 'Stingless bee hives in wooden boxes under the trees' },
      { src: '../assets/images/gudem-bee-farm/hives.jpg', alt: 'A guide holding a honeycomb' }
    ],

Tips: use JPG or WebP, about 1600 px wide and under 400 KB each so pages load quickly on phones.
Only use photos the owners have approved for public use, and describe each one in its `alt` text.
