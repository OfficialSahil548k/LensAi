const mongoose = require("mongoose");

const FORMAT_MIME_MAP = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const imageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    originalName: {
      type: String,
      required: [true, "Original filename is required"],
      trim: true,
      maxlength: [255, "Filename cannot exceed 255 characters"],
    },
    publicId: {
      type: String,
      required: [true, "Cloudinary publicId is required"],
      unique: true,
      trim: true,
    },
    secureUrl: {
      type: String,
      required: [true, "Original secureUrl is required"],
      trim: true,
    },
    processedUrl: {
      type: String,
      default: null,
      trim: true,
    },
    format: {
      type: String,
      required: [true, "Image format is required"],
      lowercase: true,
      trim: true,
      set: (v) => (typeof v === "string" && v.toLowerCase() === "jpg" ? "jpeg" : v),
      enum: ["jpeg", "png", "webp"],
    },
    mimeType: {
      type: String,
      required: [true, "MIME type is required"],
      lowercase: true,
      trim: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
      validate: {
        validator: function (v) {
          return FORMAT_MIME_MAP[this.format] === v;
        },
        message: "MIME type does not match image format",
      },
    },
    fileSize: {
      type: Number,
      required: [true, "File size is required"],
      min: [1, "File size must be positive"],
      max: [10485760, "File size cannot exceed 10 MB"],
    },
    width: {
      type: Number,
      required: [true, "Image width is required"],
      min: [1, "Width must be at least 1 px"],
      max: [6000, "Width cannot exceed 6000 px"],
    },
    height: {
      type: Number,
      required: [true, "Image height is required"],
      min: [1, "Height must be at least 1 px"],
      max: [6000, "Height cannot exceed 6000 px"],
    },
    status: {
      type: String,
      enum: ["uploaded", "processing", "ready", "failed"],
      default: "uploaded",
    },
  },
  {
    timestamps: true,
  }
);

imageSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Image", imageSchema);
