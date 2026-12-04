/* Applies the saved or system theme before first paint (external file: CSP-safe). */
(function () {
  var t = "light";
  try {
    var s = localStorage.getItem("mw-theme");
    t = s === "dark" || s === "light" ? s : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (e) {}
  var r = document.documentElement;
  r.setAttribute("data-theme", t);
  r.style.colorScheme = t;
})();

/* Scroll memory: a refresh (or back navigation) mid-page returns to the same place, without the intro.
   Restoration is done by src/lib/scrollMemory.ts once the page has rendered. */
(function () {
  try {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (!nav || (nav.type !== "reload" && nav.type !== "back_forward") || location.hash) return;
    var o = JSON.parse(sessionStorage.getItem("mw-scroll") || "null");
    if (!o || o.p !== location.pathname || !(o.y > 80)) return;
    window.__mwRestore = o.y;
    var root = document.documentElement;
    root.classList.add("restoring");
    setTimeout(function () { root.classList.remove("restoring"); }, 3000); // failsafe
  } catch (e) {}
})();

/* Opening intro: on every full page load (incl. refresh, not in-app navigation), never with reduced motion or for bots/prerender. */
(function () {
  try {
    var force = /[?&]intro\b/.test(location.search); // ?intro replays it (preview / testing)
    if (!force && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver)) return;
    if (/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return;
    if (window.__mwRestore && !force) return; // landing mid-page: no intro
    var root = document.documentElement;
    root.classList.add("intro-pending");
    // Fetch the intro's images now, in parallel with the JS bundle (otherwise they are only
    // requested once React has rendered the intro). Small files; only when the intro plays.
    ["/brand/mekweb-mark-dark.png", "/brand/mekweb-wordmark-dark.png", "/photos/hero-desk-640.webp", "/photos/hero-desk-1280.webp"].forEach(function (href) {
      var l = document.createElement("link");
      l.rel = "preload";
      l.as = "image";
      l.href = href;
      document.head.appendChild(l);
    });
    // Failsafe: if the app has not taken over within 5 s (JS error, very slow network),
    // drop the dark cover so the page is never stuck behind it.
    setTimeout(function () {
      if (!root.classList.contains("intro-live")) root.classList.remove("intro-pending");
    }, 5000);
  } catch (e) {}
})();
