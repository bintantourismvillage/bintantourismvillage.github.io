/*
 * Discover Bintan: site page photo gallery controls.
 * The page content itself is plain HTML; this only adds the previous/next buttons
 * and arrow-key scrolling for the gallery.
 */
(function () {
  const gal = document.getElementById('gal');
  if (!gal) return;
  const step = dir => gal.scrollBy({ left: gal.clientWidth * dir, behavior: 'smooth' });
  document.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => step(+b.dataset.g)));
  gal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
  });
  // Hide the buttons when there is only one picture.
  if (gal.children.length < 2) document.querySelectorAll('[data-g]').forEach(b => { b.hidden = true; });
})();
