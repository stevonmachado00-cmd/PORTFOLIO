# Personal Portfolio Website

A clean, full-stack personal portfolio boilerplate built with FastAPI and Vanilla HTML/CSS/JavaScript.

## Project Structure

```text
portfolio/
├── backend/
│   ├── __init__.py
│   ├── config.py          # Environment configuration
│   └── main.py            # FastAPI app, portfolio/resume endpoints, static frontend serving
├── frontend/
│   ├── index.html         # Portfolio sections
│   ├── styles.css         # Responsive modern styling
│   └── app.js             # Dynamic portfolio rendering
├── knowledge_base/
│   └── profile.json       # Structured portfolio data
├── .env.example           # Environment variable template
├── .gitignore
└── requirements.txt
```

## Quick Start

1. **Create and activate a virtual environment:**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

2. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Run the application:**
   ```powershell
   uvicorn backend.main:app --reload
   ```
   Open `http://127.0.0.1:8000` in your browser.
