import { useState } from "react";
import "./ResumeCoach.css";

function ResumeCoach() {
  const [targetRole, setTargetRole] = useState("Software Engineering Intern / SDE-1");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [rewardBanner, setRewardBanner] = useState("");

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setRewardBanner("");

    try {
      const token = localStorage.getItem("levelup_token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const formData = new FormData();
      formData.append("targetRole", targetRole);
      formData.append("resume", file);

      const response = await fetch(`${API_URL}/api/ai/resume`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to analyze resume");
      }

      setResult(data.analysis);
      if (data.xpAwarded > 0) {
        setRewardBanner(
          `🎉 ATS Ready Resume! +${data.xpAwarded} XP awarded${
            data.leveledUp ? ` · LEVEL UP to Level ${data.newLevel}!` : ""
          }`
        );
      }
    } catch (err) {
      setError(err.message || "Error analyzing resume");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="resume-page">
      <div className="resume-hero">
        <p className="resume-eyebrow">CAREER READINESS</p>
        <h1>📄 AI Resume Coach</h1>
        <p>
          Upload your resume PDF to get an ATS score, missing skill keywords, and quantified bullet rewrites. Score 75+ to earn +200 XP.
        </p>
      </div>

      {rewardBanner && <div className="resume-reward">{rewardBanner}</div>}
      {error && <div className="resume-error">{error}</div>}

      <form className="resume-upload-card" onSubmit={handleAnalyze}>
        <div className="resume-field">
          <label>Target Role</label>
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Full-Stack Developer, AI Engineer, SDE-1"
            required
          />
        </div>

        <div className="resume-field">
          <label>Resume File (PDF or TXT)</label>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </div>

        <button type="submit" disabled={loading || !file}>
          {loading ? "Scanning Resume with AI..." : "🔍 Analyze Resume"}
        </button>
      </form>

      {result && (
        <div className="resume-report">
          <div className="resume-score-banner">
            <div>
              <span>ATS READINESS SCORE</span>
              <h2>{result.atsScore} / 100</h2>
            </div>
            <p>{result.summary}</p>
          </div>

          <div className="resume-grid">
            <div className="resume-card">
              <h3>✅ Strengths</h3>
              <ul>
                {result.strengths?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="resume-card">
              <h3>⚠️ Areas to Improve</h3>
              <ul>
                {result.weakAreas?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="resume-card">
            <h3>🔑 Missing ATS Keywords</h3>
            <div className="resume-keywords">
              {result.missingKeywords?.map((kw, idx) => (
                <span key={idx}>{kw}</span>
              ))}
            </div>
          </div>

          <div className="resume-card">
            <h3>✨ Stronger Bullet Point Rewrites</h3>
            <ul>
              {result.improvedBullets?.map((bullet, idx) => (
                <li key={idx}>{bullet}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeCoach;