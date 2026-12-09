
import { useState } from "react";
import AuthPage from "./pages/AuthPage";
import MissionBoard from "./pages/MissionBoard";
import Profile from "./pages/Profile";
import "./App.css";
import Leaderboard from "./pages/Leaderboard";
import PlacementTracker from "./pages/PlacementTracker";
import ProjectShowcase from "./pages/ProjectShowcase";
import SkillSwap from "./pages/SkillSwap";
import AIMentor from "./pages/AIMentor";
import InterviewArena from "./pages/InterviewArena";
import ResumeCoach from "./pages/ResumeCoach";
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("levelup_token"))
  );

  const [activePage, setActivePage] = useState("missions");

  function handleLogout() {
    localStorage.removeItem("levelup_token");
    setIsLoggedIn(false);
    setActivePage("missions");
  }

  if (!isLoggedIn) {
    return <AuthPage onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div>
      <nav className="levelup-nav">
        <div className="levelup-brand">🎮 LevelUp</div>

        <div className="levelup-nav-links">
          <button
            className={activePage === "missions" ? "active" : ""}
            onClick={() => setActivePage("missions")}
          >
            Mission Board
          </button>

          <button
            className={activePage === "profile" ? "active" : ""}
            onClick={() => setActivePage("profile")}
          >
            My Profile
          </button>
          <button className={activePage === "leaderboard" ? "active" : ""} onClick={() => setActivePage("leaderboard")}>🏆 Leaderboar</button>
          <button className={activePage === "placement" ? "active" : ""} onClick={() => setActivePage("placement")}>
          🎯 Placement Tracker
          </button>
          <button className={activePage === "showcase" ? "active" : ""} onClick={() => setActivePage("showcase")}>
          💡 Projects
          </button>
          <button className={activePage === "skillswap" ? "active" : ""}onClick={() => setActivePage("skillswap")}>
          SkillSwap
          </button>
          <button className={activePage === "ai" ? "active" : ""} onClick={() => setActivePage("ai")}>
            🤖 AI Mentor
          </button>
          <button className={activePage === "interview" ? "active" : ""}onClick={() => setActivePage("interview")}>
            🎙️ Interview Arena
          </button>
          <button className={activePage === "resume" ? "active" : ""}onClick={() => setActivePage("resume")}>
            📄 Resume Coach
          </button>
          <button className="logout-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </nav>
      {activePage === "missions" ? (
  <MissionBoard />
) : activePage === "profile" ? (
  <Profile />
) : activePage === "leaderboard" ? (
  <Leaderboard />
) : activePage === "placement" ? (
  <PlacementTracker />
) : activePage === "projects" ? (
  <Projects />
) : activePage === "skillswap" ? (
  <SkillSwap />
) : activePage === "ai" ? (
  <AIMentor />
) : activePage === "interview" ? (
  <InterviewArena />
) : activePage === "resume" ? (
  <ResumeCoach />
) : (
  <MissionBoard />
)}
    </div>
  );
}

export default App;

