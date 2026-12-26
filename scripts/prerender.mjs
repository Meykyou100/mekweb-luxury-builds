/**
 * Runs after `vite build`. Writes one real HTML file per page (text, title, description,
 * canonical, structured data), so search engines and AI assistants that do not run
 * JavaScript can read the site. Visitors get the same page, then React takes over.
 *
 * It also leaves dist-ssr/, which api/page.ts uses to draw /blog and /avis on request
 * (see "functions" in vercel.json).
 *
 * Any problem stops the build: a deployment never goes out with empty pages.
 */
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const DIST = path.resolve("dist");
const SSR = path.resolve("dist-ssr"); // git-ignored
const SITE = "https://www.mekwebagency.com";

const sitemap = await readFile("public/sitemap.xml", "utf8");
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (!pages.includes("/")) throw new Error("prerender: no pages found in public/sitemap.xml");

await build({
  logLevel: "warn",
  ssr: { noExternal: true },
  define: { "process.env.NODE_ENV": JSON.stringify("production") }, // React without its development checks
  build: { ssr: "src/site/entry-prerender.tsx", outDir: SSR, emptyOutDir: true, copyPublicDir: false, minify: false },
});
await copyFile(path.join(DIST, "index.html"), path.join(SSR, "template.html"));
await writeFile(path.join(SSR, "package.json"), '{ "type": "module" }\n');

const { renderPage } = await import(pathToFileURL(path.join(SSR, "entry-prerender.js")).href);
const template = await readFile(path.join(SSR, "template.html"), "utf8");
const titles = new Set();

// /votre-avis is private to clients who received a link: a real page, but not in the sitemap
for (const page of [...pages, "/votre-avis", "/404"]) {
  const missing = page === "/404";
  const { page: out, html, title, url } = await renderPage(template, page, {}, missing);
  if (!missing && url !== SITE + page) throw new Error(`prerender: ${page} declares ${url}`);
  if (!/<h1[\s>]/.test(html)) throw new Error(`prerender: ${page} has no <h1>`);
  if (/<script|<template|data-suspense/.test(html)) throw new Error(`prerender: ${page} was not fully rendered`);
  if (titles.has(title)) throw new Error(`prerender: duplicate title "${title}"`);
  titles.add(title);

  const file = missing ? "404.html" : path.join(page, "index.html");
  await mkdir(path.dirname(path.join(DIST, file)), { recursive: true });
  await writeFile(path.join(DIST, file), out);
  console.log(`prerendered ${page.padEnd(20)} ${(out.length / 1024).toFixed(0)} kB`);
}
