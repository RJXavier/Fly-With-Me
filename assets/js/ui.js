'use strict';

/**
 * Shared UI: header/footer layout, navigation, search, theme, currency,
 * language, wishlist, toasts, lightbox, card templates and form helpers.
 * Every page loads this after config.js, data.js, i18n.js and store.js.
 */
(function () {

  const CFG = window.SITE_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- preferences ---------- */

  const lang = () => Store.pref('lang') || (navigator.language || 'en').slice(0, 2).replace(/^(?!es|fr).*/, 'en');
  const currency = () => Store.pref('currency') || CFG.baseCurrency;
  const t = key => (I18N[lang()] && I18N[lang()][key]) || I18N.en[key] || key;

  function money(usd, decimals = 0) {
    const code = currency();
    const rate = (CFG.currencies[code] || CFG.currencies.USD).rate;
    return new Intl.NumberFormat(lang(), { style: 'currency', currency: code, maximumFractionDigits: decimals, minimumFractionDigits: decimals })
      .format(usd * rate);
  }

  // Plain dates ("2026-12-05") are local calendar days; full timestamps are converted to local time.
  const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) =>
    iso ? new Intl.DateTimeFormat(lang() === 'en' ? 'en-GB' : lang(), opts)
      .format(iso.length > 10 ? new Date(iso) : Store.util.parseISO(iso)) : '';

  const param = name => new URLSearchParams(location.search).get(name);

  /* ---------- small templates ---------- */

  function stars(rating, label = true) {
    const r = Math.round(rating * 2) / 2;
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (r >= i) html += '<ion-icon name="star" aria-hidden="true"></ion-icon>';
      else if (r >= i - 0.5) html += '<ion-icon name="star-half" aria-hidden="true"></ion-icon>';
      else html += '<ion-icon name="star" class="empty" aria-hidden="true"></ion-icon>';
    }
    return `<span class="stars"${label ? ` role="img" aria-label="Rated ${rating} out of 5"` : ''}>${html}</span>`;
  }

  const wishBtn = key => {
    const on = Store.isWished(key);
    return `<button class="wish-btn" type="button" data-wish="${key}" aria-pressed="${on}" aria-label="${on ? 'Remove from' : 'Save to'} wishlist">
      <ion-icon name="${on ? 'heart' : 'heart-outline'}" aria-hidden="true"></ion-icon></button>`;
  };

  const detailUrl = (type, id) => `detail.html?type=${type}&id=${encodeURIComponent(id)}`;

  function packageCard(p) {
    const url = detailUrl('package', p.id);
    return `<li class="reveal"><article class="package-card">
      <figure class="card-banner">
        <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.title)}" loading="lazy" width="600" height="400"></a>
        ${p.featured ? '<span class="badge">Popular</span>' : ''}
        ${wishBtn('package:' + p.id)}
      </figure>
      <div class="card-content">
        <h3 class="h3 card-title"><a href="${url}">${esc(p.title)}</a></h3>
        <p class="card-text">${esc(p.summary)}</p>
        <ul class="card-meta-list">
          <li class="card-meta-item"><div class="meta-box"><ion-icon name="time" aria-hidden="true"></ion-icon><p class="text">${p.days}D / ${p.nights}N</p></div></li>
          <li class="card-meta-item"><div class="meta-box"><ion-icon name="location" aria-hidden="true"></ion-icon><p class="text">${esc(p.country)}</p></div></li>
          <li class="card-meta-item"><div class="meta-box"><ion-icon name="people" aria-hidden="true"></ion-icon><p class="text">Max ${p.groupSize}</p></div></li>
        </ul>
      </div>
      <div class="card-price">
        <div class="wrapper"><p class="reviews">(${p.reviewsCount} ${t('label.reviews')})</p>${stars(p.rating)}</div>
        <p class="price"><span class="from">${t('label.from')}</span>${money(p.price)} <span>${t('label.perPerson')}</span></p>
        <div class="btn-group"><a href="${url}#book" class="btn btn-secondary">${t('cta.book')}</a></div>
      </div>
    </article></li>`;
  }

  function stayCard(s, avail) {
    const url = detailUrl('stay', s.id);
    let availHtml = '';
    if (avail) {
      availHtml = avail.ok
        ? `<p class="availability"><ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon> Available · ${avail.roomsLeft} room${avail.roomsLeft === 1 ? '' : 's'} left</p>`
        : `<p class="availability"><ion-icon name="close-circle" aria-hidden="true"></ion-icon> ${esc(avail.reason)}</p>`;
    }
    const q = avail && avail.ok ? `&${new URLSearchParams(avail.query)}` : '';
    return `<li class="reveal"><article class="package-card stay-card">
      <figure class="card-banner">
        <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(s.image)}" alt="${esc(s.imageAlt || s.name)}" loading="lazy" width="600" height="400"></a>
        <span class="badge">${esc(s.type)}</span>
        ${wishBtn('stay:' + s.id)}
      </figure>
      <div class="card-price">
        <h3 class="h3"><a href="${url}">${esc(s.name)}</a></h3>
        <p class="room-name">${esc(s.area)}, Bali · ${s.stars}-star</p>
        <p class="card-text">${esc(s.summary)}</p>
        <div class="wrapper"><p class="reviews">(${s.reviewsCount} ${t('label.reviews')})</p>${stars(s.rating)}</div>
        <p class="room-name">${esc(s.roomName)} · sleeps ${s.maxGuests}</p>
        <p class="price">${money(s.price)} <span>${t('label.perNight')}</span></p>
        ${availHtml}
        <div class="btn-group">
          <a href="${url}${q}" class="btn btn-secondary btn-sm">${t('cta.view')}</a>
          ${avail && avail.ok ? `<a href="checkout.html?type=stay&id=${s.id}${q}" class="btn btn-secondary btn-sm">${t('cta.book')}</a>` : ''}
        </div>
      </div>
    </article></li>`;
  }

  function destinationCard(d, count) {
    return `<li class="reveal"><article class="popular-card">
      <figure class="card-img"><img src="${esc(d.image)}" alt="${esc(d.name)}, ${esc(d.country)}" loading="lazy" width="500" height="700"></figure>
      <div class="card-content">
        <div class="card-rating">${stars(d.rating, false)}<span class="sr-only">Rated ${d.rating} out of 5</span></div>
        <p class="card-subtitle">${esc(d.country)}</p>
        <h3 class="h3 card-title"><a href="packages.html?destination=${d.id}">${esc(d.name)}</a></h3>
        <p class="card-text">${esc(d.text)}</p>
        <p class="card-foot"><span>${count} package${count === 1 ? '' : 's'}</span><ion-icon name="arrow-forward" aria-hidden="true"></ion-icon></p>
      </div>
    </article></li>`;
  }

  const emptyState = (title, text, actionHtml = '') => `<div class="empty-state">
      <ion-icon name="compass-outline" aria-hidden="true"></ion-icon>
      <h3 class="h3">${esc(title)}</h3><p>${esc(text)}</p>${actionHtml}</div>`;

  /* ---------- toast ---------- */

  function toast(message, { icon = 'checkmark-circle', link } = {}) {
    let region = $('.toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'toast-region'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite');
      document.body.append(region);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<ion-icon name="${icon}" aria-hidden="true"></ion-icon><span>${esc(message)}</span>${link ? `<a href="${link.href}">${esc(link.text)}</a>` : ''}`;
    region.append(el);
    setTimeout(() => el.remove(), 4200);
  }

  /* ---------- lightbox ---------- */

  function lightbox(images, start = 0) {
    let i = start;
    const opener = document.activeElement;
    const box = document.createElement('div');
    box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML = `<figure><img alt=""><figcaption></figcaption></figure>
      <button class="lb-btn lb-close" aria-label="Close"><ion-icon name="close"></ion-icon></button>
      ${images.length > 1 ? `<button class="lb-btn lb-prev" aria-label="Previous image"><ion-icon name="chevron-back"></ion-icon></button>
      <button class="lb-btn lb-next" aria-label="Next image"><ion-icon name="chevron-forward"></ion-icon></button>` : ''}`;
    const img = $('img', box), cap = $('figcaption', box);
    const show = () => {
      img.src = images[i].src; img.alt = images[i].alt || '';
      cap.textContent = `${images[i].alt ? images[i].alt + ' — ' : ''}${i + 1} / ${images.length}`;
    };
    const close = () => { box.remove(); document.body.classList.remove('no-scroll'); document.removeEventListener('keydown', onKey); opener && opener.focus(); };
    const step = d => { i = (i + d + images.length) % images.length; show(); };
    const onKey = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') { const f = $$('button', box); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    };
    box.addEventListener('click', e => {
      if (e.target === box) close();
      if (e.target.closest('.lb-close')) close();
      if (e.target.closest('.lb-prev')) step(-1);
      if (e.target.closest('.lb-next')) step(1);
    });
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); x0 = null; });
    document.addEventListener('keydown', onKey);
    document.body.append(box); document.body.classList.add('no-scroll');
    show(); $('.lb-close', box).focus();
  }

  /* ---------- forms ---------- */

  function validateForm(form) {
    let first = null;
    $$('.field', form).forEach(field => {
      const input = $('input, select, textarea', field);
      if (!input) return;
      const custom = input.dataset.validate ? input.dataset.validate === 'ok' : true;
      const ok = input.checkValidity() && custom;
      field.classList.toggle('invalid', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      let err = $('.field-error', field);
      if (!err) { err = document.createElement('p'); err.className = 'field-error'; err.id = (input.id || Store.util.uid('f')) + '-err'; field.append(err); input.setAttribute('aria-describedby', err.id); }
      if (!ok) { err.textContent = input.dataset.error || input.validationMessage || 'Please check this field.'; first = first || input; }
    });
    if (first) first.focus();
    return !first;
  }

  document.addEventListener('input', e => {
    const field = e.target.closest && e.target.closest('.field.invalid');
    if (field && e.target.checkValidity()) { field.classList.remove('invalid'); e.target.setAttribute('aria-invalid', 'false'); }
  });

  function setBusy(btn, busy, label) {
    if (!btn) return;
    if (busy) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = label || 'Please wait…'; }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }

  /* ---------- layout ---------- */

  const NAV = [
    ['index.html', 'nav.home', 'home'],
    ['destinations.html', 'nav.destinations', 'destinations'],
    ['packages.html', 'nav.packages', 'packages'],
    ['stays.html', 'nav.stays', 'stays'],
    ['about.html', 'nav.about', 'about'],
    ['contact.html', 'nav.contact', 'contact']
  ];

  const social = () => `<ul class="social-list">
      <li><a href="${CFG.social.facebook}" class="social-link" target="_blank" rel="noopener" aria-label="Facebook"><ion-icon name="logo-facebook"></ion-icon></a></li>
      <li><a href="${CFG.social.twitter}" class="social-link" target="_blank" rel="noopener" aria-label="Twitter"><ion-icon name="logo-twitter"></ion-icon></a></li>
      <li><a href="${CFG.social.youtube}" class="social-link" target="_blank" rel="noopener" aria-label="YouTube"><ion-icon name="logo-youtube"></ion-icon></a></li>
    </ul>`;

  const prefsHtml = () => `<div class="prefs">
      <label class="sr-only" for="pref-lang-%">${t('label.language')}</label>
      <select id="pref-lang-%" data-pref="lang">${Object.entries(CFG.languages).map(([k, v]) => `<option value="${k}"${k === lang() ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <label class="sr-only" for="pref-cur-%">${t('label.currency')}</label>
      <select id="pref-cur-%" data-pref="currency">${Object.keys(CFG.currencies).map(k => `<option value="${k}"${k === currency() ? ' selected' : ''}>${k}</option>`).join('')}</select>
    </div>`;

  function headerHtml(current) {
    const links = NAV.map(([href, key, id]) =>
      `<li><a href="${href}" class="navbar-link" data-nav-link${id === current ? ' aria-current="page"' : ''}>${t(key)}</a></li>`).join('');
    return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="header" data-header>
      <div class="overlay" data-overlay></div>
      <div class="header-top"><div class="container">
        <a href="tel:${CFG.phoneHref}" class="helpline-box">
          <div class="icon-box"><ion-icon name="call-outline" aria-hidden="true"></ion-icon></div>
          <div class="wrapper"><p class="helpline-title">${t('header.help')}</p><p class="helpline-number">${CFG.phone}</p></div>
          <span class="sr-only">${t('header.help')} ${CFG.phone}</span>
        </a>
        <a href="index.html" class="logo"><img src="assets/images/logo.png" alt="${CFG.siteName} — home" width="150" height="47"></a>
        <div class="header-btn-group">
          <button class="icon-btn" type="button" data-search-open aria-label="${t('header.search')}"><ion-icon name="search"></ion-icon></button>
          <a class="icon-btn hide-sm" href="account.html#wishlist" aria-label="${t('nav.wishlist')}"><ion-icon name="heart-outline"></ion-icon><span class="count" data-wish-count></span></a>
          <a class="icon-btn hide-sm" href="account.html" aria-label="${t('nav.account')}" data-account-link><ion-icon name="person-circle-outline"></ion-icon></a>
          <button class="icon-btn nav-open-btn" type="button" aria-label="${t('header.menu')}" aria-expanded="false" aria-controls="navbar" data-nav-open-btn><ion-icon name="menu-outline"></ion-icon></button>
        </div>
      </div></div>
      <div class="header-bottom"><div class="container">
        ${social()}
        <nav class="navbar" id="navbar" data-navbar aria-label="Main">
          <div class="navbar-top">
            <a href="index.html" class="logo"><img src="assets/images/logo.png" alt="${CFG.siteName}" width="110" height="34"></a>
            <button class="nav-close-btn" type="button" aria-label="${t('header.close')}" data-nav-close-btn><ion-icon name="close-outline"></ion-icon></button>
          </div>
          <ul class="navbar-list">${links}</ul>
          <div class="navbar-extra">
            <a href="account.html" class="btn btn-outline btn-block"><ion-icon name="person-circle-outline"></ion-icon>${t('nav.account')}</a>
            <a href="account.html#wishlist" class="btn btn-outline btn-block"><ion-icon name="heart-outline"></ion-icon>${t('nav.wishlist')}</a>
            <a href="admin.html" class="btn btn-outline btn-block" data-admin-only hidden><ion-icon name="settings-outline"></ion-icon>${t('nav.admin')}</a>
            ${prefsHtml().replace(/%/g, 'nav')}
          </div>
        </nav>
        <a href="packages.html" class="btn btn-primary">${t('cta.book')}</a>
      </div></div>
    </header>`;
  }

  function footerHtml() {
    return `
    <footer class="footer">
      <div class="footer-top"><div class="container">
        <div class="footer-brand">
          <a href="index.html" class="logo"><img src="assets/images/logo.png" alt="${CFG.siteName}" width="170" height="53" loading="lazy"></a>
          <p class="footer-text">${t('footer.about')}</p>
          ${social()}
        </div>
        <div>
          <h2 class="contact-title">${t('footer.explore')}</h2>
          <ul class="footer-links">
            ${NAV.map(([href, key]) => `<li><a href="${href}">${t(key)}</a></li>`).join('')}
            <li><a href="faq.html">${t('footer.faq')}</a></li>
            <li><a href="account.html">${t('nav.account')}</a></li>
          </ul>
        </div>
        <div class="footer-contact">
          <h2 class="contact-title">${t('footer.contact')}</h2>
          <ul>
            <li class="contact-item"><ion-icon name="call-outline" aria-hidden="true"></ion-icon><a href="tel:${CFG.phoneHref}" class="contact-link">${CFG.phone}</a></li>
            <li class="contact-item"><ion-icon name="mail-outline" aria-hidden="true"></ion-icon><a href="mailto:${CFG.email}" class="contact-link">${CFG.email}</a></li>
            <li class="contact-item"><ion-icon name="location-outline" aria-hidden="true"></ion-icon><address>${CFG.address}</address></li>
          </ul>
        </div>
        <form class="footer-form" data-newsletter novalidate>
          <h2 class="contact-title">${t('footer.newsletter')}</h2>
          <p class="contact-text">${t('footer.newsText')}</p>
          <label for="nl-email" class="sr-only">${t('footer.emailPh')}</label>
          <input type="email" id="nl-email" name="email" required class="input-field" placeholder="${t('footer.emailPh')}" autocomplete="email">
          <button type="submit" class="btn btn-primary">${t('footer.subscribe')}</button>
          <p class="form-msg" role="status" aria-live="polite"></p>
        </form>
      </div></div>
      <div class="footer-bottom"><div class="container">
        <p class="copyright">&copy; ${new Date().getFullYear()} ${CFG.siteName}. ${t('footer.rights')}</p>
        <ul class="footer-bottom-list">
          <li><a href="privacy.html" class="footer-bottom-link">${t('footer.privacy')}</a></li>
          <li><a href="terms.html" class="footer-bottom-link">${t('footer.terms')}</a></li>
          <li><a href="faq.html" class="footer-bottom-link">${t('footer.faq')}</a></li>
          <li>${prefsHtml().replace(/%/g, 'foot')}</li>
        </ul>
      </div></div>
    </footer>
    <a href="#top" class="go-top" data-go-top aria-label="Back to top"><ion-icon name="chevron-up-outline"></ion-icon></a>`;
  }

  /* ---------- search ---------- */

  let searchIndex = null;
  async function buildIndex() {
    if (searchIndex) return searchIndex;
    const [packages, stays, dests] = await Promise.all([Store.packages(), Store.stays(), Store.destinations()]);
    searchIndex = [
      ...packages.map(p => ({ title: p.title, sub: `Package · ${p.country} · ${money(p.price)}`, img: p.image, href: detailUrl('package', p.id), text: [p.title, p.country, p.region, p.summary, ...(p.tags || [])].join(' ') })),
      ...stays.map(s => ({ title: s.name, sub: `Stay · ${s.area}, Bali · ${money(s.price)} ${t('label.perNight')}`, img: s.image, href: detailUrl('stay', s.id), text: [s.name, s.area, 'bali', s.type, s.summary, ...(s.amenities || [])].join(' ') })),
      ...dests.map(d => ({ title: d.name, sub: `Destination · ${d.country}`, img: d.image, href: `packages.html?destination=${d.id}`, text: [d.name, d.country, d.region, d.text].join(' ') })),
      { title: 'Frequently asked questions', sub: 'Help', img: 'assets/images/gallery-4.webp', href: 'faq.html', text: 'faq help cancel refund payment visa insurance' },
      { title: 'Contact us', sub: 'Help', img: 'assets/images/gallery-2.webp', href: 'contact.html', text: 'contact phone email address message' }
    ];
    return searchIndex;
  }

  async function search(q) {
    const idx = await buildIndex();
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return idx.map(item => {
      const hay = item.text.toLowerCase(), title = item.title.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (!hay.includes(term)) return null;
        score += title.includes(term) ? 3 : 1;
      }
      return { ...item, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  }

  function openSearch() {
    const opener = document.activeElement;
    const modal = document.createElement('div');
    modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', t('header.search'));
    modal.innerHTML = `<div class="modal-box">
      <form class="search-field" role="search" action="search.html">
        <ion-icon name="search" aria-hidden="true"></ion-icon>
        <label for="site-search" class="sr-only">${t('header.search')}</label>
        <input id="site-search" name="q" type="search" autocomplete="off" placeholder="${t('search.placeholder')}" aria-controls="search-results">
        <button type="button" class="icon-btn" data-close aria-label="Close" style="color:var(--heading)"><ion-icon name="close"></ion-icon></button>
      </form>
      <div class="search-results" id="search-results" role="listbox"><p class="search-hint">${t('search.hint')}</p></div>
    </div>`;
    const input = $('input', modal), results = $('#search-results', modal);
    let active = -1;
    const close = () => { modal.remove(); document.body.classList.remove('no-scroll'); opener && opener.focus(); };
    const render = async () => {
      const q = input.value.trim();
      if (!q) { results.innerHTML = `<p class="search-hint">${t('search.hint')}</p>`; return; }
      const hits = (await search(q)).slice(0, 8);
      active = -1;
      results.innerHTML = hits.length ? hits.map((h, i) => `<a class="search-result" role="option" id="sr-${i}" href="${h.href}">
          <img src="${esc(h.img)}" alt="" loading="lazy"><div><strong>${esc(h.title)}</strong><span>${esc(h.sub)}</span></div></a>`).join('')
        : `<p class="search-hint">${t('search.none')}</p>`;
    };
    input.addEventListener('input', render);
    modal.addEventListener('keydown', e => {
      const opts = $$('.search-result', modal);
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!opts.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        opts.forEach((o, i) => o.classList.toggle('active', i === active));
        input.setAttribute('aria-activedescendant', opts[active].id);
      }
      if (e.key === 'Enter' && active >= 0 && opts[active]) { e.preventDefault(); location.href = opts[active].href; }
    });
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) close(); });
    document.body.append(modal); document.body.classList.add('no-scroll');
    input.focus();
  }


  /* ---------- mount ---------- */

  function updateWishCount() {
    const n = Store.wishlist().length;
    $$('[data-wish-count]').forEach(el => { el.textContent = n || ''; });
  }

  async function mount() {
    document.documentElement.lang = lang();
    const page = document.body.dataset.nav || '';
    document.body.insertAdjacentHTML('afterbegin', headerHtml(page));
    document.body.insertAdjacentHTML('beforeend', footerHtml());

    const header = $('[data-header]'), navbar = $('[data-navbar]'), overlay = $('[data-overlay]');
    const openBtn = $('[data-nav-open-btn]'), goTop = $('[data-go-top]');
    const toggleNav = open => {
      navbar.classList.toggle('active', open); overlay.classList.toggle('active', open);
      openBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open && innerWidth < 992);
      if (open) setTimeout(() => $('[data-nav-close-btn]').focus(), 80); // wait until the drawer is visible
    };
    openBtn.addEventListener('click', () => toggleNav(true));
    $('[data-nav-close-btn]').addEventListener('click', () => { toggleNav(false); openBtn.focus(); });
    overlay.addEventListener('click', () => toggleNav(false));
    $$('[data-nav-link]').forEach(a => a.addEventListener('click', () => toggleNav(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && navbar.classList.contains('active')) { toggleNav(false); openBtn.focus(); } });

    const onScroll = () => {
      const on = scrollY >= 200;
      header.classList.toggle('active', on); goTop.classList.toggle('active', on);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    $$('[data-search-open]').forEach(b => b.addEventListener('click', openSearch));
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !$('.modal')) { e.preventDefault(); openSearch(); }
    });


    $$('[data-pref]').forEach(sel => sel.addEventListener('change', () => { Store.pref(sel.dataset.pref, sel.value); location.reload(); }));

    // newsletter
    const nl = $('[data-newsletter]');
    nl.addEventListener('submit', async e => {
      e.preventDefault();
      const input = nl.elements.email, msg = $('.form-msg', nl);
      if (!input.checkValidity()) { msg.textContent = 'Please enter a valid email address.'; input.focus(); return; }
      const r = await Store.subscribe(input.value);
      msg.textContent = r.already ? 'You’re already subscribed — thank you!' : 'Thanks! Please check your inbox to confirm.';
      nl.reset();
    });

    // wishlist buttons anywhere on the page
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-wish]');
      if (!btn) return;
      e.preventDefault();
      const on = Store.toggleWish(btn.dataset.wish);
      $$(`[data-wish="${btn.dataset.wish}"]`).forEach(b => {
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', `${on ? 'Remove from' : 'Save to'} wishlist`);
        const icon = $('ion-icon', b); if (icon) icon.setAttribute('name', on ? 'heart' : 'heart-outline');
      });
      toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist', { icon: on ? 'heart' : 'heart-dislike-outline', link: on ? { href: 'account.html#wishlist', text: 'View' } : null });
    });
    document.addEventListener('wishlist:change', updateWishCount);
    updateWishCount();

    const user = await Store.currentUser();
    if (user) {
      const a = $('[data-account-link]');
      a.setAttribute('aria-label', `${t('nav.account')} (${user.name})`); a.title = user.name;
      if (user.role === 'admin') $$('[data-admin-only]').forEach(el => { el.hidden = false; });
    }

    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    observeReveal();
  }

  let io;
  function observeReveal(root = document) {
    const els = $$('.reveal:not(.in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    io = io || new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }

  window.UI = {
    $, $$, esc, t, lang, currency, money, fmtDate, param, stars, wishBtn, detailUrl,
    packageCard, stayCard, destinationCard, emptyState, toast, lightbox,
    validateForm, setBusy, observeReveal, search, ready: null
  };

  UI.ready = Store.ready.then(mount);
})();
