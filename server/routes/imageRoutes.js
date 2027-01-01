const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { protect } = require("../middleware/authMiddleware");
const { uploadSingleImage } = require("../middleware/uploadMiddleware");
const {
  uploadImage,
  getImages,
  getImageById,
  deleteImage,
  transformImage,
  removeBackground,
} = require("../controllers/imageController");

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many uploads, please try again later.",
    code: "RATE_LIMITED",
  },
});

router.use(protect);

router.post("/upload", uploadLimiter, uploadSingleImage, uploadImage);
router.get("/", getImages);
router.get("/:id", getImageById);
router.post("/:id/transform", transformImage);
router.post("/:id/remove-background", removeBackground);
router.delete("/:id", deleteImage);

module.exports = router;
