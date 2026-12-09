const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["student", "mentor", "faculty", "college_admin"],
            default: "student"
        },

        college: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "College",
            required: true
        },

        department: {
            type: String,
            required: true
        },

        semester: {
            type: Number,
            required: true
        },

        level: {
            type: Number,
            default: 1
        },

        xp: {
            type: Number,
            default: 0
        },
        skillCredits: {
            type: Number,
            default: 0,
            min: 0
        },
        completedMissions: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Mission"
        }],
        unlockedBadges: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Badge"
        }],
        streak: {
            type: Number,
            default: 0,
            min: 0
        },
        lastActivityDate: {
            type: Date,
            default: null
        },
        longestStreak: {
            type: Number,
            default: 0,
            min: 0
        },
        
  bio: {
    type: String,
    trim: true,
    maxlength: 300,
    default: ""
  },

  skills: {
    type: [String],
    default: []
  },

  githubUrl: {
    type: String,
    trim: true,
    default: ""
  },

  portfolioUrl: {
    type: String,
    trim: true,
    default: ""
  },

  linkedinUrl: {
    type: String,
    trim: true,
    default: ""
  },

  profileVisibility: {
    type: String,
    enum: ["public", "college", "private"],
    default: "college"
  }

    },
    {
        timestamps: true
    }
);

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;