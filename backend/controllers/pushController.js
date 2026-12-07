
import PushSubscription from "../models/PushSubscription.js";
import { getVapidPublicKey } from "../services/pushNotificationService.js";

// GET PUBLIC VAPID KEY
export const getPushPublicKey = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      publicKey: getVapidPublicKey(),
    });
  } catch (error) {
    console.error("Get VAPID key error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Push notifications are not configured.",
    });
  }
};

// REGISTER A DEVICE SUBSCRIPTION
export const subscribeToPush = async (req, res) => {
  try {
    const { endpoint, keys } = req.body;

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return res.status(400).json({
        success: false,
        message: "A valid push subscription is required.",
      });
    }

    await PushSubscription.findOneAndUpdate(
      { endpoint },
      {
        user: req.user._id,
        endpoint,
        keys: {
          p256dh: keys.p256dh,
          auth: keys.auth,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "This device is now registered for notifications.",
    });
  } catch (error) {
    console.error("Push subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to enable notifications.",
    });
  }
};

// REMOVE A DEVICE SUBSCRIPTION
export const unsubscribeFromPush = async (req, res) => {
  try {
    const { endpoint } = req.body;

    if (!endpoint) {
      return res.status(400).json({
        success: false,
        message: "Device endpoint is required.",
      });
    }

    await PushSubscription.findOneAndDelete({
      endpoint,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Notifications disabled for this device.",
    });
  } catch (error) {
    console.error("Push unsubscribe error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to disable notifications.",
    });
  }
};
