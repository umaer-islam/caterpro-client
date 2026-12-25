# CaterPro – Catering Service Management Platform (`caterpro-client`)

## Purpose
Booking catering services for weddings, birthdays, corporate events, family gatherings, and outdoor celebrations is often fragmented across disconnected calls, chats, and spreadsheets. Customers struggle to compare fixed prices and track event readiness, while catering businesses need a single workspace to run packages, menus, schedules, and payments.

**CaterPro** solves this with a centralized, multi-vendor catering service management platform. Customers discover and compare fixed per-person packages, submit structured event booking requests, follow live kitchen milestones, pay securely online **only after service completion** via SSLCommerz, and leave verified reviews. Catering Managers run their packages, embedded course menus, booking approvals, event execution, and verified revenue ledgers, while Administrators govern the entire platform with live analytics, complaint escalation, newsletter subscribers, and immutable audit logs.

## Live URLs & Repositories
- **Live Frontend (Vercel):** https://caterpro23.vercel.app
- **Live Backend API (Render):** https://caterpro-server-iut4.onrender.com
- **API Health Check:** https://caterpro-server-iut4.onrender.com/api/health
- **Client Repository:** https://github.com/umaer-islam/caterpro-client
- **Server Repository:** https://github.com/umaer-islam/caterpro-server

---

## Features by User Role (Ordered Critical → Useful)

### 1. Public / Guest Visitors
1. **[Critical] Secure Authentication & Registration** — Email/password and Google OAuth sign-up/sign-in via BetterAuth + MongoDB adapter, with default `customer` role assignment (self-promotion to Manager or Admin is blocked).
2. **[Critical] Advanced Backend-Powered Package Search & Filtering (`/packages`)** — Keyword search, category filter, min/max per-person BDT price range, price/rating sorting, pagination, and one-click reset powered directly by MongoDB queries.
3. **[Critical] Package Details & Embedded Course Menus (`/packages/[id]`)** — Full menu breakdown grouped by course (`starter`, `main`, `side`, `dessert`, `beverage`), fixed per-person price, guest capacity bounds, dietary tags, custom slugs, and verified customer reviews.
4. **[High] CaterPro AI Assistant (`/assistant` & Floating Chat Head Widget)** — Grounded Gemini AI concierge recommending only real published MongoDB packages for the user's event type, guest count, budget, and dietary needs, with formatted Markdown tables/lists and zero invented prices.
5. **[High] Browser-Local Multi-Thread AI Chat History** — Persists chat sessions strictly in the visitor's browser `localStorage` with sidebar history switching, delete, and clear-all controls (never stored on the server).
6. **[Medium] Editorial Landing Page & Interactive Estimators (`/`)** — Full-bleed tilted portrait package marquee hero, featured live packages, category showcase, live event budget estimator, interactive booking journey timeline, FAQ, and customer reviews.
7. **[Medium] Public Pages & Error Handling** — About Us (`/about`), Contact Us (`/contact`), custom 404 Not Found page, and Unauthorized Access page (`/unauthorized`).
8. **[Useful] Footer Newsletter Subscription** — Validated email signup stored in MongoDB that deduplicates active subscribers and sends a real-time notification to Admins, paired with an interactive WebGL2 `<Threads />` background, live Dhaka clock, and edge-to-edge pointer-lit `CaterPro` wordmark.
9. **[Useful] Theme, Smooth Scroll & Motion Polish** — Light/Dark/System theme toggle, transparent floating navbar, Lenis + GSAP ScrollTrigger smooth scrolling, React Bits / Motion Brew animations, `prefers-reduced-motion` support, and full mobile/tablet/desktop responsiveness.

### 2. Customer (`/dashboard/customer`)
1. **[Critical] Persistent Authenticated Sessions & Role-Gated Routes** — Refreshing any private route preserves the session cleanly without redirecting to `/login`, sending verified EdDSA JWTs on protected API calls.
2. **[Critical] Server-Calculated Event Booking Requests** — Submit event date, time, type, venue address, guest count, and special notes; backend enforces `minGuests`/`maxGuests`, computes `totalAmount = pricePerPerson * guestCount`, and stores an immutable `packageSnapshot`.
3. **[Critical] Pay-After-Completion Full Payment via SSLCommerz** — Unlocks full single-transaction payment **only after** the manager marks the booking `Completed`, with server-side validation, duplicate-payment protection, and a celebratory **Payment Successful** receipt screen (`/dashboard/customer/payments`).
4. **[Critical] Live Booking & Event Progress Tracking (`/dashboard/customer/bookings/[id]`)** — Track exact status progression (`Pending → Confirmed → Preparation → In Progress → Completed`) and view complete menu/price snapshots.
5. **[High] Cancel Pending Booking Requests** — Customers can cancel their own requests strictly while status is `Pending` (with confirmation dialog).
6. **[High] Verified Post-Event Reviews** — Submit one rating and written review per completed booking, updating live package rating aggregates.
7. **[High] Support Tickets & Issue Reporting (`/dashboard/customer/support`)** — Create categorized support tickets or complaints linked to bookings and receive replies from Admin (or the assigned Manager when routed by Admin).
8. **[High] Become a Catering Manager Application (`/dashboard/customer/become-manager`)** — Complete a structured business questionnaire (capacity, experience, specialties, hygiene certification, sample menu) that notifies Admins for approval or rejection with reasoning.
9. **[Medium] Live Notification Alerts (`/dashboard/notifications`)** — 15-second live polling with Web Audio soft bell chime (toggleable mute), interactive Sonner popup toast with `View` action, optional native desktop notifications, dynamic red favicon badge, `(N)` tab title prefix, and `Test Alert` button.
10. **[Medium] Customer Analytics Overview & Shortcuts** — Total bookings, pending, confirmed, completed events, total amount paid, recent bookings table, and `Ctrl/Cmd+K` command palette.
11. **[Useful] Profile & Account Management (`/dashboard/customer/profile`)** — Update display name, contact phone, and profile image via signed Cloudinary upload.

### 3. Catering Manager (`/dashboard/manager`)
1. **[Critical] Package & Embedded Menu CRUD (`/dashboard/manager/packages`)** — Create, edit, publish/archive, and safely delete manager-owned catering packages with custom slugs, Cloudinary cover/gallery images, fixed per-person pricing, guest bounds, and embedded menu items per course (no separate menu route).
2. **[Critical] Booking Request Review (`/dashboard/manager/bookings`)** — View customer inquiries with immutable pricing snapshots and accept (`Confirmed`) or reject (`Rejected`) based on availability. Managers cannot negotiate or alter booked prices.
3. **[Critical] Confirmed Event Execution Workflow (`/dashboard/manager/events`)** — Advance accepted events through `Confirmed → Preparation → In Progress → Completed`, which automatically unlocks the customer's payment option.
4. **[Critical] Read-Only Payment & Revenue Ledger (`/dashboard/manager/payments`, `/revenue`)** — Inspect verified customer transactions, total revenue received, successful transaction counts, and completed events awaiting payment. Managers **cannot** manually mark bookings as `Paid`.
5. **[High] Support Tickets & Escalated Complaints (`/dashboard/manager/support`)** — Submit manager support tickets and respond to customer complaints escalated by Admins, respecting the Admin-selected reply target (**Admin** internal reply or **Customer** direct reply).
6. **[High] MongoDB Aggregation Analytics Overview** — Real-time stats for total packages, booking requests, confirmed/completed events, total revenue, awaiting payment balance, monthly revenue chart, and status distribution.
7. **[Medium] Live Notification Alerts** — Instant sound chime, popup toast, and favicon badge on new bookings, verified payments, reviews, and escalated complaints.
8. **[Useful] Business & Manager Profile (`/dashboard/manager/profile`)** — Update business name, description, phone, address, business image, and personal profile details.

### 4. Administrator (`/dashboard/admin`)
1. **[Critical] Role-Based Governance & User Management (`/dashboard/admin/customers`, `/users`)** — Search registered accounts by name/email, promote/change roles (`customer`, `manager`, `admin`), inspect profiles, and suspend/reactivate accounts (enforced immediately on every API call).
2. **[Critical] Catering Manager Authorization & Application Review (`/dashboard/admin/managers`)** — Review incoming Become-a-Manager questionnaires, approve or reject with an admin message, activate/deactivate manager accounts, and inspect associated packages and bookings.
3. **[Critical] Platform-Wide Booking & Transaction Oversight (`/dashboard/admin/bookings`, `/transactions`)** — Search/filter all bookings by customer, manager, event date, booking status, and payment status; monitor paid, pending, failed, and awaiting-payment transactions and platform revenue.
4. **[Critical] Support Ticket & Complaint Escalation Console (`/dashboard/admin/support`)** — Manage all customer/manager tickets, update status/priority, reply directly, escalate customer complaints to a specific Manager, and control whether the Manager replies to **Admin** or **Customer**.
5. **[Critical] Immutable Administrative Audit Logs (`/dashboard/admin/audit-logs`)** — Filterable ledger tracking sensitive actions across users, categories, packages, bookings, payments, manager applications, support tickets, and newsletter subscribers.
6. **[High] Service Category CRUD (`/dashboard/admin/categories`)** — Create, update, toggle active state, and manage category imagery and descriptions across the platform.
7. **[High] Global Package Moderation (`/dashboard/admin/packages`)** — Search, filter, inspect embedded menus, toggle visibility (`published` / `draft` / `archived`), or remove inappropriate packages platform-wide.
8. **[High] Platform Analytics Dashboard (`/dashboard/admin`)** — Live MongoDB aggregation stats: registered customers, catering managers, packages, total/completed bookings, revenue collection health, awaiting payment balance, monthly verified revenue chart, booking status distribution donut, and top-performing packages leaderboard.
9. **[Medium] Newsletter Subscribers Management (`/dashboard/admin/newsletter`)** — Receives live notifications for footer signups; includes total/active/unsubscribed counts, debounced email search, status filter, unsubscribe/reactivate toggles, delete confirmation, **Copy Active Emails**, and **Export CSV**.
10. **[Useful] Live Notification Alerts & Command Palette** — Real-time sound/toast/favicon alerts for manager applications, support tickets, and newsletter signups, plus `Ctrl/Cmd+K` dashboard navigation shortcuts.

---

## Key Architecture & Security Highlights
- **Zero Client-Side Price Trust:** Booking totals and package snapshots are computed and locked strictly on the Express backend.
- **EdDSA JWKS Authentication:** BetterAuth issues short-lived Ed25519 JWTs verified remotely by the Express API against `/api/auth/jwks` with live MongoDB role and suspension lookups.
- **SSLCommerz Callback Safety:** Strict server-side order validation, duplicate-payment prevention via MongoDB partial unique index, `303 See Other` post-payment redirects, and scoped CORS bypass exclusively for gateway `POST` callbacks.
- **Environment Security:** All database credentials, OAuth secrets, Gemini API keys, SSLCommerz credentials, and Cloudinary secrets are isolated in environment variables (never exposed in client bundles).

---

## NPM Packages Used (`caterpro-client`)

### Production Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `16.5.3` | React App Router framework, Server Components, Route Handlers, and Proxy middleware |
| `react` / `react-dom` | `19.3.1` | Core UI rendering library |
| `better-auth` | `^1.7.31` | Authentication, MongoDB adapter, Google OAuth, and EdDSA JWT/JWKS plugin |
| `@better-auth/infra` | `^0.4.36` | BetterAuth infrastructure integration |
| `mongodb` | `^7.10.1` | MongoDB driver for BetterAuth server-side persistence |
| `framer-motion` | `^15.0.3` | Declarative React animations, shared layout transitions, and scroll-linked effects |
| `motion` | `^15.0.3` | Motion primitives used by Motion Brew and UI components |
| `gsap` / `@gsap/react` | `^3.15.1` / `^2.1.2` | GSAP timeline and ScrollTrigger animations |
| `lenis` | `^1.3.32` | Smooth scrolling synced with GSAP ticker |
| `lucide-react` | `^1.95.0` | Vector icon library across public pages and dashboards |
| `radix-ui` | `^1.9.1` | Accessible headless UI primitives for shadcn/ui components |
| `@radix-ui/react-label` | `^2.1.21` | Accessible form labels |
| `@radix-ui/react-popover` | `^1.4.1` | Popover overlays (date pickers, filters) |
| `@radix-ui/react-select` | `^2.5.1` | Accessible styled select dropdowns |
| `react-day-picker` | `^10.0.3` | Interactive calendar and event date picker |
| `date-fns` | `^4.4.0` | Date formatting and manipulation utilities |
| `next-themes` | `^0.4.6` | Light, Dark, and System theme switching |
| `sonner` | `^2.0.8` | Interactive toast popups for actions and live notification alerts |
| `class-variance-authority` | `^0.7.1` | Variant-driven component styling (shadcn/ui) |
| `clsx` | `^2.1.1` | Conditional class name composition |
| `tailwind-merge` | `^3.7.3` | Conflict-free Tailwind CSS class merging |
| `cn` | `^0.5.2` | Class name helper used by integrated 21st.dev components |

### Development Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `typescript` | `^5` | Static type checking across pages, components, and API client |
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Tailwind CSS v4 styling and Turbopack plugin |
| `eslint` / `eslint-config-next` | `^10` / `16.5.3` | Static linting and Next.js best-practice rules |
| `@types/node`, `@types/react`, `@types/react-dom` | `^20` / `^19` / `^19` | TypeScript type definitions |

---

## Local Development & Verification

1. Copy `.env.example` to `.env` and fill in your values:
   - `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`
   - `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (optional for Google OAuth)
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (optional fallback)
2. Install and run locally:
   ```bash
   npm install
   npm run dev
   ```
3. Verify TypeScript, lint, and production build:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
