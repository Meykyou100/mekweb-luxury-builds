import { describe, expect, it } from "vitest";
import { cleanQuote, emptyQuote, needs, priceOf, quoteFromLink, quoteLink, quoteRequest, quoteText, quoteWhatsapp, summaryLines, validateQuote, type Quote } from "../integrations/quote";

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
  it("only shows a price for the three websites", () => {
    expect(priceOf(emptyQuote)).toBeFalsy();
    expect(priceOf(filled)).toBe("4 000 DH");
    for (const n of needs) expect(priceOf({ ...emptyQuote, need: n.id })).toBe(n.id === "site" ? "dès 2 300 DH" : "Sur devis");
  });
  it("drops the answers that no longer match when the need changes", () => {
    expect(cleanQuote({ ...filled, need: "boutique", site: "x.ma" })).toMatchObject({ offer: "", goals: [], site: "" });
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

describe("from the services to the quote", () => {
  const open = (choices: Parameters<typeof quoteLink>[0]) => quoteFromLink(new URL(quoteLink(choices), "https://x.ma").searchParams);
  it("arrives with the service and the answers already given", () => {
    expect(open([{ service: "vitrine", goals: ["Recevoir des demandes", "Être trouvé sur Google"] }])).toMatchObject({ need: "site", goals: ["Recevoir des demandes", "Être trouvé sur Google"], also: [], message: "" });
  });
  it("keeps the other services, and what was asked of them", () => {
    const q = open([{ service: "ecommerce", goals: [] }, { service: "seo", goals: ["La vitesse du site"] }, { service: "maintenance", goals: [] }]);
    expect(q).toMatchObject({ need: "boutique", also: ["seo", "maintenance"], message: "SEO : La vitesse du site." });
    expect(summaryLines(q)).toContainEqual(["Avec", "SEO, Maintenance"]);
  });
  it("joins an application and a CRM, which are one need", () => {
    expect(open([{ service: "crm", goals: ["Stock"] }, { service: "sur-mesure", goals: ["Équipe"] }])).toMatchObject({ need: "application", goals: ["Stock", "Équipe"], also: [] });
    expect(open([{ service: "seo", goals: [] }, { service: "crm", goals: ["Stock"] }, { service: "sur-mesure", goals: ["Équipe"] }])).toMatchObject({ also: ["application"], message: "Application ou CRM : Stock, Équipe." });
  });
  it("ignores a link that was tampered with", () => {
    expect(link("service=seo&souhaits=99.<b>&avec=seo,inconnu,x:1,boutique:0.0")).toMatchObject({ need: "seo", goals: [], also: ["boutique"], message: "Boutique en ligne : Paiement par carte." });
    expect(link("avec=seo")).toMatchObject({ need: "", also: [] });
  });
});
