const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

const protect = (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (
      !decoded ||
      typeof decoded.userId !== "string" ||
      !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      return next(new ApiError(401, "Malformed session token", "INVALID_TOKEN"));
    }
    req.userId = decoded.userId;
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired session token", "INVALID_TOKEN"));
  }
};

module.exports = { protect };
