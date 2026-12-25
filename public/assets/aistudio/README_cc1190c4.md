# DineFlow — Phase 1 + Phase 2

Premium restaurant operations dashboard and customer QR ordering prototype by NYM TECH.

## Phase 2 added
- `order.html`: responsive customer-facing digital menu.
- Category filters and menu search.
- Add-to-cart, quantity controls, subtotal and checkout form.
- Dine-in / takeaway selection and optional table prefill using `?table=T04`.
- Demo order confirmation and local browser storage (`dineflow-demo-orders`).
- `qr-ordering.html`: admin QR generator with table selection, copy link and PNG download.
- Navigation link to QR ordering added to the admin pages.

## Run
Open `DineFlow/index.html` for the admin dashboard. Open `DineFlow/qr-ordering.html` to generate table QR codes, or `DineFlow/order.html` to preview the customer ordering experience. A local static server is recommended. QR generation uses QRCode.js from a CDN and therefore requires internet access.

## Important demo / production boundary
This build is a frontend prototype. Customer orders are saved only in the same browser's local storage and are **not** sent to the admin dashboard, kitchen display, or a server. No Firebase project is connected in the supplied Phase 1 files. Before live use, implement Firebase Authentication and secure Firestore writes, server-side validation, role-based access, trusted price calculation, order status synchronization, and restrictive security rules. Do not treat browser local storage as an authoritative order database. Payment processing is not implemented.

## Files
- `css/style.css` — Phase 1 admin design system
- `css/customer.css` — Phase 2 customer ordering styles
- `css/qr.css` — Phase 2 QR generator styles
- `js/app.js` — Phase 1 admin interactions
- `js/customer.js` — Phase 2 customer menu/cart/checkout demo
- `js/qr.js` — Phase 2 table QR generator

POWERED BY NYM TECH
