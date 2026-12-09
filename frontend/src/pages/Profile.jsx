
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./Profile.css";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [skillsText, setSkillsText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest("/api/students/profile");
        const student = data.student ?? data;
        setProfile(student);
        setSkillsText((student.skills ?? []).join(", "));
      } catch (err) {
        setError(err.message || "Unable to load profile");
      }
    }

    loadProfile();
  }, []);

  function updateField(field, value) {
    setProfile((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const data = await apiRequest("/api/students/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          bio: profile.bio,
          skills: skillsText
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          githubUrl: profile.githubUrl,
          portfolioUrl: profile.portfolioUrl,
          linkedinUrl: profile.linkedinUrl
        })
      });

      setProfile(data.student);
      setSkillsText((data.student.skills ?? []).join(", "));
      setMessage("Profile saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to save profile");
    } finally {
      setSaving(false);
    }
  }

  if (error && !profile) {
    return <p className="profile-message">{error}</p>;
  }

  if (!profile) {
    return <p className="profile-message">Loading profile...</p>;
  }

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <div className="profile-avatar">
          {profile.name?.charAt(0)?.toUpperCase() || "S"}
        </div>
        <div>
          <p className="profile-eyebrow">LEVELUP SKILL PASSPORT</p>
          <h1>{profile.name}</h1>
          <p>
            {profile.department} · Semester {profile.semester}
          </p>
          <p>{profile.college?.name || "College student"}</p>
        </div>
      </header>

      <section className="profile-stats">
        <div><strong>{profile.level ?? 1}</strong><span>Level</span></div>
        <div><strong>{profile.xp ?? 0}</strong><span>Total XP</span></div>
        <div><strong>{profile.streak ?? 0}</strong><span>Day streak</span></div>
      </section>

      <form className="profile-form" onSubmit={handleSubmit}>
        <h2>Your professional profile</h2>

        <label>
          Full name
          <input
            required
            maxLength={80}
            value={profile.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </label>

        <label>
          About you
          <textarea
            maxLength={300}
            rows={3}
            value={profile.bio || ""}
            onChange={(e) => updateField("bio", e.target.value)}
            placeholder="Describe your interests and career goals..."
          />
        </label>

        <label>
          Skills (comma-separated)
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Java, DSA, Node.js, MongoDB"
          />
        </label>

        <label>
          GitHub URL
          <input
            type="url"
            value={profile.githubUrl || ""}
            onChange={(e) => updateField("githubUrl", e.target.value)}
            placeholder="https://github.com/username"
          />
        </label>

        <label>
          Portfolio URL
          <input
            type="url"
            value={profile.portfolioUrl || ""}
            onChange={(e) => updateField("portfolioUrl", e.target.value)}
            placeholder="https://your-portfolio.com"
          />
        </label>

        <label>
          LinkedIn URL
          <input
            type="url"
            value={profile.linkedinUrl || ""}
            onChange={(e) => updateField("linkedinUrl", e.target.value)}
            placeholder="https://linkedin.com/in/username"
          />
        </label>

        {message && <p className="profile-success">{message}</p>}
        {error && <p className="profile-error">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </button>
      </form>

      <section className="profile-skills">
        <h2>My skills</h2>
        <div className="profile-skill-list">
          {profile.skills?.length ? (
            profile.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))
          ) : (
            <p>Add your skills above to build your skill passport.</p>
          )}
        </div>

        <h2>Professional links</h2>
        <div className="profile-links">
          {[
            ["GitHub", profile.githubUrl],
            ["Portfolio", profile.portfolioUrl],
            ["LinkedIn", profile.linkedinUrl]
          ]
            .filter(([, url]) => url)
            .map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer">
                {label} ↗
              </a>
            ))}
        </div>
      </section>
    </main>
  );
}

export default Profile;
