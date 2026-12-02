/**
 * Centralised brand settings. CSS reads the same values through
 * custom properties in src/styles/tokens.css. Keep both in sync.
 */
export const brand = {
  name: "MekWeb Agency",
  shortName: "MekWeb",
  logo: {
    /** Official logo, exactly as supplied (transparent padding trimmed only). */
    full: "/brand/mekweb-logo-trim.png",
    /** Official dark-background variant: black elements in white, AGENCY yellow unchanged. */
    fullDark: "/brand/mekweb-logo-trim-dark.png",
    original: "/brand/mekweb-logo.png",
    mark: "/brand/mekweb-mark.png",
    width: 957,
    height: 307,
  },
  colors: {
    yellow: "#F6D44C", // sampled from the official logo
    ink: "#0A0A0B",
    paper: "#F4F2EC",
    obsidian: "#0B0B0D",
  },
  siteUrl: "https://www.mekwebagency.com",
  locale: "fr_MA",
} as const;
