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
    const { esc, XY, mapSVG, uiFor, localize } = window.Bintan;
    // On the Indonesian and Mandarin home pages, use that language's text and labels.
    const code = document.documentElement.dataset.lang || 'en';
    const lang = (window.BINTAN_LANG || {})[code];
    const UI = uiFor(lang);
    const SITES = localize(window.SITES, lang);
    const root = document.documentElement.dataset.root || '';   // path back to the main folder
    const pageFor = s => `sites/${s.slug}.html`;

    const tip = document.getElementById('tip');
    big.innerHTML = mapSVG(SITES, { base: root });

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
      pop.innerHTML = `<button type="button" aria-label="${esc(UI.close)}">×</button><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><a href="${pageFor(s)}">${esc(UI.viewSite)}</a>`;
      pop.hidden = false;
      // The pop-up may reach past the map, but never past the window: keep it on screen sideways,
      // and open it below the pin when there is no room above (near the top of the page).
      const w = pop.offsetWidth, h = pop.offsetHeight, edge = 10, vw = document.documentElement.clientWidth;
      const minX = w / 2 + edge - br.left, maxX = vw - br.left - w / 2 - edge;
      pop.style.left = Math.min(Math.max(px, minX), maxX) + 'px';
      pop.style.top = py + 'px';
      const header = document.querySelector('header');
      const topLimit = header && getComputedStyle(header).position.match(/fixed|sticky/) ? header.getBoundingClientRect().bottom : 0;
      pop.classList.toggle('below', br.top + py - 46 - h < topLimit + edge);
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
    const UI = window.Bintan && window.Bintan.uiFor ? window.Bintan.uiFor((window.BINTAN_LANG || {})[document.documentElement.dataset.lang]) : { mapFail: 'The map could not load.', mapFailLink: 'Browse all sites in the list below.' };
    box.innerHTML = `<p class="mapfail">${UI.mapFail} <a href="#sites">${UI.mapFailLink}</a></p>`;
  }
})();
