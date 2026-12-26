import { useRef } from "react";
import { useParams } from "react-router-dom";
import { CtaBand } from "@site/components/Blocks";
import { PostCover, postDate } from "@site/components/PostCover";
import { TLink } from "@site/components/Transition";
import { useContent } from "@site/integrations/content";
import type { Post } from "@site/integrations/content-types";
import { articleLd, breadcrumbLd, useJsonLd } from "@site/lib/schema";
import { french, Markdown, readingTime } from "@site/lib/markdown";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { PostRow } from "@site/components/PostRow";
import NotFound from "./NotFound";

function Unavailable() {
  useSeo({ title: "Article indisponible", description: "Cet article ne se charge pas pour le moment.", path: "/blog", noindex: true });
  return (
    <section className="page-hero">
      <div className="container">
        <h1 className="page-hero__title">Cet article ne se charge pas pour le moment.</h1>
        <p className="lead">
          Réessayez dans un instant, ou <TLink to="/blog" className="link">voyez les autres articles</TLink>.
        </p>
      </div>
    </section>
  );
}

function Article({ post }: { post: Post }) {
  const path = `/blog/${post.slug}`;
  useSeo({ title: post.title, description: post.excerpt || post.title, path, image: post.cover || undefined, article: true });
  useJsonLd("article", [articleLd(post), breadcrumbLd([{ name: "Blog", path: "/blog" }, { name: post.title, path }])]);
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <article className="article">
        <header className="page-hero article__head">
          <div className="container">
            <p className="article__meta">
              <TLink to="/blog" className="link">
                Blog
              </TLink>
              {post.category && <span>{post.category}</span>}
              <time dateTime={post.published_at}>{postDate(post.published_at)}</time>
              <span>{readingTime(post.body)} min de lecture</span>
            </p>
            <h1 className="page-hero__title">{french(post.title)}</h1>
            {post.excerpt && <p className="lead">{french(post.excerpt)}</p>}
          </div>
        </header>
        {post.cover && (
          <div className="container article__cover">
            <PostCover post={post} sizes="(min-width: 1720px) 1600px, 100vw" priority />
          </div>
        )}
        <div className="container">
          <div className="prose article__body">
            <Markdown source={post.body} />
          </div>
        </div>
      </article>
      {post.more.length > 0 && (
        <section className="section section--tight section--ruled" aria-labelledby="more-title">
          <div className="container">
            <h2 id="more-title" className="article__more">
              À lire aussi
            </h2>
            <ul className="posts" role="list">
              {post.more.map((p) => (
                <PostRow key={p.slug} p={p} />
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand title="Et votre site ?" text="Racontez-nous ce que vous voulez faire. Nous vous répondons avec une proposition claire, sans engagement." />
    </div>
  );
}

export default function BlogPost() {
  const { slug = "" } = useParams();
  const { data, failed } = useContent("post", slug);
  if (failed) return <Unavailable />;
  if (data === undefined) return <div style={{ minHeight: "100vh" }} aria-busy="true" />;
  return data ? <Article key={slug} post={data} /> : <NotFound />;
}
