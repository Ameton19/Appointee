
import express from "express";

import {
  getAdminStats,
  getAllBusinesses,
  updateBusinessStatus,
  getAllUsers,
  getAllAppointments,
  getPlatformAnalytics,
} from "../controllers/adminController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin dashboard statistics
router.get(
  "/stats",
  protect,
  authorizeRoles("admin"),
  getAdminStats
);

// Get all registered businesses
router.get(
  "/businesses",
  protect,
  authorizeRoles("admin"),
  getAllBusinesses
);

// Approve or suspend a business
router.patch(
  "/businesses/:businessId/status",
  protect,
  authorizeRoles("admin"),
  updateBusinessStatus
);

// Get all registered users
router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

// Get all appointments
router.get(
  "/appointments",
  protect,
  authorizeRoles("admin"),
  getAllAppointments
);

// Get platform analytics
router.get(
  "/analytics",
  protect,
  authorizeRoles("admin"),
  getPlatformAnalytics
);

export default router;
