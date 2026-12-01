'use strict';

UI.ready.then(() => {
  const { $, $$ } = UI;
  const input = $('[data-faq-search]');
  const items = $$('[data-faq] details');
  const count = $('[data-faq-count]');

  input.addEventListener('input', () => {
    const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach(d => {
      const match = terms.every(tm => d.textContent.toLowerCase().includes(tm));
      d.hidden = !match;
      d.open = !!terms.length && match;
      if (match) shown++;
    });
    $$('[data-faq] .accordion').forEach(acc => {
      const any = [...acc.children].some(d => !d.hidden);
      acc.hidden = !any; acc.previousElementSibling.hidden = !any;
    });
    count.textContent = terms.length ? `${shown} matching question${shown === 1 ? '' : 's'}` : '';
  });

  // FAQ structured data for search engines
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map(d => ({ '@type': 'Question', name: d.querySelector('summary').textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: d.querySelector('.acc-body').textContent.trim() } }))
  });
  document.head.append(ld);
});
