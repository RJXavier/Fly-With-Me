'use strict';

UI.ready.then(async () => {
  const { $, $$, esc } = UI;
  const [packages, dests] = await Promise.all([Store.packages(), Store.destinations()]);

  // Popular locations: three highest-rated destinations that have packages
  const countFor = id => packages.filter(p => p.destinationId === id).length;
  const top = dests.filter(d => countFor(d.id)).sort((a, b) => b.rating - a.rating || countFor(b.id) - countFor(a.id));
  $('[data-destinations]').innerHTML = [top.find(d => d.id === 'san-miguel'), top.find(d => d.id === 'dubai'), top.find(d => d.id === 'kyoto')]
    .filter(Boolean).concat(top).filter((d, i, a) => a.indexOf(d) === i).slice(0, 3)
    .map(d => UI.destinationCard(d, countFor(d.id))).join('');

  // Featured packages
  const featured = packages.filter(p => p.featured);
  $('[data-packages]').innerHTML = (featured.length ? featured : packages).slice(0, 3).map(UI.packageCard).join('');

  // Search datalist
  $('#dest-list').innerHTML = [...new Set([...dests.map(d => d.name), ...dests.map(d => d.country)])].map(v => `<option value="${esc(v)}">`).join('');
  const month = $('#month'); month.min = Store.util.toISO(new Date()).slice(0, 7);

  // Gallery lightbox
  const imgs = $$('[data-gallery] img').map(i => ({ src: i.src, alt: i.alt }));
  $$('[data-gallery] button').forEach((b, i) => b.addEventListener('click', () => UI.lightbox(imgs, i)));

  // Testimonials carousel
  const track = $('[data-testimonials]');
  track.innerHTML = Store.testimonials().map(tm => `<li class="testimonial">
      <ion-icon name="chatbox-ellipses-outline" class="quote-icon" aria-hidden="true"></ion-icon>
      <blockquote>“${esc(tm.text)}”</blockquote>
      <div class="person"><span class="avatar" aria-hidden="true">${esc(tm.name[0])}</span>
        <div><p class="person-name">${esc(tm.name)}</p><p class="muted">${esc(tm.trip)}</p></div></div>
    </li>`).join('');
  $$('[data-carousel] [data-dir]').forEach(b => b.addEventListener('click', () => {
    const card = track.firstElementChild; if (!card) return;
    const step = card.getBoundingClientRect().width + 20;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
    if (+b.dataset.dir > 0 && atEnd) track.scrollTo({ left: 0 });
    else track.scrollBy({ left: step * b.dataset.dir });
  }));

  // Count-up stats
  const counters = $$('[data-count]');
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, end = +el.dataset.count, suffix = el.textContent.replace(/[\d,]/g, '');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / 1200);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  counters.forEach(c => io.observe(c));

  UI.observeReveal();
});
