
const ShowcaseProject = require("../models/ShowcaseProject");
const Student = require("../models/Student");

const validUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// GET: all showcase projects belonging to the logged-in student's college
async function getProjects(req, res) {
  try {
    const student = await Student.findById(req.user.id).select("college");

    if (!student || !student.college) {
      return res.status(404).json({ message: "College not found." });
    }

    const projects = await ShowcaseProject.find({
      college: student.college
    })
      .populate("owner", "name department level")
      .populate("reviews.reviewer", "name")
      .sort({ createdAt: -1 })
      .lean();

    const projectsWithOwnership = projects.map((project) => ({
            ...project,
            isOwner: String(project.owner?._id) === String(req.user.id)
    }));

    res.json({ projects: projectsWithOwnership });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load projects." });
  }
}

// POST: submit project
async function createProject(req, res) {
  try {
    const {
      title,
      description,
      techStack,
      githubUrl,
      demoUrl,
      category
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Project title and description are required."
      });
    }

    if (!validUrl(githubUrl) || !validUrl(demoUrl)) {
      return res.status(400).json({
        message: "Please provide valid URLs starting with http:// or https://."
      });
    }

    const student = await Student.findById(req.user.id).select("college");

    if (!student || !student.college) {
      return res.status(400).json({
        message: "Your account must be linked to a college."
      });
    }

    const project = await ShowcaseProject.create({
      owner: req.user.id,
      college: student.college,
      title,
      description,
      techStack: Array.isArray(techStack)
        ? techStack.slice(0, 15)
        : [],
      githubUrl: githubUrl || "",
      demoUrl: demoUrl || "",
      category: category || "Web Development"
    });

    res.status(201).json({
      message: "Project submitted successfully!",
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to submit project." });
  }
}

// PUT: edit own project
async function updateProject(req, res) {
  try {
    const project = await ShowcaseProject.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you don't own it."
      });
    }

    const {
      title,
      description,
      techStack,
      githubUrl,
      demoUrl,
      category
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Project title and description are required."
      });
    }

    if (!validUrl(githubUrl) || !validUrl(demoUrl)) {
      return res.status(400).json({ message: "Invalid project URL." });
    }

    project.title = title;
    project.description = description;
    project.techStack = Array.isArray(techStack)
      ? techStack.slice(0, 15)
      : [];
    project.githubUrl = githubUrl || "";
    project.demoUrl = demoUrl || "";
    project.category = category || "Web Development";

    await project.save();

    res.json({ message: "Project updated.", project });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update project." });
  }
}

// DELETE: delete own project
async function deleteProject(req, res) {
  try {
    const project = await ShowcaseProject.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you don't own it."
      });
    }

    res.json({ message: "Project deleted." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete project." });
  }
}

// POST: peer review (one review per student per project)
async function addReview(req, res) {
  try {
    const { rating, feedback } = req.body;

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be an integer from 1 to 5."
      });
    }

    if (typeof feedback !== "string" || feedback.trim().length > 500) {
      return res.status(400).json({
        message: "Feedback must be 500 characters or less."
      });
    }

    const student = await Student.findById(req.user.id).select("college");

    const project = await ShowcaseProject.findOne({
      _id: req.params.id,
      college: student.college
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    if (String(project.owner) === String(req.user.id)) {
      return res.status(403).json({
        message: "You cannot review your own project."
      });
    }

    const existingReview = project.reviews.find(
      (review) => String(review.reviewer) === String(req.user.id)
    );

    if (existingReview) {
      existingReview.rating = numericRating;
      existingReview.feedback = feedback.trim();
    } else {
      project.reviews.push({
        reviewer: req.user.id,
        rating: numericRating,
        feedback: feedback.trim()
      });
    }

    await project.save();

    res.json({ message: "Review submitted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to submit review." });
  }
}

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  addReview
};
