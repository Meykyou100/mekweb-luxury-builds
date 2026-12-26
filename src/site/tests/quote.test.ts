import { describe, expect, it } from "vitest";
import { budgetsFor, cleanQuote, emptyQuote, needs, quoteFromLink, quoteRequest, quoteText, quoteWhatsapp, summaryLines, validateQuote, type Quote } from "../integrations/quote";

const filled: Quote = { ...emptyQuote, need: "site", offer: "professionnel", goals: ["Recevoir des demandes"], delay: "Dans le mois", name: "Test Person", company: "Atelier Test", phone: "+212 600 000 000", consent: true };
const link = (search: string) => quoteFromLink(new URLSearchParams(search));

describe("quote checks", () => {
  it("only asks what is needed at each step", () => {
    expect(Object.keys(validateQuote(emptyQuote, 0))).toEqual(["need"]);
    expect(validateQuote({ ...emptyQuote, need: "boutique" }, 1)).toEqual({});
    expect(Object.keys(validateQuote(emptyQuote, 2))).toEqual(["name", "phone", "consent"]);
    for (const step of [0, 1, 2]) expect(validateQuote(filled, step)).toEqual({});
  });
  it("asks for the address that matches the chosen answer", () => {
    const byMail = { ...filled, phone: "", reply: "email" as const };
    expect(Object.keys(validateQuote(byMail, 2))).toEqual(["email"]);
    expect(validateQuote({ ...byMail, email: "test@example.com" }, 2)).toEqual({});
    expect(validateQuote({ ...filled, email: "test@" }, 2).email).toBeTruthy();
    expect(validateQuote({ ...filled, phone: "0600" }, 2).phone).toBeTruthy();
  });
  it("accepts a website address written the way people write it", () => {
    for (const site of ["monsite.ma", "www.monsite.ma/contact", "https://monsite.ma", ""]) expect(validateQuote({ ...emptyQuote, need: "refonte", site }, 1)).toEqual({});
    for (const site of ["mon site", "monsite", "oui."]) expect(validateQuote({ ...emptyQuote, need: "refonte", site }, 1).site).toBeTruthy();
  });
});

describe("links into the quote page", () => {
  it("arrive with the first answer given", () => {
    expect(link("type=corporate&offre=entreprise")).toMatchObject({ need: "site", offer: "entreprise" });
    expect(link("type=webapp&service=crm")).toMatchObject({ need: "application", offer: "" });
    expect(link("type=other&service=ia").need).toBe("ia");
    expect(link("type=redesign").need).toBe("refonte");
    expect(link("pack=business").offer).toBe("professionnel");
    expect(link("").need).toBe("");
    expect(link("service=toString&type=constructor&pack=valueOf").need).toBe("");
  });
});

describe("quote content", () => {
  it("shows a price for every need, taken from the price list", () => {
    expect(Object.fromEntries(needs.map((n) => [n.id, n.price]))).toMatchObject({ site: "dès 2 300 DH", boutique: "dès 4 800 DH", refonte: "Sur devis", seo: "1 500 DH / mois" });
  });
  it("never offers a budget below the starting price, nor asks when the price is known", () => {
    expect(budgetsFor({ ...emptyQuote, need: "application" }).map((b) => b.id)).toEqual(["5000-10000", "10000+", "inconnu"]);
    expect(budgetsFor(filled)).toEqual([]);
    expect(budgetsFor({ ...emptyQuote, need: "seo" })).toEqual([]);
  });
  it("drops the answers that no longer match when the need changes", () => {
    expect(cleanQuote({ ...filled, need: "boutique", site: "x.ma", budget: "1500-2500" })).toMatchObject({ offer: "", goals: [], site: "", budget: "" });
  });
  it("sends the contact details and a readable summary", () => {
    const r = quoteRequest(filled);
    expect(r).toMatchObject({ kind: "devis", name: "Test Person", company: "Atelier Test", service: "Site professionnel" });
    expect(r.details).toEqual(summaryLines(filled));
    expect(r.details).toContainEqual(["Offre", "Site professionnel (4 000 DH)"]);
    expect(quoteWhatsapp(filled)).toContain("https://wa.me/212708465603?text=");
    expect(quoteText(filled)).toContain("• Entreprise : Atelier Test");
  });
});
