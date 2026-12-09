
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./Achievements.css";

export default function Achievements() {
  const [badges, setBadges] = useState([]);
  const [summary, setSummary] = useState({ total: 0, unlocked: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBadges() {
      try {
        const data = await apiRequest("/api/badges");

        if (!cancelled) {
          setBadges(data.badges || []);
          setSummary(data.summary || { total: 0, unlocked: 0 });
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBadges();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="achievement-status">Loading achievements...</p>;

  if (error) {
    return <p className="achievement-status achievement-error">{error}</p>;
  }

  return (
    <section className="achievements-page">
      <header className="achievements-header">
        <div>
          <span className="achievement-eyebrow">YOUR ACCOMPLISHMENTS</span>
          <h1>Achievement Hall 🏆</h1>
          <p>Every milestone tells a story of your progress.</p>
        </div>

        <div className="achievement-score">
          <strong>{summary.unlocked}/{summary.total}</strong>
          <span>Badges unlocked</span>
        </div>
      </header>

      <div className="achievement-grid">
        {badges.map((badge) => {
          const percent = Math.min(
            100,
            Math.round((badge.progress / badge.threshold) * 100)
          );

          return (
            <article
              key={badge.id}
              className={`achievement-card ${
                badge.unlocked ? "unlocked" : "locked"
              }`}
            >
              <div className="achievement-icon">
                {badge.unlocked ? badge.icon : "🔒"}
              </div>

              <span className="achievement-category">
                {badge.category}
              </span>

              <h2>{badge.name}</h2>
              <p>{badge.description}</p>

              <div className="achievement-progress-track">
                <div
                  className="achievement-progress-fill"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="achievement-progress-label">
                {badge.unlocked
                  ? "✓ Achievement unlocked"
                  : `${badge.progress} / ${badge.threshold}`}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
