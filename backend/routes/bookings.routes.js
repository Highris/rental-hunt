const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth.middleware");
const {
  listBookings,
  createBooking,
  updateBooking,
  deleteBooking,
} = require("../controllers/bookings.controller");

const router = express.Router();

router.use(requireAuth);
router.get("/", asyncHandler(listBookings));
router.post("/", asyncHandler(createBooking));
router.patch("/:id", asyncHandler(updateBooking));
router.delete("/:id", asyncHandler(deleteBooking));

module.exports = router;