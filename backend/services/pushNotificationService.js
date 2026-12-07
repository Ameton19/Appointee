
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const webpush = require("web-push");

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

if (publicKey && privateKey) {
  webpush.setVapidDetails(
    "mailto:admin@example.com",
    publicKey,
    privateKey
  );
}

// Get the public key for the frontend
export const getVapidPublicKey = () => {
  if (!publicKey) {
    throw new Error("VAPID_PUBLIC_KEY is missing.");
  }

  return publicKey;
};

// Send a push notification to a subscribed device
export const sendPushNotification = async (
  subscription,
  notification
) => {
  if (!publicKey || !privateKey) {
    throw new Error("VAPID keys are not configured.");
  }

  return webpush.sendNotification(
    subscription,
    JSON.stringify(notification)
  );
};
