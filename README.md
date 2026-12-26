# Carpet-cleaning web app

This repository root is the Next.js app. It is scaffolded locally at
`business/carpet-cleaner/app/`.

## Current status

Phase 2 scaffold:

- Next.js 16 App Router, TypeScript, Tailwind CSS 4, ESLint
- Supabase, Resend, Mapbox, Zod, Luxon dependencies installed
- Placeholder landing, booking shell, owner shell, and health endpoint
- No secrets committed; all unknown business facts remain bracketed placeholders

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev -- -p 3100
```

Open `http://localhost:3100`. Health check: `http://localhost:3100/api/health`.

## Environment variables

| Variable | Where to get it | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Local URL or Vercel deployment URL | Links in emails and redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project Settings → API | Supabase client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project Settings → API | Browser-safe Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project Settings → API | Server-only DB and Realtime operations |
| `RESEND_API_KEY` | Resend → API Keys | Transactional email |
| `EMAIL_FROM` | Verified sender in Resend → Domains | Confirmation and status emails |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Mapbox → Access Tokens | Map rendering, URL-restricted |
| `MAPBOX_SECRET_TOKEN` | Mapbox → Access Tokens | Server geocoding and Directions |
| `CRON_SECRET` | Generate a long random string | Protects cleanup cron endpoint |

Add each variable in Vercel under **Project Settings → Environment Variables**
for Production, Preview, and Development as appropriate. Never commit `.env.local`.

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
npm run dev
npm run lint
npm run build
npm run start
```
