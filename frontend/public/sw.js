
self.addEventListener("push", (event) => {
  let notification = {
    title: "Appointee",
    body: "You have a new notification.",
    url: "/business/dashboard",
  };

  if (event.data) {
    try {
      notification = {
        ...notification,
        ...event.data.json(),
      };
    } catch (error) {
      console.error("Unable to read push notification:", error);
    }
  }

  event.waitUntil(
    self.registration.showNotification(notification.title, {
      body: notification.body,
      icon: "/appointee-logo.jpg",
      badge: "/appointee-logo.jpg",
      data: {
        url: notification.url || "/business/dashboard",
      },
    })
  );
});

// Open the relevant Appointee page when notification is clicked
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/business/dashboard",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(targetUrl).then(() => client.focus());
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
