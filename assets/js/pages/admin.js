'use strict';

UI.ready.then(async () => {
  const { $, $$, esc, fmtDate } = UI;
  const usd = n => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format(n);
  const root = $('[data-admin]');

  const user = await Store.currentUser();
  if (!user || user.role !== 'admin') {
    root.innerHTML = UI.emptyState('Admins only', user ? 'Your account doesn’t have admin access.' : 'Please sign in with an admin account.',
      `<a href="account.html?next=${encodeURIComponent('admin.html')}" class="btn btn-primary">${user ? 'Back to my account' : 'Sign in'}</a>`);
    return;
  }

  const IMAGES = ['banner', 'hero-banner', 'gallery-1', 'gallery-2', 'gallery-3', 'gallery-4', 'gallery-5', 'package-1', 'package-2', 'package-3',
    'popular-1', 'popular-2', 'popular-3', 'prop-1', 'prop-2', 'prop-3', 'room-1', 'room-2', 'room-3'].map(n => `assets/images/${n}.webp`);
  const TABS = [['dashboard', 'grid-outline', 'Dashboard'], ['bookings', 'airplane-outline', 'Bookings'], ['packages', 'map-outline', 'Packages'],
    ['stays', 'bed-outline', 'Stays'], ['messages', 'mail-outline', 'Messages'], ['subscribers', 'people-outline', 'Subscribers'], ['settings', 'settings-outline', 'Settings']];

  root.innerHTML = `
    ${Store.isDemo ? '<p class="alert alert-warning" style="margin-bottom:24px"><ion-icon name="information-circle"></ion-icon><span>Demo mode — data is stored in this browser only. Set <code>apiBase</code> in <code>assets/js/config.js</code> to manage live data.</span></p>' : ''}
    <div class="tabs" role="tablist">${TABS.map(([id, icon, label]) => `<button type="button" class="tab" role="tab" id="t-${id}" aria-controls="panel" data-tab="${id}"><ion-icon name="${icon}"></ion-icon>${label}</button>`).join('')}</div>
    <div id="panel" role="tabpanel"></div>`;
  const panel = $('#panel');

  const statusBadge = s => `<span class="badge ${{ pending: 'badge-warning', confirmed: 'badge-success', cancelled: 'badge-muted' }[s] || ''}">${s}</span>`;
  const when = b => b.type === 'package' ? fmtDate(b.date, { day: 'numeric', month: 'short', year: 'numeric' }) : `${fmtDate(b.checkin, { day: 'numeric', month: 'short' })} → ${fmtDate(b.checkout, { day: 'numeric', month: 'short' })}`;

  function csv(rows, filename) {
    const text = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------------- views ---------------- */

  const views = {
    async dashboard() {
      const [bookings, msgs, subs] = await Promise.all([Store.allBookings(), Store.messages(), Store.subscribers()]);
      const live = bookings.filter(b => b.status !== 'cancelled');
      const revenue = live.reduce((s, b) => s + b.total, 0);
      const todayISO = Store.util.toISO(new Date());
      panel.innerHTML = `
        <ul class="kpi-list">
          <li class="kpi"><p class="v">${live.length}</p><p class="l">Active bookings</p></li>
          <li class="kpi"><p class="v">${usd(revenue)}</p><p class="l">Booked value</p></li>
          <li class="kpi"><p class="v">${bookings.filter(b => b.status === 'pending').length}</p><p class="l">Awaiting confirmation</p></li>
          <li class="kpi"><p class="v">${msgs.filter(m => !m.read).length}</p><p class="l">Unread messages</p></li>
          <li class="kpi"><p class="v">${live.filter(b => (b.date || b.checkin) >= todayISO).length}</p><p class="l">Upcoming trips</p></li>
          <li class="kpi"><p class="v">${subs.length}</p><p class="l">Subscribers</p></li>
          <li class="kpi"><p class="v">${(await Store.packages()).length}</p><p class="l">Packages</p></li>
          <li class="kpi"><p class="v">${(await Store.stays()).length}</p><p class="l">Stays</p></li>
        </ul>
        <h2 class="h3" style="margin-bottom:16px">Latest bookings</h2>
        ${bookingTable(bookings.slice(0, 6))}`;
    },

    async bookings() {
      const all = await Store.allBookings();
      panel.innerHTML = `
        <div class="results-bar">
          <div class="btn-group" style="gap:10px;justify-content:flex-start">
            <label for="b-q" class="sr-only">Search bookings</label><input id="b-q" type="search" class="input-field" placeholder="Search ref, name, email, trip" style="width:260px">
            <label for="b-s" class="sr-only">Status</label><select id="b-s" class="input-field" style="width:auto"><option value="">All statuses</option><option>pending</option><option>confirmed</option><option>cancelled</option></select>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-export><ion-icon name="download-outline"></ion-icon>Export CSV</button>
        </div>
        <div data-table></div>`;
      const draw = () => {
        const q = $('#b-q').value.toLowerCase(), s = $('#b-s').value;
        const rows = all.filter(b => (!s || b.status === s) && (!q || [b.ref, b.itemTitle, b.traveller.name, b.traveller.email].join(' ').toLowerCase().includes(q)));
        $('[data-table]', panel).innerHTML = bookingTable(rows);
      };
      $('#b-q').addEventListener('input', draw); $('#b-s').addEventListener('change', draw); draw();
      $('[data-export]').addEventListener('click', () => csv([
        ['Ref', 'Status', 'Type', 'Trip', 'Date / check-in', 'Check-out', 'Guests', 'Rooms', 'Total (USD)', 'Payment', 'Name', 'Email', 'Phone', 'Requests', 'Created'],
        ...all.map(b => [b.ref, b.status, b.type, b.itemTitle, b.date || b.checkin, b.checkout || '', b.guests, b.rooms || '', b.total, b.payment, b.traveller.name, b.traveller.email, b.traveller.phone, b.traveller.requests, b.createdAt])
      ], 'bookings.csv'));
    },

    packages: () => catalogView('packages'),
    stays: () => catalogView('stays'),

    async messages() {
      const msgs = await Store.messages();
      panel.innerHTML = msgs.length ? msgs.map(m => `<article class="panel" style="${m.read ? 'opacity:.75' : ''}">
          <div class="review-head"><div><p class="person-name">${esc(m.subject || 'Message')} ${m.read ? '' : '<span class="badge">New</span>'}</p>
            <p class="muted">${esc(m.name)} · <a class="link" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: ' + (m.subject || ''))}">${esc(m.email)}</a>${m.phone ? ' · ' + esc(m.phone) : ''} · ${fmtDate(m.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p></div>
            <button type="button" class="btn btn-ghost btn-sm" data-read="${m.id}" data-val="${!m.read}">${m.read ? 'Mark unread' : 'Mark read'}</button></div>
          ${m.bookingRef ? `<p class="muted">Booking ref: ${esc(m.bookingRef)}</p>` : ''}
          <p style="white-space:pre-wrap;margin-top:8px">${esc(m.message)}</p></article>`).join('')
        : UI.emptyState('No messages yet', 'Messages sent through the contact form appear here.');
      panel.onclick = async e => { const b = e.target.closest('[data-read]'); if (b) { await Store.markMessage(b.dataset.read, b.dataset.val === 'true'); views.messages(); } };
    },

    async subscribers() {
      const subs = await Store.subscribers();
      panel.innerHTML = `<div class="results-bar"><p class="results-count">${subs.length} subscriber${subs.length === 1 ? '' : 's'}</p>
          <button type="button" class="btn btn-outline btn-sm" data-export ${subs.length ? '' : 'disabled'}><ion-icon name="download-outline"></ion-icon>Export CSV</button></div>
        ${subs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Email</th><th>Joined</th></tr></thead><tbody>
          ${subs.map(s => `<tr><td>${esc(s.email)}</td><td>${fmtDate(s.createdAt)}</td></tr>`).join('')}</tbody></table></div>`
        : UI.emptyState('No subscribers yet', 'Newsletter sign-ups from the footer and checkout appear here.')}`;
      $('[data-export]').addEventListener('click', () => csv([['Email', 'Joined'], ...subs.map(s => [s.email, s.createdAt])], 'subscribers.csv'));
    },

    async settings() {
      panel.innerHTML = `<div class="two-col" style="align-items:start">
        <div class="panel"><h2 class="h3">Connections</h2>
          <ul class="highlight-list">
            <li><ion-icon name="${SITE_CONFIG.apiBase ? 'checkmark-circle' : 'ellipse-outline'}"></ion-icon>Backend API: ${SITE_CONFIG.apiBase ? esc(SITE_CONFIG.apiBase) : 'not set (demo mode)'}</li>
            <li><ion-icon name="${SITE_CONFIG.formEndpoint ? 'checkmark-circle' : 'ellipse-outline'}"></ion-icon>Form forwarding: ${SITE_CONFIG.formEndpoint ? 'on' : 'off'}</li>
            <li><ion-icon name="${SITE_CONFIG.payments.cardEnabled ? 'checkmark-circle' : 'ellipse-outline'}"></ion-icon>Card payments: ${SITE_CONFIG.payments.cardEnabled ? 'on' : 'off'}</li>
          </ul>
          <p class="muted" style="margin-top:14px">Change these in <code>assets/js/config.js</code>. See README.md for setup.</p></div>
        <div class="panel"><h2 class="h3">Demo data</h2>
          <p class="card-text" style="margin-bottom:16px">Restore the original catalogue and delete all bookings, reviews, messages and subscribers stored in this browser. User accounts are kept.</p>
          <button type="button" class="btn btn-danger" data-reset ${Store.isDemo ? '' : 'disabled'}>Reset demo data</button></div>
      </div>`;
      $('[data-reset]').addEventListener('click', async () => {
        if (!confirm('Reset all demo data in this browser? This can’t be undone.')) return;
        await Store.resetDemo(); UI.toast('Demo data reset'); views.settings();
      });
    }
  };

  function bookingTable(rows) {
    if (!rows.length) return UI.emptyState('No bookings yet', 'New bookings will appear here as they come in.');
    return `<div class="table-wrap"><table class="data">
      <thead><tr><th>Ref</th><th>Trip</th><th>Lead traveller</th><th>When</th><th>Guests</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
      <tbody>${rows.map(b => `<tr>
        <td><strong>${b.ref}</strong><br><span class="muted">${fmtDate(b.createdAt, { day: 'numeric', month: 'short' })}</span></td>
        <td><a class="link" href="${UI.detailUrl(b.type, b.itemId)}">${esc(b.itemTitle)}</a><br><span class="muted">${b.type}</span></td>
        <td>${esc(b.traveller.name)}<br><a class="muted" href="mailto:${esc(b.traveller.email)}">${esc(b.traveller.email)}</a></td>
        <td>${when(b)}</td><td>${b.guests}${b.rooms ? ` (${b.rooms} rm)` : ''}</td><td>${usd(b.total)}</td><td>${b.payment}</td>
        <td><label class="sr-only" for="st-${b.id}">Status for ${b.ref}</label>
          <select id="st-${b.id}" class="input-field" data-status="${b.id}">${['pending', 'confirmed', 'cancelled'].map(s => `<option ${s === b.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  panel.addEventListener('change', async e => {
    const sel = e.target.closest('[data-status]'); if (!sel) return;
    await Store.setBookingStatus(sel.dataset.status, sel.value); UI.toast(`Booking marked ${sel.value}`);
  });

  /* ---------------- catalogue editor ---------------- */

  const lines = v => (v || []).join('\n');
  const splitLines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

  async function schema(kind) {
    const dests = await Store.destinations();
    const imgSel = IMAGES.map(i => [i, i.split('/').pop()]);
    const common = [
      ['image', 'Main image', 'select', imgSel], ['imageAlt', 'Image description (alt text)', 'text'],
      ['gallery', 'Gallery images (one path per line)', 'lines'],
      ['summary', 'Short summary', 'textarea', null, true], ['description', 'Full description', 'textarea', null, true],
      ['rating', 'Rating (0–5)', 'number', { min: 0, max: 5, step: 0.1 }], ['reviewsCount', 'Review count', 'number', { min: 0 }],
      ['coords', 'Map coordinates (lat, lng)', 'text']
    ];
    return kind === 'packages' ? [
      ['title', 'Title', 'text', null, true], ['destinationId', 'Destination', 'select', dests.map(d => [d.id, `${d.name}, ${d.country}`])],
      ['country', 'Country', 'text', null, true], ['region', 'Region', 'select', ['Asia', 'Europe', 'Americas', 'Middle East', 'Africa', 'Oceania'].map(r => [r, r])],
      ['price', 'Price per person (USD)', 'number', { min: 0 }, true], ['groupSize', 'Max group size', 'number', { min: 1 }, true],
      ['days', 'Days', 'number', { min: 1 }, true], ['nights', 'Nights', 'number', { min: 0 }, true],
      ['featured', 'Feature on home page', 'checkbox'], ['tags', 'Tags (comma separated)', 'text'],
      ...common,
      ['highlights', 'Highlights (one per line)', 'lines'], ['itinerary', 'Itinerary (one day per line: Title | details)', 'lines'],
      ['includes', 'Included (one per line)', 'lines'], ['excludes', 'Not included (one per line)', 'lines']
    ] : [
      ['name', 'Name', 'text', null, true], ['type', 'Type', 'select', [['hotel', 'Hotel'], ['resort', 'Resort'], ['villa', 'Villa']]],
      ['area', 'Area', 'text', null, true], ['stars', 'Stars', 'number', { min: 1, max: 5 }, true],
      ['roomName', 'Room name', 'text', null, true], ['price', 'Price per night (USD)', 'number', { min: 0 }, true],
      ['maxGuests', 'Guests per room', 'number', { min: 1 }, true], ['rooms', 'Rooms available', 'number', { min: 1 }, true],
      ...common, ['amenities', 'Amenities (one per line)', 'lines']
    ];
  }

  function toForm(kind, obj) {
    const o = { ...obj };
    o.coords = (obj.coords || []).join(', ');
    o.tags = (obj.tags || []).join(', ');
    o.gallery = lines(obj.gallery);
    ['highlights', 'includes', 'excludes', 'amenities'].forEach(k => { if (obj[k]) o[k] = lines(obj[k]); });
    if (obj.itinerary) o.itinerary = obj.itinerary.map(d => `${d.title} | ${d.text}`).join('\n');
    return o;
  }

  function fromForm(kind, form, original) {
    const f = form.elements, o = { ...(original || {}) };
    for (const el of form.querySelectorAll('[name]')) {
      const k = el.name;
      if (el.type === 'checkbox') o[k] = el.checked;
      else if (el.type === 'number') o[k] = el.value === '' ? 0 : +el.value;
      else o[k] = el.value.trim();
    }
    o.coords = f.coords.value.split(',').map(Number).filter(n => !isNaN(n)).slice(0, 2);
    o.gallery = splitLines(f.gallery.value);
    if (!o.gallery.length) o.gallery = [o.image];
    if (kind === 'packages') {
      o.tags = f.tags.value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      ['highlights', 'includes', 'excludes'].forEach(k => { o[k] = splitLines(f[k].value); });
      o.itinerary = splitLines(f.itinerary.value).map(l => { const [title, ...rest] = l.split('|'); return { title: title.trim(), text: rest.join('|').trim() }; });
    } else o.amenities = splitLines(f.amenities.value);
    o.id = original ? original.id : slug(o.title || o.name) || Store.util.uid();
    return o;
  }

  async function catalogView(kind) {
    const items = kind === 'packages' ? await Store.packages() : await Store.stays();
    const label = kind === 'packages' ? 'package' : 'stay';
    panel.innerHTML = `<div class="results-bar"><p class="results-count">${items.length} ${label}s</p>
        <button type="button" class="btn btn-primary btn-sm" data-add><ion-icon name="add"></ion-icon>Add ${label}</button></div>
      <div class="table-wrap"><table class="data"><thead><tr><th></th><th>Name</th><th>${kind === 'packages' ? 'Country' : 'Area / type'}</th><th>Price</th><th>${kind === 'packages' ? 'Duration' : 'Rooms'}</th><th>Rating</th><th></th></tr></thead>
      <tbody>${items.map(x => `<tr>
        <td><img src="${esc(x.image)}" alt="" width="56" height="42" style="border-radius:8px;object-fit:cover;width:56px;height:42px"></td>
        <td><a class="link" href="${UI.detailUrl(kind === 'packages' ? 'package' : 'stay', x.id)}" target="_blank">${esc(x.title || x.name)}</a>${x.featured ? ' <span class="badge">Featured</span>' : ''}</td>
        <td>${kind === 'packages' ? esc(x.country) : `${esc(x.area)} · ${x.type}`}</td>
        <td>${usd(x.price)}</td><td>${kind === 'packages' ? `${x.days}D/${x.nights}N` : x.rooms}</td><td>${x.rating}</td>
        <td style="white-space:nowrap"><button type="button" class="btn btn-ghost btn-sm" data-edit="${x.id}">Edit</button><button type="button" class="btn btn-ghost btn-sm" data-del="${x.id}" style="color:var(--danger)">Delete</button></td>
      </tr>`).join('')}</tbody></table></div>`;

    panel.onclick = async e => {
      const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
      if (e.target.closest('[data-add]')) editor(kind, null);
      if (ed) editor(kind, items.find(x => x.id === ed.dataset.edit));
      if (del) {
        const x = items.find(i => i.id === del.dataset.del);
        if (!confirm(`Delete “${x.title || x.name}”? Existing bookings are kept.`)) return;
        await Store.deleteItem(kind, x.id); UI.toast('Deleted'); catalogView(kind);
      }
    };
  }

  async function editor(kind, obj) {
    const fields = await schema(kind);
    const v = obj ? toForm(kind, obj) : { image: IMAGES[7], rating: 4.5, reviewsCount: 0, coords: '', region: 'Asia', type: 'hotel', days: 3, nights: 2, groupSize: 12, rooms: 4, maxGuests: 2, stars: 4 };
    const opener = document.activeElement;
    const modal = document.createElement('div');
    modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'ed-title');
    modal.innerHTML = `<div class="modal-box" style="max-width:760px"><form class="form-grid cols-2" style="padding:26px" novalidate>
      <h2 class="h3 span-2" id="ed-title">${obj ? 'Edit' : 'Add'} ${kind === 'packages' ? 'package' : 'stay'}</h2>
      ${fields.map(([k, label, type, opt, req]) => {
        const val = v[k] ?? '';
        const id = 'ed-' + k, wide = ['textarea', 'lines'].includes(type) || ['imageAlt', 'tags', 'title', 'name'].includes(k);
        let input;
        if (type === 'select') input = `<select id="${id}" name="${k}" class="input-field">${opt.map(([ov, ol]) => `<option value="${esc(ov)}" ${ov === val ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
        else if (type === 'textarea' || type === 'lines') input = `<textarea id="${id}" name="${k}" class="input-field" ${req ? 'required' : ''} rows="${type === 'lines' ? 4 : 3}">${esc(val)}</textarea>`;
        else if (type === 'checkbox') return `<label class="check span-2"><input type="checkbox" name="${k}" ${val ? 'checked' : ''}> ${label}</label>`;
        else input = `<input id="${id}" name="${k}" type="${type}" class="input-field" value="${esc(val)}" ${req ? 'required' : ''} ${opt ? Object.entries(opt).map(([a, b]) => `${a}="${b}"`).join(' ') : ''}>`;
        return `<div class="field${wide ? ' span-2' : ''}"><label for="${id}">${label}</label>${input}</div>`;
      }).join('')}
      <div class="form-actions span-2"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
    </form></div>`;
    const close = () => { modal.remove(); document.body.classList.remove('no-scroll'); opener && opener.focus(); };
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) close(); });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    $('form', modal).addEventListener('submit', async e => {
      e.preventDefault();
      if (!UI.validateForm(e.target)) return;
      const out = fromForm(kind, e.target, obj);
      if (!obj) {
        const existing = kind === 'packages' ? await Store.packages() : await Store.stays();
        if (existing.some(x => x.id === out.id)) out.id += '-' + Store.util.uid().slice(-4);
      }
      await Store.saveItem(kind, out);
      close(); UI.toast('Saved'); catalogView(kind);
    });
    document.body.append(modal); document.body.classList.add('no-scroll');
    $('input, select, textarea', modal).focus();
  }

  /* ---------------- tabs ---------------- */
  function select(id) {
    $$('[data-tab]').forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 't-' + id);
    panel.onclick = null;
    history.replaceState(null, '', '#' + id);
    views[id]();
  }
  $('.tabs', root).addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) select(t.dataset.tab); });
  select(TABS.some(([id]) => '#' + id === location.hash) ? location.hash.slice(1) : 'dashboard');
});
