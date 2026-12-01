'use strict';

UI.ready.then(async () => {
  const { $, $$, esc } = UI;
  const stays = await Store.stays();
  const { toISO, parseISO } = Store.util;
  const form = $('[data-stay-search]');
  const { area, guests, checkin, checkout } = form.elements;

  const TYPES = [
    { id: 'hotel', label: 'Hotels', img: 'assets/images/prop-1.webp', alt: 'Modern hotel room' },
    { id: 'resort', label: 'Resorts', img: 'assets/images/prop-2.webp', alt: 'Palm-lined resort pathway at dusk' },
    { id: 'villa', label: 'Villas', img: 'assets/images/prop-3.webp', alt: 'Two-storey villa with garden' }
  ];

  // Property type cards (original layout) act as filters
  $('[data-types]').innerHTML = TYPES.map(tp => {
    const n = stays.filter(s => s.type === tp.id).length;
    return `<li class="reveal"><article class="popular-card type-card">
      <figure class="card-img"><img src="${tp.img}" alt="${tp.alt}" loading="lazy" width="500" height="640"></figure>
      <div class="card-content">
        <h3 class="h3 card-title"><a href="#results" data-type-link="${tp.id}">${tp.label}</a></h3>
        <p class="muted">${n} propert${n === 1 ? 'y' : 'ies'}</p>
      </div></article></li>`;
  }).join('');

  [...new Set(stays.map(s => s.area))].sort().forEach(a => area.insertAdjacentHTML('beforeend', `<option value="${esc(a)}">${esc(a)}</option>`));

  // Dates: defaults and constraints
  const p = new URLSearchParams(location.search);
  const todayISO = toISO(new Date());
  checkin.min = todayISO;
  area.value = p.get('area') || '';
  guests.value = p.get('guests') || 2;
  checkin.value = p.get('checkin') || '';
  checkout.value = p.get('checkout') || '';
  let type = p.get('type') || '';
  const sortSel = $('[data-sort]');

  const syncCheckoutMin = () => {
    if (!checkin.value) return;
    const next = new Date(parseISO(checkin.value)); next.setDate(next.getDate() + 1);
    checkout.min = toISO(next);
    if (checkout.value && checkout.value <= checkin.value) checkout.value = toISO(next);
  };
  checkin.addEventListener('change', () => { syncCheckoutMin(); if (!checkout.value) { const n = parseISO(checkin.value); n.setDate(n.getDate() + 2); checkout.value = toISO(n); } });
  syncCheckoutMin();

  const hasDates = () => checkin.value && checkout.value && checkout.value > checkin.value && checkin.value >= todayISO;

  function render() {
    $('[data-type-chips]').innerHTML = [{ id: '', label: 'All' }, ...TYPES].map(tp =>
      `<button type="button" class="chip${tp.id === type ? ' active' : ''}" aria-pressed="${tp.id === type}" data-type="${tp.id}">${tp.label}</button>`).join('');

    const g = Math.max(1, +guests.value || 1);
    let list = stays.filter(s => (!type || s.type === type) && (!area.value || s.area === area.value));
    const dated = hasDates();
    const avail = new Map();
    if (dated) list.forEach(s => {
      const a = Store.stayAvailability(s, checkin.value, checkout.value, g);
      a.query = { checkin: checkin.value, checkout: checkout.value, guests: g };
      avail.set(s.id, a);
    });

    const sorters = {
      popular: (a, b) => b.reviewsCount - a.reviewsCount,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating
    };
    list.sort(sorters[sortSel.value]);
    if (dated) list.sort((a, b) => avail.get(b.id).ok - avail.get(a.id).ok);

    const okCount = dated ? list.filter(s => avail.get(s.id).ok).length : list.length;
    $('[data-count]').textContent = dated
      ? `${okCount} of ${list.length} stays available · ${UI.fmtDate(checkin.value, { day: 'numeric', month: 'short' })} – ${UI.fmtDate(checkout.value, { day: 'numeric', month: 'short' })} · ${g} guest${g === 1 ? '' : 's'}`
      : `${list.length} stays`;
    $('[data-results-text]').textContent = dated ? 'Prices are per room, per night. Your total is shown at checkout.' : 'Choose your dates above to see live availability and total prices.';
    $('[data-results]').innerHTML = list.length
      ? list.map(s => UI.stayCard(s, avail.get(s.id))).join('')
      : `<li>${UI.emptyState('No stays match', 'Try another location or property type.')}</li>`;
    UI.observeReveal();

    const q = new URLSearchParams();
    if (area.value) q.set('area', area.value);
    if (type) q.set('type', type);
    if (dated) { q.set('checkin', checkin.value); q.set('checkout', checkout.value); q.set('guests', g); }
    history.replaceState(null, '', (q.toString() ? '?' + q : location.pathname) + location.hash);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    checkout.dataset.validate = (checkin.value && checkout.value > checkin.value) ? 'ok' : 'bad';
    if (!UI.validateForm(form)) return;
    render();
    $('#results').scrollIntoView({ behavior: 'smooth' });
  });
  area.addEventListener('change', render);
  sortSel.addEventListener('change', render);
  $('[data-type-chips]').addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (b) { type = b.dataset.type; render(); } });
  $('[data-types]').addEventListener('click', e => { const a = e.target.closest('[data-type-link]'); if (a) { type = a.dataset.typeLink; render(); } });

  render();
});
