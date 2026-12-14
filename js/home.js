/*
 * Discover Bintan: home page map.
 * Shows the illustrated map with a clickable area over each drawn pin. Hovering
 * (or tabbing to) a pin shows the site's name; clicking it opens a small preview. The site cards below the map are plain HTML, so they keep working
 * even if this script or the map fails.
 */
(function () {
  const box = document.getElementById('mapbox');
  const big = document.getElementById('bigmap');
  const pop = document.getElementById('pop');
  try {
    const { esc, XY, mapSVG } = window.Bintan;
    const SITES = window.SITES;
    const pageFor = s => `sites/${s.slug}.html`;

    const tip = document.getElementById('tip');
    big.innerHTML = mapSVG(SITES);

    // Screen position (inside the map box) of a point on the map picture.
    const toBox = (x, y) => {
      const vb = big.viewBox.baseVal, sc = big.getBoundingClientRect().width / vb.width;
      return [(x - vb.x) * sc, (y - vb.y) * sc];
    };

    // Name label on hover or keyboard focus.
    const showTip = pin => {
      const s = SITES.find(x => x.slug === pin.dataset.slug); if (!s || !pop.hidden) return;
      const [px, py] = toBox(...XY(s));
      tip.textContent = s.name;
      tip.style.left = Math.min(Math.max(px, 90), box.clientWidth - 90) + 'px'; tip.style.top = py + 'px';
      tip.classList.toggle('below', py < 90);
      tip.hidden = false;
    };
    const hideTip = () => { tip.hidden = true; };
    big.addEventListener('pointerover', e => { const p = e.target.closest('.pin'); p ? showTip(p) : hideTip(); });
    big.addEventListener('pointerleave', hideTip);
    big.addEventListener('focusin', e => { const p = e.target.closest('.pin'); if (p) showTip(p); });
    big.addEventListener('focusout', hideTip);

    const openPop = slug => {
      const s = SITES.find(x => x.slug === slug); if (!s) return;
      big.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', p.dataset.slug === slug));
      hideTip();
      const br = box.getBoundingClientRect(), [px, py] = toBox(...XY(s));
      pop.style.left = Math.min(Math.max(px, 130), br.width - 130) + 'px';
      pop.style.top = Math.max(py, 190) + 'px';
      pop.innerHTML = `<button type="button" aria-label="Close">×</button><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><a href="${pageFor(s)}">View site →</a>`;
      pop.hidden = false;
      pop.querySelector('a').focus();
    };
    const closePop = () => { pop.hidden = true; big.querySelectorAll('.pin.on').forEach(p => p.classList.remove('on')); };

    big.addEventListener('click', e => { const p = e.target.closest('.pin'); p ? openPop(p.dataset.slug) : closePop(); });
    big.addEventListener('keydown', e => { const p = e.target.closest('.pin'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPop(p.dataset.slug); } });
    pop.addEventListener('click', e => { if (e.target.closest('button')) closePop(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(); });
  } catch (err) {
    // Map failed: say so and point to the list, which still works.
    console.error('Discover Bintan map failed to load', err);
    box.innerHTML = '<p class="mapfail">The map could not load. <a href="#sites">Browse all sites in the list below.</a></p>';
  }
})();
