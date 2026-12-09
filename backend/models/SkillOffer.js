
const mongoose = require("mongoose");

const skillOfferSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true
    },
    skill: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    category: {
      type: String,
      enum: ["Programming", "Web Development", "AI/ML", "DSA", "Career", "Other"],
      default: "Other"
    },
    description: {
      type: String,
      required: true,
      maxlength: 500
    },
    mode: {
      type: String,
      enum: ["Online", "Offline", "Both"],
      default: "Both"
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SkillOffer", skillOfferSchema);
