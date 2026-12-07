
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// PROTECT ROUTES - Verify user authentication
export const protect = async (req, res, next) => {
  try {
    // 1. Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please log in.",
      });
    }

    // 2. Extract token
    const token = authHeader.split(" ")[1];

    // 3. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user associated with the token
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists.",
      });
    }

    // 5. Attach user information to request
    req.user = user;

    // 6. Allow request to continue
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};


// AUTHORIZE USERS BASED ON THEIR ROLES
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Check whether the user has an allowed role
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not authorized to perform this action.",
      });
    }

    // Allow the request to continue
    next();
  };
};

