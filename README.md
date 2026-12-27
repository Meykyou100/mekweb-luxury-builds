# MekWeb Agency

Website of [MekWeb Agency](https://www.mekwebagency.com), a web agency in Rabat.
Built with React, TypeScript and Vite, hosted on Vercel.

The private admin (`/admin`: requests and quotes) and its setup are described in [docs/ADMIN.md](docs/ADMIN.md).
The first version was removed on 25 December 2026; its code is in the Git history up to `ae05844`.

## Set up a computer

You need Git and Node 24 (see `.nvmrc`).

```bash
git clone https://github.com/Meykyou100/mekweb-luxury-builds.git
cd mekweb-luxury-builds
npm ci
npm run dev        # http://localhost:8080
```

The website runs without any configuration. Optional settings are listed in `.env.example`;
put them in `.env.local`, which is never committed.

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
| `supabase/` | Optional newsletter table |
| `public/` | Images, logos and other static files |
| `scripts/` | Build step that writes one HTML file per page |
| `docs/` | Setup guides |
| `.agents/` | Instructions for AI coding assistants |

Website texts, services and prices are in `src/site/content/site.ts`.
The page where a visitor sees their own future site (`/apercu`) is in `src/site/content/apercu.ts` (trades, colours, link) and `src/site/components/SitePreview.tsx` (the six example sites).

`npm run build` prerenders every page listed in `public/sitemap.xml`, so Google and AI assistants
can read them without JavaScript. To add a page: add its route in `src/site/App.tsx` **and** its URL in the sitemap.

## Documentation

- [Newsletter setup](docs/NEWSLETTER-SETUP.md): optional, not currently used by the website
