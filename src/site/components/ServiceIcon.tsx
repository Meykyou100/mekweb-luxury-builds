import type { ServiceId } from "@site/content/site";

/** Line icons for each service (24px grid, 1.6 stroke, currentColor). */
const paths: Record<ServiceId, JSX.Element> = {
  vitrine: (
    <>
      <rect x="2.5" y="4" width="19" height="15" rx="2.5" />
      <path d="M2.5 8.5h19M5.5 6.25h.01M8 6.25h.01" />
      <path d="M6 12h6M6 15h4" />
      <rect x="14.5" y="11.5" width="4" height="4" rx="1" />
    </>
  ),
  ecommerce: (
    <>
      <path d="M5 7.5h14l-1.1 11.2a2 2 0 0 1-2 1.8H8.1a2 2 0 0 1-2-1.8L5 7.5Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  refonte: (
    <>
      <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
      <path d="M4 3.5V8h4.5" />
      <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
      <path d="M20 20.5V16h-4.5" />
    </>
  ),
  "sur-mesure": (
    <>
      <path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  crm: (
    <>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3 19.5a6 6 0 0 1 12 0" />
      <path d="M16 5.5a3.25 3.25 0 0 1 0 6.25M18.5 19.5a6 6 0 0 0-3-5.2" />
    </>
  ),
  ia: (
    <>
      <path d="M11 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z" />
      <path d="M18.5 15c.3 1.7 1.1 2.5 2.8 2.8-1.7.3-2.5 1.1-2.8 2.8-.3-1.7-1.1-2.5-2.8-2.8 1.7-.3 2.5-1.1 2.8-2.8Z" />
    </>
  ),
  seo: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.25 15.25 5.25 5.25" />
      <path d="m7.5 12 2-2 1.75 1.5L13.5 9" />
    </>
  ),
  "design-marketing": (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M3 9.5h18M9.5 9.5V21M15 9.5V21" />
      <path d="M7 6.25h.01" />
    </>
  ),
  maintenance: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m8.75 12 2.25 2.25 4.25-4.5" />
    </>
  ),
};

export function ServiceIcon({ id, size = 26 }: { id: ServiceId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[id]}
    </svg>
  );
}
