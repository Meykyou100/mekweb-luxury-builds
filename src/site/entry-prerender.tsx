import { StrictMode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Writable } from "node:stream";
import { SiteRoutes } from "./App";
import { provideContent } from "./integrations/content";
import { SmoothScroll } from "./lib/SmoothScroll";
import { prerendered } from "./lib/prerendered";

function draw(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let out = "";
    const sink = new Writable({
      write(chunk, _enc, done) {
        out += chunk;
        done();
      },
      final(done) {
        resolve(out);
        done();
      },
    });
    const stream = renderToPipeableStream(
      <StrictMode>
        <SmoothScroll>
          <StaticRouter location={url}>
            <SiteRoutes />
          </StaticRouter>
        </SmoothScroll>
      </StrictMode>,
      {
        // Everything inline: React's streaming scripts would be blocked by the CSP.
        progressiveChunkSize: Number.POSITIVE_INFINITY,
        onAllReady: () => void stream.pipe(sink),
        onError: reject,
      },
    );
  });
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** JSON inside a <script>: a "</script>" written in an article must not end it. */
const scriptJson = (json: string) => json.replace(/</g, "\\u003c");

/** Replaces exactly one match; the replacement text is never read as a pattern. */
function swap(html: string, pattern: RegExp, value: string) {
  if (html.match(new RegExp(pattern, "g"))?.length !== 1) throw new Error(`prerender: expected exactly one ${pattern} in index.html`);
  return html.replace(pattern, () => value);
}

export type Page = { page: string; html: string; title: string; url: string };

async function build(template: string, url: string, content: Record<string, unknown>, missing: boolean): Promise<Page> {
  prerendered.seo = null;
  prerendered.jsonLd.clear();
  provideContent(content);
  const html = await draw(url);
  const seo = prerendered.seo as (typeof prerendered)["seo"];
  if (!seo) throw new Error(`prerender: ${url} has no useSeo()`);

  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const head = [
    `<meta name="robots" content="${seo.robots}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.url)}" />`,
    ...[...prerendered.jsonLd].map(([id, json]) => `<script type="application/ld+json" data-ld="${id}">${scriptJson(json)}</script>`),
    ...(Object.keys(content).length ? [`<script type="application/json" id="page-data">${scriptJson(JSON.stringify(content))}</script>`] : []),
    "</head>",
  ].join("\n    ");

  let out = template;
  out = swap(out, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = swap(out, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
  out = swap(out, /<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${seo.type}" />`);
  out = swap(out, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
  out = swap(out, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
  if (!seo.image.endsWith("/og-image.png")) {
    out = swap(out, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${escapeHtml(seo.image)}" />`);
    out = swap(out, /\s*<meta property="og:image:width"[^>]*>\s*<meta property="og:image:height"[^>]*>/, "");
  }
  out = swap(out, /\s*<link rel="canonical"[^>]*>/, missing ? "" : `\n    <link rel="canonical" href="${escapeHtml(seo.url)}" />`);
  out = swap(out, /<\/head>/, head);
  out = swap(out, /<div id="root"><\/div>/, `<div id="root">${html}</div>`);
  return { page: out, html, title: seo.title, url: seo.url };
}

let queue: Promise<unknown> = Promise.resolve();
/**
 * One complete HTML page: at build time for the fixed pages (scripts/prerender.mjs), and on request for
 * the blog and the reviews (api/page.ts), with their `content`. Pages share state while they are drawn,
 * so they are drawn one after the other.
 */
export function renderPage(template: string, url: string, content: Record<string, unknown> = {}, missing = false): Promise<Page> {
  const next = queue.then(() => build(template, url, content, missing));
  queue = next.catch(() => {});
  return next;
}
