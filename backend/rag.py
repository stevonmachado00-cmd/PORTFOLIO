"""Lightweight RAG & GitHub Repository Sync for the AI Portfolio Assistant."""

import json
import math
import re
import time
from collections import Counter
from pathlib import Path

import httpx
from pypdf import PdfReader

from backend.config import KNOWLEDGE_BASE_DIR

GITHUB_USERNAME = "stevonmachado00-cmd"
GITHUB_CACHE_PATH = KNOWLEDGE_BASE_DIR / "github_cache.json"
CACHE_TTL_SECONDS = 3600  # 1 hour

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "what",
    "when", "where", "which", "who", "with", "you", "your", "me", "my", "about",
    "tell", "can", "does", "do", "have", "all", "his", "her", "stevon", "machado",
}


def _tokenize(text: str) -> list[str]:
    return [
        w for w in re.findall(r"[a-z0-9+#._-]+", text.lower())
        if len(w) > 1 and w not in STOPWORDS
    ]


async def sync_github_profile(force: bool = False) -> dict:
    """Fetch public profile and repositories from GitHub REST API and cache locally."""
    if not force and GITHUB_CACHE_PATH.exists():
        try:
            cached = json.loads(GITHUB_CACHE_PATH.read_text(encoding="utf-8"))
            if time.time() - cached.get("fetched_at", 0) < CACHE_TTL_SECONDS:
                return cached
        except Exception:
            pass

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "Stevon-Portfolio-RAG",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        user_resp = await client.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}", headers=headers
        )
        repos_resp = await client.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}/repos?per_page=100&sort=updated",
            headers=headers,
        )

        user_data = user_resp.json() if user_resp.status_code == 200 else {}
        repos_raw = repos_resp.json() if repos_resp.status_code == 200 else []

    repos = []
    if isinstance(repos_raw, list):
        for r in repos_raw:
            if r.get("fork"):
                continue
            repos.append({
                "name": r.get("name", ""),
                "description": r.get("description") or "No description provided.",
                "language": r.get("language") or "N/A",
                "topics": r.get("topics") or [],
                "stars": r.get("stargazers_count", 0),
                "forks": r.get("forks_count", 0),
                "updated_at": r.get("updated_at", ""),
                "url": r.get("html_url", ""),
                "homepage": r.get("homepage") or "",
            })

    payload = {
        "fetched_at": time.time(),
        "username": GITHUB_USERNAME,
        "profile_url": user_data.get("html_url", f"https://github.com/{GITHUB_USERNAME}"),
        "bio": user_data.get("bio") or "",
        "public_repos_count": user_data.get("public_repos", len(repos)),
        "followers": user_data.get("followers", 0),
        "repos": repos,
    }

    GITHUB_CACHE_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def load_github_cache() -> dict:
    """Load cached GitHub data if available."""
    if not GITHUB_CACHE_PATH.exists():
        return {}
    try:
        return json.loads(GITHUB_CACHE_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _build_chunks() -> list[dict]:
    """Build searchable knowledge chunks from profile.json, resume PDF, and GitHub cache."""
    chunks: list[dict] = []

    # 1. Profile JSON chunks
    profile_path = KNOWLEDGE_BASE_DIR / "profile.json"
    if profile_path.exists():
        data = json.loads(profile_path.read_text(encoding="utf-8"))
        personal = data.get("personal", {})
        about = data.get("about", {})
        chunks.append({
            "source": "profile:personal",
            "text": (
                f"Name: {personal.get('name')} | Role: {personal.get('headline')} | "
                f"Location: {personal.get('location')} | Email: {personal.get('email')} | "
                f"Phone: {personal.get('phone')} | LinkedIn: {personal.get('linkedin')} | "
                f"GitHub: {personal.get('github')}\n"
                f"Summary: {about.get('summary')}\nCareer Goals: {about.get('career_goals')}"
            ),
        })

        skills = data.get("skills", {})
        if skills:
            skills_text = " | ".join(f"{k}: {', '.join(v)}" for k, v in skills.items())
            chunks.append({"source": "profile:skills", "text": f"Technical Skills: {skills_text}"})

        for proj in data.get("projects", []):
            chunks.append({
                "source": f"profile:project:{proj.get('title')}",
                "text": (
                    f"Featured Project: {proj.get('title')}\n"
                    f"Description: {proj.get('description')}\n"
                    f"Technologies: {', '.join(proj.get('technologies', []))}\n"
                    f"Highlights: {' '.join(proj.get('highlights', []))}\n"
                    f"GitHub: {proj.get('github_url')}"
                ),
            })

        for edu in data.get("education", []):
            chunks.append({
                "source": "profile:education",
                "text": (
                    f"Education: {edu.get('degree')} at {edu.get('institution')} "
                    f"({edu.get('period')}). {' '.join(edu.get('highlights', []))}"
                ),
            })

        certs = data.get("certifications", [])
        if certs:
            cert_lines = "; ".join(f"{c.get('title')} ({c.get('issuer')})" for c in certs)
            chunks.append({"source": "profile:certifications", "text": f"Certifications & Achievements: {cert_lines}"})

    # 2. GitHub Repository chunks
    gh = load_github_cache()
    repos = gh.get("repos", [])
    if repos:
        repo_names = ", ".join(r["name"] for r in repos)
        chunks.append({
            "source": "github:overview",
            "text": (
                f"GitHub Profile: {gh.get('profile_url')} | Public Repositories ({len(repos)}): {repo_names}"
            ),
        })
        for r in repos:
            topics = ", ".join(r.get("topics", []))
            chunks.append({
                "source": f"github:repo:{r['name']}",
                "text": (
                    f"GitHub Repository: {r['name']} | Language: {r['language']} | "
                    f"Stars: {r['stars']} | URL: {r['url']}\n"
                    f"Description: {r['description']}\n"
                    f"Topics: {topics}"
                ),
            })

    # 3. Resume PDF fallback chunk
    pdf_files = sorted(KNOWLEDGE_BASE_DIR.glob("*.pdf"))
    if pdf_files:
        try:
            reader = PdfReader(str(pdf_files[0]))
            resume_text = "\n".join(p.extract_text() or "" for p in reader.pages).strip()
            if resume_text:
                chunks.append({"source": "resume:pdf", "text": f"Resume Excerpt:\n{resume_text[:2500]}"})
        except Exception:
            pass

    return chunks


def retrieve_context(query: str, top_k: int = 6) -> str:
    """Retrieve the top-k most relevant knowledge chunks for a user query using TF-IDF."""
    chunks = _build_chunks()
    if not chunks:
        return ""

    q_tokens = _tokenize(query)
    if not q_tokens:
        return "\n\n".join(c["text"] for c in chunks[:top_k])

    doc_tokens = [_tokenize(c["text"]) for c in chunks]
    num_docs = len(chunks)
    df: Counter[str] = Counter()
    for tokens in doc_tokens:
        df.update(set(tokens))

    scored: list[tuple[float, dict]] = []
    for chunk, tokens in zip(chunks, doc_tokens):
        if not tokens:
            continue
        tf = Counter(tokens)
        score = 0.0
        for qt in q_tokens:
            if qt in tf:
                idf = math.log((num_docs + 1) / (df[qt] + 1)) + 1.0
                score += (1.0 + math.log(tf[qt])) * idf
        # Slight boost for GitHub overview when user asks about GitHub/repos
        if "github" in query.lower() or "repo" in query.lower():
            if chunk["source"].startswith("github:"):
                score += 1.5
        scored.append((score, chunk))

    scored.sort(key=lambda x: x[0], reverse=True)
    selected = [c["text"] for s, c in scored[:top_k] if s > 0]
    if not selected:
        selected = [c["text"] for c in chunks[:top_k]]

    return "\n\n---\n\n".join(selected)
