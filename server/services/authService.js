const googleClient = require("../config/googleAuth");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");

const VALID_ISSUERS = new Set(["accounts.google.com", "https://accounts.google.com"]);

const verifyGoogleToken = async (credential) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new ApiError(500, "Google OAuth is not configured on the server", "AUTH_CONFIG_ERROR");
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch {
    throw new ApiError(401, "Invalid or expired Google ID token", "INVALID_GOOGLE_TOKEN");
  }

  const payload = ticket.getPayload();
  if (!payload || !VALID_ISSUERS.has(payload.iss)) {
    throw new ApiError(401, "Invalid Google token issuer", "INVALID_GOOGLE_ISSUER");
  }

  if (!payload.email_verified) {
    throw new ApiError(403, "Google email is not verified", "EMAIL_NOT_VERIFIED");
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split("@")[0],
    profilePicture: payload.picture || "",
  };
};

const findOrCreateUser = async ({ googleId, email, name, profilePicture }) => {
  let user = await User.findOne({ googleId });
  if (user) {
    return user;
  }

  // Safely link an existing verified-email account only if it has no googleId yet
  user = await User.findOne({ email });
  if (user) {
    if (user.googleId && user.googleId !== googleId) {
      throw new ApiError(409, "Account is already linked to another Google ID", "ACCOUNT_CONFLICT");
    }
    user.googleId = googleId;
    if (!user.profilePicture && profilePicture) {
      user.profilePicture = profilePicture;
    }
    try {
      await user.save();
      return user;
    } catch (err) {
      if (err.code === 11000) {
        const existing = await User.findOne({ googleId });
        if (existing) return existing;
      }
      throw err;
    }
  }

  try {
    user = await User.create({
      googleId,
      email,
      name,
      profilePicture,
    });
    return user;
  } catch (err) {
    // Handle concurrent login race condition by re-querying only with verified googleId
    if (err.code === 11000) {
      const existing = await User.findOne({ googleId });
      if (existing) return existing;
      throw new ApiError(409, "Account conflict during login", "ACCOUNT_CONFLICT");
    }
    throw err;
  }
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  profilePicture: user.profilePicture,
  credits: user.credits,
  status: user.status,
  createdAt: user.createdAt,
});

module.exports = {
  verifyGoogleToken,
  findOrCreateUser,
  sanitizeUser,
};
