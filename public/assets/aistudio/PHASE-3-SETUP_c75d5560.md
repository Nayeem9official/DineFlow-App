# DineFlow Phase 3 — Firebase Live Orders Setup

## What Phase 3 adds
- Customer QR checkout submits orders to Cloud Firestore when Firebase is configured.
- Admin Orders page listens for new orders in real time.
- Kitchen Display listens for the same queue and can move tickets Pending → Preparing → Ready → Completed.
- Staff email/password sign-in with an active staff allowlist document.
- Firestore rules are included in `firestore.rules`.

## 1. Create and configure Firebase
1. Create a Firebase project and register a Web App.
2. Enable **Authentication → Email/Password**.
3. Create **Firestore Database**.
4. Copy the Web App config into `js/firebase-config.js`, replacing every `YOUR_...` value. Web API keys identify the project; never add service-account private keys to frontend files.
5. In Firebase Console → Firestore → Rules, publish `firestore.rules`.
6. In Authentication, create each staff account. Then create `staff/{AUTH_UID}` in Firestore with fields `{ active: true, name: "Staff Name", role: "admin" }`. Use the exact Authentication UID. Staff documents must be provisioned by a trusted project owner; client writes are denied.
7. Host the site over HTTPS (GitHub Pages is HTTPS) or use Firebase Hosting.

## 2. Test
1. Open `order.html`, add menu items, and submit a customer order.
2. Sign in at `admin-login.html` using an authorized staff account.
3. Open `orders.html` and `kitchen.html` in separate tabs/devices. New tickets should appear live.
4. Update a ticket in Kitchen and confirm its status changes in Orders.

## Important production limitations
- The current customer menu and prices are still sample data embedded in `js/customer.js`. `estimatedTotal` is customer-submitted and **must not be treated as a trusted payable amount**. Staff must verify the amount. Before taking real payments, move menu/price lookup and total calculation to a trusted Cloud Function or backend, and store canonical menu item IDs/quantities only from the customer.
- This build does not process payments, send SMS, provide delivery dispatch, or implement a full menu editor sync.
- The public order-create rule applies basic shape/size checks, but does not prevent spam or prove prices. Add App Check, rate limiting/abuse controls, and a trusted order-creation endpoint before public launch.
- Firestore rules protect staff reads and status changes. Test rules in the Firebase Emulator before production. Never publish service-account credentials.
