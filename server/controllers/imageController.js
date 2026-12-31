const mongoose = require("mongoose");
const Image = require("../models/Image");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require("../services/cloudinaryService");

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

module.exports = {
  uploadImage,
  getImages,
  getImageById,
  deleteImage,
};
