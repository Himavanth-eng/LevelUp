const express = require("express");
const College = require("../models/College");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const college = await College.create(req.body);

        res.status(201).json({
            message: "College created successfully",
            college
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to create college",
            error: error.message
        });
    }
});

module.exports = router;