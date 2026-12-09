
const mongoose = require("mongoose");

const badgeAwardSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    badge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Badge",
      required: true
    },
    awardedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// A student can earn each badge only once.
badgeAwardSchema.index(
  { student: 1, badge: 1 },
  { unique: true }
);

module.exports = mongoose.model("BadgeAward", badgeAwardSchema);
