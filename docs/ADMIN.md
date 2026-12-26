# Admin (`/admin`)

Private page. What each screen does:

- **Accueil**: what is waiting for you, the coming calls, everything that happened on the site, and the numbers of the week.
- **Demandes**: everything sent from `/contact` and `/devis`, with status, notes, the exact hour of the call and a calendar file.
- **Devis**: quotes, saved and exported as PDF.
- **Projets**: every job, typed by hand: price, payments received, what is left, invoices (PDF or photo, private) and notes.
- **Avis**: send a client a personal link, read what they wrote, then publish, hide or answer. Only published reviews show on `/avis`, the home page and `/contact`.
- **Blog**: write, preview and publish articles. They are online within half a minute, no new release needed.
- **Réglages**: notifications, days open for calls, export for Excel.

Until the database is connected, `/admin` says so and the public forms send through WhatsApp / e-mail.

## Notifications

*Réglages → Activer les notifications*, once on each phone or computer. On iPhone, first add the page to the Home Screen from Safari and open it from there. No extra key is needed: the signing key is derived from `SUPABASE_SECRET_KEY`. Signing out turns them off on that device.

## Connect it (once)

1. **Supabase** → the project → *SQL Editor*: paste `supabase/schema.sql`, run it, then the same with `supabase/schema-2.sql` and `supabase/schema-3.sql` (each one only once). All their names start with `site_`, so older tables stay as they are.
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
- Visitors never write in the database themselves: the functions in `api/` check what they send first. What the site shows publicly comes from `api/site.ts` and `api/page.ts`, and only published articles and reviews leave the database.
- A review link works once, and nothing appears before you publish it. A client's own words cannot be edited in the admin.
- Clicks on contact links are counted without anything about the visitor, erased after 90 days, and not counted for browsers that refuse tracking or for the devices where the admin was opened (`api/events.ts`).
- `api/requests.ts` checks every field, accepts only this website, ignores robots that fill the hidden field, and stops after 5 requests per hour from one connection (it stores a hash, not the IP address).

## Change things

- Days open for calls: in the admin, *Réglages*. Moments of the day and call types: `src/site/integrations/booking.ts`
- Prices offered in the quote editor, contact details, legal numbers (ICE, RC…): `src/site/content/site.ts`
- Try it locally with invented data: `npm run dev`, then `/admin` (nothing is saved).

## How the blog is served

`/blog`, `/blog/…`, `/avis` and `/sitemap-blog.xml` are drawn on request by `api/page.ts` with the same React pages as the rest of the site, so Google receives the full text. The build leaves the drawing code in `dist-ssr/` (`scripts/prerender.mjs`), and `vercel.json` gives it to that function.
