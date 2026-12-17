import { loadPortfolioData } from "../data/portfolio.js";
import { initCloudAtmosphere } from "./clouds.js";
import { initCorridor3D } from "./corridor-3d.js";
import { renderSkillsTree } from "./skills-tree.js";
import { renderProjectFlowchart } from "./project-flowchart.js";
import { initAssistant } from "./assistant.js";
import { initAmbientAudio } from "./audio.js";
import { initScrollEngine } from "./scroll-engine.js";

function populateTicker(skills) {
  const track = document.getElementById("skills-ticker-track");
  if (!track || !skills) return;

  const curated = [
    "SOFTWARE ENGINEERING",
    "ARTIFICIAL INTELLIGENCE",
    "MACHINE LEARNING",
    ...(skills.languages || []).slice(0, 5),
    ...(skills.backend_full_stack || []).slice(0, 5),
    ...(skills.ai_machine_learning || []).slice(0, 4),
    ...(skills.generative_ai || []).slice(0, 4),
    "POSTGRESQL",
    "DOCKER",
  ];

  // Duplicate list for seamless infinite loop
  const items = [...curated, ...curated];
  track.innerHTML = items
    .map(
      (item) =>
        `<span class="ticker-item">${item}<span class="ticker-sep" aria-hidden="true"></span></span>`
    )
    .join("");
}

function populateAbout(data) {
  const summaryEl = document.getElementById("about-summary");
  const goalsEl = document.getElementById("about-goals");
  const eduEl = document.getElementById("about-education");
  const locEl = document.getElementById("about-location");

  if (summaryEl && data.about?.summary) summaryEl.textContent = data.about.summary;
  if (goalsEl && data.about?.career_goals) goalsEl.textContent = data.about.career_goals;
  if (eduEl && data.education?.[0]) {
    eduEl.textContent = `${data.education[0].degree} — ${data.education[0].institution}`;
  }
  if (locEl && data.personal?.location) locEl.textContent = data.personal.location;
}

function populateEngineeringLab(labItems = []) {
  const listEl = document.getElementById("lab-focus-list");
  if (!listEl) return;

  const coreFocus = [
    ...labItems,
    {
      title: "Backend & Distributed API Architecture",
      description:
        "Designing type-safe RESTful services with FastAPI, Spring Boot, Pydantic validation, OAuth2/JWT auth, and PostgreSQL persistence.",
      tags: ["FastAPI", "Spring Boot", "PostgreSQL", "JWT"],
    },
  ];

  listEl.innerHTML = coreFocus
    .map(
      (item) => `
      <article class="lab-item">
        <h3 class="lab-item-title">${item.title}</h3>
        <p class="lab-item-desc">${item.description}</p>
        <div class="tag-row">
          ${(item.tags || []).map((t) => `<span class="sky-tag">${t}</span>`).join("")}
        </div>
      </article>
    `
    )
    .join("");
}

function populateProjects(projects = []) {
  const tabsEl = document.getElementById("project-tabs");
  const cardEl = document.getElementById("project-card-stage");
  const flowEl = document.getElementById("flowchart-canvas");
  const flowTitleEl = document.getElementById("flowchart-project-label");

  if (!tabsEl || !cardEl || !flowEl || !projects.length) return;

  let activeIndex = 0;

  function renderActiveProject(idx) {
    activeIndex = idx;
    const proj = projects[idx];

    tabsEl.querySelectorAll(".project-tab").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
    });

    cardEl.innerHTML = `
      <h3 class="project-title">${proj.title}</h3>
      <p class="project-desc">${proj.description}</p>
      <div class="tag-row">
        ${(proj.technologies || []).map((t) => `<span class="sky-tag">${t}</span>`).join("")}
      </div>
      <ul class="project-highlights">
        ${(proj.highlights || []).map((h) => `<li>${h}</li>`).join("")}
      </ul>
      <div class="project-links">
        ${
          proj.github_url
            ? `<a href="${proj.github_url}" target="_blank" rel="noopener noreferrer" class="btn-sky btn-sky-primary">View on GitHub ↗</a>`
            : ""
        }
        ${
          proj.live_url
            ? `<a href="${proj.live_url}" target="_blank" rel="noopener noreferrer" class="btn-sky btn-sky-ghost">Live Demo ↗</a>`
            : ""
        }
      </div>
    `;

    if (flowTitleEl) flowTitleEl.textContent = `ARCHITECTURE // ${proj.title.toUpperCase()}`;
    renderProjectFlowchart(flowEl, proj.title);
  }

  tabsEl.innerHTML = projects
    .map(
      (p, idx) =>
        `<button type="button" class="project-tab ${idx === 0 ? "is-active" : ""}" data-index="${idx}">0${
          idx + 1
        } · ${p.title.split("–")[0].split(" ")[0]}</button>`
    )
    .join("");

  tabsEl.querySelectorAll(".project-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderActiveProject(Number(btn.dataset.index));
    });
  });

  renderActiveProject(0);
}

function populateTimeline(data) {
  const listEl = document.getElementById("timeline-items");
  if (!listEl) return;

  const entries = [];

  (data.education || []).forEach((edu) => {
    entries.push({
      type: "EDUCATION",
      period: edu.period || "Present",
      title: edu.degree,
      org: `${edu.institution}${edu.location ? ` · ${edu.location}` : ""}`,
      desc: (edu.highlights || []).join(" "),
    });
  });

  (data.experience || []).forEach((exp) => {
    entries.push({
      type: "EXPERIENCE",
      period: exp.period || "",
      title: exp.role || exp.title,
      org: exp.company || exp.organization,
      desc: exp.description || "",
    });
  });

  (data.certifications || []).forEach((cert) => {
    entries.push({
      type: "MILESTONE & CERTIFICATION",
      period: cert.year || "Verified",
      title: cert.title,
      org: cert.issuer || "",
      desc: "",
    });
  });

  listEl.innerHTML = entries
    .map(
      (item) => `
      <article class="timeline-card">
        <div class="timeline-meta">
          <span>${item.type}</span>
          <span>${item.period}</span>
        </div>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-org">${item.org}</p>
        ${item.desc ? `<p class="timeline-desc">${item.desc}</p>` : ""}
      </article>
    `
    )
    .join("");
}

function populateBlog(posts = []) {
  const gridEl = document.getElementById("blog-grid");
  if (!gridEl) return;

  if (!posts.length) {
    gridEl.innerHTML = `
      <article class="blog-card">
        <span class="blog-status">Coming Soon</span>
        <h3 class="blog-title">Engineering Notes &amp; Architecture Deep-Dives</h3>
        <p class="blog-summary">Technical articles on Java, Spring Boot, FastAPI, RAG pipelines, and applied ML systems will be published here soon.</p>
      </article>
    `;
    return;
  }

  gridEl.innerHTML = posts
    .map(
      (post) => `
      <article class="blog-card">
        <span class="blog-status">${post.status || "Draft / Coming Soon"}</span>
        <div>
          <h3 class="blog-title">${post.title}</h3>
          <p class="blog-summary" style="margin-top:0.6rem;">${post.summary}</p>
        </div>
      </article>
    `
    )
    .join("");
}

function initContactForm(personal) {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      feedback.textContent = "Please fill in your name, email, and message.";
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      feedback.textContent = "Please enter a valid email address.";
      return;
    }

    const targetEmail = personal?.email || "stevonmachado00@gmail.com";
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    feedback.textContent =
      "Opening your default email client with this message pre-filled.";
    form.reset();
  });
}

function initMobileNav() {
  const toggle = document.getElementById("nav-mobile-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

async function bootstrap() {
  const corridor3D = initCorridor3D();
  const cloudEngine = corridor3D ? null : initCloudAtmosphere();
  initMobileNav();
  initAmbientAudio();
  initAssistant();

  const data = await loadPortfolioData();

  populateTicker(data.skills);
  populateAbout(data);
  const skillsTree = renderSkillsTree(
    document.getElementById("skills-tree-canvas"),
    data.skills
  );
  populateEngineeringLab(data.engineering_lab);
  populateProjects(data.projects);
  populateTimeline(data);
  populateBlog(data.blog);
  initContactForm(data.personal);

  initScrollEngine({ corridor3D, cloudEngine, skillsTree });
}

document.addEventListener("DOMContentLoaded", bootstrap);
