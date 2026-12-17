"""FastAPI entrypoint serving portfolio data, resume download, streaming Groq AI chat, and frontend assets."""

import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.config import FRONTEND_DIR, KNOWLEDGE_BASE_DIR
from backend.models.agent import generate_reply_stream
from backend.rag import sync_github_profile

app = FastAPI(
    title="Personal Portfolio API",
    version="0.1.0",
    description="Backend API for the personal portfolio website with streaming Groq AI assistant.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    """Single message in the chat history."""

    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    """Incoming message and recent conversation history for the AI chat pop-up."""

    message: str = Field(..., min_length=1, max_length=1000)
    history: list[ChatMessage] = Field(default_factory=list)


def load_profile_data() -> dict:
    """Load structured portfolio data from profile.json."""
    profile_path = KNOWLEDGE_BASE_DIR / "profile.json"
    if not profile_path.exists():
        return {}
    return json.loads(profile_path.read_text(encoding="utf-8"))


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Simple health probe."""
    return {"status": "ok"}


@app.get("/api/portfolio")
def get_portfolio() -> JSONResponse:
    """Return structured portfolio data."""
    data = load_profile_data()
    if not data:
        raise HTTPException(status_code=404, detail="Portfolio profile data not found.")
    return JSONResponse(content=data)


@app.get("/api/resume")
def get_resume():
    """Serve the user's PDF resume if present in knowledge_base/."""
    resume_path = KNOWLEDGE_BASE_DIR / "resume.pdf"
    if not resume_path.exists():
        pdf_files = sorted(KNOWLEDGE_BASE_DIR.glob("*.pdf"))
        if pdf_files:
            resume_path = pdf_files[0]
    if not resume_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Resume PDF not uploaded yet. Place your resume in knowledge_base/.",
        )
    return FileResponse(path=resume_path, media_type="application/pdf", filename="Stevon_Machado_Resume.pdf")


@app.get("/api/github/repos")
async def get_github_repos() -> JSONResponse:
    """Return synced GitHub profile and public repositories."""
    data = await sync_github_profile(force=False)
    return JSONResponse(content=data)


@app.post("/api/rag/sync")
async def force_rag_sync() -> JSONResponse:
    """Force-refresh GitHub repositories into the local RAG knowledge cache."""
    data = await sync_github_profile(force=True)
    return JSONResponse(
        content={
            "status": "synced",
            "username": data.get("username"),
            "repo_count": len(data.get("repos", [])),
        }
    )


@app.post("/api/chat")
async def chat_with_agent(payload: ChatRequest) -> StreamingResponse:
    """Stream AI assistant response chunks from Groq to the chat pop-up."""
    history = [msg.model_dump() for msg in payload.history]
    return StreamingResponse(
        generate_reply_stream(payload.message, history),
        media_type="text/plain",
    )


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
