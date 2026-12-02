import { afterEach, describe, expect, it, vi } from "vitest";
import {
  briefText,
  checkOnline,
  defaultRequest,
  normalise,
  submitQuote,
  validate,
  whatsappHref,
  type ProjectRequest,
} from "../integrations/quote";

const filled: ProjectRequest = {
  ...defaultRequest,
  projectType: "showcase",
  packageId: "essential",
  businessName: "Atelier Test",
  objective: "Recevoir plus de demandes",
  fullName: "Test Person",
  email: "test@example.com",
  phone: "+212 600 000 000",
  contactMethod: "whatsapp",
  features: ["contact", "payments"],
  consent: true,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("validation", () => {
  it("requires a project type and an objective on step 0 (project)", () => {
    const e = validate(defaultRequest, 0);
    expect(e.projectType && e.objective).toBeTruthy();
    expect(validate(filled, 0)).toEqual({});
  });
  it("requires the site to redesign", () => {
    expect(validate({ ...filled, projectType: "redesign" }, 0).existingWebsite).toBeTruthy();
  });
  it("requires at least one language even though the field is optional-looking", () => {
    expect(validate({ ...filled, languages: [] }, 0).languages).toBeTruthy();
  });
  it("requires name, business, email, consent and phone when WhatsApp is preferred on step 1 (contact)", () => {
    const e = validate({ ...defaultRequest, contactMethod: "whatsapp" }, 1);
    expect(e.email && e.consent && e.phone && e.fullName && e.businessName).toBeTruthy();
    expect(validate(filled, 1)).toEqual({});
  });
});

describe("normalise", () => {
  it("drops features the backend rejects for the project type", () => {
    expect(normalise(filled).features).toEqual(["contact"]);
  });
});

describe("hand-off", () => {
  it("builds a WhatsApp link with the brief", () => {
    expect(whatsappHref(filled)).toContain("https://wa.me/212708465603?text=");
    expect(briefText(filled)).toContain("Atelier Test");
  });
});

describe("online submission is never faked", () => {
  it("is off without configuration and never calls fetch", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await checkOnline()).toBe(false);
    await expect(submitQuote({ request: filled, challengeToken: "t", idempotencyKey: "k", honeypot: "" })).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });
  it("rejects a response without a saved reference", async () => {
    vi.stubEnv("VITE_QUOTE_API", "same-origin");
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "public-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ saved: false }), { status: 200 })));
    await expect(submitQuote({ request: filled, challengeToken: "t", idempotencyKey: "k", honeypot: "" })).rejects.toThrow();
  });
  it("returns the server reference on real success", async () => {
    vi.stubEnv("VITE_QUOTE_API", "same-origin");
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "public-key");
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ saved: true, reference: "MW-1" }), { status: 201 }));
    vi.stubGlobal("fetch", f);
    await expect(submitQuote({ request: filled, challengeToken: "t", idempotencyKey: "k", honeypot: "" })).resolves.toEqual({ reference: "MW-1" });
    expect(f.mock.calls[0][0]).toBe("/api/project-requests");
  });
});

