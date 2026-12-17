/**
 * GSAP + ScrollTrigger + Lenis Continuous 3D Corridor Engine
 * Synchronizes the Three.js 3D camera & gate opening with 2.5D HTML chamber travel.
 */
const CHAMBERS = [
  { id: "home", label: "00 // ENTRY GATE", enter: 0, settleA: 0, settleB: 0.02, exit: 0.12, tiltDir: 1 },
  { id: "about", label: "01 // ABOUT ME", enter: 0.14, settleA: 0.20, settleB: 0.28, exit: 0.34, tiltDir: -1 },
  { id: "skills", label: "02 // SKILLS & LAB", enter: 0.32, settleA: 0.37, settleB: 0.45, exit: 0.50, tiltDir: 1 },
  { id: "projects", label: "03 // PROJECTS", enter: 0.48, settleA: 0.53, settleB: 0.61, exit: 0.66, tiltDir: -1 },
  { id: "experience", label: "04 // TIMELINE", enter: 0.64, settleA: 0.69, settleB: 0.76, exit: 0.80, tiltDir: 1 },
  { id: "blog", label: "05 // WRITING", enter: 0.78, settleA: 0.82, settleB: 0.87, exit: 0.90, tiltDir: -1 },
  { id: "contact", label: "06 // CONTACT", enter: 0.88, settleA: 0.91, settleB: 0.95, exit: 0.975, tiltDir: 1 },
  { id: "exit-gate", label: "07 // DESTINATION", enter: 0.955, settleA: 0.975, settleB: 1.0, exit: 1.02, tiltDir: 0 },
];

export function initScrollEngine({ corridor3D, cloudEngine, skillsTree }) {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const topNav = document.getElementById("top-nav");
  const hudLabel = document.getElementById("hud-stage-label");
  const hudFill = document.getElementById("hud-fill");
  const timelineFill = document.getElementById("timeline-rail-fill");
  const navLinks = document.querySelectorAll(
    ".nav-link[href^='#'], .nav-contact-link[href^='#'], .nav-brand[href^='#'], .footer-top-btn, .hero-actions a[href^='#'], .footer-link-item[href^='#']"
  );

  let lenis = null;

  if (!prefersReduced && Lenis && gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  function setActiveUI(id, label) {
    if (hudLabel && label) hudLabel.textContent = label;
    document.querySelectorAll(".nav-link").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
    });
  }

  // Direct Navigation (maps chamber ID to exact scroll progress on desktop)
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) return;
      const hashId = targetId.slice(1);
      const track = document.getElementById("corridor-track");
      const isDesktop = window.innerWidth >= 981 && !prefersReduced;
      const chamber = CHAMBERS.find((c) => c.id === hashId);

      e.preventDefault();
      document.getElementById("nav-links")?.classList.remove("is-open");

      if (isDesktop && track && chamber) {
        const trackTop = track.offsetTop;
        const maxTrackScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        const targetProgress =
          chamber.id === "home" ? 0 : (chamber.settleA + chamber.settleB) * 0.5;
        const targetY = trackTop + targetProgress * maxTrackScroll;

        if (lenis) {
          lenis.scrollTo(targetY, { duration: 1.35 });
        } else {
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
        return;
      }

      const targetEl = document.getElementById(hashId);
      if (targetEl) {
        if (lenis) lenis.scrollTo(targetEl, { duration: 1.1 });
        else targetEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      }
    });
  });

  // Global HUD & Navbar scroll listener
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      topNav?.classList.toggle("is-scrolled", y > 32);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const docProgress = Math.min(1, Math.max(0, y / maxScroll));
      if (hudFill) hudFill.style.height = `${(docProgress * 100).toFixed(1)}%`;
      cloudEngine?.setScrollDepth(docProgress);
    },
    { passive: true }
  );

  if (!gsap || !ScrollTrigger || prefersReduced) {
    skillsTree?.animateIn();
    return;
  }

  // Initial Hero Entrance Reveal
  const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTl
    .from(".hero-name-line > span", { yPercent: 115, duration: 0.9, stagger: 0.12 })
    .from(".hero-kicker", { opacity: 0, y: 14, duration: 0.5 }, "-=0.65")
    .from(".hero-role", { opacity: 0, y: 16, duration: 0.55 }, "-=0.45")
    .from(".hero-intro", { opacity: 0, y: 18, duration: 0.6 }, "-=0.4")
    .from(".hero-actions", { opacity: 0, y: 16, duration: 0.55 }, "-=0.4");

  const mm = gsap.matchMedia();
  let treeAnimated = false;

  // Desktop: Continuous 3D Corridor Camera & Chamber Staging
  mm.add("(min-width: 981px)", () => {
    const chamberEls = CHAMBERS.map((c) => ({
      ...c,
      el: document.getElementById(c.id),
    })).filter((c) => c.el);

    function updateChambers(p) {
      corridor3D?.setProgress(p);

      let activeChamber = chamberEls[0];
      let maxOpacity = -1;

      for (let i = 0; i < chamberEls.length; i++) {
        const c = chamberEls[i];
        let opacity = 0;
        let scale = 0.72;
        let rotateY = 0;
        let translateX = 0;
        let blur = 0;

        if (c.id === "home") {
          if (p <= c.settleB) {
            opacity = 1;
            scale = 1;
          } else if (p < c.exit) {
            const t = (p - c.settleB) / (c.exit - c.settleB);
            opacity = 1 - t;
            scale = 1 + t * 0.22;
            rotateY = t * 5.5;
            translateX = -t * 36;
            blur = t * 6;
          }
        } else {
          if (p >= c.enter && p < c.settleA) {
            const t = (p - c.enter) / (c.settleA - c.enter);
            const eased = 1 - Math.pow(1 - t, 2.5);
            opacity = eased;
            scale = 0.72 + eased * 0.28;
            rotateY = (1 - eased) * (-c.tiltDir * 5.5);
            translateX = (1 - eased) * (c.tiltDir * 42);
            blur = (1 - eased) * 7;
          } else if (p >= c.settleA && p <= c.settleB) {
            opacity = 1;
            scale = 1;
            rotateY = 0;
            translateX = 0;
            blur = 0;
          } else if (p > c.settleB && p < c.exit) {
            const t = (p - c.settleB) / (c.exit - c.settleB);
            opacity = 1 - t;
            scale = 1 + t * 0.18;
            rotateY = t * (c.tiltDir * 5.5);
            translateX = -t * (c.tiltDir * 38);
            blur = t * 6;
          }
        }

        c.el.style.opacity = opacity.toFixed(3);
        c.el.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
        if (opacity >= 0.99 && rotateY === 0 && translateX === 0 && scale === 1) {
          c.el.style.transform = "none";
        } else {
          c.el.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
        }
        c.el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";

        if (opacity > maxOpacity) {
          maxOpacity = opacity;
          activeChamber = c;
        }

        if (c.id === "skills" && opacity > 0.05 && !treeAnimated) {
          treeAnimated = true;
          skillsTree?.animateIn();
        }

        if (c.id === "experience" && timelineFill) {
          const expT = Math.max(0, Math.min(1, (p - c.enter) / (c.settleB - c.enter)));
          timelineFill.style.height = `${(expT * 100).toFixed(1)}%`;
        }
      }

      chamberEls.forEach((c) => {
        c.el.classList.toggle("is-chamber-active", c === activeChamber);
      });

      if (activeChamber) {
        setActiveUI(activeChamber.id, activeChamber.label);
      }
    }

    ScrollTrigger.create({
      trigger: "#corridor-track",
      start: "top top",
      end: "bottom bottom",
      pin: "#corridor-viewport",
      pinSpacing: false,
      scrub: true,
      onUpdate: (self) => updateChambers(self.progress),
    });

    updateChambers(0);
  });

  // Mobile: Clean vertical flow with 3D cloud depth
  mm.add("(max-width: 980px)", () => {
    document.querySelectorAll(".corridor-stage, .exit-stage").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.filter = "none";
    });

    ScrollTrigger.create({
      trigger: "#corridor-track",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => corridor3D?.setProgress(self.progress),
    });

    ScrollTrigger.create({
      trigger: "#skills",
      start: "top 85%",
      once: true,
      onEnter: () => {
        if (!treeAnimated) {
          treeAnimated = true;
          skillsTree?.animateIn();
        }
      },
    });

    if (timelineFill) {
      gsap.to(timelineFill, {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: "#experience .timeline-wrap",
          start: "top 75%",
          end: "bottom 75%",
          scrub: true,
        },
      });
    }
  });
}
