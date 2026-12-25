# Admin (`/admin`)

Private page with two screens: **Demandes** (everything sent from `/contact` and `/devis`, with status and notes) and **Devis** (quotes, saved and exported as PDF).

Until the database is connected, `/admin` says so and the public forms send through WhatsApp / e-mail.

## Connect it (once)

1. **Supabase** → the project → *SQL Editor*: paste `supabase/schema.sql`, run it. All its names start with `site_`, so older tables stay as they are.
2. *Authentication → Users → Add user*: your e-mail and a strong password (skip this if the account already exists). Then, in *SQL Editor*, with the same e-mail:
   ```sql
   insert into public.site_admins select id from auth.users where email = 'YOUR-EMAIL';
   ```
3. *Authentication → Sign In / Providers*: turn off "Allow new users to sign up".
4. **Vercel** → project → *Settings → Environment Variables* (Production): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (the secret one **never** goes in a file, a message or a `VITE_` variable). Publish again after changing one.
5. **Resend** (optional): `RESEND_API_KEY` and `NOTIFY_EMAIL` send an e-mail for each request. Without a verified domain, Resend only writes to the address of its own account.

On the free plan, Supabase pauses a project after a week without activity, and allows two running projects per person. A daily visit (`crons` in `vercel.json`) keeps this one active. If it is paused anyway, the forms go back to WhatsApp / e-mail by themselves; open the Supabase dashboard to wake it up.

## How it is protected

- The database gives nothing to visitors. Only accounts in `public.site_admins` can read or change requests and quotes.
- `api/requests.ts` checks every field, accepts only this website, ignores robots that fill the hidden field, and stops after 5 requests per hour from one connection (it stores a hash, not the IP address).

## Change things

- Days open for calls, moments, call types: `src/site/integrations/booking.ts`
- Prices offered in the quote editor, contact details, legal numbers (ICE, RC…): `src/site/content/site.ts`
- Try it locally with invented data: `npm run dev`, then `/admin` (nothing is saved).
