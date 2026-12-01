/**
 * Site configuration — the only file you need to touch to connect real services.
 *
 * Everything works out of the box with browser storage (localStorage) so the site
 * runs as plain static files. When you have a backend, set `apiBase` and the
 * data layer in store.js will call it instead (see README.md for the endpoints).
 */
window.SITE_CONFIG = {
  siteName: 'Fly With Me',
  // Public URL once deployed, used for canonical / share links. Leave '' while developing.
  siteUrl: '',

  // Contact details shown across the site
  phone: '+1 (555) 010-0142',
  phoneHref: '+15550100142',
  email: 'info@flywithme.com',
  address: '1250 Harbor Drive, San Diego, CA 92101',
  social: {
    facebook: 'https://facebook.com/',
    twitter: 'https://twitter.com/',
    youtube: 'https://youtube.com/'
  },

  // Optional: a Formspree / Netlify / Basin style endpoint. When set, contact,
  // newsletter and booking-request forms are ALSO POSTed here as JSON.
  formEndpoint: '',

  // Optional: base URL of your own REST API. Empty = demo mode (browser storage).
  apiBase: '',

  // Payments. Card payments stay disabled until a provider is wired up server-side.
  payments: {
    cardEnabled: false,          // set true once Stripe (or similar) is connected
    depositPercent: 20           // shown on "pay a deposit" option
  },

  // Prices in the catalogue are stored in USD. Rates are indicative only.
  baseCurrency: 'USD',
  currencies: {
    USD: { symbol: '$', rate: 1 },
    CAD: { symbol: 'C$', rate: 1.36 },
    EUR: { symbol: '€', rate: 0.92 },
    GBP: { symbol: '£', rate: 0.79 }
  },

  languages: { en: 'English', es: 'Español', fr: 'Français' },

  // Taxes & fees applied at checkout
  serviceFeePercent: 5,

  // Year shown in the footer copyright line
  copyrightYear: 2024
};
