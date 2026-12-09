const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    getMissions,
    completeMission
} = require("../controllers/missionController");

const router = express.Router();

router.get("/", protect, getMissions);

router.post(
    "/:missionId/complete",
    protect,
    completeMission
);

module.exports = router;