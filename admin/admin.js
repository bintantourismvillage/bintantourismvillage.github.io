/*
 * Owner dashboard for the static Discover Bintan site.
 *
 * Drafts are kept in localStorage because a static GitHub Pages site cannot
 * safely write back to the repository from a browser. Exporting a JSON package
 * keeps the changes portable until a CMS or backend is added.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'discover-bintan-owner-draft-v1';
  const LANGS = { en: { label: 'English' }, id: { label: 'Bahasa Indonesia' }, zh: { label: '中文' } };
  const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const baseSites = clone(window.SITES || []);
  const baseLanguages = clone(window.BINTAN_LANG || {});
  let state = loadState();
  let currentSlug = state.sites[0] ? state.sites[0].slug : '';
  let currentLanguage = 'en';
  let searchTerm = '';

  const $ = selector => document.querySelector(selector);
  const site = () => state.sites.find(item => item.slug === currentSlug);
  const translation = lang => {
    state.languages[lang] ||= { sites: {} };
    state.languages[lang].sites ||= {};
    state.languages[lang].sites[currentSlug] ||= {};
    return state.languages[lang].sites[currentSlug];
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.sites)) return saved;
    } catch (error) { /* fall back to published data */ }
    return { sites: baseSites, languages: baseLanguages, savedAt: null };
  }

  function saveState() {
    state.savedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* keep in memory */ }
    const date = new Date(state.savedAt);
    $('#save-status').textContent = `Saved locally at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    $('#stat-saved').textContent = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderStats() {
    const approved = state.sites.filter(item => item.approved).length;
    $('#stat-total').textContent = state.sites.length;
    $('#stat-approved').textContent = approved;
    $('#stat-review').textContent = state.sites.length - approved;
    $('#stat-saved').textContent = state.savedAt ? new Date(state.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Not yet';
  }

  function renderSiteList() {
    const list = state.sites.filter(item => `${item.name} ${item.navName} ${item.slug}`.toLowerCase().includes(searchTerm.toLowerCase()));
    $('#site-count').textContent = list.length;
    $('#site-list').innerHTML = list.length ? list.map(item => `<button type="button" class="site-item ${item.slug === currentSlug ? 'is-selected' : ''}" data-site="${esc(item.slug)}"><span class="site-item-name">${esc(item.name)}</span><span class="site-item-meta"><span>${esc(item.slug)}</span><span class="site-item-state ${item.approved ? '' : 'review'}">${item.approved ? 'Approved' : 'Needs review'}</span></span></button>`).join('') : '<p class="muted">No sites match your search.</p>';
  }

  function textValue(value) { return Array.isArray(value) ? value.join('\n\n') : (value || ''); }
  function field(label, id, value, options = {}) {
    const input = options.type === 'textarea'
      ? `<textarea id="${id}" name="${id}" rows="${options.rows || 5}" placeholder="${esc(options.placeholder || '')}">${esc(textValue(value))}</textarea>`
      : `<input id="${id}" name="${id}" type="${options.type || 'text'}" value="${esc(value)}" placeholder="${esc(options.placeholder || '')}"${options.step ? ` step="${options.step}"` : ''}>`;
    return `<div class="field ${options.full ? 'full' : ''}"><label for="${id}">${esc(label)}</label>${input}${options.hint ? `<small>${esc(options.hint)}</small>` : ''}</div>`;
  }

  function renderContacts(items) {
    const rows = (items || []).map((contact, index) => `<div class="repeat-row" data-row="contact"><select name="contact-type"><option value="phone" ${contact.type === 'phone' ? 'selected' : ''}>Phone</option><option value="whatsapp" ${contact.type === 'whatsapp' ? 'selected' : ''}>WhatsApp</option><option value="email" ${contact.type === 'email' ? 'selected' : ''}>Email</option><option value="instagram" ${contact.type === 'instagram' ? 'selected' : ''}>Instagram</option><option value="facebook" ${contact.type === 'facebook' ? 'selected' : ''}>Facebook</option><option value="other" ${contact.type === 'other' ? 'selected' : ''}>Other</option></select><input name="contact-value" value="${esc(contact.value)}" placeholder="Display value"><input name="contact-href" value="${esc(contact.href)}" placeholder="Link, phone or email"><button class="remove-row" type="button" data-remove-row aria-label="Remove contact ${index + 1}">×</button></div>`).join('');
    return `<div class="repeat-list" id="contacts-list">${rows}</div>`;
  }

  function renderPhotos(items) {
    const rows = (items || []).map((photo, index) => `<div class="photo-row" data-row="photo"><input name="photo-src" value="${esc(photo.src)}" placeholder="Image path"><input name="photo-alt" value="${esc(photo.alt)}" placeholder="Describe the image for visitors"><button class="remove-row" type="button" data-remove-row aria-label="Remove photo ${index + 1}">×</button></div>`).join('');
    return `<div class="repeat-list" id="photos-list">${rows}</div>`;
  }

  function renderEnglishEditor(item) {
    return `<section class="form-section"><div class="form-section-heading"><h3>Basic information</h3><span class="muted">Published English content</span></div><div class="form-grid">${field('Site name', 'name', item.name)}${field('Navigation label', 'navName', item.navName || item.name)}${field('Summary', 'summary', item.summary, { type: 'textarea', rows: 3, full: true })}${field('Description', 'description', item.description, { type: 'textarea', rows: 8, full: true, hint: 'Use a blank line between paragraphs.' })}${field('Address', 'address', item.address || '', { full: true })}</div></section><section class="form-section"><div class="form-section-heading"><h3>Location and links</h3><span class="muted">Map and visitor contact details</span></div><div class="form-grid">${field('Latitude', 'lat', item.lat ?? '', { type: 'number', step: 'any' })}${field('Longitude', 'lng', item.lng ?? '', { type: 'number', step: 'any' })}${field('Map X', 'mapX', item.mapX ?? '', { type: 'number' })}${field('Map Y', 'mapY', item.mapY ?? '', { type: 'number' })}${field('Directions URL', 'directionsUrl', item.directionsUrl || '', { full: true, hint: 'Use a full https:// Google Maps link.' })}${field('Website', 'website', item.website || '', { full: true, hint: 'Leave blank if the site has no website.' })}<label class="check-field full"><input id="approved" name="approved" type="checkbox" ${item.approved ? 'checked' : ''}> Content approved for public display</label></div></section><section class="form-section"><div class="form-section-heading"><h3>Contacts</h3><span class="muted">Visitor enquiries and bookings</span></div><p class="form-hint">Add the contact details visitors should use for questions and bookings.</p>${renderContacts(item.contacts)}<button type="button" class="add-row" data-add="contact">+ Add contact</button></section><section class="form-section"><div class="form-section-heading"><h3>Photos</h3><span class="muted">Gallery images and accessibility text</span></div><p class="form-hint">Use paths to images already inside the website’s assets folder.</p>${renderPhotos(item.photos)}<button type="button" class="add-row" data-add="photo">+ Add photo</button></section>`;
  }

  function renderTranslationEditor(item, lang) {
    const tr = translation(lang);
    return `<section class="form-section"><div class="form-section-heading"><h3>${esc(LANGS[lang].label)} content</h3><span class="muted">Saved as a translation of the English page</span></div><div class="form-grid">${field('Site name', 'name', tr.name || item.name)}${field('Navigation label', 'navName', tr.navName || item.navName || item.name)}${field('Summary', 'summary', tr.summary || item.summary, { type: 'textarea', rows: 3, full: true })}${field('Description', 'description', tr.description || item.description, { type: 'textarea', rows: 8, full: true, hint: 'Use a blank line between paragraphs.' })}</div></section>`;
  }

  function renderEditor() {
    const item = site();
    if (!item) { $('#editor-form').hidden = true; $('#editor-empty').hidden = false; return; }
    $('#editor-empty').hidden = true;
    $('#editor-form').hidden = false;
    $('#editor-title').textContent = item.name;
    $('#editor-slug').textContent = `/${currentLanguage === 'en' ? 'sites' : `${currentLanguage}/sites`}/${item.slug}.html`;
    document.querySelectorAll('.language-tab').forEach(tab => { const active = tab.dataset.language === currentLanguage; tab.classList.toggle('is-active', active); tab.setAttribute('aria-selected', String(active)); });
    $('#editor-fields').innerHTML = currentLanguage === 'en' ? renderEnglishEditor(item) : renderTranslationEditor(item, currentLanguage);
  }

  function splitParagraphs(value) { return value.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean); }
  function readRows(selector, names) { return [...document.querySelectorAll(selector)].map(row => Object.fromEntries(names.map(name => [name, row.querySelector(`[name="${name}"]`).value.trim()]))).filter(row => Object.values(row).some(Boolean)); }

  function saveEditor(event) {
    event.preventDefault();
    const item = site();
    const form = $('#editor-form');
    if (currentLanguage === 'en') {
      item.name = $('#name').value.trim(); item.navName = $('#navName').value.trim() || item.name; item.summary = $('#summary').value.trim(); item.description = splitParagraphs($('#description').value); item.address = $('#address').value.trim();
      ['lat', 'lng', 'mapX', 'mapY'].forEach(key => { const value = form.elements[key].value.trim(); item[key] = value === '' ? undefined : Number(value); });
      item.directionsUrl = $('#directionsUrl').value.trim(); item.website = $('#website').value.trim(); item.approved = $('#approved').checked; item.contacts = readRows('[data-row="contact"]', ['type', 'value', 'href']); item.photos = readRows('[data-row="photo"]', ['src', 'alt']);
    } else {
      const tr = translation(currentLanguage); tr.name = $('#name').value.trim(); tr.navName = $('#navName').value.trim(); tr.summary = $('#summary').value.trim(); tr.description = splitParagraphs($('#description').value);
    }
    saveState(); renderStats(); renderSiteList(); renderEditor();
  }

  function addRow(kind) {
    const list = kind === 'contact' ? $('#contacts-list') : $('#photos-list'); if (!list) return;
    const html = kind === 'contact' ? '<div class="repeat-row" data-row="contact"><select name="contact-type"><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="other">Other</option></select><input name="contact-value" placeholder="Display value"><input name="contact-href" placeholder="Link, phone or email"><button class="remove-row" type="button" data-remove-row aria-label="Remove contact">×</button></div>' : '<div class="photo-row" data-row="photo"><input name="photo-src" placeholder="Image path"><input name="photo-alt" placeholder="Describe the image for visitors"><button class="remove-row" type="button" data-remove-row aria-label="Remove photo">×</button></div>';
    list.insertAdjacentHTML('beforeend', html);
  }

  function exportData() {
    const payload = { exportedAt: new Date().toISOString(), source: 'Discover Bintan owner dashboard', sites: state.sites, languages: state.languages };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `discover-bintan-update-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url); $('#save-status').textContent = 'Update package downloaded';
  }

  document.addEventListener('click', event => {
    const siteButton = event.target.closest('[data-site]'); if (siteButton) { currentSlug = siteButton.dataset.site; currentLanguage = 'en'; renderSiteList(); renderEditor(); return; }
    const languageTab = event.target.closest('[data-language]'); if (languageTab) { currentLanguage = languageTab.dataset.language; renderEditor(); return; }
    const addButton = event.target.closest('[data-add]'); if (addButton) { addRow(addButton.dataset.add); return; }
    const removeButton = event.target.closest('[data-remove-row]'); if (removeButton) { removeButton.closest('[data-row]').remove(); return; }
    if (event.target.id === 'preview-site') window.open(`../sites/${currentSlug}.html`, '_blank', 'noopener');
    if (event.target.id === 'export-data') exportData();
    if (event.target.id === 'reset-drafts') { localStorage.removeItem(STORAGE_KEY); window.location.reload(); }
  });
  $('#site-search').addEventListener('input', event => { searchTerm = event.target.value; renderSiteList(); });
  $('#editor-form').addEventListener('submit', saveEditor);
  renderStats(); renderSiteList(); renderEditor();
})();
