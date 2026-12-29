/**
 * SANJEEV.STACK — Full-Portfolio 3D Space Solar System Engine (index.html)
 *
 * Central Star & 5 Orbiting Planets = Every section of the portfolio:
 *   Sun (Golden Plasma)  -> About / Hero       (#about)
 *   01 Highlights        -> Azure Ringed Giant (#overview)
 *   02 Skills            -> Emerald Moon World (#skills)
 *   03 Projects (18)     -> Amber Saturn World (#projects)
 *   04 Blogs             -> Deep Blue Ice      (#blogs)
 *   05 Certificates (8)  -> Violet Nebula      (#certificates)
 *
 * Drag 360° to orbit • Scroll to zoom • Click any planet (or nav link) to fly close & open!
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('solar-home-canvas');
  if (!canvas) return;

  document.body.classList.add('dark', 'solar-home');

  const BODIES = [
    { id: 'about',        tag: 'SUN', label: 'About',        full: 'Sanjeev.stack',     sub: 'Python & AI Backend', isSun: true, dot: '#f59e0b' },
    { id: 'overview',     tag: '01',  label: 'Highlights',   full: 'Highlights',        sub: '30+ Projects · 4+ Yrs', radius: 13.5, size: 1.55, speed: 0.30, tilt: 0.12,  colorA: '#0284c7', colorB: '#38bdf8', colorC: '#e0f2fe', hasRing: true,  ringCol: '#7dd3fc', dot: '#38bdf8' },
    { id: 'skills',       tag: '02',  label: 'Skills',       full: 'Skills & Stack',    sub: '17 Technologies',     radius: 20.5, size: 1.65, speed: 0.22, tilt: -0.10, colorA: '#065f46', colorB: '#10b981', colorC: '#6ee7b7', hasMoon: true,  dot: '#10b981' },
    { id: 'projects',     tag: '03',  label: 'Projects',     full: 'Featured Projects', sub: '18 APIs & AI Apps',   radius: 28.0, size: 2.05, speed: 0.16, tilt: 0.17,  colorA: '#92400e', colorB: '#f59e0b', colorC: '#fde68a', hasRing: true,  ringCol: '#fcd34d', hasMoon: true, dot: '#f59e0b' },
    { id: 'blogs',        tag: '04',  label: 'Blogs',        full: 'Technical Blogs',   sub: 'Medium Articles',     radius: 35.5, size: 1.50, speed: 0.12, tilt: -0.14, colorA: '#1e3a8a', colorB: '#3b82f6', colorC: '#93c5fd', hasMoon: true,  dot: '#3b82f6' },
    { id: 'certificates', tag: '05',  label: 'Certificates', full: 'Certificates',      sub: '8 Credentials',       radius: 42.5, size: 1.80, speed: 0.09, tilt: 0.11,  colorA: '#4c1d95', colorB: '#a855f7', colorC: '#f0abfc', hasRing: true,  ringCol: '#d8b4fe', hasMoon: true, dot: '#a855f7' },
    { id: 'resume-orbit',     tag: 'BH',  label: 'Resume',       full: 'Resume Black Hole', sub: 'Event Horizon • CV',    radius: 0, size: 3.6, speed: 0, tilt: 0, isBlackHole: true, fixedPos: [-64, -2, -54], colorB: '#fb923c', dot: '#fb923c' },
    { id: 'service-wormhole', tag: 'WH',  label: 'Service',      full: 'Service Wormhole',  sub: 'CodeMeg Portal',        radius: 0, size: 3.35, speed: 0, tilt: 0, isWormhole: true, targetUrl: 'https://sanjeevstack.in/codemeg/', fixedPos: [36, 10, -64], colorB: '#cbd5e1', dot: '#e2e8f0' }
  ];

  // =========================================================================
  // 1. SCENE, CAMERA & RENDERER
  // =========================================================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.FogExp2(0x000000, 0.0018);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 700);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.add(new THREE.AmbientLight(0x1f2a4a, 0.72));
  const sunLight = new THREE.PointLight(0xfff1cc, 3.3, 190, 1.05);
  scene.add(sunLight);
  const rimLight = new THREE.DirectionalLight(0x6366f1, 0.6);
  rimLight.position.set(-45, 34, -55);
  scene.add(rimLight);

  // =========================================================================
  // 2. PROCEDURAL COSMIC & PLANET TEXTURES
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

  // High-res 1024x512 procedural atmospheric & storm-band planet textures
  function makePlanetTexture(colorA, colorB, colorC, seed) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, colorA);
    grad.addColorStop(0.24, colorB);
    grad.addColorStop(0.5, colorC);
    grad.addColorStop(0.76, colorB);
    grad.addColorStop(1, colorA);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Multi-frequency atmospheric jet-stream bands
    for (let i = 0; i < 96; i++) {
      const y = (i / 96) * 512;
      ctx.fillStyle = i % 3 === 0 ? colorC : (i % 3 === 1 ? colorA : colorB);
      ctx.globalAlpha = 0.06 + (Math.sin(i * 1.9 + seed) * 0.5 + 0.5) * 0.16;
      const h = 2 + (i % 6) * 2.2;
      ctx.fillRect(0, y, 1024, h);
    }
    // Fine swirling cloud wisps & storms
    for (let i = 0; i < 55; i++) {
      const x = ((i * 137 + seed * 61) % 980) + 22;
      const y = ((i * 89 + seed * 43) % 440) + 34;
      ctx.fillStyle = i % 2 === 0 ? colorC : '#03060f';
      ctx.globalAlpha = 0.12 + (i % 3) * 0.04;
      ctx.beginPath();
      ctx.ellipse(x, y, 22 + (i % 5) * 16, 7 + (i % 4) * 5, (Math.sin(i + seed) * 0.15), 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp white upper cloud wisps
    ctx.globalAlpha = 0.11;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) {
      const x = ((i * 179 + seed * 19) % 1000);
      const y = ((i * 71 + seed * 53) % 460) + 24;
      ctx.fillRect(x, y, 45 + (i % 4) * 32, 2);
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function makeRingTexture(hex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 16;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const t = x / 256;
      const band = Math.sin(t * 52) * 0.5 + 0.5;
      ctx.fillStyle = hex;
      ctx.globalAlpha = Math.sin(t * Math.PI) * (0.28 + band * 0.54);
      ctx.fillRect(x, 0, 1, 16);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeLabelSprite(title, sub, accent) {
    const c = document.createElement('canvas');
    c.width = 300; c.height = 78;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(4, 10, 22, 0.8)';
    ctx.fillRect(8, 8, 284, 62);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 284, 62);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 24px "Space Grotesk", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 150, 38);
    ctx.fillStyle = accent;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(sub, 150, 58);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sp.scale.set(6.4, 1.66, 1);
    return sp;
  }

  // =========================================================================
  // 3. STARFIELD, NEBULAE, ASTEROID BELT & SHOOTING STARS
  // =========================================================================
  const starCount = 3400;
  const starPos = new Float32Array(starCount * 3);
  const starCols = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);
  const starSpeeds = new Float32Array(starCount);
  const palette = [new THREE.Color(0xffffff), new THREE.Color(0xdbeafe), new THREE.Color(0xfef3c7), new THREE.Color(0xe9d5ff), new THREE.Color(0xbae6fd)];
  for (let i = 0; i < starCount; i++) {
    const r = 105 + Math.random() * 270;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.cos(ph);
    starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const col = palette[i % palette.length];
    starCols[i * 3] = col.r; starCols[i * 3 + 1] = col.g; starCols[i * 3 + 2] = col.b;
    // Mostly delicate pinpoint stars with occasional brighter gentle twinklers (no spikes!)
    starSizes[i] = Math.random() < 0.14 ? (2.6 + Math.random() * 1.6) : (1.1 + Math.random() * 1.5);
    starPhases[i] = Math.random() * Math.PI * 2;
    starSpeeds[i] = 0.45 + Math.random() * 1.35;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCols, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  starGeo.setAttribute('aSpeed', new THREE.BufferAttribute(starSpeeds, 1));

  // Custom GLSL slowly twinkling round soft star shader (clean, pure night-sky shimmer!)
  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2.25) }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uPixelRatio;
      void main() {
        vColor = color;
        float tw = 0.55 + 0.45 * sin(uTime * aSpeed + aPhase);
        vTwinkle = 0.28 + 0.72 * tw * tw;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (1.25 + tw * 0.45);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.06, d);
        alpha = pow(alpha, 1.65) * vTwinkle;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Subtle nebula clouds
  [
    { pos: [-85, 24, -145], size: 125, col: 'rgba(99, 102, 241, 0.24)' },
    { pos: [90, -18, -155], size: 135, col: 'rgba(14, 165, 233, 0.20)' },
    { pos: [0, 52, -170],   size: 145, col: 'rgba(168, 85, 247, 0.18)' }
  ].forEach((n) => {
    const tex = makeGlowTexture(n.col, n.col.replace(/[\d.]+\)$/, '0.07)'), 'rgba(0,0,0,0)');
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.position.set(...n.pos);
    sp.scale.set(n.size, n.size * 0.72, 1);
    scene.add(sp);
  });

  // -------------------------------------------------------------------------
  // 3B. DISTANT SPIRAL GALAXIES (Neighboring Universes / Deep-Field Backdrop)
  // -------------------------------------------------------------------------
  function makeSpiralGalaxyTexture(coreHex, armHexA, armHexB, seed) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const cx = 256, cy = 256;

    // Warm galactic bulge glow
    const bulge = ctx.createRadialGradient(cx, cy, 2, cx, cy, 185);
    bulge.addColorStop(0, '#fffdf5');
    bulge.addColorStop(0.14, coreHex);
    bulge.addColorStop(0.42, 'rgba(30, 41, 59, 0.18)');
    bulge.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bulge;
    ctx.fillRect(0, 0, 512, 512);

    // Logarithmic spiral arms + pinpoint star knots
    const arms = 2;
    for (let i = 0; i < 1600; i++) {
      const arm = i % arms;
      const t = Math.pow(Math.random(), 0.78);
      const r = 10 + t * 218;
      const spin = r * 0.029;
      const spread = (Math.random() - 0.5) * (0.28 + t * 0.62);
      const ang = (arm / arms) * Math.PI * 2 + spin + spread + seed;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      const sz = Math.random() < 0.08 ? 2.4 : (0.7 + Math.random() * 1.4);
      ctx.globalAlpha = (1 - t * 0.82) * (0.22 + Math.random() * 0.58);
      ctx.fillStyle = t < 0.25 ? '#fef3c7' : (i % 3 === 0 ? armHexA : armHexB);
      ctx.beginPath();
      ctx.arc(x, y, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate dust wisps curving along the arms
    for (let i = 0; i < 180; i++) {
      const arm = i % arms;
      const t = Math.random();
      const r = 20 + t * 185;
      const ang = (arm / arms) * Math.PI * 2 + r * 0.029 + (Math.random() - 0.5) * 0.36 + seed;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, 16 + Math.random() * 18);
      gr.addColorStop(0, i % 2 === 0 ? 'rgba(148, 163, 184, 0.09)' : 'rgba(226, 200, 168, 0.07)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = (1 - t * 0.72);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  const distantGalaxies = [];
  const galaxyMeshes = [];
  [
    // Real neighboring galaxies — hover only to show original astronomical name (no zoom!)
    { name: 'Andromeda Galaxy (M31)',  sub: 'Spiral Galaxy • 2.5M light-years',        pos: [-16, 48, -195],  size: 128, rot: [1.18, 0.22, -0.42],  speed: 0.008,  core: 'rgba(254, 240, 205, 0.72)', a: '#bfdbfe', b: '#e2e8f0', seed: 0.4, op: 0.62 },
    { name: 'Sombrero Galaxy (M104)',  sub: 'Edge-On Spiral • 31M light-years',        pos: [148, -32, -185], size: 96,  rot: [1.38, -0.35, 0.52],  speed: -0.006, core: 'rgba(253, 230, 178, 0.64)', a: '#e2e8f0', b: '#cbd5e1', seed: 2.1, op: 0.52 },
    { name: 'Whirlpool Galaxy (M51)',  sub: 'Grand-Design Spiral • 23M light-years',   pos: [-155, -26, -155],size: 84,  rot: [1.05, 0.52, 0.28],   speed: 0.01,   core: 'rgba(233, 213, 255, 0.56)', a: '#c4b5fd', b: '#cbd5e1', seed: 4.3, op: 0.48 },
    { name: 'Triangulum Galaxy (M33)', sub: 'Spiral Galaxy • 2.7M light-years',        pos: [108, 66, -245],  size: 68,  rot: [0.92, -0.4, -0.65],  speed: -0.009, core: 'rgba(224, 242, 254, 0.52)', a: '#93c5fd', b: '#fde68a', seed: 1.7, op: 0.45 }
  ].forEach((g) => {
    const tex = makeSpiralGalaxyTexture(g.core, g.a, g.b, g.seed);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(g.size, g.size),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: g.op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    mesh.position.set(...g.pos);
    mesh.rotation.set(...g.rot);
    mesh.userData = { galaxy: { name: g.name, sub: g.sub } };
    scene.add(mesh);
    distantGalaxies.push({ mesh, speed: g.speed });
    galaxyMeshes.push(mesh);
  });

  // Asteroid Belt between Skills & Projects
  const beltGroup = new THREE.Group();
  const astGeo = new THREE.DodecahedronGeometry(0.2, 0);
  const astMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.35 });
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2 + Math.random() * 0.08;
    const r = 23.6 + Math.random() * 2.1;
    const m = new THREE.Mesh(astGeo, astMat);
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.4, Math.sin(a) * r);
    const s = 0.45 + Math.random() * 1.35;
    m.scale.set(s, s * 0.75, s);
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    beltGroup.add(m);
  }
  scene.add(beltGroup);

  // Shooting star streak
  const shootingStar = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-15, -4.5, 0)]),
    new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0 })
  );
  scene.add(shootingStar);
  let shootTimer = 3.2, shootProgress = -1;
  const shootStart = new THREE.Vector3();

  // =========================================================================
  // 4. CENTRAL ANIMATED GLSL PLASMA SUN (About / Hero)
  // =========================================================================
  // High-detail turbulent granulation & limb-brightened GLSL Plasma Sun
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      float fbm(vec3 p) {
        float v = 0.0, a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.08;
          a *= 0.48;
        }
        return v;
      }
      void main() {
        float n = fbm(vPos * 1.15 + vec3(uTime * 0.18, -uTime * 0.14, uTime * 0.12));
        float n2 = fbm(vPos * 2.4 - vec3(uTime * 0.25, uTime * 0.19, -uTime * 0.16));
        float heat = clamp(n * 0.65 + n2 * 0.55, 0.0, 1.0);
        vec3 viewDir = normalize(vViewPos);
        float limb = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.2);
        vec3 deep = vec3(0.76, 0.18, 0.02);
        vec3 mid  = vec3(1.0, 0.58, 0.10);
        vec3 hot  = vec3(1.0, 0.94, 0.72);
        vec3 col = mix(deep, mid, smoothstep(0.18, 0.62, heat));
        col = mix(col, hot, smoothstep(0.56, 0.92, heat));
        col += vec3(1.0, 0.65, 0.22) * limb * 0.78;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(5.2, 64, 64), sunMat);
  sunMesh.userData = { body: BODIES[0] };
  scene.add(sunMesh);

  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(255, 240, 180, 0.95)', 'rgba(251, 146, 60, 0.36)', 'rgba(0,0,0,0)'),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  corona.scale.set(24, 24, 1);
  scene.add(corona);

  const sunLabel = makeLabelSprite('SANJEEV.STACK', 'SUN • ABOUT ME', '#f59e0b');
  sunLabel.position.y = 7.4;
  scene.add(sunLabel);

  // =========================================================================
  // 5. 5 ORBITING 3D PORTFOLIO PLANETS
  // =========================================================================
  const interactives = [sunMesh];
  const planets = [];
  const bhDiskMats = [];

  BODIES.slice(1).forEach((b, idx) => {
    const orbitGrp = new THREE.Group();
    orbitGrp.rotation.x = b.tilt;
    orbitGrp.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.05;

    let ringMat = null;
    if (!b.isBlackHole && !b.isWormhole) {
      ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(b.colorB), transparent: true, opacity: 0.28, side: THREE.DoubleSide });
      const orbitRing = new THREE.Mesh(new THREE.RingGeometry(b.radius - 0.07, b.radius + 0.07, 140), ringMat);
      orbitRing.rotation.x = -Math.PI / 2;
      orbitGrp.add(orbitRing);
    }

    const holder = new THREE.Group();
    let mesh = null;
    let moon = null;

    if (b.isBlackHole) {
      // ---- INTERSTELLAR-STYLE GARGANTUA BLACK HOLE (Resume Event Horizon!) ----
      // 1. Pitch-black Event Horizon Sphere
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(b.size * 0.92, 48, 48),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      mesh.userData = { body: b };
      holder.add(mesh);

      // 2. Blazing Razor-Thin Photon Ring wrapping the event horizon
      const photonRing = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(0,0,0,0)', 'rgba(255, 224, 155, 0.92)', 'rgba(0,0,0,0)'),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      photonRing.scale.set(b.size * 2.55, b.size * 2.55, 1);
      holder.add(photonRing);

      // 3. Swirling Custom GLSL Accretion Disk Shader (equatorial fiery plasma spiral)
      const diskShader = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv * 2.0 - 1.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float noise2(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash2(i), hash2(i + vec2(1,0)), f.x),
                       mix(hash2(i + vec2(0,1)), hash2(i + vec2(1,1)), f.x), f.y);
          }
          void main() {
            float r = length(vUv);
            if (r < 0.33 || r > 1.0) discard;
            float ang = atan(vUv.y, vUv.x);
            // Multi-octave turbulent spiraling gas
            float n1 = noise2(vec2(ang * 3.0 - r * 9.0 - uTime * 0.85, r * 12.0));
            float n2 = noise2(vec2(ang * 7.0 - r * 16.0 - uTime * 1.45, r * 20.0));
            float streak = sin(ang * 5.0 - r * 18.0 - uTime * 2.2) * 0.5 + 0.5;
            float swirl = clamp(n1 * 0.5 + n2 * 0.35 + streak * 0.3, 0.0, 1.0);
            // Relativistic Doppler beaming: approaching side burns white-gold brighter!
            float doppler = 0.72 + 0.52 * (-vUv.x / max(r, 0.001));
            float ringFade = smoothstep(0.33, 0.43, r) * (1.0 - smoothstep(0.68, 1.0, r));
            float innerHot = smoothstep(0.76, 0.34, r);
            vec3 colOuter = vec3(0.62, 0.14, 0.03);
            vec3 colMid   = vec3(1.0, 0.52, 0.11);
            vec3 colInner = vec3(1.0, 0.96, 0.82);
            vec3 col = mix(colOuter, colMid, swirl * 0.75 + innerHot * 0.35);
            col = mix(col, colInner, pow(innerHot, 1.9) * (0.62 + n2 * 0.38));
            float alpha = ringFade * (0.55 + swirl * 0.42);
            gl_FragColor = vec4(col * doppler * 1.32, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      bhDiskMats.push(diskShader);

      const disk = new THREE.Mesh(new THREE.PlaneGeometry(b.size * 6.4, b.size * 6.4), diskShader);
      disk.rotation.x = Math.PI / 2.12;
      disk.rotation.y = 0.12;
      holder.add(disk);

      // 4. Gravitational Lensing Vertical Halo Ring (always billboards smoothly behind rim!)
      const lensDisk = new THREE.Mesh(new THREE.PlaneGeometry(b.size * 3.85, b.size * 3.85), diskShader);
      lensDisk.renderOrder = 0;
      lensDisk.userData = { isLensHalo: true };
      holder.add(lensDisk);

      // Keep the pitch-black Event Horizon crisp & bottomless in front of the lens halo!
      mesh.renderOrder = 2;
      mesh.userData.lensHalo = lensDisk;

      // 5. Outer fiery amber corona glow
      const bhGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(255, 200, 120, 0.42)', 'rgba(234, 88, 12, 0.16)', 'rgba(0,0,0,0)'),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      bhGlow.scale.set(b.size * 5.6, b.size * 4.2, 1);
      bhGlow.renderOrder = 0;
      holder.add(bhGlow);

      // 6. Soft glowing round accretion star dust motes pulled around the horizon
      const dCnt = 95;
      const dPos = new Float32Array(dCnt * 3);
      for (let k = 0; k < dCnt; k++) {
        const a = Math.random() * Math.PI * 2;
        const rad = b.size * (1.55 + Math.random() * 2.25);
        dPos[k * 3] = Math.cos(a) * rad;
        dPos[k * 3 + 1] = (Math.random() - 0.5) * 0.52;
        dPos[k * 3 + 2] = Math.sin(a) * rad;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      const bhDust = new THREE.Points(dGeo, new THREE.PointsMaterial({
        map: makeGlowTexture('rgba(255,248,210,1)', 'rgba(251,146,60,0.6)', 'rgba(0,0,0,0)'),
        color: 0xfde68a,
        size: 0.48,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      bhDust.userData = { isDust: true, lensHalo: lensDisk };
      holder.add(bhDust);
      moon = bhDust;

      const label = makeLabelSprite('RESUME', 'BLACK HOLE • EVENT HORIZON', '#fb923c');
      label.position.y = b.size + 4.2;
      holder.add(label);
    } else if (b.isWormhole) {
      // ---- REALISTIC INTERSTELLAR-STYLE SPHERICAL WORMHOLE (Kip Thorne Lens Sphere!) ----
      // Merges seamlessly into deep space: bent distant galaxy band + gravitationally lensed stars + razor-thin silver Einstein rim!
      const whCoreMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float noise2(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash2(i), hash2(i + vec2(1,0)), f.x),
                       mix(hash2(i + vec2(0,1)), hash2(i + vec2(1,1)), f.x), f.y);
          }
          float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise2(p);
              p *= 2.05;
              a *= 0.48;
            }
            return v;
          }
          void main() {
            vec3 viewDir = normalize(vViewPos);
            float ndv = max(dot(vNormal, viewDir), 0.0);
            float fresnel = pow(1.0 - ndv, 3.4);

            // Gravitational lensing radial warp reflecting another galaxy inside the crystal sphere
            vec2 sp = vNormal.xy;
            float lens = 1.0 / (0.38 + ndv * 0.9);
            vec2 wUv = sp * lens + vec2(uTime * 0.012, -uTime * 0.008);

            // Curved distant Milky Way dust band seen through the wormhole
            float bandDist = abs(wUv.y + wUv.x * 0.42 + sin(wUv.x * 2.2) * 0.14);
            float band = exp(-bandDist * bandDist * 7.2);
            float dust = fbm(wUv * 3.8 + vec2(2.1, -1.4));
            float nebula = band * smoothstep(0.28, 0.86, dust);

            // Pinpoint lensed starfield distorted near the sphere edge
            vec2 g1 = floor(wUv * 26.0);
            vec2 f1 = fract(wUv * 26.0) - 0.5;
            float starSeed = hash2(g1);
            float star = step(0.955, starSeed) * smoothstep(0.22, 0.02, length(f1));

            vec2 g2 = floor(wUv * 54.0);
            vec2 f2 = fract(wUv * 54.0) - 0.5;
            float star2 = step(0.972, hash2(g2)) * smoothstep(0.18, 0.02, length(f2)) * 0.7;

            // Natural deep-space monochrome/champagne palette that merges right into #000000!
            vec3 col = vec3(0.008, 0.010, 0.018);
            vec3 bandWarm = vec3(0.76, 0.69, 0.58);
            vec3 bandCool = vec3(0.58, 0.66, 0.78);
            col += mix(bandCool, bandWarm, dust) * nebula * 0.72;
            col += vec3(0.96, 0.96, 1.0) * (star * 1.15 + star2 * 0.85);

            // Subtle Einstein-ring reflection arcs right along the curved glass rim
            float innerArc = exp(-pow(ndv - 0.24, 2.0) * 90.0) * (0.28 + dust * 0.22);
            col += vec3(0.78, 0.82, 0.88) * innerArc;
            col += vec3(0.88, 0.90, 0.95) * fresnel * 0.92;

            gl_FragColor = vec4(col, 0.94);
          }
        `,
        transparent: true
      });
      bhDiskMats.push(whCoreMat);

      mesh = new THREE.Mesh(new THREE.SphereGeometry(b.size * 0.92, 64, 64), whCoreMat);
      mesh.userData = { body: b };
      mesh.renderOrder = 2;
      holder.add(mesh);

      // 2. Razor-Thin Silver-White Einstein Refraction Ring (subtle spacetime bend, NO neon blue!)
      const whRingMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv * 2.0 - 1.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float r = length(vUv);
            if (r < 0.42 || r > 1.0) discard;
            float ang = atan(vUv.y, vUv.x);
            // Very delicate warped background star-streak shimmer around the glass rim
            float ring1 = exp(-pow(r - 0.465, 2.0) * 1400.0);
            float ring2 = exp(-pow(r - 0.54, 2.0) * 260.0) * (0.55 + 0.45 * sin(ang * 3.0 - uTime * 0.55));
            float outerMist = smoothstep(0.95, 0.45, r) * exp(-pow(r - 0.5, 2.0) * 26.0) * 0.14;
            vec3 silver = vec3(0.82, 0.85, 0.90);
            vec3 warmDust = vec3(0.92, 0.86, 0.78);
            vec3 col = mix(silver, warmDust, 0.35 + 0.25 * sin(ang * 2.0 + uTime * 0.3));
            float alpha = clamp(ring1 * 0.72 + ring2 * 0.28 + outerMist, 0.0, 0.82);
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      bhDiskMats.push(whRingMat);

      const whRing = new THREE.Mesh(new THREE.PlaneGeometry(b.size * 3.9, b.size * 3.9), whRingMat);
      whRing.renderOrder = 0;
      holder.add(whRing);

      // 3. Barely-there deep-space ambient rim mist (blends smoothly into #000000)
      const whGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(226, 232, 240, 0.22)', 'rgba(148, 163, 184, 0.08)', 'rgba(0,0,0,0)'),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      whGlow.scale.set(b.size * 3.6, b.size * 3.6, 1);
      whGlow.renderOrder = 0;
      holder.add(whGlow);

      // 4. Faint bent stardust motes orbiting gently around the crystal horizon
      const wCnt = 75;
      const wPos = new Float32Array(wCnt * 3);
      for (let k = 0; k < wCnt; k++) {
        const a = Math.random() * Math.PI * 2;
        const rad = b.size * (1.15 + Math.random() * 1.1);
        wPos[k * 3] = Math.cos(a) * rad;
        wPos[k * 3 + 1] = (Math.random() - 0.5) * b.size * 1.3;
        wPos[k * 3 + 2] = Math.sin(a) * rad;
      }
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
      const whDust = new THREE.Points(wGeo, new THREE.PointsMaterial({
        map: makeGlowTexture('rgba(255,255,255,0.9)', 'rgba(203,213,225,0.45)', 'rgba(0,0,0,0)'),
        color: 0xe2e8f0,
        size: 0.28,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      whDust.userData = { isDust: true, lensHalo: whRing };
      holder.add(whDust);
      moon = whDust;

      const label = makeLabelSprite('SERVICE', 'WORMHOLE • CODEMEG', '#cbd5e1');
      label.position.y = b.size + 2.8;
      holder.add(label);
    } else {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(b.size, 56, 56),
        new THREE.MeshStandardMaterial({ map: makePlanetTexture(b.colorA, b.colorB, b.colorC, idx + 1), roughness: 0.5, metalness: 0.16 })
      );
      mesh.userData = { body: b };
      holder.add(mesh);

      // True Fresnel atmospheric rim glow shell around every planet!
      const atmoMat = new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(b.colorB) } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            float f = pow(1.0 - max(dot(vNormal, normalize(vViewPos)), 0.0), 3.1);
            gl_FragColor = vec4(uColor, f * 0.78);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      holder.add(new THREE.Mesh(new THREE.SphereGeometry(b.size * 1.09, 48, 48), atmoMat));

      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(255,255,255,0.42)', b.colorB + '55', 'rgba(0,0,0,0)'),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      halo.scale.set(b.size * 3.8, b.size * 3.8, 1);
      holder.add(halo);

      if (b.hasRing) {
        const rMesh = new THREE.Mesh(
          new THREE.RingGeometry(b.size * 1.45, b.size * 2.38, 64),
          new THREE.MeshBasicMaterial({ map: makeRingTexture(b.ringCol), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })
        );
        rMesh.rotation.x = Math.PI / 2.28;
        holder.add(rMesh);
      }

      if (b.hasMoon) {
        moon = new THREE.Mesh(
          new THREE.SphereGeometry(b.size * 0.22, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
        );
        holder.add(moon);
      }

      const label = makeLabelSprite(b.label.toUpperCase(), b.sub, b.colorB);
      label.position.y = b.size + 1.8;
      holder.add(label);
    }

    if (b.fixedPos) {
      holder.position.set(b.fixedPos[0], b.fixedPos[1], b.fixedPos[2]);
    }
    orbitGrp.add(holder);
    scene.add(orbitGrp);
    interactives.push(mesh);
    planets.push({ body: b, holder, mesh, ringMat, moon, angle: b.isBlackHole ? 0 : (idx * 1.28 + 0.45) });
  });

  // =========================================================================
  // 6. BUILD SPACE HUD & SECTION MODAL PANELS
  // =========================================================================
  const mainEl = document.querySelector('main');
  const sectionMap = {};
  let openSectionId = null;

  // Add compact footer bar inside Certificates modal
  const certSec = document.getElementById('certificates');
  if (certSec && !certSec.querySelector('.solar-footer-bar')) {
    const fb = document.createElement('div');
    fb.className = 'solar-footer-bar';
    fb.innerHTML = `
      <span>&copy; 2026 Sanjeev. All rights reserved.</span>
      <div class="solar-footer-links">
        <a href="resume.html">Resume</a>
        <a href="contact.html">Contact</a>
        <a href="acheivement.html">Skill Solar System</a>
        <a href="privacy.html">Privacy</a>
        <a href="termsandconditions.html">Terms</a>
        <a href="cookies.html">Cookies</a>
        <a href="copyright.html">Copyright</a>
      </div>
    `;
    certSec.appendChild(fb);
  }

  // Inject the distant deep-space Resume Station section right inside <main>
  if (mainEl && !document.getElementById('resume-orbit')) {
    const rSec = document.createElement('section');
    rSec.id = 'resume-orbit';
    rSec.className = 'show';
    rSec.innerHTML = `
      <div class="section-header">
        <span class="section-eyebrow">BH / EVENT HORIZON &bull; RESUME BLACK HOLE</span>
        <h2 class="section-title">Career &amp; Experience</h2>
        <p class="section-subtitle">Beyond the outer orbit inside the deep black event horizon</p>
      </div>
      <div class="solar-resume-grid">
        <div class="sr-box">
          <h4>AI Developer &mdash; Oraxiz</h4>
          <small>Oct 2025 &ndash; Present</small>
          <p>Building AI Clinic Robot systems and AI-powered Smart Glass workflows.</p>
        </div>
        <div class="sr-box">
          <h4>Python Developer &mdash; Menem</h4>
          <small>Jan 2024 &ndash; Present</small>
          <p>13+ production FastAPI systems including E-Commerce, Whisper STT, Container OCR, EV Rental, School Bus Tracking &amp; WhatsApp Automation.</p>
        </div>
        <div class="sr-box">
          <h4>Backend Developer &mdash; Onwords</h4>
          <small>May 2023 &ndash; Dec 2023</small>
          <p>Smart Home backend architecture, MQTT servers, Alexa &amp; Google Home integrations.</p>
        </div>
        <div class="sr-box">
          <h4>Education &amp; Core Stack</h4>
          <small>B.E. &amp; Diploma &mdash; CSE</small>
          <p>Dr MCET, Pollachi &amp; Nachimuthu Polytechnic. Python, FastAPI, OpenAI/Gemini/Claude, SQL/NoSQL, AWS.</p>
        </div>
      </div>
      <div class="sr-actions">
        <a href="resume.html" class="sr-btn primary">Open Full Resume Page &rarr;</a>
        <a href="resume.pdf" class="sr-btn" target="_blank" rel="noopener">Download PDF</a>
        <a href="contact.html" class="sr-btn">Get in Touch</a>
      </div>
    `;
    mainEl.appendChild(rSec);
  }

  BODIES.forEach((b) => {
    const sec = document.getElementById(b.id);
    if (!sec) return;
    sectionMap[b.id] = sec;
    sec.classList.add('show');
    if (!sec.querySelector('.solar-panel-close')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'solar-panel-close';
      btn.innerHTML = '&times; Back to Space';
      btn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
      sec.prepend(btn);
    }
  });

  if (mainEl) {
    mainEl.addEventListener('click', (e) => {
      if (e.target === mainEl && openSectionId) closePanel();
    });
  }

  // Controls bar (top-left)
  const ctrlBar = document.createElement('div');
  ctrlBar.className = 'solar-controls-bar';
  ctrlBar.innerHTML = `
    <button type="button" class="solar-ctrl-btn" id="shPauseBtn">&#9208; Pause Orbits</button>
    <button type="button" class="solar-ctrl-btn" id="shResetBtn">&#8634; Reset View</button>
    <button type="button" class="solar-ctrl-btn sound-on" id="shSoundBtn">&#128266; Sound On</button>
    <a href="acheivement.html" class="solar-ctrl-btn accent">&#10022; Skill Orbit</a>
  `;
  document.body.appendChild(ctrlBar);

  // Right floating Solar Navigation list
  const navPanel = document.createElement('aside');
  navPanel.className = 'solar-nav-panel';
  navPanel.setAttribute('aria-label', 'Solar System Portfolio Navigation');
  navPanel.innerHTML = `<div class="snp-title">SOLAR SYSTEM</div>` + BODIES.map((b) => `
    <button type="button" class="snp-row" data-body="${b.id}">
      <span class="snp-dot" style="background:${b.dot};box-shadow:0 0 10px ${b.dot}"></span>
      <span>${b.label}</span>
      <span class="snp-tag">${b.tag}</span>
    </button>
  `).join('');
  document.body.appendChild(navPanel);

  // Tooltip & Bottom Hint
  const tooltip = document.createElement('div');
  tooltip.className = 'solar-tooltip';
  document.body.appendChild(tooltip);

  const hint = document.createElement('div');
  hint.className = 'solar-bottom-hint';
  hint.id = 'solarHint';
  hint.textContent = 'Scroll down to zoom to Sun • Drag to orbit 360° • Click any planet';
  document.body.appendChild(hint);

  // =========================================================================
  // 6B. REAL NASA PUBLIC-DOMAIN SPACE AUDIO ENGINE + INTERSTELLAR WARP AUDIO
  //     Sun          -> NASA SOHO Sun Sonification (audio/sun.mp3)
  //     Highlights   -> NASA Earth Chorus Radio Waves (audio/highlights.mp3)
  //     Skills       -> NASA Juno Jupiter Musical Waves (audio/skills.mp3)
  //     Projects     -> NASA Cassini Saturn Radio Emissions (audio/projects.mp3)
  //     Blogs        -> NASA Voyager Interstellar Plasma (audio/blogs.mp3)
  //     Certificates -> NASA Hubble Deep Space Sonification (audio/certificates.mp3)
  //     Black Hole   -> NASA Perseus Black Hole Sonification (audio/blackhole.mp3)
  //                     + optional user-supplied licensed audio/interstellar.mp3
  // =========================================================================
  const SolarAudio = (() => {
    let ctx = null;
    let masterGain = null;
    let enabled = true;
    let diveNodes = [];
    let activeTrack = null;
    let activeFadeTimer = null;

    // Replace 'audio/blackhole.mp3' with your own licensed file (e.g. 'audio/interstellar.mp3') if desired.
    const PLANET_FILES = {
      about:              { src: 'audio/sun.mp3',          vol: 0.62 },
      overview:           { src: 'audio/highlights.mp3',   vol: 0.56 },
      skills:             { src: 'audio/skills.mp3',       vol: 0.58 },
      projects:           { src: 'audio/projects.mp3',     vol: 0.58 },
      blogs:              { src: 'audio/blogs.mp3',        vol: 0.56 },
      certificates:       { src: 'audio/certificates.mp3', vol: 0.58 },
      'resume-orbit':     { src: 'audio/blackhole.mp3',    vol: 0.78 },
      'service-wormhole': { src: 'audio/blogs.mp3',        vol: 0.66 } // Real NASA Voyager Interstellar Plasma
    };

    const audioCache = {};
    Object.entries(PLANET_FILES).forEach(([id, cfg]) => {
      const a = new Audio();
      a.preload = 'metadata';
      a.src = cfg.src;
      a.volume = 0;
      audioCache[id] = { el: a, baseVol: cfg.vol };
    });

    function ensureContext() {
      if (!enabled) return null;
      try {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          masterGain = ctx.createGain();
          masterGain.gain.value = 0.56;
          masterGain.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        return ctx;
      } catch (_) {
        return null;
      }
    }

    function fadeOutTrack(entry) {
      if (!entry || !entry.el) return;
      clearInterval(activeFadeTimer);
      const el = entry.el;
      activeFadeTimer = setInterval(() => {
        if (el.volume > 0.04) {
          el.volume = Math.max(0, el.volume - 0.06);
        } else {
          el.volume = 0;
          el.pause();
          clearInterval(activeFadeTimer);
        }
      }, 45);
    }

    function stopAllTracks() {
      clearInterval(activeFadeTimer);
      Object.values(audioCache).forEach(({ el }) => {
        try { el.pause(); el.volume = 0; } catch (_) {}
      });
      activeTrack = null;
    }

    function playPlanet(id) {
      if (!enabled) return;
      const next = audioCache[id];
      if (!next) return;
      ensureContext();

      // Gracefully fade out previous planet's NASA recording
      if (activeTrack && activeTrack !== next) {
        fadeOutTrack(activeTrack);
      } else {
        clearInterval(activeFadeTimer);
      }

      activeTrack = next;
      try {
        next.el.currentTime = 0;
        next.el.volume = next.baseVol;
        const p = next.el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }

    function playCardOpen() {
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac || !masterGain) return;
      const now = ac.currentTime;
      [587.33, 880].forEach((f, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.036, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.42);
      });
    }

    function stopDive() {
      diveNodes.forEach((n) => {
        try {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        } catch (_) {}
      });
      diveNodes = [];
      if (activeTrack && activeTrack === audioCache['resume-orbit']) {
        fadeOutTrack(activeTrack);
      }
    }

    // Plays the REAL NASA Perseus Black Hole recording layered with a deep
    // Gargantua-style sub-bass organ rumble + relativistic Doppler whoosh!
    // (If you add your own licensed audio/interstellar.mp3, it plays that instead.)
    function playBlackHoleDive() {
      if (!enabled) return;
      stopDive();
      const ac = ensureContext();

      // Layer the authentic NASA Perseus Black Hole audio
      const bh = audioCache['resume-orbit'];
      if (bh) {
        activeTrack = bh;
        try {
          bh.el.currentTime = 0;
          bh.el.volume = 0.85;
          const pr = bh.el.play();
          if (pr && typeof pr.catch === 'function') pr.catch(() => {});
        } catch (_) {}
      }

      if (!ac || !masterGain) return;
      const now = ac.currentTime;
      const dur = 3.05;

      // 1. Massive original cathedral pipe-organ cosmic chord (layered with real NASA Perseus Black Hole!)
      const organGain = ac.createGain();
      organGain.gain.setValueAtTime(0.0001, now);
      organGain.gain.linearRampToValueAtTime(0.32, now + 0.55);
      organGain.gain.linearRampToValueAtTime(0.48, now + 2.35);
      organGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const organFilter = ac.createBiquadFilter();
      organFilter.type = 'lowpass';
      organFilter.Q.value = 1.9;
      organFilter.frequency.setValueAtTime(160, now);
      organFilter.frequency.exponentialRampToValueAtTime(1450, now + 2.25);
      organFilter.frequency.exponentialRampToValueAtTime(340, now + dur);
      organFilter.connect(organGain);
      organGain.connect(masterGain);
      diveNodes.push(organFilter, organGain);

      // Haunting wide fifth & octave cathedral pipe voicing (original, royalty-free)
      const pipes = [
        { f: 36.71, type: 'sine',     detune: 0 },   // D1 sub pedal
        { f: 55.00, type: 'triangle', detune: -5 },  // A1 deep fifth
        { f: 73.42, type: 'sawtooth', detune: -7 },  // D2 pipe left
        { f: 73.42, type: 'sawtooth', detune: +7 },  // D2 pipe right
        { f: 110.0, type: 'sawtooth', detune: -4 },  // A2 harmonic
        { f: 146.83,type: 'triangle', detune: +5 },  // D3 upper bloom
        { f: 220.0, type: 'sine',     detune: +3 },  // A3 shimmer air
      ];
      pipes.forEach(({ f, type, detune }) => {
        const osc = ac.createOscillator();
        const og = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f, now);
        osc.detune.value = detune;
        osc.frequency.exponentialRampToValueAtTime(f * (f < 45 ? 0.85 : 1.06), now + 2.75);
        og.gain.value = f < 60 ? 0.34 : (f < 150 ? 0.16 : 0.11);
        osc.connect(og);
        og.connect(organFilter);
        osc.start(now);
        osc.stop(now + dur + 0.1);
        diveNodes.push(osc, og);
      });

      // 2. Relativistic Doppler noise rush (wind/plasma whoosh)
      const bufSize = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ac.createBufferSource();
      noise.buffer = buf;

      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(140, now);
      bp.frequency.exponentialRampToValueAtTime(2400, now + 2.35);
      bp.frequency.exponentialRampToValueAtTime(180, now + dur);

      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.16, now + 1.8);
      ng.gain.linearRampToValueAtTime(0.28, now + 2.45);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      noise.start(now);
      noise.stop(now + dur);
      diveNodes.push(noise, bp, ng);
    }

    // Continuous looping Light-Speed Hyperspace Travel sound (stops on Exit / Esc!)
    function playLightspeedLoop() {
      if (!enabled) return;
      stopDive();
      stopAllTracks();
      const ac = ensureContext();
      if (!ac || !masterGain) return;
      const now = ac.currentTime;

      const loopGain = ac.createGain();
      loopGain.gain.setValueAtTime(0.0001, now);
      loopGain.gain.linearRampToValueAtTime(0.24, now + 0.9);
      loopGain.connect(masterGain);

      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      lp.Q.value = 1.8;
      lp.connect(loopGain);
      diveNodes.push(loopGain, lp);

      // Slow breathing filter LFO for living starship warp motion
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.28;
      lfoGain.gain.value = 220;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start(now);
      diveNodes.push(lfo, lfoGain);

      // Lush dual-detuned continuous hyperspace harmonic hum
      [55, 82.41, 110, 164.81].forEach((f, i) => {
        const osc = ac.createOscillator();
        const og = ac.createGain();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = i % 2 === 0 ? -4 : 4;
        og.gain.value = i < 2 ? 0.28 : 0.14;
        osc.connect(og);
        og.connect(lp);
        osc.start(now);
        diveNodes.push(osc, og);
      });

      // Looping starfield rush wind noise buffer (3s seamless loop)
      const bufSize = Math.floor(ac.sampleRate * 3.0);
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.value = 920;

      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.075, now + 0.8);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      noise.start(now);
      diveNodes.push(noise, bp, ng);
    }

    function toggle() {
      enabled = !enabled;
      if (!enabled) {
        stopDive();
        stopAllTracks();
      } else {
        ensureContext();
      }
      return enabled;
    }

    return { unlock: ensureContext, playPlanet, playCardOpen, playBlackHoleDive, playLightspeedLoop, stopDive, toggle, isEnabled: () => enabled };
  })();

  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, () => SolarAudio.unlock(), { once: true, passive: true });
  });

  // =========================================================================
  // 6C. INTERSTELLAR EVENT HORIZON WARP CANVAS OVERLAY
  // =========================================================================
  const warpOverlay = document.createElement('div');
  warpOverlay.id = 'bhWarpOverlay';
  warpOverlay.innerHTML = `
    <canvas id="bhWarpCanvas"></canvas>
    <div id="bhWarpHud">
      <div id="bhWarpTitle">APPROACHING EVENT HORIZON</div>
      <div id="bhWarpSub">GARGANTUA &bull; TIME DILATION ACTIVE</div>
      <button type="button" id="bhWarpExitBtn">&larr; Exit Light Speed (Esc)</button>
    </div>
    <div id="bhWarpFlash"></div>
    <div id="bhWarpBlackout"></div>
  `;
  document.body.appendChild(warpOverlay);

  const warpCanvas = warpOverlay.querySelector('#bhWarpCanvas');
  const wCtx = warpCanvas.getContext('2d');
  const warpTitle = warpOverlay.querySelector('#bhWarpTitle');
  const warpSub = warpOverlay.querySelector('#bhWarpSub');
  const warpFlash = warpOverlay.querySelector('#bhWarpFlash');
  const warpBlackout = warpOverlay.querySelector('#bhWarpBlackout');
  const warpExitBtn = warpOverlay.querySelector('#bhWarpExitBtn');
  warpExitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    cancelBlackHoleWarp();
  });

  const WARP_STARS = Array.from({ length: 240 }, (_, i) => ({
    angle: (i / 240) * Math.PI * 2 + Math.random() * 0.4,
    dist: 0.04 + Math.random() * 0.96,
    speed: 0.45 + Math.random() * 1.45,
    len: 0.04 + Math.random() * 0.14,
    hue: i % 5 === 0 ? '#93c5fd' : (i % 3 === 0 ? '#fde68a' : '#ffffff'),
    width: 0.8 + Math.random() * 2.2
  }));

  let warpActive = false;
  let warpStartTime = 0;
  let warpRaf = 0;
  let warpTimer = null;
  let warpNavTimer = null;
  let warpProgress = 0;
  let warpMode = 'blackhole'; // 'blackhole' | 'wormhole' | 'lightspeed'
  let warpTargetUrl = 'resume.html';
  let warpGalaxy = null;
  const WARP_DURATION_MS = 2900;

  function resizeWarpCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    warpCanvas.width = Math.floor(window.innerWidth * dpr);
    warpCanvas.height = Math.floor(window.innerHeight * dpr);
    wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeWarpCanvas();

  function renderWarpFrame(now) {
    if (!warpActive) return;
    if (!warpStartTime) warpStartTime = now;
    const elapsedSec = Math.max(0, (now - warpStartTime) / 1000);
    const isLS = warpMode === 'lightspeed';
    const isWH = warpMode === 'wormhole';

    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(cx, cy) * 1.15;

    if (isLS) {
      // Infinite looping Light-Speed Hyperspace Travel (NO redirect, seamless loop!)
      const ramp = Math.min(1, elapsedSec / 1.1);
      const pulse = 0.85 + 0.15 * Math.sin(elapsedSec * 1.8);
      wCtx.fillStyle = `rgba(0, 0, 0, ${0.22 - ramp * 0.06})`;
      wCtx.fillRect(0, 0, w, h);

      const gGlow = wCtx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.65);
      gGlow.addColorStop(0, `rgba(219, 234, 254, ${0.09 * ramp * pulse})`);
      gGlow.addColorStop(0.42, `rgba(147, 197, 253, ${0.05 * ramp * pulse})`);
      gGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      wCtx.fillStyle = gGlow;
      wCtx.fillRect(0, 0, w, h);

      WARP_STARS.forEach((s, i) => {
        s.dist += s.speed * (0.015 + ramp * 0.068);
        if (s.dist > 1.25) s.dist = 0.03 + Math.random() * 0.1;
        const r1 = s.dist * maxR;
        const streakLen = s.len * maxR * (0.45 + ramp * 1.75) * s.dist;
        const r0 = Math.max(0, r1 - streakLen);
        wCtx.strokeStyle = i % 5 === 0 ? '#bae6fd' : (i % 4 === 0 ? '#fef3c7' : '#ffffff');
        wCtx.lineWidth = s.width * (0.75 + ramp * 0.95);
        wCtx.globalAlpha = Math.min(1, (0.35 + ramp * 0.62) * (0.35 + s.dist * 0.78));
        wCtx.beginPath();
        wCtx.moveTo(cx + Math.cos(s.angle) * r0, cy + Math.sin(s.angle) * r0);
        wCtx.lineTo(cx + Math.cos(s.angle) * r1, cy + Math.sin(s.angle) * r1);
        wCtx.stroke();
      });
      wCtx.globalAlpha = 1;

      if (warpGalaxy) {
        warpTitle.textContent = `TRAVELING TO ${warpGalaxy.name.toUpperCase()}`;
        warpSub.textContent = `LIGHT SPEED • 299,792 km/s • ${warpGalaxy.sub.toUpperCase()}`;
      }
      warpFlash.style.opacity = '0';
      warpBlackout.style.opacity = '0';
      warpProgress = Math.min(0.62, ramp * 0.62);
      warpRaf = requestAnimationFrame(renderWarpFrame);
      return;
    }

    warpProgress = Math.max(0, Math.min(1, (now - warpStartTime) / WARP_DURATION_MS));
    const p = warpProgress;
    const ease = p * p * (3 - 2 * p);
    const accel = Math.pow(p, 1.85);

    // Motion-blur deep space tunnel fade
    wCtx.fillStyle = `rgba(0, 0, 0, ${0.18 + (1 - ease) * 0.34})`;
    wCtx.fillRect(0, 0, w, h);

    // Ambient glow (warm amber for Black Hole, subtle starlight silver for Interstellar Wormhole!)
    const glowR = maxR * (0.28 + ease * 0.55);
    const gGlow = wCtx.createRadialGradient(cx, cy, 8, cx, cy, glowR);
    if (isWH) {
      gGlow.addColorStop(0, `rgba(226, 232, 240, ${0.08 + accel * 0.48})`);
      gGlow.addColorStop(0.42, `rgba(148, 163, 184, ${0.06 + accel * 0.24})`);
      gGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      gGlow.addColorStop(0, `rgba(255, 224, 150, ${0.1 + accel * 0.55})`);
      gGlow.addColorStop(0.4, `rgba(234, 88, 12, ${0.12 + accel * 0.35})`);
      gGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    wCtx.fillStyle = gGlow;
    wCtx.fillRect(0, 0, w, h);

    // 240 relativistic radial star streaks exploding outward from the singularity/portal!
    WARP_STARS.forEach((s, i) => {
      s.dist += s.speed * (0.012 + accel * 0.085);
      if (s.dist > 1.25) s.dist = 0.05 + Math.random() * 0.14;
      const r1 = s.dist * maxR;
      const streakLen = s.len * maxR * (0.28 + accel * 2.15) * s.dist;
      const r0 = Math.max(0, r1 - streakLen);
      const x0 = cx + Math.cos(s.angle) * r0;
      const y0 = cy + Math.sin(s.angle) * r0;
      const x1 = cx + Math.cos(s.angle) * r1;
      const y1 = cy + Math.sin(s.angle) * r1;

      wCtx.strokeStyle = isWH
        ? (i % 4 === 0 ? '#e7e5e4' : (i % 2 === 0 ? '#cbd5e1' : '#ffffff'))
        : s.hue;
      wCtx.lineWidth = s.width * (0.65 + accel * 1.45);
      wCtx.globalAlpha = Math.min(1, (0.22 + p * 0.85) * (0.5 + s.dist * 0.7));
      wCtx.beginPath();
      wCtx.moveTo(x0, y0);
      wCtx.lineTo(x1, y1);
      wCtx.stroke();
    });
    wCtx.globalAlpha = 1;

    // Rotating gravitational lensing / wormhole vortex ring!
    const ringR = Math.min(w, h) * (0.14 + accel * 0.52);
    wCtx.save();
    wCtx.translate(cx, cy);
    wCtx.rotate(p * (isWH ? -3.2 : 3.8));

    // Expanding portal/singularity eye
    wCtx.fillStyle = '#000000';
    wCtx.beginPath();
    wCtx.arc(0, 0, Math.max(12, ringR * 0.86), 0, Math.PI * 2);
    wCtx.fill();

    // Multi-layered relativistic arcs (silver/white refraction for Wormhole, amber/gold for Black Hole)
    for (let k = 0; k < 3; k++) {
      wCtx.strokeStyle = isWH
        ? (k === 0 ? '#f8fafc' : (k === 1 ? '#cbd5e1' : '#e7e5e4'))
        : (k === 0 ? '#fef3c7' : (k === 1 ? '#fb923c' : '#38bdf8'));
      wCtx.lineWidth = (isWH ? (k === 0 ? 3.5 : (k === 1 ? 6 : 2)) : (k === 0 ? 5 : (k === 1 ? 14 : 3))) * (0.7 + accel * 1.5);
      wCtx.globalAlpha = isWH ? (k === 0 ? 0.65 + accel * 0.3 : 0.25 + accel * 0.35) : (k === 2 ? 0.35 + accel * 0.4 : 0.72 + accel * 0.28);
      wCtx.shadowColor = isWH ? '#e2e8f0' : (k === 2 ? '#38bdf8' : '#fb923c');
      wCtx.shadowBlur = isWH ? (14 + accel * 24) : (24 + accel * 36);
      wCtx.beginPath();
      wCtx.ellipse(0, 0, ringR * (1 + k * 0.06), ringR * (0.94 - k * 0.04), k * 0.7, 0, Math.PI * 2);
      wCtx.stroke();
    }
    wCtx.restore();
    wCtx.globalAlpha = 1;
    wCtx.shadowBlur = 0;

    // Synchronized telemetry text stages
    if (isWH) {
      if (p < 0.38) {
        warpTitle.textContent = 'ENTERING WORMHOLE';
        warpSub.textContent = 'SPACETIME BRIDGE • CODEMEG SERVICES';
      } else if (p < 0.74) {
        warpTitle.textContent = 'WARPING THROUGH HYPERSPACE';
        warpSub.textContent = 'EINSTEIN-ROSEN BRIDGE • 99.9% c';
      } else {
        warpTitle.textContent = 'ARRIVING AT CODEMEG…';
        warpSub.textContent = 'PORTAL EXIT • LOADING SERVICES';
      }
    } else if (p < 0.38) {
      warpTitle.textContent = 'APPROACHING EVENT HORIZON';
      warpSub.textContent = 'GARGANTUA • TIME DILATION ACTIVE';
    } else if (p < 0.74) {
      warpTitle.textContent = 'CROSSING SINGULARITY';
      warpSub.textContent = 'GRAVITATIONAL LENSING • 99.9% c';
    } else {
      warpTitle.textContent = 'ENTERING RESUME DIMENSION…';
      warpSub.textContent = 'HORIZON BREACHED • LOADING CV';
    }

    // Peak horizon flash -> pure black fade into destination
    const flashOp = p > 0.70 && p < 0.92 ? Math.sin(((p - 0.70) / 0.22) * Math.PI) * 0.92 : 0;
    warpFlash.style.opacity = String(flashOp);
    const blackOp = p > 0.84 ? Math.min(1, (p - 0.84) / 0.14) : 0;
    warpBlackout.style.opacity = String(blackOp);

    if (p >= 1) {
      warpActive = false;
      clearTimeout(warpNavTimer);
      window.location.href = warpTargetUrl;
      return;
    }
    warpRaf = requestAnimationFrame(renderWarpFrame);
  }

  function startBlackHoleWarp(mode = 'blackhole', targetUrl = 'resume.html') {
    if (warpActive) return;
    warpMode = mode;
    warpTargetUrl = targetUrl;
    warpActive = true;
    warpProgress = 0;
    warpStartTime = 0; // Set on first rAF timestamp so (now - warpStartTime) is never negative!
    resizeWarpCanvas();
    wCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    warpFlash.style.background = mode === 'wormhole'
      ? 'radial-gradient(circle, #ffffff 0%, #e2e8f0 38%, #000000 100%)'
      : 'radial-gradient(circle, #ffffff 0%, #fde68a 38%, #000000 100%)';
    warpFlash.style.opacity = '0';
    warpBlackout.style.opacity = '0';
    warpOverlay.classList.add('active');
    camDist = 1.0; // Dramatic plunge right into the portal / Event Horizon!
    setHint(mode === 'wormhole'
      ? 'Warping to CodeMeg Services… Press Esc to abort'
      : 'Crossing Event Horizon… Press Esc to abort');
    SolarAudio.playBlackHoleDive();
    clearTimeout(warpNavTimer);
    // Guaranteed failsafe redirect even if rAF is throttled or drops frames
    warpNavTimer = setTimeout(() => {
      if (warpActive) {
        warpActive = false;
        window.location.href = warpTargetUrl;
      }
    }, WARP_DURATION_MS + 350);
    warpRaf = requestAnimationFrame(renderWarpFrame);
  }

  function startLightspeed(galaxy) {
    if (warpActive || !galaxy) return;
    clearTimeout(warpTimer);
    clearTimeout(warpNavTimer);
    warpMode = 'lightspeed';
    warpGalaxy = galaxy;
    warpTargetUrl = null;
    warpActive = true;
    warpProgress = 0;
    warpStartTime = 0;
    resizeWarpCanvas();
    wCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    warpFlash.style.opacity = '0';
    warpBlackout.style.opacity = '0';
    warpOverlay.classList.add('active', 'lightspeed');
    warpTitle.textContent = `TRAVELING TO ${galaxy.name.toUpperCase()}`;
    warpSub.textContent = `LIGHT SPEED • 299,792 km/s • ${galaxy.sub.toUpperCase()}`;
    setHint(`Traveling to ${galaxy.name} at light speed • Press Esc to return`);
    SolarAudio.playLightspeedLoop();
    warpRaf = requestAnimationFrame(renderWarpFrame);
  }

  function cancelBlackHoleWarp() {
    clearTimeout(warpTimer);
    clearTimeout(warpNavTimer);
    warpTimer = null;
    warpNavTimer = null;
    warpActive = false;
    warpProgress = 0;
    warpGalaxy = null;
    cancelAnimationFrame(warpRaf);
    SolarAudio.stopDive();
    warpOverlay.classList.remove('active', 'lightspeed');
    warpFlash.style.opacity = '0';
    warpBlackout.style.opacity = '0';
    if (camera.fov !== 52) {
      camera.fov = 52;
      camera.updateProjectionMatrix();
    }
    if (currentStop === -1) {
      setHint('Scroll down to zoom to Sun • Drag to orbit 360° • Click any planet');
    }
  }

  // =========================================================================
  // 7. SLOW, SMOOTH TWO-STEP SCROLL CHOREOGRAPHY:
  //    Scroll 1 -> Glide SLOWLY to planet (card CLOSED so you admire it!)
  //    Scroll 2 -> Open planet details card!
  //    Scroll 3 -> Close card & glide SLOWLY to next planet!
  //    Black Hole: Scroll 1 -> Glide to Gargantua • Scroll 2 -> INTERSTELLAR WARP -> resume.html!
  // =========================================================================
  let paused = false;
  let camTheta = 0.25, camPhi = 1.06, camDist = 74;
  const targetLook = new THREE.Vector3(0, 0, 0);
  const currentLook = new THREE.Vector3(0, 0, 0);
  let focusObj = null;

  let currentStop = -1;       // -1 = overview, 0..6 = BODIES[i]
  let currentPhase = 'overview'; // 'overview' | 'zoom' | 'card'
  let isTransitioning = false;
  let openCardTimer = null;
  let unlockTimer = null;

  function setHint(text) {
    if (hint) hint.textContent = text;
  }

  function highlightNav(id) {
    document.querySelectorAll('.snp-row').forEach((r) => r.classList.toggle('active', r.dataset.body === id));
  }

  function openPanel(id) {
    if (!sectionMap[id]) return;
    Object.values(sectionMap).forEach((s) => s.classList.remove('solar-panel-open'));
    sectionMap[id].classList.add('solar-panel-open');
    sectionMap[id].scrollTop = 0;
    document.body.classList.add('panel-open');
    openSectionId = id;
    currentPhase = 'card';
    tooltip.classList.remove('visible');
    SolarAudio.playCardOpen();

    if (id === 'overview') {
      document.querySelectorAll('.overview-number').forEach((el) => {
        const tgt = el.getAttribute('data-target');
        if (tgt) el.textContent = `${tgt}+`;
      });
    }
    highlightNav(id);
  }

  function closePanel() {
    clearTimeout(openCardTimer);
    cancelBlackHoleWarp();
    if (!openSectionId) return;
    Object.values(sectionMap).forEach((s) => s.classList.remove('solar-panel-open'));
    document.body.classList.remove('panel-open');
    openSectionId = null;
    if (currentStop >= 0) {
      currentPhase = 'zoom';
      const b = BODIES[currentStop];
      setHint(b && b.isBlackHole
        ? 'Scroll down to enter Event Horizon & open Resume'
        : 'Scroll down for details • Scroll up for previous planet');
    }
  }

  // Slow cinematic camera flight to a stop.
  // openAfter = false -> 2-step scroll mode (zoom first, card stays closed until next scroll!)
  // openAfter = true  -> direct click mode (glide close, then open card / launch BH warp!)
  function goToStop(stopIdx, openAfter = false) {
    clearTimeout(openCardTimer);
    clearTimeout(unlockTimer);
    cancelBlackHoleWarp();

    const clamped = Math.max(-1, Math.min(BODIES.length - 1, stopIdx));
    isTransitioning = true;

    // Close any open card cleanly before moving to the next planet
    if (openSectionId) {
      Object.values(sectionMap).forEach((s) => s.classList.remove('solar-panel-open'));
      document.body.classList.remove('panel-open');
      openSectionId = null;
    }

    currentStop = clamped;

    if (clamped === -1) {
      focusObj = null;
      camDist = 74;
      camPhi = 1.06;
      camTheta = 0.25;
      currentPhase = 'overview';
      targetLook.set(0, 0, 0);
      highlightNav(null);
      setHint('Scroll down to zoom to Sun • Drag to orbit 360°');
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1150);
      return;
    }

    const b = BODIES[clamped];
    currentPhase = 'zoom';
    highlightNav(b.id);
    SolarAudio.playPlanet(b.id);

    if (b.isSun) {
      focusObj = sunMesh;
      camDist = 20;
      camPhi = 1.18;
    } else {
      const p = planets.find((pl) => pl.body.id === b.id);
      focusObj = p ? p.holder : null;
      camDist = (b.isBlackHole || b.isWormhole) ? 22 : Math.max(8.8, b.size * 4.9);
      camPhi = (b.isBlackHole || b.isWormhole) ? 1.32 : 1.2;
      if (p) {
        camTheta = b.isBlackHole ? 0.62 : (b.isWormhole ? -0.45 : Math.atan2(p.holder.position.x, p.holder.position.z) + 0.55);
      }
    }

    if (b.isBlackHole) {
      clearTimeout(warpTimer);
      setHint('Gargantua Black Hole • Click or scroll again to enter Event Horizon');
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1100);
    } else if (b.isWormhole) {
      clearTimeout(warpTimer);
      setHint('Service Wormhole • Click or scroll again to warp to CodeMeg');
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1100);
    } else {
      setHint(`${b.full} • Click or scroll again for details • Esc to zoom out`);
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1100);
    }
  }

  function showCurrentCard() {
    if (currentStop < 0 || currentStop >= BODIES.length) return;
    const b = BODIES[currentStop];
    isTransitioning = true;
    if (b.isBlackHole) {
      startBlackHoleWarp('blackhole', 'resume.html');
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1000);
      return;
    }
    if (b.isWormhole) {
      startBlackHoleWarp('wormhole', b.targetUrl || 'https://sanjeevstack.in/codemeg/');
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 1000);
      return;
    }
    openPanel(b.id);
    setHint('Scroll down for next planet • Scroll up to admire • Esc to close');
    unlockTimer = setTimeout(() => { isTransitioning = false; }, 620);
  }

  function handleStepDown() {
    if (warpActive || isTransitioning) return;
    if (currentStop === -1) {
      goToStop(0, false); // Overview -> Zoom to Sun (card closed)
    } else if (currentPhase === 'zoom') {
      showCurrentCard(); // Same planet -> Open details (or at Black Hole -> launch warp!)
    } else if (currentStop < BODIES.length - 1) {
      goToStop(currentStop + 1, false); // Open card -> Close & glide slowly to next planet!
    } else {
      startBlackHoleWarp();
    }
  }

  function handleStepUp() {
    if (warpActive || isTransitioning) return;
    if (currentStop === -1) return;
    if (currentPhase === 'card') {
      isTransitioning = true;
      closePanel(); // Close card first so user sees planet up close
      unlockTimer = setTimeout(() => { isTransitioning = false; }, 520);
    } else if (currentStop > 0) {
      goToStop(currentStop - 1, false); // Glide slowly to previous planet (card closed)
    } else {
      goToStop(-1, false); // Sun -> Overview
    }
  }

  // Strict two-step selection everywhere (3D click, nav panel click, header link click):
  // 1st click -> zoom slowly to planet/Black Hole (no auto-open / no auto-enter!)
  // 2nd click (or scroll down) while zoomed -> open planet card / enter Black Hole!
  function selectBody(id) {
    if (warpActive) return;
    const idx = BODIES.findIndex((x) => x.id === id);
    if (idx < 0) return;
    if (idx === currentStop && currentPhase === 'zoom') {
      showCurrentCard();
    } else {
      goToStop(idx, false);
    }
  }

  function flyToBody(id, alsoOpen = false) {
    const idx = BODIES.findIndex((x) => x.id === id);
    if (idx >= 0) goToStop(idx, alsoOpen);
  }

  function resetView() {
    cancelBlackHoleWarp();
    goToStop(-1, false);
  }

  navPanel.querySelectorAll('.snp-row').forEach((btn) => {
    btn.addEventListener('click', () => selectBody(btn.dataset.body));
  });

  document.querySelectorAll('header a[href^="#"], header a[href*="codemeg"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '';
      if (href.includes('codemeg')) {
        e.preventDefault();
        e.stopPropagation();
        selectBody('service-wormhole');
        return;
      }
      const id = href.slice(1);
      if (sectionMap[id]) {
        e.preventDefault();
        e.stopPropagation();
        selectBody(id);
      }
    }, true);
  });

  ctrlBar.querySelector('#shPauseBtn').addEventListener('click', (e) => {
    paused = !paused;
    e.currentTarget.textContent = paused ? '▶ Play Orbits' : '⏸ Pause Orbits';
  });
  ctrlBar.querySelector('#shResetBtn').addEventListener('click', resetView);
  ctrlBar.querySelector('#shSoundBtn').addEventListener('click', (e) => {
    const on = SolarAudio.toggle();
    e.currentTarget.innerHTML = on ? '&#128266; Sound On' : '&#128263; Sound Off';
    e.currentTarget.classList.toggle('sound-on', on);
    e.currentTarget.classList.toggle('sound-off', !on);
    if (on) SolarAudio.playCardOpen();
  });

  // Orbit drag + raycast click
  let dragging = false, lastX = 0, lastY = 0, dragDist = 0, hoveredBody = null, hoveredGalaxy = null;
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (dragging && !openSectionId) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX; lastY = e.clientY;
      camTheta -= dx * 0.0055;
      // Full 360° vertical orbit: drag freely from TOP view all the way to BOTTOM view!
      camPhi = Math.max(0.14, Math.min(Math.PI - 0.14, camPhi - dy * 0.005));
    }

    if (!openSectionId && e.target === canvas) {
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(interactives, false);
      if (hits.length > 0) {
        hoveredBody = hits[0].object.userData.body;
        hoveredGalaxy = null;
        canvas.style.cursor = 'pointer';
        const isZoomedHere = currentStop >= 0 && BODIES[currentStop].id === hoveredBody.id && currentPhase === 'zoom';
        if (hoveredBody.isBlackHole) {
          tooltip.innerHTML = isZoomedHere
            ? `<strong>${hoveredBody.full}</strong><span>Click or scroll again to enter Event Horizon</span>`
            : `<strong>${hoveredBody.full}</strong><span>Click to zoom close &bull; 2nd click enters CV</span>`;
        } else if (hoveredBody.isWormhole) {
          tooltip.innerHTML = isZoomedHere
            ? `<strong>${hoveredBody.full}</strong><span>Click or scroll again to warp to CodeMeg</span>`
            : `<strong>${hoveredBody.full}</strong><span>Click to zoom close &bull; 2nd click opens Service</span>`;
        } else {
          tooltip.innerHTML = isZoomedHere
            ? `<strong>${hoveredBody.full}</strong><span>Click or scroll again to open details</span>`
            : `<strong>${hoveredBody.full}</strong><span>Click to zoom close &bull; ${hoveredBody.sub}</span>`;
        }
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY}px`;
        tooltip.classList.add('visible');
      } else {
        hoveredBody = null;
        // Hover-only galaxy name tooltip (never zooms or moves camera on click!)
        const gHits = raycaster.intersectObjects(galaxyMeshes, false).filter((h) => {
          if (!h.uv) return true;
          const dx = h.uv.x - 0.5, dy = h.uv.y - 0.5;
          return Math.hypot(dx, dy) < 0.44;
        });
        if (gHits.length > 0 && gHits[0].object.userData.galaxy) {
          const gal = gHits[0].object.userData.galaxy;
          hoveredGalaxy = gal;
          canvas.style.cursor = 'pointer';
          tooltip.innerHTML = `<strong>${gal.name}</strong><span>${gal.sub} &bull; Click for light-speed travel</span>`;
          tooltip.style.left = `${e.clientX}px`;
          tooltip.style.top = `${e.clientY}px`;
          tooltip.classList.add('visible');
        } else {
          hoveredGalaxy = null;
          canvas.style.cursor = dragging ? 'grabbing' : 'grab';
          tooltip.classList.remove('visible');
        }
      }
    } else {
      hoveredBody = null;
      hoveredGalaxy = null;
      tooltip.classList.remove('visible');
    }
  }, { passive: true });

  canvas.addEventListener('click', () => {
    if (dragDist > 6 || openSectionId || warpActive) return;
    if (hoveredBody) {
      selectBody(hoveredBody.id);
    } else if (hoveredGalaxy) {
      startLightspeed(hoveredGalaxy);
    }
  });

  // **TWO-STEP SLOW SCROLL CHOREOGRAPHY**:
  // Scroll 1 -> Glide SLOWLY to planet (card stays closed so you admire it!)
  // Scroll 2 -> Open planet details card (or Interstellar warp at Black Hole!)
  // Scroll 3 -> Close card & glide SLOWLY to next planet!
  window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (Math.abs(e.deltaY) < 16) return;
    if (e.deltaY > 0) handleStepDown();
    else handleStepUp();
  }, { passive: true });

  // Keyboard support (ArrowDown/Up, PageDown/Up, Escape)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes((e.target && e.target.tagName) || '')) return;
    if (e.key === 'Escape') {
      if (warpActive) { resetView(); return; }
      if (openSectionId) closePanel();
      else resetView();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      handleStepDown();
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      handleStepUp();
    }
  });

  // Touch swipe support (mobile)
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length) touchStartY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length) return;
    const dy = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(dy) < 55) return;
    if (dy > 0) handleStepDown();
    else handleStepUp();
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.25));
    starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2.25);
    resizeWarpCanvas();
  }, { passive: true });

  // =========================================================================
  // 8. ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  const worldPos = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    sunMat.uniforms.uTime.value = t;
    bhDiskMats.forEach((m) => { m.uniforms.uTime.value = t; });
    sunMesh.rotation.y += dt * 0.14;
    beltGroup.rotation.y += dt * (paused ? 0 : 0.028);
    starMat.uniforms.uTime.value = t;
    starField.rotation.y = t * 0.0038;

    // Distant spiral galaxies slowly rotating across the background
    distantGalaxies.forEach((g) => { g.mesh.rotation.z += dt * g.speed; });

    planets.forEach((p, idx) => {
      if (p.body.fixedPos) {
        p.holder.position.set(p.body.fixedPos[0], p.body.fixedPos[1], p.body.fixedPos[2]);
      } else {
        if (!paused) p.angle += p.body.speed * dt;
        p.holder.position.set(Math.cos(p.angle) * p.body.radius, 0, Math.sin(p.angle) * p.body.radius);
      }
      p.mesh.rotation.y += dt * (0.42 + idx * 0.08);
      if (p.moon) {
        if (p.moon.userData && p.moon.userData.isDust) {
          p.moon.rotation.y = t * 0.6;
          if (p.moon.userData.lensHalo) {
            p.moon.userData.lensHalo.lookAt(camera.position);
          }
        } else {
          p.moon.position.set(Math.cos(t * 2.0 + idx) * (p.body.size * 1.95), Math.sin(t * 1.4 + idx) * 0.35, Math.sin(t * 2.0 + idx) * (p.body.size * 1.95));
        }
      }
      if (p.ringMat) {
        const isHi = (hoveredBody && hoveredBody.id === p.body.id) || (focusObj === p.holder);
        p.ringMat.opacity = isHi ? 0.9 : 0.26;
      }
    });

    // Shooting star
    shootTimer -= dt;
    if (shootTimer <= 0 && shootProgress < 0) {
      shootProgress = 0;
      shootStart.set((Math.random() - 0.5) * 150, 48 + Math.random() * 36, -100 - Math.random() * 45);
      shootTimer = 5 + Math.random() * 6;
    }
    if (shootProgress >= 0) {
      shootProgress += dt * 1.6;
      shootingStar.position.copy(shootStart).addScaledVector(new THREE.Vector3(-44, -12, 0), shootProgress);
      shootingStar.material.opacity = Math.sin(Math.min(1, shootProgress) * Math.PI) * 0.92;
      if (shootProgress >= 1) { shootProgress = -1; shootingStar.material.opacity = 0; }
    }

    if (focusObj) {
      focusObj.getWorldPosition(worldPos);
      targetLook.copy(worldPos);
    }
    const lookLerp = warpActive ? 0.11 : 0.036;
    const posLerp  = warpActive ? 0.085 : 0.038;
    currentLook.lerp(targetLook, lookLerp);

    const dx = currentLook.x + camDist * Math.sin(camPhi) * Math.sin(camTheta);
    const dy = currentLook.y + camDist * Math.cos(camPhi);
    const dz = currentLook.z + camDist * Math.sin(camPhi) * Math.cos(camTheta);
    camera.position.lerp(new THREE.Vector3(dx, dy, dz), posLerp);

    // Interstellar gravitational stretch (FOV warp) + subtle horizon turbulence
    const targetFov = warpActive ? (52 + Math.pow(warpProgress, 1.5) * 66) : 52;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * 0.12;
      camera.updateProjectionMatrix();
    }
    if (warpActive && warpProgress > 0.25) {
      const shake = (warpProgress - 0.25) * 0.35;
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake;
    }

    camera.lookAt(currentLook);

    renderer.render(scene, camera);
  }
  animate();

  window.SolarHome = { flyToBody, openPanel, closePanel, resetView, startBlackHoleWarp };
})();
