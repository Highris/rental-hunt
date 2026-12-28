const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { upload } = require("../middleware/upload.middleware");
const { uploadLimiter } = require("../middleware/rateLimit.middleware");

const router = express.Router();

// POST /api/uploads/images — form field name must be "images"
router.post("/images", requireAuth, uploadLimiter, (req, res) => {
  upload.array("images", 12)(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 5MB or smaller" : err.message;
      return res.status(400).json({ message });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No images received" });
    }

    const base = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`;
    res.status(201).json({
      urls: req.files.map((f) => `${base}/uploads/${f.filename}`),
    });
  });
});

module.exports = router;