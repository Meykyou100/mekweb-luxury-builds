import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/inter";
import "./styles/global.css";
import App from "./App";
import { initTheme } from "./lib/theme";
import { initAnalytics } from "./lib/analytics";
import { initContactEvents } from "./lib/contactEvents";
import { initScrollMemory } from "./lib/scrollMemory";
import { readPageData } from "./integrations/content";

document.documentElement.classList.remove("no-js");
initTheme();
initAnalytics();
initContactEvents();
initScrollMemory();
readPageData();

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// Pages are prerendered at build time (scripts/prerender.mjs): React takes over the existing HTML.
// /devis?offre=… and /apercu?nom=… start pre-filled, which the prerendered page is not, so they are drawn from scratch.
const prefilled = /^\/(devis|apercu)\b/.test(location.pathname) && location.search !== "";
if (root.hasChildNodes() && !prefilled) hydrateRoot(root, app);
else createRoot(root).render(app);
