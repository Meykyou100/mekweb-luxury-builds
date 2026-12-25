/**
 * Runs after `vite build`. Writes one real HTML file per page (text, title, description,
 * canonical, structured data), so search engines and AI assistants that do not run
 * JavaScript can read the site. Visitors get the same page, then React takes over.
 *
 * Any problem stops the build: a deployment never goes out with empty pages.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const DIST = path.resolve("dist");
const SSR = path.resolve("dist-ssr"); // git-ignored, removed at the end
const SITE = "https://www.mekwebagency.com";

const sitemap = await readFile("public/sitemap.xml", "utf8");
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (!pages.includes("/")) throw new Error("prerender: no pages found in public/sitemap.xml");

await build({
  logLevel: "warn",
  ssr: { noExternal: true },
  build: { ssr: "src/site/entry-prerender.tsx", outDir: SSR, emptyOutDir: true, copyPublicDir: false, minify: false },
});

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Replaces exactly one match; the replacement text is never read as a pattern. */
function swap(html, pattern, value) {
  if (html.match(new RegExp(pattern, "g"))?.length !== 1) throw new Error(`prerender: expected exactly one ${pattern} in index.html`);
  return html.replace(pattern, () => value);
}

try {
  const { render } = await import(pathToFileURL(path.join(SSR, "entry-prerender.js")).href);
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  const titles = new Set();

  for (const page of [...pages, "/404"]) {
    const { html, seo, jsonLd } = await render(page);
    const missing = page === "/404";
    if (!seo) throw new Error(`prerender: ${page} has no useSeo()`);
    if (!missing && seo.url !== SITE + page) throw new Error(`prerender: ${page} declares ${seo.url}`);
    if (!/<h1[\s>]/.test(html)) throw new Error(`prerender: ${page} has no <h1>`);
    if (/<script|<template|data-suspense/.test(html)) throw new Error(`prerender: ${page} was not fully rendered`);
    if (titles.has(seo.title)) throw new Error(`prerender: duplicate title "${seo.title}"`);
    titles.add(seo.title);

    const title = escapeHtml(seo.title);
    const description = escapeHtml(seo.description);
    const head = [
      `<meta name="robots" content="${seo.robots}" />`,
      `<meta property="og:url" content="${seo.url}" />`,
      ...jsonLd.map(([id, json]) => `<script type="application/ld+json" data-ld="${id}">${json.replace(/</g, "\\u003c")}</script>`),
      "</head>",
    ].join("\n    ");

    let out = template;
    out = swap(out, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
    out = swap(out, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
    out = swap(out, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
    out = swap(out, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
    out = swap(out, /\s*<link rel="canonical"[^>]*>/, missing ? "" : `\n    <link rel="canonical" href="${seo.url}" />`);
    out = swap(out, /<\/head>/, head);
    out = swap(out, /<div id="root"><\/div>/, `<div id="root">${html}</div>`);

    const file = missing ? "404.html" : path.join(page, "index.html");
    await mkdir(path.dirname(path.join(DIST, file)), { recursive: true });
    await writeFile(path.join(DIST, file), out);
    console.log(`prerendered ${page.padEnd(20)} ${(out.length / 1024).toFixed(0)} kB`);
  }
} finally {
  await rm(SSR, { recursive: true, force: true });
}
