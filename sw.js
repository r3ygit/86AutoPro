/* 86AutoPro service worker — handles background push notifications only.
   It does NOT cache pages, so it cannot break your existing site. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}

  const title = data.title || "🚗 New Car Added!";
  const options = {
    body: data.body || "A new car is now available on 86AutoPro.",
    icon: "launchericon-192x192.png",
    badge: "launchericon-96x96.png",
    tag: data.tag || "86autopro-new-car",   // same tag = replaces, never stacks duplicates
    renotify: false,
    data: { url: data.url || "./" },
    vibrate: [80, 40, 80]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "./", self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url === target && "focus" in c) return c.focus();
    }
    if (all.length && "navigate" in all[0]) { await all[0].focus(); return all[0].navigate(target); }
    return self.clients.openWindow(target);
  })());
});
