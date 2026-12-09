
const mongoose = require("mongoose");

const placementItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null }
  },
  { _id: false }
);

const placementProgressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      unique: true
    },
    items: {
      type: [placementItemSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "PlacementProgress",
  placementProgressSchema
);
