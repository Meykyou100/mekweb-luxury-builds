import { useEffect } from "react";
import { brand } from "@site/config/brand";
import { prerendered } from "./prerendered";

type Seo = { title: string; description: string; path: string; noindex?: boolean };

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Per-page title, description, canonical and Open Graph tags. */
export function useSeo({ title, description, path, noindex }: Seo) {
  const full = path === "/" || title.includes(brand.name) ? title : `${title} — ${brand.name}`;
  const url = brand.siteUrl + path;
  if (import.meta.env.SSR) prerendered.seo = { title: full, description, url, robots: noindex ? "noindex, follow" : "index, follow" };
  useEffect(() => {
    document.title = full;
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow");
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = url;
  }, [full, description, url, noindex]);
}
