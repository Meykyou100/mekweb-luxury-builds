import type { ReactNode } from "react";
import type { CaseStudy } from "@site/content/site";

/**
 * Abstract, code-drawn previews for case studies (no stock imagery).
 * Replace with real screenshots by passing `image`.
 */
export function CaseMedia({ kind, image, alt = "" }: { kind: "platform" | "site"; image?: string; alt?: string }) {
  if (image) return <img src={image} alt={alt} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <div className={`mock${kind === "site" ? " mock--site" : ""}`} aria-hidden="true">
      <div className="mock__win">
        <div className="mock__bar">
          <i />
          <i />
          <i />
        </div>
        {kind === "platform" ? (
          <div className="mock__body">
            <div className="mock__side">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <div className="mock__main">
              <div className="mock__kpis">
                <span />
                <span />
                <span />
              </div>
              <div className="mock__rows">
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mock__body" />
        )}
      </div>
    </div>
  );
}

/** Desktop + phone frames around real screenshots of a project. */
export function DeviceMockup({ desktop, mobile, label, children }: { desktop?: string; mobile?: string; label: string; children?: ReactNode }) {
  return (
    <div className="devices" role="img" aria-label={label}>
      <div className="device device--desktop">
        <div className="device__bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="device__screen">{desktop ? <img src={desktop} alt="" loading="lazy" decoding="async" /> : children}</div>
      </div>
      {mobile && (
        <div className="device device--phone">
          <div className="device__screen">
            <img src={mobile} alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      )}
    </div>
  );
}

/** A project's visual: real screenshots in device frames when available, the drawn preview otherwise. */
export function ProjectMedia({ c }: { c: CaseStudy }) {
  return c.shots ? (
    <DeviceMockup desktop={c.shots.desktop} mobile={c.shots.mobile} label={`Captures du projet ${c.title} sur ordinateur et sur mobile`} />
  ) : (
    <CaseMedia kind={c.visual} />
  );
}
