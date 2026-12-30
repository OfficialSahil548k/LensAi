const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { googleLogin, getMe, logout } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later.",
    code: "RATE_LIMITED",
  },
});

router.post("/google", authLimiter, googleLogin);
router.get("/me", protect, getMe);
router.post("/logout", logout);

module.exports = router;
