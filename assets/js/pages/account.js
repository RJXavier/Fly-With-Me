'use strict';

UI.ready.then(async () => {
  const { $, $$, esc, money, fmtDate } = UI;
  const root = $('[data-account]');
  const next = UI.param('next');
  const safeNext = next && /^\/?[\w\-./?=&%#]*$/.test(next) && !next.startsWith('//') ? next : null;

  const statusBadge = s => `<span class="badge ${{ pending: 'badge-warning', confirmed: 'badge-success', cancelled: 'badge-muted' }[s] || ''}">${s}</span>`;
  const when = b => b.type === 'package' ? fmtDate(b.date) : `${fmtDate(b.checkin, { day: 'numeric', month: 'short' })} → ${fmtDate(b.checkout)}`;
  const upcoming = b => (b.date || b.checkin) >= Store.util.toISO(new Date());

  function bookingItem(b, { canCancel }) {
    return `<article class="booking-item">
      <img src="${esc(b.image)}" alt="" loading="lazy">
      <div class="bi-body">
        <div class="rating-line">${statusBadge(b.status)}<span class="muted">Ref <strong>${b.ref}</strong> · booked ${fmtDate(b.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
        <h3 class="h3"><a href="${UI.detailUrl(b.type, b.itemId)}">${esc(b.itemTitle)}</a></h3>
        <p class="card-text"><ion-icon name="calendar-outline" class="inline-icon"></ion-icon> ${when(b)} · ${b.guests} guest${b.guests > 1 ? 's' : ''}${b.rooms ? ` · ${b.rooms} room${b.rooms > 1 ? 's' : ''}` : ''}</p>
        <p class="card-text"><strong style="color:var(--heading)">${money(b.total, 2)}</strong> · ${{ deposit: 'Deposit requested', later: 'Pay later (invoice)', card: 'Paid by card' }[b.payment] || ''}</p>
        <div class="bi-actions">
          ${canCancel && b.status !== 'cancelled' && upcoming(b) ? `<button type="button" class="btn btn-outline btn-sm" data-cancel="${b.id}">Cancel booking</button>` : ''}
          <a href="contact.html?subject=${encodeURIComponent('Booking ' + b.ref)}" class="btn btn-ghost btn-sm">Get help</a>
        </div>
      </div>
    </article>`;
  }

  async function wishlistHtml() {
    const keys = Store.wishlist();
    if (!keys.length) return UI.emptyState('Your wishlist is empty', 'Tap the heart on any package or stay to save it here.', '<a href="packages.html" class="btn btn-primary">Find trips</a>');
    const items = await Promise.all(keys.map(async k => { const [type, id] = k.split(':'); return { type, item: await Store.item(type, id) }; }));
    return `<ul class="package-list">${items.filter(x => x.item).map(x => x.type === 'stay' ? UI.stayCard(x.item) : UI.packageCard(x.item)).join('')}</ul>`;
  }

  /* ---------------- signed out ---------------- */
  async function renderGuest() {
    $('[data-heading]').textContent = 'Sign in';
    $('[data-subheading]').textContent = 'Sign in or create an account to keep all your trips in one place.';
    root.innerHTML = `
      <div class="two-col" style="align-items:start;gap:30px">
        <div class="panel auth-card" style="max-width:none">
          <div class="tabs" role="tablist">
            <button type="button" class="tab" role="tab" id="tab-login" aria-controls="pane-login" aria-selected="true">Sign in</button>
            <button type="button" class="tab" role="tab" id="tab-register" aria-controls="pane-register" aria-selected="false">Create account</button>
          </div>
          <form id="pane-login" role="tabpanel" aria-labelledby="tab-login" class="form-grid" data-login novalidate>
            <div class="field"><label for="l-email">Email</label><input id="l-email" name="email" type="email" class="input-field" required autocomplete="email" data-error="Enter your email address."></div>
            <div class="field"><label for="l-pass">Password</label><input id="l-pass" name="password" type="password" class="input-field" required autocomplete="current-password" data-error="Enter your password."></div>
            <div data-msg></div>
            <button type="submit" class="btn btn-primary btn-block">Sign in</button>
          </form>
          <form id="pane-register" role="tabpanel" aria-labelledby="tab-register" class="form-grid" data-register novalidate hidden>
            <div class="field"><label for="r-name">Full name</label><input id="r-name" name="name" class="input-field" required autocomplete="name" data-error="Enter your name."></div>
            <div class="field"><label for="r-email">Email</label><input id="r-email" name="email" type="email" class="input-field" required autocomplete="email" data-error="Enter a valid email address."></div>
            <div class="field"><label for="r-pass">Password</label><input id="r-pass" name="password" type="password" class="input-field" required minlength="8" autocomplete="new-password" data-error="Use at least 8 characters."><p class="hint">At least 8 characters.</p></div>
            <label class="check"><input type="checkbox" name="news"> <span>Email me travel ideas and member offers.</span></label>
            <div data-msg></div>
            <button type="submit" class="btn btn-primary btn-block">Create account</button>
            <p class="muted">By creating an account you agree to our <a class="link" href="terms.html">terms</a> and <a class="link" href="privacy.html">privacy policy</a>.</p>
          </form>
        </div>

        <div class="panel">
          <h2 class="h3">Find a booking</h2>
          <p class="card-text" style="margin-bottom:18px">Booked as a guest? Look up your trip with the reference from your confirmation.</p>
          <form class="form-grid" data-lookup novalidate>
            <div class="field"><label for="f-ref">Booking reference</label><input id="f-ref" name="ref" class="input-field" required placeholder="FWM-XXXXXX" data-error="Enter your booking reference."></div>
            <div class="field"><label for="f-email">Email used to book</label><input id="f-email" name="email" type="email" class="input-field" required data-error="Enter the email you booked with."></div>
            <button type="submit" class="btn btn-outline">Find booking</button>
          </form>
          <div data-lookup-result style="margin-top:20px"></div>
        </div>
      </div>

      <div id="wishlist" style="margin-top:60px">
        <div class="section-head"><p class="section-subtitle">Saved on this device</p><h2 class="h2 section-title">Your wishlist</h2></div>
        <div data-wishlist></div>
      </div>`;

    $('[data-wishlist]').innerHTML = await wishlistHtml();
    UI.observeReveal();

    const tabs = $$('[role=tab]', root);
    const select = id => tabs.forEach(tb => { const on = tb.id === id; tb.setAttribute('aria-selected', on); tb.tabIndex = on ? 0 : -1; $('#' + tb.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach(tb => tb.addEventListener('click', () => select(tb.id)));
    $('.tabs', root).addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = tabs.indexOf(document.activeElement); const n = tabs[(i + 1) % 2]; select(n.id); n.focus(); } });
    if (location.hash === '#register') select('tab-register');

    const after = () => { if (safeNext) location.href = safeNext; else render(); };
    $('[data-login]').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target; if (!UI.validateForm(f)) return;
      const btn = $('button[type=submit]', f); UI.setBusy(btn, true, 'Signing in…');
      try { await Store.login({ email: f.email.value, password: f.password.value }); UI.toast('Welcome back!'); after(); }
      catch (err) { $('[data-msg]', f).innerHTML = `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${esc(err.message)}</p>`; }
      finally { UI.setBusy(btn, false); }
    });
    $('[data-register]').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target;
      f.password.dataset.validate = f.password.value.length >= 8 ? 'ok' : 'bad';
      if (!UI.validateForm(f)) return;
      const btn = $('button[type=submit]', f); UI.setBusy(btn, true, 'Creating account…');
      try {
        await Store.register({ name: f.name.value, email: f.email.value, password: f.password.value });
        if (f.news.checked) Store.subscribe(f.email.value);
        UI.toast('Account created — welcome!'); after();
      } catch (err) { $('[data-msg]', f).innerHTML = `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>${esc(err.message)}</p>`; }
      finally { UI.setBusy(btn, false); }
    });
    $('[data-lookup]').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target; if (!UI.validateForm(f)) return;
      const b = await Store.findBooking(f.ref.value, f.email.value);
      $('[data-lookup-result]').innerHTML = b ? bookingItem(b, { canCancel: false }) + '<p class="muted" style="margin-top:10px">To change or cancel a guest booking, use “Get help” or create an account with the same email.</p>'
        : '<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>No booking found with that reference and email.</p>';
    });
  }

  /* ---------------- signed in ---------------- */
  async function renderUser(user) {
    $('[data-heading]').textContent = `Hi, ${user.name.split(' ')[0]}`;
    $('[data-subheading]').textContent = 'Manage your bookings, wishlist and details.';
    const bookings = await Store.myBookings();
    const up = bookings.filter(b => upcoming(b) && b.status !== 'cancelled');
    const past = bookings.filter(b => !up.includes(b));

    root.innerHTML = `
      <div class="results-bar">
        <div class="tabs" role="tablist" style="margin-bottom:0;border:none">
          <button type="button" class="tab" role="tab" id="t-bookings" aria-controls="p-bookings"><ion-icon name="airplane-outline"></ion-icon>Bookings</button>
          <button type="button" class="tab" role="tab" id="t-wishlist" aria-controls="p-wishlist"><ion-icon name="heart-outline"></ion-icon>Wishlist</button>
          <button type="button" class="tab" role="tab" id="t-profile" aria-controls="p-profile"><ion-icon name="person-outline"></ion-icon>Profile</button>
        </div>
        <div class="btn-group" style="gap:8px">
          ${user.role === 'admin' ? '<a href="admin.html" class="btn btn-primary btn-sm"><ion-icon name="settings-outline"></ion-icon>Admin dashboard</a>' : ''}
          <button type="button" class="btn btn-outline btn-sm" data-logout><ion-icon name="log-out-outline"></ion-icon>Sign out</button>
        </div>
      </div>
      <hr style="border:0;border-top:1px solid var(--border);margin-bottom:30px">

      <div id="p-bookings" role="tabpanel" aria-labelledby="t-bookings">
        <h2 class="h3" style="margin-bottom:18px">Upcoming trips (${up.length})</h2>
        ${up.length ? up.map(b => bookingItem(b, { canCancel: true })).join('') : UI.emptyState('No upcoming trips', 'Your next adventure is waiting.', '<a href="packages.html" class="btn btn-primary">Browse packages</a>')}
        ${past.length ? `<h2 class="h3" style="margin:40px 0 18px">Past & cancelled</h2>${past.map(b => bookingItem(b, { canCancel: false })).join('')}` : ''}
      </div>

      <div id="p-wishlist" role="tabpanel" aria-labelledby="t-wishlist" hidden data-wishlist></div>

      <div id="p-profile" role="tabpanel" aria-labelledby="t-profile" hidden>
        <form class="panel form-grid cols-2" data-profile novalidate style="max-width:680px">
          <h2 class="h3 span-2">Your details</h2>
          <div class="field"><label for="pr-name">Full name</label><input id="pr-name" name="name" class="input-field" required value="${esc(user.name)}" autocomplete="name"></div>
          <div class="field"><label for="pr-phone">Phone</label><input id="pr-phone" name="phone" type="tel" class="input-field" value="${esc(user.phone || '')}" autocomplete="tel"></div>
          <div class="field span-2"><label for="pr-email">Email</label><input id="pr-email" class="input-field" value="${esc(user.email)}" disabled><p class="hint">Contact us to change the email on your account.</p></div>
          <button type="submit" class="btn btn-primary span-2" style="justify-self:start">Save changes</button>
        </form>
      </div>`;

    $('[data-wishlist]').innerHTML = await wishlistHtml();
    UI.observeReveal();

    const tabs = $$('[role=tab]', root);
    const select = id => {
      tabs.forEach(tb => { const on = tb.id === id; tb.setAttribute('aria-selected', on); tb.tabIndex = on ? 0 : -1; $('#' + tb.getAttribute('aria-controls')).hidden = !on; });
      history.replaceState(null, '', '#' + id.slice(2));
    };
    tabs.forEach(tb => tb.addEventListener('click', () => select(tb.id)));
    select(({ '#wishlist': 't-wishlist', '#profile': 't-profile' })[location.hash] || 't-bookings');

    $('[data-logout]').addEventListener('click', async () => { await Store.logout(); UI.toast('You’re signed out.'); location.href = 'account.html'; });
    $('[data-profile]').addEventListener('submit', async e => {
      e.preventDefault(); if (!UI.validateForm(e.target)) return;
      await Store.updateProfile({ name: e.target.name.value, phone: e.target.phone.value }); UI.toast('Profile saved'); render();
    });
  }

  root.addEventListener('click', async e => {
    const b = e.target.closest('[data-cancel]'); if (!b) return;
    if (!confirm('Cancel this booking? This can’t be undone.')) return;
    await Store.cancelBooking(b.dataset.cancel); UI.toast('Booking cancelled. A confirmation email is on its way.'); render();
  });

  async function render() {
    const user = await Store.currentUser();
    if (user) await renderUser(user); else await renderGuest();
    if (location.hash === '#wishlist' && !user) $('#wishlist').scrollIntoView();
  }
  render();
});
