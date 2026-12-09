const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error);
    });

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "LevelUp backend is running 🚀"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
const collegeRoutes = require("./routes/collegeRoutes");
app.use("/api/colleges", collegeRoutes);
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);
const studentRoutes = require("./routes/studentRoutes");
app.use("/api/students", studentRoutes);
const missionRoutes = require("./routes/missionRoutes");
app.use("/api/missions", missionRoutes);
const levelRoutes = require("./routes/levelRoutes");

app.use("/api/levels", levelRoutes);
const badgeRoutes = require("./routes/badgeRoutes");

app.use("/api/badges", badgeRoutes);
const leaderboardRoutes = require("./routes/leaderBoardRoutes");
app.use("/api/leaderboard", leaderboardRoutes);
const placementRoutes = require("./routes/placementRoutes");
app.use("/api/placement", placementRoutes);
const showcaseRoutes = require("./routes/showcaseRoutes");
app.use("/api/showcase", showcaseRoutes);
const skillSwapRoutes = require("./routes/skillSwapRoutes");
app.use("/api/skillswap", skillSwapRoutes);
const aiRoutes = require("./routes/aiRoutes");
app.use("/api/ai", aiRoutes);