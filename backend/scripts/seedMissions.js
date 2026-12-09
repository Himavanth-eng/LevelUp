
require("dotenv").config();

const mongoose = require("mongoose");
const Level = require("../models/Level");
const Mission = require("../models/Mission");

const missionData = [
  // LEVEL 1 — ROOKIE: 500 XP total
  {
    levelNumber: 1,
    title: "Your First GitHub Repository",
    description: "Create a GitHub account and your first repository. Add a README explaining your learning goals.",
    category: "programming",
    difficulty: "easy",
    xpReward: 50,
    videoUrl: "https://www.youtube.com/results?search_query=GitHub+beginner+tutorial"
  },
  {
    levelNumber: 1,
    title: "HTML Foundations",
    description: "Learn HTML structure and create a simple personal webpage.",
    category: "programming",
    difficulty: "easy",
    xpReward: 50,
    videoUrl: "https://www.youtube.com/results?search_query=HTML+full+course+beginners"
  },
  {
    levelNumber: 1,
    title: "CSS Your First Page",
    description: "Style your webpage with CSS, including colors, spacing and a responsive layout.",
    category: "programming",
    difficulty: "easy",
    xpReward: 100,
    videoUrl: "https://www.youtube.com/results?search_query=CSS+beginner+tutorial"
  },
  {
    levelNumber: 1,
    title: "Programming Logic Challenge",
    description: "Write programs using variables, conditions, loops and functions in your chosen language.",
    category: "programming",
    difficulty: "easy",
    xpReward: 100,
    videoUrl: "https://www.youtube.com/results?search_query=programming+logic+for+beginners"
  },
  {
    levelNumber: 1,
    title: "Build Your Mini Profile",
    description: "Combine HTML and CSS to create a personal profile page and upload the code to GitHub.",
    category: "project",
    difficulty: "medium",
    xpReward: 200,
    videoUrl: "https://www.youtube.com/results?search_query=HTML+CSS+personal+portfolio+beginner"
  },

  // LEVEL 2 — CODE EXPLORER: 700 XP total
  {
    levelNumber: 2,
    title: "Arrays Explorer",
    description: "Learn array operations and solve five beginner array problems.",
    category: "dsa",
    difficulty: "easy",
    xpReward: 100,
    videoUrl: "https://www.youtube.com/results?search_query=Java+arrays+DSA+beginners"
  },
  {
    levelNumber: 2,
    title: "String Solver",
    description: "Practise reversing strings, checking palindromes and counting character frequencies.",
    category: "dsa",
    difficulty: "easy",
    xpReward: 150,
    videoUrl: "https://www.youtube.com/results?search_query=Java+string+coding+problems+beginners"
  },
  {
    levelNumber: 2,
    title: "Master HashMaps",
    description: "Use a HashMap to count frequencies and solve a duplicate-detection problem.",
    category: "dsa",
    difficulty: "medium",
    xpReward: 150,
    videoUrl: "https://www.youtube.com/results?search_query=Java+HashMap+DSA+tutorial"
  },
  {
    levelNumber: 2,
    title: "Solve Five Coding Problems",
    description: "Solve five beginner coding problems and document your approach and complexity.",
    category: "dsa",
    difficulty: "medium",
    xpReward: 150,
    videoUrl: "https://www.youtube.com/results?search_query=beginner+DSA+coding+problems"
  },
  {
    levelNumber: 2,
    title: "Git and GitHub Practice",
    description: "Practise commits, branches and pushing your code to a remote repository.",
    category: "programming",
    difficulty: "easy",
    xpReward: 150,
    videoUrl: "https://www.youtube.com/results?search_query=Git+and+GitHub+beginner+course"
  },

  // LEVEL 3 — BUILDER: practical project milestones
  {
    levelNumber: 3,
    title: "Plan Your First Web Project",
    description: "Choose a real problem, define the target users and write down your project's features.",
    category: "project",
    difficulty: "easy",
    xpReward: 100,
    videoUrl: "https://www.youtube.com/results?search_query=how+to+plan+a+web+development+project"
  },
  {
    levelNumber: 3,
    title: "Build a Responsive Frontend",
    description: "Create the main pages of your project with HTML, CSS and responsive layouts.",
    category: "project",
    difficulty: "medium",
    xpReward: 200,
    videoUrl: "https://www.youtube.com/results?search_query=responsive+web+design+project+tutorial"
  },
  {
    levelNumber: 3,
    title: "Connect a Node.js API",
    description: "Build an Express API with at least one working GET endpoint and one POST endpoint.",
    category: "project",
    difficulty: "medium",
    xpReward: 200,
    videoUrl: "https://www.youtube.com/results?search_query=Node.js+Express+REST+API+beginner"
  },
  {
    levelNumber: 3,
    title: "Connect MongoDB",
    description: "Store and retrieve project data using MongoDB and Mongoose.",
    category: "project",
    difficulty: "medium",
    xpReward: 200,
    videoUrl: "https://www.youtube.com/results?search_query=MongoDB+Mongoose+Node.js+tutorial"
  },
  {
    levelNumber: 3,
    title: "Publish Your First Project",
    description: "Push your code to GitHub, deploy your project and document how it works.",
    category: "project",
    difficulty: "medium",
    xpReward: 300,
    videoUrl: "https://www.youtube.com/results?search_query=deploy+Node.js+MongoDB+project"
  },
  // LEVEL 4 — PROBLEM SOLVER
  {
    levelNumber: 4,
    title: "Sliding Window & Two Pointers Mastery",
    description: "Solve 5 medium array/string problems using sliding window and two-pointer patterns.",
    category: "dsa",
    difficulty: "medium",
    xpReward: 250,
    videoUrl: "https://www.youtube.com/results?search_query=sliding+window+algorithm+dsa"
  },
  {
    levelNumber: 4,
    title: "Trees & Recursion Checkpoint",
    description: "Implement binary tree traversals (BFS/DFS) and solve 4 tree problems.",
    category: "dsa",
    difficulty: "medium",
    xpReward: 300,
    videoUrl: "https://www.youtube.com/results?search_query=binary+tree+traversal+bfs+dfs"
  },

  // LEVEL 5 — PROJECT BUILDER
  {
    levelNumber: 5,
    title: "Build & Deploy a Full-Stack App",
    description: "Create a full-stack CRUD application with authentication, database persistence, and live deployment.",
    category: "project",
    difficulty: "hard",
    xpReward: 500,
    videoUrl: "https://www.youtube.com/results?search_query=full+stack+mern+deployment+render+vercel"
  },
  {
    levelNumber: 5,
    title: "Git Branching & Pull Request Workflow",
    description: "Use feature branches, commit conventions, and pull requests on GitHub for your project.",
    category: "development",
    difficulty: "medium",
    xpReward: 200,
    videoUrl: "https://www.youtube.com/results?search_query=git+branching+pull+request+workflow"
  },

  // LEVEL 6 — DEVELOPER & PLACEMENT PREP
  {
    levelNumber: 6,
    title: "ATS-Optimized Developer Resume",
    description: "Build a 1-page resume with quantified project impact, GitHub links, and core CS skills.",
    category: "career",
    difficulty: "medium",
    xpReward: 350,
    videoUrl: "https://www.youtube.com/results?search_query=software+engineer+resume+tips+ats"
  },
  {
    levelNumber: 6,
    title: "Pass a Voice Mock Interview Round",
    description: "Complete a 3-question round in the AI Interview Arena with an average score of 70% or higher.",
    category: "interview",
    difficulty: "hard",
    xpReward: 400,
    videoUrl: "https://www.youtube.com/results?search_query=software+engineering+mock+interview+tips"
  }
];

async function seedMissions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    for (const item of missionData) {
      const level = await Level.findOne({
        levelNumber: item.levelNumber
      });

      if (!level) {
        throw new Error(
          `Level ${item.levelNumber} not found. Run npm run seed:levels first.`
        );
      }

      const { levelNumber, ...missionFields } = item;

      await Mission.findOneAndUpdate(
        {
          title: item.title,
          level: level._id
        },
        {
          $set: {
            ...missionFields,
            level: level._id,
            isActive: true
          }
        },
        {
          upsert: true,
          new: true,
          runValidators: true
        }
      );

      console.log(`Added: ${item.title}`);
    }

    console.log("All 15 missions are ready!");
  } catch (error) {
    console.error("Mission seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedMissions();
