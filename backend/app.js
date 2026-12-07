
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import pushRoutes from "./routes/pushRoutes.js";



import {
  protect,
  authorizeRoles,
} from "./middleware/authMiddleware.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://appointee-theta.vercel.app",
    ],
    credentials: true,
  })
);
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Appointee API!",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Business routes
app.use("/api/business", businessRoutes);

// Service routes
app.use("/api/services", serviceRoutes);

// Business availability routes
app.use("/api/availability", availabilityRoutes);

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Admin notification routes
app.use("/api/admin/notifications", notificationRoutes);

// Push notification routes
app.use("/api/push", pushRoutes);

// Protected user route
app.get("/api/auth/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated!",
    user: req.user,
  });
});

// Admin-only test route
app.get(
  "/api/admin/test",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Administrator!",
      user: req.user,
    });
  }
);

export default app;
