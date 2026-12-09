const mongoose = require("mongoose");

const levelSchema = new mongoose.Schema(
    {
        levelNumber: {
            type: Number,
            required: true,
            unique: true,
            min: 1
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ""
        },
        requiredXP: {
            type: Number,
            required: true,
            min: 0
        },
        unlockRequirements: [{
            type: String
        }]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Level", levelSchema);