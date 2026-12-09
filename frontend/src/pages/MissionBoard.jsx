
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api";
import LevelRoadmap from "./LevelRoadmap";
import "./MissionBoard.css";
import Achievements from "./Achievements";

function MissionBoard() {
  const [missions, setMissions] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadMissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/missions");

      setStudent(data.student);
      setMissions(data.missions || []);
    } catch (err) {
      setError(err.message || "Unable to load missions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  async function handleComplete(missionId) {
    try {
      setBusyId(missionId);
      setError("");

      const result = await apiRequest(
        `/api/missions/${missionId}/complete`,
        { method: "POST" }
      );

      window.alert(
        result.leveledUp
          ? `🎉 LEVEL UP! You're now Level ${result.currentLevel}!`
          : `🎉 +${result.xpAwarded} XP earned!`
      );
      (result.newlyUnlocked || []).forEach((badge) => {
  alert(
    `${badge.icon} Achievement unlocked!\n${badge.name}\n${badge.description}`
  );
});
      await loadMissions();
    } catch (err) {
      setError(err.message || "Unable to complete this mission.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) {
    return <p className="mission-status">Loading your quests...</p>;
  }

  if (!student && error) {
    return (
      <p className="mission-status">
        {error}. Please log in again if your session has expired.
      </p>
    );
  }

  const sortedMissions = [...missions].sort(
    (a, b) =>
      (a.level?.levelNumber ?? 0) -
      (b.level?.levelNumber ?? 0)
  );

  return (
    <>
      {student && <LevelRoadmap student={student} />}

      <main className="mission-page">
        <header className="mission-header">
          <div>
            <p className="eyebrow">YOUR ADVENTURE</p>
            <h1>Mission Board 🎮</h1>
            <p>
              Complete quests. Earn XP. Unlock your next level.
            </p>
          </div>

          {student && (
            <div className="player-stats">
  <span>LEVEL {student.level}</span>

  <strong>
    {(student.xp ?? 0).toLocaleString()} XP
  </strong>

  <span>🔥 Daily streak: {student.streak ?? 0} days</span>

  <span>
    🏆 Best streak: {student.longestStreak ?? 0} days
  </span>
</div>
          )}
        </header>

        {error && (
          <p className="mission-error" role="alert">
            {error}
          </p>
        )}

        <section className="mission-grid">
          {sortedMissions.map((mission) => (
            <article
              key={mission.id}
              className={`mission-card ${
                !mission.unlocked ? "locked" : ""
              }`}
            >
              <div className="mission-card-top">
                <span className="mission-category">
                  {mission.category}
                </span>
                <span className="mission-xp">
                  +{mission.xpReward} XP
                </span>
              </div>

              <h2>{mission.title}</h2>
              <p>{mission.description}</p>

              <div className="mission-meta">
                <span>
                  Level {mission.level?.levelNumber ?? "—"}
                </span>
                <span>{mission.difficulty}</span>
              </div>

              {!mission.unlocked ? (
                <button disabled className="mission-button">
                  🔒 Unlock Level {mission.level?.levelNumber}
                </button>
              ) : mission.completed ? (
                <button
                  disabled
                  className="mission-button completed"
                >
                  ✓ Completed
                </button>
              ) : (
                <div className="mission-actions">
                  {mission.videoUrl && (
                    <a
                      href={mission.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="video-link"
                    >
                      ▶ Watch Video
                    </a>
                  )}

                  <button
                    className="mission-button"
                    disabled={busyId === mission.id}
                    onClick={() => handleComplete(mission.id)}
                  >
                    {busyId === mission.id
                      ? "Completing..."
                      : "Complete Mission"}
                  </button>
                </div>
              )}
            </article>
          ))}
        </section>

        {missions.length === 0 && (
          <p className="mission-status">
            No missions are available yet. We'll add your starter quests next.
          </p>
        )}
        <Achievements />
      </main>
    </>
  );
}

export default MissionBoard;
