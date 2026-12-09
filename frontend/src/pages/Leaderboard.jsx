
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./Leaderboard.css";

const tabs = [
  { value: "weekly", label: "Weekly XP", icon: "🔥" },
  { value: "alltime", label: "All-time XP", icon: "🏆" },
  { value: "fastest", label: "Fastest Progress", icon: "🚀" }
];

function Leaderboard() {
  const [type, setType] = useState("weekly");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadLeaderboard() {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest(
          `/api/leaderboard?type=${type}`
        );

        if (!cancelled) {
          setData(result.leaderboard || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load leaderboard.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLeaderboard();

    return () => {
      cancelled = true;
    };
  }, [type]);

  const title =
    type === "weekly"
      ? "Weekly Champions"
      : type === "alltime"
        ? "Hall of Fame"
        : "Rising Stars";

  const description =
    type === "weekly"
      ? "Earn XP through missions and climb this week's rankings."
      : type === "alltime"
        ? "Celebrate the students with the most XP earned overall."
        : "See who has completed the most missions in the last seven days.";

  const topThree = data.slice(0, 3);

  return (
    <main className="leaderboard-page">
      <section className="leaderboard-hero">
        <div>
          <span className="leaderboard-eyebrow">LEVELUP COMMUNITY</span>
          <h1>Student Leaderboard 🏆</h1>
          <p>Learn consistently. Complete missions. Rise together.</p>
        </div>
        <div className="leaderboard-hero-icon">🏆</div>
      </section>

      <section className="leaderboard-content">
        <div className="leaderboard-heading">
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <span className="student-count">
            {data.length} students
          </span>
        </div>

        <div className="leaderboard-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              className={type === tab.value ? "selected" : ""}
              onClick={() => setType(tab.value)}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="leaderboard-message">Loading rankings...</div>
        ) : error ? (
          <div className="leaderboard-message error">{error}</div>
        ) : data.length === 0 ? (
          <div className="leaderboard-message">
            No students found for this college yet.
          </div>
        ) : (
          <>
            {topThree.length > 0 && (
              <div className="podium-grid">
                {topThree.map((student) => (
                  <article
                    key={student.studentId}
                    className={`podium-card rank-${student.rank} ${
                      student.isCurrentUser ? "my-ranking" : ""
                    }`}
                  >
                    <div className="podium-medal">
                      {student.rank === 1
                        ? "🥇"
                        : student.rank === 2
                          ? "🥈"
                          : "🥉"}
                    </div>
                    <div className="podium-avatar">
                      {student.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>
                    <h3>{student.name}</h3>
                    <p>
                      {student.department || "Student"}
                      {student.semester
                        ? ` · Semester ${student.semester}`
                        : ""}
                    </p>
                    <strong>
                      {student.score.toLocaleString("en-IN")}{" "}
                      {type === "fastest"
                        ? "missions"
                        : "XP"}
                    </strong>
                    <span className="podium-level">
                      Level {student.level || 1}
                    </span>
                  </article>
                ))}
              </div>
            )}

            <div className="ranking-table">
              <div className="ranking-row ranking-header">
                <span>Rank</span>
                <span>Student</span>
                <span>Level</span>
                <span>
                  {type === "fastest" ? "Missions" : "XP"}
                </span>
              </div>

              {data.map((student) => (
                <div
                  key={student.studentId}
                  className={`ranking-row ${
                    student.isCurrentUser ? "my-ranking" : ""
                  }`}
                >
                  <span className="rank-number">
                    {student.rank <= 3
                      ? ["🥇", "🥈", "🥉"][student.rank - 1]
                      : `#${student.rank}`}
                  </span>

                  <div className="ranking-student">
                    <div className="ranking-avatar">
                      {student.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>
                    <div>
                      <strong>
                        {student.name}
                        {student.isCurrentUser && (
                          <span className="you-label">YOU</span>
                        )}
                      </strong>
                      <small>
                        {student.department || "Student"}
                      </small>
                    </div>
                  </div>

                  <span className="ranking-level">
                    Lv. {student.level || 1}
                  </span>

                  <strong className="ranking-score">
                    {student.score.toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          </>
        )}

        <p className="leaderboard-note">
          Rankings include students registered with your college.
          Weekly XP is based on missions completed this calendar week;
          fastest progress counts missions completed in the last seven days.
        </p>
      </section>
    </main>
  );
}

export default Leaderboard;
