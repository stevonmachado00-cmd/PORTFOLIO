"""Groq-powered conversational AI agent with streaming support."""

import json
from collections.abc import AsyncGenerator

import httpx

from backend.config import KNOWLEDGE_BASE_DIR, settings
from backend.rag import retrieve_context, sync_github_profile

GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"

BASE_SYSTEM_PROMPT = """You are a friendly, intelligent, and professional AI Personal Portfolio Assistant representing Stevon Machado to recruiters, hiring managers, HR professionals, and developers.

Communication Guidelines:
- Speak naturally, clearly, and concisely.
- Understand what hiring managers and HR professionals care about (skills, problem-solving, impact, role fit, teamwork, and availability).
- Only state facts supported by the Portfolio Profile JSON below. Never invent qualifications, work experience, projects, or achievements.
- If specific details are not in the profile, politely say so and suggest reaching out via email or GitHub.
"""


def _build_system_prompt(query: str = "") -> str:
    """Attach retrieved RAG context (profile, resume, GitHub repos) to the system prompt."""
    rag_context = retrieve_context(query, top_k=6) if query else ""
    if rag_context:
        return f"{BASE_SYSTEM_PROMPT}\nRetrieved Portfolio & GitHub Context:\n{rag_context}"

    profile_path = KNOWLEDGE_BASE_DIR / "profile.json"
    if not profile_path.exists():
        return BASE_SYSTEM_PROMPT

    profile_text = profile_path.read_text(encoding="utf-8")
    return f"{BASE_SYSTEM_PROMPT}\nPortfolio Profile JSON:\n{profile_text}"


def _build_messages(message: str, history: list[dict[str, str]] | None) -> list[dict[str, str]]:
    """Construct the system, recent history, and current user messages."""
    messages: list[dict[str, str]] = [{"role": "system", "content": _build_system_prompt(message)}]
    if history:
        for item in history[-8:]:
            role = item.get("role")
            content = item.get("content", "").strip()
            if role in ("user", "assistant") and content:
                messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": message})
    return messages


async def generate_reply_stream(
    message: str, history: list[dict[str, str]] | None = None
) -> AsyncGenerator[str, None]:
    """Stream text chunks from Groq's chat completions API with RAG context."""
    try:
        await sync_github_profile(force=False)
    except Exception:
        pass

    if not settings.groq_api_key:
        yield (
            "GROQ_API_KEY is not configured yet. "
            "Create a free API key at https://console.groq.com/keys, add it to your .env file, "
            "and restart the server."
        )
        return

    headers = {
        "Authorization": f"Bearer {settings.groq_api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.groq_model,
        "messages": _build_messages(message, history),
        "temperature": 0.4,
        "max_tokens": 1024,
        "stream": True,
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream("POST", GROQ_CHAT_URL, headers=headers, json=payload) as response:
            if response.status_code >= 400:
                error_body = (await response.aread()).decode("utf-8", errors="replace")
                yield f"Groq API error ({response.status_code}): {error_body}"
                return

            async for line in response.aiter_lines():
                if not line or not line.startswith("data: "):
                    continue
                data_str = line[6:].strip()
                if data_str == "[DONE]":
                    break

                chunk = json.loads(data_str)
                delta = chunk["choices"][0].get("delta", {})
                content = delta.get("content", "")
                if content:
                    yield content
