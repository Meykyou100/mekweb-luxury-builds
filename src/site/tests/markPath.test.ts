import { describe, expect, it } from "vitest";
import { buildMarkCurve, markSvgPath, MARK_POINTS } from "../three/markPath";

describe("mark geometry", () => {
  it("builds a continuous rounded curve through the logo points", () => {
    const c = buildMarkCurve();
    expect(c.getPointAt(0).x).toBeCloseTo(MARK_POINTS[0][0]);
    expect(c.getPointAt(1).y).toBeCloseTo(MARK_POINTS[4][1]);
    expect(c.getLength()).toBeGreaterThan(4);
  });
  it("produces an SVG path", () => {
    expect(markSvgPath()).toMatch(/^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+){4}$/);
  });
});
