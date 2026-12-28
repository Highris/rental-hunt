const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const {
  listProperties,
  getProperty,
  createProperty,
  updateProperty,
  setUnitStatus,
  //setUnitAvailability,
  deleteProperty,
} = require("../controllers/properties.controller");

const router = express.Router();

router.get("/", asyncHandler(listProperties));
router.get("/:id", asyncHandler(getProperty));
router.post("/", requireAuth, requireRole("owner"), asyncHandler(createProperty));
router.patch("/:id", requireAuth, requireRole("owner"), asyncHandler(updateProperty));
router.delete("/:id", requireAuth, requireRole("owner"), asyncHandler(deleteProperty));
router.patch("/:id/units/:unitId", requireAuth, requireRole("owner"), asyncHandler(setUnitStatus));

router.patch("/:id/units/:unitId", requireAuth, requireRole("owner"), asyncHandler(setUnitStatus));
module.exports = router;