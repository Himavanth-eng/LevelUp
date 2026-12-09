
import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./SkillSwap.css";

function SkillSwap() {
  const [tab, setTab] = useState("offers");
  const [offers, setOffers] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    skill: "",
    category: "Programming",
    description: "",
    mode: "Both"
  });

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [offersData, incomingData, requestsData] = await Promise.all([
        apiRequest("/api/skillswap/offers"),
        apiRequest("/api/skillswap/requests/incoming"),
        apiRequest("/api/skillswap/requests/my")
      ]);

      setOffers(offersData.offers || []);
      setIncoming(incomingData.requests || []);
      setMyRequests(requestsData.requests || []);
    } catch (err) {
      setError(err.message || "Failed to load SkillSwap data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createOffer(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/api/skillswap/offers", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setForm({
        skill: "",
        category: "Programming",
        description: "",
        mode: "Both"
      });

      setFormOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Could not create offer");
    } finally {
      setSubmitting(false);
    }
  }

 async function requestMentorship(offerId) {
  const message = window.prompt(
    "Tell the mentor briefly what you want to learn:"
  );

  if (message === null) return;

  try {
    await apiRequest(`/api/skillswap/requests/${offerId}`, {
      method: "POST",
      body: JSON.stringify({ message })
    });

    alert("Mentorship request sent!");
    await loadData();
  } catch (err) {
    alert(err.message || "Failed to send request");
  }
}

  async function removeOffer(offerId) {
    if (!window.confirm("Remove this skill offer?")) return;

    try {
      await apiRequest(`/api/skillswap/offers/${offerId}`, {
        method: "DELETE"
      });

      await loadData();
    } catch (err) {
      alert(err.message || "Could not remove offer");
    }
  }

  async function updateRequest(requestId, status) {
    try {
      const result = await apiRequest(
        `/api/skillswap/requests/${requestId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status })
        }
      );

      if (status === "completed" && result.creditsAwarded > 0) {
        alert(`Session completed! You earned ${result.creditsAwarded} Skill Credits!`);
      }

      await loadData();
    } catch (err) {
      alert(err.message || "Could not update request");
    }
  }

  function statusBadge(status) {
    return <span className={`swap-status ${status}`}>{status}</span>;
  }

  if (loading) {
    return <div className="swap-loading">Loading SkillSwap...</div>;
  }

  return (
    <div className="skillswap-page">
      <div className="swap-hero">
        <div>
          <p className="swap-eyebrow">LEVELUP COMMUNITY</p>
          <h1>SkillSwap 🤝</h1>
          <p>
            Learn from your peers. Share what you know.
            Grow together, one skill at a time.
          </p>
        </div>

        <button
          className="swap-create-button"
          onClick={() => setFormOpen(!formOpen)}
        >
          {formOpen ? "Close Form" : "+ Offer a Skill"}
        </button>
      </div>

      <div className="swap-credit-banner">
        <div>
          <strong>🎁 Skill Credits</strong>
          <p>Complete mentoring sessions to earn 10 credits.</p>
        </div>
        <span>+10 per completed session</span>
      </div>

      {error && <div className="swap-error">{error}</div>}

      {formOpen && (
        <form className="swap-form" onSubmit={createOffer}>
          <h2>Create a Skill Offer</h2>

          <label>Skill you can teach</label>
          <input
            value={form.skill}
            onChange={(e) => setForm({ ...form, skill: e.target.value })}
            placeholder="e.g. Java, React, SQL, Git"
            maxLength={60}
            required
          />

          <label>Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {["Programming", "Web Development", "AI/ML", "DSA", "Career", "Other"].map(
              (category) => (
                <option key={category}>{category}</option>
              )
            )}
          </select>

          <label>Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What can you teach? What will students learn?"
            maxLength={500}
            required
          />

          <label>Session mode</label>
          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
          >
            <option>Online</option>
            <option>Offline</option>
            <option>Both</option>
          </select>

          <button disabled={submitting}>
            {submitting ? "Creating..." : "Publish Offer"}
          </button>
        </form>
      )}

      <div className="swap-tabs">
        <button
          className={tab === "offers" ? "active" : ""}
          onClick={() => setTab("offers")}
        >
          Find Mentors ({offers.length})
        </button>

        <button
          className={tab === "incoming" ? "active" : ""}
          onClick={() => setTab("incoming")}
        >
          Incoming ({incoming.filter((r) => r.status === "pending").length})
        </button>

        <button
          className={tab === "mine" ? "active" : ""}
          onClick={() => setTab("mine")}
        >
          My Requests ({myRequests.length})
        </button>
      </div>

      {tab === "offers" && (
        <div className="swap-grid">
          {offers.length === 0 ? (
            <div className="swap-empty">
              <h3>No skill offers yet</h3>
              <p>Be the first student to share a skill!</p>
            </div>
          ) : (
            offers.map((offer) => (
              <div className="swap-card" key={offer._id}>
                <div className="swap-card-top">
                  <span className="swap-category">{offer.category}</span>
                  <span className="swap-mode">{offer.mode}</span>
                </div>

                <h3>{offer.skill}</h3>
                <p className="swap-description">{offer.description}</p>

                <div className="swap-mentor">
                  <div className="swap-avatar">
                    {offer.student?.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                  <div>
                    <strong>{offer.student?.name || "Student"}</strong>
                    <small>
                      {offer.student?.department || "Student"} · Level{" "}
                      {offer.student?.level || 1}
                    </small>
                  </div>
                </div>

                {offer.isOwner ? (
  <button
    className="swap-delete"
    onClick={() => removeOffer(offer._id)}
  >
    Remove Offer
  </button>
) : (
  <button
    className="swap-request"
    onClick={() => requestMentorship(offer._id)}
  >
    Request Mentorship
  </button>
)}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "incoming" && (
        <div className="swap-request-list">
          {incoming.length === 0 ? (
            <div className="swap-empty">
              <h3>No incoming requests</h3>
              <p>When students request your mentorship, they'll appear here.</p>
            </div>
          ) : (
            incoming.map((request) => (
              <div className="swap-request-card" key={request._id}>
                <div className="swap-request-info">
                  <h3>{request.offer?.skill || "Skill session"}</h3>
                  <p>
                    Request from <strong>{request.learner?.name}</strong>
                  </p>
                  {request.message && <blockquote>{request.message}</blockquote>}
                  {statusBadge(request.status)}
                </div>

                <div className="swap-actions">
                  {request.status === "pending" && (
                    <>
                      <button
                        onClick={() => updateRequest(request._id, "accepted")}
                      >
                        Accept
                      </button>
                      <button
                        className="reject"
                        onClick={() => updateRequest(request._id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {request.status === "accepted" && (
                    <button
                      onClick={() => updateRequest(request._id, "completed")}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "mine" && (
        <div className="swap-request-list">
          {myRequests.length === 0 ? (
            <div className="swap-empty">
              <h3>You haven't requested mentorship yet</h3>
              <p>Explore skill offers and connect with a mentor.</p>
            </div>
          ) : (
            myRequests.map((request) => (
              <div className="swap-request-card" key={request._id}>
                <div className="swap-request-info">
                  <h3>{request.offer?.skill || "Skill session"}</h3>
                  <p>
                    Mentor: <strong>{request.mentor?.name}</strong>
                  </p>
                  {statusBadge(request.status)}
                  {request.status === "completed" && (
                    <p className="swap-earned">
                      🎉 Session completed · {request.creditsAwarded} credits awarded
                    </p>
                  )}
                </div>

                {["pending", "accepted"].includes(request.status) && (
                  <div className="swap-actions">
                    <button
                      className="reject"
                      onClick={() => updateRequest(request._id, "cancelled")}
                    >
                      Cancel Request
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default SkillSwap;
