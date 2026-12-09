
const Badge = require("../models/Badge");
const Student = require("../models/Student");
const MissionCompletion = require("../models/MissionCompletion");

async function getBadges(req, res) {
  try {
    const student = await Student.findById(req.user.id).lean();

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    const badges = await Badge.find({ isActive: true })
      .sort({ category: 1, threshold: 1 })
      .lean();

    const completions = await MissionCompletion.find({
      student: student._id
    })
      .populate("mission", "category")
      .lean();

    const totalCompleted = completions.length;

    const dsaCompleted = completions.filter(
      (item) => item.mission?.category === "dsa"
    ).length;

    const projectCompleted = completions.filter(
      (item) => item.mission?.category === "project"
    ).length;

    const result = badges.map((badge) => {
      let progress = 0;

      switch (badge.criteriaType) {
        case "first_mission":
        case "mission_count":
          progress = totalCompleted;
          break;

        case "xp_total":
          progress = student.xp || 0;
          break;

        case "category_count":
          if (badge.criteriaCategory === "dsa") {
            progress = dsaCompleted;
          } else if (badge.criteriaCategory === "project") {
            progress = projectCompleted;
          }
          break;

        case "level_reached":
          progress = student.level || 1;
          break;

        case "streak_days":
          progress = student.streak || 0;
          break;

        default:
          progress = 0;
      }

      return {
        id: badge._id,
        code: badge.code,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        category: badge.category,
        threshold: badge.threshold,
        progress: Math.min(progress, badge.threshold),
        unlocked: progress >= badge.threshold
      };
    });

    return res.json({
      badges: result,
      summary: {
        total: result.length,
        unlocked: result.filter((badge) => badge.unlocked).length
      }
    });
  } catch (error) {
    console.error("Get badges error:", error);

    return res.status(500).json({
      message: "Unable to load achievements."
    });
  }
}

module.exports = { getBadges };
