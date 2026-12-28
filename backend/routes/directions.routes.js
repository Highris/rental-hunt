const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth.middleware");
const { getDirections } = require("../controllers/directions.controller");

const router = express.Router();

// Protects the free daily limit: max 30 routes per user every 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const hits = new Map();

function directionsRateLimit(req, res, next) {
  const now = Date.now();
  const recent = (hits.get(req.user.id) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    return res.status(429).json({ message: "Too many direction requests. Please wait a few minutes." });
  }
  recent.push(now);
  hits.set(req.user.id, recent);
  next();
}

router.get("/", requireAuth, directionsRateLimit, asyncHandler(getDirections));

module.exports = router;