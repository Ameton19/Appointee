
import express from "express";

import {
  getAdminNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get administrator notifications
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAdminNotifications
);

// Mark all notifications as read
router.patch(
  "/read-all",
  protect,
  authorizeRoles("admin"),
  markAllNotificationsAsRead
);

// Mark one notification as read
router.patch(
  "/:notificationId/read",
  protect,
  authorizeRoles("admin"),
  markNotificationAsRead
);

export default router;
