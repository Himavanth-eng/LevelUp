
const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getBadges } = require("../controllers/badgeController");

const router = express.Router();

router.get("/", protect, getBadges);

module.exports = router;
