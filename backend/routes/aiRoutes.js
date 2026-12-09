const express = require("express");
const multer = require("multer");
const protect = require("../middleware/authMiddleware");
const {
  askAIMentor,
  getQuestRecommendation,
  askCollegeAI,
  runInterviewStep,
  analyzeStudentResume
} = require("../controllers/aiController");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/mentor", protect, askAIMentor);
router.get("/recommend-quest", protect, getQuestRecommendation);
router.post("/rag/ask", protect, askCollegeAI);
router.post("/interview", protect, runInterviewStep);
router.post("/resume", protect, upload.single("resume"), analyzeStudentResume);

module.exports = router;