const Student = require("../models/Student");
const PlacementProgress = require("../models/PlacementProgress");
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

const { calculateLevel } = require("../services/gameService");
const askAIMentor = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ message: "Please enter a question" });
    }

    const student = await Student.findById(req.user.id).select(
      "name level xp department semester skills"
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Grab incomplete placement items so the AI knows where the student has gaps
    const placement = await PlacementProgress.findOne({ student: student._id });
    const pendingTopics = placement
      ? placement.items.filter((i) => !i.completed).map((i) => i.title)
      : [];

    const aiResponse = await fetch(`${AI_SERVICE_URL}/mentor/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: student.name,
        level: student.level ?? 1,
        department: student.department || "Engineering",
        skills: student.skills || [],
        question:
          pendingTopics.length > 0
            ? `${question.trim()}\n\n(Pending placement areas: ${pendingTopics.join(", ")})`
            : question.trim()
      })
    });

    const data = await aiResponse.json();

    if (!aiResponse.ok) {
      return res.status(502).json({
        message: data.detail || "AI Mentor is temporarily unavailable"
      });
    }

    res.json({
      reply: data.reply,
      contextUsed: {
        level: student.level ?? 1,
        skillsCount: (student.skills || []).length,
        pendingTopicsCount: pendingTopics.length
      }
    });
  } catch (error) {
    console.error("AI Mentor error:", error);
    res.status(500).json({
      message: "Could not reach AI Service. Make sure FastAPI is running on port 8000."
    });
  }
};
const getQuestRecommendation = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select(
      "name level xp department skills"
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const placement = await PlacementProgress.findOne({ student: student._id });
    const pendingTopics = placement
      ? placement.items.filter((i) => !i.completed).map((i) => i.title)
      : [];

    const aiResponse = await fetch(`${AI_SERVICE_URL}/recommend/quest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: student.name,
        level: student.level ?? 1,
        xp: student.xp ?? 0,
        department: student.department || "Engineering",
        skills: student.skills || [],
        pending_topics: pendingTopics
      })
    });

    const data = await aiResponse.json();

    if (!aiResponse.ok) {
      return res.status(502).json({
        message: data.detail || "Could not generate quest recommendation"
      });
    }

    res.json({ recommendation: data });
  } catch (error) {
    console.error("Quest recommendation error:", error);
    res.status(500).json({
      message: "Could not reach AI Service on port 8000."
    });
  }
};
const uploadCollegeDoc = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("college");
    if (!student?.college) {
      return res.status(400).json({ message: "Student is not linked to a college" });
    }

    const { title, textContent } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Document title is required" });
    }

    const formData = new FormData();
    formData.append("college_id", String(student.college));
    formData.append("title", title.trim());
    if (textContent) {
      formData.append("text_content", textContent);
    }
    if (req.file) {
      const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
      formData.append("file", blob, req.file.originalname);
    }

    const aiResponse = await fetch(`${AI_SERVICE_URL}/rag/upload`, {
      method: "POST",
      body: formData
    });

    const data = await aiResponse.json();
    if (!aiResponse.ok) {
      return res.status(502).json({ message: data.detail || "Failed to index document" });
    }

    res.json(data);
  } catch (error) {
    console.error("RAG upload error:", error);
    res.status(500).json({ message: "Failed to upload college document" });
  }
};

const askCollegeAI = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: "Please enter a question" });
    }

    const aiResponse = await fetch(`${AI_SERVICE_URL}/rag/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question.trim() })
    });

    const data = await aiResponse.json();
    if (!aiResponse.ok) {
      return res.status(502).json({ message: data.detail || "College AI failed" });
    }

    res.json(data);
  } catch (error) {
    console.error("RAG ask error:", error);
    res.status(500).json({ message: "Could not reach College AI service" });
  }
};
const runInterviewStep = async (req, res) => {
  const mongoose = require("mongoose");
  try {
    const { track, history = [], currentQuestion = "", studentAnswer = "" } = req.body;

    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Fetch student's submitted projects if Project model exists
    let projectTitles = [];
try {
  const ProjectModel =
    mongoose.models.Project || require("../models/Project");
  const projects = await ProjectModel.find({ student: student._id }).select("title");
  projectTitles = projects.map((p) => p.title);
} catch (_) {
  projectTitles = [];
}

    const aiResponse = await fetch(`${AI_SERVICE_URL}/interview/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: student.name,
        level: student.level ?? 1,
        track: track || "Technical (DSA & Core CS)",
        skills: student.skills || [],
        projects: projectTitles,
        history,
        current_question: currentQuestion,
        student_answer: studentAnswer
      })
    });

    const data = await aiResponse.json();
    if (!aiResponse.ok) {
      return res.status(502).json({ message: data.detail || "Interview AI failed" });
    }

    // Deterministic XP reward when 3rd question is completed with >= 70% average
    let xpAwarded = 0;
    let leveledUp = false;
    const isFinalTurn = Boolean(currentQuestion.trim()) && history.length + 1 >= 3;

    if (isFinalTurn) {
      const avgScore = Math.round((data.technicalScore + data.communicationScore) / 2);
      if (avgScore >= 70) {
        xpAwarded = 150;
        const oldLevel = student.level ?? 1;
        student.xp = (student.xp ?? 0) + xpAwarded;
        student.level = await calculateLevel(student.xp, oldLevel);
        leveledUp = student.level > oldLevel;
        await student.save();
      }
    }

    res.json({
      evaluation: data,
      xpAwarded,
      leveledUp,
      newXP: student.xp,
      newLevel: student.level
    });
  } catch (error) {
    console.error("Interview step error:", error);
    res.status(500).json({ message: "Could not reach Interview AI service" });
  }
};
const analyzeStudentResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload your resume PDF" });
    }

    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const targetRole = req.body.targetRole || "Software Engineering Intern / SDE-1";

    const formData = new FormData();
    formData.append("student_name", student.name);
    formData.append("target_role", targetRole);
    formData.append("skills", (student.skills || []).join(", "));

    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    formData.append("file", blob, req.file.originalname);

    const aiResponse = await fetch(`${AI_SERVICE_URL}/resume/analyze`, {
      method: "POST",
      body: formData
    });

    const data = await aiResponse.json();
    if (!aiResponse.ok) {
      return res.status(502).json({ message: data.detail || "Resume analysis failed" });
    }

    // Deterministic XP reward when ATS score reaches 75+
    let xpAwarded = 0;
    let leveledUp = false;
    if (data.atsScore >= 75) {
      xpAwarded = 200;
      const oldLevel = student.level ?? 1;
      student.xp = (student.xp ?? 0) + xpAwarded;
      student.level = await calculateLevel(student.xp, oldLevel);
      leveledUp = student.level > oldLevel;
      await student.save();
    }

    res.json({
      analysis: data,
      xpAwarded,
      leveledUp,
      newXP: student.xp,
      newLevel: student.level
    });
  } catch (error) {
    console.error("Resume analysis error:", error);
    res.status(500).json({ message: "Could not reach Resume AI service" });
  }
};
module.exports = {
  askAIMentor,
  getQuestRecommendation,
  uploadCollegeDoc,
  askCollegeAI,
  runInterviewStep,
  analyzeStudentResume
};