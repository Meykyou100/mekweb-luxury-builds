import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SitePreview } from "@site/components/SitePreview";
import { blend, colors, contrastWithWhite, exampleDomain, fit, hexOf, mainColor, previewFromLink, previewLink, previewMessage, readable, trades, type Preview } from "@site/content/apercu";
import { quoteFromLink, quoteRequest, withPreview } from "@site/integrations/quote";

const read = (link: string) => previewFromLink(new URLSearchParams(link.split("?")[1]));
const cafe: Preview = { trade: "restaurant", name: "Café Zitoun & Fils", city: "Salé", color: "vert" };

describe("preview link", () => {
  it("opens the same preview", () => {
    expect(read(previewLink(cafe))).toEqual(cafe);
    expect(read(previewLink({ ...cafe, name: "مطعم الزيتون" })).name).toBe("مطعم الزيتون");
  });
  it("falls back on known answers", () => {
    expect(read("/apercu")).toEqual({ trade: "restaurant", name: "", city: "", color: "bordeaux" });
    expect(read("/apercu?metier=toString&couleur=__proto__")).toEqual({ trade: "restaurant", name: "", city: "", color: "bordeaux" });
    expect(read("/apercu?metier=voitures").color).toBe("nuit");
  });
  it("keeps a colour of the visitor's own, always dark enough for white text", () => {
    expect(read(previewLink({ ...cafe, color: "#1f6f8f" }))).toEqual({ ...cafe, color: "#1f6f8f" });
    expect(contrastWithWhite(hexOf(read("/apercu?couleur=ffee00").color))).toBeGreaterThan(4.5);
    for (const wrong of ["ffee0", "ffee00;x", "url(x)", "zzzzzz"]) expect(read(`/apercu?couleur=${encodeURIComponent(wrong)}`).color).toBe("bordeaux");
  });
  it("carries short plain text only", () => {
    expect(read("/apercu?nom=%3Cimg+src%3Dx%3E").name).toBe("img src=x");
    expect(read("/apercu?nom=Gagnez+https://evil.example/x+ici").name).toBe("Gagnez ici");
    expect(read(`/apercu?nom=${"a".repeat(300)}`).name).toHaveLength(40);
  });
});

describe("example site", () => {
  it("shows the name and the city for every trade", () => {
    for (const { id, color } of trades) {
      for (const device of ["pc", "tel"] as const) {
        const { container, unmount } = render(<SitePreview preview={{ trade: id, name: "Dar Zitoun", city: "Fès", color }} device={device} />);
        expect(container.textContent).toContain("Dar Zitoun");
        expect(container.textContent).toContain("Fès");
        // it works like a site, but never leaves the page, asks for data, or counts as a title of our page
        expect(container.querySelector("a, input, textarea, form, h1, h2, h3")).toBeNull();
        for (const b of container.querySelectorAll("button")) expect(b.textContent || b.getAttribute("aria-label")).toBeTruthy();
        unmount();
      }
    }
  });
  it("tells the owner about every request, in every trade", () => {
    for (const { id, color } of trades) {
      const onSend = vi.fn();
      const { container, unmount } = render(<SitePreview preview={{ trade: id, name: "", city: "", color }} device="tel" onSend={onSend} />);
      for (const b of container.querySelectorAll("button")) fireEvent.click(b);
      // WhatsApp, and at least one request that belongs to the trade
      expect(onSend.mock.calls.length, id).toBeGreaterThanOrEqual(2);
      for (const [sent] of onSend.mock.calls) {
        expect(sent.title, id).toBeTruthy();
        expect(sent.text, id).toBeTruthy();
      }
      unmount();
    }
  });
  it("never shows a price, a rating or a phone number", () => {
    for (const { id, color } of trades) {
      const { container, unmount } = render(<SitePreview preview={{ trade: id, name: "", city: "", color }} device="pc" />);
      expect(container.textContent).not.toMatch(/\bDH\b|MAD|€|★|\bavis\b|\+212/i);
      unmount();
    }
  });
  it("sets long names smaller", () => {
    expect(fit("Rive")).toBe(1);
    expect(fit("Centre médical international Hay Riad")).toBeLessThan(0.6);
    expect(fit("a".repeat(40))).toBe(0.4);
  });
  it("writes an example address", () => {
    expect(exampleDomain("Café Zitoun & Fils")).toBe("cafe-zitoun-et-fils.ma");
    expect(exampleDomain("مطعم")).toBe("votre-site.ma");
  });
  it("keeps white text readable on every colour", () => {
    const light = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    for (const c of colors) expect(1.05 / (light(c.hex) + 0.05)).toBeGreaterThan(4.5);
    for (const hex of ["#ffffff", "#ffd000", "#00ff66", "#7fb2ff", "#123456"]) expect(1.05 / (light(readable(hex)) + 0.05)).toBeGreaterThan(4.5);
    expect(readable("#123456")).toBe("#123456");
    expect(blend("#000000", "#ffffff", 0.5)).toBe("#808080");
  });
});

describe("colour of a logo", () => {
  const picture = (...parts: [number[], number][]) => parts.flatMap(([px, n]) => Array.from({ length: n }, () => px).flat());
  it("takes the main colour, not the background", () => {
    const hex = mainColor(picture([[255, 255, 255, 255], 700], [[20, 20, 22, 255], 120], [[200, 30, 40, 255], 180], [[0, 0, 0, 0], 400]))!;
    const [red, green, blue] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    expect(red).toBeGreaterThan(150);
    expect(Math.max(green, blue)).toBeLessThan(80);
  });
  it("leaves the chosen colour alone when the logo is black, white or empty", () => {
    expect(mainColor(picture([[255, 255, 255, 255], 500], [[10, 10, 10, 255], 500]))).toBeNull();
    expect(mainColor(picture([[200, 30, 40, 0], 1000]))).toBeNull();
  });
});

describe("from the preview to the quote", () => {
  it("fills in the company and says which preview was chosen", () => {
    const q = withPreview(quoteFromLink(new URLSearchParams("service=vitrine")), cafe);
    expect(q.need).toBe("site");
    expect(q.company).toBe("Café Zitoun & Fils");
    expect(q.message).toBe(previewMessage(cafe));
    expect(q.message).toContain("Restaurant, couleur vert, à Salé");
    expect(read(q.message.split("\n")[1])).toEqual(cafe);
    expect(quoteRequest({ ...q, name: "Aya", phone: "0600000000", consent: true }).message).toContain("https://www.mekwebagency.com/apercu?");
  });
  it("says which colour the visitor made", () => {
    expect(previewMessage({ ...cafe, color: "#1f6f8f" })).toContain("#1f6f8f");
  });
  it("leaves other requests alone", () => {
    const q = quoteFromLink(new URLSearchParams("service=crm"));
    expect(withPreview(q, undefined)).toBe(q);
  });
});
