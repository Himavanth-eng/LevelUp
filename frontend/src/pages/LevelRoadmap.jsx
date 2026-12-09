
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./LevelRoadmap.css";

const levelIcons = ["🌱", "⚡", "🛠️", "🚀", "🎯", "🏆"];

export default function LevelRoadmap({ student }) {
  const [levels, setLevels] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const currentLevel = Number(student?.level ?? 1);
  const currentXP = Number(student?.xp ?? 0);

  useEffect(() => {
    let cancelled = false;

    async function loadLevels() {
      try {
        const result = await apiRequest("/api/levels");

        if (!cancelled) {
          setLevels(result.levels || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLevels();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="roadmap-message">Loading your journey...</div>;
  }

  if (error) {
    return <div className="roadmap-message roadmap-error">{error}</div>;
  }

  if (!levels.length) {
    return (
      <div className="roadmap-message">
        No levels found. Run <code>npm run seed:levels</code> in your backend.
      </div>
    );
  }

  const activeLevel =
    levels.find((level) => level.levelNumber === currentLevel) ||
    levels[levels.length - 1];

  const nextLevel = levels.find(
    (level) => level.levelNumber === currentLevel + 1
  );

  const progress = nextLevel
    ? Math.min(
        100,
        Math.max(
          0,
          ((currentXP - activeLevel.requiredXP) /
            (nextLevel.requiredXP - activeLevel.requiredXP)) *
            100
        )
      )
    : 100;

  return (
    <section className="roadmap-page">
      <div className="roadmap-header">
        <div>
          <span className="roadmap-eyebrow">YOUR ADVENTURE</span>
          <h1>Level Roadmap <span>✦</span></h1>
          <p>Every skill you master takes you one step further.</p>
        </div>
        <div className="roadmap-total-xp">
          <span>YOUR XP</span>
          <strong>⚡ {currentXP.toLocaleString()}</strong>
        </div>
      </div>

      <div className="roadmap-current">
        <div className="roadmap-current-icon">
          {levelIcons[currentLevel - 1] || "🏆"}
        </div>

        <div className="roadmap-current-info">
          <span>CURRENT RANK</span>
          <h2>
            Level {currentLevel}: {activeLevel.title}
          </h2>
          <p>{activeLevel.description}</p>

          <div className="roadmap-progress-track">
            <div
              className="roadmap-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="roadmap-progress-labels">
            <span>{currentXP.toLocaleString()} XP earned</span>
            <span>
              {nextLevel
                ? `${Math.max(0, nextLevel.requiredXP - currentXP)} XP to next level`
                : "Maximum level reached!"}
            </span>
          </div>
        </div>
      </div>

      <div className="roadmap-section-title">
        <div>
          <h2>Your journey</h2>
          <p>Six milestones. One continuous journey.</p>
        </div>
        <span>{levels.filter((l) => l.levelNumber <= currentLevel).length}/
          {levels.length} levels reached
        </span>
      </div>

      <div className="roadmap-list">
        {levels.map((level) => {
          const isCurrent = level.levelNumber === currentLevel;
          const isUnlocked = level.levelNumber <= currentLevel;
          const isComplete =
            level.levelNumber < currentLevel ||
            (level.levelNumber === levels.length &&
              currentXP >= level.requiredXP);

          return (
            <article
              key={level._id}
              className={[
                "roadmap-level",
                isCurrent ? "is-current" : "",
                !isUnlocked ? "is-locked" : "",
                isComplete ? "is-complete" : ""
              ].join(" ")}
            >
              <div className="roadmap-level-icon">
                {isComplete ? "✓" : !isUnlocked ? "🔒" : levelIcons[level.levelNumber - 1]}
              </div>

              <div className="roadmap-level-details">
                <div className="roadmap-level-label">
                  <span>LEVEL {level.levelNumber}</span>
                  {isCurrent && <span className="roadmap-tag">CURRENT</span>}
                  {isComplete && <span className="roadmap-tag completed-tag">REACHED</span>}
                </div>
                <h3>{level.title}</h3>
                <p>{level.description}</p>
                <span className="roadmap-requirement">
                  {level.requiredXP.toLocaleString()} XP required
                </span>
              </div>

              <div className="roadmap-level-status">
                {isComplete ? "Reached" : isUnlocked ? "Unlocked" : "Locked"}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
