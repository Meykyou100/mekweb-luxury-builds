import { MARK_DOT, markSvgPath } from "@site/three/markData";

/** Static 2D rendition of the 3D mark, used when WebGL is unavailable or reduced. */
export function MarkSvg({ className }: { className?: string }) {
  const s = 100,
    ox = 150,
    oy = 130;
  return (
    <svg className={className} viewBox="0 0 300 260" aria-hidden="true">
      <defs>
        <linearGradient id="mk-lacq" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--lacq-1)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--lacq-2)" }} />
          <stop offset="1" style={{ stopColor: "var(--lacq-3)" }} />
        </linearGradient>
        <radialGradient id="mk-gold" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.45" stopColor="#F6D44C" />
          <stop offset="1" stopColor="#9a7a08" />
        </radialGradient>
      </defs>
      <path d={markSvgPath(s, ox, oy)} fill="none" stroke="url(#mk-lacq)" strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={MARK_DOT.x * s + ox} cy={-MARK_DOT.y * s + oy} r={MARK_DOT.r * s} fill="url(#mk-gold)" />
    </svg>
  );
}
