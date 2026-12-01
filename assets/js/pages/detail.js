'use strict';

UI.ready.then(async () => {
  const { $, $$, esc, money, t } = UI;
  const type = UI.param('type') === 'stay' ? 'stay' : 'package';
  const id = UI.param('id');
  const item = id ? await Store.item(type, id) : null;
  const wrap = $('[data-detail]');

  if (!item) {
    $('[data-title]').textContent = 'Trip not found';
    wrap.innerHTML = UI.emptyState('We couldn’t find that trip', 'It may have been removed or the link is incomplete.',
      '<div class="btn-group"><a href="packages.html" class="btn btn-primary">Browse packages</a><a href="stays.html" class="btn btn-outline">Browse stays</a></div>');
    return;
  }

  const isPkg = type === 'package';
  const name = isPkg ? item.title : item.name;
  if (!isPkg) document.body.classList.add('theme-stays');
  document.title = `${name} | ${SITE_CONFIG.siteName}`;
  $('meta[name="description"]').content = item.summary;
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = item.summary;
  $('meta[property="og:image"]').content = item.image;

  /* ---------- hero ---------- */
  $('[data-hero]').style.backgroundImage = `url('${item.image}')`;
  $('[data-crumbs]').innerHTML = `<li><a href="index.html">Home</a></li>
    <li><a href="${isPkg ? 'packages.html' : 'stays.html'}">${isPkg ? 'Packages' : 'Stays'}</a></li><li aria-current="page">${esc(name)}</li>`;
  $('[data-title]').textContent = name;
  $('[data-subtitle]').textContent = isPkg
    ? `${item.days} days / ${item.nights} nights · ${item.country}`
    : `${item.area}, Bali · ${item.stars}-star ${item.type}`;

  const reviews = await Store.reviews(item.id);
  const gallery = (item.gallery && item.gallery.length ? item.gallery : [item.image]).map((src, i) => ({ src, alt: i === 0 ? (item.imageAlt || name) : `${name} — photo ${i + 1}` }));
  const shown = gallery.slice(0, 3);

  /* ---------- main column ---------- */
  const list = (arr, icon, cls = '') => `<ul class="highlight-list ${cls}">${arr.map(x => `<li><ion-icon name="${icon}" aria-hidden="true"></ion-icon>${esc(x)}</li>`).join('')}</ul>`;
  const [lat, lng] = item.coords || [0, 0];
  const bbox = [lng - 0.08, lat - 0.05, lng + 0.08, lat + 0.05].join(',');

  wrap.innerHTML = `<div class="detail-layout">
    <div>
      <div class="detail-gallery">
        ${shown.map((g, i) => `<button type="button" data-gi="${i}" aria-label="Open photo ${i + 1} of ${gallery.length}">
            <img src="${esc(g.src)}" alt="${esc(g.alt)}" ${i ? 'loading="lazy"' : ''} width="800" height="500">
            ${i === shown.length - 1 && gallery.length > shown.length ? `<span class="more">+${gallery.length - shown.length} more</span>` : ''}</button>`).join('')}
      </div>

      <div class="detail-head">
        <div class="rating-line">${UI.stars(item.rating)} <strong style="color:var(--heading)">${item.rating.toFixed(1)}</strong>
          <a href="#reviews" class="link">${item.reviewsCount + reviews.filter(r => r.userId).length} ${t('label.reviews')}</a></div>
        <div class="chip-list">
          ${isPkg
            ? `<span class="chip"><ion-icon name="time-outline"></ion-icon>${item.days}D / ${item.nights}N</span>
               <span class="chip"><ion-icon name="people-outline"></ion-icon>Max ${item.groupSize} people</span>
               <span class="chip"><ion-icon name="location-outline"></ion-icon>${esc(item.country)}</span>`
            : `<span class="chip"><ion-icon name="bed-outline"></ion-icon>${esc(item.roomName)}</span>
               <span class="chip"><ion-icon name="people-outline"></ion-icon>Sleeps ${item.maxGuests}</span>
               <span class="chip"><ion-icon name="location-outline"></ion-icon>${esc(item.area)}</span>`}
        </div>
        <div class="btn-group" style="margin-left:auto">
          <button type="button" class="btn btn-outline btn-sm" data-wish="${type}:${item.id}" aria-pressed="${Store.isWished(type + ':' + item.id)}">
            <ion-icon name="${Store.isWished(type + ':' + item.id) ? 'heart' : 'heart-outline'}" aria-hidden="true"></ion-icon>Save</button>
          <button type="button" class="btn btn-outline btn-sm" data-share><ion-icon name="share-social-outline" aria-hidden="true"></ion-icon>Share</button>
        </div>
      </div>

      <div class="detail-block">
        <h2 class="h3">Overview</h2>
        <p>${esc(item.description)}</p>
      </div>

      <div class="detail-block">
        <h2 class="h3">${isPkg ? 'Highlights' : 'Amenities'}</h2>
        ${list(isPkg ? item.highlights : item.amenities, 'checkmark-circle')}
      </div>

      ${isPkg ? `
      <div class="detail-block">
        <h2 class="h3">Itinerary</h2>
        <div class="accordion">
          ${item.itinerary.map((d, i) => `<details${i === 0 ? ' open' : ''}><summary><span class="day-num">Day ${i + 1}</span>${esc(d.title)}</summary><div class="acc-body"><p>${esc(d.text)}</p></div></details>`).join('')}
        </div>
      </div>
      <div class="detail-block two-col">
        <div><h2 class="h3" style="margin-bottom:16px">What's included</h2>${list(item.includes, 'checkmark-circle')}</div>
        <div><h2 class="h3" style="margin-bottom:16px">Not included</h2>${list(item.excludes, 'close-circle', 'excl')}</div>
      </div>` : `
      <div class="detail-block">
        <h2 class="h3">Good to know</h2>
        ${list(['Check-in from 2:00 pm, check-out by 11:00 am', 'Free cancellation up to 7 days before arrival', `Room sleeps up to ${item.maxGuests}; larger groups are given extra rooms automatically`, 'Pay a deposit now or pay in full at the property'], 'information-circle')}
      </div>`}

      <div class="detail-block">
        <h2 class="h3">Location</h2>
        <iframe class="map-frame" title="Map of ${esc(name)}" loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}"></iframe>
        <p class="muted" style="margin-top:8px"><a class="link" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}">Open larger map</a></p>
      </div>

      <div class="detail-block" id="reviews">
        <h2 class="h3">Reviews</h2>
        <div class="review-summary">
          <span class="review-score">${item.rating.toFixed(1)}</span>
          <div>${UI.stars(item.rating)}<p class="muted">Based on ${item.reviewsCount} verified ${t('label.reviews')}</p></div>
        </div>
        <ul class="review-list" data-reviews></ul>
        <div data-review-form></div>
      </div>
    </div>

    <aside class="booking-widget" id="book" aria-labelledby="bw-title">
      <div class="bw-head">
        <p class="muted" style="color:inherit;opacity:.85" id="bw-title">${isPkg ? t('label.from') : 'Rooms from'}</p>
        <p class="bw-price">${money(item.price)} <span>${isPkg ? t('label.perPerson') : t('label.perNight')}</span></p>
      </div>
      <form class="bw-body" data-book novalidate></form>
    </aside>
  </div>`;

  /* ---------- gallery / share ---------- */
  $$('[data-gi]').forEach(b => b.addEventListener('click', () => UI.lightbox(gallery, +b.dataset.gi)));
  $('[data-share]').addEventListener('click', async () => {
    const data = { title: name, text: item.summary, url: location.href };
    if (navigator.share) { try { await navigator.share(data); } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(location.href); UI.toast('Link copied to clipboard', { icon: 'link' }); }
  });

  /* ---------- reviews ---------- */
  function renderReviews(rs) {
    $('[data-reviews]').innerHTML = rs.length ? rs.map(r => `<li class="review">
        <div class="review-head"><div class="person"><span class="avatar" aria-hidden="true">${esc(r.name[0])}</span>
          <div><p class="person-name">${esc(r.name)}</p><p class="muted">${UI.fmtDate(r.date, { month: 'long', year: 'numeric' })}</p></div></div>
          ${UI.stars(r.rating)}</div>
        <p>${esc(r.text)}</p></li>`).join('')
      : '<li class="muted">No written reviews yet — be the first.</li>';
  }
  renderReviews(reviews);

  const user = await Store.currentUser();
  const rf = $('[data-review-form]');
  if (!user) {
    rf.innerHTML = `<p class="alert"><ion-icon name="create-outline"></ion-icon><span>Travelled with us? <a class="link" href="account.html?next=${encodeURIComponent(location.pathname + location.search + '#reviews')}">Sign in</a> to write a review.</span></p>`;
  } else {
    rf.innerHTML = `<form class="panel form-grid" data-review novalidate>
      <h3 class="h4">Write a review</h3>
      <fieldset class="field"><legend class="label">Your rating</legend>
        <div class="star-input">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rating" id="rs${n}" value="${n}" required><label for="rs${n}" title="${n} star${n > 1 ? 's' : ''}"><ion-icon name="star"></ion-icon><span class="sr-only">${n} stars</span></label>`).join('')}</div>
        <p class="field-error">Please choose a rating.</p>
      </fieldset>
      <div class="field"><label for="rv-text">Your review</label>
        <textarea id="rv-text" name="text" class="input-field" required minlength="20" maxlength="1000" data-error="Please write at least 20 characters."></textarea></div>
      <button type="submit" class="btn btn-primary" style="justify-self:start">Post review</button>
    </form>`;
    const form = $('[data-review]');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const ratingSet = form.querySelector('[name=rating]:checked');
      form.querySelector('fieldset.field').classList.toggle('invalid', !ratingSet);
      if (!UI.validateForm(form) || !ratingSet) return;
      await Store.addReview(item.id, { rating: ratingSet.value, text: form.elements.text.value });
      renderReviews(await Store.reviews(item.id));
      form.reset(); UI.toast('Thanks — your review is live.');
    });
  }

  /* ---------- booking widget ---------- */
  const bw = $('[data-book]');
  const qp = new URLSearchParams(location.search);
  const stepper = (val, max) => `<div class="stepper">
      <button type="button" data-step="-1" aria-label="Fewer guests"><ion-icon name="remove"></ion-icon></button>
      <input type="number" id="bw-guests" name="guests" min="1" max="${max}" value="${val}" aria-label="Number of travellers">
      <button type="button" data-step="1" aria-label="More guests"><ion-icon name="add"></ion-icon></button></div>`;

  if (isPkg) {
    const deps = Store.departures(item);
    const wanted = qp.get('date');
    const firstOpen = deps.find(d => d.seatsLeft > 0);
    bw.innerHTML = `
      <div class="field"><label for="bw-date">Departure date</label>
        <select id="bw-date" name="date" class="input-field">
          ${deps.map(d => `<option value="${d.date}" ${d.seatsLeft ? '' : 'disabled'} ${(wanted ? d.date === wanted : d === firstOpen) ? 'selected' : ''}>
            ${UI.fmtDate(d.date)} — ${d.seatsLeft ? d.seatsLeft + ' seats left' : 'Full'}</option>`).join('')}
        </select></div>
      <div class="field"><span class="label" id="bw-g-label">Travellers</span>${stepper(Math.min(+qp.get('guests') || 2, item.groupSize), item.groupSize)}</div>
      <div data-avail></div>
      <div class="price-lines" data-lines aria-live="polite"></div>
      <button type="submit" class="btn btn-primary btn-block">${t('cta.book')}</button>
      <p class="muted" style="text-align:center"><ion-icon name="shield-checkmark-outline" class="inline-icon"></ion-icon> Free cancellation up to 30 days before departure</p>
      <a class="link" style="text-align:center;font-size:var(--fs-6)" href="contact.html?subject=${encodeURIComponent('Question about ' + name)}">Have a question? Ask us</a>`;
  } else {
    const ci = qp.get('checkin') || '', co = qp.get('checkout') || '';
    bw.innerHTML = `
      <div class="form-grid cols-2">
        <div class="field"><label for="bw-in">Check-in</label><input type="date" id="bw-in" name="checkin" class="input-field" value="${ci}" required></div>
        <div class="field"><label for="bw-out">Check-out</label><input type="date" id="bw-out" name="checkout" class="input-field" value="${co}" required></div>
      </div>
      <div class="field"><span class="label">Guests</span>${stepper(Math.min(+qp.get('guests') || 2, 12), 12)}</div>
      <div data-avail></div>
      <div class="price-lines" data-lines aria-live="polite"></div>
      <button type="submit" class="btn btn-primary btn-block">${t('cta.book')}</button>
      <p class="muted" style="text-align:center">Free cancellation up to 7 days before arrival</p>
      <a class="link" style="text-align:center;font-size:var(--fs-6)" href="contact.html?subject=${encodeURIComponent('Question about ' + name)}">Have a question? Ask us</a>`;
    const { toISO, parseISO } = Store.util;
    const inp = bw.elements.checkin, out = bw.elements.checkout;
    inp.min = toISO(new Date());
    inp.addEventListener('change', () => {
      const n = parseISO(inp.value); n.setDate(n.getDate() + 1); out.min = toISO(n);
      if (!out.value || out.value <= inp.value) { n.setDate(n.getDate() + 1); out.value = toISO(n); }
    });
  }

  const guestsInput = bw.elements.guests;
  bw.addEventListener('click', e => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    guestsInput.value = Math.min(+guestsInput.max, Math.max(1, (+guestsInput.value || 1) + +b.dataset.step));
    update();
  });
  bw.addEventListener('input', update);
  bw.addEventListener('change', update);

  let canBook = false;
  function update() {
    const g = Math.min(+guestsInput.max, Math.max(1, +guestsInput.value || 1));
    const availEl = $('[data-avail]', bw), lines = $('[data-lines]', bw);
    let alert = '';
    canBook = true;
    if (isPkg) {
      const dep = Store.departures(item).find(d => d.date === bw.elements.date.value);
      if (!dep || dep.seatsLeft < g) { canBook = false; alert = `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${dep && dep.seatsLeft ? `Only ${dep.seatsLeft} seats left on this date.` : 'This departure is full.'}</p>`; }
      else if (dep.seatsLeft <= 4) alert = `<p class="alert alert-warning"><ion-icon name="flame"></ion-icon>Selling fast — only ${dep.seatsLeft} seats left.</p>`;
    } else {
      const ci = bw.elements.checkin.value, co = bw.elements.checkout.value;
      if (!ci || !co) { canBook = false; alert = '<p class="alert"><ion-icon name="calendar-outline"></ion-icon>Choose your dates to see availability.</p>'; }
      else {
        const a = Store.stayAvailability(item, ci, co, g);
        canBook = a.ok;
        alert = a.ok
          ? `<p class="alert alert-success"><ion-icon name="checkmark-circle"></ion-icon>Available · ${a.roomsNeeded} room${a.roomsNeeded > 1 ? 's' : ''} for ${g} guest${g > 1 ? 's' : ''}${a.roomsLeft <= 2 ? ` · only ${a.roomsLeft} left` : ''}</p>`
          : `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${esc(a.reason)}</p>`;
      }
    }
    availEl.innerHTML = alert;
    if (canBook) {
      const q = Store.quote(type, item, { guests: g, checkin: bw.elements.checkin?.value, checkout: bw.elements.checkout?.value });
      lines.innerHTML = q.lines.map(l => `<div><span>${esc(l.label)}</span><span>${money(l.amount, 2)}</span></div>`).join('') +
        `<div class="total"><span>Total</span><span>${money(q.total, 2)}</span></div>`;
    } else lines.innerHTML = '';
    $('button[type=submit]', bw).disabled = !canBook;
  }
  update();

  bw.addEventListener('submit', e => {
    e.preventDefault();
    if (!canBook) return;
    const q = new URLSearchParams({ type, id: item.id, guests: guestsInput.value });
    if (isPkg) q.set('date', bw.elements.date.value);
    else { q.set('checkin', bw.elements.checkin.value); q.set('checkout', bw.elements.checkout.value); }
    location.href = 'checkout.html?' + q;
  });

  /* ---------- structured data ---------- */
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify(isPkg
    ? { '@context': 'https://schema.org', '@type': 'TouristTrip', name, description: item.summary, image: item.image,
        offers: { '@type': 'Offer', price: item.price, priceCurrency: 'USD' },
        aggregateRating: { '@type': 'AggregateRating', ratingValue: item.rating, reviewCount: item.reviewsCount } }
    : { '@context': 'https://schema.org', '@type': 'LodgingBusiness', name, description: item.summary, image: item.image, starRating: { '@type': 'Rating', ratingValue: item.stars },
        address: { '@type': 'PostalAddress', addressLocality: item.area, addressRegion: 'Bali', addressCountry: 'ID' },
        aggregateRating: { '@type': 'AggregateRating', ratingValue: item.rating, reviewCount: item.reviewsCount } });
  document.head.append(ld);

  /* ---------- similar ---------- */
  const pool = isPkg ? await Store.packages() : await Store.stays();
  const similar = pool.filter(x => x.id !== item.id)
    .map(x => ({ x, score: isPkg ? (x.region === item.region) * 2 + (x.tags || []).filter(tg => item.tags.includes(tg)).length : (x.type === item.type) * 2 + (x.area === item.area) }))
    .sort((a, b) => b.score - a.score).slice(0, 2).map(s => s.x);
  if (similar.length) {
    $('[data-similar]').innerHTML = similar.map(x => isPkg ? UI.packageCard(x) : UI.stayCard(x)).join('');
    $('[data-similar-wrap]').hidden = false;
  }

  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  UI.observeReveal();
});
