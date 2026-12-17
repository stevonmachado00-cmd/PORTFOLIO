"""PDF resume parser that extracts resume text and converts sections into profile.json format."""

import json
import re
from pathlib import Path

from pypdf import PdfReader

from backend.config import KNOWLEDGE_BASE_DIR

SECTION_ALIASES = {
    "professional summary": "summary",
    "summary": "summary",
    "technical skills": "skills",
    "skills": "skills",
    "featured projects": "projects",
    "projects": "projects",
    "experience": "experience",
    "education": "education",
    "achievements & certifications": "certifications",
    "certifications": "certifications",
}


def extract_pdf_text(pdf_path: Path) -> str:
    """Read and concatenate text from all pages of a PDF file."""
    reader = PdfReader(str(pdf_path))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages).strip()


def split_sections(raw_text: str) -> dict[str, list[str]]:
    """Split extracted resume text into normalized section buckets."""
    sections: dict[str, list[str]] = {"header": []}
    current = "header"

    for line in raw_text.splitlines():
        cleaned = line.strip()
        if not cleaned:
            continue
        key = SECTION_ALIASES.get(cleaned.lower())
        if key:
            current = key
            sections.setdefault(current, [])
        else:
            sections.setdefault(current, []).append(cleaned)

    return sections


def parse_resume_text(raw_text: str) -> dict:
    """Convert raw resume text into a structured dictionary matching profile.json."""
    sections = split_sections(raw_text)
    header_lines = sections.get("header", [])
    header_blob = " | ".join(header_lines)

    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", header_blob)
    phone_match = re.search(r"\+?\d[\d\s-]{8,15}\d", header_blob)
    github_match = re.search(r"https?://github\.com/[\w-]+|github\.com/[\w-]+", header_blob)
    github_url = ""
    if github_match:
        gh = github_match.group(0)
        github_url = gh if gh.startswith("http") else f"https://{gh}"

    skills: dict[str, list[str]] = {}
    for line in sections.get("skills", []):
        if ":" in line:
            cat, items = line.split(":", 1)
            key = re.sub(r"[^a-z0-9]+", "_", cat.strip().lower()).strip("_")
            skills[key] = [item.strip() for item in items.split(",") if item.strip()]

    return {
        "personal": {
            "name": header_lines[0].title() if header_lines else "",
            "headline": "Software & AI Engineer",
            "location": "",
            "phone": phone_match.group(0).strip() if phone_match else "",
            "email": email_match.group(0) if email_match else "",
            "linkedin": "",
            "github": github_url,
            "resume_url": "/api/resume",
            "availability": "Open to Opportunities",
        },
        "about": {
            "summary": " ".join(sections.get("summary", [])),
            "career_goals": "",
        },
        "skills": skills,
        "raw_sections": {
            "projects": sections.get("projects", []),
            "experience": sections.get("experience", []),
            "education": sections.get("education", []),
            "certifications": sections.get("certifications", []),
        },
    }


def parse_resume_pdf(
    pdf_path: Path = KNOWLEDGE_BASE_DIR / "resume.pdf",
    output_path: Path = KNOWLEDGE_BASE_DIR / "parsed_resume.json",
) -> dict:
    """Parse a resume PDF file and write the structured JSON output."""
    if not pdf_path.exists():
        raise FileNotFoundError(f"Resume PDF not found at {pdf_path}")

    raw_text = extract_pdf_text(pdf_path)
    parsed = parse_resume_text(raw_text)
    output_path.write_text(json.dumps(parsed, indent=2, ensure_ascii=False), encoding="utf-8")
    return parsed


if __name__ == "__main__":
    result = parse_resume_pdf()
    print(f"Parsed resume for {result['personal'].get('name', 'Unknown')} -> knowledge_base/parsed_resume.json")
