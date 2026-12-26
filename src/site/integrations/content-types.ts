/** The content managed in /admin, as the public pages receive it (server/content.ts → integrations/content.ts). */
export type PostCard = { slug: string; title: string; excerpt: string; category: string; cover: string; cover_alt: string; published_at: string; updated_at: string };
export type Post = PostCard & { body: string; /** other recent articles */ more: PostCard[] };
export type Review = { id: string; name: string; company: string; rating: number; body: string; reply: string; source: "lien" | "google" | "whatsapp" | "email"; submitted_at: string };
export type Content = { posts: PostCard[]; post: Post | null; reviews: Review[]; availability: { openDays: number[]; closed: string[] } };
