self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const titulo = data.titulo || "SOTE San Jorge";
  const options = {
    body: data.mensaje || "",
    icon: "/icons/logo.png",
    badge: "/icons/logo.png",
    vibrate: [120, 60, 120],
    tag: data.tag || "sote-mensaje",
    renotify: true,
    data: { ruta: data.ruta || "/" },
  };
  event.waitUntil(self.registration.showNotification(titulo, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const ruta = event.notification.data?.ruta || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        try {
          const url = new URL(client.url);
          if (url.pathname === ruta && "focus" in client) {
            return client.focus();
          }
        } catch {
          continue;
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(ruta);
      }
      return undefined;
    }),
  );
});
