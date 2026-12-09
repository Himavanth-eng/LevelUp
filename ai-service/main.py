import os
import time
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from rag_engine import sync_folder_documents, retrieve_top_chunks
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from rag_engine import sync_folder_documents, retrieve_top_chunks, extract_pdf_text

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing in .env")

client = genai.Client(api_key=api_key)

FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-3.8-pro",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    sync_folder_documents(client)
    yield


app = FastAPI(title="LevelUp AI Service", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MentorRequest(BaseModel):
    student_name: str
    level: int
    department: str = "Engineering"
    skills: list[str] = []
    question: str


class QuestRecommendRequest(BaseModel):
    student_name: str
    level: int
    xp: int
    department: str = "Engineering"
    skills: list[str] = []
    pending_topics: list[str] = []


class QuestRecommendation(BaseModel):
    nextMission: str
    focusTopic: str
    difficulty: str
    estimatedDays: int
    reason: str
    actionSteps: list[str]


class RagAskRequest(BaseModel):
    question: str


@app.get("/")
def health_check():
    return {"status": "LevelUp AI Service is running", "models": FALLBACK_MODELS}


@app.post("/mentor/ask")
def ask_mentor(payload: MentorRequest):
    system_prompt = (
        "You are CodeMaster, an encouraging senior engineering mentor inside the LevelUp college platform. "
        "Give clear, step-by-step explanations with small code examples and end with one quick practice hint. "
        "Never award XP or claim to change levels."
    )

    user_prompt = (
        f"Student Profile:\n"
        f"- Name: {payload.student_name}\n"
        f"- Level: {payload.level}\n"
        f"- Department: {payload.department}\n"
        f"- Known Skills: {', '.join(payload.skills) if payload.skills else 'Beginner'}\n\n"
        f"Student Question:\n{payload.question}"
    )

    last_error = None

    for model_id in FALLBACK_MODELS:
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=0.4,
                ),
            )
            return {"reply": response.text, "model_used": model_id}
        except Exception as e:
            last_error = str(e)
            if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                time.sleep(0.5)
                continue
            raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(status_code=503, detail=f"All AI models are temporarily busy: {last_error}")


@app.post("/recommend/quest", response_model=QuestRecommendation)
def recommend_quest(payload: QuestRecommendRequest):
    system_prompt = (
        "You are the LevelUp AI Quest Engine. Analyze the student's current level, skills, and pending placement gaps, "
        "then recommend ONE concrete, actionable learning quest they should complete next. "
        "Keep difficulty realistic for their level. Do not invent XP numbers."
    )

    user_prompt = (
        f"Student: {payload.student_name} (Level {payload.level}, {payload.xp} XP, {payload.department})\n"
        f"Current Skills: {', '.join(payload.skills) if payload.skills else 'None listed yet'}\n"
        f"Incomplete Placement Areas: {', '.join(payload.pending_topics) if payload.pending_topics else 'All core areas covered'}"
    )

    last_error = None

    for model_id in FALLBACK_MODELS:
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=QuestRecommendation,
                    temperature=0.3,
                ),
            )
            return QuestRecommendation.model_validate_json(response.text)
        except Exception as e:
            last_error = str(e)
            if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                time.sleep(0.5)
                continue
            raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(status_code=503, detail=f"All AI models are temporarily busy: {last_error}")


@app.post("/rag/ask")
def ask_college_rag(payload: RagAskRequest):
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    try:
        matches = retrieve_top_chunks(client, payload.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Vector retrieval failed: {e}")

    if not matches:
        return {
            "answer": "I couldn't find matching information in the college documents placed inside college_docs/.",
            "sources": [],
        }

    context_block = "\n\n---\n\n".join(
        [f"[{m['title']}]\n{m['text']}" for m in matches]
    )

    system_prompt = (
        "You are the LevelUp College Knowledge Assistant. Answer the student's question ONLY using the provided "
        "college document excerpts. If the answer is not in the excerpts, say you don't have that policy on file. "
        "Cite the source filename clearly."
    )

    user_prompt = f"College Documents:\n{context_block}\n\nStudent Question:\n{payload.question}"

    last_error = None
    for model_id in FALLBACK_MODELS:
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=0.2,
                ),
            )
            return {
                "answer": response.text,
                "sources": [{"title": m["title"], "score": m["score"]} for m in matches],
            }
        except Exception as e:
            last_error = str(e)
            if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                time.sleep(0.5)
                continue
            raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(status_code=503, detail=f"AI models busy: {last_error}")
class InterviewTurn(BaseModel):
    question: str
    answer: str


class InterviewStepRequest(BaseModel):
    student_name: str
    level: int
    track: str = "Technical (DSA & Core CS)"
    skills: list[str] = []
    projects: list[str] = []
    history: list[InterviewTurn] = []
    current_question: str = ""
    student_answer: str = ""


class InterviewStepResponse(BaseModel):
    technicalScore: int
    communicationScore: int
    feedback: str
    improvedAnswer: str
    nextQuestion: str


@app.post("/interview/step", response_model=InterviewStepResponse)
def interview_step(payload: InterviewStepRequest):
    is_first_turn = not payload.current_question.strip()
    turn_number = len(payload.history) + 1

    system_prompt = (
        "You are a senior technical interviewer conducting a realistic 3-question mock interview for an engineering student. "
        "Tailor questions to their track, known skills, and real projects. "
        "Keep questions clear and concise (2-3 sentences max) so they sound natural when read aloud by text-to-speech."
    )

    if is_first_turn:
        user_prompt = (
            f"Candidate: {payload.student_name} (Level {payload.level})\n"
            f"Interview Track: {payload.track}\n"
            f"Skills: {', '.join(payload.skills) if payload.skills else 'Programming basics'}\n"
            f"Projects: {', '.join(payload.projects) if payload.projects else 'None listed yet'}\n\n"
            "Start Question 1 of 3. Set technicalScore=0, communicationScore=0, feedback='', improvedAnswer='', "
            "and put your opening interview question inside nextQuestion."
        )
    else:
        transcript = "\n".join(
            [f"Q{i+1}: {t.question}\nA{i+1}: {t.answer}" for i, t in enumerate(payload.history)]
        )
        next_instruction = (
            "Then ask a deeper follow-up question in nextQuestion."
            if turn_number < 3
            else "This was the final question (3 of 3). Set nextQuestion to 'Interview complete!'."
        )
        user_prompt = (
            f"Candidate: {payload.student_name} | Track: {payload.track}\n"
            f"Skills: {', '.join(payload.skills) if payload.skills else 'Basics'}\n"
            f"Previous Transcript:\n{transcript or 'None'}\n\n"
            f"Current Question ({turn_number}/3): {payload.current_question}\n"
            f"Candidate Answer: {payload.student_answer}\n\n"
            "Grade this answer fairly from 0 to 100 on technicalScore and communicationScore. "
            "Give specific, constructive feedback (2-3 sentences) and a concise improvedAnswer showing how a strong candidate would reply. "
            f"{next_instruction}"
        )

    last_error = None
    for model_id in FALLBACK_MODELS:
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=InterviewStepResponse,
                    temperature=0.35,
                ),
            )
            return InterviewStepResponse.model_validate_json(response.text)
        except Exception as e:
            last_error = str(e)
            if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                time.sleep(0.5)
                continue
            raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(status_code=503, detail=f"AI models busy: {last_error}")
class ResumeAnalysisResponse(BaseModel):
    atsScore: int
    summary: str
    strengths: list[str]
    weakAreas: list[str]
    missingKeywords: list[str]
    improvedBullets: list[str]


@app.post("/resume/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(
    student_name: str = Form(...),
    target_role: str = Form("Software Engineering Intern / SDE-1"),
    skills: str = Form(""),
    file: UploadFile = File(...),
):
    raw_bytes = await file.read()
    if file.filename.lower().endswith(".pdf"):
        resume_text = extract_pdf_text(raw_bytes)
    else:
        resume_text = raw_bytes.decode("utf-8", errors="ignore")

    if len(resume_text.strip()) < 80:
        raise HTTPException(
            status_code=400,
            detail="Could not extract readable text from this resume. Upload a text-based PDF (not a scanned image).",
        )

    system_prompt = (
        "You are an expert technical recruiter and ATS resume reviewer for engineering students. "
        "Evaluate the resume strictly and constructively. Score atsScore from 0 to 100 based on project impact, "
        "quantified metrics, technical stack clarity, GitHub/portfolio links, and role alignment. "
        "Provide 2-3 concrete bullet point rewrites in improvedBullets."
    )

    user_prompt = (
        f"Candidate: {student_name}\n"
        f"Target Role: {target_role}\n"
        f"Profile Skills: {skills or 'Not specified'}\n\n"
        f"Extracted Resume Text:\n{resume_text[:12000]}"
    )

    last_error = None
    for model_id in FALLBACK_MODELS:
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=ResumeAnalysisResponse,
                    temperature=0.25,
                ),
            )
            return ResumeAnalysisResponse.model_validate_json(response.text)
        except Exception as e:
            last_error = str(e)
            if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                time.sleep(0.5)
                continue
            raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(status_code=503, detail=f"AI models busy: {last_error}")
def generate_with_retry(contents: str, config: types.GenerateContentConfig):
    last_error = None
    for attempt in range(2):
        for model_id in FALLBACK_MODELS:
            try:
                return client.models.generate_content(
                    model=model_id,
                    contents=contents,
                    config=config,
                )
            except Exception as e:
                last_error = str(e)
                if any(code in last_error for code in ("503", "UNAVAILABLE", "429", "404", "NOT_FOUND")):
                    wait_time = (2 ** attempt) * 1.0
                    print(f"[AI] {model_id} busy ({last_error[:60]}...), retrying in {wait_time}s...")
                    time.sleep(wait_time)
                    continue
                raise HTTPException(status_code=500, detail=last_error)

    raise HTTPException(
        status_code=503,
        detail="Gemini servers are experiencing a temporary traffic spike. Please click Analyze again in a few seconds.",
    )