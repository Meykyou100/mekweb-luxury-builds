# MekWeb Agency

Website, quotation system and CRM of [MekWeb Agency](https://www.mekwebagency.com), a web agency in Rabat.
Built with React, TypeScript and Vite, with a Supabase backend and hosting on Vercel.

## Set up a computer

You need Git and Node 24 (see `.nvmrc`).

```bash
git clone https://github.com/Meykyou100/mekweb-luxury-builds.git
cd mekweb-luxury-builds
npm ci
npm run dev        # http://localhost:8080
```

The public website runs without any configuration. For the CRM or the API, copy `.env.example`
to `.env.local`, fill it in, and run `npm run dev:api` in a second terminal.
`.env.local` is never committed, so copy it between computers yourself, through a secure channel.

## Working from two computers

`main` is the reference branch.

```bash
git switch main && git pull          # before you start
git switch -c fix/short-name         # work on a branch
git add -A && git commit -m "..."
git push -u origin HEAD              # before you change computer
```

Run `npm ci` again after a pull that changes `package-lock.json`. Use npm only.

## Checks

```bash
npm run typecheck
npm test
npm run build
npm run lint
```

## Release

1. Push your branch. Vercel builds a preview of it.
2. Check the preview.
3. In Vercel, open that deployment and choose **Promote to Production**.
4. Merge the branch into `main`.

Pushing to `main` does not deploy (see `vercel.json`).
To undo a release, use **Instant Rollback** in Vercel.

## Where things are

| Folder | Content |
| --- | --- |
| `src/site/` | Public website: pages, components, content, styles, 3D scenes |
| `src/pages/admin/`, `src/components/` | Private CRM (`/admin`) and shared UI |
| `server/`, `api/` | Quotation and CRM API, and its Vercel entry point |
| `shared/` | Code used by both the browser and the server |
| `supabase/` | Database migrations |
| `public/` | Images, logos and other static files |
| `scripts/` | Build step that writes one HTML file per page |
| `docs/` | Operations and setup guides |
| `.agents/` | Instructions for AI coding assistants |

Website texts, services and prices are in `src/site/content/site.ts`.

`npm run build` prerenders every page listed in `public/sitemap.xml`, so Google and AI assistants
can read them without JavaScript. To add a page: add its route in `src/site/App.tsx` **and** its URL in the sitemap.

## Documentation

- [Platform operations](docs/PLATFORM-OPERATIONS.md): read before configuring or releasing the backend
- [Supabase migration review](docs/SUPABASE-MIGRATION-REVIEW.md)
- [Newsletter setup](docs/NEWSLETTER-SETUP.md): optional, not currently used by the website
