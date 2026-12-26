/**
 * Draws /blog, /blog/:slug, /avis and /sitemap-blog.xml when they are asked for, with what is published
 * in /admin at that moment. Search engines receive the full text, and publishing needs no new release.
 * The addresses are connected in vercel.json ("rewrites"); the drawing code comes from the build (dist-ssr).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { configured } from "../server/lib.js";
import { readContent } from "../server/content.js";

type Render = (template: string, url: string, content?: Record<string, unknown>, missing?: boolean) => Promise<{ page: string }>;
const SITE = "https://www.mekwebagency.com";
const BUILD = path.join(process.cwd(), "dist-ssr");
let tools: Promise<{ render: Render; template: string }> | undefined;
const load = () =>
  (tools ??= Promise.all([import(pathToFileURL(path.join(BUILD, "entry-prerender.js")).href), readFile(path.join(BUILD, "template.html"), "utf8")]).then(([m, template]) => ({ render: m.renderPage as Render, template })));

const answer = (body: string, status: number, type = "text/html; charset=utf-8") =>
  new Response(body, { status, headers: { "Content-Type": type, "Cache-Control": status === 200 ? "public, max-age=0, s-maxage=30" : "no-store" } });

async function sitemap() {
  const [posts, reviews] = await Promise.all([readContent("posts"), readContent("reviews")]);
  const newest = posts.map((p) => p.updated_at).sort().at(-1);
  const entries: [string, string | undefined][] = [
    ...(posts.length ? ([["/blog", newest]] as [string, string | undefined][]) : []),
    ...(reviews.length ? ([["/avis", reviews[0].submitted_at]] as [string, string | undefined][]) : []),
    ...posts.map((p): [string, string] => [`/blog/${p.slug}`, p.updated_at]),
  ];
  const xml = entries.map(([p, date]) => `  <url><loc>${SITE}${p}</loc>${date ? `<lastmod>${date.slice(0, 10)}</lastmod>` : ""}</url>`).join("\n");
  return answer(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`, 200, "application/xml; charset=utf-8");
}

export async function GET(request: Request) {
  const u = new URL(request.url);
  const asked = (u.pathname.startsWith("/api/") ? (u.searchParams.get("path") ?? "") : u.pathname).replace(/(.)\/$/, "$1");
  const slug = /^\/blog\/([a-z0-9-]{1,90})$/.exec(asked)?.[1];
  try {
    if (!configured()) throw new Error("not connected");
    if (asked === "/sitemap-blog.xml") return await sitemap();
    const { render, template } = await load();
    if (asked === "/blog") return answer((await render(template, asked, { posts: await readContent("posts") })).page, 200);
    if (asked === "/avis") return answer((await render(template, asked, { reviews: await readContent("reviews") })).page, 200);
    const post = slug ? await readContent("post", slug) : null;
    if (post) return answer((await render(template, asked, { [`post/${slug}`]: post })).page, 200);
    return answer((await render(template, "/404", {}, true)).page, 404);
  } catch (e) {
    console.error("page not drawn:", asked, e instanceof Error ? e.message : e);
    // The page still opens: the browser draws it and says what is unavailable.
    const { template } = await load();
    return answer(template, 503);
  }
}
