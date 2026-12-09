
const PlacementProgress = require("../models/PlacementProgress");

const defaultItems = [
  {
    key: "programming",
    title: "Programming Fundamentals",
    category: "Technical Skills",
    description: "Practice variables, functions, OOP, arrays and strings."
  },
  {
    key: "dsa",
    title: "DSA Practice",
    category: "Technical Skills",
    description: "Solve coding problems on arrays, strings, hashing, trees and graphs."
  },
  {
    key: "sql",
    title: "DBMS and SQL",
    category: "Technical Skills",
    description: "Practice SQL queries, joins, keys, normalization and transactions."
  },
  {
    key: "cs_fundamentals",
    title: "Core CS Fundamentals",
    category: "Technical Skills",
    description: "Revise operating systems, computer networks and OOP concepts."
  },
  {
    key: "projects",
    title: "Two Strong Projects",
    category: "Projects",
    description: "Build, deploy and prepare clear explanations of your projects."
  },
  {
    key: "github",
    title: "GitHub Portfolio",
    category: "Projects",
    description: "Publish clean repositories with useful READMEs and setup instructions."
  },
  {
    key: "resume",
    title: "Placement-Ready Resume",
    category: "Career Preparation",
    description: "Highlight skills, projects, achievements and measurable results."
  },
  {
    key: "aptitude",
    title: "Aptitude and Reasoning",
    category: "Career Preparation",
    description: "Practice quantitative aptitude, logical reasoning and verbal ability."
  },
  {
    key: "interview",
    title: "Interview Preparation",
    category: "Career Preparation",
    description: "Practice coding explanations, project discussions and HR questions."
  },
  {
    key: "applications",
    title: "Apply and Track Opportunities",
    category: "Career Preparation",
    description: "Apply for suitable internships and placements and track each application."
  }
];

async function getOrCreateProgress(studentId) {
  let progress = await PlacementProgress.findOne({ student: studentId });

  if (!progress) {
    try {
      progress = await PlacementProgress.create({
        student: studentId,
        items: defaultItems
      });
    } catch (error) {
      // Another request may have created this student's document.
      if (error.code !== 11000) throw error;
      progress = await PlacementProgress.findOne({ student: studentId });
    }
  }

  // Add newly introduced checklist items without overwriting progress.
  const existingKeys = new Set(progress.items.map((item) => item.key));
  const missingItems = defaultItems.filter(
    (item) => !existingKeys.has(item.key)
  );

  if (missingItems.length > 0) {
    progress.items.push(...missingItems);
    await progress.save();
  }

  return progress;
}

function formatProgress(progress) {
  const items = progress.items.map((item) => ({
    key: item.key,
    title: item.title,
    category: item.category,
    description: item.description,
    completed: item.completed,
    completedAt: item.completedAt
  }));

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const score = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  const categories = [...new Set(items.map((item) => item.category))];

  const categoryProgress = categories.map((category) => {
    const categoryItems = items.filter(
      (item) => item.category === category
    );
    const completed = categoryItems.filter(
      (item) => item.completed
    ).length;

    return {
      category,
      completed,
      total: categoryItems.length,
      percentage: Math.round((completed / categoryItems.length) * 100)
    };
  });

  let status = "Getting Started";
  if (score >= 100) status = "Checklist Complete";
  else if (score >= 80) status = "Almost Ready";
  else if (score >= 50) status = "Making Progress";
  else if (score >= 20) status = "Building Foundations";

  return {
    items,
    completedCount,
    totalCount,
    score,
    status,
    categoryProgress
  };
}

async function getPlacementProgress(req, res) {
  try {
    const progress = await getOrCreateProgress(req.user.id);
    res.json({ progress: formatProgress(progress) });
  } catch (error) {
    console.error("Placement progress error:", error);
    res.status(500).json({ message: "Failed to load placement progress." });
  }
}

async function updatePlacementItem(req, res) {
  try {
    const { itemKey } = req.params;
    const { completed } = req.body;

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        message: "completed must be true or false."
      });
    }

    const progress = await getOrCreateProgress(req.user.id);
    const item = progress.items.find((entry) => entry.key === itemKey);

    if (!item) {
      return res.status(404).json({ message: "Checklist item not found." });
    }

    item.completed = completed;
    item.completedAt = completed ? new Date() : null;

    await progress.save();

    res.json({
      message: completed ? "Milestone completed!" : "Milestone reopened.",
      progress: formatProgress(progress)
    });
  } catch (error) {
    console.error("Placement update error:", error);
    res.status(500).json({ message: "Failed to update milestone." });
  }
}

module.exports = {
  getPlacementProgress,
  updatePlacementItem
};
