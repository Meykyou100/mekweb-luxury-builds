import { describe, expect, it } from "vitest";
import {
  briefText,
  defaultRequest,
  normalise,
  quoteRequest,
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

describe("online request", () => {
  it("carries the contact details and the readable summary", () => {
    const q = quoteRequest(filled);
    expect(q).toMatchObject({ kind: "devis", name: "Test Person", company: "Atelier Test", service: "Site vitrine", email: "test@example.com" });
    expect(q.details).toContainEqual(["Entreprise", "Atelier Test"]);
  });
});
