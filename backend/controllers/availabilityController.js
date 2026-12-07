
import mongoose from "mongoose";
import Business from "../models/Business.js";

const daysOfWeek = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const isValidTime = (time) => {
  return typeof time === "string" &&
    /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
};

// UPDATE BUSINESS WORKING HOURS
export const updateWorkingHours = async (req, res) => {
  try {
    const { id } = req.params;
    const { weeklyHours, timezone } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    if (
      business.owner.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update these working hours.",
      });
    }

    if (weeklyHours !== undefined) {
      if (
        !weeklyHours ||
        typeof weeklyHours !== "object" ||
        Array.isArray(weeklyHours)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid weekly hours format.",
        });
      }

      for (const day of daysOfWeek) {
        if (!Object.prototype.hasOwnProperty.call(weeklyHours, day)) {
          continue;
        }

        const schedule = weeklyHours[day];

        if (
          !schedule ||
          typeof schedule !== "object" ||
          typeof schedule.isOpen !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid schedule for ${day}.`,
          });
        }

        if (schedule.isOpen) {
          if (
            !isValidTime(schedule.openTime) ||
            !isValidTime(schedule.closeTime) ||
            schedule.openTime >= schedule.closeTime
          ) {
            return res.status(400).json({
              success: false,
              message: `Invalid opening or closing time for ${day}.`,
            });
          }
        } else if (
          schedule.openTime !== undefined &&
          !isValidTime(schedule.openTime)
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid opening time for ${day}.`,
          });
        }
      }

      for (const day of Object.keys(weeklyHours)) {
        if (!daysOfWeek.includes(day)) {
          return res.status(400).json({
            success: false,
            message: `Unknown day: ${day}.`,
          });
        }
      }

      for (const day of daysOfWeek) {
        if (weeklyHours[day] !== undefined) {
          business.set(`weeklyHours.${day}.isOpen`, weeklyHours[day].isOpen);

          if (weeklyHours[day].openTime !== undefined) {
            business.set(
              `weeklyHours.${day}.openTime`,
              weeklyHours[day].openTime
            );
          }

          if (weeklyHours[day].closeTime !== undefined) {
            business.set(
              `weeklyHours.${day}.closeTime`,
              weeklyHours[day].closeTime
            );
          }
        }
      }
    }

    if (timezone !== undefined) {
      if (
        typeof timezone !== "string" ||
        timezone.trim() === "" ||
         !/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+)+$/.test(timezone)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid timezone format.",
        });
      }

      try {
        new Intl.DateTimeFormat("en-US", {
          timeZone: timezone,
        });
      } catch {
        return res.status(400).json({
          success: false,
          message: "Unknown timezone.",
        });
      }

      business.timezone = timezone;
    }

    if (weeklyHours === undefined && timezone === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide working hours or a timezone to update.",
      });
    }

    await business.save();

    return res.status(200).json({
      success: true,
      message: "Business working hours updated successfully.",
      weeklyHours: business.weeklyHours,
      timezone: business.timezone,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update working hours.",
      error: error.message,
    });
  }
};


// GET BUSINESS WORKING HOURS
export const getWorkingHours = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findById(id).select(
      "name weeklyHours timezone"
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    return res.status(200).json({
      success: true,
      businessName: business.name,
      weeklyHours: business.weeklyHours,
      timezone: business.timezone,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve working hours.",
      error: error.message,
    });
  }
};
