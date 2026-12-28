const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth.middleware");
const { listThreads, getThread, sendMessage } = require("../controllers/messages.controller");

const router = express.Router();

router.use(requireAuth);
router.get("/threads", asyncHandler(listThreads));
router.get("/thread", asyncHandler(getThread));
router.post("/", asyncHandler(sendMessage));

module.exports = router;