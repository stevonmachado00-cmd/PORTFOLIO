/**
 * Atmospheric Sky & Cloud Field Renderer
 * Creates soft, drifting futuristic cloud formations and subtle light depth.
 */
export function initCloudAtmosphere() {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return { setScrollDepth: () => {} };

  const ctx = canvas.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let scrollDepth = 0;
  let rafId = null;

  const clouds = [];
  const mistWisps = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedClouds() {
    clouds.length = 0;
    mistWisps.length = 0;

    const cloudCount = width < 768 ? 10 : 18;
    for (let i = 0; i < cloudCount; i++) {
      clouds.push({
        x: Math.random() * width * 1.4 - width * 0.2,
        y: Math.random() * height,
        radiusX: 220 + Math.random() * 340,
        radiusY: 70 + Math.random() * 130,
        vx: (0.08 + Math.random() * 0.18) * (Math.random() > 0.5 ? 1 : -1),
        vy: (Math.random() - 0.5) * 0.04,
        alpha: 0.03 + Math.random() * 0.055,
        hue: Math.random() > 0.35 ? "139, 228, 255" : "56, 189, 248",
        depth: 0.3 + Math.random() * 0.9,
      });
    }

    const wispCount = width < 768 ? 18 : 36;
    for (let i = 0; i < wispCount; i++) {
      mistWisps.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.2,
        vy: -0.08 - Math.random() * 0.16,
        alpha: 0.12 + Math.random() * 0.28,
      });
    }
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, width, height);

    // Subtle atmospheric horizon band that shifts slightly with scroll depth
    const horizonY = height * (0.34 - scrollDepth * 0.14);
    const skyGlow = ctx.createRadialGradient(
      width * 0.56,
      horizonY,
      20,
      width * 0.56,
      horizonY,
      Math.max(width, height) * 0.72
    );
    skyGlow.addColorStop(0, "rgba(56, 189, 248, 0.13)");
    skyGlow.addColorStop(0.45, "rgba(19, 49, 97, 0.16)");
    skyGlow.addColorStop(1, "rgba(3, 8, 18, 0)");
    ctx.fillStyle = skyGlow;
    ctx.fillRect(0, 0, width, height);

    // Soft drifting cloud banks
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (!prefersReduced) {
        c.x += c.vx;
        c.y += c.vy + Math.sin(time * 0.00025 + i) * 0.03;
      }

      if (c.x - c.radiusX > width + 180) c.x = -c.radiusX - 160;
      if (c.x + c.radiusX < -180) c.x = width + c.radiusX + 160;
      if (c.y - c.radiusY > height + 120) c.y = -c.radiusY;
      if (c.y + c.radiusY < -120) c.y = height + c.radiusY;

      const parallaxY = c.y - scrollDepth * 90 * c.depth;
      const wrappedY = ((parallaxY % (height + 300)) + (height + 300)) % (height + 300) - 150;

      ctx.save();
      ctx.translate(c.x, wrappedY);
      ctx.scale(1, c.radiusY / c.radiusX);

      const grad = ctx.createRadialGradient(0, 0, c.radiusX * 0.08, 0, 0, c.radiusX);
      grad.addColorStop(0, `rgba(${c.hue}, ${c.alpha * 1.45})`);
      grad.addColorStop(0.45, `rgba(${c.hue}, ${c.alpha * 0.7})`);
      grad.addColorStop(1, `rgba(${c.hue}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, c.radiusX, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle high-altitude atmospheric motes
    for (let i = 0; i < mistWisps.length; i++) {
      const m = mistWisps[i];
      if (!prefersReduced) {
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
      }
      ctx.fillStyle = `rgba(186, 239, 255, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  resize();
  seedClouds();
  drawFrame(0);

  window.addEventListener("resize", () => {
    resize();
    seedClouds();
    if (prefersReduced) drawFrame(0);
  });

  return {
    setScrollDepth(depth) {
      scrollDepth = Math.max(0, Math.min(1, depth));
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}
