# Admin (`/admin`)

Private page with two screens: **Demandes** (everything sent from `/contact` and `/devis`, with status and notes) and **Devis** (quotes, saved and exported as PDF).

Until the database is connected, `/admin` says so and the public forms send through WhatsApp / e-mail.

## Connect it (once)

1. **Supabase** (free plan): create a project, open *SQL Editor*, paste `supabase/schema.sql`, run it.
2. *Authentication → Users → Add user*: your e-mail and a strong password. Then, in *SQL Editor*, with the same e-mail:
   ```sql
   insert into public.admins select id from auth.users where email = 'YOUR-EMAIL';
   ```
3. *Authentication → Sign In / Providers*: turn off "Allow new users to sign up".
4. **Resend** (optional, free plan): create an API key to receive an e-mail for each request. Sign up with the address that must receive them: without a verified domain, Resend only writes to that address.
5. **Vercel** → project → *Settings → Environment Variables* (Production):

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Project URL |
   | `VITE_SUPABASE_ANON_KEY` | publishable (or anon) key |
   | `SUPABASE_SERVICE_ROLE_KEY` | secret (or service_role) key. **Never** in a file, a message or a `VITE_` variable |
   | `RESEND_API_KEY`, `NOTIFY_EMAIL` | optional |

6. Publish again: the `VITE_` values are written into the site while it is built.

## How it is protected

- The database gives nothing to visitors. Only accounts in `public.admins` can read or change requests and quotes.
- `api/requests.ts` checks every field, accepts only this website, ignores robots that fill the hidden field, and stops after 5 requests per hour from one connection (it stores a hash, not the IP address).

## Change things

- Days open for calls, moments, call types: `src/site/integrations/booking.ts`
- Prices offered in the quote editor, contact details, legal numbers (ICE, RC…): `src/site/content/site.ts`
- Try it locally with invented data: `npm run dev`, then `/admin` (nothing is saved).
