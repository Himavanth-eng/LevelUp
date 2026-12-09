import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api";
import "./InterviewArena.css";

const tracks = [
  "Technical (DSA & Core CS)",
  "Full-Stack Web (MERN & APIs)",
  "HR & Behavioral"
];

function InterviewArena() {
  const [track, setTrack] = useState(tracks[0]);
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState([]);
  const [lastFeedback, setLastFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rewardBanner, setRewardBanner] = useState("");

  // Voice Mic & Speaker state
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Initialize browser SpeechRecognition once
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let spokenChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          spokenChunk += event.results[i][0].transcript + " ";
        }
      }
      if (spokenChunk) {
        setAnswer((prev) => (prev ? `${prev.trim()} ${spokenChunk.trim()}` : spokenChunk.trim()));
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== "aborted") {
        setError(`Mic error: ${event.error}. You can still type your answer.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakQuestion(text) {
    if (!voiceEnabled || !window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function toggleMic() {
    if (!recognitionRef.current) {
      setError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    setError("");
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      window.speechSynthesis?.cancel();
      recognitionRef.current.start();
      setIsListening(true);
    }
  }

  async function startInterview() {
    setLoading(true);
    setError("");
    setHistory([]);
    setLastFeedback(null);
    setRewardBanner("");

    try {
      const data = await apiRequest("/api/ai/interview", {
        method: "POST",
        body: JSON.stringify({ track })
      });

      const firstQ = data.evaluation.nextQuestion;
      setCurrentQuestion(firstQ);
      setStarted(true);
      speakQuestion(firstQ);
    } catch (err) {
      setError(err.message || "Failed to start interview.");
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    if (!answer.trim() || loading) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/ai/interview", {
        method: "POST",
        body: JSON.stringify({
          track,
          history,
          currentQuestion,
          studentAnswer: answer.trim()
        })
      });

      const evalData = data.evaluation;
      const updatedHistory = [
        ...history,
        {
          question: currentQuestion,
          answer: answer.trim(),
          technicalScore: evalData.technicalScore,
          communicationScore: evalData.communicationScore,
          feedback: evalData.feedback,
          improvedAnswer: evalData.improvedAnswer
        }
      ];

      setHistory(updatedHistory);
      setLastFeedback(evalData);
      setAnswer("");

      if (updatedHistory.length >= 3) {
        setStarted(false);
        setCurrentQuestion("");
        if (data.xpAwarded > 0) {
          setRewardBanner(
            `🎉 Mock Interview Passed! +${data.xpAwarded} XP awarded${
              data.leveledUp ? ` · LEVEL UP to Level ${data.newLevel}!` : ""
            }`
          );
        } else {
          setRewardBanner("Round complete! Score 70%+ average next time to earn +150 XP.");
        }
      } else {
        setCurrentQuestion(evalData.nextQuestion);
        speakQuestion(evalData.nextQuestion);
      }
    } catch (err) {
      setError(err.message || "Failed to evaluate answer.");
    } finally {
      setLoading(false);
    }
  }

  const averageScore =
    history.length > 0
      ? Math.round(
          history.reduce(
            (sum, item) => sum + (item.technicalScore + item.communicationScore) / 2,
            0
          ) / history.length
        )
      : 0;

  return (
    <div className="arena-page">
      <div className="arena-hero">
        <div>
          <p className="arena-eyebrow">PLACEMENT SIMULATION</p>
          <h1>🎙️ AI Interview Arena</h1>
          <p>
            3-question adaptive mock interview using your microphone or keyboard, graded on technical & communication rubrics.
          </p>
        </div>

        <label className="voice-toggle">
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={(e) => {
              setVoiceEnabled(e.target.checked);
              if (!e.target.checked) window.speechSynthesis?.cancel();
            }}
          />
          🔊 Read Questions Aloud
        </label>
      </div>

      {rewardBanner && <div className="arena-reward">{rewardBanner}</div>}
      {error && <div className="arena-error">{error}</div>}

      {!started && (
        <div className="arena-setup-card">
          <h2>Start a 3-Question Mock Round</h2>
          <p>Choose your focus track. Passing with 70%+ overall score awards +150 XP.</p>
          <div className="arena-setup-row">
            <select value={track} onChange={(e) => setTrack(e.target.value)}>
              {tracks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button onClick={startInterview} disabled={loading}>
              {loading ? "Preparing Panel..." : "🚀 Start Interview"}
            </button>
          </div>
        </div>
      )}

      {started && (
        <div className="arena-active-card">
          <div className="arena-q-header">
            <span>
              Question {history.length + 1} of 3 · {track}
            </span>
            <button
              type="button"
              className="replay-btn"
              onClick={() => speakQuestion(currentQuestion)}
            >
              🔊 Replay Question
            </button>
          </div>

          <h2 className="arena-question">{currentQuestion}</h2>

          <form onSubmit={submitAnswer}>
            <textarea
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Click 'Start Speaking' to answer with your mic, or type your response here..."
              disabled={loading}
            />

            <div className="arena-controls">
              <button
                type="button"
                className={`mic-btn ${isListening ? "listening" : ""}`}
                onClick={toggleMic}
                disabled={loading}
              >
                {isListening ? "⏹️ Stop Mic (Listening...)" : "🎙️ Start Speaking"}
              </button>

              <button
                type="submit"
                className="submit-btn"
                disabled={loading || !answer.trim()}
              >
                {loading ? "Evaluating Answer..." : "Submit Answer →"}
              </button>
            </div>
          </form>
        </div>
      )}

      {lastFeedback && (
        <div className="arena-feedback-card">
          <div className="arena-scores">
            <span>💻 Technical: {lastFeedback.technicalScore}%</span>
            <span>🗣️ Communication: {lastFeedback.communicationScore}%</span>
            {history.length === 3 && <span>🏆 Round Average: {averageScore}%</span>}
          </div>
          <p>
            <strong>Interviewer Feedback:</strong> {lastFeedback.feedback}
          </p>
          <div className="arena-sample">
            <strong>✨ Strong Candidate Answer:</strong>
            <p>{lastFeedback.improvedAnswer}</p>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="arena-history">
          <h3>Round Transcript ({history.length}/3)</h3>
          {history.map((item, idx) => (
            <div key={idx} className="arena-turn">
              <strong>
                Q{idx + 1}: {item.question}
              </strong>
              <p>
                <em>Your Answer:</em> {item.answer}
              </p>
              <small>
                Tech: {item.technicalScore}% · Comm: {item.communicationScore}%
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default InterviewArena;