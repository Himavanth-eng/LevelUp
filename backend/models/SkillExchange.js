
const mongoose = require("mongoose");

const skillExchangeSchema = new mongoose.Schema(
  {
    offer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SkillOffer",
      required: true
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending"
    },
    creditsAwarded: {
      type: Number,
      default: 0
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SkillExchange", skillExchangeSchema);

