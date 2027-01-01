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

const ALLOWED_CROP_MODES = new Set(["limit", "fit", "fill", "scale"]);
const COMPRESSION_PRESETS = {
  low: 40,
  medium: 70,
  high: 85,
};
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

const buildTransformationOptions = (operation, params = {}) => {
  if (operation === "resize") {
    const width = params.width !== undefined && params.width !== "" ? Number(params.width) : undefined;
    const height = params.height !== undefined && params.height !== "" ? Number(params.height) : undefined;

    if (width === undefined && height === undefined) {
      throw new ApiError(400, "Resize requires at least width or height.", "INVALID_PARAMS");
    }
    if (width !== undefined && (!Number.isInteger(width) || width < 1 || width > MAX_DIMENSION)) {
      throw new ApiError(400, `Width must be an integer between 1 and ${MAX_DIMENSION}.`, "INVALID_PARAMS");
    }
    if (height !== undefined && (!Number.isInteger(height) || height < 1 || height > MAX_DIMENSION)) {
      throw new ApiError(400, `Height must be an integer between 1 and ${MAX_DIMENSION}.`, "INVALID_PARAMS");
    }

    const crop = params.crop || "limit";
    if (!ALLOWED_CROP_MODES.has(crop)) {
      throw new ApiError(400, "Invalid crop mode. Allowed: limit, fit, fill, scale.", "INVALID_PARAMS");
    }

    const tx = { crop };
    if (width !== undefined) tx.width = width;
    if (height !== undefined) tx.height = height;
    return tx;
  }

  if (operation === "compress") {
    if (params.auto) {
      return { quality: "auto:good" };
    }
    if (params.preset) {
      const q = COMPRESSION_PRESETS[params.preset];
      if (!q) {
        throw new ApiError(400, "Invalid compression preset. Allowed: low, medium, high.", "INVALID_PARAMS");
      }
      return { quality: q };
    }
    const quality = Number(params.quality);
    if (!Number.isInteger(quality) || quality < 10 || quality > 100) {
      throw new ApiError(400, "Quality must be an integer between 10 and 100.", "INVALID_PARAMS");
    }
    return { quality };
  }

  if (operation === "filter") {
    const type = params.type;
    if (type === "grayscale") return { effect: "grayscale" };
    if (type === "sepia") {
      const intensity = params.intensity !== undefined ? Number(params.intensity) : 80;
      if (!Number.isInteger(intensity) || intensity < 1 || intensity > 100) {
        throw new ApiError(400, "Sepia intensity must be between 1 and 100.", "INVALID_PARAMS");
      }
      return { effect: `sepia:${intensity}` };
    }
    if (type === "brightness") {
      const intensity = Number(params.intensity);
      if (!Number.isInteger(intensity) || intensity < -99 || intensity > 100) {
        throw new ApiError(400, "Brightness must be between -99 and 100.", "INVALID_PARAMS");
      }
      return { effect: `brightness:${intensity}` };
    }
    if (type === "contrast") {
      const intensity = Number(params.intensity);
      if (!Number.isInteger(intensity) || intensity < -100 || intensity > 100) {
        throw new ApiError(400, "Contrast must be between -100 and 100.", "INVALID_PARAMS");
      }
      return { effect: `contrast:${intensity}` };
    }
    if (type === "blur") {
      const intensity = params.intensity !== undefined ? Number(params.intensity) : 200;
      if (!Number.isInteger(intensity) || intensity < 1 || intensity > 2000) {
        throw new ApiError(400, "Blur must be between 1 and 2000.", "INVALID_PARAMS");
      }
      return { effect: `blur:${intensity}` };
    }
    if (type === "sharpen") {
      const intensity = params.intensity !== undefined ? Number(params.intensity) : 100;
      if (!Number.isInteger(intensity) || intensity < 1 || intensity > 2000) {
        throw new ApiError(400, "Sharpen must be between 1 and 2000.", "INVALID_PARAMS");
      }
      return { effect: `sharpen:${intensity}` };
    }
    throw new ApiError(
      400,
      "Unsupported filter. Allowed: grayscale, sepia, brightness, contrast, blur, sharpen.",
      "INVALID_PARAMS"
    );
  }

  if (operation === "convert") {
    const format = String(params.format || "").toLowerCase();
    if (!ALLOWED_FORMATS.has(format)) {
      throw new ApiError(400, "Unsupported format. Allowed: jpeg, png, webp.", "INVALID_PARAMS");
    }
    return { fetch_format: format };
  }

  throw new ApiError(
    400,
    "Unsupported operation. Allowed: resize, compress, filter, convert.",
    "INVALID_OPERATION"
  );
};

const generateTransformedUrl = async (publicId, operation, params = {}) => {
  validateCloudinaryConfig();
  const transformation = buildTransformationOptions(operation, params);

  const outputUrl = cloudinary.url(publicId, {
    secure: true,
    resource_type: "image",
    transformation: [transformation],
  });

  const probe = await fetch(outputUrl, { method: "HEAD" });
  if (!probe.ok) {
    throw new ApiError(
      502,
      `Cloudinary transformation failed with status ${probe.status}.`,
      "CLOUDINARY_TRANSFORM_FAILED"
    );
  }

  return { outputUrl, transformation };
};

module.exports = {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  buildTransformationOptions,
  generateTransformedUrl,
};
