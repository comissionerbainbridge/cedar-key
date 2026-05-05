# CatchLedger

CatchLedger v1 is a phone-first trip-to-proof workflow app for charter captains.
It is not a booking engine, CRM, or analytics suite. The first product slice is
authentication and a protected dashboard shell.

## Tranche 1

Implemented foundation:

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase Auth package wiring
- Sign up, sign in, sign out, and forgot password pages
- Auth callback route for Supabase email flows
- Middleware and server-layout protection for `/dashboard`
- Session-aware dashboard shell

Environment setup is documented in `docs/tranche-1-env.md`.

## Getting Started

Run the development server:

```powershell
.\.tools\node-v22.15.0-win-x64\npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.
