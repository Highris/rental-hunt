const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth.middleware");
const { listFavorites, addFavorite, removeFavorite } = require("../controllers/favorites.controller");

const router = express.Router();

router.use(requireAuth);
router.get("/", asyncHandler(listFavorites));
router.post("/", asyncHandler(addFavorite));
router.delete("/:propertyId", asyncHandler(removeFavorite));

module.exports = router;