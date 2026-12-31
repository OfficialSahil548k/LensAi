const { cloudinary, validateCloudinaryConfig } = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

const MAX_DIMENSION = 6000;

const uploadBufferToCloudinary = async (buffer, userId) => {
  validateCloudinaryConfig();

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `lensai/uploads/${userId}`,
        resource_type: "image",
      },
      (error, uploadResult) => {
        if (error) return reject(error);
        return resolve(uploadResult);
      }
    );
    stream.end(buffer);
  });

  if (result.width > MAX_DIMENSION || result.height > MAX_DIMENSION) {
    // Clean up oversized asset immediately
    await cloudinary.uploader.destroy(result.public_id, { resource_type: "image" }).catch(() => {});
    throw new ApiError(
      400,
      `Image dimensions (${result.width}×${result.height}) exceed maximum 6000×6000 px.`,
      "DIMENSIONS_EXCEEDED"
    );
  }

  return {
    publicId: result.public_id,
    secureUrl: result.secure_url,
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
  };
};

const deleteFromCloudinary = async (publicId) => {
  validateCloudinaryConfig();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  if (result.result !== "ok" && result.result !== "not found") {
    throw new ApiError(502, "Failed to delete image from Cloudinary.", "CLOUDINARY_DELETE_FAILED");
  }
  return result;
};

module.exports = {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
};
