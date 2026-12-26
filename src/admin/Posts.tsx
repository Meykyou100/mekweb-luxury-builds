import { useEffect, useId, useRef, useState } from "react";
import { Markdown, readingTime, wordCount } from "@site/lib/markdown";
import type { Screen } from "./Admin";
import { shortDate, since, slugify } from "./format";
import { photoNames, preparePhoto, UNREADABLE } from "./photo";
import { SLUG_TAKEN, type Post } from "./store";

const CATEGORIES = ["Conseils", "Prix et délais", "Référencement Google", "Réseaux sociaux", "Étude de cas"];
const blank: Post = { id: "", updated_at: "", slug: "", title: "", excerpt: "", category: "", cover: "", cover_alt: "", status: "draft", published_at: null };

export function Posts(screen: Screen) {
  const { data, id, go } = screen;
  const [post] = useState(() => (id === "nouveau" ? blank : data.posts.find((p) => p.id === id)));
  if (post && id) return <Editor {...screen} post={post} />;
  const row = (p: Post) => (
    <li key={p.id}>
      <button className="row" onClick={() => go(`blog/${p.id}`)}>
        <strong>{p.title}</strong>
        <time dateTime={p.updated_at}>{p.published_at && p.status === "published" ? shortDate(p.published_at) : `modifié ${since(p.updated_at)}`}</time>
        <span>{p.category || "Sans catégorie"}</span>
      </button>
    </li>
  );
  const drafts = data.posts.filter((p) => p.status === "draft");
  const online = data.posts.filter((p) => p.status === "published").sort((a, b) => b.published_at!.localeCompare(a.published_at!));
  return (
    <section className="column">
      <header className="column__head">
        <h1>Blog</h1>
        <button className="b b--main" onClick={() => go("blog/nouveau")}>
          Nouvel article
        </button>
      </header>
      {data.posts.length === 0 && <p className="empty">Aucun article. Répondez dans le premier à une question que vos clients vous posent souvent.</p>}
      {drafts.length > 0 && (
        <section className="column__group">
          <h2>Brouillons</h2>
          <ul>{drafts.map(row)}</ul>
        </section>
      )}
      {online.length > 0 && (
        <section className="column__group">
          <h2>En ligne</h2>
          <ul>{online.map(row)}</ul>
        </section>
      )}
    </section>
  );
}

function Editor({ store, run, post, go, settle, unsaved }: Screen & { post: Post }) {
  const [p, setP] = useState(post);
  const [body, setBody] = useState<string | null>(post.id ? null : "");
  const [unreachable, setUnreachable] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [preview, setPreview] = useState(false);
  const text = useRef<HTMLTextAreaElement>(null);
  const categories = useId();
  const online = p.status === "published";

  useEffect(() => {
    if (post.id) store.postBody(post.id).then(setBody, () => setUnreachable(true));
  }, [store, post.id]);
  useEffect(() => {
    unsaved.current = dirty;
  }, [dirty, unsaved]);

  const change = () => {
    setDirty(true);
    setProblem("");
  };
  const set = (patch: Partial<Post>) => {
    setP((x) => ({ ...x, ...patch }));
    change();
  };
  const write = (v: string) => {
    setBody(v);
    change();
  };

  /** Puts `before` and `after` around the selection, or `sample` when nothing is selected. */
  const insert = (before: string, after = "", sample = "", ownLine = false) => {
    const t = text.current!;
    const { selectionStart: a, selectionEnd: b, value } = t;
    const chosen = value.slice(a, b) || sample;
    const lead = ownLine && a > 0 && !value.slice(0, a).endsWith("\n\n") ? (value.slice(0, a).endsWith("\n") ? "\n" : "\n\n") : "";
    write(value.slice(0, a) + lead + before + chosen + after + value.slice(b));
    const start = a + lead.length + before.length;
    requestAnimationFrame(() => {
      t.focus();
      t.setSelectionRange(start, start + chosen.length);
    });
  };
  const list = () => {
    const t = text.current!;
    const chosen = t.value.slice(t.selectionStart, t.selectionEnd);
    if (!chosen.includes("\n")) return insert("- ", "", "Premier point", true);
    write(t.value.slice(0, t.selectionStart) + chosen.split("\n").map((l) => (l.trim() ? `- ${l.replace(/^[-*]\s+/, "")}` : l)).join("\n") + t.value.slice(t.selectionEnd));
  };
  const link = () => {
    const url = prompt("Adresse du lien (par exemple /contact ou https://…)")?.trim();
    if (url) insert("[", `](${/^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`})`, "texte du lien");
  };

  const upload = async (file: File | undefined, place: (url: string) => void) => {
    if (!file) return;
    setBusy("photo");
    setProblem("");
    try {
      place(await store.upload(await preparePhoto(file)));
    } catch (e) {
      console.error(e);
      setProblem(e instanceof Error && e.message === UNREADABLE ? UNREADABLE : "La photo n’a pas été envoyée. Vérifiez votre réseau et réessayez.");
    }
    setBusy("");
  };

  const save = async (status: Post["status"]) => {
    const now = new Date().toISOString();
    const title = p.title.trim();
    if (!title) return setProblem("Donnez un titre à l’article.");
    if (body === null) return;
    if (status === "published") {
      if (!body.trim()) return setProblem("Écrivez l’article avant de le publier.");
      if (!p.excerpt.trim()) return setProblem("Ajoutez un résumé : Google et la page du blog l’affichent.");
      if (p.cover && !p.cover_alt.trim()) return setProblem("Décrivez la photo en quelques mots : c’est utile pour Google et pour les personnes aveugles.");
    }
    const next: Post & { body: string } = {
      ...p, title, status, body,
      excerpt: p.excerpt.trim(), category: p.category.trim(), cover_alt: p.cover_alt.trim(),
      slug: slugify(p.slug || title) || `article-${Date.now()}`,
      published_at: status === "published" ? (p.published_at ?? now) : p.published_at,
      updated_at: now,
    };
    setBusy("save");
    const label = status === "draft" ? (online ? "Article retiré du site" : "Brouillon enregistré") : online ? "Article mis à jour" : "Article publié";
    let taken = false;
    let saved: Post | null = null;
    await run(async () => {
      try {
        saved = await store.savePost(next);
      } catch (e) {
        taken = e instanceof Error && e.message === SLUG_TAKEN;
        if (!taken) throw e;
      }
    }, () => (taken ? "" : label));
    setBusy("");
    if (taken) return setProblem("Un autre article a déjà cette adresse. Changez l’adresse ou le titre.");
    if (!saved) return;
    setP(saved);
    setDirty(false);
    unsaved.current = false;
    settle(`blog/${(saved as Post).id}`);
  };

  if (body === null) return <p className="empty">{unreachable ? "L’article ne se charge pas. Vérifiez votre réseau et rouvrez-le." : "Chargement…"}</p>;
  return (
    <section className="post">
      <div className="post__bar">
        <button className="b" onClick={() => go("blog")}>
          Tous les articles
        </button>
        {online ? (
          <>
            <a className="b" href={`/blog/${p.slug}`} target="_blank" rel="noopener">
              Voir en ligne
            </a>
            <button className="b b--main" disabled={!!busy || !dirty} onClick={() => save("published")}>
              {busy === "save" ? "Enregistrement…" : dirty ? "Mettre à jour" : "À jour"}
            </button>
          </>
        ) : (
          <>
            <button className="b" disabled={!!busy || !dirty} onClick={() => save("draft")}>
              {busy === "save" ? "Enregistrement…" : dirty ? "Enregistrer le brouillon" : "Enregistré"}
            </button>
            <button className="b b--main" disabled={!!busy} onClick={() => save("published")}>
              Publier
            </button>
          </>
        )}
      </div>
      {problem && <p role="alert" className="problem">{problem}</p>}

      <div className="post__main">
        <label className="post__title">
          <span className="sr">Titre</span>
          <textarea rows={2} maxLength={160} value={p.title} placeholder="Titre de l’article" onChange={(e) => set({ title: e.target.value.replace(/\n/g, " ") })} />
        </label>
        <div className="tools" role="group" aria-label="Mise en forme">
          <button aria-pressed={!preview} onClick={() => setPreview(false)}>
            Écrire
          </button>
          <button aria-pressed={preview} onClick={() => setPreview(true)}>
            Aperçu
          </button>
          {!preview && (
            <span>
              <button onClick={() => insert("## ", "", "Un titre", true)}>Titre</button>
              <button onClick={() => insert("**", "**", "texte important")}>
                <b>Gras</b>
              </button>
              <button onClick={list}>Liste</button>
              <button onClick={link}>Lien</button>
              <label className="tools__file" aria-disabled={busy === "photo"}>
                Photo
                <input
                  type="file"
                  accept="image/*"
                  disabled={!!busy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    upload(file, (url) => insert("![", `](${url})`, "ce que montre la photo", true));
                  }}
                />
              </label>
            </span>
          )}
        </div>
        {preview ? (
          <div className="post__preview">{body.trim() ? <Markdown source={body} /> : <p className="hint">Rien à afficher pour le moment.</p>}</div>
        ) : (
          <textarea ref={text} className="post__body" value={body} maxLength={60000} aria-label="Texte de l’article" placeholder="Écrivez ici. Laissez une ligne vide entre deux paragraphes." onChange={(e) => write(e.target.value)} />
        )}
        <p className="hint">
          {wordCount(body)} mots, {readingTime(body)} min de lecture
        </p>
      </div>

      <aside className="post__side">
        <div>
          <span className="label">Photo principale</span>
          {p.cover ? (
            <>
              <img src={p.cover} alt="" className="post__cover" />
              <button className="quiet" onClick={() => set({ cover: "", cover_alt: "" })}>
                Retirer la photo
              </button>
              <label>
                Que montre la photo ?
                <input value={p.cover_alt} maxLength={200} onChange={(e) => set({ cover_alt: e.target.value })} />
              </label>
            </>
          ) : (
            <label className="drop">
              {busy === "photo" ? "Envoi de la photo…" : "Choisir une photo"}
              <input type="file" accept="image/*" disabled={!!busy} onChange={(e) => upload(e.target.files?.[0], (cover) => set({ cover }))} />
            </label>
          )}
        </div>
        <label>
          Résumé
          <textarea rows={4} maxLength={320} value={p.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
          <small className="hint">Une ou deux phrases, affichées sur Google. {p.excerpt.length} signes, idéal entre 110 et 160.</small>
        </label>
        <label>
          Catégorie
          <input list={categories} maxLength={60} value={p.category} onChange={(e) => set({ category: e.target.value })} />
          <datalist id={categories}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label>
          Adresse
          <input value={p.slug} disabled={!!p.published_at} maxLength={90} placeholder={slugify(p.title) || "adresse-de-l-article"} onChange={(e) => set({ slug: e.target.value })} onBlur={() => p.slug && set({ slug: slugify(p.slug) })} />
          <small className="hint">{p.published_at ? "Elle ne change plus après la publication : les liens déjà partagés restent valables." : `mekwebagency.com/blog/${slugify(p.slug || p.title) || "…"}`}</small>
        </label>
        {p.id && (
          <div className="actions">
            {online && (
              <button className="b" disabled={!!busy} onClick={() => confirm("Retirer cet article du site ? Il reste ici, en brouillon.") && save("draft")}>
                Retirer du site
              </button>
            )}
            <button
              className="quiet quiet--bad"
              onClick={() => {
                if (!confirm(`Supprimer « ${p.title} » et ses photos ? Vous ne pourrez pas le récupérer.`)) return;
                const photos = [...new Set(photoNames(`${p.cover} ${body}`))];
                run(async () => {
                  await store.deletePost(p.id);
                  if (photos.length) await store.removeFiles(photos).catch((e) => console.error(e)); // the article itself is gone
                }, "Article supprimé").then((ok) => {
                  if (!ok) return;
                  unsaved.current = false;
                  go("blog");
                });
              }}
            >
              Supprimer
            </button>
          </div>
        )}
      </aside>
    </section>
  );
}
