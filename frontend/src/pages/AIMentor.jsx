import { useState } from "react";
import { apiRequest } from "../api";
import "./AIMentor.css";

const quickPrompts = [
  "I'm stuck on Binary Search — explain it simply with an example.",
  "Based on my current level and skills, what should I learn next?",
  "Suggest a beginner-friendly project I can build this week."
];

function AIMentor() {
  // Chat Mentor state
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hey! I'm CodeMaster, your LevelUp AI Mentor. I can see your current level, skills, and pending placement milestones—ask me anything you're stuck on!"
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Personalized AI Quest state
  const [quest, setQuest] = useState(null);
  const [loadingQuest, setLoadingQuest] = useState(false);

  // College Knowledge Base (RAG) state
  const [ragQuestion, setRagQuestion] = useState("");
  const [ragResult, setRagResult] = useState(null);
  const [askingRag, setAskingRag] = useState(false);

  async function generateQuest() {
    setLoadingQuest(true);
    setError("");
    try {
      const data = await apiRequest("/api/ai/recommend-quest");
      setQuest(data.recommendation);
    } catch (err) {
      setError(err.message || "Failed to generate personalized quest.");
    } finally {
      setLoadingQuest(false);
    }
  }

  async function handleRagAsk(e) {
    e.preventDefault();
    if (!ragQuestion.trim()) return;
    setAskingRag(true);
    setError("");

    try {
      const data = await apiRequest("/api/ai/rag/ask", {
        method: "POST",
        body: JSON.stringify({ question: ragQuestion.trim() })
      });
      setRagResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setAskingRag(false);
    }
  }

  async function handleAsk(customQuestion) {
    const textToSend = (customQuestion ?? question).trim();
    if (!textToSend || loading) return;

    setError("");
    setMessages((prev) => [...prev, { role: "user", text: textToSend }]);
    if (!customQuestion) setQuestion("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/ai/mentor", {
        method: "POST",
        body: JSON.stringify({ question: textToSend })
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply,
          meta: `Context synced · Level ${data.contextUsed?.level} · ${data.contextUsed?.skillsCount} skills`
        }
      ]);
    } catch (err) {
      setError(err.message || "Failed to get response from CodeMaster.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ai-page">
      <div className="ai-hero">
        <div>
          <p className="ai-eyebrow">LEVELUP INTELLIGENCE</p>
          <h1>🤖 CodeMaster — AI Mentor</h1>
          <p>
            Context-aware guidance synced with your Level, Skills, and Placement Tracker.
          </p>
        </div>
      </div>

      {/* 1. Structured JSON Quest Recommender */}
      <div className="ai-quest-box">
        <div className="ai-quest-header">
          <div>
            <strong>🎯 Personalized AI Quest</strong>
            <p>Analyzes your level, skills & placement gaps to pick your next mission.</p>
          </div>
          <button type="button" onClick={generateQuest} disabled={loadingQuest}>
            {loadingQuest ? "Analyzing Profile..." : "✨ Generate Next Quest"}
          </button>
        </div>

        {quest && (
          <div className="ai-quest-result">
            <div className="ai-quest-badges">
              <span>{quest.focusTopic}</span>
              <span>{quest.difficulty}</span>
              <span>~{quest.estimatedDays} days</span>
            </div>
            <h3>{quest.nextMission}</h3>
            <p>{quest.reason}</p>
            <ul>
              {quest.actionSteps?.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 2. College Knowledge Assistant (RAG) */}
      <div className="ai-quest-box">
        <div className="ai-quest-header">
          <div>
            <strong>📚 College Knowledge Assistant (RAG)</strong>
            <p>Ask anything about your college placement policies, rules, or syllabus.</p>
          </div>
        </div>

        <form onSubmit={handleRagAsk} className="ai-input-bar" style={{ marginTop: "14px" }}>
          <input
            value={ragQuestion}
            onChange={(e) => setRagQuestion(e.target.value)}
            placeholder="Ask a question from college documents..."
            disabled={askingRag}
          />
          <button type="submit" disabled={askingRag || !ragQuestion.trim()}>
            {askingRag ? "Searching..." : "Ask College AI"}
          </button>
        </form>

        {ragResult && (
          <div className="ai-quest-result">
            <p style={{ whiteSpace: "pre-wrap" }}>{ragResult.answer}</p>
            {ragResult.sources?.length > 0 && (
              <div className="ai-quest-badges" style={{ marginTop: "8px" }}>
                {ragResult.sources.map((s, idx) => (
                  <span key={idx}>
                    📄 {s.title} (Match: {Math.round(s.score * 100)}%)
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Context-Aware AI Mentor Chat */}
      <div className="ai-quick-prompts">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => handleAsk(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="ai-chat-box">
        {messages.map((msg, idx) => (
          <div key={idx} className={`ai-msg ${msg.role}`}>
            <div className="ai-msg-header">
              <strong>{msg.role === "ai" ? "🤖 CodeMaster" : "You"}</strong>
              {msg.meta && <span>{msg.meta}</span>}
            </div>
            <pre className="ai-msg-body">{msg.text}</pre>
          </div>
        ))}
        {loading && <div className="ai-thinking">CodeMaster is thinking...</div>}
      </div>

      {error && <div className="ai-error">{error}</div>}

      <form
        className="ai-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about DSA, projects, or what to learn next..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Sending..." : "Ask Mentor"}
        </button>
      </form>
    </div>
  );
}

export default AIMentor;