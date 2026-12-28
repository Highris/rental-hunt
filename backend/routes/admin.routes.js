const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { listForReview, verifyProperty, rejectProperty } = require("../controllers/admin.controller");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));
router.get("/properties", asyncHandler(listForReview));
router.patch("/properties/:id/verify", asyncHandler(verifyProperty));
router.patch("/properties/:id/reject", asyncHandler(rejectProperty));

module.exports = router;