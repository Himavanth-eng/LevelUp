
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./Showcase.css";

const emptyForm = {
  title: "",
  description: "",
  techStack: "",
  githubUrl: "",
  demoUrl: "",
  category: "Web Development"
};

function ProjectShowcase() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reviewForms, setReviewForms] = useState({});

  async function loadProjects() {
    try {
      const result = await apiRequest("/api/showcase");
      setProjects(result.projects || []);
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(project) {
    setForm({
      title: project.title,
      description: project.description,
      techStack: (project.techStack || []).join(", "),
      githubUrl: project.githubUrl || "",
      demoUrl: project.demoUrl || "",
      category: project.category || "Web Development"
    });
    setEditingId(project._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const payload = {
      ...form,
      techStack: form.techStack
        .split(",")
        .map((tech) => tech.trim())
        .filter(Boolean)
    };

    try {
      const url = editingId
        ? `/api/showcase/${editingId}`
        : "/api/showcase";

      await apiRequest(url, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });

      resetForm();
      await loadProjects();
    } catch (err) {
      setError(err.message || "Failed to save project.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(projectId) {
    if (!window.confirm("Delete this project permanently?")) return;

    try {
      await apiRequest(`/api/showcase/${projectId}`, {
        method: "DELETE"
      });
      await loadProjects();
    } catch (err) {
      setError(err.message || "Failed to delete project.");
    }
  }

  function updateReviewForm(projectId, field, value) {
    setReviewForms((prev) => ({
      ...prev,
      [projectId]: {
        rating: prev[projectId]?.rating || "5",
        feedback: prev[projectId]?.feedback || "",
        ...prev[projectId],
        [field]: value
      }
    }));
  }

  async function submitReview(projectId) {
    const review = reviewForms[projectId] || {
      rating: "5",
      feedback: ""
    };

    try {
      await apiRequest(`/api/showcase/${projectId}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(review.rating),
          feedback: review.feedback
        })
      });

      setReviewForms((prev) => ({
        ...prev,
        [projectId]: { rating: "5", feedback: "" }
      }));
      await loadProjects();
    } catch (err) {
      setError(err.message || "Failed to submit review.");
    }
  }

  if (loading) {
    return <main className="showcase-page">Loading projects...</main>;
  }

  return (
    <main className="showcase-page">
      <section className="showcase-hero">
        <div>
          <span className="showcase-eyebrow">STUDENT INNOVATION HUB</span>
          <h1>Project Showcase 💡</h1>
          <p>Build cool things. Share your work. Inspire your campus.</p>
        </div>
        <div className="showcase-hero-icon">🚀</div>
      </section>

      {error && <div className="showcase-error">{error}</div>}

      <div className="showcase-toolbar">
        <div>
          <h2>Campus Projects</h2>
          <p>{projects.length} projects shared by your college</p>
        </div>
        <button
          className="showcase-add-btn"
          onClick={() => {
            if (showForm) resetForm();
            else {
              setEditingId(null);
              setForm(emptyForm);
              setShowForm(true);
            }
          }}
        >
          {showForm ? "✕ Close" : "+ Add Project"}
        </button>
      </div>

      {showForm && (
        <form className="showcase-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit project" : "Submit a project"}</h2>

          <label>Project title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            placeholder="e.g. AI Study Assistant"
            required
          />

          <label>Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={1500}
            rows={4}
            placeholder="What does your project do? What problem does it solve?"
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Web Development</option>
            <option>AI/ML</option>
            <option>App Development</option>
            <option>IoT</option>
            <option>Other</option>
          </select>

          <label>Tech stack (comma separated)</label>
          <input
            name="techStack"
            value={form.techStack}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB"
          />

          <label>GitHub URL</label>
          <input
            name="githubUrl"
            type="url"
            value={form.githubUrl}
            onChange={handleChange}
            placeholder="https://github.com/username/project"
          />

          <label>Live demo URL</label>
          <input
            name="demoUrl"
            type="url"
            value={form.demoUrl}
            onChange={handleChange}
            placeholder="https://your-project.onrender.com"
          />

          <div className="showcase-form-actions">
            <button type="button" className="cancel-btn" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" disabled={busy}>
              {busy ? "Saving..." : editingId ? "Update Project" : "Publish Project"}
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="showcase-empty">
          <div>🛠️</div>
          <h3>No projects yet</h3>
          <p>Be the first to share your project with your college!</p>
        </div>
      ) : (
        <section className="showcase-grid">
          {projects.map((project) => {
            const reviews = project.reviews || [];
            const average = reviews.length
              ? (
                  reviews.reduce((sum, review) => sum + review.rating, 0) /
                  reviews.length
                ).toFixed(1)
              : null;

            const isOwner = project.isOwner;

            return (
              <article className="project-card" key={project._id}>
                <div className="project-card-top">
                  <span className="project-category">{project.category}</span>
                  {isOwner && (
                    <div className="project-owner-actions">
                      <button onClick={() => startEdit(project)}>Edit</button>
                      <button onClick={() => handleDelete(project._id)}>Delete</button>
                    </div>
                  )}
                </div>

                <h3>{project.title}</h3>
                <p className="project-description">{project.description}</p>

                <div className="project-owner">
                  <div className="project-avatar">
                    {project.owner?.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                  <div>
                    <strong>{project.owner?.name || "Student"}</strong>
                    <small>
                      {project.owner?.department || "College Student"}
                    </small>
                  </div>
                </div>

                <div className="project-tech-stack">
                  {(project.techStack || []).map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <div className="project-links">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      ↗ GitHub
                    </a>
                  )}
                  {project.demoUrl && (
                    <a href={project.demoUrl} target="_blank" rel="noreferrer">
                      ↗ Live Demo
                    </a>
                  )}
                </div>

                <div className="project-reviews">
                  <div className="review-summary">
                    <strong>⭐ {average || "New"}</strong>
                    <span>{reviews.length} reviews</span>
                  </div>

                  {reviews.length > 0 && (
                    <div className="review-list">
                      {reviews.slice(0, 2).map((review) => (
                        <div className="review-entry" key={review._id}>
                          <strong>{review.reviewer?.name || "Student"}</strong>
                          <span>{"⭐".repeat(review.rating)}</span>
                          {review.feedback && <p>{review.feedback}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {!isOwner && (
                    <div className="review-form">
                      <select
                        value={reviewForms[project._id]?.rating || "5"}
                        onChange={(e) =>
                          updateReviewForm(project._id, "rating", e.target.value)
                        }
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                        <option value="4">⭐⭐⭐⭐ (4)</option>
                        <option value="3">⭐⭐⭐ (3)</option>
                        <option value="2">⭐⭐ (2)</option>
                        <option value="1">⭐ (1)</option>
                      </select>

                      <textarea
                        value={reviewForms[project._id]?.feedback || ""}
                        onChange={(e) =>
                          updateReviewForm(project._id, "feedback", e.target.value)
                        }
                        placeholder="Write constructive feedback..."
                        maxLength={500}
                        rows={2}
                      />

                      <button onClick={() => submitReview(project._id)}>
                        Submit Review
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default ProjectShowcase;
