# Williams Carpet Cleaning — website

Marketing site, online booking requests, and owner dashboard for **Williams
Carpet Cleaning** (Austin, TX).

This repository root is the Next.js app.

## What's in here

- **Home** (`/`) — services, transparent pricing and add-ons, how it works,
  service area with an interactive MapLibre map (free OpenFreeMap tiles, no API
  token), FAQ, contact details, and LocalBusiness JSON-LD.
- **Book** (`/book`) — single-page booking request: service, rooms, add-ons,
  date, 2-hour arrival window (live availability), contact details, and a
  live estimate. Submitting creates a **pending request** (no payment); the
  owner confirms or declines it. All prices are recomputed on the server.
- **Owner dashboard** (`/owner`) — Supabase Auth email + password sign-in.
  Stats, Pending / Upcoming / History / All tabs, Confirm / Decline /
  Complete / Cancel actions, and a blocked dates & times manager.
- **Privacy** (`/privacy`) and **Terms** (`/terms`) — drafted policies. Have
  them reviewed before relying on them as legal advice.
- **APIs** — `GET /api/availability?date=YYYY-MM-DD`, `POST /api/bookings`,
  `GET /api/health`.

If Supabase env vars are missing, `/book` shows a "call or email us" panel and
`/owner` explains that the dashboard isn't connected yet. If
`RESEND_API_KEY` is missing, emails are skipped and logged instead of failing.

## Business facts

All business facts, prices, add-ons, payment terms, and the covered ZIP code
list live in `src/lib/business.ts`. Update them there — the home page, booking
flow, emails, and JSON-LD read from that file.

- Phone: (512) 739-1534 · Email: williamscarpetcleaningatx@gmail.com
- Hours: 7:00 AM – 12:00 AM (midnight), every day, Central Time
- Service area: 15-mile radius around 78723, Austin, TX (43 ZIP codes derived
  from 2023 Census ZCTA centroids within 15 miles)
- Payment terms: `business.paymentTerms` in `src/lib/business.ts`
- No SMS/text messaging

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in values (see below)
npm run dev -- -p 3100
```

Open `http://localhost:3100`. Health check: `http://localhost:3100/api/health`.

### Local Supabase (optional, for testing booking + owner dashboard)

With Docker running and the Supabase CLI installed:

```bash
supabase start
supabase db reset          # applies supabase/migrations + seed
supabase status -o env     # prints API URL, anon key, service_role key
```

Put those values in `.env.local`, run `npm run create-owner -- --password "…"`
to create the owner auth user, and sign in at `/owner/login`.

Local Studio: `http://127.0.0.1:54323` · Mailpit (catches auth emails):
`http://127.0.0.1:54324`.

## Setting up the hosted backend

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, paste and run
   [`supabase/migrations/20261226000000_create_bookings.sql`](supabase/migrations/20261226000000_create_bookings.sql).
   It creates the `booking_status` enum, `bookings`, `availability_blocks`,
   `owners` (seeded with `williams.devante05@gmail.com`), RLS policies, and the
   unique index that allows only one active booking per arrival window.
3. In **Authentication → Sign In / Providers**, turn **off** "Allow new users to
   sign up" so nobody can create an account.
4. In **Project Settings → API**, copy the Project URL, the `anon`
   (publishable) key, and the `service_role` (secret) key.
5. Add them to Vercel (see env table) and/or `.env.local`, then run
   `npm run create-owner -- --password "your-strong-password"` to create the
   owner login user. (You can also create the user manually in
   **Authentication → Users → Add user** with "Auto Confirm User" enabled.)

### 2. Resend (booking emails)

1. Create an API key at [resend.com/api-keys](https://resend.com/api-keys).
2. To send from your own domain, verify it under **Domains** and set
   `EMAIL_FROM="Williams Carpet Cleaning <bookings@yourdomain.com>"`. Until a
   domain is verified you can use `onboarding@resend.dev` as the sender, but
   Resend only delivers that to your own Resend account email.
3. Without `RESEND_API_KEY`, bookings still save and the owner dashboard still
   works — emails are just skipped and logged.

### Environment variables

| Variable | Where to get it | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3100` locally, or your production URL | Links in emails and metadata |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | Supabase client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API | Owner sign-in (browser-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API | Server-only booking writes (bypasses RLS — never expose) |
| `RESEND_API_KEY` | Resend → API Keys | Customer + owner emails |
| `EMAIL_FROM` | Resend verified sender | From address on emails (defaults to `onboarding@resend.dev`) |
| `BOOKING_NOTIFICATION_EMAIL` | Your inbox | Where new booking requests are emailed (defaults to the owner email) |
| `OWNER_EMAIL` | Optional | Only used by `npm run create-owner` (defaults to `williams.devante05@gmail.com`) |

Add each variable in Vercel under **Project Settings → Environment Variables**
for Production, Preview, and Development as appropriate. Never commit
`.env.local`.

### Changing the owner email

The owner email is stored in two places, and both must match:

1. `public.owners` in Supabase (run
   `insert into public.owners (email) values ('new@example.com'); delete from public.owners where email = 'williams.devante05@gmail.com';`
   and create the matching auth user with `npm run create-owner -- --email new@example.com`).
2. `OWNER_EMAIL` in `src/lib/owner.ts`.

Bookings and availability blocks are protected by row level security: only a
signed-in user whose email is in `public.owners` can read or update them.
Public booking submissions go through the Next.js server with the
`service_role` key.

## Booking rules (implemented in `src/lib/booking.ts` + `src/lib/bookings.ts`)

- Services: Standard Room Cleaning $55/room, Deep-Soil Cleaning $75/room (both
  3-room minimum, max 12 rooms), Whole-Home Package $325 flat for up to 6 rooms.
- Add-ons: pet urine/odor treatment $35/room (max 10), spot/stain treatment
  $25/area (max 20), stairs $45/flight (max 6), hallway $30 (max 6), walk-in
  closet $20 (max 6).
- Arrival windows start at 7, 9, 11 AM, 1, 3, 5, 7, 9 PM Central — each slot is
  a 2-hour window, and the last one ends by the midnight close.
- Bookings open 60 days ahead and close 60 minutes before the window starts.
  Everything is computed in `America/Chicago` time.
- One active (pending or confirmed) booking per window, enforced in the
  database. Declined/cancelled bookings free the window.
- Max 8 active-in-a-day requests per email address per 24 hours.
- ZIP code must be on the 43-ZIP service-area list.
- The server never trusts client prices — `computeQuote` recalculates totals.
- Each request gets a reference like `WCC-7KQ2MX`.

## Vercel

Because this folder is the repository root:

- **Root Directory:** `.` (do not change)
- **Build Command:** `npm run build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`
- **Framework:** Next.js

Preview deployments run on every push. Production promotion requires explicit
approval.

## Commands

```bash
npm run dev             # local dev server
npm run lint            # ESLint
npm run build           # production build
npm run start           # serve production build
npm run create-owner    # create / reset the owner's Supabase Auth user
```

## Notes

- `robots` is set to `noindex, nofollow` in `src/app/layout.tsx` (staging).
- `src/proxy.ts` refreshes the Supabase session cookies on `/owner/*` requests.
- The service-area map uses MapLibre GL with OpenFreeMap tiles
  (`https://tiles.openfreemap.org/styles/liberty`) — free, no token required.
  If WebGL or the tile host is unavailable, a text fallback is shown.
- MapLibre's web worker is served from `public/maplibre/maplibre-gl-worker.mjs`
  (Turbopack doesn't emit the worker chunk). After upgrading `maplibre-gl`, copy
  the new worker over:
  `cp node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs public/maplibre/maplibre-gl-worker.mjs`.
