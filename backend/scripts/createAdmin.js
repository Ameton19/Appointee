
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";

const createAdmin = async () => {
  try {
    // Check that all admin details are provided
    const { ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } =
      process.env;

    if (
      !ADMIN_FIRST_NAME ||
      !ADMIN_LAST_NAME ||
      !ADMIN_EMAIL ||
      !ADMIN_PASSWORD
    ) {
      throw new Error("Please provide all ADMIN details in your .env file.");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    await connectDB();

    const email = ADMIN_EMAIL.toLowerCase().trim();

    // Prevent duplicate admin accounts
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("An account with this email already exists.");
      return;
    }

    // Hash the admin password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Create the administrator
    const admin = await User.create({
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      email,
      password: hashedPassword,
      role: "admin",
      isVerified: true,
    });

    console.log("Administrator created successfully!");
    console.log(`Admin email: ${admin.email}`);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

createAdmin();
