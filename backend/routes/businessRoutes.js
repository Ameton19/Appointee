
import express from "express";

import {
  registerBusiness,
  getMyBusinesses,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
  getApprovedBusinesses,
  getPublicBusinessById,
  uploadBusinessLogo,
} from "../controllers/businessController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all approved businesses (public)
router.get("/approved", getApprovedBusinesses);

// Get a single approved business (public)
router.get("/public/:id", getPublicBusinessById);

// Register a new business
router.post(
  "/register",
  protect,
  authorizeRoles("business"),
  registerBusiness
);

// Get all businesses owned by the logged-in user
router.get(
  "/my-businesses",
  protect,
  authorizeRoles("business"),
  getMyBusinesses
);

// Upload business logo
router.post(
  "/:id/logo",
  protect,
  authorizeRoles("business"),
  upload.single("logo"),
  uploadBusinessLogo
);

// Update a business profile
router.put(
  "/:id",
  protect,
  authorizeRoles("business", "admin"),
  updateBusiness
);

// Delete a business profile
router.delete(
  "/:id",
  protect,
  authorizeRoles("business", "admin"),
  deleteBusiness
);

// Get a single business by ID
router.get(
  "/:id",
  protect,
  getBusinessById
);

export default router;
