const mongoose = require("mongoose");

const missionCompletionSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        mission: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Mission",
            required: true
        },

        xpAwarded: {
            type: Number,
            required: true,
            min: 0
        },

        completedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// A student can complete a particular mission only once.
missionCompletionSchema.index(
    { student: 1, mission: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "MissionCompletion",
    missionCompletionSchema
);