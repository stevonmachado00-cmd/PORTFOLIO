/**
 * Interactive Hierarchical Neural-Network Skills Tree
 * Displays only verified skills from profile.json.
 */
const SKILL_DESCRIPTIONS = {
  "TECHNICAL SKILLS": "Root node of Stevon Machado's verified engineering & AI stack.",
  Languages: "Core programming languages used across backend, systems, and ML pipelines.",
  "Backend & Full Stack": "Frameworks and API architectures for scalable web and AI services.",
  "AI / Machine Learning": "Deep learning, tabular ML, and numerical modeling libraries.",
  "Generative AI": "Agentic workflows, RAG retrieval, and LLM orchestration.",
  "Databases & DevOps": "Relational/NoSQL storage, migrations, containerization, and MLOps.",
  Python: "Primary language for FastAPI backends, ML training, and AI agents.",
  Java: "Object-oriented backend engineering with Spring Boot.",
  "C++": "Systems programming, DSA, and performance-critical problem solving.",
  SQL: "Relational querying and schema design across PostgreSQL & MySQL.",
  TypeScript: "Type-safe frontend & full-stack web development.",
  FastAPI: "High-performance async Python APIs with Pydantic & streaming.",
  "Spring Boot": "Enterprise Java REST services and backend architecture.",
  React: "Reactive component-driven UIs (including React 19).",
  "Next.js": "Full-stack React framework used in LeakLens AI.",
  "RESTful APIs": "Clean, documented HTTP service contracts and JWT auth.",
  PyTorch: "Deep learning architectures including LSTMs and Deep Autoencoders.",
  "Scikit-learn": "Classical ML modeling, preprocessing, and evaluation.",
  XGBoost: "Gradient boosted decision trees with Tree-SHAP explainability.",
  "NumPy / Pandas": "Vectorized numerical computing and large-scale data pipelines.",
  LangGraph: "Stateful multi-step agent reasoning graphs with HITL triggers.",
  LangChain: "LLM tool-calling and retrieval orchestration.",
  RAG: "Policy-grounded Retrieval-Augmented Generation pipelines.",
  FAISS: "Dense vector similarity search with all-MiniLM-L6-v2 embeddings.",
  PostgreSQL: "Async relational persistence with SQLAlchemy & Alembic.",
  Docker: "Multi-service containerization with Docker Compose.",
  "Git / CI/CD": "Version control and automated GitHub Actions testing.",
  "Evidently AI": "MLOps drift monitoring using KS & Wasserstein metrics.",
};

export function renderSkillsTree(containerEl, skillsData) {
  if (!containerEl) return { animateIn: () => {} };

  const treeSpec = [
    {
      category: "Languages",
      y: 56,
      skills: ["Python", "Java", "C++", "SQL", "TypeScript"].filter((s) =>
        (skillsData?.languages || []).some((k) => k.toLowerCase().includes(s.toLowerCase()))
      ),
    },
    {
      category: "Backend & Full Stack",
      y: 148,
      skills: ["FastAPI", "Spring Boot", "React", "Next.js", "RESTful APIs"],
    },
    {
      category: "AI / Machine Learning",
      y: 242,
      skills: ["PyTorch", "XGBoost", "Scikit-learn", "NumPy / Pandas"],
    },
    {
      category: "Generative AI",
      y: 336,
      skills: ["LangGraph", "LangChain", "RAG", "FAISS"],
    },
    {
      category: "Databases & DevOps",
      y: 426,
      skills: ["PostgreSQL", "Docker", "Git / CI/CD", "Evidently AI"],
    },
  ];

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 640 480");
  svg.classList.add("skills-tree-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Interactive Technical Skills Neural Tree");

  const inspectorTitle = document.getElementById("tree-inspector-title");
  const inspectorDesc = document.getElementById("tree-inspector-desc");

  function setInspector(name) {
    if (inspectorTitle) inspectorTitle.textContent = name;
    if (inspectorDesc) {
      inspectorDesc.textContent =
        SKILL_DESCRIPTIONS[name] || "Verified technology from Stevon's engineering stack.";
    }
  }

  const rootX = 76;
  const rootY = 240;
  const catX = 240;
  const skillStartX = 430;

  const branchPaths = [];
  const nodeGroups = [];

  function createPath(d, catName) {
    const p = document.createElementNS(svgNS, "path");
    p.setAttribute("d", d);
    p.classList.add("tree-branch-path");
    p.dataset.category = catName;
    svg.appendChild(p);
    branchPaths.push(p);
    return p;
  }

  function createNode(x, y, label, type, category) {
    const g = document.createElementNS(svgNS, "g");
    g.classList.add("tree-node");
    g.dataset.label = label;
    g.dataset.category = category;

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);
    circle.setAttribute("r", type === "root" ? 11 : type === "cat" ? 7.5 : 5.5);
    circle.classList.add("tree-node-circle");

    const text = document.createElementNS(svgNS, "text");
    if (type === "root") {
      text.setAttribute("x", x);
      text.setAttribute("y", y - 20);
      text.setAttribute("text-anchor", "middle");
    } else if (type === "cat") {
      text.setAttribute("x", x);
      text.setAttribute("y", y - 13);
      text.setAttribute("text-anchor", "middle");
    } else {
      text.setAttribute("x", x + 12);
      text.setAttribute("y", y + 4);
    }
    text.classList.add("tree-node-label");
    if (type === "root") text.classList.add("tree-node-label--root");
    if (type === "cat") text.classList.add("tree-node-label--cat");
    text.textContent = label;

    g.appendChild(circle);
    g.appendChild(text);

    const activate = () => {
      svg.querySelectorAll(".tree-node").forEach((n) => n.classList.remove("is-active"));
      svg.querySelectorAll(".tree-branch-path").forEach((b) => {
        b.classList.toggle("is-highlighted", b.dataset.category === category);
      });
      g.classList.add("is-active");
      setInspector(label);
    };

    g.addEventListener("mouseenter", activate);
    g.addEventListener("click", activate);

    svg.appendChild(g);
    nodeGroups.push(g);
    return g;
  }

  // Draw curves first (underneath nodes)
  treeSpec.forEach((branch) => {
    const dRootToCat = `M ${rootX} ${rootY} C ${rootX + 75} ${rootY}, ${catX - 75} ${branch.y}, ${catX} ${branch.y}`;
    createPath(dRootToCat, branch.category);

    const spread = 19;
    const midIdx = (branch.skills.length - 1) / 2;
    branch.skills.forEach((skill, idx) => {
      const sy = branch.y + (idx - midIdx) * spread;
      const sx = skillStartX + (idx % 2 === 0 ? 0 : 28);
      const dCatToSkill = `M ${catX} ${branch.y} C ${catX + 65} ${branch.y}, ${sx - 65} ${sy}, ${sx} ${sy}`;
      createPath(dCatToSkill, branch.category);
    });
  });

  // Draw root node
  createNode(rootX, rootY, "TECHNICAL SKILLS", "root", "ALL");

  // Draw category & skill nodes
  treeSpec.forEach((branch) => {
    createNode(catX, branch.y, branch.category, "cat", branch.category);
    const spread = 19;
    const midIdx = (branch.skills.length - 1) / 2;
    branch.skills.forEach((skill, idx) => {
      const sy = branch.y + (idx - midIdx) * spread;
      const sx = skillStartX + (idx % 2 === 0 ? 0 : 28);
      createNode(sx, sy, skill, "skill", branch.category);
    });
  });

  containerEl.innerHTML = "";
  containerEl.appendChild(svg);

  // Prepare progressive SVG stroke lengths
  branchPaths.forEach((p) => {
    const len = p.getTotalLength ? p.getTotalLength() : 220;
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
  });

  return {
    animateIn() {
      if (!window.gsap) {
        branchPaths.forEach((p) => {
          p.style.strokeDasharray = "none";
          p.style.strokeDashoffset = "0";
        });
        return;
      }
      const tl = window.gsap.timeline({
        onComplete: () => {
          branchPaths.forEach((p) => {
            p.style.strokeDasharray = "none";
            p.style.strokeDashoffset = "0";
          });
          nodeGroups.forEach((n) => {
            n.style.opacity = "1";
          });
        },
      });
      tl.fromTo(
        nodeGroups[0],
        { opacity: 0, scale: 0.6, transformOrigin: "center" },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }
      )
        .to(
          branchPaths,
          {
            strokeDashoffset: 0,
            duration: 0.65,
            stagger: 0.02,
            ease: "power2.out",
          },
          "-=0.15"
        )
        .fromTo(
          nodeGroups.slice(1),
          { opacity: 0, scale: 0.7, transformOrigin: "center" },
          { opacity: 1, scale: 1, duration: 0.3, stagger: 0.015, ease: "back.out(1.4)" },
          "-=0.45"
        );
    },
  };
}
