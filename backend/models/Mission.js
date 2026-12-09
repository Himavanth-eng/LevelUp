const mongoose = require("mongoose");

const missionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            enum: [
                "programming",
                "dsa",
                "project",
                "career",
                "community",
                "skillswap"
            ],
            required: true
        },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "easy"
        },

        level: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Level",
            required: true
        },

        xpReward: {
            type: Number,
            required: true,
            min: 0
        },

        videoUrl: {
            type: String,
            default: ""
        },

        requirements: [{
            type: String
        }],

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Mission", missionSchema);