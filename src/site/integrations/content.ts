/**
 * What /admin publishes on the site: articles, reviews, open days.
 *
 * On /blog and /avis the server has already written the content in the page (api/page.ts) and leaves
 * the same data in <script id="page-data">, so the browser takes over without asking again.
 * Everywhere else, and when moving between pages, it comes from /api/site.
 */
import { useEffect, useState } from "react";
import type { Content } from "./content-types";

const known = new Map<string, unknown>();
/** "posts", or "post/mon-article" */
export const contentKey = (name: keyof Content, slug = "") => (slug ? `${name}/${slug}` : name);

/** Used by the server before it draws a page, and once by the browser on arrival. */
export function provideContent(data: Record<string, unknown>) {
  known.clear();
  for (const [k, v] of Object.entries(data)) known.set(k, v);
}
export function readPageData() {
  const el = document.getElementById("page-data");
  if (el?.textContent) provideContent(JSON.parse(el.textContent));
}

export async function fetchContent<K extends keyof Content>(name: K, slug = "", signal?: AbortSignal): Promise<Content[K]> {
  const res = await fetch(`/api/site?read=${name}${slug ? `&slug=${encodeURIComponent(slug)}` : ""}`, { signal });
  if (!res.ok || !res.headers.get("content-type")?.includes("json")) throw new Error(`content ${res.status}`);
  return ((await res.json()) as { data: Content[K] }).data;
}

/** `data` is undefined while it loads; `failed` when the server could not be reached. */
export function useContent<K extends keyof Content>(name: K, slug = ""): { data: Content[K] | undefined; failed: boolean } {
  const key = contentKey(name, slug);
  const [state, setState] = useState<{ key: string; data?: Content[K]; failed?: boolean }>({ key, data: known.get(key) as Content[K] | undefined });
  useEffect(() => {
    if (known.has(key)) return setState({ key, data: known.get(key) as Content[K] });
    const ac = new AbortController();
    fetchContent(name, slug, ac.signal).then(
      (data) => {
        known.set(key, data);
        setState({ key, data });
      },
      () => !ac.signal.aborted && setState({ key, failed: true }),
    );
    return () => ac.abort();
  }, [key, name, slug]);
  // while the next article loads, the previous one is not shown under its address
  return state.key === key ? { data: state.data, failed: Boolean(state.failed) } : { data: known.get(key) as Content[K] | undefined, failed: false };
}
