
const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  addReview
} = require("../controllers/showcaseController");

const router = express.Router();

router.get("/", protect, getProjects);
router.post("/", protect, createProject);
router.put("/:id", protect, updateProject);
router.delete("/:id", protect, deleteProject);
router.post("/:id/reviews", protect, addReview);

module.exports = router;
