import type { PostCard } from "@site/integrations/content-types";

/** Photos sent from /admin, and those of public/articles, exist in two sizes: name.webp and name-640.webp (or .jpg). */
export const smallCover = (url: string) => url.replace(/(\/(?:site-media|articles)\/.+)\.(webp|jpg)$/, "$1-640.$2");

export function PostCover({ post, sizes, priority }: { post: Pick<PostCard, "cover" | "cover_alt">; sizes: string; priority?: boolean }) {
  const small = smallCover(post.cover);
  return (
    <img
      src={post.cover}
      srcSet={small !== post.cover ? `${small} 640w, ${post.cover} 1600w` : undefined}
      sizes={small !== post.cover ? sizes : undefined}
      alt={post.cover_alt}
      width={1600}
      height={900}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...(priority ? { fetchpriority: "high" } : {})}
    />
  );
}

// UTC on purpose: servers and browsers do not always agree on Morocco's current time, and the page must read the same on both
const day = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const postDate = (iso: string) => day.format(new Date(iso));
