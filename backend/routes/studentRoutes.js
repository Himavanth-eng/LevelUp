const express = require("express");

const Student = require("../models/Student");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", protect, async (req, res) => {

    try {

        const student = await Student
            .findById(req.user.id)
            .populate("college", "name code location");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            student
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
});

router.put("/profile", protect, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const { name, bio, skills, githubUrl, portfolioUrl, linkedinUrl } =
      req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }
      student.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 300) {
        return res.status(400).json({
          message: "Bio must be 300 characters or fewer"
        });
      }
      student.bio = bio.trim();
    }

    if (skills !== undefined) {
      if (
        !Array.isArray(skills) ||
        skills.length > 30 ||
        skills.some(
          (skill) =>
            typeof skill !== "string" ||
            !skill.trim() ||
            skill.trim().length > 40
        )
      ) {
        return res.status(400).json({
          message: "Provide up to 30 valid skills"
        });
      }

      student.skills = [
        ...new Set(skills.map((skill) => skill.trim()))
      ];
    }

    const links = { githubUrl, portfolioUrl, linkedinUrl };

    for (const [field, value] of Object.entries(links)) {
      if (value === undefined) continue;

      if (typeof value !== "string") {
        return res.status(400).json({
          message: `Invalid ${field}`
        });
      }

      const url = value.trim();

      if (url && !/^https?:\/\/\S+$/i.test(url)) {
        return res.status(400).json({
          message: `${field} must be a valid HTTP or HTTPS URL`
        });
      }

      student[field] = url;
    }

    await student.save();

    const safeStudent = student.toObject();
    delete safeStudent.password;

    return res.json({
      message: "Profile updated successfully",
      student: safeStudent
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      message: "Unable to update profile"
    });
  }
});

module.exports = router;