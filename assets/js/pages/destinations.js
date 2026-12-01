'use strict';

UI.ready.then(async () => {
  const { $, esc } = UI;
  const [dests, packages] = await Promise.all([Store.destinations(), Store.packages()]);
  const countFor = id => packages.filter(p => p.destinationId === id).length;
  const regions = ['All', ...new Set(dests.map(d => d.region))];
  let current = UI.param('region') || 'All';

  const chips = $('[data-regions]');
  const render = () => {
    chips.innerHTML = regions.map(r => `<button type="button" class="chip${r === current ? ' active' : ''}" aria-pressed="${r === current}" data-region="${esc(r)}">${esc(r)}</button>`).join('');
    const list = dests.filter(d => current === 'All' || d.region === current)
      .sort((a, b) => countFor(b.id) - countFor(a.id) || b.rating - a.rating);
    $('[data-list]').innerHTML = list.map(d => UI.destinationCard(d, countFor(d.id))).join('');
    UI.observeReveal();
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-region]'); if (!b) return;
    current = b.dataset.region;
    history.replaceState(null, '', current === 'All' ? 'destinations.html' : `?region=${encodeURIComponent(current)}`);
    render();
  });
  render();
});
