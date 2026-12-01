'use strict';

/**
 * Data layer.
 *
 * Every page talks to `Store` and nothing else, so swapping the demo storage for a
 * real backend is a one-place change. All methods are async.
 *
 *  - Demo mode (default): data lives in this browser's localStorage. Good for
 *    showing the site, NOT for production — anyone can edit their own storage.
 *  - API mode: set SITE_CONFIG.apiBase and each call becomes a fetch() to the
 *    REST endpoint named next to it (see README.md).
 */
(function () {

  const CFG = window.SITE_CONFIG;
  const SEED = window.SEED_DATA;
  const API = (CFG.apiBase || '').replace(/\/$/, '');
  const KEY = 'fwm:';

  /* ---------- small utils ---------- */

  const read = (k, fallback) => {
    try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(KEY + k, JSON.stringify(v));
  const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = o => JSON.parse(JSON.stringify(o));

  const DAY = 86400000;
  const toISO = d => {
    const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset());
    return z.toISOString().slice(0, 10);
  };
  const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const nightsBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / DAY);

  async function remote(method, path, body) {
    const res = await fetch(API + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(read('token') ? { Authorization: 'Bearer ' + read('token') } : {}) },
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed (' + res.status + ')');
    return data;
  }

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /* Optional mirror to a form service (Formspree etc.) */
  async function forward(kind, payload) {
    if (!CFG.formEndpoint) return;
    try {
      await fetch(CFG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `[${CFG.siteName}] ${kind}`, kind, ...payload })
      });
    } catch (e) { console.warn('Form endpoint unreachable', e); }
  }

  /* ---------- demo seeding ---------- */

  async function seedDemo() {
    if (API || read('seeded')) return;
    const salt = uid();
    write('users', [{
      id: 'u_admin', name: 'Site Admin', email: 'admin@flywithme.test', role: 'admin',
      salt, passHash: await sha256(salt + 'admin123'), createdAt: new Date().toISOString()
    }]);
    write('seeded', true);
  }
  const ready = seedDemo();

  /* ---------- catalogue ---------- */

  const catalog = () => read('catalog', null) || clone({ packages: SEED.packages, stays: SEED.stays, destinations: SEED.destinations });
  const saveCatalog = c => write('catalog', c);

  /* ---------- availability ---------- */

  function departures(pkg, fromDate = today(), weeks = 26) {
    // Weekly departures on Saturdays, starting at least 3 days from now.
    const d = new Date(fromDate); d.setDate(d.getDate() + 3);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    const bookings = read('bookings', []).filter(b => b.type === 'package' && b.itemId === pkg.id && b.status !== 'cancelled');
    const out = [];
    for (let i = 0; i < weeks; i++) {
      const iso = toISO(d);
      const taken = bookings.filter(b => b.date === iso).reduce((s, b) => s + b.guests, 0);
      out.push({ date: iso, seatsLeft: Math.max(0, (pkg.groupSize || 12) - taken) });
      d.setDate(d.getDate() + 7);
    }
    return out;
  }

  function stayAvailability(stay, checkin, checkout, guests = 1) {
    const roomsNeeded = Math.max(1, Math.ceil(guests / stay.maxGuests));
    const nights = nightsBetween(checkin, checkout);
    if (!(nights > 0)) return { ok: false, reason: 'Check-out must be after check-in.', roomsNeeded, nights: 0 };
    if (parseISO(checkin) < today()) return { ok: false, reason: 'Check-in can\'t be in the past.', roomsNeeded, nights };
    const bookings = read('bookings', []).filter(b => b.type === 'stay' && b.itemId === stay.id && b.status !== 'cancelled');
    let minFree = stay.rooms;
    for (let t = parseISO(checkin).getTime(); t < parseISO(checkout).getTime(); t += DAY) {
      const night = toISO(new Date(t));
      const used = bookings.filter(b => b.checkin <= night && night < b.checkout).reduce((s, b) => s + (b.rooms || 1), 0);
      minFree = Math.min(minFree, stay.rooms - used);
    }
    const ok = minFree >= roomsNeeded;
    return { ok, roomsLeft: Math.max(0, minFree), roomsNeeded, nights, reason: ok ? '' : (minFree <= 0 ? 'Fully booked for these dates.' : `Only ${minFree} room(s) left for these dates.`) };
  }

  function quote(type, item, opts) {
    const guests = Math.max(1, +opts.guests || 1);
    let subtotal, nights = 0, rooms = 0, lines = [];
    if (type === 'package') {
      subtotal = item.price * guests;
      lines.push({ label: `${guests} × traveller`, amount: subtotal });
    } else {
      const a = stayAvailability(item, opts.checkin, opts.checkout, guests);
      nights = a.nights; rooms = a.roomsNeeded;
      subtotal = item.price * Math.max(0, nights) * rooms;
      lines.push({ label: `${rooms} room × ${Math.max(0, nights)} night${nights === 1 ? '' : 's'}`, amount: subtotal });
    }
    const fee = Math.round(subtotal * CFG.serviceFeePercent) / 100;
    lines.push({ label: `Service fee (${CFG.serviceFeePercent}%)`, amount: fee });
    return { guests, nights, rooms, subtotal, fee, total: subtotal + fee, lines };
  }

  /* ---------- public API ---------- */

  const Store = {
    ready,
    isDemo: !API,
    util: { toISO, parseISO, today, nightsBetween, uid },

    /* Catalogue  — GET /packages, /stays, /destinations */
    async packages() { return API ? remote('GET', '/packages') : catalog().packages; },
    async package(id) { return API ? remote('GET', '/packages/' + id) : catalog().packages.find(p => p.id === id) || null; },
    async stays() { return API ? remote('GET', '/stays') : catalog().stays; },
    async stay(id) { return API ? remote('GET', '/stays/' + id) : catalog().stays.find(s => s.id === id) || null; },
    async destinations() { return API ? remote('GET', '/destinations') : catalog().destinations; },
    async item(type, id) { return type === 'stay' ? this.stay(id) : this.package(id); },
    testimonials() { return SEED.testimonials; },

    /* Admin catalogue editing — PUT/DELETE /{packages|stays}/:id */
    async saveItem(kind, obj) {
      await this.requireAdmin();
      if (API) return remote('PUT', `/${kind}/${obj.id}`, obj);
      const c = catalog();
      const i = c[kind].findIndex(x => x.id === obj.id);
      if (i >= 0) c[kind][i] = obj; else c[kind].push(obj);
      saveCatalog(c);
      return obj;
    },
    async deleteItem(kind, id) {
      await this.requireAdmin();
      if (API) return remote('DELETE', `/${kind}/${id}`);
      const c = catalog(); c[kind] = c[kind].filter(x => x.id !== id); saveCatalog(c);
    },

    /* Availability & pricing — GET /availability */
    departures, stayAvailability, quote,

    /* Bookings — POST /bookings, GET /bookings (mine), GET /admin/bookings */
    async createBooking(input) {
      if (API) return remote('POST', '/bookings', input);
      const item = await this.item(input.type, input.itemId);
      if (!item) throw new Error('That trip no longer exists.');
      if (input.type === 'package') {
        const dep = departures(item).find(d => d.date === input.date);
        if (!dep) throw new Error('Please choose a valid departure date.');
        if (dep.seatsLeft < input.guests) throw new Error(dep.seatsLeft ? `Only ${dep.seatsLeft} seat(s) left on that departure.` : 'That departure is fully booked.');
      } else {
        const a = stayAvailability(item, input.checkin, input.checkout, input.guests);
        if (!a.ok) throw new Error(a.reason);
      }
      const q = quote(input.type, item, input);
      const user = await this.currentUser();
      const booking = {
        id: uid('b_'),
        ref: 'FWM-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        type: input.type, itemId: item.id, itemTitle: item.title || item.name, image: item.image,
        date: input.date || null, checkin: input.checkin || null, checkout: input.checkout || null,
        guests: q.guests, rooms: q.rooms, nights: q.nights,
        subtotal: q.subtotal, fee: q.fee, total: q.total, currency: CFG.baseCurrency,
        payment: input.payment, traveller: input.traveller,
        status: 'pending', userId: user ? user.id : null, createdAt: new Date().toISOString()
      };
      const all = read('bookings', []); all.push(booking); write('bookings', all);
      forward('New booking ' + booking.ref, booking);
      return booking;
    },
    async myBookings() {
      if (API) return remote('GET', '/bookings');
      const u = await this.currentUser();
      if (!u) return [];
      return read('bookings', []).filter(b => b.userId === u.id || (b.traveller && b.traveller.email === u.email)).reverse();
    },
    async findBooking(ref, email) {
      if (API) return remote('GET', `/bookings/lookup?ref=${encodeURIComponent(ref)}&email=${encodeURIComponent(email)}`);
      return read('bookings', []).find(b => b.ref === ref.trim().toUpperCase() && b.traveller.email.toLowerCase() === email.trim().toLowerCase()) || null;
    },
    async cancelBooking(id) {
      if (API) return remote('POST', `/bookings/${id}/cancel`);
      const all = read('bookings', []); const b = all.find(x => x.id === id);
      if (!b) throw new Error('Booking not found');
      const u = await this.currentUser();
      if (!u || (u.role !== 'admin' && b.userId !== u.id && b.traveller.email !== u.email)) throw new Error('Not allowed');
      b.status = 'cancelled'; write('bookings', all); return b;
    },
    async allBookings() {
      await this.requireAdmin();
      return API ? remote('GET', '/admin/bookings') : read('bookings', []).slice().reverse();
    },
    async setBookingStatus(id, status) {
      await this.requireAdmin();
      if (API) return remote('PATCH', `/admin/bookings/${id}`, { status });
      const all = read('bookings', []); const b = all.find(x => x.id === id); b.status = status; write('bookings', all); return b;
    },

    /* Auth — POST /auth/register, /auth/login, /auth/logout, GET /auth/me */
    async register({ name, email, password }) {
      if (API) { const r = await remote('POST', '/auth/register', { name, email, password }); write('token', r.token); write('me', r.user); return r.user; }
      await ready;
      email = email.trim().toLowerCase();
      const users = read('users', []);
      if (users.some(u => u.email === email)) throw new Error('An account with that email already exists.');
      const salt = uid();
      const user = { id: uid('u_'), name: name.trim(), email, role: 'customer', salt, passHash: await sha256(salt + password), createdAt: new Date().toISOString() };
      users.push(user); write('users', users); write('session', user.id);
      this.mergeGuestWishlist(user.id);
      return this.publicUser(user);
    },
    async login({ email, password }) {
      if (API) { const r = await remote('POST', '/auth/login', { email, password }); write('token', r.token); write('me', r.user); return r.user; }
      await ready;
      const user = read('users', []).find(u => u.email === email.trim().toLowerCase());
      if (!user || user.passHash !== await sha256(user.salt + password)) throw new Error('Email or password is incorrect.');
      write('session', user.id);
      this.mergeGuestWishlist(user.id);
      return this.publicUser(user);
    },
    async logout() {
      if (API) { await remote('POST', '/auth/logout').catch(() => {}); localStorage.removeItem(KEY + 'token'); localStorage.removeItem(KEY + 'me'); return; }
      localStorage.removeItem(KEY + 'session');
    },
    async currentUser() {
      if (API) return read('me', null);
      await ready;
      const id = read('session', null);
      const u = id && read('users', []).find(x => x.id === id);
      return u ? this.publicUser(u) : null;
    },
    async updateProfile(patch) {
      if (API) return remote('PATCH', '/auth/me', patch);
      const users = read('users', []); const u = users.find(x => x.id === read('session', null));
      if (!u) throw new Error('Not signed in');
      if (patch.name) u.name = patch.name.trim();
      if (patch.phone !== undefined) u.phone = patch.phone.trim();
      write('users', users); return this.publicUser(u);
    },
    publicUser(u) { const { passHash, salt, ...rest } = u; return rest; },
    async requireAdmin() { const u = await this.currentUser(); if (!u || u.role !== 'admin') throw new Error('Admin access required'); return u; },

    /* Wishlist (per signed-in user, or per browser for guests) */
    wishKey() { const s = read('session', null); return 'wish:' + (s || 'guest'); },
    wishlist() { return read(this.wishKey(), []); },
    isWished(key) { return this.wishlist().includes(key); },
    toggleWish(key) {
      const list = this.wishlist(); const i = list.indexOf(key);
      if (i >= 0) list.splice(i, 1); else list.push(key);
      write(this.wishKey(), list);
      document.dispatchEvent(new CustomEvent('wishlist:change'));
      return i < 0;
    },
    mergeGuestWishlist(userId) {
      const guest = read('wish:guest', []); if (!guest.length) return;
      const mine = read('wish:' + userId, []);
      write('wish:' + userId, [...new Set([...mine, ...guest])]); localStorage.removeItem(KEY + 'wish:guest');
    },

    /* Reviews — GET/POST /reviews?item= */
    async reviews(itemId) {
      if (API) return remote('GET', '/reviews?item=' + itemId);
      return [...read('reviews', []), ...SEED.reviews].filter(r => r.itemId === itemId).sort((a, b) => b.date.localeCompare(a.date));
    },
    async addReview(itemId, { rating, text }) {
      const u = await this.currentUser();
      if (!u) throw new Error('Please sign in to leave a review.');
      const r = { itemId, name: u.name, userId: u.id, rating: +rating, text: text.trim(), date: toISO(new Date()) };
      if (API) return remote('POST', '/reviews', r);
      const all = read('reviews', []); all.push(r); write('reviews', all); return r;
    },

    /* Messages & newsletter — POST /messages, /subscribers */
    async sendMessage(msg) {
      const m = { id: uid('m_'), ...msg, createdAt: new Date().toISOString(), read: false };
      if (API) return remote('POST', '/messages', m);
      const all = read('messages', []); all.push(m); write('messages', all);
      await forward('Contact message', m);
      return m;
    },
    async messages() { await this.requireAdmin(); return API ? remote('GET', '/admin/messages') : read('messages', []).slice().reverse(); },
    async markMessage(id, readFlag = true) {
      await this.requireAdmin();
      const all = read('messages', []); const m = all.find(x => x.id === id); if (m) m.read = readFlag; write('messages', all);
    },
    async subscribe(email) {
      email = email.trim().toLowerCase();
      if (API) return remote('POST', '/subscribers', { email });
      const all = read('subscribers', []);
      if (all.some(s => s.email === email)) return { already: true };
      all.push({ email, createdAt: new Date().toISOString() }); write('subscribers', all);
      await forward('Newsletter signup', { email });
      return { already: false };
    },
    async subscribers() { await this.requireAdmin(); return API ? remote('GET', '/admin/subscribers') : read('subscribers', []).slice().reverse(); },

    /* Demo helpers */
    async resetDemo() {
      await this.requireAdmin();
      ['catalog', 'bookings', 'reviews', 'messages', 'subscribers'].forEach(k => localStorage.removeItem(KEY + k));
    },

    /* Preferences */
    pref(name, value) {
      if (value === undefined) return read('pref:' + name, null);
      write('pref:' + name, value);
    }
  };

  window.Store = Store;
})();
