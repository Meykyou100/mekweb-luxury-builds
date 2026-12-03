import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/inter";
import "./styles/global.css";
import App from "./App";
import { initTheme } from "./lib/theme";
import { initAnalytics } from "./lib/analytics";
import { initScrollMemory } from "./lib/scrollMemory";

document.documentElement.classList.remove("no-js");
initTheme();
initAnalytics();
initScrollMemory();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
