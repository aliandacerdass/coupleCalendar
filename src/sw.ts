/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";
import { clientsClaim } from "workbox-core";

declare let self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
self.skipWaiting();
clientsClaim();

type Push = { title?: string; body?: string; url?: string; tag?: string };

self.addEventListener("push", (event) => {
  let d: Push = {};
  try {
    d = event.data?.json() ?? {};
  } catch {
    d = { body: event.data?.text() };
  }
  event.waitUntil(
    self.registration.showNotification(d.title ?? "Bizim Takvim", {
      body: d.body ?? "",
      icon: "icons/icon-192.png",
      badge: "icons/badge-96.png",
      tag: d.tag,
      data: { url: d.url ?? "" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? "", self.registration.scope).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const win = wins[0] as WindowClient | undefined;
      if (win) {
        win.postMessage({ type: "open", url });
        return win.focus();
      }
      return self.clients.openWindow(url);
    })(),
  );
});
