const rateLimit = require("express-rate-limit");
const { ipKeyGenerator } = require("express-rate-limit");

const message = (text) => ({ message: text });

/** Asking for codes: 5 per 15 min per address, 20 per hour per device. */
const requestOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req, res) => `${ipKeyGenerator(req, res)}:${String(req.body?.identifier || "").toLowerCase()}`,
  handler: (req, res) => res.status(429).json(message("Too many code requests. Please wait 15 minutes.")),
});

const requestOtpIpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("Too many requests from this device. Try again later.")),
});

/** Guessing codes: 10 tries per 15 min per device. */
const verifyOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("Too many attempts. Please wait 15 minutes.")),
});

/** Uploads: 30 per 15 min. */
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("Too many uploads. Please slow down.")),
});

/** Everything else: a wide safety net. */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json(message("Too many requests. Please slow down.")),
});

module.exports = {
  requestOtpLimiter,
  requestOtpIpLimiter,
  verifyOtpLimiter,
  uploadLimiter,
  generalLimiter,
};