# Stevon Machado — Cinematic 3D Cloud & AI Engineering Portfolio

A cinematic, scroll-controlled personal portfolio built with **FastAPI**, **Three.js**, **GSAP ScrollTrigger**, **Lenis**, and a **Groq-powered RAG AI Assistant** synced with live GitHub repositories.

## Website Previews

### Homepage & 3D Champagne-Gold Entry Gate
![Homepage & 3D Entry Gate](docs/screenshots/hero-gate.png)

### Featured Projects & Architecture Flowchart
![Featured Projects & Architecture Flowchart](docs/screenshots/projects-flowchart.png)

### Final Exit Destination & Direct Links
![Final Exit Destination](docs/screenshots/exit-destination.png)

---

## Key Features

- **3D Volumetric Cloud Sky & Architectural Corridor** (`frontend/js/corridor-3d.js`):
  - Procedural multi-lobe cumulus clouds, smooth rounded champagne-gold arches, twin sliding Entry Gate doors, and alternating Left → Right → Left → Right camera movement.
- **Interactive Engineering Visuals**:
  - **Skills Neural Tree** (`frontend/js/skills-tree.js`): Progressive SVG knowledge graph with node inspection.
  - **Project Architecture Flowchart** (`frontend/js/project-flowchart.js`): Dynamic system-workflow diagrams per project.
- **Groq AI Portfolio Assistant + RAG** (`backend/rag.py`, `backend/models/agent.py`):
  - Syncs public repositories from GitHub (`stevonmachado00-cmd`), indexes `knowledge_base/profile.json` and resume PDF, and streams grounded answers via `/api/chat`.
- **Ambient Web Audio Synthesizer** (`frontend/js/audio.js`):
  - Built-in `Sound On / Sound Off` toggle in the top-right navbar.

---

## Project Structure

```text
portfolio/
├── backend/
│   ├── main.py              # FastAPI app, /api/portfolio, /api/resume, /api/github/repos, /api/chat
│   ├── config.py            # Environment configuration
│   ├── rag.py               # GitHub REST API sync & TF-IDF RAG retriever
│   ├── resume_parser.py     # PDF resume parser
│   └── models/
│       └── agent.py         # Streaming Groq AI assistant with RAG context
├── frontend/
│   ├── index.html           # 3D corridor viewport & sections
│   ├── styles/              # tokens.css, base.css, sections.css
│   ├── js/                  # corridor-3d.js, scroll-engine.js, skills-tree.js, project-flowchart.js, assistant.js, audio.js
│   ├── data/                # portfolio.js
│   └── assets/              # portrait.png
├── knowledge_base/
│   ├── profile.json         # Verified portfolio data
│   └── Stevon_Machado_resume (4).pdf
├── docs/screenshots/        # Website preview images
├── Procfile                 # Railway deployment
├── vercel.json              # Vercel deployment
└── requirements.txt
```

---

## Quick Start

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

Open `http://127.0.0.1:8000/` in your browser. Set `GROQ_API_KEY` in `.env` (see `.env.example`) to enable the AI Assistant.
