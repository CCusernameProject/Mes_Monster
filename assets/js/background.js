// Fond WebGL décoratif (Three.js) v2 : horizon en grille défilante façon
// "sol électrique", brume verte, quelques étincelles qui montent. Purement
// décoratif — n'importe jamais de contenu, et se désactive proprement si
// WebGL est indispo ou si l'utilisateur préfère moins d'animations.

const canvas = document.getElementById("bg-canvas");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!canvas || prefersReducedMotion) {
  document.body.classList.add("no-3d");
} else {
  initBackground(canvas).catch(() => {
    document.body.classList.add("no-3d");
    canvas.remove();
  });
}

async function initBackground(canvas) {
  const THREE = await import("three");

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07080a, 0.05);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 1.4, 6);
  camera.lookAt(0, 0.2, -10);

  // Sol en grille, façon horizon électrique.
  const GRID_SIZE = 60;
  const GRID_DIV = 60;
  const grid = new THREE.GridHelper(GRID_SIZE, GRID_DIV, 0x8fd400, 0x2c4d05);
  grid.position.y = -1.3;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  scene.add(grid);

  const cellSize = GRID_SIZE / GRID_DIV;

  // Ligne d'horizon lumineuse.
  const horizonGeom = new THREE.PlaneGeometry(GRID_SIZE, 0.03);
  const horizonMat = new THREE.MeshBasicMaterial({ color: 0x8fd400, transparent: true, opacity: 0.5 });
  const horizon = new THREE.Mesh(horizonGeom, horizonMat);
  horizon.position.set(0, -1.28, -GRID_SIZE / 2);
  scene.add(horizon);

  // Étincelles éparses qui montent lentement.
  const sprite = makeGlowTexture(THREE);
  const SPARK_COUNT = window.innerWidth < 700 ? 120 : 260;
  const sparkPositions = new Float32Array(SPARK_COUNT * 3);
  const sparkSpeeds = new Float32Array(SPARK_COUNT);
  for (let i = 0; i < SPARK_COUNT; i++) {
    sparkPositions[i * 3] = (Math.random() - 0.5) * 26;
    sparkPositions[i * 3 + 1] = Math.random() * 6 - 1.3;
    sparkPositions[i * 3 + 2] = -Math.random() * GRID_SIZE;
    sparkSpeeds[i] = 0.1 + Math.random() * 0.25;
  }
  const sparkGeom = new THREE.BufferGeometry();
  sparkGeom.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    size: 0.09,
    map: sprite,
    color: new THREE.Color(0x8fd400),
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeom, sparkMat);
  scene.add(sparks);

  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener("pointermove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let running = true;
  document.addEventListener("visibilitychange", () => {
    running = document.visibilityState === "visible";
    if (running) requestAnimationFrame(tick);
  });

  const clock = new THREE.Clock();
  const baseLookAt = new THREE.Vector3(0, 0.2, -10);

  function tick() {
    if (!running) return;
    const t = clock.getElapsedTime();

    // Le sol défile vers la caméra en boucle continue (modulo la taille d'une cellule).
    grid.position.z = ((t * 1.6) % cellSize);

    const pos = sparkGeom.attributes.position;
    for (let i = 0; i < SPARK_COUNT; i++) {
      pos.array[i * 3 + 1] += sparkSpeeds[i] * 0.01;
      if (pos.array[i * 3 + 1] > 5) pos.array[i * 3 + 1] = -1.3;
    }
    pos.needsUpdate = true;

    camera.position.x += (mouseX * 1.4 - camera.position.x) * 0.03;
    camera.position.y += (1.4 - mouseY * 0.5 - camera.position.y) * 0.03;
    camera.lookAt(baseLookAt);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  tick();
}

function makeGlowTexture(THREE) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}
