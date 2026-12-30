const ApiError = require("../utils/ApiError");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const CSRF_EXEMPT_PATHS = new Set(["/api/v1/payments/webhook"]);

const getAllowedOrigin = () => {
  const rawUrl = process.env.CLIENT_URL || "http://localhost:5173";
  try {
    return new URL(rawUrl).origin;
  } catch {
    throw new Error(`Invalid CLIENT_URL configuration: "${rawUrl}"`);
  }
};

const csrfProtect = (req, res, next) => {
  if (SAFE_METHODS.has(req.method) || CSRF_EXEMPT_PATHS.has(req.path)) {
    return next();
  }

  let allowedOrigin;
  try {
    allowedOrigin = getAllowedOrigin();
  } catch (err) {
    return next(new ApiError(500, err.message, "CSRF_CONFIG_ERROR"));
  }

  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (origin) {
    try {
      if (new URL(origin).origin !== allowedOrigin) {
        return next(new ApiError(403, "Invalid request origin", "CSRF_FORBIDDEN"));
      }
      return next();
    } catch {
      return next(new ApiError(403, "Malformed origin header", "CSRF_FORBIDDEN"));
    }
  }

  if (referer) {
    try {
      if (new URL(referer).origin !== allowedOrigin) {
        return next(new ApiError(403, "Invalid request referer", "CSRF_FORBIDDEN"));
      }
      return next();
    } catch {
      return next(new ApiError(403, "Malformed referer header", "CSRF_FORBIDDEN"));
    }
  }

  return next(new ApiError(403, "Missing Origin or Referer header", "CSRF_FORBIDDEN"));
};

module.exports = { csrfProtect, getAllowedOrigin };
