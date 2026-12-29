/**
 * SANJEEV.STACK — Next-Level 3D Scrollytelling & Shader Engine
 * Stack: Three.js r128 (Custom GLSL Shaders), GSAP + ScrollTrigger, Lenis
 * Zero-conflict scrollRig / motionRig architecture + full interactive UI.
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. ENVIRONMENT & CAPABILITY DETECTION
  // =========================================================================
  const isMobile = window.innerWidth < 768 || ('ontouchstart' in window && window.innerWidth < 1024);
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fxHigh = !prefersReducedMotion;

  function isWebGLAvailable() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (_) {
      return false;
    }
  }

  function getCurrentTheme() {
    return document.body.classList.contains('dark') ? 'dark' : 'light';
  }

  function hideLoader() {
    const loader = document.getElementById('scene-loader');
    if (loader && !loader.classList.contains('hidden')) {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 750);
    }
  }

  // =========================================================================
  // 2. THEME PALETTES & SMOOTH COLOR LERP TARGETS
  // =========================================================================
  const PALETTES = {
    dark: {
      coreA: 0x00f0ff,
      coreB: 0xa855f7,
      wire: 0x00f0ff,
      innerCage: 0x6366f1,
      ring1: 0x00f0ff,
      ring2: 0x818cf8,
      ring3: 0xd946ef,
      node: 0x38bdf8,
      nodeEmissive: 0xa855f7,
      line: 0x00f0ff,
      particles: 0x7dd3fc,
      terrain: 0x00f0ff,
      terrainB: 0x7c3aed,
      shock: 0x00f0ff,
      fog: 0x05060b,
      ambient: 0x1e2444,
      light1: 0x00f0ff,
      light2: 0xd946ef,
      meta: '#05060b',
      terrainOpacity: 0.28,
      wireOpacity: 0.36
    },
    light: {
      coreA: 0x2563eb,
      coreB: 0x7c3aed,
      wire: 0x1e40af,
      innerCage: 0x4f46e5,
      ring1: 0x2563eb,
      ring2: 0x6366f1,
      ring3: 0x7c3aed,
      node: 0x1d4ed8,
      nodeEmissive: 0x6366f1,
      line: 0x3b82f6,
      particles: 0x475569,
      terrain: 0x2563eb,
      terrainB: 0x7c3aed,
      shock: 0x2563eb,
      fog: 0xf3f6fc,
      ambient: 0xe2e8f0,
      light1: 0x3b82f6,
      light2: 0x7c3aed,
      meta: '#f3f6fc',
      terrainOpacity: 0.16,
      wireOpacity: 0.26
    }
  };

  // =========================================================================
  // 3. LENIS SMOOTH SCROLL
  // =========================================================================
  let lenis = null;

  function initLenis() {
    if (prefersReducedMotion || typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: isMobile ? 0.95 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Intercept anchor clicks for silky Lenis navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target && lenis) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -64, duration: 1.1 });
        }
      });
    });
  }

  // =========================================================================
  // 4. THREE.JS NEXT-LEVEL SHADER SCENE
  // =========================================================================
  let scene, camera, renderer;
  let coreGroup, plasmaCore, plasmaMat, outerWire, outerEdges, innerCage;
  let ringGroups = [];
  let dataPackets = [];
  let nodes = [];
  let neuralLines, neuralLinePositions, neuralLineColors;
  let shockwaveMesh, shockwaveMat;
  let terrainMesh, terrainMat;
  let particleNear, particleFar;
  let ambientLight, pointLightA, pointLightB;
  let pulseStrength = 0;
  let shockwaveProgress = 1; // 1 = idle, 0->1 = expanding
  let accentOverrideColor = null;
  let accentOverrideAmount = 0;

  // Current & Target color state for buttery theme morphing
  const activeColors = {};
  const targetColors = {};

  function initColorTargets(theme) {
    const p = PALETTES[theme];
    ['coreA', 'coreB', 'wire', 'innerCage', 'ring1', 'ring2', 'ring3', 'node', 'nodeEmissive', 'line', 'particles', 'terrain', 'terrainB', 'shock', 'fog', 'ambient', 'light1', 'light2'].forEach((k) => {
      if (!activeColors[k]) activeColors[k] = new THREE.Color(p[k]);
      targetColors[k] = new THREE.Color(p[k]);
    });
  }

  function createGlowTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.78)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Smooth scroll waypoint keyframes (zero fight with rAF!)
  const SCROLL_KEYFRAMES = [
    // 0: Hero (core framed on right on desktop, centered below on mobile)
    { t: 0.0, coreX: 2.35, coreY: 0.05, coreZ: 0.0, scale: 1.05, camX: 0.0, camY: 0.15, camZ: 8.1, ringSpread: 1.0, terrainY: -3.5 },
    // 1: Highlights
    { t: 0.2, coreX: -2.5, coreY: 0.2, coreZ: -0.6, scale: 0.96, camX: 0.5, camY: -0.1, camZ: 7.4, ringSpread: 1.28, terrainY: -3.1 },
    // 2: Skills
    { t: 0.42, coreX: 2.6, coreY: -0.25, coreZ: -0.4, scale: 1.12, camX: -0.6, camY: -0.35, camZ: 7.1, ringSpread: 1.18, terrainY: -3.4 },
    // 3: Projects
    { t: 0.64, coreX: 0.0, coreY: 0.35, coreZ: -2.0, scale: 1.32, camX: 0.0, camY: 0.2, camZ: 8.6, ringSpread: 1.42, terrainY: -2.9 },
    // 4: Blogs
    { t: 0.82, coreX: -2.2, coreY: -0.2, coreZ: -0.9, scale: 0.95, camX: 0.4, camY: 0.4, camZ: 7.9, ringSpread: 1.15, terrainY: -2.7 },
    // 5: Certificates & Footer
    { t: 1.0, coreX: 0.0, coreY: 0.3, coreZ: -1.4, scale: 0.88, camX: 0.0, camY: 0.65, camZ: 9.2, ringSpread: 1.05, terrainY: -2.4 }
  ];

  const scrollRig = {
    coreX: isMobile ? 0 : 2.35,
    coreY: 0.05,
    coreZ: 0,
    scale: isMobile ? 0.68 : 1.05,
    camX: 0,
    camY: 0.15,
    camZ: isMobile ? 8.8 : 8.1,
    ringSpread: 1.0,
    terrainY: -3.5
  };

  function sampleKeyframes(progress) {
    const p = Math.max(0, Math.min(1, progress));
    let a = SCROLL_KEYFRAMES[0];
    let b = SCROLL_KEYFRAMES[SCROLL_KEYFRAMES.length - 1];
    for (let i = 0; i < SCROLL_KEYFRAMES.length - 1; i++) {
      if (p >= SCROLL_KEYFRAMES[i].t && p <= SCROLL_KEYFRAMES[i + 1].t) {
        a = SCROLL_KEYFRAMES[i];
        b = SCROLL_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, b.t - a.t);
    const local = (p - a.t) / span;
    const ease = local * local * (3 - 2 * local); // smoothstep

    const lerp = (x, y) => x + (y - x) * ease;
    return {
      coreX: isMobile ? 0 : lerp(a.coreX, b.coreX),
      coreY: isMobile ? (0.35 - p * 0.5) : lerp(a.coreY, b.coreY),
      coreZ: lerp(a.coreZ, b.coreZ) - (isMobile ? 0.9 : 0),
      scale: lerp(a.scale, b.scale) * (isMobile ? 0.64 : 1.0),
      camX: isMobile ? 0 : lerp(a.camX, b.camX),
      camY: lerp(a.camY, b.camY),
      camZ: lerp(a.camZ, b.camZ) + (isMobile ? 0.9 : 0),
      ringSpread: lerp(a.ringSpread, b.ringSpread),
      terrainY: lerp(a.terrainY, b.terrainY)
    };
  }

  // Mouse & scroll tracking
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;
  let smoothScroll = 0;
  const maxNeuralLinks = isMobile ? 48 : 130;

  function triggerPulse(customHex) {
    pulseStrength = 1.0;
    shockwaveProgress = 0.0;
    if (typeof customHex === 'number') {
      accentOverrideColor = new THREE.Color(customHex);
      accentOverrideAmount = 0.85;
    }
  }

  function initThreeScene(canvas) {
    const theme = getCurrentTheme();
    initColorTargets(theme);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(PALETTES[theme].fog, 0.048);

    camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(scrollRig.camX, scrollRig.camY, scrollRig.camZ);

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Lights
    ambientLight = new THREE.AmbientLight(PALETTES[theme].ambient, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(6, 8, 6);
    scene.add(dirLight);

    pointLightA = new THREE.PointLight(PALETTES[theme].light1, 3.2, 24);
    pointLightA.position.set(-4, 2, 5);
    scene.add(pointLightA);

    pointLightB = new THREE.PointLight(PALETTES[theme].light2, 3.2, 24);
    pointLightB.position.set(4, -2, 5);
    scene.add(pointLightB);

    buildNeuralCore(theme);
    buildDigitalTerrain(theme);
    buildParticleLayers(theme);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  function buildNeuralCore(theme) {
    const p = PALETTES[theme];
    coreGroup = new THREE.Group();
    coreGroup.position.set(scrollRig.coreX, scrollRig.coreY, scrollRig.coreZ);
    coreGroup.scale.setScalar(scrollRig.scale);

    // 1. Custom GLSL Plasma Fresnel Core Sphere
    const coreGeo = new THREE.IcosahedronGeometry(1.18, isMobile ? 28 : 42);
    plasmaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uColorA: { value: activeColors.coreA.clone() },
        uColorB: { value: activeColors.coreB.clone() }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPulse;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;

        float wave(vec3 p) {
          float n = sin(p.x * 2.8 + uTime * 1.1) * cos(p.y * 2.6 - uTime * 0.9) * sin(p.z * 2.8 + uTime * 0.7);
          float n2 = sin(p.x * 5.2 - uTime * 1.7 + p.z * 3.0) * 0.35;
          return n + n2;
        }

        void main() {
          float n = wave(position);
          vNoise = n;
          float disp = n * (0.11 + uPulse * 0.16);
          vec3 newPos = position + normal * disp;
          vec4 mvPos = modelViewMatrix * vec4(newPos, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPulse;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;

        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.35);
          float scan = 0.5 + 0.5 * sin(vViewPos.y * 12.0 - uTime * 3.5);
          float mixVal = clamp(0.5 + 0.5 * vNoise + 0.25 * fresnel, 0.0, 1.0);
          vec3 baseCol = mix(uColorA, uColorB, mixVal);
          vec3 rimCol = mix(uColorB, uColorA, scan * 0.5);
          vec3 col = baseCol * (0.55 + fresnel * 1.35 + uPulse * 0.65) + rimCol * fresnel * 0.85;
          float alpha = clamp(0.32 + fresnel * 0.68 + uPulse * 0.18, 0.25, 0.95);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    plasmaCore = new THREE.Mesh(coreGeo, plasmaMat);
    coreGroup.add(plasmaCore);

    // 2. Inner Counter-Rotating Faceted Cage
    const cageGeo = new THREE.OctahedronGeometry(1.68, 0);
    const cageEdge = new THREE.EdgesGeometry(cageGeo);
    innerCage = new THREE.LineSegments(
      cageEdge,
      new THREE.LineBasicMaterial({ color: p.innerCage, transparent: true, opacity: 0.65 })
    );
    coreGroup.add(innerCage);

    // 3. Geodesic Outer Lattice Shell + Wireframe
    const outerGeo = new THREE.IcosahedronGeometry(2.25, 1);
    outerWire = new THREE.Mesh(
      outerGeo,
      new THREE.MeshBasicMaterial({
        color: p.wire,
        wireframe: true,
        transparent: true,
        opacity: p.wireOpacity
      })
    );
    coreGroup.add(outerWire);

    outerEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.58, 0)),
      new THREE.LineBasicMaterial({ color: p.ring2, transparent: true, opacity: 0.22 })
    );
    coreGroup.add(outerEdges);

    // 4. Three Angled Precision Gyroscope Rings + Traveling Energy Packets
    const ringConfigs = [
      { radius: 3.1, tube: 0.014, rx: Math.PI / 3.1, ry: 0.25, rz: 0, speed: 0.32, colorKey: 'ring1' },
      { radius: 3.65, tube: 0.011, rx: -Math.PI / 4.2, ry: Math.PI / 3.4, rz: 0.3, speed: -0.24, colorKey: 'ring2' },
      { radius: 4.18, tube: 0.009, rx: Math.PI / 2.2, ry: -0.35, rz: Math.PI / 6, speed: 0.18, colorKey: 'ring3' }
    ];

    ringGroups = [];
    dataPackets = [];
    const packetGeo = new THREE.SphereGeometry(0.06, 12, 12);

    ringConfigs.forEach((cfg, idx) => {
      const grp = new THREE.Group();
      grp.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, isMobile ? 64 : 110),
        new THREE.MeshBasicMaterial({
          color: p[cfg.colorKey],
          transparent: true,
          opacity: idx === 0 ? 0.55 : 0.36
        })
      );
      grp.add(torus);
      grp.userData = { speed: cfg.speed, colorKey: cfg.colorKey, baseRx: cfg.rx, baseRy: cfg.ry, torus };

      // 2 bright traveling energy packets per ring
      for (let j = 0; j < 2; j++) {
        const pkt = new THREE.Mesh(
          packetGeo,
          new THREE.MeshBasicMaterial({ color: p[cfg.colorKey], transparent: true, opacity: 0.95 })
        );
        pkt.userData = { radius: cfg.radius, angle: j * Math.PI + idx, speed: cfg.speed * 2.2, colorKey: cfg.colorKey };
        grp.add(pkt);
        dataPackets.push(pkt);
      }

      coreGroup.add(grp);
      ringGroups.push(grp);
    });

    // 5. Dynamic Neural Constellation Nodes + Proximity Links
    const nodeCount = isMobile ? 12 : 24;
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    nodes = [];

    for (let i = 0; i < nodeCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: p.node,
        emissive: p.nodeEmissive,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.8
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      const phi = Math.acos(-1 + (2 * i + 1) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;
      const baseR = 2.65 + (i % 3) * 0.48;
      mesh.userData = {
        baseR,
        phi,
        theta,
        speed: (0.14 + (i % 5) * 0.05) * (i % 2 === 0 ? 1 : -1),
        phase: i * 0.7
      };
      coreGroup.add(mesh);
      nodes.push(mesh);
    }

    neuralLinePositions = new Float32Array(maxNeuralLinks * 6);
    neuralLineColors = new Float32Array(maxNeuralLinks * 6);
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(neuralLinePositions, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(neuralLineColors, 3));
    neuralLines = new THREE.LineSegments(
      lGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.48,
        blending: theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending
      })
    );
    coreGroup.add(neuralLines);

    // 6. Expanding 3D Shockwave Ring (click or HUD Pulse button)
    shockwaveMat = new THREE.MeshBasicMaterial({
      color: p.shock,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    shockwaveMesh = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.24, 64), shockwaveMat);
    coreGroup.add(shockwaveMesh);

    scene.add(coreGroup);
  }

  function buildDigitalTerrain(theme) {
    const p = PALETTES[theme];
    const geo = new THREE.PlaneGeometry(46, 26, isMobile ? 28 : 52, isMobile ? 16 : 30);
    terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(p.terrain) },
        uColorB: { value: new THREE.Color(p.terrainB) },
        uOpacity: { value: p.terrainOpacity }
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vHeight;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave1 = sin(pos.x * 0.28 + uTime * 0.65) * 0.42;
          float wave2 = cos(pos.y * 0.35 - uTime * 0.85) * 0.38;
          float ridge = sin((pos.x + pos.y) * 0.18 + uTime * 0.4) * 0.28;
          pos.z += wave1 + wave2 + ridge;
          vHeight = pos.z;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uOpacity;
        varying vec2 vUv;
        varying float vHeight;
        void main() {
          float fadeEdge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x)
                         * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
          vec3 col = mix(uColorB, uColorA, clamp(vHeight * 0.55 + 0.5, 0.0, 1.0));
          gl_FragColor = vec4(col, fadeEdge * uOpacity);
        }
      `,
      wireframe: true,
      transparent: true,
      depthWrite: false
    });
    terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.rotation.x = -Math.PI / 2.25;
    terrainMesh.position.set(0, -3.5, -6.5);
    scene.add(terrainMesh);
  }

  function buildParticleLayers(theme) {
    const p = PALETTES[theme];
    const glowTex = createGlowTexture();

    const makeLayer = (count, spreadX, spreadY, spreadZ, size, opacity) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spreadX;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spreadZ - 2.0;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: p.particles,
        map: glowTex,
        size,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending
      });
      const pts = new THREE.Points(geo, mat);
      scene.add(pts);
      return pts;
    };

    particleNear = makeLayer(isMobile ? 160 : 420, 22, 16, 16, isMobile ? 0.14 : 0.18, 0.55);
    particleFar = makeLayer(isMobile ? 220 : 580, 38, 28, 24, isMobile ? 0.08 : 0.11, 0.34);
  }

  function onResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  }

  // Main render loop (smoothly combines scrollRig + motionRig + mouse + shockwave)
  const clock = typeof THREE !== 'undefined' ? new THREE.Clock() : null;
  const hudCoordsEl = document.getElementById('hudCoords');
  let frameCount = 0;

  function animate() {
    requestAnimationFrame(animate);
    if (!scene || !camera || !renderer || !clock) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const speedMult = fxHigh ? 1.0 : 0.32;

    // 1. Lerp mouse & scroll
    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;
    smoothScroll += (scrollProgress - smoothScroll) * 0.075;

    // 2. Decay pulse & advance shockwave
    pulseStrength = Math.max(0, pulseStrength - dt * 1.45);
    accentOverrideAmount = Math.max(0, accentOverrideAmount - dt * 1.1);
    if (shockwaveProgress < 1) {
      shockwaveProgress = Math.min(1, shockwaveProgress + dt * 1.15);
      const swScale = 1.0 + shockwaveProgress * 3.8;
      shockwaveMesh.scale.setScalar(swScale);
      shockwaveMesh.lookAt(camera.position);
      shockwaveMat.opacity = (1 - shockwaveProgress) * 0.72;
    } else if (shockwaveMat) {
      shockwaveMat.opacity = 0;
    }

    // 3. Smoothly interpolate theme colors
    const cLerp = 0.055;
    Object.keys(targetColors).forEach((k) => {
      activeColors[k].lerp(targetColors[k], cLerp);
    });

    if (scene.fog) scene.fog.color.copy(activeColors.fog);
    if (ambientLight) ambientLight.color.copy(activeColors.ambient);
    if (pointLightA) pointLightA.color.copy(activeColors.light1);
    if (pointLightB) pointLightB.color.copy(activeColors.light2);

    const coreACol = activeColors.coreA.clone();
    if (accentOverrideColor && accentOverrideAmount > 0.01) {
      coreACol.lerp(accentOverrideColor, accentOverrideAmount);
    }

    if (plasmaMat) {
      plasmaMat.uniforms.uTime.value = t * speedMult;
      plasmaMat.uniforms.uPulse.value = pulseStrength;
      plasmaMat.uniforms.uColorA.value.copy(coreACol);
      plasmaMat.uniforms.uColorB.value.copy(activeColors.coreB);
    }
    if (outerWire) outerWire.material.color.copy(activeColors.wire);
    if (outerEdges) outerEdges.material.color.copy(activeColors.ring2);
    if (innerCage) innerCage.material.color.copy(activeColors.innerCage);
    if (particleNear) particleNear.material.color.copy(activeColors.particles);
    if (particleFar) particleFar.material.color.copy(activeColors.particles);
    if (shockwaveMat) shockwaveMat.color.copy(coreACol);
    if (terrainMat) {
      terrainMat.uniforms.uTime.value = t * speedMult;
      terrainMat.uniforms.uColorA.value.copy(activeColors.terrain);
      terrainMat.uniforms.uColorB.value.copy(activeColors.terrainB);
    }

    // 4. Compute scrollRig target & lerp cleanly
    const kf = sampleKeyframes(smoothScroll);
    scrollRig.coreX += (kf.coreX - scrollRig.coreX) * 0.08;
    scrollRig.coreY += (kf.coreY - scrollRig.coreY) * 0.08;
    scrollRig.coreZ += (kf.coreZ - scrollRig.coreZ) * 0.08;
    scrollRig.scale += (kf.scale - scrollRig.scale) * 0.08;
    scrollRig.camX += (kf.camX - scrollRig.camX) * 0.08;
    scrollRig.camY += (kf.camY - scrollRig.camY) * 0.08;
    scrollRig.camZ += (kf.camZ - scrollRig.camZ) * 0.08;
    scrollRig.ringSpread += (kf.ringSpread - scrollRig.ringSpread) * 0.08;
    scrollRig.terrainY += (kf.terrainY - scrollRig.terrainY) * 0.08;

    camera.position.set(
      scrollRig.camX + pointer.x * 0.45,
      scrollRig.camY + pointer.y * 0.28,
      scrollRig.camZ
    );
    camera.lookAt(scrollRig.coreX * 0.25, scrollRig.coreY * 0.25, 0);

    // 5. Update Hero Neural Core Group
    if (coreGroup) {
      coreGroup.position.set(
        scrollRig.coreX + pointer.x * 0.22,
        scrollRig.coreY + Math.sin(t * 0.9) * 0.14 + pointer.y * 0.16,
        scrollRig.coreZ
      );
      coreGroup.scale.setScalar(scrollRig.scale + pulseStrength * 0.12);
      coreGroup.rotation.y = smoothScroll * Math.PI * 1.4 + t * 0.08 * speedMult + pointer.x * 0.28;
      coreGroup.rotation.x = Math.sin(t * 0.32) * 0.08 - pointer.y * 0.22;

      plasmaCore.rotation.y = -t * 0.18 * speedMult;
      innerCage.rotation.x = t * 0.42 * speedMult;
      innerCage.rotation.y = -t * 0.35 * speedMult;
      outerWire.rotation.y = t * 0.12 * speedMult;
      outerWire.rotation.z = t * 0.08 * speedMult;
      outerEdges.rotation.x = -t * 0.1 * speedMult;
      outerEdges.rotation.y = -t * 0.15 * speedMult;

      // Gyroscope rings & traveling data packets
      ringGroups.forEach((grp, idx) => {
        const s = scrollRig.ringSpread * (1 + pulseStrength * 0.18);
        grp.scale.setScalar(s);
        grp.rotation.z = t * grp.userData.speed * speedMult * (1 + pulseStrength * 1.4) + idx * 0.5;
        grp.userData.torus.material.color.copy(activeColors[grp.userData.colorKey]);
      });

      dataPackets.forEach((pkt) => {
        const ang = pkt.userData.angle + t * pkt.userData.speed * speedMult * (1 + pulseStrength * 1.8);
        const r = pkt.userData.radius;
        pkt.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0);
        pkt.material.color.copy(activeColors[pkt.userData.colorKey]);
      });

      // Dynamic neural nodes + proximity connections
      const nCount = nodes.length;
      for (let i = 0; i < nCount; i++) {
        const n = nodes[i];
        const u = n.userData;
        const theta = u.theta + t * u.speed * speedMult;
        const r = (u.baseR + Math.sin(t * 1.4 + u.phase) * 0.16) * (0.95 + (scrollRig.ringSpread - 1) * 0.45);
        n.position.set(
          r * Math.cos(theta) * Math.sin(u.phi),
          r * Math.cos(u.phi) + Math.sin(t * 1.1 + u.phase) * 0.12,
          r * Math.sin(theta) * Math.sin(u.phi)
        );
        n.rotation.x += dt * 0.8;
        n.rotation.y += dt * 0.6;
        n.material.color.copy(activeColors.node);
        n.material.emissive.copy(activeColors.nodeEmissive);
      }

      if (neuralLines) {
        let idx = 0;
        const linkThresh = 2.45;
        const lineCol = activeColors.line;
        const altCol = activeColors.coreB;
        for (let i = 0; i < nCount; i++) {
          const pA = nodes[i].position;
          for (let j = i + 1; j < nCount; j++) {
            if (idx >= maxNeuralLinks * 6) break;
            const pB = nodes[j].position;
            const dist = pA.distanceTo(pB);
            if (dist < linkThresh) {
              const fade = 1 - dist / linkThresh;
              neuralLinePositions[idx] = pA.x;
              neuralLinePositions[idx + 1] = pA.y;
              neuralLinePositions[idx + 2] = pA.z;
              neuralLinePositions[idx + 3] = pB.x;
              neuralLinePositions[idx + 4] = pB.y;
              neuralLinePositions[idx + 5] = pB.z;

              neuralLineColors[idx] = lineCol.r * fade;
              neuralLineColors[idx + 1] = lineCol.g * fade;
              neuralLineColors[idx + 2] = lineCol.b * fade;
              neuralLineColors[idx + 3] = altCol.r * fade;
              neuralLineColors[idx + 4] = altCol.g * fade;
              neuralLineColors[idx + 5] = altCol.b * fade;
              idx += 6;
            }
          }
        }
        neuralLines.geometry.setDrawRange(0, idx / 3);
        neuralLines.geometry.attributes.position.needsUpdate = true;
        neuralLines.geometry.attributes.color.needsUpdate = true;
      }
    }

    if (terrainMesh) {
      terrainMesh.position.y = scrollRig.terrainY;
    }

    if (particleNear && particleFar) {
      particleNear.rotation.y = t * 0.025 * speedMult + pointer.x * 0.06;
      particleNear.rotation.x = pointer.y * 0.04;
      particleFar.rotation.y = -t * 0.012 * speedMult;
    }

    // Update live HUD coordinates every 4 frames for minimal DOM churn
    frameCount++;
    if (hudCoordsEl && frameCount % 4 === 0) {
      hudCoordsEl.textContent = `X:${camera.position.x.toFixed(1)} Y:${camera.position.y.toFixed(1)} Z:${camera.position.z.toFixed(1)}`;
    }

    renderer.render(scene, camera);
  }

  // =========================================================================
  // 5. THEME TOGGLE & 3D SYNC (Defaults to dark mode on first visit)
  // =========================================================================
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark', isDark);

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', PALETTES[theme].meta);

    if (scene && PALETTES[theme]) {
      initColorTargets(theme);
      if (plasmaMat) {
        plasmaMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
        plasmaMat.needsUpdate = true;
      }
      if (outerWire) outerWire.material.opacity = PALETTES[theme].wireOpacity;
      if (terrainMat) terrainMat.uniforms.uOpacity.value = PALETTES[theme].terrainOpacity;
      if (neuralLines) {
        neuralLines.material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
        neuralLines.material.needsUpdate = true;
      }
      if (particleNear) {
        particleNear.material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
        particleNear.material.needsUpdate = true;
      }
      if (particleFar) {
        particleFar.material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
        particleFar.material.needsUpdate = true;
      }
      triggerPulse();
    }
  }

  window.toggleTheme = function () {
    const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
  };

  function restoreTheme() {
    if (document.body.classList.contains('solar-home')) {
      applyTheme('dark');
      return;
    }
    const saved = localStorage.getItem('theme');
    // Default to pristine sunlit white-glass light mode unless user explicitly saved dark
    const theme = saved === 'dark' ? 'dark' : 'light';
    applyTheme(theme);
  }

  // =========================================================================
  // 6. SCROLL TELEMETRY, NAV HIGHLIGHT & HUD CONTROLS
  // =========================================================================
  function initScrollTelemetry() {
    const progressBar = document.getElementById('scrollProgressBar');
    const header = document.getElementById('siteHeader');
    const hudName = document.getElementById('hudSectionName');
    const railDots = document.querySelectorAll('.rail-dot');
    const navLinks = document.querySelectorAll('.desktop-nav .nav-link[href^="#"]');

    const sectionMeta = [
      { id: 'about', label: 'CORE // HERO' },
      { id: 'overview', label: 'SYS // TELEMETRY' },
      { id: 'skills', label: 'ARCH // STACK' },
      { id: 'projects', label: 'DECK // PROJECTS' },
      { id: 'blogs', label: 'DOCS // BLOGS' },
      { id: 'certificates', label: 'AUTH // CERTS' }
    ];

    function updateOnScroll() {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.max(0, Math.min(1, window.scrollY / docHeight));

      if (progressBar) progressBar.style.width = `${(scrollProgress * 100).toFixed(2)}%`;
      if (header) header.classList.toggle('scrolled', window.scrollY > 24);

      let activeId = 'about';
      let activeLabel = 'CORE // HERO';
      const probe = window.innerHeight * 0.42;

      for (const s of sectionMeta) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe * 0.35) {
          activeId = s.id;
          activeLabel = s.label;
        }
      }

      if (hudName) hudName.textContent = activeLabel;
      railDots.forEach((d) => d.classList.toggle('active', d.dataset.section === activeId));
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    // Hero stage click launches Free Walk through the 3D IT Park!
    const heroStage = document.getElementById('heroStage');
    if (heroStage) {
      heroStage.addEventListener('click', () => {
        if (window.ITPark3D && typeof window.ITPark3D.toggleExploreMode === 'function') {
          window.ITPark3D.toggleExploreMode(true);
        } else {
          triggerPulse();
        }
      });
    }

    const pulseBtn = document.getElementById('pulseTriggerBtn');
    if (pulseBtn) {
      pulseBtn.addEventListener('click', () => triggerPulse());
    }

    const fxBtn = document.getElementById('fxToggleBtn');
    if (fxBtn) {
      fxBtn.addEventListener('click', () => {
        fxHigh = !fxHigh;
        fxBtn.setAttribute('aria-pressed', String(!fxHigh));
        fxBtn.innerHTML = fxHigh
          ? '<i class="fa-solid fa-bolt"></i> FX: High'
          : '<i class="fa-solid fa-feather"></i> FX: Calm';
      });
    }
  }

  // =========================================================================
  // 7. ROLE ROTATOR, CURSOR GLOW & MAGNETIC BUTTONS
  // =========================================================================
  function initRoleRotator() {
    const el = document.getElementById('roleRotator');
    if (!el) return;

    const roles = [
      'Python & AI Backend Developer',
      'FastAPI & PostgreSQL Architect',
      'LLM, OCR & Automation Engineer',
      'Cloud-Native Systems Builder'
    ];

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    let rIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const current = roles[rIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 48);
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(tick, 260);
          return;
        }
        setTimeout(tick, 26);
      }
    }

    setTimeout(tick, 2200);
  }

  function initCursorGlow() {
    if (isMobile || prefersReducedMotion) return;
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;

    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 2;
    let tx = gx;
    let ty = gy;

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      glow.style.opacity = '1';
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      glow.style.opacity = '0';
    });

    const move = () => {
      gx += (tx - gx) * 0.1;
      gy += (ty - gy) * 0.1;
      glow.style.left = `${gx}px`;
      glow.style.top = `${gy}px`;
      requestAnimationFrame(move);
    };
    move();
  }

  function initMagneticButtons() {
    if (isMobile || prefersReducedMotion) return;
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22 - 2}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // =========================================================================
  // 8. 3D TILT INTERACTIONS & SKILL-TO-CORE PULSE
  // =========================================================================
  function init3DTilt() {
    if (isMobile || prefersReducedMotion) return;

    // Deep perspective tilt on project cards
    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = (x / rect.width) * 100;
        const py = (y / rect.height) * 100;
        card.style.setProperty('--mouse-x', `${px}%`);
        card.style.setProperty('--mouse-y', `${py}%`);
        const rotX = -((y - rect.height / 2) / (rect.height / 2)) * 9;
        const rotY = ((x - rect.width / 2) / (rect.width / 2)) * 9;
        card.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Subtle glass tilt on highlights, bio panel, blogs & certificates
    document.querySelectorAll('.glass-tilt').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  function initSkillInteractions() {
    document.querySelectorAll('.skill-pill').forEach((pill) => {
      const hexStr = pill.dataset.accent;
      if (hexStr) pill.style.setProperty('--skill-accent', hexStr);

      pill.addEventListener('mouseenter', () => {
        if (hexStr && typeof THREE !== 'undefined') {
          const num = parseInt(hexStr.replace('#', ''), 16);
          if (!isNaN(num)) triggerPulse(num);
        }
      });
    });
  }

  // =========================================================================
  // 9. PROJECT SLIDER, FILTERS & DECK / GRID TOGGLE
  // =========================================================================
  function initProjectsUI() {
    const wrap = document.getElementById('projectSliderWrap');
    const slider = document.getElementById('projectSlider');
    const btnLeft = document.querySelector('.slider-btn.left');
    const btnRight = document.querySelector('.slider-btn.right');
    const progressBar = document.getElementById('sliderProgressBar');
    const filterChips = document.querySelectorAll('.filter-chip');
    const cards = Array.from(document.querySelectorAll('.project-card'));
    const viewSliderBtn = document.getElementById('viewSliderBtn');
    const viewGridBtn = document.getElementById('viewGridBtn');

    if (!slider) return;

    function updateSliderProgress() {
      if (!progressBar) return;
      const maxScroll = Math.max(1, slider.scrollWidth - slider.clientWidth);
      const ratio = slider.scrollWidth <= slider.clientWidth ? 1 : slider.scrollLeft / maxScroll;
      const visibleFrac = Math.min(1, slider.clientWidth / Math.max(1, slider.scrollWidth));
      const widthPct = Math.max(12, visibleFrac * 100);
      progressBar.style.width = `${widthPct}%`;
      progressBar.style.transform = `translateX(${ratio * ((100 / widthPct - 1) * 100)}%)`;
    }

    function cardStep() {
      const visible = cards.find((c) => !c.classList.contains('is-hidden'));
      return visible ? Math.round(visible.getBoundingClientRect().width + 22) : 317;
    }

    if (btnLeft) {
      btnLeft.addEventListener('click', () => slider.scrollBy({ left: -cardStep(), behavior: 'smooth' }));
    }
    if (btnRight) {
      btnRight.addEventListener('click', () => slider.scrollBy({ left: cardStep(), behavior: 'smooth' }));
    }

    slider.addEventListener('scroll', updateSliderProgress, { passive: true });
    window.addEventListener('resize', updateSliderProgress, { passive: true });
    setTimeout(updateSliderProgress, 200);

    // Drag to scroll in deck view
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    slider.addEventListener('mousedown', (e) => {
      if (slider.classList.contains('grid-view')) return;
      isDown = true;
      slider.classList.add('dragging');
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });
    window.addEventListener('mouseup', () => {
      isDown = false;
      slider.classList.remove('dragging');
    });
    slider.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      slider.scrollLeft = scrollLeft - (x - startX) * 1.25;
    });

    // Category filters
    filterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.filter;
        filterChips.forEach((c) => c.classList.toggle('active', c === chip));
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !match);
        });
        slider.scrollTo({ left: 0, behavior: 'smooth' });
        setTimeout(updateSliderProgress, 120);
        if (typeof THREE !== 'undefined') triggerPulse();
      });
    });

    // Deck / Grid view toggle
    if (viewSliderBtn && viewGridBtn && wrap) {
      viewSliderBtn.addEventListener('click', () => {
        slider.classList.remove('grid-view');
        wrap.classList.remove('grid-mode');
        viewSliderBtn.classList.add('active');
        viewGridBtn.classList.remove('active');
        setTimeout(updateSliderProgress, 100);
      });
      viewGridBtn.addEventListener('click', () => {
        slider.classList.add('grid-view');
        wrap.classList.add('grid-mode');
        viewGridBtn.classList.add('active');
        viewSliderBtn.classList.remove('active');
      });
    }
  }

  // =========================================================================
  // 10. MOBILE NAV, COUNTERS, CERTIFICATE MODAL & AI ASSISTANT
  // =========================================================================
  window.toggleNav = function () {
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav) {
      const open = mobileNav.classList.toggle('open');
      document.body.style.overflow = open ? 'hidden' : '';
    }
  };

  function initOverviewCounter() {
    const numbers = document.querySelectorAll('.overview-number');
    const section = document.getElementById('overview');
    if (!section || !numbers.length) return;

    const animateNum = (el, target) => {
      const duration = 1100;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.floor(eased * target)}+`;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = `${target}+`;
      };
      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          numbers.forEach((el) => {
            const target = parseInt(el.dataset.target, 10);
            if (!isNaN(target)) animateNum(el, target);
          });
          obs.disconnect();
        }
      });
    }, { threshold: 0.35 });

    obs.observe(section);
  }

  function initCertificateModal() {
    const modal = document.getElementById('certificateModal');
    const preview = document.getElementById('certificatePreview');
    const caption = document.getElementById('certificateCaption');
    const closeBtn = document.getElementById('certificateClose');
    const prevBtn = document.getElementById('certPrev');
    const nextBtn = document.getElementById('certNext');
    const imgs = Array.from(document.querySelectorAll('.certificate-img'));

    if (!modal || !preview || !closeBtn || !imgs.length) return;

    let currentIndex = 0;

    function showAt(idx) {
      currentIndex = (idx + imgs.length) % imgs.length;
      const img = imgs[currentIndex];
      preview.src = img.src;
      preview.alt = img.alt;
      if (caption) caption.textContent = `${currentIndex + 1} / ${imgs.length} — ${img.alt}`;
    }

    function openAt(idx) {
      showAt(idx);
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      preview.src = '';
      document.body.style.overflow = '';
    }

    imgs.forEach((img, i) => img.addEventListener('click', () => openAt(i)));
    closeBtn.addEventListener('click', closeModal);
    if (prevBtn) prevBtn.addEventListener('click', () => showAt(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showAt(currentIndex + 1));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
      if (e.key === 'ArrowRight') showAt(currentIndex + 1);
    });
  }

  function initAIChat() {
    const API_URL = 'https://blog-ai-2-vr65.onrender.com/chat';
    const chatToggle = document.getElementById('chat-toggle-btn');
    const sidebar = document.getElementById('ai-sidebar');
    const closeBtn = document.getElementById('closeChat');
    const sendBtn = document.getElementById('sendBtn');
    const chatInput = document.getElementById('chatInput');
    const chatBox = document.getElementById('chatBox');

    if (!chatToggle || !sidebar || !sendBtn || !chatInput || !chatBox) return;

    function toggleChat() {
      const open = sidebar.classList.toggle('open');
      sidebar.setAttribute('aria-hidden', String(!open));
      chatToggle.style.display = open ? 'none' : 'flex';
      if (open) chatInput.focus();
    }

    chatToggle.addEventListener('click', toggleChat);
    if (closeBtn) closeBtn.addEventListener('click', toggleChat);

    async function sendMessage(preset) {
      const text = (typeof preset === 'string' ? preset : chatInput.value).trim();
      if (!text) return;

      const userMsg = document.createElement('div');
      userMsg.className = 'user-msg';
      userMsg.textContent = text;
      chatBox.appendChild(userMsg);
      chatInput.value = '';
      chatBox.scrollTop = chatBox.scrollHeight;

      const typing = document.createElement('div');
      typing.className = 'ai-msg';
      typing.textContent = 'Thinking…';
      chatBox.appendChild(typing);
      chatBox.scrollTop = chatBox.scrollHeight;

      try {
        const resp = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history: [] })
        });
        typing.remove();
        const data = await resp.json();
        const aiMsg = document.createElement('div');
        aiMsg.className = 'ai-msg';
        aiMsg.textContent = data.reply || 'No response received.';
        chatBox.appendChild(aiMsg);
      } catch (_) {
        typing.remove();
        const errMsg = document.createElement('div');
        errMsg.className = 'ai-msg';
        errMsg.textContent = '⚠️ Unable to reach the AI server right now. Please try again in a moment.';
        chatBox.appendChild(errMsg);
      }
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    sendBtn.addEventListener('click', () => sendMessage());
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
      }
    });

    document.querySelectorAll('.quick-prompt').forEach((btn) => {
      btn.addEventListener('click', () => sendMessage(btn.dataset.prompt));
    });
  }

  function initSectionReveals() {
    const sections = document.querySelectorAll(
      '.overview-section, .skills-section, .project-section, .blog-section, .certificates-section'
    );
    sections.forEach((s) => s.classList.add('section-animate'));

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    sections.forEach((s) => obs.observe(s));

    // Stagger card reveals only when NOT inside the 3D Z-Depth stage
    // (In Z-stage mode, entire sections emerge from deep background with scale+blur!)
    if (!document.body.classList.contains('zstage-active') && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
      gsap.registerPlugin(ScrollTrigger);
      ['.overview-item', '.skill-group', '.blog-card', '.certificate-card'].forEach((selector) => {
        const els = document.querySelectorAll(selector);
        if (!els.length) return;
        gsap.from(els, {
          scrollTrigger: {
            trigger: els[0].parentElement,
            start: 'top 86%',
            once: true
          },
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      });
    }
  }

  // =========================================================================
  // 11. BOOTSTRAP
  // =========================================================================
  function boot() {
    restoreTheme();
    initLenis();
    initScrollTelemetry();
    initRoleRotator();
    initCursorGlow();
    initMagneticButtons();
    initProjectsUI();
    init3DTilt();
    initSkillInteractions();
    initOverviewCounter();
    initCertificateModal();
    initAIChat();
    initSectionReveals();

    const canvas = document.getElementById('webgl-canvas');
    const fallback = document.getElementById('webgl-fallback');
    if (isWebGLAvailable() && typeof THREE !== 'undefined' && canvas) {
      try {
        initThreeScene(canvas);
        animate();
      } catch (err) {
        console.warn('3D scene initialization failed, using CSS fallback.', err);
        canvas.style.display = 'none';
        if (fallback) fallback.style.display = 'block';
      }
    } else {
      if (canvas) canvas.style.display = 'none';
      if (fallback) fallback.style.display = 'block';
    }

    // Fast, crisp reveal of the loaded 3D scene
    setTimeout(hideLoader, 380);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
