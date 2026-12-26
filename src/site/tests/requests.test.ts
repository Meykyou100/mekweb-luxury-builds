// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "../../../api/requests";
import { bookingRequest, bookingSentence, emptyBooking, firstOpenDay, isOpen, monthDays, toIso, validateBooking, type Booking } from "../integrations/booking";
import { newRequestKey, requestsEnabled, sendRequest } from "../integrations/requests";

const today = new Date(2026, 11, 25); // a Friday
const booking: Booking = { ...emptyBooking, date: "2026-12-29", moment: "matin", name: "Test Client", phone: "+212 600 000 000" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("booking", () => {
  it("opens weekdays only, from tomorrow", () => {
    expect(isOpen(today, today)).toBe(false);
    expect(isOpen(new Date(2026, 11, 26), today)).toBe(false); // Saturday
    expect(toIso(firstOpenDay(today)!)).toBe("2026-12-28");
    expect(isOpen(new Date(2027, 5, 1), today)).toBe(false); // too far
  });
  it("always draws six weeks starting on Monday", () => {
    const d = monthDays(2027, 1); // February 2027 starts on a Monday
    expect(d).toHaveLength(42);
    expect([d[0].getDay(), toIso(d[0])]).toEqual([1, "2027-02-01"]);
  });
  it("asks for a day, a moment, a name and a number", () => {
    expect(Object.keys(validateBooking(emptyBooking, today))).toEqual(["date", "moment", "name", "phone"]);
    expect(validateBooking(booking, today)).toEqual({});
    expect(validateBooking({ ...booking, date: "2026-12-20" }, today).date).toBeTruthy();
  });
  it("writes the appointment in words", () => {
    expect(bookingSentence(booking)).toBe("Mardi 29 décembre, le matin, sur WhatsApp");
    expect(bookingSentence({ ...booking, date: "2027-01-01" })).toContain("Vendredi 1er janvier");
  });
});

describe("the forms never pretend to have sent something", () => {
  it("stay on WhatsApp / e-mail when the server is missing or not connected", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 200 })));
    expect(await requestsEnabled()).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await requestsEnabled()).toBe(false);
    await expect(sendRequest(bookingRequest(booking), newRequestKey(), "")).rejects.toThrow(/WhatsApp/);
  });
  it("reject an answer without a reference", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ saved: true })));
    await expect(sendRequest(bookingRequest(booking), newRequestKey(), "")).rejects.toThrow();
  });
});

describe("api/requests", () => {
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    POST(new Request("https://www.mekwebagency.com/api/requests", { method: "POST", headers: { origin: "https://www.mekwebagency.com", "x-real-ip": "203.0.113.7", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }));
  const payload = () => ({ ...bookingRequest(booking), key: newRequestKey(), website: "" });
  let db: { rows: Record<string, unknown>[]; mails: Record<string, unknown>[]; failing: boolean };

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-25T10:00:00Z"), toFake: ["Date"] });
    vi.stubEnv("SUPABASE_URL", "https://test.supabase.co");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("NOTIFY_EMAIL", "owner@example.com");
    db = { rows: [], mails: [], failing: false };
    vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
      if (url.includes("resend")) return db.mails.push(JSON.parse(init.body as string)), Response.json({ id: "1" });
      expect(new Headers(init.headers).get("authorization")).toBeNull(); // new-style secret keys are not tokens
      if (db.failing) return new Response("down", { status: 500 });
      const q = new URL(url).searchParams;
      if (init.method === "POST") {
        const row = { ...JSON.parse(init.body as string), id: "1", reference: `MW-${db.rows.length + 1}` };
        db.rows.push(row);
        return Response.json([{ reference: row.reference }], { status: 201 });
      }
      if (!q.has("key") && !q.has("ip_hash")) return Response.json([]); // the "are you there" question
      const [col, value] = q.has("key") ? ["key", q.get("key")!.slice(3)] : ["ip_hash", q.get("ip_hash")!.slice(3)];
      return Response.json(db.rows.filter((r) => r[col] === value));
    });
  });

  it("is off until the database is connected", async () => {
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const on = await (await GET()).json();
    expect(on).toEqual({ enabled: true, url: "https://test.supabase.co", key: "sb_publishable_test" }); // never the secret key
    db.failing = true; // paused, or the tables are missing
    expect(await (await GET()).json()).toEqual({ enabled: false });
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    expect(await (await GET()).json()).toEqual({ enabled: false });
    expect((await post(payload())).status).toBe(503);
  });
  it("saves a call, warns by e-mail and never stores the IP address", async () => {
    const res = await post(payload());
    expect([res.status, await res.json()]).toEqual([201, { saved: true, reference: "MW-1" }]);
    expect(db.rows[0]).toMatchObject({ kind: "rdv", meeting_date: "2026-12-29", meeting_moment: "matin", meeting_type: "whatsapp" });
    expect(JSON.stringify(db.rows[0])).not.toContain("203.0.113.7");
    expect(db.mails[0].subject).toContain("Appel le 29/12/2026");
  });
  it("saves the same form once", async () => {
    const p = payload();
    await post(p);
    expect(await (await post(p)).json()).toEqual({ saved: true, reference: "MW-1" });
    expect([db.rows.length, db.mails.length]).toEqual([1, 1]);
  });
  it("cannot be used to set private fields", async () => {
    await post({ ...payload(), status: "won", notes: "x", id: "y" });
    expect(db.rows[0]).not.toHaveProperty("notes");
    expect(db.rows[0]).not.toHaveProperty("status");
  });
  it("refuses other sites, robots, bad input and floods", async () => {
    expect((await post(payload(), { origin: "https://evil.example" })).status).toBe(403);
    expect((await post({ ...payload(), website: "spam" })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect((await post("x".repeat(50_000))).status).toBe(413);
    expect((await post({ ...payload(), name: " " })).status).toBe(422);
    expect((await post({ ...payload(), phone: "" })).status).toBe(422);
    expect((await post({ ...payload(), meeting: { type: "visio", date: "2020-01-01", moment: "matin" } })).status).toBe(422);
    expect((await post({ ...payload(), key: "eq.1&x=1" })).status).toBe(422);
    expect(db.rows).toHaveLength(0);
    for (let i = 0; i < 5; i++) expect((await post(payload())).status).toBe(201);
    expect((await post(payload())).status).toBe(429);
  });
  it("says so when saving fails", async () => {
    db.failing = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await post(payload());
    expect([res.status, (await res.json()).saved]).toEqual([502, false]);
  });
});
