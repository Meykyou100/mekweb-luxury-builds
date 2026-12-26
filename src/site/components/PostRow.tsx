import { PostCover, postDate } from "@site/components/PostCover";
import { TLink } from "@site/components/Transition";
import type { PostCard } from "@site/integrations/content-types";
import { french } from "@site/lib/markdown";

/** One article in a list: picture, category, date, title and summary. */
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
