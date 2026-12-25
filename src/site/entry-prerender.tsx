import { StrictMode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Writable } from "node:stream";
import { SiteRoutes } from "./App";
import { SmoothScroll } from "./lib/SmoothScroll";
import { prerendered } from "./lib/prerendered";

/** Renders one page to HTML at build time. Pages must be rendered one after the other. */
export async function render(url: string) {
  prerendered.seo = null;
  prerendered.jsonLd.clear();
  const html = await new Promise<string>((resolve, reject) => {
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
  return { html, seo: prerendered.seo, jsonLd: [...prerendered.jsonLd] };
}
