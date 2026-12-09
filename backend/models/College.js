const mongoose = require("mongoose");

const collegeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        location: {
            type: String,
            required: true
        },

        departments: [
            {
                type: String
            }
        ]
    },
    {
        timestamps: true
    }
);

const College = mongoose.model("College", collegeSchema);

module.exports = College;