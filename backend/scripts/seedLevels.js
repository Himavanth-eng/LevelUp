
require("dotenv").config();

const mongoose = require("mongoose");
const Level = require("../models/Level");

const levels = [
  {
    levelNumber: 1,
    title: "Rookie",
    description: "Start your engineering journey.",
    requiredXP: 0,
    unlockRequirements: ["Begin your LevelUp journey"]
  },
  {
    levelNumber: 2,
    title: "Code Explorer",
    description: "Master programming fundamentals and basic DSA.",
    requiredXP: 500,
    unlockRequirements: ["Earn 500 XP"]
  },
  {
    levelNumber: 3,
    title: "Builder",
    description: "Build projects and develop practical skills.",
    requiredXP: 1200,
    unlockRequirements: ["Earn 1200 XP"]
  },
  {
    levelNumber: 4,
    title: "Career Architect",
    description: "Prepare your resume and professional profile.",
    requiredXP: 2200,
    unlockRequirements: ["Earn 2200 XP"]
  },
  {
    levelNumber: 5,
    title: "Interview Challenger",
    description: "Practise DSA and technical interviews.",
    requiredXP: 3500,
    unlockRequirements: ["Earn 3500 XP"]
  },
  {
    levelNumber: 6,
    title: "Placement Ready",
    description: "Complete your placement preparation journey.",
    requiredXP: 5000,
    unlockRequirements: ["Earn 5000 XP"]
  }
];

async function seedLevels() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    for (const level of levels) {
      await Level.findOneAndUpdate(
        { levelNumber: level.levelNumber },
        { $set: level },
        {
          upsert: true,
          new: true,
          runValidators: true
        }
      );

      console.log(`Level ${level.levelNumber}: ${level.title}`);
    }

    console.log("All 6 levels are ready!");
  } catch (error) {
    console.error("Could not seed levels:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedLevels();
