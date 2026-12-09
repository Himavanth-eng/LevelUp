
const Student = require("../models/Student");
const MissionCompletion = require("../models/MissionCompletion");

const getLeaderboard = async (req, res) => {
  try {
    const currentStudent = await Student.findById(req.user.id).select(
      "college"
    );

    if (!currentStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (!currentStudent.college) {
      return res.status(400).json({
        message: "Your account is not linked to a college."
      });
    }

    const type = ["weekly", "alltime", "fastest"].includes(req.query.type)
      ? req.query.type
      : "weekly";

    const students = await Student.find({
      college: currentStudent.college
    })
      .select("name department semester level xp streak")
      .lean();

    const studentIds = students.map((student) => student._id);
    const studentMap = new Map(
      students.map((student) => [String(student._id), student])
    );

    let rankings = [];

    if (type === "alltime") {
      rankings = students.map((student) => ({
        studentId: student._id,
        name: student.name,
        department: student.department,
        semester: student.semester,
        level: student.level,
        score: student.xp || 0,
        metric: "Total XP"
      }));
    } else {
      const now = new Date();
      let startDate = new Date(now);

      if (type === "weekly") {
        // Start of the current Monday-to-Sunday week.
        startDate.setHours(0, 0, 0, 0);
        const day = startDate.getDay();
        startDate.setDate(startDate.getDate() - ((day + 6) % 7));
      } else {
        // Rolling seven-day window for fastest progress.
        startDate.setDate(startDate.getDate() - 7);
      }

      const progress = await MissionCompletion.aggregate([
        {
          $match: {
            student: { $in: studentIds },
            completedAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: "$student",
            xpEarned: { $sum: "$xpAwarded" },
            missionsCompleted: { $sum: 1 }
          }
        }
      ]);

      const progressMap = new Map(
        progress.map((item) => [String(item._id), item])
      );

      rankings = students.map((student) => {
        const activity = progressMap.get(String(student._id));

        return {
          studentId: student._id,
          name: student.name,
          department: student.department,
          semester: student.semester,
          level: student.level,
          score:
            type === "weekly"
              ? activity?.xpEarned || 0
              : activity?.missionsCompleted || 0,
          xpEarned: activity?.xpEarned || 0,
          missionsCompleted: activity?.missionsCompleted || 0,
          metric: type === "weekly" ? "Weekly XP" : "Missions in 7 days"
        };
      });
    }

    rankings.sort(
      (a, b) =>
        b.score - a.score ||
        (b.xpEarned || 0) - (a.xpEarned || 0) ||
        a.name.localeCompare(b.name)
    );

    rankings = rankings.map((student, index) => ({
      ...student,
      rank: index + 1,
      isCurrentUser: String(student.studentId) === String(req.user.id)
    }));

    res.json({
      type,
      totalStudents: rankings.length,
      leaderboard: rankings
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({
      message: "Failed to load leaderboard"
    });
  }
};

module.exports = { getLeaderboard };
