/** GET /api/site?read=posts|post|reviews|availability[&slug=…] → { data } : what the public pages show. */
import { configured, json } from "../server/lib.js";
import { contentNames, readContent } from "../server/content.js";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const name = contentNames.find((n) => n === q.get("read"));
  if (!name) return json({ message: "Contenu inconnu." }, 400);
  if (!configured()) return json({ message: "Contenu indisponible." }, 503);
  try {
    // half a minute in Vercel's cache: a change made in the admin shows almost at once
    return json({ data: await readContent(name, q.get("slug") ?? "") }, 200, "public, max-age=0, s-maxage=30");
  } catch (e) {
    console.error("content not read:", e instanceof Error ? e.message : e);
    return json({ message: "Contenu indisponible." }, 503);
  }
}
