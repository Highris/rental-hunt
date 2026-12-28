const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { getOwnerListings, getOwnerActivity } = require("../controllers/owner.controller");

const router = express.Router();

router.use(requireAuth, requireRole("owner"));
router.get("/listings", asyncHandler(getOwnerListings));
router.get("/activity", asyncHandler(getOwnerActivity));

module.exports = router;