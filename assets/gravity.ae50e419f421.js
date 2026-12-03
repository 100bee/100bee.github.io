// Portfolio v2 — scroll-driven gravity scene (Three.js).
// Scene and physics adapted from the Gravity studio template: hero cluster → drop
// to the floor → assemble into a code glyph → fly into the lens. After the scene the
// page continues with regular content and the simulation parks itself.
import * as THREE from 'three';

const lateStart = !!window.__gravityRevealed; // fallback already revealed the page
clearTimeout(window.__gravityTimer);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPE_TEXT = '</>';

/* ================= Themes ================= */
// Each theme stays inside one color family; the scene moves hero → about → approach
// within it. Roles: [pastel, light, medium, deep, glass]. Page colors live in CSS
// under [data-theme].
const THEMES = [
  { id: 'blue', name: 'Cobalt', description: '코발트 → 스카이 → 네이비 (기본)',
    pal: { hero:     ['#ECEFFF', '#A8C1FF', '#2F69FF', '#0A33BF', '#4D80FF'],
           about:    ['#F2F8FF', '#CFE6FF', '#7FB8FF', '#3D8BFF', '#9CCBFF'],
           approach: ['#C9D3F2', '#6F86D6', '#24379E', '#0F1B5C', '#3B52C4'] } },
  { id: 'rose', name: 'Rose', description: '로즈 → 블러시 → 라즈베리',
    pal: { hero:     ['#FFF0F2', '#FFC2CD', '#FF6F8E', '#D93A63', '#FF8FA8'],
           about:    ['#FFF7F5', '#FFE0DA', '#FFB3A8', '#F08A80', '#FFC4BC'],
           approach: ['#F5D3DC', '#D9738F', '#A3264B', '#6B1230', '#C23B62'] } },
  { id: 'green', name: 'Sage', description: '세이지 → 민트 → 포레스트',
    pal: { hero:     ['#EEF9F1', '#A9E3BC', '#3DBB72', '#1E8A4C', '#5FD08F'],
           about:    ['#F6FCF2', '#DDF3CF', '#A8DE8C', '#6FBF55', '#BDE8A6'],
           approach: ['#CFE3D6', '#5E9C78', '#1F5C3C', '#0E3322', '#2F7A52'] } },
  { id: 'mono', name: 'Mono', description: '실버 → 화이트 → 차콜, 파랑은 글자에만',
    pal: { hero:     ['#FFFFFF', '#E6E8EC', '#B9BEC7', '#7D838E', '#DADDE3'],
           about:    ['#FFFFFF', '#F1F2F4', '#D5D8DD', '#A5AAB3', '#E8EAEE'],
           approach: ['#C9CCD2', '#6B707A', '#33363D', '#141518', '#4A4E57'] } },
];
const themesEl = document.getElementById('themes');
themesEl.innerHTML = THEMES.map(t => `
  <button class="theme" data-id="${t.id}" type="button">
    <div class="theme-top"><span class="theme-name">${t.name}</span><span class="swatches">${
      ['hero', 'about', 'approach'].map(k => `<span class="swatch" style="background:${t.pal[k][2]}"></span>`).join('')
    }</span></div>
    <div class="theme-desc">${t.description}</div>
  </button>`).join('');

/* ================= Shared state ================= */
const control = { progress: 0, started: false };
const mousePos = { x: 99, y: 99, isDown: false };

window.addEventListener('pointermove', e => {
  mousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
  mousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
document.documentElement.addEventListener('pointerleave', () => { mousePos.x = 99; mousePos.y = 99; });
// Touch: a tap pushes the balls once (pointerdown), and the push point is cleared
// when the finger lifts or the browser takes the gesture over for scrolling.
// Without this the last touched spot kept repelling the balls forever.
const setPointer = (e) => {
  mousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
  mousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
};
const clearTouch = (e) => { if (e.pointerType !== 'mouse') { mousePos.x = 99; mousePos.y = 99; mousePos.isDown = false; } };
window.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') setPointer(e); }, { passive: true });
window.addEventListener('pointerup', clearTouch, { passive: true });
window.addEventListener('pointercancel', clearTouch, { passive: true });
window.addEventListener('mousedown', () => mousePos.isDown = true);
window.addEventListener('mouseup',   () => mousePos.isDown = false);

/* ================= Smooth scroll (Lenis-style) ================= */
if (!lateStart) window.scrollTo(0, 0);

const smooth = { current: 0, target: 0, active: false, locked: !lateStart };
const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
// The drawer itself is driven by a classic script in index.html (so the design
// picker works without this module); here we only ask whether it is open.
const drawerEl = document.getElementById('drawer');
const drawerOpen = () => !!(window.__drawer && window.__drawer.isOpen());

if (!reduceMotion) {
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;                                   // keep pinch-zoom
    if (drawerOpen()) { if (!drawerEl.contains(e.target)) e.preventDefault(); return; }
    e.preventDefault();
    if (smooth.locked) return;
    let d = e.deltaY;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= window.innerHeight;
    if (!smooth.active) smooth.current = smooth.target = window.scrollY;
    smooth.target = Math.min(maxScroll(), Math.max(0, smooth.target + d));
    smooth.active = true;
  }, { passive: false });
}

const smoothTick = () => {
  if (smooth.active) {
    smooth.current += (smooth.target - smooth.current) * 0.09;
    if (Math.abs(smooth.target - smooth.current) < 0.5) { smooth.current = smooth.target; smooth.active = false; }
    window.scrollTo(0, smooth.current);
  }
  requestAnimationFrame(smoothTick);
};
requestAnimationFrame(smoothTick);

// In-page links glide with the same easing.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const el = id && document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  if (drawerOpen()) window.__drawer.close();
  const y = id === 'hero' ? 0 : Math.min(maxScroll(), el.getBoundingClientRect().top + window.scrollY);
  if (reduceMotion || smooth.locked) { window.scrollTo(0, y); }
  else { smooth.current = window.scrollY; smooth.target = y; smooth.active = true; }
  history.replaceState(null, '', '#' + id);
});

/* ================= Scroll → progress & background stage ================= */
// progress = section index + fraction through that section, so the scene stays in
// sync even when a section is taller than the viewport (e.g. on phones).
const stageEls = ['hero', 'about', 'approach', 'release', 'work'].map(id => document.getElementById(id));
let stageTops = [];
const measureStages = () => { stageTops = stageEls.map(el => el.getBoundingClientRect().top + window.scrollY); };
measureStages();

const bgLayers = ['bg-hero', 'bg-about', 'bg-approach', 'bg-light'].map(id => document.getElementById(id));
let bgStage = 0;
const setBgStage = (s) => {
  if (s === bgStage) return;
  bgStage = s;
  bgLayers.forEach((el, i) => el.classList.toggle('on', i === s));
};
const computeProgress = (y) => {
  for (let i = 0; i < stageTops.length - 1; i++) {
    if (y < stageTops[i + 1]) return i + (y - stageTops[i]) / Math.max(1, stageTops[i + 1] - stageTops[i]);
  }
  return stageTops.length - 1 + (y - stageTops[stageTops.length - 1]) / (window.innerHeight || 1);
};
let scrollQueued = false;
const updateProgress = () => {
  scrollQueued = false;
  const progress = computeProgress(window.scrollY);
  control.progress = progress;
  document.body.classList.toggle('in-content', progress > 3.75);
  setBgStage(progress > 3.3 ? 3 : progress > 1.55 ? 2 : progress > 0.7 ? 1 : 0);
};
const queueProgress = () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); } };
window.addEventListener('scroll', queueProgress, { passive: true });
new ResizeObserver(() => { measureStages(); queueProgress(); }).observe(document.body);
updateProgress();

/* ================= Reveal (IntersectionObserver) ================= */
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }
}, { threshold: 0.2 });
const observeReveals = () => document.querySelectorAll('.reveal:not(.in), .reveal-up:not(.in)').forEach(el => io.observe(el));

/* ================= Project video: play only while visible ================= */
{
  const vid = document.querySelector('.cover-itpt video');
  if (vid && !reduceMotion) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) vid.play().catch(() => {}); else vid.pause();
    }, { threshold: 0.35 }).observe(vid);
  }
}

/* ================= WebGL scene ================= */
const sceneContainer = document.getElementById('scene');

function createGravityScene(container, theme, onReady) {
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 11);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // Phones and tablets: lighter geometry, no shadow pass, no transmission pass.
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const isMobile = window.innerWidth < 768;
  const lite = isMobile || isTouch;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemiLight = new THREE.HemisphereLight(0xffffff, new THREE.Color(theme.pal.hero[2]), 1.6);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(-6, 10, 8);
  keyLight.castShadow = !lite;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.radius = 12.0;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
  rimLight.position.set(8, 7, -8);
  scene.add(rimLight);

  const frontLight = new THREE.DirectionalLight(0xffffff, 0.4);
  frontLight.position.set(0, 0, 11);
  scene.add(frontLight);

  const sideBounceLight = new THREE.DirectionalLight(0xffffff, 0.3);
  sideBounceLight.position.set(-9, -2, 4);
  scene.add(sideBounceLight);

  // --- Viewport frustum bounds ---
  let viewportWidth = 10;
  let viewportHeight = 6;
  const updateFrustumBounds = () => {
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    viewportHeight = 2 * Math.tan(fovRad / 2) * camera.position.z;
    viewportWidth = viewportHeight * (container.clientWidth / container.clientHeight);
  };
  updateFrustumBounds();

  const ballCount = isMobile ? 64 : 104;

  // --- Palette ---
  const ROLES = ['pastel', 'light', 'medium', 'deep', 'glass'];
  const toPal = (arr) => Object.fromEntries(ROLES.map((r, i) => [r, new THREE.Color(arr[i])]));
  const stage = {};
  const applyTheme = (t) => { stage.hero = toPal(t.pal.hero); stage.about = toPal(t.pal.about); stage.approach = toPal(t.pal.approach); };
  applyTheme(theme);
  const palette = stage.hero;
  const wantPal = toPal(theme.pal.hero);   // where the colors should be for this scroll position
  const curPal = toPal(theme.pal.hero);    // what is shown; eases toward wantPal (smooth theme swaps)

  // --- Spheres ---
  const sphereGeometry = lite ? new THREE.SphereGeometry(1, 28, 20) : new THREE.SphereGeometry(1, 48, 48);
  const balls = [];
  for (let i = 0; i < ballCount; i++) {
    let radius;
    const rand = Math.random();
    if (rand < 0.3) radius = 0.27 + Math.random() * 0.12;
    else if (rand < 0.8) radius = 0.42 + Math.random() * 0.18;
    else radius = 0.66 + Math.random() * 0.21;
    if (isMobile) radius *= 0.8;

    const mass = Math.pow(radius, 3);
    let sphereMat;
    let role = 'medium';
    const isGlass = Math.random() < 0.22;

    if (isGlass) {
      sphereMat = lite
        // Transmission costs a second full-scene pass every frame; on phones the
        // glass balls become glossy clear-coated ones instead.
        ? new THREE.MeshPhysicalMaterial({
            color: palette.glass, roughness: 0.1, metalness: 0.0,
            clearcoat: 1.0, clearcoatRoughness: 0.03,
            emissive: palette.glass, emissiveIntensity: 0.2,
            transparent: true,
          })
        : new THREE.MeshPhysicalMaterial({
            color: palette.glass, roughness: 0.08, metalness: 0.0,
            clearcoat: 1.0, clearcoatRoughness: 0.03, transmission: 0.95,
            ior: 1.485, thickness: 2.2,
            specularColor: new THREE.Color('#ffffff'), specularIntensity: 1.0,
            attenuationColor: palette.pastel, attenuationDistance: 1.0,
            emissive: palette.glass, emissiveIntensity: 0.12,
            transparent: true,
          });
      role = 'glass';
    } else {
      const colorRand = Math.random();
      if (colorRand < 0.25) role = 'pastel';
      else if (colorRand < 0.55) role = 'light';
      else if (colorRand < 0.85) role = 'medium';
      else role = 'deep';
      sphereMat = new THREE.MeshPhysicalMaterial({
        color: palette[role], roughness: 0.44, metalness: 0.0,
        clearcoat: 0.24, clearcoatRoughness: 0.35,
        emissive: palette[role], emissiveIntensity: 0.08,
        transparent: true,
      });
    }

    const group = new THREE.Group();
    const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMat);
    sphereMesh.scale.setScalar(radius);
    sphereMesh.castShadow = !lite;
    sphereMesh.receiveShadow = !lite;
    group.add(sphereMesh);
    scene.add(group);

    balls.push({
      id: i, radius, mass,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      meshGroup: group, sphere: sphereMesh, material: sphereMat, role, isGlass,
      visualScale: radius,
      shapeTarget: new THREE.Vector3(),
      shapeRadius: radius,
      sizeJitter: 0.85 + Math.random() * 0.3,
    });
  }

  // --- Shape targets: sample the glyph "</>" from an offscreen canvas ---
  // Centroidal Voronoi relaxation spreads the balls evenly along the strokes, and
  // every ball shrinks to a common radius so the glyph reads cleanly.
  // Seeded so a re-layout (rotation, font load) lands every ball on the same spot
  // of the glyph instead of reshuffling the whole shape.
  const seeded = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sampleGlyph = (text, n) => {
    const rnd = seeded(20261203);
    const W = 520, H = 260;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${Math.round(H * 0.82)}px "Space Grotesk", "Arial Black", "Helvetica Neue", sans-serif`;
    g.fillText(text, W / 2, H / 2);
    const data = g.getImageData(0, 0, W, H).data;
    const xs = [], ys = [];
    let minX = W, maxX = 0, minY = H, maxY = 0;
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        if (data[(y * W + x) * 4 + 3] > 140) {
          xs.push(x); ys.push(y);
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (xs.length < n * 3) return null;
    const step = Math.max(1, Math.floor(xs.length / 2600));
    const sx = [], sy = [];
    for (let i = 0; i < xs.length; i += step) { sx.push(xs[i]); sy.push(ys[i]); }
    const m = sx.length;
    const cx = new Float64Array(n), cy = new Float64Array(n);
    for (let k = 0; k < n; k++) { const j = (rnd() * m) | 0; cx[k] = sx[j]; cy[k] = sy[j]; }
    const ax = new Float64Array(n), ay = new Float64Array(n), cnt = new Uint32Array(n);
    for (let it = 0; it < 10; it++) {
      ax.fill(0); ay.fill(0); cnt.fill(0);
      for (let j = 0; j < m; j++) {
        let best = 0, bd = Infinity;
        for (let k = 0; k < n; k++) {
          const dx = sx[j] - cx[k], dy = sy[j] - cy[k];
          const d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = k; }
        }
        ax[best] += sx[j]; ay[best] += sy[j]; cnt[best]++;
      }
      for (let k = 0; k < n; k++) {
        if (cnt[k]) { cx[k] = ax[k] / cnt[k]; cy[k] = ay[k] / cnt[k]; }
        else { const j = (rnd() * m) | 0; cx[k] = sx[j]; cy[k] = sy[j]; }
      }
    }
    return { cx, cy, minX, maxX, minY, maxY, areaPx: xs.length * 4 };
  };

  const inHeart = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y <= 0; };
  const assignHeartTargets = () => {   // fallback if canvas sampling fails
    const S = Math.min(viewportWidth * 0.30, viewportHeight * 0.27);
    const meanRadius = balls.reduce((s, b) => s + b.radius, 0) / balls.length;
    const scale = Math.max(0.3, Math.min(1, (S * 0.45 / 2.3) / meanRadius));
    for (const b of balls) {
      let x = 0, y = 0, tries = 0;
      do { x = (Math.random() * 2 - 1) * 1.25; y = Math.random() * 2.55 - 1.4; tries++; } while (!inHeart(x, y) && tries < 60);
      b.shapeTarget.set(x * S, (y + 0.12) * S - viewportHeight * 0.03, (Math.random() - 0.5) * 0.35);
      b.shapeRadius = b.radius * scale;
    }
  };

  const shapeOrder = balls.map((_, i) => i).sort(() => Math.random() - 0.5);   // shuffled once
  for (const b of balls) b.shapeZ = (Math.random() - 0.5) * 0.3;
  const assignShapeTargets = () => {
    let s;
    try { s = sampleGlyph(SHAPE_TEXT, balls.length); } catch (e) { s = null; }
    if (!s) { assignHeartTargets(); return; }
    const narrow = viewportWidth < viewportHeight;
    const boxW = viewportWidth * (narrow ? 0.9 : 0.58);
    const boxH = viewportHeight * (narrow ? 0.34 : 0.42);
    const bw = s.maxX - s.minX || 1, bh = s.maxY - s.minY || 1;
    const k = Math.min(boxW / bw, boxH / bh);
    const midX = (s.minX + s.maxX) / 2, midY = (s.minY + s.maxY) / 2;
    const area = s.areaPx * k * k;
    const rShape = Math.sqrt((0.66 * area) / (balls.length * Math.PI));
    // Shuffle so neighbouring balls in the drop pile don't map to neighbouring points.
    shapeOrder.forEach((bi, i) => {
      const b = balls[bi];
      b.shapeTarget.set((s.cx[i] - midX) * k, -(s.cy[i] - midY) * k + viewportHeight * 0.02, b.shapeZ);
      b.shapeRadius = rShape * b.sizeJitter;
    });
  };
  assignShapeTargets();
  if (document.fonts && document.fonts.load) {
    document.fonts.load('700 100px "Space Grotesk"', SHAPE_TEXT).then(assignShapeTargets).catch(() => {});
  }

  // --- Entrance scatter ---
  const scatterFar = (withInwardVelocity) => {
    const R = Math.max(viewportWidth, viewportHeight) * 1.5;
    for (const b of balls) {
      const a = Math.random() * Math.PI * 2;
      const px = Math.cos(a) * R * 1.25;
      const py = Math.sin(a) * R * 0.85;
      const pz = (Math.random() - 0.5) * 4;
      b.position.set(px, py, pz);
      b.meshGroup.position.copy(b.position);
      if (withInwardVelocity) b.velocity.set(-px, -py, -pz).normalize().multiplyScalar(0.08 + Math.random() * 0.05);
      else b.velocity.set(0, 0, 0);
    }
  };
  scatterFar(false); // parked off-screen until the loader reveals

  // --- Simulation parameters & mouse projection ---
  const params = {
    rebound: -0.3,
    mouseRepelForce: 0.05, mouseRepelRadius: 4.4,
    centerAttractForce: 0.0035, bounciness: 0.02,
  };

  const mouseProjVec = new THREE.Vector3();
  const mouseWorld3D = new THREE.Vector3();
  const updateMouse3D = () => {
    mouseProjVec.set(mousePos.x, mousePos.y, 0.5);
    mouseProjVec.unproject(camera);
    const dir = mouseProjVec.sub(camera.position).normalize();
    const distance = -camera.position.z / dir.z;
    mouseWorld3D.copy(camera.position).add(dir.multiplyScalar(distance));
  };

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  // --- Animation / physics loop ---
  let animationFrameId = 0;
  const clock = new THREE.Clock();
  let localStarted = false;
  let entranceStart = 0;
  let reportedReady = false;
  let parked = false;

  const diffVec = new THREE.Vector3();
  const collideDiff = new THREE.Vector3();
  const relVel = new THREE.Vector3();
  const deltaPos = new THREE.Vector3();
  const rotAxis = new THREE.Vector3();
  const prevMouseWorld = new THREE.Vector3();
  let mouseSpeed = 0;

  // The physics constants are tuned per step, so the simulation runs at a fixed
  // 60 steps/s whatever the display does (30 fps phones used to play at half
  // speed, 120 Hz screens at double speed).
  const STEP = 1 / 60;
  const MAX_STEPS = 3;
  let acc = 0;
  let lastTime = 0;
  let allGone = false;
  // On touch screens native scrolling is not eased (the wheel smoother is
  // desktop-only), so a flick would jump the scene across stages. Let the scene
  // follow the scroll position with a short lag instead.
  let shownProgress = control.progress;
  const progressEase = lite ? 0.1 : 1;

  const stepSim = (time, isMouseInteracting) => {
    shownProgress += (control.progress - shownProgress) * progressEase;
    const progress = shownProgress;

    // --- mode blend factors ---
    const heroF = 1 - smoothstep(0.30, 0.80, progress);
    const dropRaw = smoothstep(0.40, 0.95, progress);
    const flyF = smoothstep(2.7, 3.45, progress);
    const shapeF = smoothstep(1.40, 2.05, progress) * (1 - smoothstep(2.55, 3.0, progress));
    const dropF = dropRaw * (1 - smoothstep(1.25, 1.75, progress));

    // --- scroll-driven palette morph inside the theme: hero → about → approach ---
    const bAbout = smoothstep(0.55, 1.05, progress);
    const bApproach = smoothstep(1.40, 1.95, progress);
    for (const role of ROLES) {
      wantPal[role].copy(stage.hero[role]).lerp(stage.about[role], bAbout).lerp(stage.approach[role], bApproach);
      curPal[role].lerp(wantPal[role], 0.12);
    }
    hemiLight.groundColor.copy(curPal.medium);

    const entranceT = easeOutCubic(clamp01((time - entranceStart) / 2.2));
    const attractionBoost = lerp(7.5, 1, entranceT);

    let damping = 0.91;
    damping = lerp(damping, 0.992, dropF);
    damping = lerp(damping, 0.90, shapeF);
    damping = lerp(damping, 0.985, flyF);

    const camZ = camera.position.z;
    const clusterActive = Math.max(heroF, entranceT < 1 ? 1 : 0);
    allGone = flyF > 0.98;

    // 1. ACCELERATIONS
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];

      if (heroF > 0.01) {
        b.velocity.x += Math.sin(time * 0.4 + b.id * 1.5) * 0.0004 * b.radius * heroF;
        b.velocity.y += Math.cos(time * 0.5 + b.id * 1.2) * 0.0004 * b.radius * heroF;
        b.velocity.z += Math.sin(time * 0.35 + b.id) * 0.0001 * heroF;
      }

      const clusterStrength = params.centerAttractForce * attractionBoost * clusterActive;
      if (clusterStrength > 0.00001) {
        b.velocity.x += (0 - b.position.x) * clusterStrength * 0.38;
        b.velocity.y += (0 - b.position.y) * clusterStrength * 1.85;
        b.velocity.z += (0 - b.position.z) * clusterStrength * 1.8;
      }

      if (dropF > 0.001) b.velocity.y -= 0.011 * dropF;

      if (shapeF > 0.001) {
        const k = 0.06 * shapeF;
        b.velocity.x += (b.shapeTarget.x - b.position.x) * k;
        b.velocity.y += (b.shapeTarget.y - b.position.y) * k;
        b.velocity.z += (b.shapeTarget.z - b.position.z) * k;
      }

      if (flyF > 0.001) {
        const stagger = (b.id * 0.6180339887) % 1;
        const local = smoothstep(stagger * 0.55, stagger * 0.55 + 0.45, flyF);
        b.velocity.z += 0.05 * local;
        b.velocity.x += b.position.x * 0.006 * local;
        b.velocity.y += b.position.y * 0.006 * local;
      }

      if (isMouseInteracting) {
        diffVec.subVectors(b.position, mouseWorld3D);
        const rawDist = diffVec.length();
        const down = mousePos.isDown;
        const activeRepelRadius = down ? params.mouseRepelRadius * 1.4 : params.mouseRepelRadius;
        const activeRepelForce = down ? params.mouseRepelForce * 1.7 : params.mouseRepelForce;
        if (rawDist < activeRepelRadius && rawDist > 0.0001) {
          const ratio = rawDist / activeRepelRadius;
          const smoothFactor = 1.0 - (ratio * ratio * (3.0 - 2.0 * ratio));
          const push = smoothFactor * activeRepelForce * (1 + mouseSpeed * 3.2);
          diffVec.normalize();
          diffVec.z *= 0.12;
          diffVec.normalize();
          b.velocity.addScaledVector(diffVec, push);
        }
      }

      b.velocity.multiplyScalar(damping);
      b.position.addScaledVector(b.velocity, 1);

      // Keep flown-away balls just behind the lens so scrolling back up is quick.
      if (b.position.z > camZ + 1.5) {
        b.position.z = camZ + 1.5;
        if (b.velocity.z > 0) b.velocity.z = 0;
        b.velocity.x *= 0.8; b.velocity.y *= 0.8;
      }

      const c = b.isGlass ? curPal.glass : curPal[b.role];
      b.material.color.copy(c);
      b.material.emissive.copy(c);
      if (b.isGlass && !lite) b.material.attenuationColor.copy(curPal.pastel);

      b.material.opacity = flyF > 0.001 ? 1 - smoothstep(camZ - 2.6, camZ - 0.3, b.position.z) : 1;
      if (b.material.opacity > 0.002) allGone = false;

      const targetVis = lerp(b.radius, b.shapeRadius, shapeF);
      b.visualScale += (targetVis - b.visualScale) * 0.12;
      b.sphere.scale.setScalar(b.visualScale);
    }

    // 2. PAIRWISE COLLISIONS (nearly disabled in shape mode so balls snap onto the glyph)
    const collideScale = 0.28 * (1 - 0.93 * shapeF) * (1 - flyF);
    if (collideScale > 0.0005) {
      for (let step = 0; step < 4; step++) {
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const b1 = balls[i];
            const b2 = balls[j];
            collideDiff.subVectors(b2.position, b1.position);
            const dist = collideDiff.length();
            const minDist = b1.visualScale + b2.visualScale;
            if (dist < minDist && dist > 0.001) {
              const overlap = minDist - dist;
              collideDiff.multiplyScalar(1 / dist);
              const totalMass = b1.mass + b2.mass;
              b1.position.addScaledVector(collideDiff, -overlap * (b2.mass / totalMass) * collideScale);
              b2.position.addScaledVector(collideDiff, overlap * (b1.mass / totalMass) * collideScale);
              relVel.subVectors(b2.velocity, b1.velocity);
              const velAlongNormal = relVel.dot(collideDiff);
              if (velAlongNormal < -0.0001) {
                const impulse = -(1 + params.bounciness) * velAlongNormal / (1 / b1.mass + 1 / b2.mass);
                b1.velocity.addScaledVector(collideDiff, -impulse / b1.mass);
                b2.velocity.addScaledVector(collideDiff, impulse / b2.mass);
              }
            }
          }
        }
      }
    }

    // 3. VIEWPORT WALLS + BOUNCY FLOOR
    const xBound = viewportWidth / 2 - 0.2;
    const topY = viewportHeight / 2 - 0.05;
    const floorY = -viewportHeight / 2 + 0.05;
    const zBound = 2.0;
    const restitution = 0.30 + 0.35 * dropF;
    const contain = flyF < 0.5;
    const zContain = flyF < 0.02;

    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const r = b.visualScale;
      if (contain) {
        if (b.position.x < -xBound - r) { b.position.x = -xBound - r; b.velocity.x *= params.rebound; }
        else if (b.position.x > xBound + r) { b.position.x = xBound + r; b.velocity.x *= params.rebound; }
        if (b.position.y - r < floorY) {
          b.position.y = floorY + r;
          if (b.velocity.y < 0) b.velocity.y = -b.velocity.y * restitution;
          if (dropF > 0.3) { b.velocity.x *= 0.86; b.velocity.z *= 0.86; }
        }
        if (b.position.y + r > topY) {
          b.position.y = topY - r;
          if (b.velocity.y > 0) b.velocity.y *= params.rebound;
        }
      }
      if (zContain) {
        if (b.position.z < -zBound) { b.position.z = -zBound; b.velocity.z *= params.rebound; }
        else if (b.position.z > zBound) { b.position.z = zBound; b.velocity.z *= params.rebound; }
      }

      deltaPos.copy(b.position).sub(b.meshGroup.position);
      if (deltaPos.lengthSq() > 0.000001) {
        rotAxis.set(deltaPos.y, -deltaPos.x, 0).normalize();
        b.meshGroup.rotateOnWorldAxis(rotAxis, (deltaPos.length() / b.radius) * 0.95);
      }
      b.meshGroup.position.copy(b.position);
    }

  };

  const simulateAndRender = () => {
    animationFrameId = requestAnimationFrame(simulateAndRender);
    const time = clock.getElapsedTime();
    updateMouse3D();

    if (control.started && !localStarted) {
      localStarted = true;
      entranceStart = time;
      lastTime = time;
      shownProgress = control.progress;
      scatterFar(true);
    }
    if (!localStarted) {
      renderer.render(scene, camera);
      if (!reportedReady) { reportedReady = true; onReady(); }
      return;
    }

    // Past the scene every ball has flown behind the camera: stop simulating.
    if (parked) {
      if (control.progress > 3.5) return;
      parked = false;
      lastTime = time;
      acc = 0;
    }

    const isMouseInteracting = Math.abs(mousePos.x) < 0.99 || Math.abs(mousePos.y) < 0.99;
    mouseSpeed = isMouseInteracting ? Math.min(3, mouseWorld3D.distanceTo(prevMouseWorld)) : 0;
    prevMouseWorld.copy(mouseWorld3D);

    acc += Math.min(0.1, time - lastTime);
    lastTime = time;
    let steps = 0;
    while (acc >= STEP && steps < MAX_STEPS) {
      stepSim(time, isMouseInteracting);
      if (steps === 0) mouseSpeed = 0;      // the swipe/tap kick applies once per frame
      acc -= STEP;
      steps++;
    }
    if (acc > STEP) acc = 0;                // too slow to keep up: drop the backlog
    if (!steps) return;                     // nothing moved (high-refresh screens)

    renderer.render(scene, camera);
    if (!reportedReady) { reportedReady = true; onReady(); }
    if (allGone && shownProgress > 3.5 && control.progress > 3.5) parked = true;
  };

  simulateAndRender();

  // --- Resize ---
  let lastW = container.clientWidth, lastH = container.clientHeight;
  const handleResize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    // A mobile URL bar sliding in or out changes only the height, by a little.
    // Rebuilding the drawing buffer and the glyph layout for that made the scene
    // hitch and the shape scramble mid-scroll.
    if (lite && width === lastW && Math.abs(height - lastH) < 160) return;
    lastW = width; lastH = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    updateFrustumBounds();
    assignShapeTargets();
  };
  const ro = new ResizeObserver(handleResize);
  ro.observe(container);

  return {
    setTheme: (t) => { applyTheme(t); if (parked) parked = false; },
    dispose: () => {
    cancelAnimationFrame(animationFrameId);
    ro.disconnect();
    for (const b of balls) b.material.dispose();
    sphereGeometry.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    },
  };
}

/* ================= Theme selection ================= */
const DEFAULT_THEME = 'blue';
const THEME_KEY = 'jiseok-portfolio-theme';
let sceneApi = null;
let sceneReady = false;

const setTheme = (id, { save = true } = {}) => {
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  document.documentElement.setAttribute('data-theme', t.id);
  themesEl.querySelectorAll('.theme').forEach(el => el.classList.toggle('sel', el.dataset.id === t.id));
  if (save) { try { localStorage.setItem(THEME_KEY, t.id); } catch (e) {} }
  if (sceneApi) sceneApi.setTheme(t);
  return t;
};
themesEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.theme');
  if (btn) setTheme(btn.dataset.id);
});
document.getElementById('reset-theme').addEventListener('click', () => setTheme(DEFAULT_THEME));

let savedTheme = DEFAULT_THEME;
try { savedTheme = localStorage.getItem(THEME_KEY) || DEFAULT_THEME; } catch (e) {}
const initialTheme = setTheme(savedTheme, { save: false });
try {
  sceneApi = createGravityScene(sceneContainer, initialTheme, () => { sceneReady = true; });
} catch (err) {
  // No WebGL (or the context could not be created): show the page without the scene.
  console.warn('[gravity] scene disabled:', err);
  smooth.locked = false;
  window.__gravityReveal(true);
  throw err;
}

/* ================= Loader ================= */
const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const loaderCount = document.getElementById('loader-count');
const loaderStatus = document.getElementById('loader-status');
let loadValue = 0;
let loadLast = performance.now();
let leaving = false;

const onLoaderDone = () => {
  control.started = true;                       // releases the fly-in
  window.__gravityReveal(false);                // header + hero content in
  smooth.locked = false;
  observeReveals();
  measureStages();
  updateProgress();
};

if (lateStart) {
  document.documentElement.classList.remove('no-scene');
  control.started = true;
  observeReveals();
} else {
  const loaderTick = (now) => {
    const dt = Math.min((now - loadLast) / 1000, 0.05);
    loadLast = now;
    if (!sceneReady) loadValue += (92 - loadValue) * 1.7 * dt;
    else {
      loadValue += (100 - loadValue) * 6 * dt;
      if (loadValue >= 99.4) loadValue = 100;
    }
    loaderFill.style.width = loadValue.toFixed(2) + '%';
    loaderCount.textContent = String(Math.floor(loadValue)).padStart(3, '0') + '%';
    loaderStatus.textContent = loadValue < 100 ? 'Calibrating gravity field' : 'Entering orbit';

    if (loadValue >= 99.9 && sceneReady) {
      if (!leaving) {
        leaving = true;
        setTimeout(() => loader.classList.add('leaving'), 140);
        setTimeout(onLoaderDone, 140 + 520);
      }
      return;
    }
    requestAnimationFrame(loaderTick);
  };
  requestAnimationFrame(loaderTick);
}
