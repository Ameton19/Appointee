
import express from "express";

import {
  getPushPublicKey,
  subscribeToPush,
  unsubscribeFromPush,
} from "../controllers/pushController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get public VAPID key
router.get("/public-key", getPushPublicKey);

// Register a device (logged-in users only)
router.post("/subscribe", protect, subscribeToPush);

// Remove a device subscription
router.post("/unsubscribe", protect, unsubscribeFromPush);

export default router;
