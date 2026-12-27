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
};

export function ServiceIcon({ id, size = 26 }: { id: ServiceId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[id]}
    </svg>
  );
}
