'use strict';

UI.ready.then(async () => {
  const { $, esc } = UI;
  const CFG = SITE_CONFIG;
  const form = $('[data-contact]');

  Object.assign($('[data-phone]'), { href: 'tel:' + CFG.phoneHref, textContent: CFG.phone });
  Object.assign($('[data-email]'), { href: 'mailto:' + CFG.email, textContent: CFG.email });
  $('[data-address]').textContent = CFG.address;

  // Prefill from links like contact.html?subject=Booking%20FWM-ABC123
  const subject = UI.param('subject');
  if (subject) {
    form.subject.value = subject;
    const ref = subject.match(/FWM-[A-Z0-9]{6}/);
    if (ref) { form.bookingRef.value = ref[0]; form.topic.value = 'Existing booking'; }
    if (/tailor/i.test(subject)) form.topic.value = 'Tailor-made trip';
    if (/group/i.test(subject)) form.topic.value = 'Group or corporate travel';
  }
  const user = await Store.currentUser();
  if (user) { form.name.value = user.name; form.email.value = user.email; form.phone.value = user.phone || ''; }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const consentField = form.consent.closest('.field');
    consentField.classList.toggle('invalid', !form.consent.checked);
    if (!UI.validateForm(form) || !form.consent.checked) return;
    if (form.website.value) return; // bot
    const btn = $('button[type=submit]', form);
    UI.setBusy(btn, true, 'Sending…');
    try {
      await Store.sendMessage({
        name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(),
        topic: form.topic.value, subject: form.subject.value.trim(), bookingRef: form.bookingRef.value.trim(), message: form.message.value.trim()
      });
      const first = esc(form.name.value.trim().split(' ')[0]);
      form.reset();
      if (user) { form.name.value = user.name; form.email.value = user.email; }
      $('[data-msg]', form).innerHTML = `<p class="alert alert-success"><ion-icon name="checkmark-circle"></ion-icon>Thanks ${first}! Your message is on its way — we'll reply within one business day.</p>`;
    } catch (err) {
      $('[data-msg]', form).innerHTML = `<p class="alert alert-danger"><ion-icon name="alert-circle"></ion-icon>Sorry, that didn't send (${esc(err.message)}). Please email us at ${esc(CFG.email)}.</p>`;
    } finally { UI.setBusy(btn, false); }
  });
});
