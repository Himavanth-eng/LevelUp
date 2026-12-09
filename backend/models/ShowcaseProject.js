
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500
    },
    techStack: {
      type: [String],
      default: []
    },
    githubUrl: {
      type: String,
      trim: true,
      default: ""
    },
    demoUrl: {
      type: String,
      trim: true,
      default: ""
    },
    category: {
      type: String,
      enum: ["Web Development", "AI/ML", "App Development", "IoT", "Other"],
      default: "Web Development"
    },
    reviews: {
      type: [reviewSchema],
      default: []
    }
  },
  { timestamps: true }
);

projectSchema.index({ college: 1, createdAt: -1 });

module.exports = mongoose.model("ShowcaseProject", projectSchema);
