# Fly With Me — A Travel Website
A complete static travel site: tour packages, Bali stays, live availability, a full booking flow, customer accounts and an admin dashboard. Plain HTML, CSS and JavaScript, so there's no build step and no dependencies.

![Fly With Me home page](docs/screenshots/home.webp)

## Screenshots

<table>
  <tr>
    <td width="50%"><b>Tour packages</b> — filters, sorting and wishlist<br><img src="docs/screenshots/packages.webp" alt="Tour packages listing with filters"></td>
    <td width="50%"><b>Package details</b> — gallery, itinerary and live booking box<br><img src="docs/screenshots/package-detail.webp" alt="Package detail page"></td>
  </tr>
  <tr>
    <td><b>Stays in Bali</b> — date search with room availability<br><img src="docs/screenshots/stays.webp" alt="Stays page with availability"></td>
    <td><b>Checkout</b> — four-step booking with price summary<br><img src="docs/screenshots/checkout.webp" alt="Checkout page"><br><br><b>Admin dashboard</b> — bookings, catalogue editor, messages<br><img src="docs/screenshots/admin.webp" alt="Admin dashboard"></td>
  </tr>
</table>

<table>
  <tr>
    <td width="25%"><b>Mobile — home</b><br><img src="docs/screenshots/mobile-home.webp" alt="Home page on mobile"></td>
    <td width="25%"><b>Mobile — stay details</b><br><img src="docs/screenshots/mobile-detail.webp" alt="Stay detail page on mobile"></td>
    <td width="50%"><b>Full home page</b><br><a href="docs/screenshots/home-full.webp"><img src="docs/screenshots/home-full.webp" alt="Full-length home page" height="560"></a><br><sub>Click to view full size</sub></td>
  </tr>
</table>

## Run it locally

The pages load data with JavaScript, so serve the folder over HTTP rather than opening the files directly:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

**Demo admin login:** `admin@flywithme.test` / `admin123`. Change or remove it before going live (see `seedDemo()` in `assets/js/store.js`).

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Home: trip search, popular locations, featured packages, gallery lightbox, testimonials |
| `destinations.html` | All destinations, filterable by region |
| `packages.html` | Package listing with search, destination, region, price, duration, rating, style, month and traveller filters, plus sorting (filters are kept in the URL) |
| `stays.html` | Bali hotels, resorts and villas with date search and live room availability |
| `detail.html?type=package\|stay&id=…` | Gallery, itinerary or amenities, inclusions, map, reviews, booking widget, similar trips |
| `checkout.html` | Four steps: trip, traveller details, payment option, confirmation with reference |
| `account.html` | Sign in and register, my bookings (cancel), wishlist, profile, guest booking lookup |
| `admin.html` | Dashboard, bookings (status, search, CSV export), package and stay editor, messages, subscribers, demo reset |
| `about.html`, `contact.html`, `faq.html`, `privacy.html`, `terms.html`, `search.html`, `404.html` | Content and utility pages |

`tourinfo.html` and `booking.html` redirect to `index.html` and `stays.html`, so old links keep working.

## Features

- Header search (also opens with the <kbd>/</kbd> key) across packages, stays, destinations and help pages
- Wishlist (heart on any card), saved per account or per browser
- Currency switcher (USD, CAD, EUR, GBP) and language switcher (English, Spanish, French for the site's menus, buttons and footer) in the footer
- Accessibility: skip link, labelled controls, keyboard support in menus, search, lightbox and tabs; supports reduced-motion settings
- SEO: per-page titles and descriptions, Open Graph tags, structured data (travel agency, trips, lodging, FAQ), `sitemap.xml`, `robots.txt`
- Images converted to WebP (about 15 MB down to about 2.5 MB)

## Project structure

```
assets/
  css/style.css        all styles (blue palette, stays purple accent)
  images/              WebP images + logos
  js/config.js         ← site settings: contact details, API, forms, payments, currencies
  js/data.js           seed catalogue: destinations, packages, stays, reviews
  js/store.js          data layer (browser storage or your API)
  js/i18n.js           translations for menus, buttons and footer text
  js/ui.js             header/footer, search, wishlist, cards, toasts, lightbox
  js/pages/*.js        one script per page
docs/screenshots/      images used in this README
```

The header and footer are drawn by `ui.js`, so menu links are edited in one place (`NAV` in `ui.js`).

## Demo mode vs going live

Out of the box, bookings, accounts, reviews and messages are stored in the visitor's **browser** (localStorage). That makes the whole site work for demos, but it is **not secure and not shared between visitors**. To go live:

1. **Backend API.** Set `apiBase` in `assets/js/config.js`. `store.js` then calls these REST endpoints instead:
   - `GET /packages`, `/packages/:id`, `/stays`, `/stays/:id`, `/destinations`
   - `PUT|DELETE /packages/:id`, `/stays/:id` (admin)
   - `POST /bookings`, `GET /bookings` (mine), `GET /bookings/lookup?ref=&email=`, `POST /bookings/:id/cancel`
   - `GET /admin/bookings`, `PATCH /admin/bookings/:id`, `GET /admin/messages`, `GET /admin/subscribers`
   - `POST /auth/register`, `/auth/login`, `/auth/logout` (return `{ token, user }`), `PATCH /auth/me`
   - `GET|POST /reviews?item=`, `POST /messages`, `POST /subscribers`

   Availability must be checked on the server too. The browser checks are for display only.
2. **Forms only.** If you just want contact, newsletter and booking emails without a full backend, set `formEndpoint` to a Formspree, Basin or similar URL. Submissions are also POSTed there as JSON.
3. **Payments.** Card payment is disabled (`payments.cardEnabled: false`). To enable it, create a Stripe Checkout session on your server when a booking is made, redirect to it, and mark the booking paid from Stripe's webhook. Never collect card numbers on these pages.
4. **Domain.** Replace `https://www.example.com` in `sitemap.xml` and `robots.txt`, and set `siteUrl` in `config.js`.
5. **Legal.** `privacy.html` and `terms.html` are templates. Have them reviewed for your business.

## Editing content

- **Packages, stays, destinations:** edit `assets/js/data.js`, or use the admin dashboard. In demo mode, admin edits are saved in that browser only.
- **Contact details, social links, currencies, fees:** `assets/js/config.js`
- **Translations:** `assets/js/i18n.js`
- **Colours and spacing:** CSS variables at the top of `assets/css/style.css`
