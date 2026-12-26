/* Notifications of the private admin. It keeps nothing offline and never touches the public site. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((all) => all.filter((c) => new URL(c.url).pathname === "/admin"));

self.addEventListener("push", (e) => {
  let m = {};
  try {
    m = e.data.json();
  } catch {
    /* an unreadable message still shows something */
  }
  const open = typeof m.open === "string" ? m.open : "accueil";
  e.waitUntil(
    Promise.all([
      self.registration.showNotification(m.title || "Du nouveau sur votre site", {
        body: m.body || "",
        icon: "/brand/admin-192.png",
        badge: "/brand/admin-badge.png",
        tag: open,
        renotify: true,
        data: { open },
      }),
      windows().then((all) => all.forEach((c) => c.postMessage({ refresh: true }))),
    ]),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const open = e.notification.data?.open ?? "accueil";
  e.waitUntil(
    windows().then((all) => {
      if (!all.length) return self.clients.openWindow(`/admin#${open}`);
      all[0].postMessage({ open });
      return all[0].focus();
    }),
  );
});
