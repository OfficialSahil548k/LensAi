const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { parseDurationToMs } = generateToken;
const {
  verifyGoogleToken,
  findOrCreateUser,
  sanitizeUser,
} = require("../services/authService");

// Use SameSite=Lax when frontend/backend share a custom root domain (COOKIE_DOMAIN).
// Use SameSite=None; Secure only when genuinely cross-site deployment (e.g. vercel.app <-> onrender.com) requires it.
const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = isProd && !process.env.COOKIE_DOMAIN ? "none" : "lax";
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite,
    path: "/",
    maxAge: parseDurationToMs(process.env.JWT_EXPIRES_IN || "7d"),
  };
  if (process.env.COOKIE_DOMAIN) {
    options.domain = process.env.COOKIE_DOMAIN;
  }
  return options;
};

const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential || typeof credential !== "string") {
    throw new ApiError(400, "Google credential is required", "MISSING_CREDENTIAL");
  }

  const googleUser = await verifyGoogleToken(credential);
  const user = await findOrCreateUser(googleUser);

  if (user.status === "suspended") {
    throw new ApiError(403, "Account is suspended", "ACCOUNT_SUSPENDED");
  }

  const token = generateToken(user._id.toString());
  res.cookie("token", token, getCookieOptions());

  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    throw new ApiError(401, "User not found", "UNAUTHORIZED");
  }

  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie("token", clearOptions);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

module.exports = {
  googleLogin,
  getMe,
  logout,
};
