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

/* Opening intro: on every full page load (incl. refresh, not in-app navigation), never with reduced motion or for bots/prerender. */
(function () {
  try {
    var force = /[?&]intro\b/.test(location.search); // ?intro replays it (preview / testing)
    if (!force && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver)) return;
    if (/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return;
    var root = document.documentElement;
    root.classList.add("intro-pending");
    // Failsafe: if the app has not taken over within 5 s (JS error, very slow network),
    // drop the dark cover so the page is never stuck behind it.
    setTimeout(function () {
      if (!root.classList.contains("intro-live")) root.classList.remove("intro-pending");
    }, 5000);
  } catch (e) {}
})();
