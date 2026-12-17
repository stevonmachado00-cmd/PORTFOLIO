/**
 * Verified Portfolio Data Loader
 * Fetches from /api/portfolio (backed by knowledge_base/profile.json) with verified fallback.
 */
export const VERIFIED_FALLBACK = {
  personal: {
    name: "Stevon Machado",
    headline: "Software & AI Engineering Student",
    location: "Mumbai, India",
    phone: "+91 98923528784",
    email: "stevonmachado00@gmail.com",
    linkedin: "https://www.linkedin.com/in/stevon-machado-/",
    github: "https://github.com/stevonmachado00-cmd",
    resume_url: "/api/resume",
    availability: "Open to Software Engineering & AI Engineering opportunities",
  },
  about: {
    summary:
      "Software & AI Engineer with hands-on experience building production-oriented Machine Learning, Generative AI, multi-agent systems, and scalable backend applications. Experienced in developing end-to-end solutions using Python, Java, FastAPI, Spring Boot, Node.js, and Docker. Strong foundation in Data Structures & Algorithms, Object-Oriented Programming, REST APIs, database systems, and backend architecture, with experience designing intelligent systems that integrate AI models, data pipelines, and production-ready services.",
    career_goals:
      "Looking for Software Engineering, Backend, Full-Stack, and Applied AI opportunities building production-ready intelligent systems.",
  },
  education: [
    {
      institution: "Father Conceicao-Rodrigues College of Engineering (FCRCE)",
      location: "Mumbai, India",
      degree: "Bachelor of Technology in Computer Science Engineering",
      period: "Expected Graduation: 2029",
      highlights: [
        "Relevant Coursework: Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems (DBMS), Operating Systems, Computer Networks, Discrete Mathematics",
      ],
    },
  ],
  skills: {
    core_cs: [
      "Data Structures (DS)",
      "Algorithms",
      "Object-Oriented Programming (OOP)",
      "DBMS",
      "Operating Systems",
    ],
    languages: ["Python", "C", "C++", "Java", "SQL", "JavaScript", "TypeScript", "HTML/CSS"],
    ai_machine_learning: [
      "PyTorch",
      "Scikit-learn",
      "XGBoost",
      "CatBoost",
      "NumPy",
      "Pandas",
      "LSTMs",
      "CNNs",
      "Matplotlib",
    ],
    generative_ai: [
      "LangGraph",
      "LangChain",
      "Multi-Agent Systems",
      "RAG",
      "Ollama",
      "Hugging Face",
      "FAISS",
      "Transformers",
    ],
    backend_full_stack: [
      "FastAPI",
      "Node.js",
      "Express",
      "Spring Boot",
      "React",
      "Next.js",
      "Pydantic",
      "RESTful APIs",
      "JWT Auth",
    ],
    databases_devops: [
      "PostgreSQL",
      "MySQL",
      "SQLite",
      "MongoDB",
      "SQLAlchemy",
      "Alembic",
      "Docker",
      "Docker Compose",
      "Git",
      "CI/CD",
      "Evidently AI",
    ],
  },
  projects: [
    {
      title: "Intelligent Supply Chain Control Tower",
      description:
        "Enterprise predictive control tower processing 540K+ retail transactions to forecast multi-echelon stockouts, supplier defaults, and transit bottlenecks.",
      technologies: ["PyTorch", "XGBoost", "FastAPI", "React 19", "Docker", "Evidently AI"],
      github_url: "https://github.com/stevonmachado00-cmd",
      live_url: "",
      highlights: [
        "Trained an ensemble of 6 ML/DL architectures, including PyTorch LSTMs for sequential demand forecasting and Deep Autoencoders for corridor anomaly detection.",
        "Integrated Tree-SHAP for explainable root-cause diagnosis and built a prescriptive dynamic safety stock (95% SL) and EOQ decision engine.",
        "Constructed a real-time reactive React 19 dashboard backed by FastAPI; containerized with Docker Compose and automated testing via GitHub Actions CI.",
        "Configured continuous MLOps drift monitoring via Evidently AI using Kolmogorov-Smirnov and Wasserstein statistical distance metrics.",
      ],
    },
    {
      title: "Autonomous Customer Resolution Agent",
      description:
        "Autonomous customer support agent leveraging LangGraph and Qwen LLMs to execute multi-step graph reasoning with business tools.",
      technologies: ["LangGraph", "LangChain", "Qwen Cloud", "FastAPI", "PostgreSQL", "FAISS"],
      github_url: "https://github.com/stevonmachado00-cmd",
      live_url: "",
      highlights: [
        "Implemented a policy-based Retrieval-Augmented Generation (RAG) system with FAISS and all-MiniLM-L6-v2 embeddings for grounded responses.",
        "Engineered stateful workflows with Human-in-the-Loop (HITL) review triggers and asynchronous PostgreSQL/SQLAlchemy persistence.",
        "Configured automated database migrations with Alembic and engineered ingestion pipelines for large-scale synthetic retail data.",
      ],
    },
    {
      title: "LeakLens AI – Full-Stack Financial Copilot",
      description:
        "AI financial copilot with Next.js and FastAPI to audit user transactions, surface hidden recurring leaks, and flag price surges.",
      technologies: ["Next.js", "React", "FastAPI", "SQLAlchemy", "Pydantic", "Docker"],
      github_url: "https://github.com/stevonmachado00-cmd",
      live_url: "",
      highlights: [
        "Engineered an algorithmic Leak Score engine and merchant normalization service to aggregate and analyze multi-currency spending data.",
        "Implemented secure OAuth2/JWT authentication with bcrypt password hashing and structured Pydantic data validation schemas.",
        "Established comprehensive Pytest unit suites across statement ingestion and analytics; containerized multi-service deployment with Docker.",
      ],
    },
  ],
  certifications: [
    {
      title: "Finalist – Bit N Build Hackathon",
      issuer: "Google Developer Student Clubs (GDSC)",
      year: "2025",
    },
    {
      title: "Complete Data Science, ML, DL & NLP Bootcamp (99 Hrs)",
      issuer: "Udemy (Krish Naik)",
      year: "",
    },
    {
      title: "Deloitte Tech Job Simulation",
      issuer: "Forage",
      year: "",
    },
    {
      title:
        "Engineering Highlights: Designed and deployed 5+ production-ready full-stack AI/ML applications using Docker, CI/CD, and REST APIs",
      issuer: "Independent Projects",
      year: "",
    },
  ],
  engineering_lab: [
    {
      title: "MLOps Drift Monitoring Pipeline",
      description:
        "Kolmogorov-Smirnov and Wasserstein statistical drift checks via Evidently AI integrated into FastAPI inference services.",
      tags: ["Evidently AI", "FastAPI", "Docker"],
    },
    {
      title: "Stateful Multi-Agent Workflows",
      description:
        "LangGraph reasoning graphs with Human-in-the-Loop (HITL) triggers and async PostgreSQL persistence.",
      tags: ["LangGraph", "FAISS", "PostgreSQL"],
    },
  ],
  blog: [
    {
      title: "Designing Grounded AI Assistants with FastAPI & Streaming",
      summary: "Notes on low-latency token streaming, structured profile grounding, and clean API design.",
      status: "Draft / Coming Soon",
    },
    {
      title: "Building Multi-Echelon Supply Chain Forecasting Pipelines",
      summary: "Lessons from combining PyTorch LSTMs, XGBoost, and Tree-SHAP for explainable predictions.",
      status: "Draft / Coming Soon",
    },
  ],
};

export async function loadPortfolioData() {
  try {
    const res = await fetch("/api/portfolio");
    if (!res.ok) throw new Error("Failed to fetch /api/portfolio");
    return await res.json();
  } catch {
    return VERIFIED_FALLBACK;
  }
}
