
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./PlacementTracker.css";

function PlacementTracker() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState("");

  async function loadProgress() {
    try {
      setError("");
      const result = await apiRequest("/api/placement");
      setProgress(result.progress);
    } catch (err) {
      setError(err.message || "Could not load your placement tracker.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProgress();
  }, []);

  async function toggleItem(item) {
    setBusyKey(item.key);
    setError("");

    try {
      const result = await apiRequest(
        `/api/placement/${item.key}`,
        {
          method: "PATCH",
          body: JSON.stringify({ completed: !item.completed })
        }
      );

      setProgress(result.progress);
    } catch (err) {
      setError(err.message || "Could not update this milestone.");
    } finally {
      setBusyKey("");
    }
  }

  if (loading) {
    return <main className="placement-page"><p>Loading your placement roadmap...</p></main>;
  }

  if (!progress) {
    return (
      <main className="placement-page">
        <p className="placement-error">{error || "Placement tracker unavailable."}</p>
        <button className="placement-retry" onClick={loadProgress}>
          Try again
        </button>
      </main>
    );
  }

  const nextItem = progress.items.find((item) => !item.completed);

  return (
    <main className="placement-page">
      <section className="placement-hero">
        <div>
          <span className="placement-eyebrow">YOUR CAREER ROADMAP</span>
          <h1>Placement Readiness 🎯</h1>
          <p>Turn your preparation into measurable progress, one milestone at a time.</p>
        </div>
        <div className="placement-hero-symbol">🚀</div>
      </section>

      {error && <div className="placement-error">{error}</div>}

      <section className="readiness-overview">
        <div className="readiness-score-card">
          <div
            className="readiness-ring"
            style={{ "--progress": `${progress.score}%` }}
            role="img"
            aria-label={`${progress.score}% checklist completion`}
          >
            <div className="readiness-ring-inner">
              <strong>{progress.score}%</strong>
              <span>Progress</span>
            </div>
          </div>
          <div>
            <span className="readiness-label">YOUR CURRENT STATUS</span>
            <h2>{progress.status}</h2>
            <p>
              {progress.completedCount} of {progress.totalCount} milestones completed
            </p>
          </div>
        </div>

        <div className="readiness-stats">
          <article>
            <span>✅</span>
            <strong>{progress.completedCount}</strong>
            <small>Completed</small>
          </article>
          <article>
            <span>📌</span>
            <strong>{progress.totalCount - progress.completedCount}</strong>
            <small>Remaining</small>
          </article>
        </div>
      </section>

      {nextItem && (
        <section className="next-milestone">
          <div className="next-milestone-icon">💡</div>
          <div>
            <span>NEXT RECOMMENDED MILESTONE</span>
            <h3>{nextItem.title}</h3>
            <p>{nextItem.description}</p>
          </div>
          <button
            disabled={busyKey === nextItem.key}
            onClick={() => toggleItem(nextItem)}
          >
            {busyKey === nextItem.key ? "Saving..." : "Mark complete"}
          </button>
        </section>
      )}

      <section className="placement-categories">
        <h2>Progress by category</h2>
        <div className="category-progress-grid">
          {progress.categoryProgress.map((category) => (
            <article className="category-progress-card" key={category.category}>
              <div>
                <strong>{category.category}</strong>
                <span>{category.completed}/{category.total}</span>
              </div>
              <div className="category-progress-track">
                <div style={{ width: `${category.percentage}%` }} />
              </div>
              <small>{category.percentage}% complete</small>
            </article>
          ))}
        </div>
      </section>

      <section className="placement-checklist-section">
        <div className="placement-section-heading">
          <div>
            <h2>Your milestone checklist</h2>
            <p>Check off a milestone when you have genuinely achieved it.</p>
          </div>
        </div>

        {progress.categoryProgress.map((category) => (
          <div className="placement-category-group" key={category.category}>
            <h3>{category.category}</h3>

            {progress.items
              .filter((item) => item.category === category.category)
              .map((item) => (
                <label
                  key={item.key}
                  className={`placement-item ${item.completed ? "completed" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    disabled={busyKey === item.key}
                    onChange={() => toggleItem(item)}
                  />

                  <span className="placement-check-icon">
                    {item.completed ? "✓" : ""}
                  </span>

                  <span className="placement-item-content">
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                    {item.completed && item.completedAt && (
                      <small className="completed-date">
                        Completed {new Date(item.completedAt).toLocaleDateString()}
                      </small>
                    )}
                  </span>

                  <span className="placement-item-status">
                    {item.completed ? "Done" : "To do"}
                  </span>
                </label>
              ))}
          </div>
        ))}
      </section>

      {progress.score === 100 && (
        <section className="placement-complete">
          <span>🎉</span>
          <h2>All milestones completed!</h2>
          <p>
            Excellent work. Keep practicing and verify your readiness with
            real coding assessments and mock interviews.
          </p>
        </section>
      )}

      <p className="placement-disclaimer">
        This percentage measures checklist completion, not a guarantee of
        placement or interview success. Mark milestones honestly and keep
        validating your skills through practice.
      </p>
    </main>
  );
}

export default PlacementTracker;
