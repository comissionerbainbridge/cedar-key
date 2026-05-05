# CatchLedger Tranche 1 Environment

Required local variables:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon public key.
- `NEXT_PUBLIC_SITE_URL`: App origin used for Supabase email redirects. Use `http://localhost:3000` locally.

Do not place the Supabase service-role key in any client-visible environment variable. Tranche 1 only uses the anon key with Supabase Auth.

Supabase dashboard setup needed for full auth verification:

1. Create a Supabase project.
2. Add `http://localhost:3000/auth/callback` to Authentication URL allow-list / redirect URLs.
3. Copy `.env.example` to `.env.local` and fill in the values above.
4. Restart the Next.js dev server after changing `.env.local`.
