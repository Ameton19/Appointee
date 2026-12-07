
import express from "express";

import {
  createService,
  getBusinessServices,
  updateService,
  deleteService,
  exploreServices,
  getServiceById,
} from "../controllers/serviceController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Explore all active services from approved businesses
router.get("/explore", exploreServices);

// Get a single service by ID
router.get("/:id", getServiceById);

// Create a service
router.post(
  "/",
  protect,
  authorizeRoles("business", "admin"),
  createService
);

// Get all services belonging to a business
router.get("/business/:businessId", getBusinessServices);

// Update a service
router.put(
  "/:id",
  protect,
  authorizeRoles("business", "admin"),
  updateService
);

// Delete a service
router.delete(
  "/:id",
  protect,
  authorizeRoles("business", "admin"),
  deleteService
);

export default router;
