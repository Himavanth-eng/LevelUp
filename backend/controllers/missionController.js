
const Student = require("../models/Student");
const Mission = require("../models/Mission");
const MissionCompletion = require("../models/MissionCompletion");
const { calculateLevel } = require("../services/gameService");
const {
  updateStreak,
  awardEligibleBadges
} = require("../services/achievementService");

const completeMission = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const mission = await Mission.findById(req.params.missionId)
      .populate("level");

    if (!mission || !mission.isActive || !mission.level) {
      return res.status(404).json({ message: "Mission not available" });
    }

    if (mission.level.levelNumber > student.level) {
      return res.status(403).json({ message: "Unlock this level first" });
    }

    // Prevent duplicate completion.
    const existing = await MissionCompletion.findOne({
      student: student._id,
      mission: mission._id
    });

    if (existing) {
      return res.status(409).json({
        message: "Mission already completed"
      });
    }

    const xpAwarded = Number(mission.xpReward);

    if (!Number.isFinite(xpAwarded) || xpAwarded < 0) {
      return res.status(400).json({
        message: "Invalid mission XP reward"
      });
    }

    const previousLevel = student.level;
    const newXP = (student.xp || 0) + xpAwarded;

    const newLevel = await calculateLevel(
      newXP,
      previousLevel,
      null
    );

    // Save the completion first so badge progress can include it.
    await MissionCompletion.create({
      student: student._id,
      mission: mission._id,
      xpAwarded
    });

    student.xp = newXP;
    student.level = newLevel;

    await updateStreak(student, null);

    // Save XP, level, and streak before checking XP-based badges.
    await student.save();

    const newlyUnlocked = await awardEligibleBadges(student, null);

    return res.status(200).json({
      message: "Mission completed!",
      mission: mission.title,
      xpAwarded,
      totalXP: student.xp,
      previousLevel,
      currentLevel: student.level,
      leveledUp: student.level > previousLevel,
      streak: student.streak,
      longestStreak: student.longestStreak,
      newlyUnlocked
    });
  } catch (error) {
    console.error("Complete mission error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Mission already completed"
      });
    }

    return res.status(500).json({
      message: "Unable to complete mission",
      error: error.message
    });
  }
};

const getMissions = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const missions = await Mission.find({ isActive: true })
      .populate("level", "levelNumber title")
      .lean();

    const completed = await MissionCompletion.find({
      student: student._id
    })
      .select("mission")
      .lean();

    const completedIds = new Set(
      completed.map((item) => item.mission.toString())
    );

    const result = missions
      .filter((mission) => mission.level)
      .sort(
        (a, b) =>
          a.level.levelNumber - b.level.levelNumber
      )
      .map((mission) => ({
        id: mission._id,
        title: mission.title,
        description: mission.description,
        category: mission.category,
        difficulty: mission.difficulty,
        xpReward: mission.xpReward,
        videoUrl: mission.videoUrl,
        level: mission.level,
        completed: completedIds.has(mission._id.toString()),
        unlocked: mission.level.levelNumber <= student.level
      }));

    return res.json({
      student: {
        level: student.level,
        xp: student.xp,
        streak: student.streak,
        longestStreak: student.longestStreak
      },
      missions: result
    });
  } catch (error) {
    console.error("Get missions error:", error);

    return res.status(500).json({
      message: "Unable to load missions"
    });
  }
};

module.exports = {
  completeMission,
  getMissions
};

