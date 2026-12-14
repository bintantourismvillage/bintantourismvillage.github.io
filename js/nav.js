/*
 * Discover Bintan: opens and closes the navigation menu on smaller screens.
 * Without JavaScript the menu is simply always shown.
 */
(function () {
  document.documentElement.classList.add('js');
  const btn = document.querySelector('.menu');
  const nav = document.getElementById('mainnav');
  if (!btn || !nav) return;
  const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('header')) set(false); });
})();
