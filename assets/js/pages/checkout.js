'use strict';

UI.ready.then(async () => {
  const { $, $$, esc, money, fmtDate } = UI;
  const CFG = SITE_CONFIG;
  const root = $('[data-checkout]');
  const p = new URLSearchParams(location.search);
  const type = p.get('type') === 'stay' ? 'stay' : 'package';
  const item = p.get('id') ? await Store.item(type, p.get('id')) : null;

  if (!item) {
    root.innerHTML = UI.emptyState('Nothing to check out', 'Pick a package or stay first, then come back here.',
      '<div class="btn-group"><a href="packages.html" class="btn btn-primary">Browse packages</a><a href="stays.html" class="btn btn-outline">Browse stays</a></div>');
    return;
  }
  if (type === 'stay') document.body.classList.add('theme-stays');

  const isPkg = type === 'package';
  const name = isPkg ? item.title : item.name;
  const user = await Store.currentUser();
  const trip = {
    guests: Math.max(1, +p.get('guests') || 2),
    date: p.get('date') || '',
    checkin: p.get('checkin') || '',
    checkout: p.get('checkout') || ''
  };
  let step = 1;

  root.innerHTML = `<div class="checkout-layout">
    <div>
      <ol class="steps" aria-label="Checkout progress">
        <li data-s="1">Your trip</li><li data-s="2">Details</li><li data-s="3">Payment</li><li data-s="4">Confirmed</li>
      </ol>
      <form data-form novalidate>

        <div class="panel" data-step="1">
          <h2 class="h3">Your trip</h2>
          <div class="form-grid cols-2" data-trip-fields></div>
          <div data-trip-alert style="margin-top:16px"></div>
          <div class="form-actions"><a href="${UI.detailUrl(type, item.id)}" class="btn btn-ghost"><ion-icon name="arrow-back"></ion-icon>Back to trip</a>
            <button type="button" class="btn btn-primary" data-next>Continue</button></div>
        </div>

        <div class="panel" data-step="2" hidden>
          <h2 class="h3">Lead traveller</h2>
          ${user ? '' : `<p class="alert" style="margin-bottom:18px"><ion-icon name="person-circle-outline"></ion-icon><span>Have an account? <a class="link" href="account.html?next=${encodeURIComponent(location.pathname + location.search)}">Sign in</a> to keep all your bookings in one place. Or continue as a guest.</span></p>`}
          <div class="form-grid cols-2">
            <div class="field"><label for="c-name">Full name</label><input id="c-name" name="name" class="input-field" required autocomplete="name" value="${esc(user?.name || '')}" data-error="Please enter the lead traveller's name."></div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" class="input-field" required autocomplete="email" value="${esc(user?.email || '')}" data-error="We need a valid email to send your confirmation."></div>
            <div class="field"><label for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" class="input-field" required autocomplete="tel" pattern="[0-9 +\\(\\)\\-]{6,}" value="${esc(user?.phone || '')}" data-error="Please enter a phone number we can reach you on."></div>
            <div class="field"><label for="c-country">Country of residence</label><input id="c-country" name="country" class="input-field" autocomplete="country-name"></div>
            <div class="field span-2"><label for="c-req">Special requests <span class="muted">(optional)</span></label><textarea id="c-req" name="requests" class="input-field" maxlength="600" placeholder="Dietary needs, accessibility, celebrations…"></textarea></div>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-ghost" data-prev><ion-icon name="arrow-back"></ion-icon>Back</button>
            <button type="button" class="btn btn-primary" data-next>Continue to payment</button></div>
        </div>

        <div class="panel" data-step="3" hidden>
          <h2 class="h3">Payment</h2>
          <div class="form-grid" role="radiogroup" aria-label="Payment option">
            <label class="radio-card"><input type="radio" name="payment" value="deposit" checked>
              <div><strong>Reserve with a ${CFG.payments.depositPercent}% deposit</strong><span>We email a secure payment link for <span data-deposit></span>. The balance is due 30 days before you travel.</span></div></label>
            <label class="radio-card"><input type="radio" name="payment" value="later">
              <div><strong>Hold now, pay later</strong><span>We hold your place for 48 hours and send an invoice. No payment today.</span></div></label>
            <label class="radio-card"><input type="radio" name="payment" value="card" ${CFG.payments.cardEnabled ? '' : 'disabled'}>
              <div><strong>Pay in full by card</strong><span>${CFG.payments.cardEnabled ? 'You’ll be taken to our secure payment page.' : 'Online card payments are coming soon.'}</span></div></label>
          </div>
          <div class="field" style="margin-top:20px">
            <label class="check"><input type="checkbox" name="terms" required> <span>I agree to the <a class="link" href="terms.html" target="_blank">booking terms</a> and have read the <a class="link" href="privacy.html" target="_blank">privacy policy</a>.</span></label>
            <p class="field-error">Please accept the terms to continue.</p>
          </div>
          <label class="check" style="margin-top:10px"><input type="checkbox" name="news"> <span>Send me travel ideas and offers (you can unsubscribe any time).</span></label>
          <div data-submit-alert style="margin-top:16px"></div>
          <div class="form-actions"><button type="button" class="btn btn-ghost" data-prev><ion-icon name="arrow-back"></ion-icon>Back</button>
            <button type="submit" class="btn btn-primary" data-submit>Confirm booking</button></div>
        </div>

        <div class="panel confirm-box" data-step="4" hidden tabindex="-1"></div>
      </form>
    </div>

    <aside class="panel summary-card no-print" aria-label="Booking summary">
      <div class="sc-img"><img src="${esc(item.image)}" alt="${esc(item.imageAlt || name)}"></div>
      <p class="section-subtitle" style="margin-bottom:4px">${isPkg ? 'Package' : 'Stay'}</p>
      <h2 class="h3">${esc(name)}</h2>
      <p class="muted" style="margin-bottom:16px">${isPkg ? `${item.days} days · ${esc(item.country)}` : `${esc(item.roomName)} · ${esc(item.area)}`}</p>
      <div class="price-lines" data-summary aria-live="polite"></div>
    </aside>
  </div>`;

  const form = $('[data-form]');

  /* ---------- step 1: trip fields ---------- */
  const tf = $('[data-trip-fields]');
  const { toISO, parseISO } = Store.util;
  if (isPkg) {
    const deps = Store.departures(item);
    if (!deps.some(d => d.date === trip.date && d.seatsLeft)) trip.date = (deps.find(d => d.seatsLeft) || {}).date || '';
    tf.innerHTML = `<div class="field"><label for="t-date">Departure date</label><select id="t-date" name="date" class="input-field">
        ${deps.map(d => `<option value="${d.date}" ${d.seatsLeft ? '' : 'disabled'} ${d.date === trip.date ? 'selected' : ''}>${fmtDate(d.date)} — ${d.seatsLeft ? d.seatsLeft + ' seats left' : 'Full'}</option>`).join('')}
      </select></div>
      <div class="field"><label for="t-guests">Travellers</label><input id="t-guests" name="guests" type="number" min="1" max="${item.groupSize}" value="${Math.min(trip.guests, item.groupSize)}" class="input-field" required></div>`;
  } else {
    tf.innerHTML = `<div class="field"><label for="t-in">Check-in</label><input id="t-in" type="date" name="checkin" class="input-field" min="${toISO(new Date())}" value="${trip.checkin}" required></div>
      <div class="field"><label for="t-out">Check-out</label><input id="t-out" type="date" name="checkout" class="input-field" value="${trip.checkout}" required></div>
      <div class="field"><label for="t-guests">Guests</label><input id="t-guests" name="guests" type="number" min="1" max="12" value="${trip.guests}" class="input-field" required></div>`;
    form.elements.checkin.addEventListener('change', () => {
      const n = parseISO(form.elements.checkin.value); n.setDate(n.getDate() + 1); form.elements.checkout.min = toISO(n);
      if (form.elements.checkout.value <= form.elements.checkin.value) { n.setDate(n.getDate() + 1); form.elements.checkout.value = toISO(n); }
    });
  }

  function readTrip() {
    trip.guests = Math.max(1, +form.elements.guests.value || 1);
    if (isPkg) trip.date = form.elements.date.value;
    else { trip.checkin = form.elements.checkin.value; trip.checkout = form.elements.checkout.value; }
  }

  function tripCheck() {
    readTrip();
    if (isPkg) {
      const dep = Store.departures(item).find(d => d.date === trip.date);
      if (!dep) return 'Please choose a departure date.';
      if (dep.seatsLeft < trip.guests) return dep.seatsLeft ? `Only ${dep.seatsLeft} seats left on that date.` : 'That departure is full.';
      return '';
    }
    if (!trip.checkin || !trip.checkout) return 'Please choose check-in and check-out dates.';
    const a = Store.stayAvailability(item, trip.checkin, trip.checkout, trip.guests);
    return a.ok ? '' : a.reason;
  }

  function renderSummary() {
    const err = tripCheck();
    $('[data-trip-alert]').innerHTML = err ? `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${esc(err)}</p>` : '';
    const sum = $('[data-summary]');
    if (err) { sum.innerHTML = '<p class="muted">Choose valid dates to see your total.</p>'; return; }
    const q = Store.quote(type, item, trip);
    const when = isPkg ? fmtDate(trip.date) : `${fmtDate(trip.checkin, { day: 'numeric', month: 'short' })} → ${fmtDate(trip.checkout)}`;
    sum.innerHTML = `<div><span>${isPkg ? 'Departs' : 'Dates'}</span><span>${when}</span></div>
      <div><span>${isPkg ? 'Travellers' : 'Guests'}</span><span>${trip.guests}</span></div>
      ${q.lines.map(l => `<div><span>${esc(l.label)}</span><span>${money(l.amount, 2)}</span></div>`).join('')}
      <div class="total"><span>Total</span><span>${money(q.total, 2)}</span></div>
      ${UI.currency() !== CFG.baseCurrency ? `<p class="muted">Charged in USD: ${new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format(q.total)}</p>` : ''}`;
    const dep = $('[data-deposit]');
    if (dep) dep.textContent = money(q.total * CFG.payments.depositPercent / 100, 2);
  }
  $('[data-step="1"]').addEventListener('input', renderSummary);
  $('[data-step="1"]').addEventListener('change', renderSummary);
  renderSummary();

  /* ---------- step navigation ---------- */
  function go(n, scroll = true) {
    step = n;
    $$('[data-step]', form).forEach(el => { el.hidden = +el.dataset.step !== n; });
    $$('.steps li').forEach(li => { const s = +li.dataset.s; li.classList.toggle('active', s === n); li.classList.toggle('done', s < n); li.toggleAttribute('aria-current', s === n); });
    const panel = $(`[data-step="${n}"]`, form);
    if (scroll) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const focusable = panel.querySelector('input:not([type=hidden]), select, textarea');
    if (n === 4) panel.focus(); else if (focusable && n !== 1) focusable.focus({ preventScroll: true });
  }
  form.addEventListener('click', e => {
    if (e.target.closest('[data-prev]')) go(step - 1);
    if (e.target.closest('[data-next]')) {
      if (step === 1) { if (tripCheck()) { renderSummary(); return; } }
      if (step === 2 && !UI.validateForm($('[data-step="2"]', form))) return;
      go(step + 1);
    }
  });
  go(1, false);

  /* ---------- submit ---------- */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (step !== 3) return;
    const termsField = form.elements.terms.closest('.field');
    termsField.classList.toggle('invalid', !form.elements.terms.checked);
    if (!form.elements.terms.checked) { form.elements.terms.focus(); return; }
    const btn = $('[data-submit]');
    UI.setBusy(btn, true, 'Confirming…');
    try {
      const f = form.elements;
      const booking = await Store.createBooking({
        type, itemId: item.id, guests: trip.guests,
        date: isPkg ? trip.date : undefined, checkin: isPkg ? undefined : trip.checkin, checkout: isPkg ? undefined : trip.checkout,
        payment: f.payment.value,
        traveller: { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), country: f.country.value.trim(), requests: f.requests.value.trim() }
      });
      if (f.news.checked) Store.subscribe(f.email.value);
      showConfirmation(booking);
    } catch (err) {
      $('[data-submit-alert]').innerHTML = `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${esc(err.message)}</p>`;
    } finally { UI.setBusy(btn, false); }
  });

  function showConfirmation(b) {
    const payText = {
      deposit: `We've emailed a secure link to pay your ${CFG.payments.depositPercent}% deposit (${money(b.total * CFG.payments.depositPercent / 100, 2)}).`,
      later: 'Your place is held for 48 hours. An invoice is on its way to your inbox.',
      card: 'Your payment was received.'
    }[b.payment];
    $('[data-step="4"]', form).innerHTML = `
      <ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>
      <h2 class="h2" style="margin-bottom:10px">You're booked!</h2>
      <p>Thanks, ${esc(b.traveller.name.split(' ')[0])}. Your booking reference is</p>
      <p class="ref-code">${b.ref}</p>
      <p>${payText} A confirmation has been sent to <strong>${esc(b.traveller.email)}</strong>.</p>
      <div class="price-lines" style="max-width:360px;margin:24px auto;text-align:left">
        <div><span>Trip</span><span>${esc(b.itemTitle)}</span></div>
        <div><span>${isPkg ? 'Departs' : 'Dates'}</span><span>${isPkg ? fmtDate(b.date) : `${fmtDate(b.checkin, { day: 'numeric', month: 'short' })} → ${fmtDate(b.checkout)}`}</span></div>
        <div><span>Guests</span><span>${b.guests}</span></div>
        <div class="total"><span>Total</span><span>${money(b.total, 2)}</span></div>
      </div>
      ${Store.isDemo ? '<p class="alert alert-warning" style="text-align:left;margin-bottom:20px"><ion-icon name="information-circle"></ion-icon>Demo mode: no emails are sent and no payment is taken. Connect a backend in config.js to go live.</p>' : ''}
      <div class="btn-group no-print">
        <button type="button" class="btn btn-outline" onclick="print()"><ion-icon name="print-outline"></ion-icon>Print</button>
        <a href="account.html#bookings" class="btn btn-primary">${user ? 'View my bookings' : 'Manage booking'}</a>
      </div>`;
    go(4);
  }
});
