/**
 * Three.js Realistic 3D Cloud Sky & Continuous Architectural Gate Corridor
 * Renders layered white/light-grey volumetric cumulus clouds with sunlit tops,
 * shadowed undersides, soft atmospheric fog, and continuous camera travel.
 */
export function initCorridor3D() {
  const THREE = window.THREE;
  const canvas = document.getElementById("sky-canvas");
  if (!THREE || !canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  // Subtle high-altitude sky haze that preserves crisp gate silhouettes
  scene.fog = new THREE.FogExp2(0x28476e, 0.0058);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    340
  );
  camera.position.set(0, 0.4, 8);

  // Natural Sunlight + Sky Ambient Lighting
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 1.25);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff9f0, 1.65);
  sunLight.position.set(16, 28, 20);
  scene.add(sunLight);

  const portalLight = new THREE.PointLight(0x7dd3fc, 0.5, 48);
  portalLight.position.set(5.6, 0.4, -19.5);
  scene.add(portalLight);

  /**
   * Procedural Multi-Lobe Volumetric Cumulus Cloud Texture
   * Produces realistic sunlit white tops, pearl-grey midtones, and slate-grey undersides.
   */
  function createCumulusTexture(variant = 0) {
    const size = 512;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const seed = variant * 17.3;
    const lobes = [];
    const lobeCount = 28;

    for (let i = 0; i < lobeCount; i++) {
      const t = i / lobeCount;
      const angle = t * Math.PI * 2 + Math.sin(seed + i * 2.1) * 0.7;
      const dist = (i < 8 ? 0.14 : 0.25) * size * (0.45 + 0.55 * Math.abs(Math.cos(seed + i * 1.7)));
      const cx = size * 0.5 + Math.cos(angle) * dist;
      const cy = size * 0.5 + Math.sin(angle) * dist * 0.52;
      const r = size * (0.12 + 0.11 * Math.abs(Math.sin(seed + i * 3.1)));
      lobes.push({ cx, cy, r });
    }

    // Pass 1: Cool slate-grey shadowed underside for sculpted cloud volume
    lobes.forEach((l) => {
      const g = ctx.createRadialGradient(l.cx, l.cy + l.r * 0.22, l.r * 0.08, l.cx, l.cy + l.r * 0.22, l.r * 0.9);
      g.addColorStop(0, "rgba(115, 132, 156, 0.45)");
      g.addColorStop(0.55, "rgba(105, 122, 145, 0.22)");
      g.addColorStop(1, "rgba(105, 122, 145, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.cx, l.cy + l.r * 0.22, l.r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pass 2: Soft pearl-white cloud body
    lobes.forEach((l) => {
      const g = ctx.createRadialGradient(l.cx, l.cy, l.r * 0.08, l.cx, l.cy, l.r * 0.82);
      g.addColorStop(0, "rgba(242, 246, 252, 0.56)");
      g.addColorStop(0.55, "rgba(218, 226, 238, 0.28)");
      g.addColorStop(1, "rgba(218, 226, 238, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.cx, l.cy, l.r * 0.82, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pass 3: Sunlit pure-white upper crowns
    lobes.slice(0, 16).forEach((l) => {
      const g = ctx.createRadialGradient(
        l.cx - l.r * 0.12,
        l.cy - l.r * 0.24,
        l.r * 0.05,
        l.cx,
        l.cy - l.r * 0.14,
        l.r * 0.65
      );
      g.addColorStop(0, "rgba(255, 255, 255, 0.72)");
      g.addColorStop(0.55, "rgba(248, 250, 252, 0.28)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.cx, l.cy - l.r * 0.14, l.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const cloudTextures = [
    createCumulusTexture(0),
    createCumulusTexture(1),
    createCumulusTexture(2),
  ];

  const clouds = [];

  // Layer 1: Dense Cloud Sea Floor (below the corridor)
  for (let i = 0; i < 65; i++) {
    const tex = cloudTextures[i % cloudTextures.length];
    const shade = i % 2 === 0 ? 0xf1f5f9 : 0xdce4ef;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      color: shade,
    });
    const sprite = new THREE.Sprite(mat);
    const x = (Math.random() - 0.5) * 60;
    const y = -6.2 - Math.random() * 3.5;
    const z = 8 - i * 3.8;
    sprite.position.set(x, y, z);
    sprite.scale.set(28 + Math.random() * 16, 13 + Math.random() * 6, 1);
    sprite.userData = { baseX: x, baseY: y, phase: Math.random() * Math.PI * 2, speed: 0.35 };
    scene.add(sprite);
    clouds.push(sprite);
  }

  // Layer 2: Mid-altitude Cumulus Banks flanking the Entry Gate & Corridor (never blocking center gate)
  for (let i = 0; i < 105; i++) {
    const tex = cloudTextures[i % cloudTextures.length];
    const tint = i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0xe6edf5 : 0xc5d0de;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72 + Math.random() * 0.22,
      depthWrite: false,
      color: tint,
    });
    const sprite = new THREE.Sprite(mat);
    const z = -6 - i * 2.1;
    const side = i % 2 === 0 ? 1 : -1;
    const x = 5.6 + side * (11.5 + Math.random() * 18);
    const y = -3.5 + Math.random() * 8.5;
    const scale = 13 + Math.random() * 14;

    sprite.position.set(x, y, z);
    sprite.scale.set(scale * 1.55, scale * 0.8, 1);
    sprite.userData = {
      baseX: x,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      speed: 0.55 + Math.random() * 0.4,
    };
    scene.add(sprite);
    clouds.push(sprite);
  }

  // Layer 3: Upper Sky & Distant Horizon Clouds
  for (let i = 0; i < 40; i++) {
    const tex = cloudTextures[i % cloudTextures.length];
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.42 + Math.random() * 0.18,
      depthWrite: false,
      color: 0xf8fafc,
    });
    const sprite = new THREE.Sprite(mat);
    const x = (Math.random() - 0.5) * 68;
    const y = 9.5 + Math.random() * 7;
    const z = -12 - i * 5.2;
    sprite.position.set(x, y, z);
    sprite.scale.set(28, 12, 1);
    sprite.userData = { baseX: x, baseY: y, phase: Math.random() * Math.PI * 2, speed: 0.25 };
    scene.add(sprite);
    clouds.push(sprite);
  }

  // Shared Smooth Architectural Materials
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x263b59,
    emissive: 0x14243b,
    roughness: 0.45,
    metalness: 0.35,
  });

  // Procedural Smooth Champagne-Gold Gradient Texture (matching reference video)
  function createChampagneGoldTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, "#efe4ca");
    grad.addColorStop(0.28, "#d7c299");
    grad.addColorStop(0.55, "#bfa77b");
    grad.addColorStop(0.8, "#d9c6a0");
    grad.addColorStop(1.0, "#f2e8d2");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const champagneTex = createChampagneGoldTexture();

  const goldBezelMat = new THREE.MeshStandardMaterial({
    map: champagneTex,
    emissiveMap: champagneTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.48,
    roughness: 0.38,
    metalness: 0.32,
  });

  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x1b2f4d,
    emissive: 0x0f1e36,
    roughness: 0.38,
    metalness: 0.42,
  });

  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0xdbe6f2,
    emissive: 0x223854,
    emissiveIntensity: 0.25,
    roughness: 0.5,
    metalness: 0.15,
    transparent: true,
    opacity: 0.28,
  });

  // Helper: Create a smoothly rounded arch shape with inner cutout
  function createRoundedArchGeometry(outerW, outerH, thickness, radius, depth) {
    const shape = new THREE.Shape();
    const hw = outerW / 2;
    const hh = outerH / 2;
    const r = Math.min(radius, hw - 0.1);

    shape.moveTo(-hw, -hh);
    shape.lineTo(-hw, hh - r);
    shape.quadraticCurveTo(-hw, hh, -hw + r, hh);
    shape.lineTo(hw - r, hh);
    shape.quadraticCurveTo(hw, hh, hw, hh - r);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw - thickness, -hh);

    const ihw = hw - thickness;
    const ihh = hh - thickness;
    const ir = Math.max(0.2, r - thickness * 0.65);
    shape.lineTo(ihw, ihh - ir);
    shape.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
    shape.lineTo(-ihw + ir, ihh);
    shape.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
    shape.lineTo(-ihw, -hh);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
      curveSegments: 18,
    });
  }

  const archBodyGeo = createRoundedArchGeometry(9.0, 8.6, 0.72, 1.85, 0.8);
  const archBezelGeo = createRoundedArchGeometry(9.35, 8.95, 0.22, 2.0, 0.96);

  function buildArch(zPos, xOffset = 0, scale = 1) {
    const group = new THREE.Group();
    group.position.set(xOffset, 0.2, zPos);
    group.scale.setScalar(scale);

    const body = new THREE.Mesh(archBodyGeo, frameMat);
    body.position.z = -0.4;

    const bezel = new THREE.Mesh(archBezelGeo, goldBezelMat);
    bezel.position.z = -0.48;

    group.add(body, bezel);
    scene.add(group);
    return group;
  }

  // MONUMENTAL ENTRY GATE (Smooth Rounded Arch + Champagne-Gold Bezel)
  const gateX = 5.6;
  const gateZ = -17.5;
  const entryGate = buildArch(gateZ, gateX, 1.08);

  const doorGeo = new THREE.BoxGeometry(3.75, 7.6, 0.24);
  const leftDoor = new THREE.Mesh(doorGeo, doorMat);
  leftDoor.position.set(-1.88, -0.1, 0);
  const rightDoor = new THREE.Mesh(doorGeo, doorMat);
  rightDoor.position.set(1.88, -0.1, 0);

  const seamGeo = new THREE.BoxGeometry(0.08, 7.4, 0.3);
  const seamL = new THREE.Mesh(seamGeo, goldBezelMat);
  seamL.position.set(1.84, 0, 0);
  leftDoor.add(seamL);

  const seamR = new THREE.Mesh(seamGeo, goldBezelMat);
  seamR.position.set(-1.84, 0, 0);
  rightDoor.add(seamR);

  const interiorGlowMat = new THREE.MeshBasicMaterial({
    color: 0xe6f3ff,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const interiorGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.8), interiorGlowMat);
  interiorGlow.position.set(0, -0.1, -0.45);

  entryGate.add(leftDoor, rightDoor, interiorGlow);

  // CONNECTED ROUNDED CORRIDOR ARCHES & ALTERNATING FREESTANDING BANNERS
  const chamberSpecs = [
    { z: -42, side: -1 },
    { z: -72, side: 1 },
    { z: -104, side: -1 },
    { z: -136, side: 1 },
    { z: -164, side: -1 },
    { z: -190, side: 1 },
  ];

  const bannerGeo = new THREE.BoxGeometry(2.8, 5.4, 0.12);
  const bannerBaseGeo = new THREE.BoxGeometry(2.9, 0.14, 0.24);

  chamberSpecs.forEach((spec) => {
    buildArch(spec.z, gateX, 1.12);

    const bannerGroup = new THREE.Group();
    bannerGroup.position.set(gateX + spec.side * 3.4, -0.35, spec.z - 8);
    bannerGroup.rotation.y = -spec.side * 0.24;

    const panel = new THREE.Mesh(bannerGeo, bannerMat);
    const baseTrim = new THREE.Mesh(bannerBaseGeo, goldBezelMat);
    baseTrim.position.y = -2.72;

    bannerGroup.add(panel, baseTrim);
    scene.add(bannerGroup);
  });

  const railGeo = new THREE.BoxGeometry(0.08, 0.08, 200);
  const railMat = new THREE.MeshBasicMaterial({
    color: 0xd7c299,
    transparent: true,
    opacity: 0.42,
  });
  const railL = new THREE.Mesh(railGeo, railMat);
  railL.position.set(gateX - 4.0, -3.95, -112);
  const railR = new THREE.Mesh(railGeo, railMat);
  railR.position.set(gateX + 4.0, -3.95, -112);
  scene.add(railL, railR);

  // FINAL EXIT GATE
  const exitGate = buildArch(-212, gateX, 1.25);

  let rafId = null;

  // Alternating Left -> Right -> Left -> Right Camera Weave Targets
  const CAMERA_STOPS = [
    { p: 0.00, x: 0.0, yaw: 0.0, roll: 0.0 },
    { p: 0.14, x: gateX, yaw: 0.0, roll: 0.0 },
    { p: 0.24, x: gateX - 1.15, yaw: 0.11, roll: 0.014 },
    { p: 0.41, x: gateX + 1.15, yaw: -0.11, roll: -0.014 },
    { p: 0.57, x: gateX - 1.15, yaw: 0.11, roll: 0.014 },
    { p: 0.72, x: gateX + 1.15, yaw: -0.11, roll: -0.014 },
    { p: 0.84, x: gateX - 1.0, yaw: 0.09, roll: 0.012 },
    { p: 0.93, x: gateX + 1.0, yaw: -0.09, roll: -0.012 },
    { p: 1.00, x: gateX, yaw: 0.0, roll: 0.0 },
  ];

  function sampleCameraWeave(p) {
    if (p <= CAMERA_STOPS[0].p) return CAMERA_STOPS[0];
    const last = CAMERA_STOPS[CAMERA_STOPS.length - 1];
    if (p >= last.p) return last;

    for (let i = 0; i < CAMERA_STOPS.length - 1; i++) {
      const a = CAMERA_STOPS[i];
      const b = CAMERA_STOPS[i + 1];
      if (p >= a.p && p <= b.p) {
        const t = (p - a.p) / (b.p - a.p);
        const s = t * t * (3 - 2 * t);
        return {
          x: a.x + (b.x - a.x) * s,
          yaw: a.yaw + (b.yaw - a.yaw) * s,
          roll: a.roll + (b.roll - a.roll) * s,
        };
      }
    }
    return last;
  }

  function applyProgress(p) {
    const clamped = Math.max(0, Math.min(1, p));
    camera.position.z = 8 - clamped * 232;

    const weave = sampleCameraWeave(clamped);
    camera.position.x = weave.x;
    camera.rotation.y = weave.yaw;
    camera.rotation.z = weave.roll;

    let pitch = 0;
    if (clamped > 0.94) {
      const exitT = Math.min(1, (clamped - 0.94) / 0.06);
      pitch = exitT * 0.035;
    }
    camera.rotation.x = pitch;

    const openT = Math.max(0, Math.min(1, (clamped - 0.02) / 0.11));
    const easedOpen = 1 - Math.pow(1 - openT, 3);
    leftDoor.position.x = -1.88 - easedOpen * 4.3;
    rightDoor.position.x = 1.88 + easedOpen * 4.3;

    const lightSurge = Math.sin(Math.min(1, clamped / 0.22) * Math.PI);
    portalLight.intensity = 0.6 + lightSurge * 5.2;
    interiorGlowMat.opacity = 0.14 + lightSurge * 0.55;
    interiorGlow.visible = clamped < 0.22;

    const exitApproach = Math.max(0, (clamped - 0.88) / 0.12);
    exitGate.rotation.z = exitApproach * 0.02;
  }

  function animate(time) {
    const t = (time || 0) * 0.001;
    if (!prefersReduced) {
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.position.x = c.userData.baseX + Math.sin(t * 0.14 * c.userData.speed + c.userData.phase) * 1.8;
        c.position.y = c.userData.baseY + Math.cos(t * 0.11 * c.userData.speed + c.userData.phase) * 0.45;
      }
    }

    renderer.render(scene, camera);
    if (!prefersReduced) {
      rafId = requestAnimationFrame(animate);
    }
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReduced) renderer.render(scene, camera);
  });

  applyProgress(0);
  animate(0);

  return {
    setProgress: applyProgress,
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    },
  };
}
