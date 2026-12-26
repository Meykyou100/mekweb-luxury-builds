import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { PostCover, postDate } from "@site/components/PostCover";
import { TLink } from "@site/components/Transition";
import { useContent } from "@site/integrations/content";
import type { PostCard } from "@site/integrations/content-types";
import { french } from "@site/lib/markdown";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export function PostRow({ p, lead }: { p: PostCard; lead?: boolean }) {
  return (
    <li className={`post${lead ? " post--lead" : ""}${p.cover ? "" : " post--plain"}`}>
      <TLink to={`/blog/${p.slug}`}>
        {p.cover && (
          <span className="post__cover">
            <PostCover post={{ ...p, cover_alt: "" }} sizes={lead ? "(min-width: 960px) 55vw, 100vw" : "(min-width: 760px) 280px, 40vw"} priority={lead} />
          </span>
        )}
        <span className="post__text">
          <small>
            {p.category && <b>{p.category}</b>}
            <time dateTime={p.published_at}>{postDate(p.published_at)}</time>
          </small>
          <strong>{french(p.title)}</strong>
          {p.excerpt && <span>{french(p.excerpt)}</span>}
        </span>
      </TLink>
    </li>
  );
}

export default function Blog() {
  const { data, failed } = useContent("posts");
  useSeo({
    title: "Blog — Conseils pour votre site internet",
    description: "Prix, délais, référencement Google, Instagram : des réponses claires de MekWeb Agency, agence web à Rabat, avant de créer ou de refaire votre site.",
    path: "/blog",
    noindex: data?.length === 0,
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero eyebrow="Blog" title="Avant de créer votre site, lisez ceci." lead="Prix, délais, Google, Instagram : les questions que nos clients nous posent, avec des réponses que vous pouvez utiliser." />
      <section className="section section--tight">
        <div className="container">
          {data?.length ? (
            <ul className="posts" role="list">
              {data.map((p, i) => (
                <PostRow key={p.slug} p={p} lead={i === 0} />
              ))}
            </ul>
          ) : (
            <p className="lead">{failed ? "Les articles ne se chargent pas pour le moment. Réessayez dans un instant." : data ? "Les premiers articles arrivent bientôt." : "Chargement des articles…"}</p>
          )}
        </div>
      </section>
      <CtaBand title="Une question sur votre projet ?" text="Racontez-nous ce que vous voulez faire. Nous vous répondons avec une proposition claire, sans engagement." />
    </div>
  );
}
