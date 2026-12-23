# CaterPro – Catering Service Management Platform (`caterpro-client`)

## Purpose
Booking catering services for weddings, birthdays, corporate meetings, family gatherings, and private events traditionally forces customers to message multiple vendors separately while catering businesses struggle to coordinate inquiries, menus, schedules, and payments across disconnected channels.

**CaterPro** solves this with a centralized multi-vendor catering service management platform where customers discover and compare fixed-price packages, submit structured event booking requests, track live event progress, pay securely online after service completion, and leave verified reviews—while Catering Managers and Administrators manage menus, bookings, events, analytics, and platform governance from dedicated role-based dashboards.

## Live URLs
- **Live Frontend (Vercel):** https://caterpro23.vercel.app
- **Live Backend API (Render):** https://caterpro-server-iut4.onrender.com

## Key Features
- **Authentication & Persistent Sessions:** BetterAuth email/password and Google OAuth sign-in backed by MongoDB Atlas, Ed25519 JWKS JWT issuance for cross-service Express authorization, and server-side session persistence on private route refreshes without login redirects.
- **Marketplace & Advanced Search:** Editorial culinary landing page, MongoDB-backed keyword search, category filtering, min/max per-person budget filters, price/rating sorting, backend pagination, and one-click filter reset (`/packages`).
- **Packages & Embedded Course Menus:** Detailed package pages (`/packages/[id]`) showcasing fixed per-person pricing, guest capacity bounds, course-grouped menu items (`starter`, `main`, `side`, `dessert`, `beverage`), dietary tags, and verified customer reviews.
- **CaterPro AI Assistant:** Grounded Gemini AI concierge (`/assistant`) recommending real published packages based on event type, guest count, budget, and dietary preferences without fabricating prices or availability.
- **Customer Dashboard:** Booking statistics, step-by-step booking lifecycle tracker (`Pending → Confirmed → Preparation → In Progress → Completed`), `Pending` cancellation, post-completion full payment via **SSLCommerz**, payment history, and post-completion review submission.
- **Catering Manager Dashboard:** Revenue and booking analytics, package & embedded menu builder with signed Cloudinary uploads, booking accept/reject workflow, event execution progress board, and read-only verified payment ledger.
- **Admin Dashboard:** Platform-wide analytics, user & manager role/status management, service category CRUD, package moderation, booking oversight, transaction monitoring, and administrative audit logs.

## NPM Packages Used

### Production Dependencies
| Package | Purpose |
| :--- | :--- |
| `next` (`16.5.3`) | React framework with App Router, Server Components, Route Handlers, and Proxy middleware |
| `react` & `react-dom` (`19.3.1`) | Declarative UI component rendering |
| `better-auth` (`^1.7.31`) | Authentication, MongoDB session adapter, Google OAuth provider, and EdDSA JWKS/JWT plugin |
| `@better-auth/infra` (`^0.4.36`) | BetterAuth infrastructure & dashboard telemetry integration |
| `mongodb` (`^7.10.1`) | Official MongoDB Node.js driver for BetterAuth server-side persistence |
| `lucide-react` (`^1.95.0`) | Crisp vector iconography across marketplace and dashboards |
| `clsx` (`^2.1.1`) | Conditional Tailwind CSS class composition |

### Development Dependencies
| Package | Purpose |
| :--- | :--- |
| `typescript` (`^5`) | Static type safety across pages, components, and API client |
| `tailwindcss` & `@tailwindcss/turbopack` (`4.3.3`) | Utility-first styling and responsive design system |
| `eslint` & `eslint-config-next` | Static linting and Next.js code quality rules |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript type definitions |

## Environment Setup & Local Development

1. Copy `.env.example` to `.env` and configure:
   - `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL`
   - `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (optional for local Google OAuth)
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Run typecheck, lint, and production build:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
