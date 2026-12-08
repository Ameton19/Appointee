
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

// Customers and business owners can book appointments
router.post(
  "/",
  protect,
  authorizeRoles("customer", "business"),
  createAppointment
);

// Customers and business owners view appointments they have booked
router.get(
  "/my-appointments",
  protect,
  authorizeRoles("customer", "business"),
  getMyAppointments
);

// Business owners and admins view appointments received by a business
router.get(
  "/business/:businessId",
  protect,
  authorizeRoles("business", "admin"),
  getBusinessAppointments
);

// Business owners and admins update incoming appointment status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("business", "admin"),
  updateAppointmentStatus
);

// Customers and business owners can cancel appointments they booked
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("customer", "business"),
  cancelAppointment
);

export default router;
