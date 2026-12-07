
import express from "express";

import {
  registerUser,
  loginUser,
  googleLogin,
  forgotPassword,
  resetPassword,
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Register a new user
router.post("/register", registerUser);

// Login an existing user
router.post("/login", loginUser);

// Login or register using Google
router.post("/google", googleLogin);

// Request password reset
router.post("/forgot-password", forgotPassword);

// Reset password using token
router.patch("/reset-password/:token", resetPassword);

// Get the logged-in user's profile
router.get("/profile", protect, getMyProfile);

// Update the logged-in user's profile
router.patch("/profile", protect, updateMyProfile);

// Change the logged-in user's password
router.patch("/change-password", protect, changeMyPassword);

export default router;
