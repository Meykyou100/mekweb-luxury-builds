/** The public content managed in /admin, as the website receives it. */
import { database, rows } from "./lib.js";
import type { Content, Post, PostCard, Review } from "../src/site/integrations/content-types.js";

const CARD = "slug,title,excerpt,category,cover,cover_alt,published_at,updated_at";
const live = "status=eq.published";

const readers: { [K in keyof Content]: (slug: string) => Promise<Content[K]> } = {
  posts: () => rows<PostCard>(database(`site_posts?select=${CARD}&${live}&order=published_at.desc&limit=200`)),
  post: async (slug) => {
    if (!/^[a-z0-9-]{1,90}$/.test(slug)) return null;
    const [[post], latest] = await Promise.all([
      rows<Omit<Post, "more">>(database(`site_posts?select=${CARD},body&${live}&slug=eq.${slug}`)),
      rows<PostCard>(database(`site_posts?select=${CARD}&${live}&order=published_at.desc&limit=4`)),
    ]);
    return post ? { ...post, more: latest.filter((p) => p.slug !== slug).slice(0, 3) } : null;
  },
  reviews: () => rows<Review>(database(`site_reviews?select=id,name,company,rating,body,reply,source,submitted_at&${live}&order=submitted_at.desc&limit=200`)),
  availability: async () => {
    const [s] = await rows<{ open_days: number[]; closed_dates: string[] }>(database("site_settings?select=open_days,closed_dates"));
    return { openDays: s.open_days, closed: s.closed_dates };
  },
};
export const contentNames = Object.keys(readers) as (keyof Content)[];
export const readContent = <K extends keyof Content>(name: K, slug = ""): Promise<Content[K]> => readers[name](slug);
