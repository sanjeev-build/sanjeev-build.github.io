/**
 * SANJEEV.STACK — Photorealistic White Glass Elevator & Open-Sky City Rooftop
 *
 * Key upgrades:
 *  - Elevator shaft walls/columns end FLUSH below roofY (100% open sky — ZERO roof/box trap!)
 *  - 360° photorealistic real metropolitan city skyline & open sky panorama
 *    (image/rooftop/city-day.jpg & image/rooftop/city-night.jpg — NO toy box skyline!)
 *  - Organic alpha-cutout botanical leaf-cluster trees & ornamental grasses
 *    with natural bark, teak slat benches & white travertine stone deck PBR textures
 *  - Real-world city view visible BOTH through the glass elevator shaft as you rise
 *    AND unobstructed 360° from the open-air rooftop garden terrace (Floor R)!
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  let canvas = document.getElementById('lift-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'lift-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }

  function isDark() {
    return document.body.classList.contains('dark');
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 420);
  camera.position.set(0, 3.0, 12.5);
  camera.lookAt(0, 3.4, -18);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // Natural Architectural Lighting
  const hemiLight = new THREE.HemisphereLight(0xf0f8ff, 0xcad6e2, 1.35);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff9ee, 1.25);
  sunLight.position.set(32, 68, 28);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xc2e2ff, 0.55);
  fillLight.position.set(-24, 22, -26);
  scene.add(fillLight);

  // =========================================================================
  // 1. PHOTOREALISTIC PROCEDURAL PBR TEXTURES
  // =========================================================================
  const texLoader = new THREE.TextureLoader();

  // White Travertine / Architectural Porcelain Terrace Tiles
  function makeTravertineTexture(dark) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = dark ? '#1a2330' : '#eef1f4';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic mineral veins
    for (let i = 0; i < 650; i++) {
      const y = Math.random() * 512;
      const x = Math.random() * 512;
      const w = 18 + Math.random() * 75;
      ctx.fillStyle = dark
        ? `rgba(255,255,255,${0.01 + Math.random() * 0.025})`
        : `rgba(148,163,184,${0.03 + Math.random() * 0.06})`;
      ctx.fillRect(x, y, w, 1 + Math.random() * 2);
    }

    // Large architectural pavers with tight grout lines
    const step = 128;
    for (let gy = 0; gy < 512; gy += step) {
      for (let gx = 0; gx < 512; gx += step) {
        const tint = ((gx / step) + (gy / step)) % 2 === 0 ? 1 : -1;
        ctx.fillStyle = dark
          ? (tint > 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)')
          : (tint > 0 ? 'rgba(255,255,255,0.28)' : 'rgba(203,213,225,0.12)');
        ctx.fillRect(gx + 2, gy + 2, step - 4, step - 4);
      }
    }
    ctx.strokeStyle = dark ? 'rgba(15, 23, 42, 0.55)' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 8);
    tex.anisotropy = 4;
    return tex;
  }

  // Natural Teak Wood Slats Texture (for luxury rooftop benches)
  function makeTeakTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#9a6b3f';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#a87544' : '#8b5e34';
      ctx.fillRect(0, y + 2, 256, 28);
      ctx.fillStyle = 'rgba(40,22,10,0.45)';
      ctx.fillRect(0, y, 256, 3);
      for (let g = 0; g < 40; g++) {
        ctx.fillStyle = `rgba(50,28,12,${0.06 + Math.random() * 0.08})`;
        ctx.fillRect(Math.random() * 256, y + Math.random() * 28, 35, 1);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Natural Tree Bark Texture
  function makeBarkTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a4636';
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(38,26,18,0.45)' : 'rgba(130,108,88,0.22)';
      ctx.fillRect(Math.random() * 128, Math.random() * 256, 3 + Math.random() * 5, 18 + Math.random() * 34);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Ultra-High-Res Organic Alpha-Cutout Botanical Foliage Spray (1024px, crisp individual leaves!)
  function makeBotanicalLeafTexture(variant = 0) {
    const c = document.createElement('canvas');
    c.width = 768; c.height = 768;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 768, 768);

    // Delicate branched woody twigs
    ctx.strokeStyle = 'rgba(72, 54, 36, 0.8)';
    ctx.lineCap = 'round';
    for (let b = 0; b < 9; b++) {
      const ang = -Math.PI * 0.88 + (b / 8) * Math.PI * 0.76;
      ctx.lineWidth = 5.5 - Math.abs(b - 4) * 0.5;
      ctx.beginPath();
      ctx.moveTo(384, 665);
      ctx.quadraticCurveTo(384 + Math.sin(ang) * 125, 430, 384 + Math.sin(ang) * 255, 165 + (b % 3) * 45);
      ctx.stroke();
    }

    // 420 overlapping organic elliptical leaves with sunlit depth shading & midribs
    const palettes = [
      ['#133a20', '#1d522c', '#296e3b', '#3f8f4e', '#63b063', '#8ad07e'],
      ['#1a4326', '#265c34', '#367844', '#529b56', '#76ba6a', '#9fd686'],
      ['#15392a', '#21543d', '#307052', '#478f67', '#68b07f', '#8ec99c']
    ];
    const pal = palettes[variant % palettes.length];
    const total = 420;

    for (let i = 0; i < total; i++) {
      const r = Math.pow(Math.random(), 0.58) * 305;
      const a = Math.random() * Math.PI * 2;
      const cx = 384 + Math.cos(a) * r;
      const cy = 352 + Math.sin(a) * (r * 0.88);
      const shadeNorm = Math.max(0, Math.min(1, ((1 - cy / 700) * 0.62) + (r / 310) * 0.34 + (Math.random() - 0.5) * 0.24));
      const pIdx = Math.min(pal.length - 1, Math.floor(shadeNorm * pal.length));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.random() * Math.PI * 2);
      const lw = 14 + Math.random() * 19;
      const lh = 28 + Math.random() * 32;
      ctx.fillStyle = pal[pIdx];
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.56);
      ctx.quadraticCurveTo(lw * 0.68, -lh * 0.1, 0, lh * 0.56);
      ctx.quadraticCurveTo(-lw * 0.68, -lh * 0.1, 0, -lh * 0.56);
      ctx.fill();

      // Sunlit center leaf midrib vein
      ctx.strokeStyle = 'rgba(235, 255, 215, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.4);
      ctx.lineTo(0, lh * 0.4);
      ctx.stroke();
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  // Delicate rooftop blossom spray texture (adds lush architectural garden warmth!)
  function makeBlossomTexture(colorHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const r = Math.pow(Math.random(), 0.7) * 95;
      const a = Math.random() * Math.PI * 2;
      const fx = 128 + Math.cos(a) * r;
      const fy = 128 + Math.sin(a) * r;
      ctx.fillStyle = i % 3 === 0 ? '#2f7242' : colorHex;
      ctx.beginPath();
      ctx.arc(fx, fy, i % 3 === 0 ? 11 : 6 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  // Ornamental feathery rooftop grass tuft texture
  function makeGrassTuftTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 62; i++) {
      const startX = 40 + Math.random() * 176;
      const lean = (Math.random() - 0.5) * 95;
      const h = 110 + Math.random() * 125;
      const colors = ['#1f5130', '#2e7041', '#459153', '#6db368'];
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 3 + Math.random() * 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, 252);
      ctx.quadraticCurveTo(startX + lean * 0.35, 252 - h * 0.6, startX + lean, 252 - h);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeFloorNumberTexture(label, subLabel, dark) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.62)' : 'rgba(255, 255, 255, 0.82)';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 184);
    ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
    ctx.font = '700 84px "Space Grotesk", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 256, 106);
    ctx.fillStyle = dark ? '#38bdf8' : '#0284c7';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(subLabel, 256, 156);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  // Materials
  const travertineDay = makeTravertineTexture(false);
  const travertineNight = makeTravertineTexture(true);
  const teakTex = makeTeakTexture();
  const barkTex = makeBarkTexture();
  const leafTexes = [0, 1, 2].map((v) => makeBotanicalLeafTexture(v));
  const grassTuftTex = makeGrassTuftTexture();

  const beamMat = new THREE.MeshStandardMaterial({ color: 0xe9eff5, roughness: 0.28, metalness: 0.48 });
  const slabMat = new THREE.MeshStandardMaterial({ map: travertineDay, roughness: 0.42, metalness: 0.08 });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.2
  });
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.72 });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 });
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92 });
  const teakMat = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.68 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x2b241d, roughness: 0.95 });

  // =========================================================================
  // 2. 360° PHOTOREALISTIC OPEN SKY & REAL CITY SKYLINE PANORAMA
  // =========================================================================
  const FLOOR_HEIGHT = 12;
  const FLOOR_LABELS = [
    ['G',  'MAIN LOBBY'],
    ['01', 'HIGHLIGHTS'],
    ['02', 'SKILLS & LAB'],
    ['03', 'PROJECTS'],
    ['04', 'RESEARCH'],
    ['05', 'PENTHOUSE']
  ];
  // IMPORTANT: Shaft STOPS cleanly FLUSH beneath the rooftop terrace (ZERO walls/ceiling above!)
  const roofY = FLOOR_LABELS.length * FLOOR_HEIGHT; // 72m — Top Floor 'R' open sky rooftop!

  // Seamless custom GLSL feathered panorama cylinder — ZERO seam, ZERO half-dark split, ZERO top rim!
  const skyShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: null },
      uHasMap: { value: 0.0 },
      uNight: { value: 0.0 },
      uZenith: { value: new THREE.Color(0x69aae4) },
      uBrightness: { value: 1.08 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform float uNight;
      uniform vec3 uZenith;
      uniform float uBrightness;
      varying vec2 vUv;
      void main() {
        vec3 texCol = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb * uBrightness : uZenith;
        // Cinematic Day-for-Night grade for Dark Mode (keeps exact same city layout, zero seams!)
        if (uNight > 0.5) {
          float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
          // Rich midnight night grade while preserving crisp tower silhouettes & warm lit windows
          vec3 nightTint = mix(vec3(0.015, 0.04, 0.11), vec3(0.11, 0.24, 0.46), pow(luma, 1.35));
          float windowMask = smoothstep(0.58, 0.85, luma) * (1.0 - smoothstep(0.38, 0.56, vUv.y));
          nightTint += vec3(1.0, 0.88, 0.62) * windowMask * 0.62;
          // Deepen upper sky solidly into midnight indigo
          nightTint = mix(nightTint, uZenith, smoothstep(0.32, 0.66, vUv.y) * 0.94);
          texCol = nightTint;
        }
        float topFade = smoothstep(0.74, 0.99, vUv.y);
        vec3 col = mix(texCol, uZenith, topFade);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false
  });
  const skyCyl = new THREE.Mesh(new THREE.CylinderGeometry(200, 200, 260, 64, 1, true), skyShaderMat);
  skyCyl.position.set(0, roofY + 86, -14);
  skyCyl.rotation.y = Math.PI * 0.5;
  scene.add(skyCyl);

  const zenithMat = new THREE.MeshBasicMaterial({ color: 0x69aae4, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const zenithCap = new THREE.Mesh(new THREE.CircleGeometry(206, 48), zenithMat);
  zenithCap.rotation.x = Math.PI / 2;
  zenithCap.position.set(0, roofY + 215, -14);
  scene.add(zenithCap);

  const lowerCityFogMat = new THREE.MeshBasicMaterial({ color: 0xdde8f2, fog: false, toneMapped: false });
  const lowerCap = new THREE.Mesh(new THREE.CircleGeometry(206, 48), lowerCityFogMat);
  lowerCap.rotation.x = -Math.PI / 2;
  lowerCap.position.set(0, roofY - 46, -14);
  scene.add(lowerCap);

  let skyDayTex = null;

  // RepeatWrapping on our PIL-equalized & cosine-blended seamless 360° city panorama (used for BOTH Light & Dark mode!)
  texLoader.load('image/rooftop/city-day.jpg', (tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    skyDayTex = tex;
    skyShaderMat.uniforms.uMap.value = skyDayTex;
    skyShaderMat.uniforms.uHasMap.value = 1.0;
  });

  // =========================================================================
  // 3. WHITE GLASS ELEVATOR SHAFT (ENDS FLUSH AT roofY — NO WALLS ON ROOFTOP!)
  // =========================================================================
  const shaftGroup = new THREE.Group();
  const shaftHeight = roofY - 0.5;

  [[-11.5, -6], [11.5, -6], [-11.5, -22], [11.5, -22]].forEach(([x, z]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.85, shaftHeight, 0.85), beamMat);
    col.position.set(x, shaftHeight / 2, z);
    shaftGroup.add(col);
  });

  // Translucent glass curtain walls (stop cleanly under the rooftop!)
  for (let x = -12; x <= 12; x += 4) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.2, shaftHeight, 0.32), mullionMat);
    mullion.position.set(x, shaftHeight / 2, -22.2);
    shaftGroup.add(mullion);
  }
  const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(24, shaftHeight), glassWallMat);
  backGlass.position.set(0, shaftHeight / 2, -22.4);
  shaftGroup.add(backGlass);

  [-1, 1].forEach((side) => {
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(24, shaftHeight), glassWallMat);
    sideGlass.rotation.y = side * (-Math.PI / 2);
    sideGlass.position.set(side * 11.7, shaftHeight / 2, -10);
    shaftGroup.add(sideGlass);

    for (let z = -22; z <= 2; z += 6) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, shaftHeight, 0.2), mullionMat);
      m.position.set(side * 11.6, shaftHeight / 2, z);
      shaftGroup.add(m);
    }

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, shaftHeight, 0.14), ledStripMat);
    rail.position.set(side * 9.5, shaftHeight / 2, -6.2);
    shaftGroup.add(rail);

    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, shaftHeight, 8), cableMat);
    cable.position.set(side * 8.3, shaftHeight / 2, -5.8);
    shaftGroup.add(cable);
  });

  // Floor slabs & etched lobby wall signage for G..05
  const floorSignMeshes = [];
  FLOOR_LABELS.forEach(([code, sub], idx) => {
    const y = idx * FLOOR_HEIGHT;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.85, 10), slabMat);
    slab.position.set(0, y - 0.45, -17.5);
    shaftGroup.add(slab);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(23.8, 0.5, 0.7), beamMat);
    beam.position.set(0, y - 0.2, -6);
    shaftGroup.add(beam);

    const cove = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.08, 0.12), ledStripMat);
    cove.position.set(0, y - 0.48, -5.65);
    shaftGroup.add(cove);

    const signMat = new THREE.MeshBasicMaterial({ map: makeFloorNumberTexture(code, sub, isDark()), transparent: true });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.7), signMat);
    sign.position.set(0, y + 4.4, -21.8);
    sign.userData = { code, sub };
    shaftGroup.add(sign);
    floorSignMeshes.push(sign);

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.45, 15.5), slabMat);
      wing.position.set(side * 10.6, y - 0.22, -14);
      shaftGroup.add(wing);
    });
  });

  scene.add(shaftGroup);

  // =========================================================================
  // 4. OPEN-AIR LUXURY WHITE TRAVERTINE ROOFTOP & REALISTIC BOTANICAL GARDEN
  // =========================================================================
  const rooftopGroup = new THREE.Group();
  rooftopGroup.position.set(0, roofY, -14);

  // Wide white travertine stone terrace floor (NO roof above it!)
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(58, 1.0, 48), slabMat);
  roofDeck.position.set(0, -0.5, 0);
  rooftopGroup.add(roofDeck);

  // Frameless ultra-clear glass perimeter railings (no dark tinted split behind horizon!)
  const roofRailGlassMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
    depthWrite: false
  });
  const railH = 1.32;
  function addGlassRailing(x, z, w, d) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(w, railH, d), roofRailGlassMat);
    g.position.set(x, railH / 2, z);
    rooftopGroup.add(g);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.065, d + 0.06), mullionMat);
    cap.position.set(x, railH + 0.032, z);
    rooftopGroup.add(cap);
  }
  addGlassRailing(0, -23.7, 57.4, 0.1);
  addGlassRailing(0, 23.7, 57.4, 0.1);
  addGlassRailing(-28.7, 0, 0.1, 47.4);
  addGlassRailing(28.7, 0, 0.1, 47.4);

  // Ultra-realistic botanical tree builder (10 sunlit Lambert-lit leaf sprays + curved bark trunk!)
  const leafMaterials = leafTexes.map((tx) => new THREE.MeshLambertMaterial({
    map: tx,
    alphaTest: 0.25,
    side: THREE.DoubleSide
  }));
  const blossomWhiteMat = new THREE.MeshLambertMaterial({
    map: makeBlossomTexture('#f8fafc'),
    alphaTest: 0.25,
    side: THREE.DoubleSide
  });
  const blossomCoralMat = new THREE.MeshLambertMaterial({
    map: makeBlossomTexture('#fda4af'),
    alphaTest: 0.25,
    side: THREE.DoubleSide
  });

  const swayingPlants = [];
  function addRealisticTree(x, z, scale = 1.0) {
    const tree = new THREE.Group();
    tree.position.set(x, 0.58, z);

    // Tapered organic bark trunk with subtle root flare
    const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.34 * scale, 0.45 * scale, 10), barkMat);
    flare.position.y = 0.22 * scale;
    tree.add(flare);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.2 * scale, 2.8 * scale, 10), barkMat);
    trunk.position.y = 1.55 * scale;
    trunk.rotation.z = Math.sin(x) * 0.04;
    tree.add(trunk);

    // 4 forked upper limbs reaching naturally into the canopy
    [[-0.4, 0.24, -0.18], [0.34, -0.3, 0.22], [0.08, 0.36, -0.16], [-0.14, -0.34, 0.12]].forEach(([rx, rz, ox]) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * scale, 0.085 * scale, 1.65 * scale, 7), barkMat);
      br.position.set(ox * scale, 2.7 * scale, ox * 0.65 * scale);
      br.rotation.set(rx, 0, rz);
      tree.add(br);
    });

    // Dense 10-spray naturally lit canopy (rich 3D fullness from every angle!)
    const canopy = new THREE.Group();
    canopy.position.y = 3.5 * scale;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const size = (i % 2 === 0 ? 4.3 : 3.6) * scale;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size), leafMaterials[i % leafMaterials.length]);
      plane.rotation.y = ang + (i % 3) * 0.18;
      plane.rotation.x = (i % 2 === 0 ? 0.14 : -0.16);
      plane.position.set(Math.cos(ang) * 0.45 * scale, ((i % 3) - 0.6) * 0.42 * scale, Math.sin(ang) * 0.45 * scale);
      canopy.add(plane);
    }
    // Dual angled upper crown sprays for natural sunlit dappled silhouette
    [0.2, -0.22].forEach((rx, idx) => {
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(4.6 * scale, 4.6 * scale), leafMaterials[idx]);
      cap.rotation.set(-Math.PI / 2 + rx, idx * 1.1, 0);
      cap.position.y = (0.95 + idx * 0.45) * scale;
      canopy.add(cap);
    });

    tree.add(canopy);
    rooftopGroup.add(tree);
    swayingPlants.push({ canopy, phase: x * 0.31 + z * 0.27, amp: 0.022 });
  }

  // Architectural white stone planters filled with soil + feathery ornamental grasses!
  function addPlanterWithGrasses(x, z, w, d) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, d), beamMat);
    box.position.set(x, 0.32, z);
    rooftopGroup.add(box);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.32, 0.68, d - 0.32), soilMat);
    soil.position.set(x, 0.34, z);
    rooftopGroup.add(soil);

    const grassMat = new THREE.MeshBasicMaterial({ map: grassTuftTex, alphaTest: 0.3, side: THREE.DoubleSide });
    const count = Math.max(4, Math.floor(Math.max(w, d) / 1.45));
    for (let i = 0; i < count; i++) {
      const f = (i + 0.5) / count - 0.5;
      const gx = x + (w > d ? f * (w - 1.1) : (Math.random() - 0.5) * 0.7);
      const gz = z + (d >= w ? f * (d - 1.1) : (Math.random() - 0.5) * 0.7);
      const tuft = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.35), grassMat);
      tuft.position.set(gx, 1.15, gz);
      tuft.rotation.y = (i * 1.1) % Math.PI;
      rooftopGroup.add(tuft);
      const tuft2 = tuft.clone();
      tuft2.rotation.y += Math.PI / 2;
      rooftopGroup.add(tuft2);

      // Subtle white & coral blossom accents interspersed in the ornamental grasses
      if (i % 2 === 0) {
        const bPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.15, 1.05),
          i % 4 === 0 ? blossomCoralMat : blossomWhiteMat
        );
        bPlane.position.set(gx + 0.25, 1.0, gz - 0.15);
        bPlane.rotation.y = i * 0.9;
        rooftopGroup.add(bPlane);
      }
    }
  }

  // Perimeter planter gardens with real-leaf trees (keeping the central city skyline view wide open!)
  addPlanterWithGrasses(-18, -21, 16, 2.8);
  addPlanterWithGrasses(18, -21, 16, 2.8);
  addPlanterWithGrasses(-25.5, -5, 3.0, 24);
  addPlanterWithGrasses(25.5, -5, 3.0, 24);
  addPlanterWithGrasses(-17, 17, 15, 2.6);
  addPlanterWithGrasses(17, 17, 15, 2.6);

  // Framing luxury rooftop trees — center horizon completely OPEN for the real city skyline!
  addRealisticTree(-20, -20.5, 1.25);
  addRealisticTree(-12.5, -20.5, 0.92);
  addRealisticTree(12.5, -20.5, 0.96);
  addRealisticTree(20, -20.5, 1.22);
  addRealisticTree(-25, -8, 1.1);
  addRealisticTree(25, -8, 1.12);
  addRealisticTree(-25, 4, 0.95);
  addRealisticTree(25, 4, 0.98);
  addRealisticTree(-16, 16.5, 1.05);
  addRealisticTree(16, 16.5, 1.02);

  // Sleek teak wood & steel architectural lounge benches flanking the terrace
  [-9.5, 9.5].forEach((bx) => {
    const b = new THREE.Group();
    b.position.set(bx, 0, -10.5);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.4), teakMat);
    seat.position.y = 0.52;
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.44, 1.2), beamMat);
    base.position.y = 0.22;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 0.1), ledStripMat);
    strip.position.set(0, 0.06, 0.64);
    b.add(seat, base, strip);
    rooftopGroup.add(b);
  });

  // Low flush architectural stone compass ring in the center of the deck (open view above!)
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.35, 64), ledStripMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.03, -6);
  rooftopGroup.add(ring);

  scene.add(rooftopGroup);

  // =========================================================================
  // 5. THEME SYNC (REAL DAYLIGHT SKYLINE <-> REAL TWILIGHT BLUE-HOUR SKYLINE)
  // =========================================================================
  function applyTheme(dark) {
    if (dark) {
      scene.background = new THREE.Color(0x060f1f);
      scene.fog = new THREE.Fog(0x0b1629, 24, 96);
      hemiLight.color.setHex(0xb8dcff);
      hemiLight.groundColor.setHex(0x111a28);
      hemiLight.intensity = 0.95;
      sunLight.color.setHex(0xd6e8ff);
      sunLight.intensity = 0.85;
      beamMat.color.setHex(0x283548);
      slabMat.map = travertineNight;
      slabMat.needsUpdate = true;
      mullionMat.color.setHex(0x475569);
      glassWallMat.color.setHex(0x93c5fd);
      glassWallMat.opacity = 0.14;
      ledStripMat.color.setHex(0x38bdf8);
      if (skyDayTex) {
        skyShaderMat.uniforms.uMap.value = skyDayTex;
        skyShaderMat.uniforms.uHasMap.value = 1.0;
      }
      skyShaderMat.uniforms.uNight.value = 1.0;
      skyShaderMat.uniforms.uZenith.value.setHex(0x030c1e);
      skyShaderMat.uniforms.uBrightness.value = 1.0;
      zenithMat.color.setHex(0x030c1e);
      lowerCityFogMat.color.setHex(0x040d1d);
    } else {
      scene.background = new THREE.Color(0xdbeeff);
      scene.fog = new THREE.Fog(0xe8f3fc, 28, 110);
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0xdbe7f3);
      hemiLight.intensity = 1.4;
      sunLight.color.setHex(0xfff8eb);
      sunLight.intensity = 1.3;
      beamMat.color.setHex(0xe9eff5);
      slabMat.map = travertineDay;
      slabMat.needsUpdate = true;
      mullionMat.color.setHex(0xcbd5e1);
      glassWallMat.color.setHex(0xe0f2fe);
      glassWallMat.opacity = 0.22;
      ledStripMat.color.setHex(0x0284c7);
      if (skyDayTex) {
        skyShaderMat.uniforms.uMap.value = skyDayTex;
        skyShaderMat.uniforms.uHasMap.value = 1.0;
      }
      skyShaderMat.uniforms.uNight.value = 0.0;
      skyShaderMat.uniforms.uZenith.value.setHex(0x69aae4);
      skyShaderMat.uniforms.uBrightness.value = 1.08;
      zenithMat.color.setHex(0x69aae4);
      lowerCityFogMat.color.setHex(0xdde8f2);
    }

    floorSignMeshes.forEach((m) => {
      if (m.material.map) m.material.map.dispose();
      m.material.map = makeFloorNumberTexture(m.userData.code, m.userData.sub, dark);
      m.material.needsUpdate = true;
    });
  }

  applyTheme(isDark());
  new MutationObserver(() => applyTheme(isDark())).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // =========================================================================
  // 6. ELEVATOR RIDE + OPEN-AIR ROOFTOP WALK CAMERA
  // =========================================================================
  let targetY = 3.2;
  let currentY = 3.2;
  let mouseX = 0, mouseY = 0;
  let rooftopWalk = false;
  const walkPos = new THREE.Vector3(0, roofY + 2.4, 2);
  let walkYaw = 0;
  let walkPitch = 0.04;
  let isDragging = false;
  let lastDragX = 0, lastDragY = 0;
  const walkKeys = {};
  const fwd = new THREE.Vector3();
  const rgt = new THREE.Vector3();

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    if (rooftopWalk && isDragging) {
      walkYaw -= (e.clientX - lastDragX) * 0.0045;
      walkPitch = Math.max(-0.48, Math.min(0.65, walkPitch - (e.clientY - lastDragY) * 0.0038));
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    }
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    if (!rooftopWalk) return;
    isDragging = true;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });

  window.addEventListener('keydown', (e) => {
    if (!rooftopWalk) return;
    walkKeys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => {
    walkKeys[e.key.toLowerCase()] = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }, { passive: true });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (rooftopWalk) {
      fwd.set(-Math.sin(walkYaw), 0, -Math.cos(walkYaw));
      rgt.set(Math.cos(walkYaw), 0, -Math.sin(walkYaw));
      const speed = 10.5 * dt;
      let moving = false;
      if (walkKeys['w'] || walkKeys['arrowup'])    { walkPos.addScaledVector(fwd, speed); moving = true; }
      if (walkKeys['s'] || walkKeys['arrowdown'])  { walkPos.addScaledVector(fwd, -speed); moving = true; }
      if (walkKeys['a'] || walkKeys['arrowleft'])  { walkPos.addScaledVector(rgt, -speed); moving = true; }
      if (walkKeys['d'] || walkKeys['arrowright']) { walkPos.addScaledVector(rgt, speed); moving = true; }

      walkPos.x = Math.max(-25, Math.min(25, walkPos.x));
      walkPos.z = Math.max(-34, Math.min(6, walkPos.z));
      walkPos.y = roofY + 2.45 + (moving ? Math.sin(t * 9.5) * 0.07 : 0);

      camera.position.copy(walkPos);
      const lookDir = new THREE.Vector3(
        -Math.sin(walkYaw) * Math.cos(walkPitch),
        Math.sin(walkPitch),
        -Math.cos(walkYaw) * Math.cos(walkPitch)
      );
      camera.lookAt(walkPos.clone().addScaledVector(lookDir, 18));
    } else {
      currentY += (targetY - currentY) * 0.14;
      camera.position.set(mouseX * 0.55, currentY - mouseY * 0.2, 12.5);
      camera.lookAt(mouseX * 0.2, currentY + 0.6, -20);
    }

    swayingPlants.forEach((pl) => {
      pl.canopy.rotation.z = Math.sin(t * 1.15 + pl.phase) * pl.amp;
      pl.canopy.rotation.x = Math.cos(t * 0.85 + pl.phase) * (pl.amp * 0.6);
    });

    renderer.render(scene, camera);
  }
  animate();

  window.ElevatorShaft3D = {
    setFloorProgress: (floorIdxFloat) => {
      targetY = 3.2 + floorIdxFloat * FLOOR_HEIGHT;
    },
    setRooftopWalk: (enabled) => {
      rooftopWalk = !!enabled;
      canvas.style.pointerEvents = rooftopWalk ? 'auto' : 'none';
      canvas.style.cursor = rooftopWalk ? 'grab' : 'default';
      if (rooftopWalk) {
        // Sync open rooftop background & fog seamlessly with Day or Night grade
        scene.background = new THREE.Color(isDark() ? 0x05132b : 0x69aae4);
        scene.fog = new THREE.Fog(isDark() ? 0x071326 : 0xdbeeff, 85, 340);
        walkPos.set(0, roofY + 2.45, 2);
        walkYaw = 0;
        walkPitch = 0.04;
      } else {
        scene.fog = new THREE.Fog(isDark() ? 0x0b1629 : 0xe8f3fc, 28, 110);
      }
    }
  };
})();
