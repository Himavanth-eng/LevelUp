
const Level = require("../models/Level");

async function getLevels(req, res) {
  try {
    const levels = await Level.find()
      .sort({ levelNumber: 1 })
      .lean();

    res.json({ levels });
  } catch (error) {
    console.error("Get levels error:", error);
    res.status(500).json({
      message: "Unable to load levels"
    });
  }
}

module.exports = { getLevels };
