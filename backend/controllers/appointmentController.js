
import mongoose from "mongoose";
import Business from "../models/Business.js";
import Service from "../models/Service.js";
import Appointment from "../models/Appointment.js";
import PushSubscription from "../models/PushSubscription.js";
import { notifyAdmins } from "../services/notificationService.js";
import { sendPushNotification } from "../services/pushNotificationService.js";

// Convert a business's local date and time into UTC
const localTimeToUTC = (date, time, timezone) => {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  const targetUTC = Date.UTC(year, month - 1, day, hour, minute);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  let timestamp = targetUTC;

  for (let i = 0; i < 3; i++) {
    const parts = formatter.formatToParts(new Date(timestamp));
    const values = {};

    for (const part of parts) {
      if (part.type !== "literal") {
        values[part.type] = Number(part.value);
      }
    }

    const representedUTC = Date.UTC(
      values.year,
      values.month - 1,
      values.day,
      values.hour,
      values.minute
    );

    timestamp += targetUTC - representedUTC;
  }

  const finalParts = formatter.formatToParts(new Date(timestamp));
  const finalValues = {};

  for (const part of finalParts) {
    if (part.type !== "literal") {
      finalValues[part.type] = Number(part.value);
    }
  }

  if (
    finalValues.year !== year ||
    finalValues.month !== month ||
    finalValues.day !== day ||
    finalValues.hour !== hour ||
    finalValues.minute !== minute
  ) {
    throw new Error("This local time is invalid in the business timezone.");
  }

  return new Date(timestamp);
};

// GET AVAILABLE APPOINTMENT SLOTS
export const getAvailableSlots = async (req, res) => {
  try {
    const { businessId, serviceId, date } = req.query;

    if (!businessId || !serviceId || !date) {
      return res.status(400).json({
        success: false,
        message: "Business ID, service ID and date are required.",
      });
    }

    if (
      !mongoose.isValidObjectId(businessId) ||
      !mongoose.isValidObjectId(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business or service ID.",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Date must use YYYY-MM-DD format.",
      });
    }

    const [year, month, day] = date.split("-").map(Number);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));

    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid calendar date.",
      });
    }

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    if (business.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "This business is not currently accepting bookings.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      business: businessId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Active service not found for this business.",
      });
    }

    const timezone = business.timezone || "Africa/Lagos";

    const weekday = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ][calendarDate.getUTCDay()];

    const schedule = business.weeklyHours?.[weekday];

    if (!schedule || !schedule.isOpen) {
      return res.status(200).json({
        success: true,
        message: "The business is closed on this day.",
        availableSlots: [],
      });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (date < today) {
      return res.status(400).json({
        success: false,
        message: "Cannot retrieve appointment slots for a past date.",
      });
    }

    const [openHour, openMinute] = schedule.openTime.split(":").map(Number);
    const [closeHour, closeMinute] = schedule.closeTime.split(":").map(Number);

    const openingMinutes = openHour * 60 + openMinute;
    const closingMinutes = closeHour * 60 + closeMinute;
    const duration = service.duration;

    const openingTimestamp = localTimeToUTC(
      date,
      schedule.openTime,
      timezone
    );

    const closingTimestamp = localTimeToUTC(
      date,
      schedule.closeTime,
      timezone
    );

    const existingAppointments = await Appointment.find({
      business: businessId,
      status: { $in: ["pending", "confirmed"] },
      startTime: { $lt: closingTimestamp },
      endTime: { $gt: openingTimestamp },
    }).select("startTime endTime");

    const availableSlots = [];

    for (
      let minutes = openingMinutes;
      minutes + duration <= closingMinutes;
      minutes += duration
    ) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;

      const startTimeText =
        String(hours).padStart(2, "0") +
        ":" +
        String(remainingMinutes).padStart(2, "0");

      const endMinutes = minutes + duration;
      const endHour = Math.floor(endMinutes / 60);
      const endMinute = endMinutes % 60;

      const endTimeText =
        String(endHour).padStart(2, "0") +
        ":" +
        String(endMinute).padStart(2, "0");

      const slotStart = localTimeToUTC(date, startTimeText, timezone);
      const slotEnd = localTimeToUTC(date, endTimeText, timezone);

      if (slotStart <= new Date()) {
        continue;
      }

      const hasConflict = existingAppointments.some(
        (appointment) =>
          slotStart < appointment.endTime &&
          slotEnd > appointment.startTime
      );

      if (!hasConflict) {
        availableSlots.push({
          startTime: slotStart.toISOString(),
          endTime: slotEnd.toISOString(),
          displayTime: new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            hour: "numeric",
            minute: "2-digit",
          }).format(slotStart),
        });
      }
    }

    return res.status(200).json({
      success: true,
      business: business.name,
      service: service.name,
      duration: service.duration,
      date,
      timezone,
      count: availableSlots.length,
      availableSlots,
    });
  } catch (error) {
    console.error("Available slots error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve available appointment slots.",
      error: error.message,
    });
  }
};

// CREATE APPOINTMENT
export const createAppointment = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { businessId, serviceId, startTime, notes } = req.body;

    if (!businessId || !serviceId || !startTime) {
      return res.status(400).json({
        success: false,
        message: "Business, service and appointment time are required.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(businessId) ||
      !mongoose.Types.ObjectId.isValid(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business or service ID.",
      });
    }

    const requestedStart = new Date(startTime);

    if (Number.isNaN(requestedStart.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date or time.",
      });
    }

    let bookedAppointment;

    await session.withTransaction(async () => {
      const business = await Business.findByIdAndUpdate(
        businessId,
        { $inc: { __v: 1 } },
        { returnDocument: "after", session }
      );

      if (!business || business.status !== "approved") {
        throw new Error("This business is unavailable for bookings.");
      }

      // Business owners cannot book appointments with their own businesses
if (
  req.user.role === "business" &&
  business.owner.toString() === req.user._id.toString()
) {
  throw new Error("You cannot book appointments with your own business.");
}

      const service = await Service.findOne({
        _id: serviceId,
        business: businessId,
        isActive: true,
      }).session(session);

      if (!service) {
        throw new Error("Selected service was not found or is inactive.");
      }

      const requestedEnd = new Date(
        requestedStart.getTime() + service.duration * 60 * 1000
      );

      const timezone = business.timezone || "Africa/Lagos";

      const localParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(requestedStart);

      const getPart = (type) =>
        localParts.find((part) => part.type === type)?.value;

      const localDate =
        `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

      const localTime = `${getPart("hour")}:${getPart("minute")}`;

      const dayName = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        weekday: "long",
      }).format(requestedStart).toLowerCase();

      const workingDay = business.weeklyHours?.[dayName];

      if (!workingDay || !workingDay.isOpen) {
        throw new Error("The business is closed on this day.");
      }

      const [openHour, openMinute] = workingDay.openTime.split(":").map(Number);
      const [closeHour, closeMinute] = workingDay.closeTime.split(":").map(Number);
      const [startHour, startMinute] = localTime.split(":").map(Number);

      const openingMinutes = openHour * 60 + openMinute;
      const closingMinutes = closeHour * 60 + closeMinute;
      const requestedMinutes = startHour * 60 + startMinute;

      const endLocalParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(requestedEnd);

      const endHour = Number(
        endLocalParts.find((part) => part.type === "hour").value
      );

      const endMinute = Number(
        endLocalParts.find((part) => part.type === "minute").value
      );

      const endMinutes = endHour * 60 + endMinute;

      if (
        requestedMinutes < openingMinutes ||
        endMinutes > closingMinutes ||
        (requestedMinutes - openingMinutes) % service.duration !== 0
      ) {
        throw new Error("The selected time is not a valid appointment slot.");
      }

      if (requestedStart <= new Date()) {
        throw new Error("You cannot book an appointment in the past.");
      }

      const conflictingAppointment = await Appointment.findOne({
        business: businessId,
        status: { $in: ["pending", "confirmed"] },
        startTime: { $lt: requestedEnd },
        endTime: { $gt: requestedStart },
      }).session(session);

      if (conflictingAppointment) {
        throw new Error("This appointment slot has already been booked.");
      }

      const appointmentDate = localTimeToUTC(
        localDate,
        "00:00",
        timezone
      );

      const appointments = await Appointment.create(
        [
          {
            customer: req.user._id,
            business: businessId,
            service: serviceId,
            appointmentDate,
            startTime: requestedStart,
            endTime: requestedEnd,
            price: service.price,
            notes: notes || "",
          },
        ],
        { session }
      );

      bookedAppointment = appointments[0];
    });

    // Notify administrators
    try {
      await notifyAdmins({
        title: "New Appointment",
        message: "A customer has successfully booked a new appointment.",
        type: "new_appointment",
        relatedId: bookedAppointment._id,
      });
    } catch (notificationError) {
      console.error("Admin notification error:", notificationError.message);
    }

    // Notify the business owner
    try {
      const business = await Business.findById(businessId);
      const service = await Service.findById(serviceId);

      if (!business || !service) {
        throw new Error("Business or service could not be found.");
      }

      console.log("PUSH DEBUG: Business found:", business.name);
      console.log("PUSH DEBUG: Business owner:", business.owner.toString());

      const customerName = [
        req.user.firstName,
        req.user.lastName,
      ].filter(Boolean).join(" ");

      const subscriptions = await PushSubscription.find({
        user: business.owner,
      });

      console.log(
        "PUSH DEBUG: Subscriptions found:",
        subscriptions.length
      );

      const notification = {
        title: "New Appointment Booking!",
        body: `${customerName || "A customer"} booked ${service.name}.`,
        url: `/business/${businessId}/appointments`,
      };

      const results = await Promise.allSettled(
        subscriptions.map((subscription) =>
          sendPushNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys,
            },
            notification
          )
        )
      );

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          console.log(
            `PUSH DEBUG: Notification ${index + 1} sent successfully.`
          );
        } else {
          console.error(
            `PUSH DEBUG: Notification ${index + 1} failed:`,
            result.reason?.statusCode,
            result.reason?.message
          );
        }
      });

      // Remove expired subscriptions
      for (let i = 0; i < results.length; i++) {
        const result = results[i];

        if (
          result.status === "rejected" &&
          [404, 410].includes(result.reason?.statusCode)
        ) {
          await PushSubscription.findByIdAndDelete(subscriptions[i]._id);
        }
      }
    } catch (pushError) {
      console.error(
        "Business push notification error:",
        pushError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment: bookedAppointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to book appointment.",
    });
  } finally {
    await session.endSession();
  }
};

// GET CUSTOMER APPOINTMENTS
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      customer: req.user._id,
    })
      .populate("business", "name logo address")
      .populate("service", "name price duration")
      .sort({ appointmentDate: -1, startTime: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to retrieve your appointments.",
    });
  }
};

// GET BUSINESS APPOINTMENTS
export const getBusinessAppointments = async (req, res) => {
  try {
    const { businessId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findById(businessId);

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
        message: "You are not authorized to view these appointments.",
      });
    }

    const appointments = await Appointment.find({
      business: businessId,
    })
      .populate("customer", "firstName lastName email phone")
      .populate("service", "name price duration")
      .sort({ appointmentDate: -1, startTime: -1 });

    return res.status(200).json({
      success: true,
      business: business.name,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to retrieve business appointments.",
    });
  }
};

// UPDATE APPOINTMENT STATUS
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const allowedStatuses = ["confirmed", "rejected", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    const business = await Business.findById(appointment.business);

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
        message: "You are not authorized to update this appointment.",
      });
    }

    if (
      ["confirmed", "rejected"].includes(status) &&
      appointment.status !== "pending"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only pending appointments can be confirmed or rejected.",
      });
    }

    if (
      status === "completed" &&
      appointment.status !== "confirmed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be completed.",
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully.`,
      appointment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update appointment status.",
    });
  }
};

// CANCEL APPOINTMENT
export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment.",
      });
    }

    if (!["pending", "confirmed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled.",
      });
    }

    if (appointment.startTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Appointments that have already started cannot be cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to cancel appointment.",
    });
  }
};
