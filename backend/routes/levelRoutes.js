
const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getLevels } = require("../controllers/levelController");

const router = express.Router();

router.get("/", protect, getLevels);

module.exports = router;
