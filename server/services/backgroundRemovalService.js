const { cloudinary, validateCloudinaryConfig } = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

const MIN_DIMENSION = 64;
const DEFAULT_RETRY_DELAYS_MS = [2000, 3000, 5000, 8000, 12000, 15000];
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const validatePngWithAlpha = (buffer, contentType = "") => {
  if (!contentType.toLowerCase().includes("image/png")) {
    throw new ApiError(502, "Background removal did not return a PNG image.", "INVALID_PROVIDER_OUTPUT");
  }
  if (!buffer || buffer.length < 26 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new ApiError(502, "Returned background-removed file is not a valid PNG.", "INVALID_PROVIDER_OUTPUT");
  }
  const colorType = buffer[25];
  const hasAlpha = colorType === 6 || colorType === 4 || buffer.includes(Buffer.from("tRNS"));
  if (!hasAlpha) {
    throw new ApiError(502, "Returned PNG does not contain an alpha channel.", "INVALID_PROVIDER_OUTPUT");
  }
};

const removeBackgroundWithCloudinary = async (image, options = {}) => {
  validateCloudinaryConfig();

  if (!image?.publicId) {
    throw new ApiError(400, "Image publicId is missing.", "INVALID_IMAGE");
  }
  if ((image.width && image.width < MIN_DIMENSION) || (image.height && image.height < MIN_DIMENSION)) {
    throw new ApiError(
      400,
      `Image dimensions (${image.width}×${image.height}) are below the minimum ${MIN_DIMENSION}×${MIN_DIMENSION} px required for background removal.`,
      "DIMENSIONS_TOO_SMALL"
    );
  }

  const transformation = [{ effect: "background_removal" }, { fetch_format: "png" }];
  const outputUrl = cloudinary.url(image.publicId, {
    secure: true,
    resource_type: "image",
    transformation,
  });

  const delays = options.retryDelaysMs || DEFAULT_RETRY_DELAYS_MS;
  const fetchImpl = options.fetchImpl || fetch;

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    const resp = await fetchImpl(outputUrl);

    if (resp.status === 200) {
      const contentType = resp.headers.get("content-type") || "";
      const buf = Buffer.from(await resp.arrayBuffer());
      validatePngWithAlpha(buf, contentType);
      return {
        outputUrl,
        transformation: { effect: "background_removal", fetch_format: "png" },
      };
    }

    if (resp.status === 423) {
      if (attempt === delays.length) {
        throw new ApiError(
          504,
          "Background removal timed out while processing. Please try again.",
          "PROVIDER_TIMEOUT"
        );
      }
      await new Promise((r) => setTimeout(r, delays[attempt]));
      continue;
    }

    const errHeader = resp.headers.get("x-cld-error") || "";
    throw new ApiError(
      502,
      errHeader || `Background removal failed with provider status ${resp.status}.`,
      "PROVIDER_ERROR"
    );
  }

  throw new ApiError(504, "Background removal timed out.", "PROVIDER_TIMEOUT");
};

module.exports = {
  MIN_DIMENSION,
  validatePngWithAlpha,
  removeBackgroundWithCloudinary,
};
