
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// SEND A NOTIFICATION TO ALL ADMINISTRATORS
export const notifyAdmins = async ({
  title,
  message,
  type,
  relatedId = null,
}) => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id");

    if (admins.length === 0) {
      return;
    }

    const notifications = admins.map((admin) => ({
      title,
      message,
      type,
      recipient: admin._id,
      relatedId,
    }));

    await Notification.insertMany(notifications);
  } catch (error) {
    // Notification failure should not interrupt the main app action.
    console.error("Admin notification error:", error);
  }
};
