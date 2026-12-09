
require("dotenv").config();

const mongoose = require("mongoose");
const Badge = require("../models/Badge");

const badges = [
  {
    code: "FIRST_STEPS",
    name: "First Steps",
    description: "Complete your first mission.",
    icon: "🌱",
    category: "milestone",
    criteriaType: "first_mission",
    threshold: 1
  },
  {
    code: "XP_HUNTER",
    name: "XP Hunter",
    description: "Earn 500 total XP.",
    icon: "⚡",
    category: "xp",
    criteriaType: "xp_total",
    threshold: 500
  },
  {
    code: "QUEST_MASTER",
    name: "Quest Master",
    description: "Complete 5 missions.",
    icon: "🗺️",
    category: "milestone",
    criteriaType: "mission_count",
    threshold: 5
  },
  {
    code: "CODE_WARRIOR",
    name: "Code Warrior",
    description: "Complete 10 DSA missions.",
    icon: "⚔️",
    category: "dsa",
    criteriaType: "category_count",
    criteriaCategory: "dsa",
    threshold: 10
  },
  {
    code: "PROJECT_BUILDER",
    name: "Project Builder",
    description: "Complete 3 project missions.",
    icon: "🛠️",
    category: "project",
    criteriaType: "category_count",
    criteriaCategory: "project",
    threshold: 3
  },
  {
    code: "STREAK_STARTER",
    name: "Streak Starter",
    description: "Maintain a 3-day learning streak.",
    icon: "🔥",
    category: "streak",
    criteriaType: "streak_days",
    threshold: 3
  },
  {
    code: "CONSISTENCY_CHAMPION",
    name: "Consistency Champion",
    description: "Maintain a 7-day learning streak.",
    icon: "🌟",
    category: "streak",
    criteriaType: "streak_days",
    threshold: 7
  },
  {
    code: "LEVEL_LEGEND",
    name: "Level Legend",
    description: "Reach Level 6.",
    icon: "🏆",
    category: "level",
    criteriaType: "level_reached",
    threshold: 6
  }
];

async function seedBadges() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    for (const badge of badges) {
      await Badge.findOneAndUpdate(
        { code: badge.code },
        { $set: { ...badge, isActive: true } },
        {
          upsert: true,
          new: true,
          runValidators: true
        }
      );

      console.log(`Seeded badge: ${badge.name}`);
    }

    console.log("All 8 badges are ready!");
  } catch (error) {
    console.error("Badge seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedBadges();

