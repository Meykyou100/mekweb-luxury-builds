import { describe, expect, it } from "vitest";
import { pricing, services } from "../content/site";
import { cleanQuote, emptyQuote, needs, priceOf, quoteFromLink, quoteLink, quoteRequest, quoteText, quoteWhatsapp, REPLACE, summaryLines, validateQuote, type Quote } from "../integrations/quote";

const filled: Quote = { ...emptyQuote, need: "site", offer: "professionnel", goals: ["Recevoir des demandes"], delay: "Dans le mois", name: "Test Person", company: "Atelier Test", phone: "+212 600 000 000", consent: true };
const link = (search: string) => quoteFromLink(new URLSearchParams(search));

describe("quote checks", () => {
  it("only asks what is needed at each step", () => {
    expect(Object.keys(validateQuote(emptyQuote, 0))).toEqual(["need"]);
    expect(validateQuote({ ...emptyQuote, need: "crm" }, 1)).toEqual({});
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
    const replacing = { ...emptyQuote, need: "site" as const, goals: [REPLACE] };
    for (const site of ["monsite.ma", "www.monsite.ma/contact", "https://monsite.ma", ""]) expect(validateQuote({ ...replacing, site }, 1)).toEqual({});
    for (const site of ["mon site", "monsite", "oui."]) expect(validateQuote({ ...replacing, site }, 1).site).toBeTruthy();
    expect(cleanQuote({ ...replacing, site: "monsite.ma" }).site).toBe("monsite.ma");
    expect(cleanQuote({ ...replacing, goals: [], site: "monsite.ma" }).site).toBe("");
  });
});

describe("links into the quote page", () => {
  it("arrive with the first answer given", () => {
    expect(link("type=corporate&offre=entreprise")).toMatchObject({ need: "site", offer: "entreprise" });
    expect(link("type=webapp&service=crm")).toMatchObject({ need: "crm", offer: "" });
    expect(link("type=other&service=ia").need).toBe("ia");
    expect(link("pack=business").offer).toBe("professionnel");
    expect(link("").need).toBe("");
    expect(link("service=toString&type=constructor&pack=valueOf").need).toBe("");
  });
});

describe("links to the services we no longer offer", () => {
  it("open on the closest need, without answers picked by mistake", () => {
    for (const old of ["type=ecommerce&service=ecommerce", "service=refonte&souhaits=0.2", "type=redesign"]) expect(link(old)).toMatchObject({ need: "site", goals: [] });
    expect(link("service=sur-mesure&type=webapp")).toMatchObject({ need: "crm", goals: [] });
    for (const old of ["type=other&service=seo", "service=maintenance", "service=design-marketing"]) expect(link(old).need).toBe("");
  });
});

describe("quote content", () => {
  it("only shows a price for the three websites", () => {
    expect(priceOf(emptyQuote)).toBeFalsy();
    expect(priceOf(filled)).toBe("4 000 DH");
    for (const n of needs) expect(priceOf({ ...emptyQuote, need: n.id })).toBe(n.id === "site" ? "dès 2 300 DH" : "Sur devis");
  });
  it("drops the answers that no longer match when the need changes", () => {
    expect(cleanQuote({ ...filled, need: "crm", site: "x.ma" })).toMatchObject({ offer: "", goals: [], site: "" });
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
    const q = open([{ service: "vitrine", goals: [] }, { service: "ia", goals: ["Relancer les clients"] }, { service: "crm", goals: [] }]);
    expect(q).toMatchObject({ need: "site", goals: [], also: ["ia", "crm"], message: "Automatisation IA : Relancer les clients." });
    expect(summaryLines(q)).toContainEqual(["Avec", "Automatisation IA, CRM"]);
  });
  it("ignores a link that was tampered with", () => {
    expect(link("service=ia&souhaits=99.<b>&avec=ia,inconnu,x:1,crm:0.0")).toMatchObject({ need: "ia", goals: [], also: ["crm"], message: "CRM : Clients et prospects." });
    expect(link("avec=crm")).toMatchObject({ need: "", also: [] });
  });
});

describe("the catalogue", () => {
  it("has three services: websites, AI and CRM", () => {
    expect(services.map((s) => s.id)).toEqual(["vitrine", "ia", "crm"]);
    expect(pricing.projects.map((p) => p.service)).toEqual(["ia", "crm"]);
  });
});
