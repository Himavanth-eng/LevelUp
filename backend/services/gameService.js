
const Level = require("../models/Level");

async function calculateLevel(xp, currentLevel, session = null) {
  let query = Level.findOne({
    requiredXP: { $lte: xp }
  }).sort({ levelNumber: -1 });

  if (session) {
    query = query.session(session);
  }

  const highestLevel = await query;

  if (!highestLevel) {
    return currentLevel;
  }

  return Math.max(currentLevel, highestLevel.levelNumber);
}

module.exports = {
  calculateLevel
};
