
const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getPlacementProgress,
  updatePlacementItem
} = require("../controllers/placementController");

const router = express.Router();

router.get("/", protect, getPlacementProgress);
router.patch("/:itemKey", protect, updatePlacementItem);

module.exports = router;
