# DineFlow — by NYM TECH

A unified, responsive restaurant and café management platform combining **POS counter ordering**, a **live Kitchen Display System (KDS)**, **floor & table management**, **QR digital menu ordering**, **staff role switching**, and **revenue analytics** — all running client-side with real-time cross-tab synchronization.

**Live Demo:** [https://nayeem9official.github.io/DineFlow-App/](https://nayeem9official.github.io/DineFlow-App/)

> **Demo Notice:** DineFlow is a simulated SaaS restaurant POS & KDS demo built by **NYM TECH**. All orders, menu items, table layouts, customer records, and staff profiles are stored locally in your browser via `localStorage` with zero external data collection or remote database writes.

---

## Features Overview

### 1. Overview Dashboard & Responsive Activity
- Live KPI cards tracking daily sales, active orders, occupied tables, and key performance metrics.
- Interactive Recharts **AreaChart** with **Week / Month / Year** toggles and ranked **Popular Items**.
- Mobile-first **Recent orders** view that adapts from clean stacked cards on small screens (preventing horizontal clipping of columns like `Dine-in · T06`) to a full tabular layout on `md+` screens.
- One-click **CSV report export**.

### 2. POS Ordering & Order Management
- **New Order Builder (`OrderBuilderModal`)** supporting `Dine-in` (with table assignment), `Takeaway`, and `Delivery` orders across sources (`POS Counter`, `QR Menu`, `Phone`).
- Automatic calculation of subtotal, configurable tax rate, service charge, and discounts.
- Filterable and searchable **Orders** view with status filters, type filters, inline status progression, and CSV export.
- Slide-over **Order Detail Drawer (`OrderDetailDrawer`)** with status controls, payment method selection (`Cash`, `Card`, `bKash / Nagad`, `Unpaid`), printable receipt layout (`@media print`), and order deletion.

### 3. Kitchen Display System (KDS)
- Three-column live kitchen board progressing tickets through **Pending → Preparing → Ready → Completed**.
- Auto-refreshing elapsed ticket timer (ticks every 20 seconds) with **urgent highlighting** for tickets waiting 12+ minutes.
- Toggleable **audio kitchen chime** on incoming cross-tab orders and **Undo last** ticket status reversal.
- Clicking any ticket opens its full details in the inspector drawer.

### 4. Table & Floor Management
- Visual floor grid organized by zones: **Main Hall**, **Window**, and **Patio**.
- Status tracking for **Available**, **Occupied**, and **Reserved** tables, including guest name and reservation time.
- Automatic table occupation on new dine-in orders and automatic release when the last active order for a table is `Completed` or `Cancelled`.
- Table inspector with quick actions to **Create order**, jump to its **Table QR**, view the linked active order, or add/remove tables.

### 5. Menu & Item Management
- Full CRUD for dishes across `Burgers`, `Pizza`, `Salads`, `Wraps`, `Beverages`, and `Desserts`.
- Live **availability toggle** (immediately reflected on the Customer QR Menu), prep time metadata, descriptions, and bundled **photo preset picker**.
- Search, category filters, and popularity counts derived from live order history.

### 6. QR Ordering & Standalone Customer Digital Menu
- Offline QR code generation powered by the `qrcode` library — no third-party QR API required.
- Generates table-specific links (`?view=order&table=<code>`) with **printable table tent previews**, PNG download, one-click link copy, and live customer menu preview.
- Standalone **Customer Menu (`CustomerMenuView`)** featuring an editorial hero banner, category tabs, dish search, slide-over shopping cart, checkout flow, and a live order status tracker.
- Orders placed from a QR customer menu tab immediately appear in **Orders**, **Overview**, and the **Kitchen Display** tab in the same browser.

### 7. Revenue Analytics & Customer Directory
- **Reports view** powered by Recharts:
  - **BarChart** for revenue by menu category.
  - **PieChart** for order channel distribution (`Dine-in`, `Takeaway`, `Delivery`).
  - **Top performing dishes** table and **Payment summary** breakdown.
  - Full sales **CSV export**.
- **Customers view** automatically aggregates repeat guests from order history with order count, total spend, favorite dining type, search, and clickable order history.

### 8. Staff Role Switching & Settings
- **Staff Role Switcher (`StaffSwitchModal`)** for switching between active local profiles (`Admin`, `Kitchen`, `Waiter`, `Cashier`).
- Seeded team directory (`Olive & Oak — Downtown Branch`) with ability to add new staff members and toggle active status in **Settings**.
- Configurable restaurant profile, open/closed store status, currency code/symbol (`BDT` / `৳` by default), tax rate, service charge rate, and kitchen sound preference.
- Data management tools: **Export JSON backup**, **Import JSON backup**, and **Reset demo data**.

### 9. `localStorage` Persistence & Cross-Tab Live Sync
- Full application state persists automatically in `localStorage` under key `dineflow-unified-v1`.
- Real-time cross-tab synchronization via **`BroadcastChannel('dineflow-live-sync')`** with a **`window.storage`** event listener fallback so opening the **Customer Menu** and **Kitchen Display** in separate tabs keeps orders, KPIs, and tables in sync instantaneously.

### 10. Design System & NYM TECH Branding
- Custom **dark olive/emerald** theme with a full **light mode** toggle powered by CSS custom properties (`--df-bg`, `--df-sidebar`, `--df-surface`, `--df-surface-2`, `--df-border`, `--df-text`, `--df-muted`, `--df-accent`).
- Typography pairing: **Manrope** (headings), **DM Sans** (UI/body), and **JetBrains Mono** (tabular numerals, order IDs, timers).
- **Branded NYM TECH footer** featuring:
  - `DineFlow by NYM TECH`
  - **Contact NYM TECH Demo Team** button opening a dark-themed contact modal (`ContactDemoModal`) with one-click email copy and direct `mailto:` link.
  - Bottom legal row (`© 2026 NYM TECH. All rights reserved.`) with interactive **Privacy Policy** and **Terms of Service** modals (`LegalInfoModal`) clearly explaining local browser storage and simulated SaaS behavior.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 (`^19.0.1`) + TypeScript (`^7.0.2`) |
| Build Tool | Vite 8 (`^8.3.0`) + `@vitejs/plugin-react` (`^6.1.1`) |
| Styling | Tailwind CSS v4 (`^4.3.3`) via `@tailwindcss/vite` |
| Charts & Analytics | Recharts (`^3.11.3`) + `react-is` (`^19.3.1`) |
| Icons | Lucide React (`^0.546.0`) |
| QR Generation | `qrcode` (`^1.5.4`) + `@types/qrcode` |
| State & Sync | Custom React hook store + `localStorage` + `BroadcastChannel` API |
| CI/CD Hosting | GitHub Actions → GitHub Pages (`actions/deploy-pages@v4`) |

> **Seed Data:** Pre-loaded for *Olive & Oak (Downtown Branch)* with **10 menu items** (5 ES-imported dish photos + editorial fallbacks), **16 dining tables**, **12 sample orders** across every lifecycle status, and **4 staff profiles**.

---

## Folder Structure

```text
DineFlow-App/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Pages CI/CD pipeline (Node 22 + legacy peer deps)
├── index.html                      # Entry HTML, meta/OG tags, Google Fonts
├── metadata.json                   # App name & description metadata
├── package.json                    # Scripts and dependencies
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite config with conditional GitHub Pages base path
└── src/
    ├── main.tsx                    # React root mount
    ├── App.tsx                     # Root view routing (?view=order&table=...), modals, toasts
    ├── index.css                   # Tailwind v4 setup, theme CSS variables, print styles
    ├── assets/
    │   └── images/                 # Bundled editorial hero & dish photography (ES-imported)
    │       ├── hero_dining_spread_1798206540861.jpg
    │       ├── dish_beef_burger_1798206541893.jpg
    │       ├── dish_margherita_pizza_1798206542017.jpg
    │       ├── dish_pepperoni_pizza_1798206544907.jpg
    │       ├── dish_garden_salad_1798206543328.jpg
    │       └── dish_caramel_latte_1798206543213.jpg
    ├── types/
    │   └── dineflow.ts             # Shared TypeScript interfaces & union types
    ├── data/
    │   └── seedData.ts             # Olive & Oak initial menu, tables, staff, orders, settings
    ├── lib/
    │   └── format.ts               # Money, date/elapsed timers, CSV/file helpers, chime audio
    ├── store/
    │   └── useDineFlowStore.ts     # Centralized state, CRUD, localStorage & BroadcastChannel sync
    └── components/
        ├── layout/
        │   └── AppShell.tsx        # Responsive sidebar, top bar, theme toggle, NYM TECH footer
        ├── ui/
        │   ├── DishThumbnail.tsx   # Image thumbnail with styled fallback
        │   ├── StatusLabel.tsx     # Unboxed semantic status labels
        │   └── Toast.tsx           # Toast notification stack
        ├── modals/
        │   ├── OrderBuilderModal.tsx   # POS counter order creation modal
        │   ├── OrderDetailDrawer.tsx   # Order inspector, payment selector & printable receipt
        │   ├── StaffSwitchModal.tsx    # Local staff role switcher
        │   ├── ContactDemoModal.tsx    # NYM TECH demo inquiry & copyable email modal
        │   └── LegalInfoModal.tsx      # Privacy Policy & Terms of Service tabbed modal
        └── views/
            ├── OverviewView.tsx        # KPIs, trend AreaChart, popular items, responsive orders
            ├── OrdersView.tsx          # Searchable order list & inline status workflow
            ├── KitchenView.tsx         # 3-column KDS with timers, urgent alerts & undo
            ├── TablesView.tsx          # Zone floor grid, reservations & table inspector
            ├── MenuView.tsx            # Menu CRUD, availability toggles & photo presets
            ├── QrOrderingView.tsx      # Offline QR generator & printable table tents
            ├── CustomerMenuView.tsx    # Standalone customer ordering storefront (?view=order)
            ├── CustomersView.tsx       # Aggregated guest directory & order history
            ├── ReportsView.tsx         # Category BarChart, channel PieChart & payment summary
            └── SettingsView.tsx        # Store profile, tax/currency, staff CRUD, JSON backup
```

---

## Local Setup & Development

### Prerequisites
- **Node.js** `22.x` (matches the GitHub Actions workflow)
- **npm** (or Bun)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Nayeem9official/DineFlow-App.git
cd DineFlow-App

# 2. Install dependencies
npm install
```

> If you encounter peer dependency resolution warnings with npm (e.g., Vite/esbuild or Recharts), run:
> ```bash
> npm install --legacy-peer-deps
> ```

### Running Locally

```bash
# Start the development server (http://localhost:3000)
npm run dev
```

### Other Available Scripts

```bash
# Type-check with TypeScript
npm run lint

# Build production bundle into dist/
npm run build

# Preview the production build locally
npm run preview

# Clean build artifacts
npm run clean
```

### Testing Cross-Tab Live Sync
1. Open the dashboard at `http://localhost:3000`.
2. Navigate to **Kitchen display** (or keep **Overview** open).
3. In another tab, open `http://localhost:3000/?view=order&table=T06` (or click **Customer menu** from the sidebar).
4. Place an order from the customer menu — the ticket appears live in the admin & kitchen tabs with a chime alert.

---

## Deployment (GitHub Pages)

This repository is pre-configured for automated deployment to **GitHub Pages**:

- `vite.config.ts` sets `base: process.env.GITHUB_ACTIONS ? '/DineFlow-App/' : '/'` so ES-imported images and assets resolve cleanly under the repository subpath.
- `.github/workflows/deploy.yml` runs on every push to `main` (and supports manual `workflow_dispatch`), builds with Node `22` and `npm install --legacy-peer-deps`, and publishes `./dist` via `actions/deploy-pages@v4`.
- Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** in your repository settings.

---

## Custom Solutions — NYM TECH

Want a custom restaurant POS & kitchen display system for your business? We can tailor and scale **DineFlow** with cloud database sync, role-based authentication, thermal printer support, and payment gateway integrations to match your exact requirements. — **NYM TECH**

- **Direct Email:** [nymtech.official@gmail.com](mailto:nymtech.official@gmail.com)
- **In-App Contact:** Click **Contact NYM TECH Demo Team** in the DineFlow footer for one-click email copying and direct mail launch.

---

© 2026 **NYM TECH**. All rights reserved.
