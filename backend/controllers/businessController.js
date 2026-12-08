
import Business from "../models/Business.js";
import mongoose from "mongoose";
import { notifyAdmins } from "../services/notificationService.js";
import cloudinary from "../config/cloudinary.js";

// REGISTER A NEW BUSINESS
export const registerBusiness = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      email,
      phone,
      website,
      address,
    } = req.body;

    // 1. Check required fields
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: "Business name and category are required.",
      });
    }

    // 2. Check whether the category is valid
    const allowedCategories = [
      "Healthcare",
      "Beauty & Spa",
      "Fitness",
      "Education",
      "Home Services",
      "Photography",
      "Other",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business category.",
      });
    }

    // 3. Create the business
    const business = await Business.create({
      owner: req.user._id,
      name,
      description,
      category,
      email,
      phone,
      website,
      address,
    });

    // Notify administrators about the new business
await notifyAdmins({
  title: "New Business Registration",
  message: `${business.name} has registered and is awaiting approval.`,
  type: "new_business",
  relatedId: business._id,
});

    // 4. Return successful response
    return res.status(201).json({
      success: true,
      message: "Business registered successfully!",
      business,
    });

  } catch (error) {
    console.error("Business registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during business registration.",
    });
  }
};


// GET ALL BUSINESSES OWNED BY THE LOGGED-IN USER
export const getMyBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });

  } catch (error) {
    console.error("Get businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your businesses.",
    });
  }
};


// GET A SINGLE BUSINESS BY ID
export const getBusinessById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate business ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    // 2. Find business
    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    // 3. Check ownership or administrator access
    const isOwner =
      business.owner.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this business.",
      });
    }

    return res.status(200).json({
      success: true,
      business,
    });

  } catch (error) {
    console.error("Get business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve business details.",
    });
  }
};


// UPDATE BUSINESS PROFILE
export const updateBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate business ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    // 2. Find the business
    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    // 3. Check ownership or administrator access
    const isOwner =
      business.owner.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this business.",
      });
    }

    // 4. Define fields users are allowed to update
    const allowedFields = [
  "name",
  "description",
  "category",
  "email",
  "phone",
  "whatsappNumber",
  "website",
  "address",
];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // 5. Check whether there are updates
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update.",
      });
    }

    // 6. Validate category if supplied
    const allowedCategories = [
      "Healthcare",
      "Beauty & Spa",
      "Fitness",
      "Education",
      "Home Services",
      "Photography",
      "Other",
    ];

    if (
      updates.category &&
      !allowedCategories.includes(updates.category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business category.",
      });
    }

    // 7. Update business
    const updatedBusiness = await Business.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Business updated successfully!",
      business: updatedBusiness,
    });

  } catch (error) {
    console.error("Business update error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the business.",
    });
  }
};

// DELETE BUSINESS PROFILE
export const deleteBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate business ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    // Find the business
    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    // Check ownership (admins are also allowed)
    if (
      business.owner.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this business.",
      });
    }

    // Delete the business
    await Business.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Business profile deleted successfully.",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete business profile.",
      error: error.message,
    });
  }
};

// GET ALL APPROVED BUSINESSES (PUBLIC)
export const getApprovedBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({
      status: "approved",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });

  } catch (error) {
    console.error("Get approved businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve approved businesses.",
    });
  }
};


// GET A SINGLE APPROVED BUSINESS (PUBLIC)
export const getPublicBusinessById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findOne({
      _id: id,
      status: "approved",
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found or not available.",
      });
    }

    return res.status(200).json({
      success: true,
      business,
    });

  } catch (error) {
    console.error("Get public business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve business details.",
    });
  }
};


// UPLOAD BUSINESS LOGO
export const uploadBusinessLogo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a logo image.",
      });
    }

    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    // Only the business owner can upload its logo
    if (business.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to upload this logo.",
      });
    }

    // Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "appointee/business-logos",
          transformation: [
            { width: 600, height: 600, crop: "limit" },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    // Save the permanent image URL
    business.logo = uploadResult.secure_url;
    await business.save();

    return res.status(200).json({
      success: true,
      message: "Business logo uploaded successfully!",
      business,
    });
  } catch (error) {
    console.error("Business logo upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload business logo.",
    });
  }
};
