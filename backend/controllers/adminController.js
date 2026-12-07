
import User from "../models/User.js";
import Business from "../models/Business.js";
import Appointment from "../models/Appointment.js";
import mongoose from "mongoose";
import { notifyAdmins } from "../services/notificationService.js";

// GET ADMIN DASHBOARD STATISTICS
export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalBusinesses,
      totalAppointments,
      pendingApprovals,
    ] = await Promise.all([
      User.countDocuments(),
      Business.countDocuments(),
      Appointment.countDocuments(),
      Business.countDocuments({ status: "pending" }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalBusinesses,
        totalAppointments,
        pendingApprovals,
      },
    });
  } catch (error) {
    console.error("Admin statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard statistics.",
    });
  }
};


// GET ALL BUSINESSES FOR ADMIN
export const getAllBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find()
      .populate("owner", "firstName lastName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });
  } catch (error) {
    console.error("Admin get businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve businesses.",
    });
  }
};


// APPROVE OR SUSPEND A BUSINESS
export const updateBusinessStatus = async (req, res) => {
  try {
    const { businessId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    if (!["approved", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or suspended.",
      });
    }

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    business.status = status;
    business.isVerified = status === "approved";

    await business.save();

    // Notify administrators about the business status change
    await notifyAdmins({
    title: "Business Status Updated",
    message: `${business.name} was ${status} by an administrator.`,
    type: "business_status",
    relatedId: business._id,
    });

    return res.status(200).json({
      success: true,
      message: `Business ${status} successfully.`,
      business,
    });
  } catch (error) {
    console.error("Business status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update business status.",
    });
  }
};


// GET ALL USERS FOR ADMIN
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Admin get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};


// GET ALL APPOINTMENTS FOR ADMIN
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("customer", "firstName lastName email phone")
      .populate("business", "name category")
      .populate("service", "name price duration")
      .sort({ appointmentDate: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error("Admin get appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve appointments.",
    });
  }
};


// GET PLATFORM ANALYTICS
export const getPlatformAnalytics = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalAppointments,
      completedAppointments,
      pendingAppointments,
      confirmedAppointments,
      cancelledAppointments,
      rejectedAppointments,
      totalRevenue,
      monthlyAnalytics,
    ] = await Promise.all([
      Appointment.countDocuments(),

      Appointment.countDocuments({ status: "completed" }),

      Appointment.countDocuments({ status: "pending" }),

      Appointment.countDocuments({ status: "confirmed" }),

      Appointment.countDocuments({ status: "cancelled" }),

      Appointment.countDocuments({ status: "rejected" }),

      Appointment.aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$price" },
          },
        },
      ]),

      Appointment.aggregate([
        {
          $match: {
            appointmentDate: { $gte: sixMonthsAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$appointmentDate",
                timezone: "Africa/Lagos",
              },
            },
            totalBookings: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "completed"] },
                  "$price",
                  0,
                ],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      analytics: {
        totalAppointments,
        completedAppointments,
        pendingAppointments,
        confirmedAppointments,
        cancelledAppointments,
        rejectedAppointments,
        totalRevenue: totalRevenue[0]?.revenue || 0,
        monthlyAnalytics,
      },
    });
  } catch (error) {
    console.error("Platform analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform analytics.",
    });
  }
};
