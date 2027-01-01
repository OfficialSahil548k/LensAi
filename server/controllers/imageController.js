const crypto = require("crypto");
const mongoose = require("mongoose");
const Image = require("../models/Image");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const EditingHistory = require("../models/EditingHistory");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  generateTransformedUrl,
} = require("../services/cloudinaryService");
const {
  MIN_DIMENSION,
  removeBackgroundWithCloudinary,
} = require("../services/backgroundRemovalService");

const uploadImage = asyncHandler(async (req, res) => {
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, req.userId);

  try {
    const image = await Image.create({
      userId: req.userId,
      originalName: req.file.originalname,
      publicId: uploaded.publicId,
      secureUrl: uploaded.secureUrl,
      format: uploaded.format,
      mimeType: req.file.mimetype,
      fileSize: uploaded.bytes || req.file.size,
      width: uploaded.width,
      height: uploaded.height,
      status: "uploaded",
    });

    res.status(201).json({
      success: true,
      image,
    });
  } catch (err) {
    // Roll back Cloudinary asset if MongoDB save fails
    await deleteFromCloudinary(uploaded.publicId).catch(() => {});
    throw err;
  }
});

const getImages = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const [images, total] = await Promise.all([
    Image.find({ userId: req.userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Image.countDocuments({ userId: req.userId }),
  ]);

  res.status(200).json({
    success: true,
    images,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const getImageById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid image ID.", "INVALID_ID");
  }

  const image = await Image.findById(req.params.id);
  if (!image) {
    throw new ApiError(404, "Image not found.", "NOT_FOUND");
  }

  if (!image.userId.equals(req.userId)) {
    throw new ApiError(403, "You do not have permission to access this image.", "FORBIDDEN");
  }

  res.status(200).json({
    success: true,
    image,
  });
});

const deleteImage = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid image ID.", "INVALID_ID");
  }

  const image = await Image.findById(req.params.id);
  if (!image) {
    throw new ApiError(404, "Image not found.", "NOT_FOUND");
  }

  if (!image.userId.equals(req.userId)) {
    throw new ApiError(403, "You do not have permission to delete this image.", "FORBIDDEN");
  }

  await deleteFromCloudinary(image.publicId);
  await image.deleteOne();

  res.status(200).json({
    success: true,
    message: "Image deleted successfully.",
  });
});

const transformImage = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid image ID.", "INVALID_ID");
  }

  const image = await Image.findById(req.params.id);
  if (!image) {
    throw new ApiError(404, "Image not found.", "NOT_FOUND");
  }

  if (!image.userId.equals(req.userId)) {
    throw new ApiError(403, "You do not have permission to transform this image.", "FORBIDDEN");
  }

  const { operation, params = {} } = req.body || {};
  const clientOpId = req.body?.operationId || req.headers["idempotency-key"];
  const operationId =
    typeof clientOpId === "string" && clientOpId.trim()
      ? clientOpId.trim()
      : `op_${crypto.randomUUID()}`;

  // Prevent duplicate history records on retries
  const existing = await EditingHistory.findOne({ operationId, userId: req.userId });
  if (existing) {
    if (existing.status === "failed") {
      throw new ApiError(400, existing.errorMessage || "Transformation failed.", "TRANSFORM_FAILED");
    }
    return res.status(200).json({
      success: true,
      outputUrl: existing.outputUrl,
      history: existing,
    });
  }

  let history;
  try {
    history = await EditingHistory.create({
      operationId,
      userId: req.userId,
      imageId: image._id,
      operation: operation || "filter",
      originalUrl: image.secureUrl,
      transformation: params,
      status: "processing",
    });
  } catch (createErr) {
    if (createErr.code === 11000) {
      let dup = await EditingHistory.findOne({ operationId, userId: req.userId });
      for (let i = 0; i < 10 && dup && dup.status === "processing"; i += 1) {
        await new Promise((r) => setTimeout(r, 150));
        dup = await EditingHistory.findOne({ operationId, userId: req.userId });
      }
      if (!dup) {
        throw new ApiError(409, "Duplicate operation in progress.", "DUPLICATE_OPERATION");
      }
      if (dup.status === "failed") {
        throw new ApiError(400, dup.errorMessage || "Transformation failed.", "TRANSFORM_FAILED");
      }
      return res.status(200).json({
        success: true,
        outputUrl: dup.outputUrl,
        history: dup,
      });
    }
    throw createErr;
  }

  try {
    const { outputUrl, transformation } = await generateTransformedUrl(
      image.publicId,
      operation,
      params
    );

    history.outputUrl = outputUrl;
    history.transformation = transformation;
    history.status = "completed";
    await history.save();

    res.status(200).json({
      success: true,
      outputUrl,
      history,
    });
  } catch (err) {
    history.status = "failed";
    history.errorMessage = err.message || "Transformation failed.";
    await history.save().catch(() => {});
    throw err;
  }
});

const BG_REMOVAL_COST = 5;

const resolveDuplicateBgRemoval = async (operationId, userId, res) => {
  let dup = await EditingHistory.findOne({ operationId, userId });
  for (let i = 0; i < 10 && dup && dup.status === "processing"; i += 1) {
    await new Promise((r) => setTimeout(r, 200));
    dup = await EditingHistory.findOne({ operationId, userId });
  }
  const currentUser = await User.findById(userId).select("credits");
  if (!dup) {
    throw new ApiError(409, "Duplicate operation in progress.", "DUPLICATE_OPERATION");
  }
  if (dup.status === "processing") {
    return res.status(202).json({
      success: true,
      status: "processing",
      operationId: dup.operationId,
      credits: currentUser?.credits ?? 0,
      history: dup,
    });
  }
  if (dup.status === "failed") {
    throw new ApiError(400, dup.errorMessage || "Background removal failed.", "BG_REMOVAL_FAILED");
  }
  return res.status(200).json({
    success: true,
    status: "completed",
    outputUrl: dup.outputUrl,
    credits: currentUser?.credits ?? 0,
    history: dup,
  });
};

const removeBackground = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid image ID.", "INVALID_ID");
  }

  const image = await Image.findById(req.params.id);
  if (!image) {
    throw new ApiError(404, "Image not found.", "NOT_FOUND");
  }

  if (!image.userId.equals(req.userId)) {
    throw new ApiError(403, "You do not have permission to modify this image.", "FORBIDDEN");
  }

  if ((image.width && image.width < MIN_DIMENSION) || (image.height && image.height < MIN_DIMENSION)) {
    throw new ApiError(
      400,
      `Image dimensions (${image.width}×${image.height}) are below the minimum ${MIN_DIMENSION}×${MIN_DIMENSION} px required for background removal.`,
      "DIMENSIONS_TOO_SMALL"
    );
  }

  const clientOpId = req.body?.operationId || req.headers["idempotency-key"];
  const operationId =
    typeof clientOpId === "string" && clientOpId.trim()
      ? clientOpId.trim()
      : `bg_${crypto.randomUUID()}`;

  const existing = await EditingHistory.findOne({ operationId, userId: req.userId });
  if (existing) {
    return resolveDuplicateBgRemoval(operationId, req.userId, res);
  }

  let reservedCredits = 0;
  let txDoc = null;
  let historyDoc = null;

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const updatedUser = await User.findOneAndUpdate(
        { _id: req.userId, credits: { $gte: BG_REMOVAL_COST } },
        { $inc: { credits: -BG_REMOVAL_COST } },
        { new: true, session }
      );
      if (!updatedUser) {
        throw new ApiError(
          402,
          `Insufficient credits. Background removal requires ${BG_REMOVAL_COST} credits.`,
          "INSUFFICIENT_CREDITS"
        );
      }
      reservedCredits = updatedUser.credits;

      const [createdTx] = await Transaction.create(
        [
          {
            userId: req.userId,
            type: "usage",
            credits: -BG_REMOVAL_COST,
            status: "pending",
            paymentProvider: "system",
            idempotencyKey: operationId,
            description: `AI background removal for ${image.originalName}`,
            metadata: { imageId: image._id, operationId },
          },
        ],
        { session }
      );
      txDoc = createdTx;

      const [createdHistory] = await EditingHistory.create(
        [
          {
            operationId,
            userId: req.userId,
            imageId: image._id,
            operation: "remove-background",
            originalUrl: image.secureUrl,
            transformation: { effect: "background_removal", fetch_format: "png" },
            status: "processing",
          },
        ],
        { session }
      );
      historyDoc = createdHistory;
    });
  } catch (err) {
    if (err.code === 11000) {
      return resolveDuplicateBgRemoval(operationId, req.userId, res);
    }
    throw err;
  } finally {
    await session.endSession();
  }

  try {
    const { outputUrl, transformation } = await removeBackgroundWithCloudinary(image);

    await Promise.all([
      Transaction.findByIdAndUpdate(txDoc._id, { status: "completed" }),
      EditingHistory.findByIdAndUpdate(historyDoc._id, {
        outputUrl,
        transformation,
        status: "completed",
      }),
    ]);

    const refreshedHistory = await EditingHistory.findById(historyDoc._id);

    return res.status(200).json({
      success: true,
      status: "completed",
      outputUrl,
      credits: reservedCredits,
      history: refreshedHistory,
    });
  } catch (err) {
    const refundSession = await mongoose.startSession();
    try {
      await refundSession.withTransaction(async () => {
        const refundedTx = await Transaction.findOneAndUpdate(
          { _id: txDoc._id, status: "pending" },
          { status: "refunded" },
          { new: true, session: refundSession }
        );
        if (refundedTx) {
          await User.findByIdAndUpdate(
            req.userId,
            { $inc: { credits: BG_REMOVAL_COST } },
            { session: refundSession }
          );
        }
        await EditingHistory.findByIdAndUpdate(
          historyDoc._id,
          {
            status: "failed",
            errorMessage: err.message || "Background removal failed.",
          },
          { session: refundSession }
        );
      });
    } finally {
      await refundSession.endSession();
    }
    throw err;
  }
});

module.exports = {
  uploadImage,
  getImages,
  getImageById,
  deleteImage,
  transformImage,
  removeBackground,
};
