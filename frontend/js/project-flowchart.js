/**
 * Project System-Workflow Flowchart Visualization
 * Renders a central project node branching into Frontend, Backend, Database, AI/ML, and DevOps.
 */
const PROJECT_ARCHITECTURES = {
  "Intelligent Supply Chain Control Tower": {
    center: "Control Tower",
    nodes: [
      { label: "Frontend", detail: "React 19 Real-Time Dashboard", y: 52 },
      { label: "Backend", detail: "FastAPI + REST Decision Engine", y: 120 },
      { label: "AI / ML Core", detail: "PyTorch LSTMs · XGBoost · Tree-SHAP", y: 188 },
      { label: "MLOps & Drift", detail: "Evidently AI (KS & Wasserstein)", y: 256 },
      { label: "Deployment", detail: "Docker Compose · GitHub Actions CI", y: 324 },
    ],
  },
  "Autonomous Customer Resolution Agent": {
    center: "Resolution Agent",
    nodes: [
      { label: "Orchestration", detail: "LangGraph Stateful Reasoning", y: 52 },
      { label: "Backend API", detail: "FastAPI Async Service", y: 120 },
      { label: "AI & RAG", detail: "Qwen Cloud · FAISS · MiniLM-L6-v2", y: 188 },
      { label: "Database", detail: "PostgreSQL · SQLAlchemy · Alembic", y: 256 },
      { label: "Workflow", detail: "Human-in-the-Loop (HITL) Triggers", y: 324 },
    ],
  },
  "LeakLens AI – Full-Stack Financial Copilot": {
    center: "LeakLens AI",
    nodes: [
      { label: "Frontend", detail: "Next.js · React Financial UI", y: 52 },
      { label: "Backend", detail: "FastAPI · Pydantic · OAuth2/JWT", y: 120 },
      { label: "Database", detail: "SQLAlchemy Relational Ledger", y: 188 },
      { label: "Analytics Engine", detail: "Leak Score · Merchant Normalization", y: 256 },
      { label: "Testing & Ops", detail: "Pytest Unit Suites · Docker", y: 324 },
    ],
  },
};

export function renderProjectFlowchart(containerEl, projectTitle) {
  if (!containerEl) return;

  const spec = PROJECT_ARCHITECTURES[projectTitle] || {
    center: projectTitle.slice(0, 20),
    nodes: [
      { label: "Frontend", detail: "Interactive Client UI", y: 60 },
      { label: "Backend", detail: "FastAPI / Spring Boot API", y: 135 },
      { label: "Database", detail: "PostgreSQL Persistence", y: 210 },
      { label: "AI Integration", detail: "ML / LLM Pipeline", y: 285 },
    ],
  };

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 580 370");
  svg.classList.add("flowchart-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${projectTitle} architecture flowchart`);

  const cx = 115;
  const cy = 188;
  const boxW = 165;
  const boxH = 52;
  const targetX = 325;
  const targetW = 235;
  const targetH = 48;

  const lines = [];
  const childGroups = [];

  // Branch lines
  spec.nodes.forEach((node) => {
    const path = document.createElementNS(svgNS, "path");
    const startX = cx + boxW / 2;
    const endX = targetX;
    const endY = node.y;
    const d = `M ${startX} ${cy} C ${startX + 65} ${cy}, ${endX - 65} ${endY}, ${endX} ${endY}`;
    path.setAttribute("d", d);
    path.classList.add("flow-line");
    svg.appendChild(path);
    lines.push(path);
  });

  // Central Project Node
  const centerG = document.createElementNS(svgNS, "g");
  const centerRect = document.createElementNS(svgNS, "rect");
  centerRect.setAttribute("x", cx - boxW / 2);
  centerRect.setAttribute("y", cy - boxH / 2);
  centerRect.setAttribute("width", boxW);
  centerRect.setAttribute("height", boxH);
  centerRect.setAttribute("rx", 12);
  centerRect.classList.add("flow-box", "flow-box--center");

  const centerText = document.createElementNS(svgNS, "text");
  centerText.setAttribute("x", cx);
  centerText.setAttribute("y", cy + 4);
  centerText.setAttribute("text-anchor", "middle");
  centerText.classList.add("flow-title");
  centerText.textContent = spec.center;

  centerG.appendChild(centerRect);
  centerG.appendChild(centerText);
  svg.appendChild(centerG);

  // Child Architecture Nodes
  spec.nodes.forEach((node) => {
    const g = document.createElementNS(svgNS, "g");
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", targetX);
    rect.setAttribute("y", node.y - targetH / 2);
    rect.setAttribute("width", targetW);
    rect.setAttribute("height", targetH);
    rect.setAttribute("rx", 10);
    rect.classList.add("flow-box");

    const title = document.createElementNS(svgNS, "text");
    title.setAttribute("x", targetX + 14);
    title.setAttribute("y", node.y - 4);
    title.classList.add("flow-title");
    title.textContent = node.label;

    const sub = document.createElementNS(svgNS, "text");
    sub.setAttribute("x", targetX + 14);
    sub.setAttribute("y", node.y + 13);
    sub.classList.add("flow-sub");
    sub.textContent = node.detail;

    g.appendChild(rect);
    g.appendChild(title);
    g.appendChild(sub);
    svg.appendChild(g);
    childGroups.push(g);
  });

  containerEl.innerHTML = "";
  containerEl.appendChild(svg);

  lines.forEach((l) => {
    const len = l.getTotalLength ? l.getTotalLength() : 200;
    l.style.strokeDasharray = `${len}`;
    l.style.strokeDashoffset = `${len}`;
  });

  if (window.gsap) {
    const tl = window.gsap.timeline();
    tl.fromTo(centerG, { opacity: 0, scale: 0.85, transformOrigin: "center" }, { opacity: 1, scale: 1, duration: 0.35 })
      .to(lines, { strokeDashoffset: 0, duration: 0.65, stagger: 0.06, ease: "power2.out" }, "-=0.15")
      .fromTo(
        childGroups,
        { opacity: 0, x: 18 },
        { opacity: 1, x: 0, duration: 0.35, stagger: 0.06, ease: "power2.out" },
        "-=0.45"
      );
  } else {
    lines.forEach((l) => (l.style.strokeDashoffset = "0"));
  }
}
