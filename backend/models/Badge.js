
const mongoose = require("mongoose");

const badgeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    icon: {
      type: String,
      default: "🏅"
    },
    category: {
      type: String,
      enum: ["milestone", "xp", "dsa", "project", "streak", "level"],
      required: true
    },
    criteriaType: {
      type: String,
      enum: [
        "first_mission",
        "xp_total",
        "mission_count",
        "category_count",
        "level_reached",
        "streak_days"
      ],
      required: true
    },
    threshold: {
      type: Number,
      default: 1,
      min: 1
    },
    criteriaCategory: {
      type: String,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Badge", badgeSchema);

