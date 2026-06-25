(() => {
  'use strict';

  const container = document.getElementById('cs-view');
  const overlay = document.getElementById('cs-overlay');
  const winOverlay = document.getElementById('cs-win');
  const startBtn = document.getElementById('cs-start-btn');
  const restartBtn = document.getElementById('cs-restart-btn');
  const pickBoy = document.getElementById('cs-pick-boy');
  const pickGirl = document.getElementById('cs-pick-girl');
  const hud = document.getElementById('cs-hud');
  const tanglePctEl = document.getElementById('cs-tangle-pct');
  const promptEl = document.getElementById('cs-prompt');
  const touchEl = document.getElementById('cs-touch');

  if (!container || typeof THREE === 'undefined') return;

  const ROOM_W = 14;
  const ROOM_D = 12;
  const ROOM_H = 3.2;
  const PRINT_ROOM_D = 10;
  const ARCH_W = 3;
  const ARCH_X = 0;
  const FRONT_Z = ROOM_D / 2;
  const DIVIDER_Z = -ROOM_D / 2;
  const BACK_Z = DIVIDER_Z - PRINT_ROOM_D;
  const PLAYER_R = 0.35;
  const FIX_RANGE = 2.6;

  let state = 'menu';
  let clock = new THREE.Clock();
  const keys = { up: false, down: false, left: false, right: false };
  const player = { x: 0, z: 3.5, yaw: Math.PI, speed: 4.2, turnSpeed: 2.4 };

  let printerRoomGroup = null;
  let printers = [];

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f5f5);
  scene.fog = new THREE.Fog(0xf5f5f5, 28, 65);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 80);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf5f5f5, 1);
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd4c4a8, 0.45));

  const sun = new THREE.DirectionalLight(0xfff5e6, 0.85);
  sun.position.set(4, 14, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 55;
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const mats = {
    floorClass: new THREE.MeshStandardMaterial({ color: 0xc9b896, roughness: 0.85 }),
    floorClassAlt: new THREE.MeshStandardMaterial({ color: 0xbea882, roughness: 0.85 }),
    floorPrint: new THREE.MeshStandardMaterial({ color: 0xb0b0b0, roughness: 0.7 }),
    floorPrintAlt: new THREE.MeshStandardMaterial({ color: 0x9e9e9e, roughness: 0.7 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }),
    wallTrim: new THREE.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.8 }),
    arch: new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.6 }),
    desk: new THREE.MeshStandardMaterial({ color: 0xb8956a, roughness: 0.75 }),
    deskTop: new THREE.MeshStandardMaterial({ color: 0xd4b896, roughness: 0.65 }),
    chair: new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.8 }),
    whiteboard: new THREE.MeshStandardMaterial({ color: 0xf8faf8, roughness: 0.4 }),
    boardFrame: new THREE.MeshStandardMaterial({ color: 0x2d5016, roughness: 0.7 }),
    cork: new THREE.MeshStandardMaterial({ color: 0xc49a6c, roughness: 1 }),
    window: new THREE.MeshStandardMaterial({ color: 0x9fd3ff, roughness: 0.2, transparent: true, opacity: 0.75 }),
    windowFrame: new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.6 }),
    table: new THREE.MeshStandardMaterial({ color: 0x7a6a55, roughness: 0.75 }),
    printerBody: new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.45 }),
    printerDoor: new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.35 }),
    printerAccent: new THREE.MeshStandardMaterial({ color: 0xff6a00, roughness: 0.5 }),
    printerOff: new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.5 }),
    screenOn: new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x22aa44, emissiveIntensity: 0.9 }),
    screenOff: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 0 }),
    spoolHub: new THREE.MeshStandardMaterial({ color: 0x2c2c2c, roughness: 0.6 }),
    filament: new THREE.MeshStandardMaterial({ color: 0xff5722, roughness: 0.55 }),
    filamentLoose: new THREE.MeshStandardMaterial({ color: 0xff8a65, roughness: 0.55 }),
    clog: new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 }),
    cord: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 }),
    outlet: new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.5 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.85 }),
    shirtBlue: new THREE.MeshStandardMaterial({ color: 0x3498db, roughness: 0.85 }),
    shirtPink: new THREE.MeshStandardMaterial({ color: 0xe91e63, roughness: 0.85 }),
    shirtGreen: new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.85 }),
    shirtPurple: new THREE.MeshStandardMaterial({ color: 0x9b59b6, roughness: 0.85 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.9 }),
    sign: new THREE.MeshStandardMaterial({ color: 0x2d5016, roughness: 0.8 })
  };

  function box(w, h, d, mat, x, y, z, parent, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    (parent || scene).add(m);
    return m;
  }

  function buildUnifiedFloor() {
    const floorGroup = new THREE.Group();
    scene.add(floorGroup);
    const tile = 2;
    const minX = -6;
    const maxX = 6;
    const minZ = BACK_Z + 0.5;
    const maxZ = FRONT_Z - 0.5;

    for (let x = minX; x <= maxX; x += tile) {
      for (let z = minZ; z <= maxZ; z += tile) {
        const inClass = z > DIVIDER_Z + 0.5;
        const matA = inClass ? mats.floorClass : mats.floorPrint;
        const matB = inClass ? mats.floorClassAlt : mats.floorPrintAlt;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(tile - 0.05, 0.06, tile - 0.05),
          ((x + z) / tile | 0) % 2 === 0 ? matA : matB
        );
        mesh.position.set(x, 0.03, z);
        mesh.receiveShadow = true;
        floorGroup.add(mesh);
      }
    }
  }

  function buildWalls() {
    const midZ = (FRONT_Z + BACK_Z) / 2;
    const totalDepth = FRONT_Z - BACK_Z;

    box(0.2, ROOM_H, totalDepth, mats.wall, -ROOM_W / 2, ROOM_H / 2, midZ);
    box(0.2, ROOM_H, totalDepth, mats.wall, ROOM_W / 2, ROOM_H / 2, midZ);
    box(ROOM_W, ROOM_H, 0.2, mats.wall, 0, ROOM_H / 2, FRONT_Z);
    box(ROOM_W, ROOM_H, 0.2, mats.wall, 0, ROOM_H / 2, BACK_Z);
    box(ROOM_W, 0.15, totalDepth, mats.wallTrim, 0, ROOM_H, midZ);

    const gapL = ARCH_X - ARCH_W / 2;
    const gapR = ARCH_X + ARCH_W / 2;
    const leftW = gapL - (-ROOM_W / 2);
    const rightW = ROOM_W / 2 - gapR;
    box(leftW, ROOM_H, 0.12, mats.wall, -ROOM_W / 2 + leftW / 2, ROOM_H / 2, DIVIDER_Z);
    box(rightW, ROOM_H, 0.12, mats.wall, ROOM_W / 2 - rightW / 2, ROOM_H / 2, DIVIDER_Z);
    box(ARCH_W, ROOM_H - 2.2, 0.12, mats.wall, ARCH_X, ROOM_H - (ROOM_H - 2.2) / 2, DIVIDER_Z);

    box(0.1, 2.2, 0.08, mats.arch, gapL, 1.1, DIVIDER_Z + 0.04);
    box(0.1, 2.2, 0.08, mats.arch, gapR, 1.1, DIVIDER_Z + 0.04);
    box(ARCH_W + 0.2, 0.1, 0.08, mats.arch, ARCH_X, 2.2, DIVIDER_Z + 0.04);
    box(1.6, 0.35, 0.02, mats.sign, ARCH_X, 2.45, DIVIDER_Z + 0.08, null, false);
  }

  function buildClassroom() {
    buildUnifiedFloor();
    buildWalls();
    buildWindows();
    buildWhiteboard();
    buildBulletinBoard();
    buildTeacherDesk();
    buildStudentDesks();
    buildPosters();
    buildClock();
    buildPrinterRoom();
  }

  function buildWindows() {
    box(0.12, 2.2, 4.5, mats.windowFrame, -ROOM_W / 2 + 0.12, 1.5, 1);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2, 4.2), mats.window);
    glass.position.set(-ROOM_W / 2 + 0.18, 1.5, 1);
    scene.add(glass);
  }

  function buildWhiteboard() {
    const g = new THREE.Group();
    g.position.set(0, 0, FRONT_Z - 0.25);
    box(5.5, 0.12, 3.2, mats.boardFrame, 0, 1.65, 0, g);
    box(5.2, 0.06, 2.9, mats.whiteboard, 0, 1.72, 0, g);
    scene.add(g);
  }

  function buildBulletinBoard() {
    box(2.8, 0.08, 2, mats.boardFrame, ROOM_W / 2 - 0.3, 1.8, -1);
    box(2.5, 0.04, 1.7, mats.cork, ROOM_W / 2 - 0.28, 1.82, -1);
  }

  function buildTeacherDesk() {
    box(2.2, 0.75, 1, mats.desk, 0, 0.375, 4);
    box(2.3, 0.06, 1.1, mats.deskTop, 0, 0.78, 4);
  }

  function buildStudentDesks() {
    const rows = [{ z: 2 }, { z: 0 }, { z: -2 }];
    const xs = [-4.5, -1.5, 1.5, 4.5];
    const shirts = [mats.shirtBlue, mats.shirtPurple, mats.shirtGreen, mats.shirtPink];
    rows.forEach((row, ri) => {
      xs.forEach((x, ci) => {
        box(1.1, 0.65, 0.7, mats.desk, x, 0.325, row.z);
        box(1.15, 0.05, 0.75, mats.deskTop, x, 0.68, row.z);
        box(0.45, 0.42, 0.45, mats.chair, x, 0.21, row.z - 0.55);
        buildSeatedStudent(x, row.z, shirts[(ri + ci) % shirts.length]);
      });
    });
  }

  function buildSeatedStudent(x, z, shirtMat) {
    const g = new THREE.Group();
    g.position.set(x, 0.72, z - 0.15);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.28), shirtMat);
    body.position.y = 0.21;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), mats.skin);
    head.position.y = 0.52;
    g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.hair);
    hair.position.y = 0.56;
    g.add(hair);
    scene.add(g);
  }

  function buildPosters() {
    box(1.2, 0.8, 0.02, new THREE.MeshStandardMaterial({ color: 0x6c5ce7 }), -ROOM_W / 2 + 0.22, 2, 2.5);
    box(1, 0.6, 0.02, new THREE.MeshStandardMaterial({ color: 0x00b894 }), ROOM_W / 2 - 0.22, 2, -3);
  }

  function buildClock() {
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    clock.rotation.x = Math.PI / 2;
    clock.position.set(-ROOM_W / 2 + 0.25, 2.5, 2.5);
    scene.add(clock);
  }

  function buildPrinterRoom() {
    printerRoomGroup = new THREE.Group();
    scene.add(printerRoomGroup);

    const roomMidZ = (DIVIDER_Z + BACK_Z) / 2;
    [[-3.5, ROOM_H - 0.08, roomMidZ - 2], [3.5, ROOM_H - 0.08, roomMidZ - 2], [0, ROOM_H - 0.08, roomMidZ + 2]].forEach(pos => {
      const bulb = new THREE.PointLight(0xfff8e8, 0.5, 14);
      bulb.position.set(...pos);
      printerRoomGroup.add(bulb);
    });

    box(2.8, 0.45, 0.04, mats.sign, 0, 2.35, DIVIDER_Z - 2.5, printerRoomGroup, false);

    const printerDefs = [
      { x: -4, z: DIVIDER_Z - 3, issue: 'clog', label: 'A1 #1' },
      { x: 0, z: DIVIDER_Z - 3, issue: 'unplugged', label: 'A1 #2' },
      { x: 4, z: DIVIDER_Z - 3, issue: 'tangle', label: 'A1 #3' },
      { x: -4, z: DIVIDER_Z - 6.5, issue: 'tangle', label: 'A1 #4' },
      { x: 0, z: DIVIDER_Z - 6.5, issue: 'clog', label: 'A1 #5' },
      { x: 4, z: DIVIDER_Z - 6.5, issue: 'unplugged', label: 'A1 #6' }
    ];

    printers = printerDefs.map((def, i) => createPrinterStation(def, i));
  }

  function createPrinterStation(def, id) {
    const station = new THREE.Group();
    station.position.set(def.x, 0, def.z);
    printerRoomGroup.add(station);

    box(1.4, 0.75, 0.85, mats.table, 0, 0.375, 0, station);
    box(1.45, 0.05, 0.9, mats.deskTop, 0, 0.78, 0, station);

    const printer = new THREE.Group();
    printer.position.set(0, 0.82, 0);
    station.add(printer);

    const data = {
      id,
      issue: def.issue,
      label: def.label,
      x: def.x,
      z: def.z,
      fixed: false,
      fixStep: 0,
      fixNeeded: def.issue === 'clog' ? 4 : def.issue === 'tangle' ? 8 : 1,
      group: station,
      issueMeshes: [],
      screen: null,
      cord: null
    };

    box(0.5, 0.4, 0.46, def.issue === 'unplugged' ? mats.printerOff : mats.printerBody, 0, 0.2, 0, printer);
    box(0.36, 0.3, 0.04, mats.printerDoor, -0.04, 0.21, 0.24, printer);
    box(0.26, 0.26, 0.04, mats.printerAccent, 0.17, 0.27, 0.23, printer);
    data.screen = box(0.11, 0.07, 0.02, def.issue === 'unplugged' ? mats.screenOff : mats.screenOn, 0.19, 0.36, 0.25, printer, false);

    if (def.issue === 'clog') {
      for (let c = 0; c < 4; c++) {
        const blob = new THREE.Mesh(new THREE.SphereGeometry(0.025 + c * 0.008, 8, 8), mats.clog);
        blob.position.set(-0.08 + c * 0.02, 0.04 - c * 0.01, 0.28);
        printer.add(blob);
        data.issueMeshes.push(blob);
      }
    }

    if (def.issue === 'unplugged') {
      box(0.12, 0.18, 0.04, mats.outlet, 0.55, 0.5, 0.35, station);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), mats.cord);
      cord.rotation.x = Math.PI / 2.5;
      cord.position.set(0.2, 0.35, 0.35);
      station.add(cord);
      data.cord = cord;
    }

    if (def.issue === 'tangle') {
      const spool = new THREE.Group();
      spool.position.set(-0.04, 0.48, -0.06);
      printer.add(spool);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16), mats.spoolHub);
      hub.rotation.x = Math.PI / 2;
      spool.add(hub);
      for (let t = 0; t < 8; t++) {
        const pts = [];
        const ph = t * 1.4;
        for (let u = 0; u <= 1; u += 0.15) {
          const ang = u * Math.PI * 3 + ph;
          pts.push(new THREE.Vector3(Math.cos(ang) * 0.1, Math.sin(u * Math.PI) * 0.08, Math.sin(ang) * 0.1));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.007, 5, false), t % 2 ? mats.filamentLoose : mats.filament);
        spool.add(tube);
        data.issueMeshes.push(tube);
      }
    }

    return data;
  }

  function pickCharacter(gender) {
    pickBoy.classList.toggle('cs-char-btn--active', gender === 'boy');
    pickGirl.classList.toggle('cs-char-btn--active', gender === 'girl');
    pickBoy.setAttribute('aria-pressed', gender === 'boy');
    pickGirl.setAttribute('aria-pressed', gender === 'girl');
  }

  function setPrompt(text) {
    if (!text) {
      promptEl.classList.add('hidden');
      promptEl.textContent = '';
      return;
    }
    promptEl.textContent = text;
    promptEl.classList.remove('hidden');
  }

  function fixedCount() {
    return printers.filter(p => p.fixed).length;
  }

  function updateHud() {
    tanglePctEl.textContent = `${fixedCount()}/${printers.length}`;
  }

  function resetGame() {
    if (printerRoomGroup) {
      printerRoomGroup.traverse(c => { if (c.geometry) c.geometry.dispose(); });
      scene.remove(printerRoomGroup);
    }
    printers = [];
    buildPrinterRoom();
    resetPlayer();
    updateHud();
  }

  function resetPlayer() {
    player.x = 0;
    player.z = 3.5;
    player.yaw = Math.PI;
  }

  function startGame() {
    overlay.classList.add('hidden');
    winOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    touchEl.classList.remove('hidden');
    state = 'playing';
    resetGame();
    container.focus();
    setPrompt('Walk straight back through the open doorway to the printer room');
    clock.start();
  }

  function getNearestPrinter() {
    let best = null;
    let bestDist = FIX_RANGE;
    printers.forEach(p => {
      if (p.fixed) return;
      const d = Math.hypot(p.x - player.x, p.z - player.z);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    });
    return best;
  }

  function markPrinterFixed(p) {
    p.fixed = true;
    if (p.screen) p.screen.material = mats.screenOn;
    p.issueMeshes.forEach(m => {
      if (m.parent) m.parent.remove(m);
      m.geometry?.dispose();
    });
    p.issueMeshes = [];
    if (p.cord) {
      p.cord.rotation.x = Math.PI / 2;
      p.cord.position.set(0.48, 0.48, 0.36);
    }
    updateHud();
    if (fixedCount() >= printers.length) {
      state = 'win';
      winOverlay.classList.remove('hidden');
      hud.classList.add('hidden');
      setPrompt('');
    }
  }

  function fixPrinter(p) {
    if (!p || p.fixed) return;

    if (p.issue === 'clog') {
      const blob = p.issueMeshes[p.fixStep];
      if (blob?.parent) blob.parent.remove(blob);
      p.fixStep++;
      setPrompt(`Unclogging ${p.label}… ${p.fixStep}/${p.fixNeeded}`);
      if (p.fixStep >= p.fixNeeded) markPrinterFixed(p);
      return;
    }

    if (p.issue === 'unplugged') {
      if (p.cord) {
        p.cord.rotation.x = Math.PI / 2;
        p.cord.position.set(0.48, 0.48, 0.36);
      }
      if (p.screen) p.screen.material = mats.screenOn;
      markPrinterFixed(p);
      setPrompt(`Plugged in ${p.label}!`);
      return;
    }

    if (p.issue === 'tangle') {
      const mesh = p.issueMeshes[p.fixStep];
      if (mesh?.parent) mesh.parent.remove(mesh);
      p.fixStep++;
      setPrompt(`Untangling ${p.label}… ${p.fixStep}/${p.fixNeeded}`);
      if (p.fixStep >= p.fixNeeded) markPrinterFixed(p);
    }
  }

  function tryInteract() {
    if (state !== 'playing') return;
    const target = getNearestPrinter();
    if (target) fixPrinter(target);
  }

  function clampPlayer(nx, nz) {
    const hw = ROOM_W / 2 - PLAYER_R;
    const minZ = BACK_Z + PLAYER_R;
    const maxZ = FRONT_Z - PLAYER_R;
    return {
      x: THREE.MathUtils.clamp(nx, -hw, hw),
      z: THREE.MathUtils.clamp(nz, minZ, maxZ)
    };
  }

  function updatePlayer(dt) {
    if (state !== 'playing') return;

    if (keys.left) player.yaw += player.turnSpeed * dt;
    if (keys.right) player.yaw -= player.turnSpeed * dt;

    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    let nx = player.x;
    let nz = player.z;

    if (keys.up) { nx += fx * player.speed * dt; nz += fz * player.speed * dt; }
    if (keys.down) { nx -= fx * player.speed * dt; nz -= fz * player.speed * dt; }

    const clamped = clampPlayer(nx, nz);
    player.x = clamped.x;
    player.z = clamped.z;

    const target = getNearestPrinter();
    if (target) {
      const issueText = target.issue === 'clog' ? 'unclog nozzle'
        : target.issue === 'unplugged' ? 'plug it in'
          : 'untangle filament';
      setPrompt(`Space: ${issueText} · ${target.label}`);
    } else if (player.z < DIVIDER_Z - 0.5) {
      setPrompt(`Printer room · walk up to a printer and press Space · ${fixedCount()}/${printers.length} fixed`);
    } else {
      setPrompt('Walk through the open doorway straight ahead to the printer room');
    }
  }

  function updateCamera() {
    camera.position.set(player.x, 1.62, player.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = -0.04;
  }

  function resize() {
    const w = container.clientWidth || 400;
    const h = Math.max(240, Math.round(w * (480 / 400)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    updatePlayer(dt);
    updateCamera();
    renderer.render(scene, camera);
  }

  function setKey(code, down) {
    if (code === 'ArrowUp' || code === 'KeyW') keys.up = down;
    if (code === 'ArrowDown' || code === 'KeyS') keys.down = down;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = down;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = down;
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    setKey(e.code, true);
    if (e.code === 'Space' && state === 'playing') tryInteract();
  }

  function onKeyUp(e) {
    setKey(e.code, false);
  }

  pickBoy.addEventListener('click', () => pickCharacter('boy'));
  pickGirl.addEventListener('click', () => pickCharacter('girl'));
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  container.addEventListener('click', () => container.focus());

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);

  document.querySelectorAll('.cs-touch-btn').forEach(btn => {
    const map = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', space: 'Space' };
    const code = map[btn.dataset.key];
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      setKey(code, true);
      if (code === 'Space' && state === 'playing') tryInteract();
    });
    btn.addEventListener('pointerup', () => setKey(code, false));
    btn.addEventListener('pointerleave', () => setKey(code, false));
  });

  buildClassroom();
  resize();
  animate();
})();
