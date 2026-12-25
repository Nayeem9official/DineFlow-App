# DineFlow — Phase 1 + Phase 2 + Phase 3

Premium restaurant operations dashboard and customer QR ordering prototype by NYM TECH.

## Phase 2 added
- `order.html`: responsive customer-facing digital menu.
- Category filters and menu search.
- Add-to-cart, quantity controls, subtotal and checkout form.
- Dine-in / takeaway selection and optional table prefill using `?table=T04`.
- Demo order confirmation and local browser storage (`dineflow-demo-orders`).
- `qr-ordering.html`: admin QR generator with table selection, copy link and PNG download.
- Navigation link to QR ordering added to the admin pages.

## Phase 3 added
- Firebase Authentication staff sign-in (`admin-login.html`).
- Firestore customer order submission (when configured).
- Real-time Orders page and Kitchen Display listeners.
- Live ticket status workflow: Pending → Preparing → Ready → Completed.
- Firestore security rules and setup guide in `firebase/`.

## Run
Open `DineFlow/index.html` for the admin dashboard. Open `DineFlow/qr-ordering.html` to generate table QR codes, or `DineFlow/order.html` to preview the customer ordering experience. A local static server is recommended. QR generation uses QRCode.js from a CDN and therefore requires internet access.

## Important demo / production boundary
Firebase is not preconfigured. Add your project values in `js/firebase-config.js` and follow `firebase/PHASE-3-SETUP.md`. Without configuration, customer checkout falls back to a clearly labelled local demo and live admin pages will not show sample tickets. The supplied security rules are a starting point and must be tested in the Firebase Emulator. Customer-submitted estimated totals are untrusted; verify prices and use a trusted backend before payment or production launch. Payment processing is not implemented.

## Files
- `css/style.css` — Phase 1 admin design system
- `css/customer.css` — Phase 2 customer ordering styles
- `css/qr.css` — Phase 2 QR generator styles
- `js/app.js` — Phase 1 admin interactions
- `js/customer.js` — Phase 2 customer menu/cart/checkout demo
- `js/qr.js` — Phase 2 table QR generator
- `js/firebase-config.js`, `js/firebase-live.js` — Firebase setup and client bridge
- `js/admin-orders.js`, `js/kitchen-live.js` — real-time staff views

POWERED BY NYM TECH
