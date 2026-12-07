
import api from "./api";

// Convert the VAPID public key into the format required by PushManager
const urlBase64ToUint8Array = (base64String: string) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from(
    [...rawData].map((character) => character.charCodeAt(0))
  );
};

// Check whether this browser supports push notifications
export const isPushNotificationSupported = () => {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
};

// Enable notifications on the current device
export const enablePushNotifications = async () => {
  if (!isPushNotificationSupported()) {
    throw new Error(
      "Push notifications are not supported by this browser."
    );
  }

  if (!window.isSecureContext) {
    throw new Error(
      "Notifications require HTTPS or localhost."
    );
  }

  // Ask the user for permission
  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  // Register the service worker
  const registration = await navigator.serviceWorker.register("/sw.js");

  await navigator.serviceWorker.ready;

  // Retrieve the public VAPID key
  const response = await api.get("/push/public-key");
  const publicKey = response.data.publicKey;

  if (!publicKey) {
    throw new Error("Unable to retrieve the notification public key.");
  }

  // Check whether this device already has a subscription
  let subscription = await registration.pushManager.getSubscription();

  // Create a subscription if one does not exist
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  // Save the subscription in Appointee's backend
  await api.post("/push/subscribe", subscription.toJSON());

  return "Notifications enabled successfully!";
};

// Disable notifications on the current device
export const disablePushNotifications = async () => {
  if (!isPushNotificationSupported()) {
    throw new Error("Push notifications are not supported.");
  }

  const registration = await navigator.serviceWorker.getRegistration("/");

  if (!registration) {
    return "No notification subscription was found.";
  }

  const subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    return "Notifications are already disabled.";
  }

  // Remove the subscription from the backend
  await api.post("/push/unsubscribe", {
    endpoint: subscription.endpoint,
  });

  // Unsubscribe this device
  await subscription.unsubscribe();

  return "Notifications disabled successfully.";
};
