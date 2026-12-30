# Print Studio

A student-run campus print, stationery, and personal care storefront built with **React (Vite)**, **Tailwind CSS**, **Supabase**, and **Vercel Serverless Functions** with **Twilio WhatsApp Sandbox** order confirmations.

---

## Features

- **Document Printing (`/print`)** — Configure B&W / Color, single / double-sided, pages, and copies (minimum 20 total pages) with automatic pricing and cart integration.
- **Stationery & Gear (`/calculators`, `/registers`)** — Scientific calculators and college registers with quantity selection.
- **Premium Care (`/premium`)** — Personal care, skincare, hair care, and beauty catalog with search, category filters, cart integration, and direct WhatsApp ordering.
- **Campus Distributor / Referral Program (`/partner`)** — Capped at 75 partners, 6-character referral codes, live earnings tracker (pending vs. lifetime), and WhatsApp share/claim links.
- **Order Cutoff Banner** — Floating IST (`Asia/Kolkata`) notice: orders placed before **8:00 AM IST** are processed the same day, otherwise the next working day.
- **Cart & Checkout (`/cart`)** — Validates referral codes, prevents duplicate active orders per roll number, writes orders to Supabase, and triggers a post-order **WhatsApp confirmation + UPI payment details** via `/api/send-whatsapp`.
- **Order Tracking (`/track`)** — Real-time status lookup by Roll Number (`Pending`, `Accepted`, `Printed`, `Out for Delivery`, `Completed`, `Rejected`).
- **Admin Dashboard (`/admin`)** — Authenticated Supabase portal to manage orders, update statuses, auto-credit referral commissions, and settle distributor payouts.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router 6, Tailwind CSS 3, Lucide Icons, Vercel Analytics
- **Database & Auth:** Supabase (`orders` & `distributors` tables with RLS)
- **Serverless API:** Vercel Functions (`api/send-whatsapp.js`, Node.js runtime)
- **Messaging:** Twilio WhatsApp Sandbox REST API (zero extra SDK dependencies)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   - `src/supabaseClient.js` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` strictly from environment variables (no hardcoded fallbacks).
   - For local testing of the `/api/send-whatsapp` serverless function, run `vercel dev` instead of `npm run dev`.

3. **Run the dev server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Security & `.env.local` Handling

- `.env` and `.env.*` are **ignored in `.gitignore`** (only `.env.example` with placeholders is tracked).
- `.env.local` has been **untracked from Git** (`git rm --cached .env.local`) while staying intact on your local machine.
- **Never prefix secret credentials with `VITE_`** — Vite embeds every `VITE_*` variable into the public browser bundle.
  - Safe for frontend (`VITE_*`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_TWILIO_SANDBOX_NUMBER`, `VITE_TWILIO_SANDBOX_JOIN_CODE`.
  - Server-only (Vercel Environment Variables / **Secret** type): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `UPI_ID`, `UPI_PAYEE_NAME`, `TWILIO_SANDBOX_JOIN_CODE`, `APP_URL`.
- If any private key was ever committed in earlier Git history before untracking `.env.local`, rotate that key immediately.

---

## Database Setup (Supabase SQL Editor)

Run the SQL scripts in order on a fresh database (or run `update_schema.sql` to update an existing `orders` table):

1. `supabase.sql` — Creates the `orders` table and initial RLS policies.
2. `update_schema.sql` — Updates `orders_status_check` (including `'Out for Delivery'`), adds `item_type`, `item_details`, and `total_price` safely with `IF NOT EXISTS`, and relaxes print-only `NOT NULL` constraints.
3. `supabase_referral.sql` — Creates the `distributors` table, referral tracking columns on `orders`, and distributor RLS policies.

---

## Environment Variables Reference

See [.env.example](.env.example) for the full template.

| Variable | Scope | Type | Description |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Frontend | Config / Sensitive | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Config / Sensitive | Supabase public anon key |
| `TWILIO_ACCOUNT_SID` | Server (`/api`) | **Secret** | Twilio Account SID (`AC...`) |
| `TWILIO_AUTH_TOKEN` | Server (`/api`) | **Secret** | Twilio Auth Token |
| `TWILIO_WHATSAPP_FROM` | Server (`/api`) | Config | Twilio WhatsApp Sandbox sender number |
| `UPI_ID` | Server (`/api`) | Config | UPI ID sent in order confirmation messages |
| `UPI_PAYEE_NAME` | Server (`/api`) | Config | Display name shown next to the UPI ID |
| `TWILIO_SANDBOX_JOIN_CODE` | Server (`/api`) | Config | Optional `join <word-word>` phrase for error guidance |
| `VITE_TWILIO_SANDBOX_NUMBER` | Frontend | Config | Optional sandbox number for checkout opt-in link |
| `VITE_TWILIO_SANDBOX_JOIN_CODE` | Frontend | Config | Optional `join <word-word>` phrase for checkout opt-in link |
| `APP_URL` | Server (`/api`) | Config | Canonical live URL for the `/track` link in messages |

---

## Twilio WhatsApp Sandbox Notes

- In the **Twilio WhatsApp Sandbox**, every recipient phone number must send your sandbox join phrase (`join <word-word>`) to the sandbox WhatsApp number before Twilio can deliver messages to them (otherwise Twilio returns error `63015` / `63016`).
- `POST /api/send-whatsapp` runs **strictly after** an order is saved to Supabase. If Twilio isn't configured or the user hasn't joined the sandbox yet, the order still succeeds and the confirmation screen displays clear feedback.
- After adding or changing any environment variable in Vercel, trigger a **new deployment** so the updated values take effect.
