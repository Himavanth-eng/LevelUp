
const Badge = require("../models/Badge");
const BadgeAward = require("../models/BadgeAward");
const MissionCompletion = require("../models/MissionCompletion");

// Get the UTC calendar day for consistent streak calculations.
function utcDay(date = new Date()) {
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
}

// Update the student's daily streak.
// Multiple missions on the same day count as one activity day.
async function updateStreak(student, session = null) {
  const today = utcDay();
  const lastDay = student.lastActivityDate
    ? utcDay(new Date(student.lastActivityDate))
    : null;

  // Already active today; do not increase the streak again.
  if (lastDay === today) {
    return;
  }

  const oneDay = 24 * 60 * 60 * 1000;

  if (lastDay === today - oneDay) {
    student.streak = (student.streak || 0) + 1;
  } else {
    // First activity or a broken streak.
    student.streak = 1;
  }

  student.longestStreak = Math.max(
    student.longestStreak || 0,
    student.streak
  );

  student.lastActivityDate = new Date(today);
}

// Award badges when the student's progress meets their criteria.
async function awardEligibleBadges(student, session = null) {
  // Fetch completed missions, including their categories.
  let completionQuery = MissionCompletion.find({
    student: student._id
  }).populate("mission", "category");

  if (session) {
    completionQuery = completionQuery.session(session);
  }

  const completions = await completionQuery.lean();

  const totalCompleted = completions.length;

  const dsaCompleted = completions.filter(
    (item) => item.mission?.category === "dsa"
  ).length;

  const projectCompleted = completions.filter(
    (item) => item.mission?.category === "project"
  ).length;

  // Fetch active badge definitions.
  let badgeQuery = Badge.find({
    isActive: true
  });

  if (session) {
    badgeQuery = badgeQuery.session(session);
  }

  const badges = await badgeQuery.lean();
  const newlyUnlocked = [];

  for (const badge of badges) {
    let progress = 0;

    switch (badge.criteriaType) {
      case "first_mission":
      case "mission_count":
        progress = totalCompleted;
        break;

      case "xp_total":
        progress = student.xp || 0;
        break;

      case "category_count":
        if (badge.criteriaCategory === "dsa") {
          progress = dsaCompleted;
        } else if (badge.criteriaCategory === "project") {
          progress = projectCompleted;
        }
        break;

      case "level_reached":
        progress = student.level || 1;
        break;

      case "streak_days":
        progress = student.streak || 0;
        break;

      default:
        continue;
    }

    // The student has not reached this badge's requirement.
    if (progress < badge.threshold) {
      continue;
    }

    // Never award the same badge twice.
    let awardQuery = BadgeAward.findOne({
      student: student._id,
      badge: badge._id
    });

    if (session) {
      awardQuery = awardQuery.session(session);
    }

    const existingAward = await awardQuery.lean();

    if (existingAward) {
      continue;
    }

    // Save the permanent badge award.
    const awardData = {
      student: student._id,
      badge: badge._id
    };

    if (session) {
      await BadgeAward.create([awardData], { session });
    } else {
      await BadgeAward.create(awardData);
    }

    newlyUnlocked.push({
      id: badge._id,
      code: badge.code,
      name: badge.name,
      description: badge.description,
      icon: badge.icon
    });
  }

  return newlyUnlocked;
}

module.exports = {
  updateStreak,
  awardEligibleBadges
};



