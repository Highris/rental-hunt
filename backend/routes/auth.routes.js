const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth.middleware");
const {
  requestOtpLimiter,
  requestOtpIpLimiter,
  verifyOtpLimiter,
} = require("../middleware/rateLimit.middleware");
const {
  requestOtp,
  verifyOtp,
  getMe,
  updateMe,
  logoutEverywhere,
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/request-otp", requestOtpIpLimiter, requestOtpLimiter, asyncHandler(requestOtp));
router.post("/verify-otp", verifyOtpLimiter, asyncHandler(verifyOtp));
router.get("/me", requireAuth, asyncHandler(getMe));
router.patch("/me", requireAuth, asyncHandler(updateMe));
router.post("/logout-all", requireAuth, asyncHandler(logoutEverywhere));

module.exports = router;