const multer = require("multer");
const ApiError = require("../utils/ApiError");

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(400, "Unsupported image format. Allowed: JPEG, PNG, WebP.", "INVALID_FILE_TYPE")
      );
    }
    return cb(null, true);
  },
});

const uploadSingleImage = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (!err) {
      if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
        return next(new ApiError(400, "No valid image file provided.", "MISSING_FILE"));
      }
      return next();
    }

    if (err instanceof ApiError) {
      return next(err);
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new ApiError(400, "File size exceeds the 10 MB limit.", "FILE_TOO_LARGE"));
      }
      return next(new ApiError(400, err.message, "UPLOAD_ERROR"));
    }

    return next(new ApiError(400, "Invalid file upload.", "UPLOAD_ERROR"));
  });
};

module.exports = { uploadSingleImage };
