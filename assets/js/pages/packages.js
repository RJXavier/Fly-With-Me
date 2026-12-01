'use strict';

UI.ready.then(async () => {
  const { $, $$, esc, money } = UI;
  const [packages, dests] = await Promise.all([Store.packages(), Store.destinations()]);
  const form = $('[data-filters]');
  const sortSel = $('[data-sort]');

  /* ---------- build filter controls from data ---------- */
  const destSel = form.elements.destination;
  dests.filter(d => packages.some(p => p.destinationId === d.id))
    .forEach(d => destSel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${esc(d.name)}, ${esc(d.country)}</option>`));

  [...new Set(packages.map(p => p.region))].sort().forEach(r =>
    $('[data-region-group]').insertAdjacentHTML('beforeend', `<label class="check"><input type="checkbox" name="region" value="${esc(r)}"> ${esc(r)}</label>`));

  const tags = [...new Set(packages.flatMap(p => p.tags || []))].sort();
  $('[data-tags]').innerHTML = tags.map(tg => `<button type="button" class="chip" data-tag="${tg}" aria-pressed="false">${tg[0].toUpperCase() + tg.slice(1)}</button>`).join('');

  const prices = packages.map(p => p.price);
  const range = form.elements.maxPrice;
  range.min = Math.floor(Math.min(...prices) / 50) * 50;
  range.max = Math.ceil(Math.max(...prices) / 50) * 50;
  $('[data-price-min]').textContent = money(+range.min);
  form.elements.month.min = Store.util.toISO(new Date()).slice(0, 7);

  /* ---------- state <-> URL ---------- */
  const params = new URLSearchParams(location.search);
  const activeTags = new Set((params.get('tags') || '').split(',').filter(Boolean));
  form.elements.q.value = params.get('q') || '';
  destSel.value = params.get('destination') || '';
  range.value = params.get('maxPrice') || range.max;
  form.elements.month.value = params.get('month') || '';
  form.elements.guests.value = params.get('guests') || '';
  form.elements.rating.value = params.get('rating') || '';
  (params.get('region') || '').split(',').forEach(r => { const c = form.querySelector(`[name=region][value="${r}"]`); if (c) c.checked = true; });
  (params.get('duration') || '').split(',').forEach(d => { const c = form.querySelector(`[name=duration][value="${d}"]`); if (c) c.checked = true; });
  sortSel.value = params.get('sort') || 'popular';

  const state = () => ({
    q: form.elements.q.value.trim(),
    destination: destSel.value,
    regions: $$('[name=region]:checked', form).map(c => c.value),
    maxPrice: +range.value,
    durations: $$('[name=duration]:checked', form).map(c => c.value),
    rating: +form.elements.rating.value || 0,
    month: form.elements.month.value,
    guests: +form.elements.guests.value || 0,
    tags: [...activeTags],
    sort: sortSel.value
  });

  function syncUrl(s) {
    const p = new URLSearchParams();
    if (s.q) p.set('q', s.q);
    if (s.destination) p.set('destination', s.destination);
    if (s.regions.length) p.set('region', s.regions.join(','));
    if (s.maxPrice < +range.max) p.set('maxPrice', s.maxPrice);
    if (s.durations.length) p.set('duration', s.durations.join(','));
    if (s.rating) p.set('rating', s.rating);
    if (s.month) p.set('month', s.month);
    if (s.guests) p.set('guests', s.guests);
    if (s.tags.length) p.set('tags', s.tags.join(','));
    if (s.sort !== 'popular') p.set('sort', s.sort);
    history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
  }

  /* ---------- filtering ---------- */
  const durBucket = d => d <= 3 ? 'short' : d <= 5 ? 'mid' : 'long';
  const destName = id => (dests.find(d => d.id === id) || {}).name || '';

  function apply() {
    const s = state();
    $('[data-price-out]').textContent = s.maxPrice >= +range.max ? 'Any price' : 'Up to ' + money(s.maxPrice);
    $$('[data-tag]').forEach(b => { const on = activeTags.has(b.dataset.tag); b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });

    const terms = s.q.toLowerCase().split(/\s+/).filter(Boolean);
    let list = packages.filter(p => {
      const hay = [p.title, p.country, p.region, p.summary, destName(p.destinationId), ...(p.tags || [])].join(' ').toLowerCase();
      if (terms.some(tm => !hay.includes(tm))) return false;
      if (s.destination && p.destinationId !== s.destination) return false;
      if (s.regions.length && !s.regions.includes(p.region)) return false;
      if (p.price > s.maxPrice) return false;
      if (s.durations.length && !s.durations.includes(durBucket(p.days))) return false;
      if (p.rating < s.rating) return false;
      if (s.tags.length && !s.tags.every(tg => (p.tags || []).includes(tg))) return false;
      if (s.month || s.guests) {
        const deps = Store.departures(p).filter(d => (!s.month || d.date.startsWith(s.month)) && d.seatsLeft >= Math.max(1, s.guests));
        if (!deps.length) return false;
      }
      return true;
    });

    const sorters = {
      popular: (a, b) => (b.featured - a.featured) || b.reviewsCount - a.reviewsCount,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      duration: (a, b) => a.days - b.days
    };
    list.sort(sorters[s.sort] || sorters.popular);

    $('[data-count]').textContent = `${list.length} package${list.length === 1 ? '' : 's'} found`;
    $('[data-results]').innerHTML = list.length
      ? list.map(UI.packageCard).join('')
      : `<li>${UI.emptyState('No packages match', 'Try widening your budget or clearing a filter.', '<button type="button" class="btn btn-primary" data-clear>Clear all filters</button>')}</li>`;
    UI.observeReveal();
    syncUrl(s);
  }

  let timer;
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
  form.addEventListener('submit', e => { e.preventDefault(); apply(); });
  sortSel.addEventListener('change', apply);
  $('[data-tags]').addEventListener('click', e => {
    const b = e.target.closest('[data-tag]'); if (!b) return;
    activeTags.has(b.dataset.tag) ? activeTags.delete(b.dataset.tag) : activeTags.add(b.dataset.tag);
    apply();
  });
  const clearAll = () => { form.reset(); range.value = range.max; activeTags.clear(); setTimeout(apply); };
  form.addEventListener('reset', () => { activeTags.clear(); setTimeout(() => { range.value = range.max; apply(); }); });
  document.addEventListener('click', e => { if (e.target.closest('[data-clear]')) clearAll(); });

  // mobile filter drawer
  const panel = $('#filters'), toggle = $('[data-filter-toggle]');
  if (innerWidth < 992) panel.hidden = true;
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  apply();
});
