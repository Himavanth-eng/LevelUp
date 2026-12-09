
import { useState } from "react";
import { apiRequest } from "../api";
import "./AuthPage.css";

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("register");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    collegeName: "",
    collegeCode: "",
    location: "",
    department: "CSE",
    semester: "4"
  });

  function updateField(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        const result = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            ...form,
            semester: Number(form.semester)
          })
        });

        setMessage(result.message || "Registration successful!");
        setMode("login");
        setForm((previous) => ({
          ...previous,
          password: ""
        }));
      } else {
        const result = await apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: form.email,
            password: form.password
          })
        });

        if (!result.token) {
          throw new Error("Login succeeded but no token was returned.");
        }

        localStorage.setItem("levelup_token", result.token);
        onLogin();
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-icon">L</span>
          <span>LevelUp</span>
        </div>

        <div className="hero-content">
          <span className="eyebrow">YOUR CAMPUS. YOUR JOURNEY.</span>
          <h1>
            Turn your
            <br />
            <span>potential into progress.</span>
          </h1>
          <p>
            Complete missions, earn XP, unlock new levels,
            learn with your peers and prepare for your dream placement.
          </p>

          <div className="feature-list">
            <div>✦ Level up your skills</div>
            <div>✦ Learn with your campus community</div>
            <div>✦ Build your placement journey</div>
          </div>
        </div>

        <p className="hero-footer">Learn. Build. Grow. Repeat.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">LEVELUP</div>

          <div className="auth-heading">
            <span className="eyebrow">
              {mode === "register" ? "START YOUR JOURNEY" : "WELCOME BACK"}
            </span>

            <h2>
              {mode === "register"
                ? "Create your account"
                : "Welcome back!"}
            </h2>

            <p>
              {mode === "register"
                ? "Join your campus community and start progressing."
                : "Log in to continue your learning journey."}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
                setMessage("");
              }}
            >
              Register
            </button>

            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
                setMessage("");
              }}
            >
              Log in
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <label>
                  Full name
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </label>
              </>
            )}

            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                placeholder={
                  mode === "register"
                    ? "At least 8 characters"
                    : "Enter your password"
                }
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                minLength={mode === "register" ? 8 : undefined}
                required
              />
            </label>

            {mode === "register" && (
              <>
                <label>
                  College name
                  <input
                    name="collegeName"
                    value={form.collegeName}
                    onChange={updateField}
                    placeholder="Your college name"
                    required
                  />
                </label>

                <div className="auth-two-columns">
                  <label>
                    College code
                    <input
                      name="collegeCode"
                      value={form.collegeCode}
                      onChange={updateField}
                      placeholder="e.g. HIT"
                      required
                    />
                  </label>

                  <label>
                    Department
                    <select
                      name="department"
                      value={form.department}
                      onChange={updateField}
                    >
                      <option value="CSE">CSE</option>
                      <option value="ISE">ISE</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="ME">Mechanical</option>
                      <option value="CIVIL">Civil</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>
                </div>

                <div className="auth-two-columns">
                  <label>
                    Semester
                    <select
                      name="semester"
                      value={form.semester}
                      onChange={updateField}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                        <option key={number} value={number}>
                          Semester {number}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    City / location
                    <input
                      name="location"
                      value={form.location}
                      onChange={updateField}
                      placeholder="e.g. Tumkur"
                    />
                  </label>
                </div>
              </>
            )}

            {error && (
              <div className="auth-alert error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="auth-alert success" role="status">
                {message}
              </div>
            )}

            <button className="auth-submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "register"
                  ? "Create account →"
                  : "Log in →"}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "register"
              ? "Already have an account?"
              : "New to LevelUp?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "register" ? "login" : "register");
                setError("");
                setMessage("");
              }}
            >
              {mode === "register" ? "Log in" : "Register"}
            </button>
          </p>

          <p className="auth-terms">
            Your journey starts with one step. Keep learning.
          </p>
        </div>
      </section>
    </main>
  );
}
