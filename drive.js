(() => {
  'use strict';

  const container = document.getElementById('drive-view');
  const overlay = document.getElementById('drive-overlay');
  const gameOverEl = document.getElementById('drive-game-over');
  const hud = document.getElementById('drive-hud');
  const speedEl = document.getElementById('drive-speed-value');
  const distEl = document.getElementById('drive-dist-value');
  const finalDistEl = document.getElementById('drive-final-dist');
  const gameOverBestEl = document.getElementById('drive-gameover-best');
  const headerBestEl = document.getElementById('drive-header-best');
  const overlayBestEl = document.getElementById('drive-overlay-best');
  const popupBestEl = document.getElementById('drive-popup-best');
  const highScoreBtn = document.getElementById('drive-highscore-btn');
  const highScorePopup = document.getElementById('drive-highscore-popup');
  const highScoreClose = document.getElementById('drive-highscore-close');
  const startBtn = document.getElementById('drive-start-btn');
  const retryBtn = document.getElementById('drive-retry-btn');
  const leftBtn = document.getElementById('drive-left-btn');
  const rightBtn = document.getElementById('drive-right-btn');
  const brakeBtn = document.getElementById('drive-brake-btn');

  if (!container || typeof THREE === 'undefined') return;

  const CHUNK_LEN = 50;
  const ROAD_W = 14;
  const ROAD_HALF = ROAD_W / 2;
  const SPAWN_AHEAD = 4;
  const DESERT_W = 90;
  const CAR_HIT_R = 1.35;

  let state = 'ready';
  let animationId = null;
  let distance = 0;
  let bestDistance = 0;

  function loadBestDistance() {
    return Number(localStorage.getItem('flappyBiredDriveBest') || 0);
  }

  function saveBestDistance(val) {
    localStorage.setItem('flappyBiredDriveBest', String(val));
  }

  function updateScoreUI() {
    const bestText = String(bestDistance);
    if (headerBestEl) headerBestEl.textContent = bestText;
    if (overlayBestEl) overlayBestEl.textContent = bestText;
    if (popupBestEl) popupBestEl.textContent = bestText;
    if (gameOverBestEl) gameOverBestEl.textContent = bestText;
  }

  function checkAndSaveBest() {
    const meters = Math.max(0, Math.floor(distance));
    if (meters > bestDistance) {
      bestDistance = meters;
      saveBestDistance(bestDistance);
      updateScoreUI();
    }
    return meters;
  }

  function openHighScore(e) {
    e?.stopPropagation();
    e?.preventDefault();
    updateScoreUI();
    if (highScorePopup) highScorePopup.classList.remove('hidden');
  }

  function closeHighScore(e) {
    e?.stopPropagation();
    if (highScorePopup) highScorePopup.classList.add('hidden');
  }

  bestDistance = loadBestDistance();
  updateScoreUI();

  const keys = { up: false, down: false, left: false, right: false, brake: false };
  const chunks = new Map();
  const obstacles = [];
  let obstacleSideFlip = 0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8b878);
  scene.fog = new THREE.Fog(0xe8b878, 35, 160);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffe8c8, 0xb8860b, 0.75));

  const sun = new THREE.DirectionalLight(0xffdd99, 1.15);
  sun.position.set(20, 45, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 100;
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 40;
  sun.shadow.camera.bottom = -40;
  scene.add(sun);
  scene.add(sun.target);

  const mats = {
    sand: new THREE.MeshStandardMaterial({ color: 0xc9956a, roughness: 1 }),
    sandDark: new THREE.MeshStandardMaterial({ color: 0xb8845a, roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ color: 0x3d3d3d, roughness: 0.95 }),
    line: new THREE.MeshBasicMaterial({ color: 0xe8dcc8 }),
    curb: new THREE.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.9 }),
    barrier: new THREE.MeshStandardMaterial({ color: 0xff6600, roughness: 0.6 }),
    barrierWhite: new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.6 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x8b4513, metalness: 0.2, roughness: 0.85 }),
    rustDark: new THREE.MeshStandardMaterial({ color: 0x5c3317, metalness: 0.15, roughness: 0.9 }),
    cactus: new THREE.MeshStandardMaterial({ color: 0x4a7c59, roughness: 0.85 }),
    rock: new THREE.MeshStandardMaterial({ color: 0xa08060, roughness: 0.95 })
  };

  const car = buildPlayerCar();
  car.position.set(0, 0, 0);
  scene.add(car);

  const physics = {
    speed: 0,
    cruiseSpeed: 0.38,
    maxSpeed: 0.48,
    reverseMax: 0.12,
    accel: 0.022,
    brakePower: 0.035,
    friction: 0.004,
    turnSpeed: 0.048,
    heading: 0
  };

  // Spoiler sits at local (0, 1.26, -1.92) — camera hugs just behind it
  const SPOILER_Y = 1.26;
  const SPOILER_Z = -1.92;
  const camOffset = new THREE.Vector3(0, SPOILER_Y + 1.45, SPOILER_Z - 3.85);
  const camLookOffset = new THREE.Vector3(0, 0.7, 16);
  const camLook = new THREE.Vector3();
  const camPos = new THREE.Vector3();

  function buildPlayerCar() {
    const g = new THREE.Group();
    const rosso = new THREE.MeshStandardMaterial({ color: 0xcc0000, metalness: 0.6, roughness: 0.25 });
    const carbon = new THREE.MeshStandardMaterial({ color: 0x121212, metalness: 0.7, roughness: 0.3 });
    const glass = new THREE.MeshStandardMaterial({
      color: 0x0a1520, metalness: 0.95, roughness: 0.04, transparent: true, opacity: 0.72
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0d, metalness: 0.35, roughness: 0.55 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.9, roughness: 0.15 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e7, emissiveIntensity: 0.45 });

    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 4.75), rosso);
    lower.position.set(0, 0.42, 0.15);
    lower.castShadow = true;
    g.add(lower);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.3, 3.35), rosso);
    upper.position.set(0, 0.66, -0.38);
    upper.castShadow = true;
    g.add(upper);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 1.4), rosso);
    nose.position.set(0, 0.5, 2.08);
    nose.castShadow = true;
    g.add(nose);

    g.add(meshAt(new THREE.BoxGeometry(2.28, 0.06, 0.48), carbon, 0, 0.31, 2.68, true));

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 1.6), glass);
    canopy.position.set(0, 0.86, -0.18);
    g.add(canopy);

    g.add(meshAt(new THREE.BoxGeometry(0.32, 0.2, 1.05), carbon, -1.04, 0.54, 0.15, true));
    g.add(meshAt(new THREE.BoxGeometry(0.32, 0.2, 1.05), carbon, 1.04, 0.54, 0.15, true));

    g.add(meshAt(new THREE.BoxGeometry(0.1, 0.52, 0.1), carbon, -0.72, 0.98, -1.82, true));
    g.add(meshAt(new THREE.BoxGeometry(0.1, 0.52, 0.1), carbon, 0.72, 0.98, -1.82, true));
    g.add(meshAt(new THREE.BoxGeometry(2.28, 0.07, 0.5), carbon, 0, 1.26, -1.92, true));
    g.add(meshAt(new THREE.BoxGeometry(1.95, 0.1, 0.6), carbon, 0, 0.34, -2.18, true));

    g.add(meshAt(new THREE.BoxGeometry(0.32, 0.05, 0.1), headMat, -0.72, 0.56, 2.72, false));
    g.add(meshAt(new THREE.BoxGeometry(0.32, 0.05, 0.1), headMat, 0.72, 0.56, 2.72, false));

    const wheelGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.36, 16);
    const rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.37, 12);
    [[-1.1, 0.47, 1.52], [1.1, 0.47, 1.52], [-1.1, 0.47, -1.22], [1.1, 0.47, -1.22]].forEach(([x, y, z]) => {
      const tire = new THREE.Mesh(wheelGeo, wheelMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, y, z);
      tire.castShadow = true;
      g.add(tire);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(x, y, z);
      g.add(rim);
    });

    return g;
  }

  function meshAt(geo, mat, x, y, z, shadow) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (shadow) m.castShadow = true;
    return m;
  }

  function buildOldCar(x, z, rot) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 4.5), mats.rust);
    body.position.y = 0.55;
    body.castShadow = true;
    g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 2.4), mats.rustDark);
    roof.position.set(0, 1.05, -0.3);
    roof.castShadow = true;
    g.add(roof);
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    return g;
  }

  function buildRoadBarrier(x, z, alongRoad) {
    const g = new THREE.Group();
    const w = alongRoad ? 0.5 : 2.0;
    const d = alongRoad ? 2.0 : 0.5;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, d), mats.barrier);
    base.position.y = 0.42;
    base.castShadow = true;
    g.add(base);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.2, d + 0.02), mats.barrierWhite);
    stripe.position.y = 0.72;
    g.add(stripe);
    g.position.set(x, 0, z);
    return g;
  }

  function buildCone(x, z) {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.85, 8), mats.barrier);
    cone.position.y = 0.42;
    cone.castShadow = true;
    g.add(cone);
    g.position.set(x, 0, z);
    return g;
  }

  function buildCactus(x, z) {
    const g = new THREE.Group();
    const main = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.8, 8), mats.cactus);
    main.position.y = 1.4;
    main.castShadow = true;
    g.add(main);
    g.position.set(x, 0, z);
    return g;
  }

  function buildRock(x, z, scale) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(scale, 0), mats.rock);
    rock.position.set(x, scale * 0.4, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    return rock;
  }

  function addObstacle(group, mesh, x, z, radius) {
    mesh.userData.obstacle = { x, z, radius, mesh };
    group.add(mesh);
  }

  function spawnRoadObstacle(group, type, x, z, rot) {
    let mesh;
    let radius = 1.6;
    if (type === 'wreck') {
      mesh = buildOldCar(x, z, rot ?? 0);
      radius = 2.0;
    } else {
      mesh = buildCone(x, z);
      radius = 0.85;
    }
    addObstacle(group, mesh, x, z, radius);
  }

  function createChunk(chunkIndex) {
    const group = new THREE.Group();
    const baseZ = chunkIndex * CHUNK_LEN;
    const leftEdge = -ROAD_HALF + 1.1;
    const rightEdge = ROAD_HALF - 1.1;

    const sand = new THREE.Mesh(
      new THREE.PlaneGeometry(DESERT_W, CHUNK_LEN + 2),
      chunkIndex % 2 === 0 ? mats.sand : mats.sandDark
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0, baseZ + CHUNK_LEN / 2);
    sand.receiveShadow = true;
    group.add(sand);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, CHUNK_LEN + 2), mats.road);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, baseZ + CHUNK_LEN / 2);
    road.receiveShadow = true;
    group.add(road);

    for (let z = baseZ + 3; z < baseZ + CHUNK_LEN; z += 5) {
      addObstacle(group, buildRoadBarrier(leftEdge, z, true), leftEdge, z, 1.0);
      addObstacle(group, buildRoadBarrier(rightEdge, z, true), rightEdge, z, 1.0);
    }

    for (let z = baseZ + 4; z < baseZ + CHUNK_LEN; z += 7) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.2), mats.line);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(0, 0.03, z);
      group.add(stripe);
    }

    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (ROAD_HALF + 5 + Math.random() * 16);
      const z = baseZ + 5 + Math.random() * (CHUNK_LEN - 8);
      if (Math.random() < 0.5) group.add(buildCactus(x, z));
      else group.add(buildRock(x, z, 0.5 + Math.random()));
    }

    if (chunkIndex >= 1) {
      const laneX = 3.35;
      for (let z = baseZ + 10; z < baseZ + CHUNK_LEN - 8; z += 16) {
        const side = obstacleSideFlip % 2 === 0 ? -1 : 1;
        obstacleSideFlip++;
        const x = side * laneX;
        const type = obstacleSideFlip % 3 === 0 ? 'wreck' : 'cone';
        spawnRoadObstacle(group, type, x, z, 0);
      }
    }

    scene.add(group);
    chunks.set(chunkIndex, { group, index: chunkIndex });
  }

  function updateChunks() {
    const ci = Math.floor(car.position.z / CHUNK_LEN);
    for (let d = -2; d <= SPAWN_AHEAD; d++) {
      const idx = ci + d;
      if (!chunks.has(idx)) createChunk(idx);
    }
    for (const [idx, data] of chunks) {
      if (idx < ci - 3 || idx > ci + SPAWN_AHEAD + 1) {
        scene.remove(data.group);
        chunks.delete(idx);
      }
    }
    rebuildObstacleList();
  }

  function rebuildObstacleList() {
    obstacles.length = 0;
    for (const [, data] of chunks) {
      data.group.traverse(obj => {
        if (obj.userData.obstacle) obstacles.push(obj.userData.obstacle);
      });
    }
  }

  function clearWorld() {
    for (const [, data] of chunks) {
      scene.remove(data.group);
    }
    chunks.clear();
    obstacles.length = 0;
  }

  function checkCollisions() {
    const cx = car.position.x;
    const cz = car.position.z;

    if (Math.abs(cx) > ROAD_HALF - 0.9) {
      die();
      return;
    }

    for (const obs of obstacles) {
      const dx = cx - obs.x;
      const dz = cz - obs.z;
      if (Math.sqrt(dx * dx + dz * dz) < obs.radius + CAR_HIT_R) {
        die();
        return;
      }
    }
  }

  function die() {
    if (state !== 'playing') return;
    state = 'dead';
    cancelAnimationFrame(animationId);
    hud.classList.add('hidden');
    const meters = checkAndSaveBest();
    if (finalDistEl) finalDistEl.textContent = String(meters);
    if (gameOverEl) gameOverEl.classList.remove('hidden');
  }

  function resize() {
    const w = container.clientWidth;
    const h = Math.round(w * (600 / 400));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function setKey(code, pressed) {
    if (code === 'ArrowUp' || code === 'KeyW') keys.up = pressed;
    if (code === 'ArrowDown' || code === 'KeyS') keys.down = pressed;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = pressed;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = pressed;
    if (code === 'Space') keys.brake = pressed;
  }

  function bindTouchBtn(btn, key) {
    if (!btn) return;
    const on = (e) => { e.preventDefault(); keys[key] = true; };
    const off = (e) => { e.preventDefault(); keys[key] = false; };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('pointercancel', off);
  }

  function updatePhysics() {
    if (!keys.brake && !keys.down) {
      if (physics.speed < physics.cruiseSpeed) physics.speed += physics.accel;
    } else {
      physics.speed -= physics.brakePower;
    }

    if (keys.up) physics.speed += physics.accel * 0.6;

    if (!keys.brake && !keys.down && !keys.up) {
      if (physics.speed > physics.cruiseSpeed) physics.speed -= physics.friction;
    }

    physics.speed = Math.max(0, Math.min(physics.maxSpeed, physics.speed));

    if (keys.left) physics.heading += physics.turnSpeed;
    if (keys.right) physics.heading -= physics.turnSpeed;

    if (!keys.left && !keys.right) {
      physics.heading *= 0.9;
    }

    physics.heading = THREE.MathUtils.clamp(physics.heading, -0.55, 0.55);

    car.rotation.y = physics.heading;
    car.position.x += Math.sin(physics.heading) * physics.speed;
    car.position.z += Math.cos(physics.heading) * physics.speed;

    if (physics.speed > 0.001) distance += physics.speed;

    checkAndSaveBest();

    sun.position.set(car.position.x + 20, 45, car.position.z + 15);
    sun.target.position.copy(car.position);

    updateChunks();
    checkCollisions();

    speedEl.textContent = String(Math.round(physics.speed * 180));
    if (distEl) distEl.textContent = String(Math.max(0, Math.floor(distance)));
  }

  function updateCamera() {
    car.visible = true;

    const back = camOffset.clone();
    back.applyAxisAngle(new THREE.Vector3(0, 1, 0), physics.heading);
    camPos.copy(car.position).add(back);
    camera.position.lerp(camPos, 0.2);

    const look = camLookOffset.clone();
    look.applyAxisAngle(new THREE.Vector3(0, 1, 0), physics.heading);
    camLook.copy(car.position).add(look);
    camera.lookAt(camLook);
  }

  function renderFrame() {
    resize();
    if (state === 'playing') updatePhysics();
    updateCamera();
    renderer.render(scene, camera);
  }

  function loop() {
    if (state !== 'playing') return;
    renderFrame();
    animationId = requestAnimationFrame(loop);
  }

  function startDrive() {
    clearWorld();
    state = 'playing';
    overlay.classList.add('hidden');
    if (gameOverEl) gameOverEl.classList.add('hidden');
    if (highScorePopup) highScorePopup.classList.add('hidden');
    hud.classList.remove('hidden');
    physics.speed = 0;
    physics.heading = 0;
    distance = 0;
    obstacleSideFlip = 0;
    car.position.set(0, 0, 0);
    car.rotation.set(0, 0, 0);
    camPos.copy(camOffset);
    camera.position.copy(camPos);
    createChunk(-1);
    createChunk(0);
    createChunk(1);
    rebuildObstacleList();
    loop();
  }

  startBtn.addEventListener('click', startDrive);
  if (retryBtn) retryBtn.addEventListener('click', startDrive);
  if (highScoreBtn) highScoreBtn.addEventListener('click', openHighScore);
  if (highScoreClose) highScoreClose.addEventListener('click', closeHighScore);

  bindTouchBtn(leftBtn, 'left');
  bindTouchBtn(rightBtn, 'right');
  bindTouchBtn(brakeBtn, 'brake');

  document.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    setKey(e.code, true);
  });

  document.addEventListener('keyup', (e) => setKey(e.code, false));

  window.addEventListener('resize', () => {
    if (state !== 'playing') renderFrame();
  });

  createChunk(-1);
  createChunk(0);
  createChunk(1);
  renderFrame();
  idleSpin();

  function idleSpin() {
    if (state !== 'ready') return;
    physics.heading += 0.004;
    car.rotation.y = physics.heading;
    updateCamera();
    renderer.render(scene, camera);
    requestAnimationFrame(idleSpin);
  }
})();
