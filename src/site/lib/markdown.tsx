/**
 * The articles' text format, a small part of Markdown: ## titles, **bold**, *italic*, [links](…),
 * lists, > quotes, ![photos](…) and ---. It becomes React elements, never raw HTML, so nothing
 * written in an article can run as code. Used by the site and by the preview in /admin.
 */
import { Fragment, type ReactNode } from "react";

const safeLink = (url: string) => (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url) ? url : null);
const safeImage = (url: string) => (/^(https:\/\/|\/(?!\/)|blob:)/i.test(url) ? url : null);

/** French spacing: a "?" or a "DH" never starts a line on its own. */
export const french = (text: string) => text.replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3}(?!\d)|DH|€|%)/g, "$1\u00a0");

function inline(source: string): ReactNode[] {
  const text = french(source);
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^)\s]+\))/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    const [, label, url] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)!;
    const href = safeLink(url);
    if (!href) return label;
    return (
      <a key={i} href={href} {...(/^https?:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {label}
      </a>
    );
  });
}
const lines = (text: string) => text.split("\n").map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l)}</Fragment>);

type Block = { type: "h2" | "h3" | "p" | "ul" | "ol" | "quote" | "hr" | "img"; items: string[] };

function parse(source: string): Block[] {
  const blocks: Block[] = [];
  let open: Block | null = null;
  const add = (type: Block["type"], item: string, joins: boolean) => {
    if (joins && open?.type === type) open.items.push(item);
    else blocks.push((open = { type, items: [item] }));
  };
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const l = raw.trim();
    let m: RegExpExecArray | null;
    if (!l) open = null;
    else if (/^-{3,}$/.test(l)) add("hr", "", false);
    else if ((m = /^(#{1,3})\s+(.+)$/.exec(l))) add(m[1].length === 3 ? "h3" : "h2", m[2], false); // the page already has its h1
    else if ((m = /^[-*•]\s+(.+)$/.exec(l))) add("ul", m[1], true);
    else if ((m = /^\d+[.)]\s+(.+)$/.exec(l))) add("ol", m[1], true);
    else if ((m = /^>\s?(.*)$/.exec(l))) add("quote", m[1], true);
    else if (/^!\[[^\]]*\]\([^)\s]+\)$/.test(l)) add("img", l, false);
    else add("p", l, true);
  }
  return blocks;
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parse(source).map(({ type, items }, i) => {
        if (type === "h2") return <h2 key={i}>{inline(items[0])}</h2>;
        if (type === "h3") return <h3 key={i}>{inline(items[0])}</h3>;
        if (type === "hr") return <hr key={i} />;
        if (type === "ul" || type === "ol") {
          const List = type;
          return (
            <List key={i}>
              {items.map((t, n) => (
                <li key={n}>{inline(t)}</li>
              ))}
            </List>
          );
        }
        if (type === "quote")
          return (
            <blockquote key={i}>
              <p>{lines(items.join("\n"))}</p>
            </blockquote>
          );
        if (type === "img") {
          const [, alt, url] = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(items[0])!;
          const src = safeImage(url);
          return src && <img key={i} src={src} alt={alt} loading="lazy" decoding="async" />;
        }
        return <p key={i}>{lines(items.join("\n"))}</p>;
      })}
    </>
  );
}

export const wordCount = (source: string) => source.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
/** At 200 words a minute. */
export const readingTime = (source: string) => Math.max(1, Math.round(wordCount(source) / 200));
