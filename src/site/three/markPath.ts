import * as THREE from "three";
import { MARK_POINTS } from "./markData";
export { MARK_POINTS, MARK_DOT, MARK_STROKE, markSvgPath } from "./markData";

/** Poly-line with rounded joints, like the logo's soft corners. */
export function buildMarkCurve(cornerRadius = 0.2): THREE.CurvePath<THREE.Vector3> {
  const pts = MARK_POINTS.map(([x, y]) => new THREE.Vector3(x, y, 0));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let start = pts[0].clone();
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
    const inDir = cur.clone().sub(prev).normalize();
    const outDir = next.clone().sub(cur).normalize();
    const r = Math.min(cornerRadius, cur.distanceTo(prev) * 0.4, cur.distanceTo(next) * 0.4);
    const a = cur.clone().addScaledVector(inDir, -r);
    const b = cur.clone().addScaledVector(outDir, r);
    path.add(new THREE.LineCurve3(start, a));
    path.add(new THREE.QuadraticBezierCurve3(a, cur.clone(), b));
    start = b;
  }
  path.add(new THREE.LineCurve3(start, pts[pts.length - 1].clone()));
  return path;
}

