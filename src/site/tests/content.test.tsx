import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { firstOpenDay, isOpen } from "@site/integrations/booking";
import { contactKind } from "@site/lib/contactEvents";
import { french, Markdown, readingTime } from "@site/lib/markdown";
import { business } from "@site/content/site";
import { calendarFile, csv, firstMessage, received, remaining, slugify, sums, toAmount } from "../../admin/format";
import type { Project, Request } from "../../admin/store";

const html = (source: string) => render(<Markdown source={source} />).container.innerHTML;

describe("article text", () => {
  it("turns the simple format into a page", () => {
    expect(html("## Titre\n\nUn **mot** et *un autre*.\n\n- a\n- b\n\n1. x\n2. y\n\n> cité")).toBe(
      "<h2>Titre</h2><p>Un <strong>mot</strong> et <em>un autre</em>.</p><ul><li>a</li><li>b</li></ul><ol><li>x</li><li>y</li></ol><blockquote><p>cité</p></blockquote>",
    );
  });
  it("never lets an article run code", () => {
    expect(html("<script>alert(1)</script>")).toBe("<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
    expect(html("[a](javascript:alert(1)) [b](data:text/html,x) [c](//evil.example)")).not.toContain("<a");
    expect(html('![x](javascript:alert(1)) \n\n![y"onerror=1](http://x/a.png)')).not.toContain("<img");
  });
  it("opens other sites in a new tab, and ours in place", () => {
    expect(html("[a](https://example.com)")).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html("[a](/contact)")).toBe('<p><a href="/contact">a</a></p>');
  });
  it("keeps French punctuation with its word", () => {
    expect(french("Combien ? « Oui » : 4 800 DH")).toBe("Combien\u00a0? «\u00a0Oui\u00a0»\u00a0: 4\u00a0800\u00a0DH");
  });
  it("estimates the reading time", () => {
    expect(readingTime("mot ")).toBe(1);
    expect(readingTime("mot ".repeat(620))).toBe(3);
  });
});

describe("days chosen in the admin", () => {
  const today = new Date(2026, 11, 25); // a Friday
  it("follows open days and closed dates", () => {
    const rules = { openDays: [6], closed: ["2026-12-26"], firstDay: 1, lastDay: 60 };
    expect(isOpen(new Date(2026, 11, 26), today, rules)).toBe(false);
    expect(firstOpenDay(today, rules)).toEqual(new Date(2027, 0, 2));
  });
  it("accepts that every day is closed", () => {
    expect(firstOpenDay(today, { openDays: [], closed: [], firstDay: 1, lastDay: 60 })).toBeNull();
  });
});

describe("contact links", () => {
  it("recognises ours only", () => {
    expect(contactKind(`${business.whatsapp}?text=x`)).toBe("whatsapp");
    expect(contactKind("tel:+212")).toBe("telephone");
    expect(contactKind("mailto:a@b.c")).toBe("email");
    expect(contactKind(business.instagram.url)).toBe("instagram");
    expect(contactKind("https://example.com")).toBeNull();
    expect(contactKind("/contact")).toBeNull();
  });
});

describe("admin helpers", () => {
  const r = { id: "1", reference: "MW-1", name: "Aya; Démo", phone: "+212 600", email: "", service: "", message: "Ligne 1\nLigne 2, suite", meeting_type: "visio", meeting_date: "2026-12-31", meeting_time: "23:45" } as Request;
  it("makes addresses from titles", () => {
    expect(slugify("Où acheter ? L’été à Salé, cœur & Cie")).toBe("ou-acheter-l-ete-a-sale-coeur-cie");
    expect(slugify("???")).toBe("");
  });
  it("puts the agreed hour in the message", () => {
    expect(firstMessage(r)).toContain("jeudi 31 décembre à 23 h 45 (heure du Maroc)");
    expect(firstMessage({ ...r, meeting_time: "09:00" })).toContain("à 9 h (heure");
  });
  it("writes a valid calendar file, even past midnight", async () => {
    const reader = new FileReader();
    const text = await new Promise<string>((ok) => {
      reader.onload = () => ok(String(reader.result));
      reader.readAsText(calendarFile(r));
    });
    expect(text).toContain("DTSTART;TZID=Africa/Casablanca:20261231T234500\r\n");
    expect(text).toContain("DTEND;TZID=Africa/Casablanca:20270101T001500\r\n");
    expect(text).toContain("SUMMARY:Appel avec Aya\\; Démo\\, en visio");
    expect(text.replace(/\r\n /g, "")).toContain("Ligne 1\\nLigne 2\\, suite");
    for (const line of text.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
  it("exports without letting Excel run a formula", () => {
    expect(csv([["=1+1", "+212 600-000", 'a;"b"', "@x"]])).toBe('\ufeff\'=1+1;+212 600-000;"a;""b""";\'@x');
  });
});

describe("money of the projects", () => {
  const project = (price: number, currency: "DH" | "€", ...paid: number[]) => ({ price, currency, payments: paid.map((amount) => ({ amount })) }) as unknown as Project;
  it("reads an amount however it is typed", () => {
    expect(["2300", "2 300", "2.300", "2\u202f300", "1 250,5", "1250.50", "12.345,75", "", "abc", "-5"].map(toAmount)).toEqual([2300, 2300, 2300, 2300, 1250.5, 1250.5, 12345.75, 0, 0, 0]);
  });
  it("counts what is left without rounding errors", () => {
    expect(received(project(1, "DH", 0.1, 0.2))).toBe(0.3);
    expect(remaining(project(2300, "DH", 1000, 1299.9))).toBe(0.1);
    expect(remaining(project(900, "€", 950))).toBe(-50);
  });
  it("never adds dirhams to euros", () => {
    expect(sums([project(2300, "DH", 300), project(900, "€")], remaining).replace(/\s/g, " ")).toBe("2 000 DH et 900 €");
    expect(sums([], remaining)).toBe("0 DH");
  });
});
