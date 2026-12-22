# CaterPro Client (`caterpro-client`)

Next.js App Router + TypeScript + BetterAuth frontend for the **CaterPro** multi-vendor catering marketplace.

## Features
- **BetterAuth Integration:** Email/password auth with MongoDB Atlas adapter, `jwt` plugin, and Next.js cookie proxy guard (`src/proxy.ts`).
- **Public Marketplace:** Editorial landing page, advanced search/filter/sort/pagination (`/packages`), package detail view with course-grouped embedded menus and verified reviews (`/packages/[id]`), and grounded **CaterPro Assistant** (`/assistant`).
- **Role-Based Dashboards:**
  - **Customer:** Analytics overview, booking lifecycle stepper, Pending cancellation, post-completion SSLCommerz checkout, and verified review submission.
  - **Manager:** Revenue & popularity analytics, package + embedded menu builder with Cloudinary uploads, booking request decisions, event execution board, and read-only verified revenue ledger.
  - **Admin:** Platform analytics, user & manager authorization, category CRUD, package moderation, booking oversight, transaction ledger, and audit log viewer.

## Setup
1. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_APP_URL`.
2. Install dependencies & run dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Verify production build & lint:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
