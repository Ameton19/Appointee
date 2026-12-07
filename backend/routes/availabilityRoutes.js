
import express from "express";

import {
  updateWorkingHours,
  getWorkingHours,
} from "../controllers/availabilityController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Update business working hours
router.put(
  "/:id",
  protect,
  authorizeRoles("business", "admin"),
  updateWorkingHours
);

// Get business working hours
router.get("/:id", getWorkingHours);

export default router;
