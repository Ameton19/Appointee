
import mongoose from "mongoose";

const businessSchema = new mongoose.Schema(
  {
    // Business owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Business information
    name: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      required: [true, "Business category is required"],
      enum: [
        "Healthcare",
        "Beauty & Spa",
        "Fitness",
        "Education",
        "Home Services",
        "Photography",
        "Other",
      ],
    },

    // Contact information
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    whatsappNumber: {
    type: String,
    trim: true,
    default: "",
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    // Business address
    address: {
      street: {
        type: String,
        default: "",
      },
      city: {
        type: String,
        default: "",
      },
      state: {
        type: String,
        default: "",
      },
      country: {
        type: String,
        default: "Nigeria",
      },
    },

    // Business images
    logo: {
      type: String,
      default: "",
    },

    coverImage: {
      type: String,
      default: "",
    },


    // BUSINESS WORKING HOURS
    weeklyHours: {
      monday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      tuesday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      wednesday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      thursday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      friday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      saturday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
      sunday: {
        isOpen: { type: Boolean, default: false },
        openTime: { type: String, default: "09:00" },
        closeTime: { type: String, default: "17:00" },
      },
    },

    // BUSINESS TIMEZONE
    timezone: {
      type: String,
      default: "Africa/Lagos",
    },


    // Business approval status
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "pending",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Business = mongoose.model("Business", businessSchema);

export default Business;
