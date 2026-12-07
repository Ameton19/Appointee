
import express from "express";

import {
  getAvailableSlots,
  createAppointment,
  getMyAppointments,
  getBusinessAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} from "../controllers/appointmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// View available appointment slots
router.get("/available-slots", getAvailableSlots);

// Create an appointment
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createAppointment
);

// Customer views personal appointments
router.get(
  "/my-appointments",
  protect,
  authorizeRoles("customer"),
  getMyAppointments
);

// Business owner views received appointments
router.get(
  "/business/:businessId",
  protect,
  authorizeRoles("business", "admin"),
  getBusinessAppointments
);

// Business owner or admin updates appointment status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("business", "admin"),
  updateAppointmentStatus
);

// Customer cancels an appointment
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("customer"),
  cancelAppointment
);

export default router;

 