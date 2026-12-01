'use strict';

UI.ready.then(async () => {
  const { $, esc } = UI;
  const q = (UI.param('q') || '').trim();
  $('#sq').value = q;
  if (!q) { $('[data-count]').textContent = 'Type something to search.'; return; }
  document.title = `“${q}” — Search | ${SITE_CONFIG.siteName}`;
  const hits = await UI.search(q);
  $('[data-count]').textContent = `${hits.length} result${hits.length === 1 ? '' : 's'} for “${q}”`;
  $('[data-results]').innerHTML = hits.length
    ? `<div class="panel" style="padding:10px">${hits.map(h => `<a class="search-result" href="${h.href}"><img src="${esc(h.img)}" alt="" loading="lazy"><div><strong>${esc(h.title)}</strong><span>${esc(h.sub)}</span></div></a>`).join('')}</div>`
    : UI.emptyState('No results', 'Try a destination, country or travel style — like “beach” or “Japan”.', '<a href="packages.html" class="btn btn-primary">Browse all packages</a>');
});
