const mongoose = require("mongoose");

const editingHistorySchema = new mongoose.Schema(
  {
    operationId: {
      type: String,
      required: [true, "Operation ID is required"],
      unique: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    imageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Image",
      required: [true, "Image reference is required"],
    },
    operation: {
      type: String,
      required: [true, "Operation type is required"],
      enum: [
        "remove-background",
        "resize",
        "compress",
        "filter",
        "convert",
        "composite",
      ],
    },
    originalUrl: {
      type: String,
      required: [true, "Original image URL is required"],
      trim: true,
    },
    outputUrl: {
      type: String,
      default: "",
      trim: true,
    },
    transformation: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    status: {
      type: String,
      required: true,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
    errorMessage: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

editingHistorySchema.index({ userId: 1, createdAt: -1 });
editingHistorySchema.index({ imageId: 1, createdAt: -1 });

module.exports = mongoose.model("EditingHistory", editingHistorySchema);
