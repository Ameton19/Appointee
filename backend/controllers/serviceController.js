
import mongoose from "mongoose";
import Service from "../models/Service.js";
import Business from "../models/Business.js";

// CREATE A SERVICE
export const createService = async (req, res) => {
  try {
    const { businessId, name, description, price, duration } = req.body;

    if (!businessId || !name || price === undefined || duration === undefined) {
      return res.status(400).json({
        success: false,
        message: "Business ID, service name, price and duration are required.",
      });
    }

    if (!mongoose.isValidObjectId(businessId)) {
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
        message: "You are not authorized to add services to this business.",
      });
    }

    if (business.status !== "approved" && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Your business must be approved before adding services.",
      });
    }

    const service = await Service.create({
      business: businessId,
      name,
      description,
      price,
      duration,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create service.",
      error: error.message,
    });
  }
};


// GET ALL SERVICES FOR A BUSINESS
export const getBusinessServices = async (req, res) => {
  try {
    const { businessId } = req.params;

    if (!mongoose.isValidObjectId(businessId)) {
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

    const services = await Service.find({
    business: businessId,
    isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve services.",
      error: error.message,
    });
  }
};


// UPDATE A SERVICE
export const updateService = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    const business = await Business.findById(service.business);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Associated business not found.",
      });
    }

    if (
      business.owner.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this service.",
      });
    }

    const allowedFields = ["name", "description", "price", "duration", "isActive"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided.",
      });
    }

    const updatedService = await Service.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service: updatedService,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update service.",
      error: error.message,
    });
  }
};


// DELETE A SERVICE
export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    const business = await Business.findById(service.business);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Associated business not found.",
      });
    }

    if (
      business.owner.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this service.",
      });
    }

    await Service.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete service.",
      error: error.message,
    });
  }
};

// EXPLORE ALL SERVICES (PUBLIC)
export const exploreServices = async (req, res) => {
  try {
    const services = await Service.find({
      isActive: true,
    })
      .populate({
        path: "business",
        match: { status: "approved" },
        select: "name category address",
      })
      .sort({ createdAt: -1 });

    // Remove services whose businesses are not approved
    const availableServices = services.filter(
      (service) => service.business !== null
    );

    return res.status(200).json({
      success: true,
      count: availableServices.length,
      services: availableServices,
    });

  } catch (error) {
    console.error("Explore services error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve services.",
    });
  }
};


// GET A SINGLE SERVICE BY ID (PUBLIC)
export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findOne({
      _id: id,
      isActive: true,
    }).populate({
      path: "business",
      match: { status: "approved" },
      select: "name category address",
    });

    if (!service || !service.business) {
      return res.status(404).json({
        success: false,
        message: "Service not found or unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });

  } catch (error) {
    console.error("Get service by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve service.",
    });
  }
};
