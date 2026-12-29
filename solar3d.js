/**
 * SANJEEV.STACK — Interactive 3D Space Solar System (acheivement.html)
 * Turns Sanjeev's Skills & Achievements into a real Three.js WebGL galaxy:
 *  - Animated GLSL plasma Sun ("Python • 95%")
 *  - 6 procedurally textured orbiting 3D Skill Planets with rings & moons
 *  - Luminous tilted orbital rings, twinkling multi-layer starfield, nebulae,
 *    asteroid belt & occasional shooting stars
 *  - Drag to orbit 360°, wheel to zoom, hover/click planets to fly close!
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('solar-canvas');
  if (!canvas) return;

  // Skill Solar System Data (preserves every original skill & percentage!)
  const SKILLS = [
    { id: 'python', name: 'Python',      percent: 95, desc: 'Core language for scalable backends, automation & AI systems', icon: 'image/profile/python.png',         isSun: true },
    { id: 'cicd',   name: 'CI / CD',     percent: 90, desc: 'GitHub Actions automated build, test & deploy pipelines',      icon: 'image/profile/GitHub Actions.png', radius: 11.5, size: 1.45, speed: 0.36, tilt: 0.14, colorA: '#0284c7', colorB: '#38bdf8', colorC: '#e0f2fe', hasRing: true,  ringCol: '#7dd3fc' },
    { id: 'nginx',  name: 'NGINX',       percent: 90, desc: 'High-performance reverse proxy, SSL & load balancing',         icon: 'image/profile/NGINX.png',          radius: 16.5, size: 1.38, speed: 0.27, tilt: -0.1, colorA: '#065f46', colorB: '#10b981', colorC: '#6ee7b7', hasMoon: true },
    { id: 'pip',    name: 'Pip Package', percent: 85, desc: 'Reusable modular Python packages & distribution',              icon: 'image/profile/python.png',         radius: 21.8, size: 1.25, speed: 0.21, tilt: 0.19, colorA: '#92400e', colorB: '#f59e0b', colorC: '#fde68a', hasRing: true,  ringCol: '#fcd34d' },
    { id: 'alexa',  name: 'Alexa AI',    percent: 85, desc: 'Voice skills integrated with Groq AI & smart home APIs',       icon: 'image/profile/alexa.png',          radius: 27.0, size: 1.18, speed: 0.17, tilt: -0.16, colorA: '#1e3a8a', colorB: '#3b82f6', colorC: '#93c5fd', hasMoon: true },
    { id: 'ai',     name: 'AI / LLM',    percent: 85, desc: 'Gemini, Whisper, Ollama, DeepFace & intelligent workflows',    icon: 'image/profile/ai.png',             radius: 32.8, size: 1.62, speed: 0.13, tilt: 0.11, colorA: '#4c1d95', colorB: '#a855f7', colorC: '#f0abfc', hasRing: true,  ringCol: '#d8b4fe', hasMoon: true },
    { id: 'ocr',    name: 'AI OCR',      percent: 85, desc: 'Vertical text recognition pipelines on shipping containers',   icon: 'image/profile/ocr.png',            radius: 39.0, size: 1.15, speed: 0.1,  tilt: -0.12, colorA: '#831843', colorB: '#ec4899', colorC: '#fbcfe8' }
  ];

  // =========================================================================
  // 1. SCENE, CAMERA & RENDERER
  // =========================================================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02040a);
  scene.fog = new THREE.FogExp2(0x02040a, 0.0028);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 600);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  // Lighting from central Sun + soft galactic rim
  scene.add(new THREE.AmbientLight(0x1f2a4a, 0.65));
  const sunLight = new THREE.PointLight(0xfff1cc, 3.2, 160, 1.1);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);
  const rimLight = new THREE.DirectionalLight(0x6366f1, 0.55);
  rimLight.position.set(-40, 30, -50);
  scene.add(rimLight);

  // =========================================================================
  // 2. PROCEDURAL TEXTURES (Glow Sprites, Gas/Rocky Planets, Nebula Clouds)
  // =========================================================================
  function makeGlowTexture(inner, mid, outer) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function makePlanetTexture(colorA, colorB, colorC, seed) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.3, colorB);
    grad.addColorStop(0.55, colorC);
    grad.addColorStop(0.8, colorB);
    grad.addColorStop(1, colorA);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Swirling atmospheric cloud bands
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.fillStyle = i % 2 === 0 ? colorC : colorA;
      ctx.globalAlpha = 0.08 + (Math.sin(i * 1.7 + seed) * 0.5 + 0.5) * 0.14;
      ctx.fillRect(0, y, 512, 3 + (i % 5) * 2.5);
    }

    // Subtle organic storm ovals / craters
    for (let i = 0; i < 18; i++) {
      const x = ((i * 89 + seed * 37) % 480) + 16;
      const y = ((i * 53 + seed * 29) % 210) + 22;
      const rx = 14 + (i % 4) * 9;
      const ry = 6 + (i % 3) * 4;
      ctx.fillStyle = i % 2 === 0 ? colorC : '#050814';
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function makeRingTexture(hex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 16;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const t = x / 256;
      const band = Math.sin(t * 48) * 0.5 + 0.5;
      const edge = Math.sin(t * Math.PI);
      const alpha = edge * (0.28 + band * 0.52);
      ctx.fillStyle = hex;
      ctx.globalAlpha = alpha;
      ctx.fillRect(x, 0, 1, 16);
    }
    return new THREE.CanvasTexture(c);
  }

  // =========================================================================
  // 3. DEEP COSMIC STARFIELD, NEBULA CLOUDS & SHOOTING STARS
  // =========================================================================
  const starCount = 2400;
  const starPos = new Float32Array(starCount * 3);
  const starCols = new Float32Array(starCount * 3);
  const cWhite = new THREE.Color(0xf8fafc);
  const cBlue = new THREE.Color(0x93c5fd);
  const cGold = new THREE.Color(0xfde68a);
  const cViolet = new THREE.Color(0xd8b4fe);

  for (let i = 0; i < starCount; i++) {
    const r = 95 + Math.random() * 240;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const pick = i % 10;
    const col = pick < 5 ? cWhite : pick < 7 ? cBlue : pick < 9 ? cGold : cViolet;
    starCols[i * 3]     = col.r;
    starCols[i * 3 + 1] = col.g;
    starCols[i * 3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCols, 3));
  const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.9,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false
  }));
  scene.add(starField);

  // Subtle translucent nebula clouds in deep background
  const nebulaConfigs = [
    { pos: [-75, 22, -135], size: 115, col: 'rgba(99, 102, 241, 0.22)' },
    { pos: [85, -18, -145], size: 125, col: 'rgba(14, 165, 233, 0.18)' },
    { pos: [0, 48, -165],   size: 135, col: 'rgba(168, 85, 247, 0.16)' }
  ];
  nebulaConfigs.forEach((n) => {
    const tex = makeGlowTexture(n.col, n.col.replace(/[\d.]+\)$/, '0.07)'), 'rgba(0,0,0,0)');
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.position.set(...n.pos);
    sp.scale.set(n.size, n.size * 0.72, 1);
    scene.add(sp);
  });

  // Asteroid Belt between Pip & Alexa orbits
  const beltGroup = new THREE.Group();
  const astGeo = new THREE.DodecahedronGeometry(0.18, 0);
  const astMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.35 });
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2 + Math.random() * 0.1;
    const r = 23.8 + Math.random() * 1.9;
    const m = new THREE.Mesh(astGeo, astMat);
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.2, Math.sin(a) * r);
    const s = 0.5 + Math.random() * 1.3;
    m.scale.set(s, s * 0.75, s);
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    beltGroup.add(m);
  }
  scene.add(beltGroup);

  // Shooting star streak
  const shootGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-14, -4, 0)
  ]);
  const shootMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0 });
  const shootingStar = new THREE.Line(shootGeo, shootMat);
  scene.add(shootingStar);
  let shootTimer = 3.5;
  let shootProgress = -1;
  const shootStart = new THREE.Vector3();

  // =========================================================================
  // 4. CENTRAL ANIMATED PLASMA SUN (PYTHON • 95%)
  // =========================================================================
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        float n = sin(vPos.x * 2.2 + uTime * 1.4) * cos(vPos.y * 2.2 - uTime * 1.1) * sin(vPos.z * 2.2 + uTime * 0.9);
        float n2 = cos(vPos.x * 4.5 - uTime * 2.0 + vPos.z * 3.8) * 0.35;
        float heat = clamp(0.5 + 0.5 * (n + n2), 0.0, 1.0);
        vec3 col = mix(vec3(0.95, 0.38, 0.05), vec3(1.0, 0.88, 0.35), heat);
        col = mix(col, vec3(1.0, 0.98, 0.82), pow(heat, 3.0) * 0.6);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(4.2, 48, 48), sunMat);
  sunMesh.userData = { skill: SKILLS[0] };
  scene.add(sunMesh);

  // Soft golden solar corona glow sprite
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(255, 240, 180, 0.95)', 'rgba(251, 146, 60, 0.35)', 'rgba(0,0,0,0)'),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  corona.scale.set(20, 20, 1);
  scene.add(corona);

  // =========================================================================
  // 5. ORBITING 3D SKILL PLANETS, RINGS, MOONS & LABELS
  // =========================================================================
  const interactives = [sunMesh];
  const planets = [];
  const texLoader = new THREE.TextureLoader();

  function makeLabelSprite(name, percent, accent) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 72;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(4, 10, 22, 0.78)';
    ctx.fillRect(10, 8, 236, 56);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 8, 236, 56);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px "Space Grotesk", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, 128, 35);
    ctx.fillStyle = accent;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(`${percent}%`, 128, 55);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sp.scale.set(5.4, 1.5, 1);
    return sp;
  }

  SKILLS.slice(1).forEach((sk, idx) => {
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.x = sk.tilt;
    orbitGroup.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.06;

    // Luminous orbital ring path
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(sk.colorB),
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    const orbitRing = new THREE.Mesh(new THREE.RingGeometry(sk.radius - 0.06, sk.radius + 0.06, 128), orbitRingMat);
    orbitRing.rotation.x = -Math.PI / 2;
    orbitGroup.add(orbitRing);

    // Planet body with procedural swirling surface texture
    const pGeo = new THREE.SphereGeometry(sk.size, 36, 36);
    const pMat = new THREE.MeshStandardMaterial({
      map: makePlanetTexture(sk.colorA, sk.colorB, sk.colorC, idx + 1),
      roughness: 0.58,
      metalness: 0.14
    });
    const planetMesh = new THREE.Mesh(pGeo, pMat);
    planetMesh.userData = { skill: sk };

    const holder = new THREE.Group();
    holder.add(planetMesh);

    // Subtle atmospheric Fresnel glow halo sprite
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,255,255,0.45)', sk.colorB + '55', 'rgba(0,0,0,0)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    halo.scale.set(sk.size * 3.8, sk.size * 3.8, 1);
    holder.add(halo);

    // Optional planetary ring (Saturn-style!)
    if (sk.hasRing) {
      const rMesh = new THREE.Mesh(
        new THREE.RingGeometry(sk.size * 1.45, sk.size * 2.35, 64),
        new THREE.MeshBasicMaterial({
          map: makeRingTexture(sk.ringCol || sk.colorC),
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      rMesh.rotation.x = Math.PI / 2.3;
      holder.add(rMesh);
    }

    // Optional orbiting mini moon
    let moon = null;
    if (sk.hasMoon) {
      moon = new THREE.Mesh(
        new THREE.SphereGeometry(sk.size * 0.22, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
      );
      holder.add(moon);
    }

    // Floating crisp name + % label right above the planet
    const label = makeLabelSprite(sk.name, sk.percent, sk.colorB);
    label.position.y = sk.size + 1.5;
    holder.add(label);

    orbitGroup.add(holder);
    scene.add(orbitGroup);

    interactives.push(planetMesh);
    planets.push({
      skill: sk,
      holder,
      mesh: planetMesh,
      orbitRingMat,
      moon,
      angle: idx * 1.15 + 0.5
    });
  });

  // =========================================================================
  // 6. INTERACTIVE CAMERA ORBIT, ZOOM, FOCUS FLY-TO & UI WIRING
  // =========================================================================
  let paused = false;
  let camTheta = 0.25;
  let camPhi = 1.08;
  let camDist = 66;
  const targetLook = new THREE.Vector3(0, 0, 0);
  const currentLook = new THREE.Vector3(0, 0, 0);
  let focusObj = null; // null = full solar system, or planet holder / sunMesh

  let dragging = false;
  let lastX = 0, lastY = 0;
  let dragDist = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragDist = 0;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  const tooltip = document.getElementById('planetTooltip');
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredSkill = null;

  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX;
      lastY = e.clientY;
      camTheta -= dx * 0.0055;
      camPhi = Math.max(0.28, Math.min(Math.PI / 2 - 0.06, camPhi - dy * 0.005));
    }

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(interactives, false);
    if (hits.length > 0 && e.target === canvas) {
      const sk = hits[0].object.userData.skill;
      hoveredSkill = sk;
      canvas.style.cursor = 'pointer';
      if (tooltip) {
        tooltip.innerHTML = `<strong>${sk.name}</strong><span class="tt-pct">${sk.percent}%</span><p>${sk.desc}</p>`;
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY}px`;
        tooltip.classList.add('visible');
      }
    } else {
      hoveredSkill = null;
      canvas.style.cursor = dragging ? 'grabbing' : 'grab';
      if (tooltip) tooltip.classList.remove('visible');
    }
  }, { passive: true });

  canvas.addEventListener('click', () => {
    if (dragDist > 6 || !hoveredSkill) return;
    focusSkill(hoveredSkill.id);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camDist = Math.max(11, Math.min(110, camDist + e.deltaY * 0.055));
  }, { passive: false });

  // Populate sleek Skill Planet List HUD
  const listEl = document.getElementById('planetList');
  const detailEl = document.getElementById('skillDetailCard');

  function showDetail(sk) {
    if (!detailEl) return;
    if (!sk) { detailEl.classList.remove('visible'); return; }
    detailEl.innerHTML = `
      <div class="sd-head">
        <img src="${sk.icon}" alt="${sk.name}">
        <div>
          <h3>${sk.name}</h3>
          <span class="sd-pct">${sk.percent}% Mastery</span>
        </div>
        <button type="button" class="sd-close" id="sdCloseBtn" aria-label="Reset view">&times;</button>
      </div>
      <div class="sd-bar"><div class="sd-fill" style="width:${sk.percent}%;background:${sk.colorB || '#f59e0b'}"></div></div>
      <p class="sd-desc">${sk.desc}</p>
    `;
    detailEl.classList.add('visible');
    detailEl.querySelector('#sdCloseBtn').addEventListener('click', resetView);
  }

  function focusSkill(skillId) {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (!sk) return;
    if (sk.isSun) {
      focusObj = sunMesh;
      camDist = 18;
    } else {
      const p = planets.find((pl) => pl.skill.id === skillId);
      focusObj = p ? p.holder : null;
      camDist = 12;
    }
    showDetail(sk);
    document.querySelectorAll('.planet-row').forEach((r) => r.classList.toggle('active', r.dataset.id === skillId));
  }

  function resetView() {
    focusObj = null;
    camDist = 66;
    camPhi = 1.08;
    targetLook.set(0, 0, 0);
    showDetail(null);
    document.querySelectorAll('.planet-row').forEach((r) => r.classList.remove('active'));
  }

  if (listEl) {
    SKILLS.forEach((sk) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'planet-row';
      row.dataset.id = sk.id;
      const dotCol = sk.colorB || '#f59e0b';
      row.innerHTML = `
        <span class="pr-dot" style="background:${dotCol};box-shadow:0 0 10px ${dotCol}"></span>
        <span class="pr-name">${sk.name}</span>
        <span class="pr-pct">${sk.percent}%</span>
      `;
      row.addEventListener('click', () => focusSkill(sk.id));
      listEl.appendChild(row);
    });
  }

  const pauseBtn = document.getElementById('pauseOrbitBtn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ Play Orbits' : '⏸ Pause Orbits';
    });
  }

  const resetBtn = document.getElementById('resetViewBtn');
  if (resetBtn) resetBtn.addEventListener('click', resetView);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }, { passive: true });

  // =========================================================================
  // 7. ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  const worldPos = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    sunMat.uniforms.uTime.value = t;
    sunMesh.rotation.y += dt * 0.14;
    beltGroup.rotation.y += dt * (paused ? 0 : 0.03);
    starField.rotation.y = t * 0.004;

    planets.forEach((p, idx) => {
      if (!paused) p.angle += p.skill.speed * dt;
      p.holder.position.set(
        Math.cos(p.angle) * p.skill.radius,
        0,
        Math.sin(p.angle) * p.skill.radius
      );
      p.mesh.rotation.y += dt * (0.45 + idx * 0.08);
      if (p.moon) {
        p.moon.position.set(
          Math.cos(t * 2.1 + idx) * (p.skill.size * 1.95),
          Math.sin(t * 1.5 + idx) * 0.35,
          Math.sin(t * 2.1 + idx) * (p.skill.size * 1.95)
        );
      }
      const isHi = (hoveredSkill && hoveredSkill.id === p.skill.id) || (focusObj === p.holder);
      p.orbitRingMat.opacity = isHi ? 0.85 : 0.26;
    });

    // Occasional graceful shooting star
    shootTimer -= dt;
    if (shootTimer <= 0 && shootProgress < 0) {
      shootProgress = 0;
      shootStart.set((Math.random() - 0.5) * 140, 45 + Math.random() * 35, -95 - Math.random() * 40);
      shootTimer = 5 + Math.random() * 6;
    }
    if (shootProgress >= 0) {
      shootProgress += dt * 1.65;
      shootingStar.position.copy(shootStart).addScaledVector(new THREE.Vector3(-42, -12, 0), shootProgress);
      shootMat.opacity = Math.sin(Math.min(1, shootProgress) * Math.PI) * 0.9;
      if (shootProgress >= 1) { shootProgress = -1; shootMat.opacity = 0; }
    }

    // Smoothly track focused planet or full system center
    if (focusObj) {
      focusObj.getWorldPosition(worldPos);
      targetLook.copy(worldPos);
    }
    currentLook.lerp(targetLook, 0.08);

    const desiredX = currentLook.x + camDist * Math.sin(camPhi) * Math.sin(camTheta);
    const desiredY = currentLook.y + camDist * Math.cos(camPhi);
    const desiredZ = currentLook.z + camDist * Math.sin(camPhi) * Math.cos(camTheta);
    camera.position.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), 0.1);
    camera.lookAt(currentLook);

    renderer.render(scene, camera);
  }
  animate();
})();
