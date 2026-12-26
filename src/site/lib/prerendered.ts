type Head = { title: string; description: string; url: string; robots: string; image: string; type: "website" | "article" };

/**
 * <head> content of the page being prerendered. Effects do not run on the server, so
 * useSeo and useJsonLd write here during render, only in the prerender build.
 */
export const prerendered: { seo: Head | null; jsonLd: Map<string, string> } = { seo: null, jsonLd: new Map() };
