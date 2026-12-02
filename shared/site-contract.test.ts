// The website's quote payload must be accepted by the backend's strict schema.
import { describe, expect, it } from "vitest";
import { submitSchema } from "./schemas";
import { defaultRequest, normalise, type ProjectRequest } from "../src/site/integrations/quote";

const base = { businessName: "Test", fullName: "Test", email: "t@example.com", consent: true };
const cases: [string, ProjectRequest][] = [
  ["defaults + required", { ...defaultRequest, ...base, projectType: "showcase", objective: "Plus de clients" }],
  ["full whatsapp / pack", { ...defaultRequest, ...base, projectType: "corporate", packageId: "business", objective: "Image", phone: "+212 708 465 603", contactMethod: "whatsapp", languages: ["fr", "ar"], features: ["contact", "payments", "blog"], budget: "2500-5000", urgency: "1month", launchDate: "2027-03-01" }],
  ["redesign", { ...defaultRequest, ...base, projectType: "redesign", existingWebsite: "https://exemple.ma", objective: "Moderniser" }],
  ["landing drops features", { ...defaultRequest, ...base, projectType: "landing", features: ["contact", "payments", "cms"], objective: "Campagne" }],
];

describe("quote payload matches the backend submitSchema", () => {
  it.each(cases)("%s", (_name, req) => {
    const r = submitSchema.safeParse({ request: normalise(req), idempotencyKey: "3f2b8f0e-4b8a-4c1e-9a55-0c6a2b7d9e11", challengeToken: "token", website: "", documentIds: [] });
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
});
