window.CarStage = (function () {
  let containerEl = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let rafId = null;
  let isRenderPaused = false;
  let visibilityBound = false;

  let onSelectCb = null;
  let onHoverCb = null;
  let onProjectCb = null;
  let onSelectWireCb = null;
  let onHoverWireCb = null;
  let onProjectWireCb = null;
  let onClearCb = null;
  let onSimTelemetryCb = null;

  // State
  let activeModuleId = "arduino";
  let focusedModuleId = null; // null = full car visible; non-null = isolate focused module & fade others
  let focusedSubpartId = null;
  let hoveredModuleId = null;
  let hoveredPartObj = null;
  let hoveredWireId = null;
  let externalHoveredWireId = null;
  let selectedWireId = null;
  let layerMode = "assembly"; // assembly | xray | exploded
  let explodeBlend = 0;
  let autoRotate = false;
  let speedL = 0;
  let speedR = 0;
  let showObstacleWall = false;
  let powerState = { batteryOn: true, jumper5V: true, commonGnd: true };

  // Camera spherical orbit state
  const camState = {
    theta: -2.28,
    phi: 0.94,
    radius: 9.2,
    target: new THREE.Vector3(-0.15, 0.95, 0.0),
    goalTheta: -2.28,
    goalPhi: 0.94,
    goalRadius: 9.2,
    goalTarget: new THREE.Vector3(-0.15, 0.95, 0.0),
    flying: false
  };

  let isDragging = false;
  let dragMode = null; // "rotate" | "pan" | null
  let dragMoved = false;
  let prevPtr = { x: 0, y: 0 };
  const panRightVec = new THREE.Vector3();
  const panUpVec = new THREE.Vector3();
  const pointerNdc = new THREE.Vector2(-99, -99);
  const raycaster = new THREE.Raycaster();

  // Module & Sub-part groups
  const moduleGroups = {};
  const moduleBasePos = {};
  const moduleExplodeOffset = {
    mechanics: new THREE.Vector3(0, 0, 0),
    ultrasonic: new THREE.Vector3(-0.85, 0.25, 0),
    l298n: new THREE.Vector3(0.42, 0.62, 0),
    power: new THREE.Vector3(0, 0, 0),
    arduino: new THREE.Vector3(0, 1.35, 0),
    maze: new THREE.Vector3(0, 0, 0)
  };

  const anchorGroups = {};
  const solidPickMeshes = [];
  const deckMeshes = [];
  const wireHitMeshes = [];
  const focusRecords = []; // { obj, moduleId, subTag, isDeck1, isDeck2, mats: [{mat, baseOpacity}], edges: [{mat, baseOpacity}] }
  const auditBoxes = {};

  let deck1AcrylicMesh = null;
  let deck2AcrylicMesh = null;
  let breadboardSubGroup = null;
  let batterySubGroup = null;
  let wheelLeftGroup = null;
  let wheelRightGroup = null;
  let encoderLeftMesh = null;
  let encoderRightMesh = null;
  let unoLedOnMesh = null;
  let l298PwrLedMesh = null;
  let ledPin11Mesh = null;
  let ledPin11Halo = null;
  let jumper5VMesh = null;
  let rockerSwitchMesh = null;
  let obstacleWallGroup = null;
  let mazePropsGroup = null;
  let floorGridHelper = null;
  let explodeGuidesGroup = null;
  let hoverBoxHelper = null;
  let robotRoot = null;
  let liveArenaGroup = null;
  const liveArenaWalls = [];
  const liveSensorRays = [];
  let liveSimMode = "off"; // "off" | "auto" | "manual"
  let liveMazeRule = "left"; // "left" | "right" | "straight" | "optimal"
  let sensorTurnCfg = {
    left: 3.2,
    front: 4.6,
    right: 3.2,
    openFront: 7.5,
    openSide: 6.2,
    stuckDelay: 1.0,
    revDur: 1.2,
    timeoutMs: 24,
    maxRange: 18.0
  };
  let antiStuckEnabled = false;
  let stuckTimer = 0;
  let stuckCheckPos = { x: 11.5, z: 8.0 };
  let recoverTimer = 0;
  let recoverTurnDir = 1;
  let frontierMap = null;
  let exploredTrailPts = [];
  let optimalPathLine = null;
  let manualInput = { forward: 0, turn: 0 };
  let liveTelemetry = { leftCm: 99, frontCm: 99, rightCm: 99, action: "Sẵn sàng", goalReached: false };
  let lastTelemetryEmit = 0;
  let prevAnimTime = performance.now() * 0.001;
  const tempBox3 = new THREE.Box3();

  const pulseItems = [];
  const wireEntries = [];
  let ultraWaveRig = null;
  const moduleHighlightMats = {};
  const subpartsDataByModule = {};

  // --- HIGH-RES PROCEDURAL CANVAS TEXTURES ---
  function makeUnoTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 768;
    const ctx = c.getContext("2d");

    // Map local 3D PCB coordinates (W = 2.05, D = 1.52) to 1024x768 canvas pixels
    const tx = (lx) => ((lx / 2.05) + 0.5) * 1024;
    const ty = (lz) => ((lz / 1.52) + 0.5) * 768;

    // Official Arduino Teal PCB base
    ctx.fillStyle = "#08667a";
    ctx.fillRect(0, 0, 1024, 768);

    // Subtle copper trace network under solder mask
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(tx(-0.78 + i * 0.095), ty(-0.62));
      ctx.lineTo(tx(-0.65 + i * 0.075), ty(-0.34));
      ctx.lineTo(tx(-0.34), ty(0.18 + (i % 4) * 0.03));
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(tx(-0.62 + i * 0.095), ty(0.62));
      ctx.lineTo(tx(-0.54 + i * 0.082), ty(0.42));
      ctx.lineTo(tx(-0.34), ty(0.28));
      ctx.stroke();
    }

    // Crisp white silkscreen border
    ctx.strokeStyle = "rgba(255,255,255,0.78)";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 992, 736);

    // 4 plated mounting holes matching standoff nuts
    [[-0.90, -0.64], [0.74, -0.50], [-0.90, 0.64], [0.60, 0.64]].forEach(([mx, mz]) => {
      const px = tx(mx);
      const py = ty(mz);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(px, py, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#08667a";
      ctx.beginPath();
      ctx.arc(px, py, 8.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // ATmega328P DIP-28 silkscreen outline with pin-1 half-moon notch on -X edge
    const dipX = tx(-0.34);
    const dipY = ty(0.24);
    const dipW = (0.98 / 2.05) * 1024;
    const dipH = (0.30 / 1.52) * 768;
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 3;
    ctx.strokeRect(dipX - dipW / 2, dipY - dipH / 2, dipW, dipH);
    ctx.beginPath();
    ctx.arc(dipX - dipW / 2, dipY, 13, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Unobstructed Center Branding in open teal plaza (lx in [-0.66..-0.06], lz in [-0.30..-0.06])
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4.5;
    const logoCx = tx(-0.54);
    const logoCy = ty(-0.18);
    ctx.beginPath();
    ctx.arc(logoCx - 16, logoCy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(logoCx + 16, logoCy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("-", logoCx - 16, logoCy + 1);
    ctx.fillText("+", logoCx + 16, logoCy + 1);

    ctx.font = "bold 34px sans-serif";
    ctx.fillText("ARDUINO", tx(-0.27), ty(-0.21));

    const boxX = tx(-0.27);
    const boxY = ty(-0.105);
    ctx.fillStyle = "#ffffff";
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(boxX - 56, boxY - 17, 112, 34, 6);
      ctx.fill();
    } else {
      ctx.fillRect(boxX - 56, boxY - 17, 112, 34);
    }
    ctx.fillStyle = "#08667a";
    ctx.font = "bold 22px monospace";
    ctx.fillText("UNO R3", boxX, boxY + 1);

    // Digital (-Z) Pin Silkscreen Labels inward of headers (lz = -0.575 inward)
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px monospace";
    const topLeftPins = ["SCL", "SDA", "AREF", "GND", "13", "12", "~11", "~10", "~9", "8"];
    topLeftPins.forEach((lbl, i) => {
      const lx = 0.672 - i * 0.076;
      ctx.save();
      ctx.translate(tx(lx), ty(-0.575));
      ctx.rotate(Math.PI / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });

    const topRightPins = ["7", "~6", "~5", "4", "~3", "2", "TX>1", "RX<0"];
    topRightPins.forEach((lbl, i) => {
      const lx = -0.180 - i * 0.076;
      ctx.save();
      ctx.translate(tx(lx), ty(-0.575));
      ctx.rotate(Math.PI / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DIGITAL (PWM ~)", tx(-0.36), ty(-0.41));

    // Power & Analog (+Z) Pin Silkscreen Labels inward of headers (lz = +0.575 inward)
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px monospace";
    const botPowerPins = ["", "IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"];
    botPowerPins.forEach((lbl, i) => {
      if (!lbl) return;
      const lx = 0.452 - i * 0.076;
      ctx.save();
      ctx.translate(tx(lx), ty(0.575));
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });

    const botAnalogPins = ["A0", "A1", "A2", "A3", "A4", "A5"];
    botAnalogPins.forEach((lbl, i) => {
      const lx = -0.260 - i * 0.076;
      ctx.save();
      ctx.translate(tx(lx), ty(0.575));
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("POWER", tx(0.15), ty(0.435));
    ctx.fillText("ANALOG IN", tx(-0.45), ty(0.435));

    // Component labels placed beside actual 3D parts
    ctx.font = "bold 14px monospace";
    ctx.fillStyle = "#e0f2fe";
    ctx.textAlign = "center";
    ctx.fillText("RESET", tx(0.88), ty(-0.48));
    ctx.fillText("ICSP", tx(0.58), ty(-0.36));
    ctx.fillText("ICSP", tx(-0.88), ty(0.13));
    ctx.fillText("ON", tx(-0.74), ty(-0.23));
    ctx.textAlign = "right";
    ctx.fillText("L", tx(0.115), ty(-0.43));
    ctx.fillText("TX", tx(0.115), ty(-0.31));
    ctx.fillText("RX", tx(0.115), ty(-0.21));

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBreadboardTexture() {
    // High-res 1024x512 mapped strictly to bbProper (Box 1.72 x 0.16 x 0.84 rotated Y=+90deg)
    // After rotateY(+Math.PI/2): local +X maps to world -Z, local +Z maps to world +X.
    // On Three.js BoxGeometry +Y face: u goes left->right along local +X (= -lz), v goes top->bottom along local +Z (= +lx).
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");

    const pxFromLz = (lz) => ((-lz / 1.72) + 0.5) * 1024;
    const pyFromLx = (lx) => ((lx / 0.84) + 0.5) * 512;

    // Warm matte white ABS body
    ctx.fillStyle = "#fbf7f2";
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle outer border bevel line
    ctx.strokeStyle = "#dfd6cc";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 1016, 504);

    // Power rail stripes (strictly separated: Red + outer at ±0.382, Blue - inner at ±0.246)
    const drawRailStripe = (lx, color) => {
      const y = pyFromLx(lx);
      ctx.fillStyle = color;
      ctx.fillRect(pxFromLz(0.76), y - 3.5, pxFromLz(-0.76) - pxFromLz(0.76), 7);
    };
    drawRailStripe(-0.382, "#dc2626"); // Front +5V (Red)
    drawRailStripe(-0.246, "#2563eb"); // Front GND (Blue)
    drawRailStripe(0.246, "#2563eb");  // Rear GND (Blue)
    drawRailStripe(0.382, "#dc2626");  // Rear +5V (Red)

    // + / - polarity symbols at both ends of each rail
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    [-0.79, 0.79].forEach((lzSign) => {
      const sx = pxFromLz(lzSign);
      ctx.fillStyle = "#dc2626";
      ctx.fillText("+", sx, pyFromLx(-0.344));
      ctx.fillText("+", sx, pyFromLx(0.344));
      ctx.fillStyle = "#2563eb";
      ctx.fillText("−", sx, pyFromLx(-0.284));
      ctx.fillText("−", sx, pyFromLx(0.284));
    });

    // Center DIP isolation trench (lx in [-0.014, +0.014])
    const tyTop = pyFromLx(-0.016);
    const tyBot = pyFromLx(0.016);
    ctx.fillStyle = "#e3d9cf";
    ctx.fillRect(pxFromLz(0.84), tyTop, pxFromLz(-0.84) - pxFromLz(0.84), tyBot - tyTop);

    // Subtle divider groove separating power rails from main tie-point grid
    ctx.fillStyle = "#ece4dc";
    [-0.222, 0.214].forEach((lxG) => {
      ctx.fillRect(pxFromLz(0.80), pyFromLx(lxG), pxFromLz(-0.80) - pxFromLz(0.80), 4);
    });

    // Draw 30-column grid strictly matching lz(col) = -0.725 + (col - 1) * 0.050
    const hole = (x, y, sz = 10) => {
      ctx.fillStyle = "#57534e";
      ctx.fillRect(x - sz * 0.5 - 1, y - sz * 0.5 - 1, sz + 2, sz + 2);
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(x - sz * 0.5 + 0.5, y - sz * 0.5 + 0.5, sz - 1, sz - 1);
    };

    const frontRows = [-0.184, -0.146, -0.108, -0.070, -0.032]; // e..a
    const rearRows = [0.032, 0.070, 0.108, 0.146, 0.184];       // f..j
    const railPosY = [pyFromLx(-0.344), pyFromLx(0.344)];
    const railGndY = [pyFromLx(-0.284), pyFromLx(0.284)];

    for (let col = 1; col <= 30; col++) {
      const lz = -0.725 + (col - 1) * 0.050;
      const hx = pxFromLz(lz);

      // Power rail holes grouped in blocks of 5 (skip col % 6 === 0)
      if (col % 6 !== 0) {
        railPosY.forEach((ry) => hole(hx, ry, 10));
        railGndY.forEach((ry) => hole(hx, ry, 10));
      }

      // Main 5-hole vertical strips
      frontRows.forEach((lx) => hole(hx, pyFromLx(lx), 9));
      rearRows.forEach((lx) => hole(hx, pyFromLx(lx), 9));

      // Column markings (1, 5, 10, 15, 20, 25, 30)
      if (col === 1 || col % 5 === 0) {
        ctx.fillStyle = "#78716c";
        ctx.font = "bold 12px monospace";
        ctx.fillText(String(col), hx, pyFromLx(-0.207));
        ctx.fillText(String(col), hx, pyFromLx(0.207));
      }
    }

    // Row labels a..e & f..j on both edges
    const frontLabels = ["e", "d", "c", "b", "a"];
    const rearLabels = ["f", "g", "h", "i", "j"];
    ctx.fillStyle = "#78716c";
    ctx.font = "bold 13px monospace";
    [-0.78, 0.78].forEach((lzLbl) => {
      const lxPix = pxFromLz(lzLbl);
      frontRows.forEach((lx, i) => ctx.fillText(frontLabels[i], lxPix, pyFromLx(lx)));
      rearRows.forEach((lx, i) => ctx.fillText(rearLabels[i], lxPix, pyFromLx(lx)));
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeSpeakerMeshTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#18181b";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    for (let i = -128; i < 256; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 128, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBattery18650Texture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "#3b82f6");
    grad.addColorStop(0.5, "#1d4ed8");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("18650 Li-ion", 36, 56);
    ctx.font = "bold 16px monospace";
    ctx.fillStyle = "#dbeafe";
    ctx.fillText("3.7V  2600mAh  +", 36, 88);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeL298Texture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 240, 240);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px monospace";
    ctx.fillText("L298N", 164, 232);
    ctx.font = "bold 13px monospace";
    ctx.fillText("OUT1  OUT2", 78, 24);
    ctx.fillText("OUT3  OUT4", 78, 242);
    ctx.fillText("ENA IN1..4 ENB", 18, 46);
    ctx.fillText("5V GND 12V", 18, 210);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // --- GEOMETRY & FOCUS HELPERS ---
  function addEdges(mesh, color = 0x1c1917, opacity = 0.28) {
    const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 24);
    const edgesMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    mesh.add(new THREE.LineSegments(edgesGeo, edgesMat));
  }

  function makeBox(w, h, d, color, opts = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color: opts.map ? 0xffffff : color,
      map: opts.map || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.42,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.14,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity !== undefined ? opts.opacity : 1.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = opts.castShadow !== false;
    mesh.receiveShadow = opts.receiveShadow !== false;
    if (!opts.noEdges) addEdges(mesh, opts.edgeColor || 0x1c1917, opts.edgeOpacity || 0.22);
    return mesh;
  }

  function makeCyl(rTop, rBot, h, segs, color, opts = {}) {
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    const mat = new THREE.MeshStandardMaterial({
      color: opts.map ? 0xffffff : color,
      map: opts.map || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.35,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.35,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity !== undefined ? opts.opacity : 1.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = opts.castShadow !== false;
    mesh.receiveShadow = opts.receiveShadow !== false;
    return mesh;
  }

  function registerPart(partObj, modId, { isDeck1 = false, isDeck2 = false, subTag = null, auditKey = null } = {}) {
    if (!moduleHighlightMats[modId]) moduleHighlightMats[modId] = [];
    const isDeck = isDeck1 || isDeck2;
    const rec = { obj: partObj, moduleId: modId, subTag, isDeck1, isDeck2, mats: [], edges: [] };
    if (auditKey) auditBoxes[auditKey] = partObj;

    partObj.traverse((child) => {
      if (child.isLineSegments && child.material) {
        rec.edges.push({ mat: child.material, baseOpacity: child.material.opacity !== undefined ? child.material.opacity : 0.3 });
      }
      if (!child.isMesh) return;
      child.userData.moduleId = modId;
      child.userData.partObj = partObj;
      child.userData.focusRecord = rec;

      if (child.material && !child.material._trackedForFocus) {
        child.material._trackedForFocus = true;
        child.material.transparent = true;
        rec.mats.push({ mat: child.material, baseOpacity: child.material.opacity !== undefined ? child.material.opacity : 1.0 });
      }

      if (isDeck) {
        deckMeshes.push(child);
      } else {
        solidPickMeshes.push(child);
        if (child.material && !child.material._trackedForHighlight) {
          child.material._trackedForHighlight = true;
          moduleHighlightMats[modId].push(child.material);
        }
      }
    });
    focusRecords.push(rec);
  }

  function buildFloor() {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(64, 64),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.001;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    floorGridHelper = new THREE.GridHelper(56, 56, 0xcf7b57, 0xd8c7b9);
    floorGridHelper.position.y = 0.002;
    floorGridHelper.material.transparent = true;
    floorGridHelper.material.opacity = 0.22;
    scene.add(floorGridHelper);
  }

  function makeDeck1Geometry() {
    const s = new THREE.Shape();
    s.moveTo(-2.55, -1.62);
    s.lineTo(-0.38, -1.62);
    s.lineTo(-0.38, -1.10);
    s.lineTo(1.16, -1.10);
    s.lineTo(1.16, -1.62);
    s.lineTo(2.72, -1.62);
    s.quadraticCurveTo(2.92, -1.62, 2.92, -1.35);
    s.lineTo(2.92, 1.35);
    s.quadraticCurveTo(2.92, 1.62, 2.72, 1.62);
    s.lineTo(1.16, 1.62);
    s.lineTo(1.16, 1.10);
    s.lineTo(-0.38, 1.10);
    s.lineTo(-0.38, 1.62);
    s.lineTo(-2.55, 1.62);
    s.quadraticCurveTo(-3.45, 1.35, -3.48, 0.0);
    s.quadraticCurveTo(-3.45, -1.35, -2.55, -1.62);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }

  function makeDeck2Geometry() {
    const s = new THREE.Shape();
    s.moveTo(-1.82, -1.42);
    s.lineTo(-0.28, -1.42);
    s.lineTo(-0.28, -1.08);
    s.lineTo(1.06, -1.08);
    s.lineTo(1.06, -1.42);
    s.lineTo(2.62, -1.42);
    s.quadraticCurveTo(2.82, -1.42, 2.82, -1.18);
    s.lineTo(2.82, 1.18);
    s.quadraticCurveTo(2.82, 1.42, 2.62, 1.42);
    s.lineTo(1.06, 1.42);
    s.lineTo(1.06, 1.08);
    s.lineTo(-0.28, 1.08);
    s.lineTo(-0.28, 1.42);
    s.lineTo(-1.82, 1.42);
    s.quadraticCurveTo(-2.02, 1.42, -2.02, 1.18);
    s.lineTo(-2.02, -1.18);
    s.quadraticCurveTo(-2.02, -1.42, -1.82, -1.42);

    // Wide cable slots in empty corridor between Breadboard (x=-1.20) and Uno (x=1.30)
    [-0.74, 0.74].forEach((cz) => {
      const hole = new THREE.Path();
      hole.moveTo(-0.54, cz - 0.20);
      hole.lineTo(0.08, cz - 0.20);
      hole.lineTo(0.08, cz + 0.20);
      hole.lineTo(-0.54, cz + 0.20);
      hole.closePath();
      s.holes.push(hole);
    });

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }

  function buildMechanics() {
    const grp = new THREE.Group();

    const acrylicMat1 = new THREE.MeshPhysicalMaterial({
      color: 0xe6dcd2,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.40,
      depthWrite: false
    });
    const acrylicMat2 = acrylicMat1.clone();

    deck1AcrylicMesh = new THREE.Mesh(makeDeck1Geometry(), acrylicMat1);
    deck1AcrylicMesh.position.y = 0.62;
    deck1AcrylicMesh.receiveShadow = true;
    addEdges(deck1AcrylicMesh, 0x574a44, 0.58);
    grp.add(deck1AcrylicMesh);
    registerPart(deck1AcrylicMesh, "mechanics", { isDeck1: true });

    deck2AcrylicMesh = new THREE.Mesh(makeDeck2Geometry(), acrylicMat2);
    deck2AcrylicMesh.position.y = 1.54;
    deck2AcrylicMesh.receiveShadow = true;
    addEdges(deck2AcrylicMesh, 0x574a44, 0.58);
    grp.add(deck2AcrylicMesh);
    registerPart(deck2AcrylicMesh, "mechanics", { isDeck2: true });

    const standoffsGrp = new THREE.Group();
    const standoffCoords = [
      [-1.72, -1.24], [-1.72, 1.24],
      [-0.36, -0.96], [-0.36, 0.96],
      [2.56, -1.22], [2.56, 1.22]
    ];
    standoffCoords.forEach(([sx, sz]) => {
      const brass = makeCyl(0.055, 0.055, 0.86, 6, 0xd97706, { roughness: 0.25, metalness: 0.82 });
      brass.position.set(sx, 1.05, sz);
      standoffsGrp.add(brass);

      const topScrew = makeCyl(0.05, 0.05, 0.035, 10, 0xe5e7eb, { roughness: 0.2, metalness: 0.88 });
      topScrew.position.set(sx, 1.56, sz);
      standoffsGrp.add(topScrew);
    });
    grp.add(standoffsGrp);
    registerPart(standoffsGrp, "mechanics");

    [-1, 1].forEach((side) => {
      const mGrp = new THREE.Group();
      mGrp.position.set(0.40, 0.74, side * 0.88);

      const gearbox = makeBox(1.04, 0.36, 0.42, 0xeab308, { roughness: 0.38 });
      gearbox.position.set(0.24, 0, 0);
      mGrp.add(gearbox);

      const bracket = makeBox(0.10, 0.46, 0.46, 0xd6d3d1, { transparent: true, opacity: 0.55 });
      bracket.position.set(-0.08, 0.04, 0);
      mGrp.add(bracket);

      const motorCan = makeCyl(0.18, 0.18, 0.52, 18, 0xd6d3d1, { roughness: 0.24, metalness: 0.82 });
      motorCan.rotation.z = Math.PI / 2;
      motorCan.position.set(0.98, 0, 0);
      mGrp.add(motorCan);

      const copperEnd = makeBox(0.08, 0.22, 0.26, 0xb45309, { roughness: 0.35, metalness: 0.7 });
      copperEnd.position.set(1.24, 0, 0);
      mGrp.add(copperEnd);

      const axle = makeCyl(0.06, 0.06, 0.72, 12, 0xf5f5f4);
      axle.rotation.x = Math.PI / 2;
      axle.position.set(0.0, 0, side * 0.36);
      mGrp.add(axle);

      grp.add(mGrp);
      registerPart(mGrp, "mechanics", { auditKey: side < 0 ? "motorL" : "motorR" });
      anchorGroups[side < 0 ? "motorL" : "motorR"] = mGrp;
    });

    function makeEncoderDisc(zPos) {
      const eGrp = new THREE.Group();
      eGrp.position.set(0.40, 0.74, zPos);
      const disc = makeCyl(0.32, 0.32, 0.03, 24, 0x18181b, { roughness: 0.5 });
      disc.rotation.x = Math.PI / 2;
      eGrp.add(disc);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const slot = makeBox(0.09, 0.035, 0.045, 0xfef4ec, { noEdges: true });
        slot.position.set(Math.cos(ang) * 0.23, Math.sin(ang) * 0.23, 0);
        slot.rotation.z = ang;
        eGrp.add(slot);
      }
      return eGrp;
    }
    encoderLeftMesh = makeEncoderDisc(-1.22);
    encoderRightMesh = makeEncoderDisc(1.22);
    grp.add(encoderLeftMesh, encoderRightMesh);
    registerPart(encoderLeftMesh, "mechanics");
    registerPart(encoderRightMesh, "mechanics");

    function buildWheel(side) {
      const wGrp = new THREE.Group();
      wGrp.position.set(0.40, 0.74, side * 1.56);

      const tire = makeCyl(0.71, 0.71, 0.48, 32, 0x1f1b1a, { roughness: 0.86, metalness: 0.04 });
      tire.rotation.x = Math.PI / 2;
      addEdges(tire, 0x443b36, 0.32);
      wGrp.add(tire);

      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        [-0.12, 0.12].forEach((zOff, idx) => {
          const lug = makeBox(0.11, 0.045, 0.19, 0x141110, { roughness: 0.92, noEdges: true });
          lug.position.set(Math.cos(ang) * 0.725, Math.sin(ang) * 0.725, zOff);
          lug.rotation.z = ang + Math.PI / 2;
          lug.rotation.y = idx === 0 ? 0.38 : -0.38;
          wGrp.add(lug);
        });
      }

      const rimRing = makeCyl(0.50, 0.50, 0.50, 24, 0xfacc15, { roughness: 0.32 });
      rimRing.rotation.x = Math.PI / 2;
      wGrp.add(rimRing);

      const rimInnerDark = makeCyl(0.41, 0.41, 0.51, 20, 0x2d2522, { roughness: 0.5 });
      rimInnerDark.rotation.x = Math.PI / 2;
      wGrp.add(rimInnerDark);

      for (let s = 0; s < 5; s++) {
        const ang = (s / 5) * Math.PI * 2;
        const spoke = makeBox(0.42, 0.09, 0.52, 0xfacc15, { roughness: 0.32 });
        spoke.position.set(Math.cos(ang) * 0.22, Math.sin(ang) * 0.22, 0);
        spoke.rotation.z = ang;
        wGrp.add(spoke);
      }

      const hub = makeCyl(0.13, 0.13, 0.55, 14, 0xeab308, { roughness: 0.3 });
      hub.rotation.x = Math.PI / 2;
      wGrp.add(hub);

      const hubBolt = makeCyl(0.05, 0.05, 0.57, 6, 0x18181b);
      hubBolt.rotation.x = Math.PI / 2;
      wGrp.add(hubBolt);

      return wGrp;
    }

    wheelLeftGroup = buildWheel(-1);
    wheelRightGroup = buildWheel(1);
    grp.add(wheelLeftGroup, wheelRightGroup);
    registerPart(wheelLeftGroup, "mechanics", { auditKey: "wheelL" });
    registerPart(wheelRightGroup, "mechanics", { auditKey: "wheelR" });

    const casterGrp = new THREE.Group();
    casterGrp.position.set(-2.58, 0.55, 0);
    const casterPlate = makeBox(0.48, 0.04, 0.58, 0xd1d5db, { roughness: 0.25, metalness: 0.85 });
    casterGrp.add(casterPlate);
    [-0.18, 0.18].forEach((bx) => {
      [-0.22, 0.22].forEach((bz) => {
        const bolt = makeCyl(0.025, 0.025, 0.08, 6, 0x9ca3af, { metalness: 0.9 });
        bolt.position.set(bx, 0.04, bz);
        casterGrp.add(bolt);
      });
    });
    const fork = makeBox(0.24, 0.28, 0.26, 0x9ca3af, { metalness: 0.8 });
    fork.position.set(0.04, -0.16, 0);
    casterGrp.add(fork);
    const roller = makeCyl(0.19, 0.19, 0.16, 20, 0xf5f5f4, { roughness: 0.45 });
    roller.rotation.x = Math.PI / 2;
    roller.position.set(0.08, -0.35, 0);
    casterGrp.add(roller);
    grp.add(casterGrp);
    registerPart(casterGrp, "mechanics");

    moduleGroups.mechanics = grp;
    moduleBasePos.mechanics = grp.position.clone();
    robotRoot.add(grp);
  }

  function buildUltrasonic() {
    const grp = new THREE.Group();
    const meshTex = makeSpeakerMeshTexture();

    function makeSensorUnit() {
      const unit = new THREE.Group();
      const bracketV = makeBox(0.06, 0.34, 0.98, 0x2563eb, { transparent: true, opacity: 0.65 });
      bracketV.position.set(0.02, -0.05, 0);
      unit.add(bracketV);
      const bracketBase = makeBox(0.26, 0.05, 0.98, 0x2563eb, { transparent: true, opacity: 0.65 });
      bracketBase.position.set(0.12, -0.29, 0);
      unit.add(bracketBase);

      const pcb = makeBox(0.07, 0.48, 1.04, 0x1d4ed8, { roughness: 0.34 });
      unit.add(pcb);

      [-0.27, 0.27].forEach((zOff) => {
        const barrel = makeCyl(0.19, 0.19, 0.28, 22, 0xe2e8f0, { roughness: 0.2, metalness: 0.88 });
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(-0.16, 0.02, zOff);
        unit.add(barrel);

        const rim = makeCyl(0.195, 0.195, 0.03, 22, 0xf8fafc, { roughness: 0.18, metalness: 0.9 });
        rim.rotation.z = Math.PI / 2;
        rim.position.set(-0.29, 0.02, zOff);
        unit.add(rim);

        const meshCap = makeCyl(0.15, 0.15, 0.02, 20, 0xffffff, { map: meshTex, roughness: 0.5 });
        meshCap.rotation.z = Math.PI / 2;
        meshCap.position.set(-0.30, 0.02, zOff);
        unit.add(meshCap);
      });

      const xtal = makeBox(0.06, 0.11, 0.24, 0xe2e8f0, { metalness: 0.85 });
      xtal.position.set(0.06, 0.14, 0);
      unit.add(xtal);
      [-0.28, 0, 0.28].forEach((zIc) => {
        const ic = makeBox(0.05, 0.12, 0.14, 0x18181b, { noEdges: true });
        ic.position.set(0.055, -0.05, zIc);
        unit.add(ic);
      });
      // Top-mounted 4-pin header (VCC, Trig, Echo, GND) so wires enter cleanly from above
      const pinBlock = makeBox(0.06, 0.06, 0.36, 0x18181b, { noEdges: true });
      pinBlock.position.set(0.04, 0.25, 0);
      unit.add(pinBlock);
      for (let p = 0; p < 4; p++) {
        const pin = makeBox(0.028, 0.11, 0.028, 0xfacc15, { noEdges: true });
        pin.position.set(0.04, 0.30, -0.135 + p * 0.09);
        unit.add(pin);
      }
      return unit;
    }

    const front = makeSensorUnit();
    front.position.set(-3.26, 0.96, 0);
    grp.add(front);
    registerPart(front, "ultrasonic", { auditKey: "usFront" });
    anchorGroups.usFront = front;

    const left = makeSensorUnit();
    left.position.set(-2.62, 0.96, -1.26);
    left.rotation.y = -0.74;
    grp.add(left);
    registerPart(left, "ultrasonic", { auditKey: "usLeft" });
    anchorGroups.usLeft = left;

    const right = makeSensorUnit();
    right.position.set(-2.62, 0.96, 1.26);
    right.rotation.y = 0.74;
    grp.add(right);
    registerPart(right, "ultrasonic", { auditKey: "usRight" });
    anchorGroups.usRight = right;

    const waveGrp = new THREE.Group();
    const ANAT_ARCS = 5;
    const ANAT_ARC_SEGS = 6;

    const vBorderGeo = new THREE.BufferGeometry();
    vBorderGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * 6 * 3), 3));
    const vBorderMesh = new THREE.Mesh(
      vBorderGeo,
      new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    vBorderMesh.renderOrder = 6;
    vBorderMesh.frustumCulled = false;

    const vFillGeo = new THREE.BufferGeometry();
    vFillGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * 3 * 3), 3));
    const vFillMesh = new THREE.Mesh(
      vFillGeo,
      new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.10,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    vFillMesh.renderOrder = 5;
    vFillMesh.frustumCulled = false;

    const txArcGeo = new THREE.BufferGeometry();
    txArcGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(ANAT_ARCS * ANAT_ARC_SEGS * 6 * 3), 3)
    );
    const txArcMesh = new THREE.Mesh(
      txArcGeo,
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    txArcMesh.renderOrder = 7;
    txArcMesh.frustumCulled = false;

    const rxArcGeo = new THREE.BufferGeometry();
    rxArcGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(ANAT_ARCS * ANAT_ARC_SEGS * 6 * 3), 3)
    );
    const rxArcMesh = new THREE.Mesh(
      rxArcGeo,
      new THREE.MeshBasicMaterial({
        color: 0xf87171,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    rxArcMesh.renderOrder = 7;
    rxArcMesh.frustumCulled = false;

    waveGrp.add(vFillMesh, vBorderMesh, txArcMesh, rxArcMesh);
    waveGrp.visible = false;
    grp.add(waveGrp);
    ultraWaveRig = {
      group: waveGrp,
      vBorderMesh,
      vFillMesh,
      txArcMesh,
      rxArcMesh,
      arcCount: ANAT_ARCS,
      arcSegs: ANAT_ARC_SEGS,
    };

    moduleGroups.ultrasonic = grp;
    moduleBasePos.ultrasonic = grp.position.clone();
    anchorGroups.ultrasonic = grp;
    robotRoot.add(grp);

    obstacleWallGroup = new THREE.Group();
    const wallMesh = makeBox(0.24, 1.65, 2.5, 0xcf7b57, { roughness: 0.55 });
    wallMesh.position.y = 0.825;
    obstacleWallGroup.add(wallMesh);
    const wallCap = makeBox(0.28, 0.08, 2.54, 0x2d2522, { noEdges: true });
    wallCap.position.y = 1.68;
    obstacleWallGroup.add(wallCap);
    obstacleWallGroup.position.set(-4.35, 0, 0);
    obstacleWallGroup.visible = false;
    scene.add(obstacleWallGroup);
  }

  function buildL298N() {
    // Positioned at rear Deck 1 (x = 1.82, y = 0.66), front edge faces -X open corridor!
    const grp = new THREE.Group();
    grp.position.set(1.82, 0.66, 0);

    const l298Tex = makeL298Texture();
    const pcb = makeBox(1.42, 0.08, 1.42, 0xb91c1c, { map: l298Tex, roughness: 0.36 });
    grp.add(pcb);

    // Tall Black Anodized 7-Fin Heatsink at rear (+X)
    const hsBase = makeBox(0.36, 0.68, 0.72, 0x27272a, { roughness: 0.32, metalness: 0.68 });
    hsBase.position.set(0.36, 0.38, 0);
    grp.add(hsBase);

    for (let f = 0; f < 7; f++) {
      const fin = makeBox(0.24, 0.68, 0.04, 0x3f3f46, { roughness: 0.3, metalness: 0.72 });
      fin.position.set(0.56, 0.38, -0.32 + f * 0.106);
      grp.add(fin);
    }

    const ic = makeBox(0.14, 0.44, 0.54, 0x18181b);
    ic.position.set(0.12, 0.26, 0);
    grp.add(ic);

    // 8 Axial Flyback Diodes
    for (let d = 0; d < 4; d++) {
      [-0.44, 0.44].forEach((zOff) => {
        const diode = makeCyl(0.03, 0.03, 0.13, 8, 0x18181b);
        diode.rotation.z = Math.PI / 2;
        diode.position.set(-0.08 + d * 0.13, 0.07, zOff);
        grp.add(diode);
      });
    }

    // 2 Electrolytic Capacitors
    [-0.22, 0.22].forEach((zOff) => {
      const cap = makeCyl(0.11, 0.11, 0.32, 16, 0x18181b);
      cap.position.set(-0.18, 0.20, zOff);
      grp.add(cap);
      const capTop = makeCyl(0.105, 0.105, 0.02, 16, 0xe2e8f0, { metalness: 0.85 });
      capTop.position.set(-0.18, 0.36, zOff);
      grp.add(capTop);
    });

    function makeDomino(w, d, screws, sideDir = null) {
      const dom = new THREE.Group();
      dom.add(makeBox(w, 0.28, d, 0x0284c7));
      for (let s = 0; s < screws; s++) {
        const scr = makeCyl(0.052, 0.052, 0.03, 10, 0xe2e8f0, { metalness: 0.85 });
        let sx = 0;
        let sz = 0;
        if (w > d) {
          sx = -w / 4 + (s * w) / screws;
          scr.position.set(sx, 0.15, 0);
        } else {
          sz = -d / 3 + (s * d) / screws;
          scr.position.set(0, 0.15, sz);
        }
        dom.add(scr);

        // Side wire-entry mouth opening directly beneath each screw
        if (sideDir) {
          const isX = sideDir === "x-" || sideDir === "x+";
          const slot = makeBox(isX ? 0.025 : 0.095, 0.11, isX ? 0.095 : 0.025, 0x0f172a, { noEdges: true });
          if (sideDir === "x-") slot.position.set(-w * 0.5 - 0.002, -0.02, sz);
          else if (sideDir === "x+") slot.position.set(w * 0.5 + 0.002, -0.02, sz);
          else if (sideDir === "z-") slot.position.set(sx, -0.02, -d * 0.5 - 0.002);
          else if (sideDir === "z+") slot.position.set(sx, -0.02, d * 0.5 + 0.002);
          dom.add(slot);
        }
      }
      return dom;
    }

    // OUT1-2 on North side (-Z), OUT3-4 on South side (+Z), Power 5V/GND/12V on Front-South (-X)
    const domL = makeDomino(0.44, 0.26, 2, "z-");
    domL.position.set(0.0, 0.18, -0.58);
    grp.add(domL);

    const domR = makeDomino(0.44, 0.26, 2, "z+");
    domR.position.set(0.0, 0.18, 0.58);
    grp.add(domR);

    const domPwr = makeDomino(0.26, 0.58, 3, "x-");
    domPwr.position.set(-0.56, 0.18, 0.36);
    grp.add(domPwr);

    // 78M05 + Removable 5V Jumper + Logic header ENA, IN1-4, ENB along Front-North (-X)
    const reg7805 = makeBox(0.16, 0.10, 0.18, 0x18181b);
    reg7805.position.set(-0.34, 0.09, 0.36);
    grp.add(reg7805);

    jumper5VMesh = makeBox(0.10, 0.18, 0.12, 0xfacc15);
    jumper5VMesh.position.set(-0.34, 0.20, 0.10);
    grp.add(jumper5VMesh);

    const logicHdr = makeBox(0.14, 0.18, 0.66, 0x18181b);
    logicHdr.position.set(-0.56, 0.13, -0.28);
    grp.add(logicHdr);
    for (let p = 0; p < 6; p++) {
      const pin = makeBox(0.03, 0.10, 0.03, 0xfacc15, { noEdges: true });
      pin.position.set(-0.56, 0.22, -0.53 + p * 0.10);
      grp.add(pin);
    }

    const pwrLed = makeBox(0.08, 0.06, 0.08, 0xef4444, { noEdges: true });
    pwrLed.position.set(-0.34, 0.07, -0.46);
    grp.add(pwrLed);
    l298PwrLedMesh = pwrLed;

    registerPart(grp, "l298n", { auditKey: "l298n" });
    moduleGroups.l298n = grp;
    moduleBasePos.l298n = grp.position.clone();
    anchorGroups.l298n = grp;
    robotRoot.add(grp);
  }

  function buildPower() {
    const grp = new THREE.Group();

    // Battery Holder shifted forward at x = -0.98 leaving clear middle floor corridor!
    batterySubGroup = new THREE.Group();
    batterySubGroup.position.set(-0.98, 0.62, 0);

    const holder = makeBox(1.16, 0.26, 1.00, 0x231e1c, { roughness: 0.55 });
    holder.position.set(0, 0.13, 0);
    batterySubGroup.add(holder);

    const battTex = makeBattery18650Texture();
    // 2S series polarity: cells face opposite directions connected by metallic bridge at -X
    [
      { zPos: -0.24, posSign: 1 },  // Cell 1: + at +X, - spring at -X
      { zPos: 0.24, posSign: -1 }   // Cell 2: + at -X, - spring at +X (matches W02 GND wire)
    ].forEach(({ zPos, posSign }) => {
      const cell = makeCyl(0.20, 0.20, 1.00, 20, 0x2563eb, { map: battTex, roughness: 0.32 });
      cell.rotation.z = Math.PI / 2;
      cell.position.set(0, 0.28, zPos);
      batterySubGroup.add(cell);

      const capPos = makeCyl(0.11, 0.11, 0.05, 12, 0xe2e8f0, { metalness: 0.88 });
      capPos.rotation.z = Math.PI / 2;
      capPos.position.set(posSign * 0.52, 0.28, zPos);
      batterySubGroup.add(capPos);

      const springNeg = makeCyl(0.13, 0.13, 0.04, 12, 0xd1d5db, { metalness: 0.85 });
      springNeg.rotation.z = Math.PI / 2;
      springNeg.position.set(-posSign * 0.52, 0.28, zPos);
      batterySubGroup.add(springNeg);
    });
    // Series metal jumper plate at -X linking Cell 1 (-) to Cell 2 (+)
    const seriesTab = makeBox(0.035, 0.14, 0.62, 0xd1d5db, { metalness: 0.88, roughness: 0.25 });
    seriesTab.position.set(-0.555, 0.28, 0);
    batterySubGroup.add(seriesTab);

    const swHousing = makeBox(0.22, 0.16, 0.16, 0x18181b);
    swHousing.position.set(0.42, 0.10, 0.60);
    batterySubGroup.add(swHousing);
    rockerSwitchMesh = makeBox(0.14, 0.10, 0.10, 0xdc2626);
    rockerSwitchMesh.position.set(0.42, 0.20, 0.60);
    batterySubGroup.add(rockerSwitchMesh);

    grp.add(batterySubGroup);
    registerPart(batterySubGroup, "power", { subTag: "battery", auditKey: "batt" });
    anchorGroups.batt = batterySubGroup;

    // Breadboard on Deck 2 front (x = -1.20, y = 1.56)
    breadboardSubGroup = new THREE.Group();
    breadboardSubGroup.position.set(-1.20, 1.56, 0);

    const bbTex = makeBreadboardTexture();
    const bbProper = makeBox(1.72, 0.16, 0.84, 0xfef6f0, { map: bbTex, roughness: 0.4 });
    bbProper.rotation.y = Math.PI / 2;
    bbProper.position.set(0, 0.08, 0);
    breadboardSubGroup.add(bbProper);

    // 2 flat U-shaped rail bridges linking rear (+X) & front (-X) power rails (Red +5V col 1, Black GND col 2)
    [
      { lz: -0.725, lx: 0.344, color: 0xdc2626, lift: 0.22 }, // +5V Red rail bridge
      { lz: -0.675, lx: 0.284, color: 0x18181b, lift: 0.205 } // GND Black rail bridge
    ].forEach(({ lz, lx, color, lift }) => {
      const bridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(lx, 0.16, lz),
        new THREE.Vector3(lx, lift, lz),
        new THREE.Vector3(0, lift + 0.01, lz),
        new THREE.Vector3(-lx, lift, lz),
        new THREE.Vector3(-lx, 0.16, lz)
      ]);
      const bridgeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(bridgeCurve, 22, 0.0115, 7, false),
        new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.15 })
      );
      breadboardSubGroup.add(bridgeMesh);
    });

    grp.add(breadboardSubGroup);
    registerPart(breadboardSubGroup, "power", { subTag: "breadboard", auditKey: "bb" });
    anchorGroups.bb = breadboardSubGroup;

    moduleGroups.power = grp;
    moduleBasePos.power = grp.position.clone();
    robotRoot.add(grp);
  }

  function buildArduino() {
    // High-Detail Arduino Uno R3 on Deck 2 rear (x = 1.30, y = 1.58, z = 0)
    const grp = new THREE.Group();
    grp.position.set(1.30, 1.58, 0.0);

    const unoTex = makeUnoTexture();
    const pcb = makeBox(2.05, 0.08, 1.52, 0x065668, { roughness: 0.38 });
    grp.add(pcb);

    const silkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 1.52),
      new THREE.MeshStandardMaterial({
        map: unoTex,
        roughness: 0.34,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1
      })
    );
    silkPlane.rotation.x = -Math.PI / 2;
    silkPlane.position.y = 0.0408;
    grp.add(silkPlane);

    // 4 Corner Nylon Standoff Nuts matching PCB holes
    [[-0.90, -0.64], [0.74, -0.50], [-0.90, 0.64], [0.60, 0.64]].forEach(([cx, cz]) => {
      const nut = makeCyl(0.042, 0.042, 0.036, 6, 0xd1d5db, { metalness: 0.85 });
      nut.position.set(cx, 0.058, cz);
      grp.add(nut);
    });

    // Detailed USB Type-B Port (+X rear edge)
    const usb = makeBox(0.46, 0.31, 0.34, 0xd1d5db, { roughness: 0.2, metalness: 0.88 });
    usb.position.set(0.88, 0.195, -0.26);
    grp.add(usb);
    const usbRim = makeBox(0.03, 0.33, 0.36, 0xe2e8f0, { metalness: 0.9, noEdges: true });
    usbRim.position.set(1.10, 0.195, -0.26);
    grp.add(usbRim);
    const usbInner = makeBox(0.05, 0.18, 0.21, 0x18181b, { noEdges: true });
    usbInner.position.set(1.105, 0.195, -0.26);
    grp.add(usbInner);
    const usbTongue = makeBox(0.06, 0.05, 0.13, 0xfef4ec, { noEdges: true });
    usbTongue.position.set(1.108, 0.195, -0.26);
    grp.add(usbTongue);

    // Corner Reset Tactile Button (+X, -Z corner, clear of Digital header)
    const resetBase = makeBox(0.15, 0.055, 0.15, 0xd6d3d1, { metalness: 0.7 });
    resetBase.position.set(0.88, 0.068, -0.61);
    grp.add(resetBase);
    const resetCap = makeCyl(0.045, 0.045, 0.055, 12, 0xdc2626);
    resetCap.position.set(0.88, 0.115, -0.61);
    grp.add(resetCap);

    // Polyfuse 501K (Green with gold caps) beside USB
    const fuse = makeBox(0.12, 0.035, 0.08, 0x16a34a, { roughness: 0.3 });
    fuse.position.set(0.58, 0.058, -0.13);
    grp.add(fuse);
    [-0.055, 0.055].forEach((fx) => {
      const fCap = makeBox(0.02, 0.038, 0.084, 0xfacc15, { metalness: 0.85, noEdges: true });
      fCap.position.set(0.58 + fx, 0.058, -0.13);
      grp.add(fCap);
    });

    // ATmega16U2 USB-UART QFN Chip + pins
    const uartIc = makeBox(0.18, 0.045, 0.18, 0x18181b);
    uartIc.position.set(0.40, 0.062, -0.26);
    grp.add(uartIc);
    for (let u = 0; u < 5; u++) {
      const px = makeBox(0.018, 0.018, 0.23, 0xe2e8f0, { noEdges: true });
      px.position.set(0.336 + u * 0.032, 0.048, -0.26);
      grp.add(px);
      const pz = makeBox(0.23, 0.018, 0.018, 0xe2e8f0, { noEdges: true });
      pz.position.set(0.40, 0.048, -0.324 + u * 0.032);
      grp.add(pz);
    }

    // 16MHz Metal Oval Crystal (clear of DIP-28)
    const xtalBase = makeBox(0.24, 0.02, 0.11, 0xd1d5db, { metalness: 0.8, noEdges: true });
    xtalBase.position.set(0.36, 0.05, -0.04);
    grp.add(xtalBase);
    const xtalCan = makeCyl(0.046, 0.046, 0.20, 12, 0xe2e8f0, { metalness: 0.88, roughness: 0.2 });
    xtalCan.rotation.z = Math.PI / 2;
    xtalCan.position.set(0.36, 0.08, -0.04);
    grp.add(xtalCan);

    // Black DC Barrel Jack with inner silver center pin (clear of Power header)
    const dcJack = makeBox(0.44, 0.29, 0.28, 0x1c1917);
    dcJack.position.set(0.86, 0.185, 0.44);
    grp.add(dcJack);
    const dcPin = makeCyl(0.032, 0.032, 0.06, 10, 0xe2e8f0, { metalness: 0.9 });
    dcPin.rotation.z = Math.PI / 2;
    dcPin.position.set(1.07, 0.185, 0.44);
    grp.add(dcPin);

    // Power section: M7 Diode, NCP1117 5V SOT-223 Regulator, 2x Silver 47uF SMD Caps
    const diodeM7 = makeBox(0.12, 0.055, 0.07, 0x18181b);
    diodeM7.position.set(0.56, 0.068, 0.48);
    grp.add(diodeM7);

    const reg5V = makeBox(0.15, 0.055, 0.16, 0x18181b);
    reg5V.position.set(0.60, 0.068, 0.16);
    grp.add(reg5V);
    const regTab = makeBox(0.055, 0.045, 0.11, 0xd1d5db, { metalness: 0.85, noEdges: true });
    regTab.position.set(0.68, 0.062, 0.16);
    grp.add(regTab);
    [-0.048, 0, 0.048].forEach((rz) => {
      const rLeg = makeBox(0.045, 0.018, 0.02, 0xe2e8f0, { metalness: 0.85, noEdges: true });
      rLeg.position.set(0.505, 0.048, 0.16 + rz);
      grp.add(rLeg);
    });

    [0.26, 0.44].forEach((xCap) => {
      const capBase = makeBox(0.15, 0.025, 0.15, 0x18181b, { noEdges: true });
      capBase.position.set(xCap, 0.052, 0.34);
      grp.add(capBase);
      const smdCap = makeCyl(0.064, 0.064, 0.14, 14, 0xe2e8f0, { metalness: 0.86, roughness: 0.22 });
      smdCap.position.set(xCap, 0.122, 0.34);
      grp.add(smdCap);
      const capMark = makeBox(0.09, 0.01, 0.034, 0x1e293b, { noEdges: true });
      capMark.position.set(xCap - 0.015, 0.193, 0.34);
      grp.add(capMark);
    });

    // DIP-28 Socket + ATmega328P-PU + 28 Bent Silver Pins + Pin-1 Notch
    const socket = makeBox(0.96, 0.065, 0.28, 0x27272a);
    socket.position.set(-0.34, 0.072, 0.24);
    grp.add(socket);
    const mcu = makeBox(0.90, 0.082, 0.20, 0x18181b);
    mcu.position.set(-0.34, 0.128, 0.24);
    grp.add(mcu);
    const mcuNotch = makeBox(0.03, 0.02, 0.07, 0x3f3f46, { noEdges: true });
    mcuNotch.position.set(-0.775, 0.165, 0.24);
    grp.add(mcuNotch);
    for (let leg = 0; leg < 14; leg++) {
      [-0.125, 0.125].forEach((zLeg) => {
        const pin = makeBox(0.024, 0.075, 0.036, 0xe2e8f0, { metalness: 0.88, noEdges: true });
        pin.position.set(-0.754 + leg * 0.0637, 0.095, 0.24 + zLeg);
        grp.add(pin);
      });
    }

    // LMV358 Op-Amp + 4 SMD Resistors (clean between branding & 16U2)
    const opAmp = makeBox(0.10, 0.04, 0.08, 0x18181b, { noEdges: true });
    opAmp.position.set(0.04, 0.06, -0.08);
    grp.add(opAmp);

    [-0.43, -0.33, -0.23, -0.15].forEach((rz) => {
      const smdR = makeBox(0.055, 0.022, 0.032, 0x1e293b, { noEdges: true });
      smdR.position.set(0.05, 0.05, rz);
      grp.add(smdR);
    });

    // 2x ICSP 2x3 Gold Male Pin Headers (ICSP1 near 16U2, ICSP2 at -X ATmega edge)
    [[0.58, -0.48], [-0.90, -0.02]].forEach(([ix, iz]) => {
      const base = makeBox(0.12, 0.035, 0.17, 0x18181b, { noEdges: true });
      base.position.set(ix, 0.058, iz);
      grp.add(base);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const icspPin = makeCyl(0.013, 0.013, 0.13, 6, 0xfacc15, { metalness: 0.85 });
          icspPin.position.set(ix - 0.028 + r * 0.056, 0.098, iz - 0.054 + c * 0.054);
          grp.add(icspPin);
        }
      }
    });

    // 4 Authentic Split Female Pin Headers with 0.076 pitch & recessed socket holes
    function makeFemaleHeader(xFirstPin, zCenter, pinCount) {
      const pitch = 0.076;
      const xLastPin = xFirstPin - (pinCount - 1) * pitch;
      const xCenter = (xFirstPin + xLastPin) * 0.5;
      const len = pinCount * pitch + 0.028;
      const hdr = makeBox(len, 0.22, 0.105, 0x18181b);
      hdr.position.set(xCenter, 0.15, zCenter);
      grp.add(hdr);
      for (let i = 0; i < pinCount; i++) {
        const px = xFirstPin - i * pitch;
        const rim = makeBox(0.052, 0.012, 0.052, 0x27272a, { noEdges: true });
        rim.position.set(px, 0.258, zCenter);
        grp.add(rim);
        const hole = makeBox(0.036, 0.018, 0.036, 0x050505, { noEdges: true });
        hole.position.set(px, 0.261, zCenter);
        grp.add(hole);
      }
    }
    makeFemaleHeader(0.672, -0.66, 10);  // Digital SCL, SDA, AREF, GND, 13, 12, ~11, ~10, ~9, 8
    makeFemaleHeader(-0.180, -0.66, 8);  // Digital 7, ~6, ~5, 4, ~3, 2, TX1, RX0
    makeFemaleHeader(0.452, 0.66, 8);    // Power NC, IOREF, RST, 3V3, 5V, GND, GND, VIN
    makeFemaleHeader(-0.260, 0.66, 6);   // Analog A0, A1, A2, A3, A4, A5

    // Status LEDs: ON (Green), TX (Amber), RX (Amber), L / Pin 11 (Yellow controllable)
    const ledOn = makeBox(0.068, 0.04, 0.042, 0x22c55e, { noEdges: true });
    ledOn.position.set(-0.74, 0.062, -0.30);
    grp.add(ledOn);
    unoLedOnMesh = ledOn;

    const ledTx = makeBox(0.06, 0.038, 0.038, 0xf59e0b, { noEdges: true });
    ledTx.position.set(0.16, 0.062, -0.31);
    grp.add(ledTx);
    const ledRx = makeBox(0.06, 0.038, 0.038, 0xf59e0b, { noEdges: true });
    ledRx.position.set(0.16, 0.062, -0.21);
    grp.add(ledRx);

    ledPin11Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.05, 0.055),
      new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, roughness: 0.25 })
    );
    ledPin11Mesh.position.set(0.16, 0.07, -0.43);
    grp.add(ledPin11Mesh);

    ledPin11Halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.0 })
    );
    ledPin11Halo.position.copy(ledPin11Mesh.position);
    grp.add(ledPin11Halo);

    registerPart(grp, "arduino", { auditKey: "arduino" });
    moduleGroups.arduino = grp;
    moduleBasePos.arduino = grp.position.clone();
    anchorGroups.arduino = grp;
    robotRoot.add(grp);
  }

  // --- FULL 28-WIRE RIBBON-BUNDLED DYNAMIC 3D DUPONT WIRING ---
  const tempQuat = new THREE.Quaternion();
  const invRootQuat = new THREE.Quaternion();
  function getAnchorWorld(anchor) {
    const grp = anchorGroups[anchor.group];
    const v = new THREE.Vector3(anchor.local[0], anchor.local[1], anchor.local[2]);
    const n = new THREE.Vector3(anchor.normal[0], anchor.normal[1], anchor.normal[2]).normalize();
    if (grp && robotRoot) {
      robotRoot.updateMatrixWorld();
      grp.updateMatrixWorld();
      v.applyMatrix4(grp.matrixWorld);
      robotRoot.worldToLocal(v);
      grp.getWorldQuaternion(tempQuat);
      robotRoot.getWorldQuaternion(invRootQuat);
      invRootQuat.invert();
      n.applyQuaternion(tempQuat).applyQuaternion(invRootQuat).normalize();
    }
    return { pos: v, normal: n };
  }

  function makeWireCurve(spec, expBlend) {
    const s = getAnchorWorld(spec.start);
    const e = getAnchorWorld(spec.end);

    const pOut = s.pos.clone().addScaledVector(s.normal, 0.14);
    const pIn = e.pos.clone().addScaledVector(e.normal, 0.14);

    const pts = [s.pos, pOut];
    (spec.vias || []).forEach((v) => {
      pts.push(new THREE.Vector3(v[0], v[1] + expBlend * (v[3] || 0), v[2]));
    });
    pts.push(pIn, e.pos);
    return {
      curve: new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.35),
      pStart: s.pos,
      nStart: s.normal,
      pEnd: e.pos,
      nEnd: e.normal
    };
  }

  function orientCap(cap, pos, normal, isFerrule = false) {
    cap.position.copy(pos).addScaledVector(normal, isFerrule ? 0.025 : 0.042);
    const up = new THREE.Vector3(0, 1, 0);
    cap.quaternion.setFromUnitVectors(up, normal);
  }

  function buildWiringAndPulses() {
    const wiringGrp = new THREE.Group();
    const wireSpecs = window.MAZEBOT_WIRES || [];

    wireSpecs.forEach((spec) => {
      const built = makeWireCurve(spec, 0);
      const colorNum = new THREE.Color(spec.colorHex).getHex();
      const tubeGeo = new THREE.TubeGeometry(built.curve, 36, 0.0135, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: colorNum,
        emissive: colorNum,
        emissiveIntensity: 0.10,
        roughness: 0.26,
        metalness: 0.06,
        transparent: true,
        opacity: 1.0
      });
      const mesh = new THREE.Mesh(tubeGeo, tubeMat);
      wiringGrp.add(mesh);

      const boldGeo = new THREE.TubeGeometry(built.curve, 36, 0.030, 10, false);
      const boldMat = new THREE.MeshStandardMaterial({
        color: colorNum,
        emissive: spec.isGnd ? 0x334155 : colorNum,
        emissiveIntensity: 0.45,
        roughness: 0.20,
        metalness: 0.08,
        transparent: true,
        opacity: 1.0
      });
      const boldMesh = new THREE.Mesh(boldGeo, boldMat);
      boldMesh.visible = false;
      boldMesh.renderOrder = 4;
      wiringGrp.add(boldMesh);

      const haloColor = spec.isGnd ? 0x38bdf8 : spec.isVcc ? 0xfca5a5 : colorNum;
      const haloGeo = new THREE.TubeGeometry(built.curve, 36, 0.048, 10, false);
      const haloMat = new THREE.MeshBasicMaterial({
        color: haloColor,
        transparent: true,
        opacity: 0.30,
        depthWrite: false
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.visible = false;
      haloMesh.renderOrder = 3;
      wiringGrp.add(haloMesh);

      const hitGeo = new THREE.TubeGeometry(built.curve, 24, 0.026, 6, false);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.wireId = spec.id;
      wiringGrp.add(hitMesh);
      wireHitMeshes.push(hitMesh);

      const startFerrule = Boolean(spec.start && spec.start.ferrule);
      const endFerrule = Boolean(spec.end && spec.end.ferrule);
      const capStart = startFerrule
        ? makeCyl(0.019, 0.019, 0.052, 8, 0xcbd5e1, { metalness: 0.85, roughness: 0.25 })
        : makeBox(0.036, 0.090, 0.036, 0x18181b, { noEdges: true });
      const capEnd = endFerrule
        ? makeCyl(0.019, 0.019, 0.052, 8, 0xcbd5e1, { metalness: 0.85, roughness: 0.25 })
        : makeBox(0.036, 0.090, 0.036, 0x18181b, { noEdges: true });
      capStart.material.transparent = true;
      capEnd.material.transparent = true;
      orientCap(capStart, built.pStart, built.nStart, startFerrule);
      orientCap(capEnd, built.pEnd, built.nEnd, endFerrule);
      wiringGrp.add(capStart, capEnd);

      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef4ec })
      );
      wiringGrp.add(pMesh);

      wireEntries.push({
        id: spec.id,
        spec,
        mesh,
        boldMesh,
        haloMesh,
        hitMesh,
        mat: tubeMat,
        capStart,
        capEnd,
        curve: built.curve,
        pStart: built.pStart.clone(),
        nStart: built.nStart.clone(),
        pEnd: built.pEnd.clone(),
        nEnd: built.nEnd.clone(),
        baseColor: colorNum,
        isVcc: Boolean(spec.isVcc),
        isGnd: Boolean(spec.isGnd)
      });
      pulseItems.push({ mesh: pMesh, entryIndex: wireEntries.length - 1, offset: Math.random(), speed: 0.34 + Math.random() * 0.16 });
    });

    robotRoot.add(wiringGrp);
  }

  function updateDynamicWires(expBlend) {
    wireEntries.forEach((w) => {
      const built = makeWireCurve(w.spec, expBlend);
      w.curve = built.curve;
      w.pStart.copy(built.pStart);
      w.nStart.copy(built.nStart);
      w.pEnd.copy(built.pEnd);
      w.nEnd.copy(built.nEnd);
      w.mesh.geometry.dispose();
      w.mesh.geometry = new THREE.TubeGeometry(built.curve, 36, 0.0135, 8, false);
      w.boldMesh.geometry.dispose();
      w.boldMesh.geometry = new THREE.TubeGeometry(built.curve, 36, 0.030, 10, false);
      w.haloMesh.geometry.dispose();
      w.haloMesh.geometry = new THREE.TubeGeometry(built.curve, 36, 0.048, 10, false);
      w.hitMesh.geometry.dispose();
      w.hitMesh.geometry = new THREE.TubeGeometry(built.curve, 24, 0.026, 6, false);
      orientCap(w.capStart, built.pStart, built.nStart, Boolean(w.spec.start && w.spec.start.ferrule));
      orientCap(w.capEnd, built.pEnd, built.nEnd, Boolean(w.spec.end && w.spec.end.ferrule));
    });
  }

  function buildMazeProps() {
    mazePropsGroup = new THREE.Group();
    const wallColor = 0x5c473c;

    const leftWall = makeBox(8.5, 1.4, 0.24, wallColor, { roughness: 0.7 });
    leftWall.position.set(-1.0, 0.7, -2.95);
    mazePropsGroup.add(leftWall);

    const frontWall = makeBox(0.24, 1.4, 5.2, wallColor, { roughness: 0.7 });
    frontWall.position.set(-5.35, 0.7, -0.45);
    mazePropsGroup.add(frontWall);

    const beamMat = new THREE.MeshBasicMaterial({ color: 0xcf7b57, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
    const fBeam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.85, 16, 1, true), beamMat);
    fBeam.rotation.z = -Math.PI / 2;
    fBeam.position.set(-4.35, 0.98, 0);
    mazePropsGroup.add(fBeam);

    const lBeam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 16, 1, true), beamMat);
    lBeam.rotation.x = Math.PI / 2;
    lBeam.position.set(-2.45, 0.98, -2.15);
    mazePropsGroup.add(lBeam);

    mazePropsGroup.visible = false;
    scene.add(mazePropsGroup);
  }

  function buildExplodeGuides() {
    explodeGuidesGroup = new THREE.Group();
    const guideCoords = [
      [1.30, 1.58, 0.0, 1.30, 2.93, 0.0],
      [-1.20, 1.56, 0.0, -1.20, 2.86, 0.0],
      [1.82, 0.66, 0.0, 2.24, 1.28, 0.0],
      [-3.26, 0.96, 0.0, -4.11, 1.21, 0.0]
    ];
    guideCoords.forEach(([x1, y1, z1, x2, y2, z2]) => {
      const pts = [new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineDashedMaterial({ color: 0xcf7b57, dashSize: 0.14, gapSize: 0.08 });
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      explodeGuidesGroup.add(line);
    });
    explodeGuidesGroup.visible = false;
    robotRoot.add(explodeGuidesGroup);
  }

  // --- LIVE 3D MAZE ARENA & DIRECT KINEMATICS ---
  function buildLiveArena() {
    liveArenaGroup = new THREE.Group();
    liveArenaWalls.length = 0;
    liveSensorRays.length = 0;

    // S-corridor 3D Maze: START (11.5, 8.0) -> GOAL (-11.5, -8.0)
    const segs = [
      [-16, 12, 16, 12],
      [-16, -12, 16, -12],
      [16, -12, 16, 12],
      [-16, -12, -16, 12],
      [-7.5, 4, 16, 4],
      [-16, -4, 7.5, -4]
    ];
    segs.forEach(([x1, z1, x2, z2]) => {
      liveArenaWalls.push([x1, z1, x2, z2]);
      const len = Math.hypot(x2 - x1, z2 - z1) + 0.30;
      const mx = (x1 + x2) * 0.5;
      const mz = (z1 + z2) * 0.5;
      const ang = Math.atan2(z2 - z1, x2 - x1);
      const wall = makeBox(len, 1.32, 0.32, 0x5c473c, { roughness: 0.62 });
      wall.position.set(mx, 0.66, mz);
      wall.rotation.y = -ang;
      liveArenaGroup.add(wall);

      const cap = makeBox(len + 0.04, 0.10, 0.36, 0xc25e38, { roughness: 0.45, noEdges: true });
      cap.position.set(mx, 1.34, mz);
      cap.rotation.y = -ang;
      liveArenaGroup.add(cap);

      const plinth = makeBox(len + 0.06, 0.08, 0.38, 0x2d231e, { noEdges: true });
      plinth.position.set(mx, 0.04, mz);
      plinth.rotation.y = -ang;
      liveArenaGroup.add(plinth);
    });

    // Initialize Blind Online Occupancy Grid (zero prior knowledge of walls or GOAL!)
    const minX = -16;
    const minZ = -12;
    const nx = 33;
    const nz = 25;
    const cell = 1.0;
    frontierMap = {
      nx,
      nz,
      minX,
      minZ,
      cell,
      cells: new Uint8Array(nx * nz), // 0=Unknown, 1=Free, 2=Wall
      visited: new Uint8Array(nx * nz),
    };
    resetFrontierMap();

    const pathGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(11.5, 0.08, 8.0),
      new THREE.Vector3(11.5, 0.08, 8.0),
    ]);
    const pathMat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.45,
      gapSize: 0.22,
      transparent: true,
      opacity: 0.92,
    });
    optimalPathLine = new THREE.Line(pathGeo, pathMat);
    optimalPathLine.computeLineDistances();
    optimalPathLine.frustumCulled = false;
    optimalPathLine.visible = false;
    liveArenaGroup.add(optimalPathLine);

    // START pad at (11.5, 8.0)
    const startPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 0.03, 32),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.25 })
    );
    startPad.position.set(11.5, 0.015, 8.0);
    liveArenaGroup.add(startPad);
    const startRing = new THREE.Mesh(
      new THREE.RingGeometry(1.45, 1.72, 32),
      new THREE.MeshBasicMaterial({ color: 0x16a34a, side: THREE.DoubleSide })
    );
    startRing.rotation.x = -Math.PI / 2;
    startRing.position.set(11.5, 0.035, 8.0);
    liveArenaGroup.add(startRing);

    // GOAL finish pad at (-11.5, -8.0)
    const goalPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 0.03, 32),
      new THREE.MeshBasicMaterial({ color: 0xcf7b57, transparent: true, opacity: 0.30 })
    );
    goalPad.position.set(-11.5, 0.015, -8.0);
    liveArenaGroup.add(goalPad);
    const goalRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.85, 32),
      new THREE.MeshBasicMaterial({ color: 0xea580c, side: THREE.DoubleSide })
    );
    goalRing.rotation.x = -Math.PI / 2;
    goalRing.position.set(-11.5, 0.036, -8.0);
    liveArenaGroup.add(goalRing);

    [-1.6, 1.6].forEach((fz) => {
      const post = makeCyl(0.08, 0.08, 2.3, 10, 0xcf7b57);
      post.position.set(-11.5, 1.15, -8.0 + fz);
      liveArenaGroup.add(post);
      const flag = makeBox(0.55, 0.35, 0.06, 0xf59e0b, { noEdges: true });
      flag.position.set(-11.25, 2.1, -8.0 + fz);
      liveArenaGroup.add(flag);
    });

    // 3 Real-time 3D Ultrasonic FOV Fan Cones (usLeft, usFront, usRight)
    const FOV_SEGS = 8;
    const FOV_HALF_RAD = THREE.MathUtils.degToRad(11);
    const LIVE_ARCS = 5;
    const LIVE_ARC_SEGS = 6;
    ["usLeft", "usFront", "usRight"].forEach((key) => {
      const fanGeo = new THREE.BufferGeometry();
      fanGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FOV_SEGS * 2 * 3 * 3), 3));
      const fanMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const fanMesh = new THREE.Mesh(fanGeo, fanMat);
      fanMesh.renderOrder = 5;
      fanMesh.frustumCulled = false;

      const threshGeo = new THREE.BufferGeometry();
      threshGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FOV_SEGS * 2 * 3 * 3), 3));
      const threshMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const threshMesh = new THREE.Mesh(threshGeo, threshMat);
      threshMesh.renderOrder = 6;
      threshMesh.frustumCulled = false;

      const threshArcGeo = new THREE.BufferGeometry();
      threshArcGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(FOV_SEGS * 6 * 3), 3)
      );
      const threshArcMat = new THREE.MeshBasicMaterial({
        color: 0xeab308,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const threshArcMesh = new THREE.Mesh(threshArcGeo, threshArcMat);
      threshArcMesh.renderOrder = 7;
      threshArcMesh.frustumCulled = false;

      const borderGeo = new THREE.BufferGeometry();
      borderGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array((2 + FOV_SEGS) * 6 * 3), 3)
      );
      const borderMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const borderMesh = new THREE.Mesh(borderGeo, borderMat);
      borderMesh.renderOrder = 6;
      borderMesh.frustumCulled = false;

      const txArcGeo = new THREE.BufferGeometry();
      txArcGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(LIVE_ARCS * LIVE_ARC_SEGS * 6 * 3), 3)
      );
      const txArcMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const txArcMesh = new THREE.Mesh(txArcGeo, txArcMat);
      txArcMesh.renderOrder = 7;
      txArcMesh.frustumCulled = false;

      const rxArcGeo = new THREE.BufferGeometry();
      rxArcGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(LIVE_ARCS * LIVE_ARC_SEGS * 6 * 3), 3)
      );
      const rxArcMat = new THREE.MeshBasicMaterial({
        color: 0xf87171,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rxArcMesh = new THREE.Mesh(rxArcGeo, rxArcMat);
      rxArcMesh.renderOrder = 7;
      rxArcMesh.frustumCulled = false;

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x34d399 })
      );
      dot.renderOrder = 8;

      liveArenaGroup.add(fanMesh, threshMesh, threshArcMesh, borderMesh, txArcMesh, rxArcMesh, dot);
      liveSensorRays.push({
        key,
        fanMesh,
        fanMat,
        threshMesh,
        threshMat,
        threshArcMesh,
        threshArcMat,
        borderMesh,
        borderMat,
        txArcMesh,
        rxArcMesh,
        dot,
        segs: FOV_SEGS,
        halfAngle: FOV_HALF_RAD,
        arcCount: LIVE_ARCS,
        arcSegs: LIVE_ARC_SEGS,
      });
    });

    liveArenaGroup.visible = false;
    scene.add(liveArenaGroup);
  }

  function resetFrontierMap() {
    if (!frontierMap) return;
    frontierMap.cells.fill(0);
    frontierMap.visited.fill(0);
    exploredTrailPts = [new THREE.Vector3(11.5, 0.08, 8.0)];
    markRobotFreeInMap(11.5, 8.0);
    if (optimalPathLine) {
      optimalPathLine.geometry.setFromPoints([
        new THREE.Vector3(11.5, 0.08, 8.0),
        new THREE.Vector3(11.5, 0.08, 8.0),
      ]);
      optimalPathLine.computeLineDistances();
    }
  }

  function markRobotFreeInMap(rx, rz) {
    if (!frontierMap) return;
    const { nx, nz, minX, minZ, cell, cells, visited } = frontierMap;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > 1.55) continue;
        const ix = Math.round((rx + dx - minX) / cell);
        const iz = Math.round((rz + dz - minZ) / cell);
        if (ix >= 0 && ix < nx && iz >= 0 && iz < nz) {
          const idx = ix * nz + iz;
          if (d < 0.75) {
            cells[idx] = 1;
            visited[idx] = 1;
          } else if (cells[idx] === 0) {
            cells[idx] = 1;
          }
        }
      }
    }
  }

  function updateFrontierFromRay(ox, oz, rx, rz, dist) {
    if (!frontierMap) return;
    const { nx, nz, minX, minZ, cell, cells } = frontierMap;
    const freeLimit = Math.min(dist - 0.65, 9.0);
    for (let s = 0.5; s <= freeLimit; s += 0.7) {
      const ix = Math.round((ox + rx * s - minX) / cell);
      const iz = Math.round((oz + rz * s - minZ) / cell);
      if (ix >= 0 && ix < nx && iz >= 0 && iz < nz) {
        const idx = ix * nz + iz;
        if (cells[idx] !== 2) cells[idx] = 1;
      }
    }
    if (dist < 10.5) {
      const hx = ox + rx * dist;
      const hz = oz + rz * dist;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.hypot(dx, dz) > 0.75) continue;
          const ix = Math.round((hx + dx * 0.7 - minX) / cell);
          const iz = Math.round((hz + dz * 0.7 - minZ) / cell);
          if (ix >= 0 && ix < nx && iz >= 0 && iz < nz) {
            cells[ix * nz + iz] = 2;
          }
        }
      }
    }
  }

  function findNearestFrontierWaypoint(rx, rz) {
    if (!frontierMap) return null;
    const { nx, nz, minX, minZ, cell, cells, visited } = frontierMap;
    const sx = THREE.MathUtils.clamp(Math.round((rx - minX) / cell), 0, nx - 1);
    const sz = THREE.MathUtils.clamp(Math.round((rz - minZ) / cell), 0, nz - 1);
    const startIdx = sx * nz + sz;
    cells[startIdx] = 1;

    let knownCount = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] !== 0) knownCount++;
    }
    const exploredPct = Math.round((knownCount / cells.length) * 100);

    const parent = new Int32Array(nx * nz);
    parent.fill(-1);
    const seen = new Uint8Array(nx * nz);
    seen[startIdx] = 1;
    const queue = [startIdx];
    let qh = 0;
    const card = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let goalIdx = -1;

    while (qh < queue.length) {
      const cur = queue[qh++];
      const cx = Math.floor(cur / nz);
      const cz = cur % nz;

      let hasUnknownNeighbor = false;
      let nearWall = false;
      for (let k = 0; k < 4; k++) {
        const nxx = cx + card[k][0];
        const nzz = cz + card[k][1];
        if (nxx < 0 || nxx >= nx || nzz < 0 || nzz >= nz) continue;
        const val = cells[nxx * nz + nzz];
        if (val === 0) hasUnknownNeighbor = true;
        if (val === 2) nearWall = true;
      }
      if (cur !== startIdx && hasUnknownNeighbor && !visited[cur] && !nearWall) {
        goalIdx = cur;
        break;
      }
      for (let k = 0; k < 4; k++) {
        const nxx = cx + card[k][0];
        const nzz = cz + card[k][1];
        if (nxx < 0 || nxx >= nx || nzz < 0 || nzz >= nz) continue;
        const ni = nxx * nz + nzz;
        if (seen[ni] || cells[ni] !== 1) continue;
        seen[ni] = 1;
        parent[ni] = cur;
        queue.push(ni);
      }
    }

    if (goalIdx < 0) return { tx: rx, tz: rz, found: false, exploredPct };

    const chain = [];
    let cur = goalIdx;
    while (cur >= 0 && cur !== startIdx) {
      chain.push(cur);
      cur = parent[cur];
    }
    chain.reverse();
    const pickIdx = chain[Math.min(2, chain.length - 1)] ?? goalIdx;
    const tx = minX + Math.floor(pickIdx / nz) * cell;
    const tz = minZ + (pickIdx % nz) * cell;
    return { tx, tz, found: true, exploredPct };
  }

  function raycastMazeWall2D(ox, oz, dx, dz, maxDist = 18.0) {
    let best = maxDist;
    for (let i = 0; i < liveArenaWalls.length; i++) {
      const [x1, z1, x2, z2] = liveArenaWalls[i];
      const sx = x2 - x1;
      const sz = z2 - z1;
      const denom = dx * sz - dz * sx;
      if (Math.abs(denom) < 1e-6) continue;
      const qpx = x1 - ox;
      const qpz = z1 - oz;
      const t = (qpx * sz - qpz * sx) / denom;
      const u = (qpx * dz - qpz * dx) / denom;
      if (t > 0.05 && t < best && u >= 0 && u <= 1) {
        best = t;
      }
    }
    return best;
  }

  function writeRibbonQuad(arr, offset, ax, az, bx, bz, y, halfW) {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len <= 1e-4) {
      for (let k = 0; k < 18; k += 3) {
        arr[offset + k] = ax;
        arr[offset + k + 1] = y;
        arr[offset + k + 2] = az;
      }
      return;
    }
    const nx = (-dz / len) * halfW;
    const nz = (dx / len) * halfW;
    const a1x = ax + nx, a1z = az + nz;
    const a2x = ax - nx, a2z = az - nz;
    const b1x = bx + nx, b1z = bz + nz;
    const b2x = bx - nx, b2z = bz - nz;

    // Triangle 1: A1, A2, B1
    arr[offset] = a1x; arr[offset + 1] = y; arr[offset + 2] = a1z;
    arr[offset + 3] = a2x; arr[offset + 4] = y; arr[offset + 5] = a2z;
    arr[offset + 6] = b1x; arr[offset + 7] = y; arr[offset + 8] = b1z;
    // Triangle 2: A2, B2, B1
    arr[offset + 9] = a2x; arr[offset + 10] = y; arr[offset + 11] = a2z;
    arr[offset + 12] = b2x; arr[offset + 13] = y; arr[offset + 14] = b2z;
    arr[offset + 15] = b1x; arr[offset + 16] = y; arr[offset + 17] = b1z;
  }

  function writeWaveArcStream(
    arr,
    startOffset,
    ox,
    oz,
    fx,
    fz,
    latX,
    latZ,
    y,
    maxDist,
    phase,
    isReturning,
    arcCount,
    arcSegs
  ) {
    const bowSign = isReturning ? -1 : 1;
    const laneSign = isReturning ? 1 : -1;
    const halfW = 0.028;
    const floatsPerWave = arcSegs * 18;

    for (let w = 0; w < arcCount; w++) {
      const waveOff = startOffset + w * floatsPerWave;
      const p = ((phase + w / arcCount) % 1 + 1) % 1;
      const d = isReturning ? maxDist * (1 - p) : maxDist * p;

      if (d < 0.16 || d > maxDist - 0.08) {
        for (let s = 0; s < arcSegs; s++) {
          writeRibbonQuad(arr, waveOff + s * 18, ox, oz, ox, oz, y, halfW);
        }
        continue;
      }

      const laneOff = laneSign * (0.27 + d * 0.11);
      const cx = ox + fx * d + latX * laneOff;
      const cz = oz + fz * d + latZ * laneOff;
      const halfSpan = Math.min(0.14 + d * 0.075, 0.24 + d * 0.11);
      const bow = 0.09 + Math.min(d, 4.0) * 0.03;

      let prevX = 0;
      let prevZ = 0;
      for (let s = 0; s <= arcSegs; s++) {
        const u = (s / arcSegs) * 2 - 1;
        const arch = bowSign * bow * (1 - u * u);
        const px = cx + latX * (u * halfSpan) + fx * arch;
        const pz = cz + latZ * (u * halfSpan) + fz * arch;
        if (s > 0) {
          writeRibbonQuad(arr, waveOff + (s - 1) * 18, prevX, prevZ, px, pz, y, halfW);
        }
        prevX = px;
        prevZ = pz;
      }
    }
  }

  const rayOrigTmp = new THREE.Vector3();
  const rayTipTmp = new THREE.Vector3();
  function cast3DSensorRays(nowSec = performance.now() * 0.001) {
    const res = { dL: 18, dF: 18, dR: 18, leftOff: false, rightOff: false };
    if (!robotRoot) return res;
    robotRoot.updateMatrixWorld();
    const wavePhase = (nowSec * 0.55) % 1;
    const sensorHalfW = 0.42;

    liveSensorRays.forEach((item) => {
      const isDisabled =
        liveSimMode === "auto" &&
        ((liveMazeRule === "left" && item.key === "usRight") ||
          (liveMazeRule === "right" && item.key === "usLeft"));
      if (item.fanMesh) item.fanMesh.visible = !isDisabled;
      if (item.threshMesh) item.threshMesh.visible = !isDisabled;
      if (item.threshArcMesh) item.threshArcMesh.visible = !isDisabled;
      if (item.borderMesh) item.borderMesh.visible = !isDisabled;
      if (item.txArcMesh) item.txArcMesh.visible = !isDisabled;
      if (item.rxArcMesh) item.rxArcMesh.visible = !isDisabled;
      if (item.dot) item.dot.visible = !isDisabled;
      if (isDisabled) {
        if (item.key === "usLeft") res.leftOff = true;
        if (item.key === "usRight") res.rightOff = true;
        return;
      }
      const grp = anchorGroups[item.key];
      if (!grp) return;
      rayOrigTmp.set(-0.32, 0.02, 0).applyMatrix4(grp.matrixWorld);
      rayTipTmp.set(-1.32, 0.02, 0).applyMatrix4(grp.matrixWorld);
      const ox = rayOrigTmp.x;
      const oy = rayOrigTmp.y;
      const oz = rayOrigTmp.z;
      rayTipTmp.y = oy;
      const dir = rayTipTmp.sub(rayOrigTmp).normalize();
      const fx = dir.x;
      const fz = dir.z;
      // Local +Z axis in XZ plane for (-1, 0, 0) forward sensor
      const latX = fz;
      const latZ = -fx;
      const baseAng = Math.atan2(fz, fx);

      const segs = item.segs;
      const dists = [];
      const pts = [];
      const tPts = [];
      const threshDist =
        item.key === "usLeft"
          ? sensorTurnCfg.left
          : item.key === "usFront"
            ? sensorTurnCfg.front
            : sensorTurnCfg.right;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const u = 1 - 2 * t; // +1 at i=0 (+lat side), -1 at i=segs (-lat side)
        const sx = ox + latX * sensorHalfW * u;
        const sz = oz + latZ * sensorHalfW * u;
        const ang = baseAng + (t * 2 - 1) * item.halfAngle;
        const rx = Math.cos(ang);
        const rz = Math.sin(ang);
        const d = raycastMazeWall2D(sx, sz, rx, rz, sensorTurnCfg.maxRange);
        const td = Math.min(d, threshDist);
        dists.push(d);
        pts.push([sx + rx * d, sz + rz * d]);
        tPts.push([sx + rx * td, sz + rz * td]);
      }

      const centerDist = Math.min(dists[3], dists[4], dists[5]);
      if (item.key === "usLeft") res.dL = centerDist;
      if (item.key === "usFront") res.dF = centerDist;
      if (item.key === "usRight") res.dR = centerDist;

      if (liveSimMode === "auto" && liveMazeRule === "optimal") {
        for (let ri = 0; ri <= segs; ri += 2) {
          const t = ri / segs;
          const u = 1 - 2 * t;
          const sx = ox + latX * sensorHalfW * u;
          const sz = oz + latZ * sensorHalfW * u;
          const ang = baseAng + (t * 2 - 1) * item.halfAngle;
          updateFrontierFromRay(sx, sz, Math.cos(ang), Math.sin(ang), dists[ri]);
        }
      }

      const fanAttr = item.fanMesh.geometry.attributes.position;
      const fArr = fanAttr.array;
      for (let s = 0; s < segs; s++) {
        const u0 = 1 - 2 * (s / segs);
        const u1 = 1 - 2 * ((s + 1) / segs);
        const o0x = ox + latX * sensorHalfW * u0;
        const o0z = oz + latZ * sensorHalfW * u0;
        const o1x = ox + latX * sensorHalfW * u1;
        const o1z = oz + latZ * sensorHalfW * u1;
        const off = s * 18;
        // Triangle 1: o0, pts[s], pts[s+1]
        fArr[off] = o0x; fArr[off + 1] = oy; fArr[off + 2] = o0z;
        fArr[off + 3] = pts[s][0]; fArr[off + 4] = oy; fArr[off + 5] = pts[s][1];
        fArr[off + 6] = pts[s + 1][0]; fArr[off + 7] = oy; fArr[off + 8] = pts[s + 1][1];
        // Triangle 2: o0, pts[s+1], o1
        fArr[off + 9] = o0x; fArr[off + 10] = oy; fArr[off + 11] = o0z;
        fArr[off + 12] = pts[s + 1][0]; fArr[off + 13] = oy; fArr[off + 14] = pts[s + 1][1];
        fArr[off + 15] = o1x; fArr[off + 16] = oy; fArr[off + 17] = o1z;
      }
      fanAttr.needsUpdate = true;

      // Yellow configured threshold zone inside the sensor cone
      const thAttr = item.threshMesh.geometry.attributes.position;
      const thArr = thAttr.array;
      const thArcAttr = item.threshArcMesh.geometry.attributes.position;
      const thArcArr = thArcAttr.array;
      for (let s = 0; s < segs; s++) {
        const u0 = 1 - 2 * (s / segs);
        const u1 = 1 - 2 * ((s + 1) / segs);
        const o0x = ox + latX * sensorHalfW * u0;
        const o0z = oz + latZ * sensorHalfW * u0;
        const o1x = ox + latX * sensorHalfW * u1;
        const o1z = oz + latZ * sensorHalfW * u1;
        const off = s * 18;
        thArr[off] = o0x; thArr[off + 1] = oy + 0.002; thArr[off + 2] = o0z;
        thArr[off + 3] = tPts[s][0]; thArr[off + 4] = oy + 0.002; thArr[off + 5] = tPts[s][1];
        thArr[off + 6] = tPts[s + 1][0]; thArr[off + 7] = oy + 0.002; thArr[off + 8] = tPts[s + 1][1];
        thArr[off + 9] = o0x; thArr[off + 10] = oy + 0.002; thArr[off + 11] = o0z;
        thArr[off + 12] = tPts[s + 1][0]; thArr[off + 13] = oy + 0.002; thArr[off + 14] = tPts[s + 1][1];
        thArr[off + 15] = o1x; thArr[off + 16] = oy + 0.002; thArr[off + 17] = o1z;
        writeRibbonQuad(
          thArcArr,
          s * 18,
          tPts[s][0],
          tPts[s][1],
          tPts[s + 1][0],
          tPts[s + 1][1],
          oy + 0.006,
          0.048
        );
      }
      thAttr.needsUpdate = true;
      thArcAttr.needsUpdate = true;

      const hitThresh = centerDist < threshDist;
      item.threshMat.color.setHex(hitThresh ? 0xf97316 : 0xfacc15);
      item.threshMat.opacity = hitThresh ? 0.48 : 0.34;
      item.threshArcMat.color.setHex(hitThresh ? 0xef4444 : 0xeab308);

      const borderAttr = item.borderMesh.geometry.attributes.position;
      const bArr = borderAttr.array;
      const origPlusX = ox + latX * sensorHalfW;
      const origPlusZ = oz + latZ * sensorHalfW;
      const origMinusX = ox - latX * sensorHalfW;
      const origMinusZ = oz - latZ * sensorHalfW;
      writeRibbonQuad(bArr, 0, origPlusX, origPlusZ, pts[0][0], pts[0][1], oy + 0.004, 0.034);
      writeRibbonQuad(bArr, 18, origMinusX, origMinusZ, pts[segs][0], pts[segs][1], oy + 0.004, 0.034);
      for (let s = 0; s < segs; s++) {
        writeRibbonQuad(
          bArr,
          (2 + s) * 18,
          pts[s][0],
          pts[s][1],
          pts[s + 1][0],
          pts[s + 1][1],
          oy + 0.005,
          0.042
        );
      }
      borderAttr.needsUpdate = true;

      const arcMaxDist = Math.min(centerDist, 9.0);
      const txAttr = item.txArcMesh.geometry.attributes.position;
      writeWaveArcStream(
        txAttr.array,
        0,
        ox,
        oz,
        fx,
        fz,
        latX,
        latZ,
        oy + 0.008,
        arcMaxDist,
        wavePhase,
        false,
        item.arcCount,
        item.arcSegs
      );
      txAttr.needsUpdate = true;

      const rxAttr = item.rxArcMesh.geometry.attributes.position;
      writeWaveArcStream(
        rxAttr.array,
        0,
        ox,
        oz,
        fx,
        fz,
        latX,
        latZ,
        oy + 0.008,
        arcMaxDist,
        wavePhase,
        true,
        item.arcCount,
        item.arcSegs
      );
      rxAttr.needsUpdate = true;

      const midIdx = Math.floor(segs / 2);
      item.dot.position.set(pts[midIdx][0], oy + 0.012, pts[midIdx][1]);

      let fillCol = 0x10b981;
      let fillOp = 0.16;
      let edgeCol = 0x22c55e;
      if (centerDist < 2.2) {
        fillCol = 0xef4444;
        fillOp = 0.24;
        edgeCol = 0xf87171;
      } else if (centerDist < 4.2) {
        fillCol = 0xf97316;
        fillOp = 0.20;
        edgeCol = 0xfb923c;
      }
      item.fanMat.color.setHex(fillCol);
      item.fanMat.opacity = fillOp;
      item.borderMat.color.setHex(edgeCol);
      item.dot.material.color.setHex(edgeCol);
    });
    return res;
  }

  function segmentsIntersect2D(ax, az, bx, bz, cx, cz, dx, dz) {
    const ccw = (p1x, p1z, p2x, p2z, p3x, p3z) =>
      (p3z - p1z) * (p2x - p1x) > (p2z - p1z) * (p3x - p1x);
    return (
      ccw(ax, az, cx, cz, dx, dz) !== ccw(bx, bz, cx, cz, dx, dz) &&
      ccw(ax, az, bx, bz, cx, cz) !== ccw(ax, az, bx, bz, dx, dz)
    );
  }

  function resolveArenaWallCollision(prevX, prevZ, nextX, nextZ, yaw = 0) {
    // Oriented 5-circle hitbox covering front HC-SR04 nose, side sensors, tires & rear deck
    const hitCircles = [
      [-2.45, 0.0, 1.42],   // Front HC-SR04 & nose
      [-2.05, -1.05, 1.18], // Left angled HC-SR04
      [-2.05, 1.05, 1.18],  // Right angled HC-SR04
      [0.0, 0.0, 2.52],     // Center & outer wheels
      [1.65, 0.0, 1.72],    // Rear acrylic deck & L298N
    ];

    let x = nextX;
    let z = nextZ;

    // Anti-tunneling: if center step crossed any wall segment, revert to prevX/prevZ before pushing out
    for (let i = 0; i < liveArenaWalls.length; i++) {
      const [x1, z1, x2, z2] = liveArenaWalls[i];
      if (segmentsIntersect2D(prevX, prevZ, nextX, nextZ, x1, z1, x2, z2)) {
        x = prevX;
        z = prevZ;
        break;
      }
    }

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    for (let iter = 0; iter < 5; iter++) {
      for (let c = 0; c < hitCircles.length; c++) {
        const [lx, lz, r] = hitCircles[c];
        const offX = lx * cosY + lz * sinY;
        const offZ = -lx * sinY + lz * cosY;
        for (let i = 0; i < liveArenaWalls.length; i++) {
          const [x1, z1, x2, z2] = liveArenaWalls[i];
          const hx = x + offX;
          const hz = z + offZ;
          const sx = x2 - x1;
          const sz = z2 - z1;
          const lenSq = sx * sx + sz * sz;
          const t = lenSq > 1e-6 ? THREE.MathUtils.clamp(((hx - x1) * sx + (hz - z1) * sz) / lenSq, 0, 1) : 0;
          const cx = x1 + sx * t;
          const cz = z1 + sz * t;
          const dx = hx - cx;
          const dz = hz - cz;
          const d = Math.hypot(dx, dz);
          if (d < r) {
            const push = r - d;
            if (d > 1e-4) {
              x += (dx / d) * push;
              z += (dz / d) * push;
            } else {
              const pdx = prevX - cx;
              const pdz = prevZ - cz;
              const pd = Math.hypot(pdx, pdz);
              if (pd > 1e-4) {
                x += (pdx / pd) * push;
                z += (pdz / pd) * push;
              } else {
                z += push;
              }
            }
          }
        }
      }
    }

    // Strict outer arena clamp for all hitbox circles
    let minOffX = 0;
    let maxOffX = 0;
    let minOffZ = 0;
    let maxOffZ = 0;
    for (let c = 0; c < hitCircles.length; c++) {
      const [lx, lz, r] = hitCircles[c];
      const offX = lx * cosY + lz * sinY;
      const offZ = -lx * sinY + lz * cosY;
      if (offX - r < minOffX) minOffX = offX - r;
      if (offX + r > maxOffX) maxOffX = offX + r;
      if (offZ - r < minOffZ) minOffZ = offZ - r;
      if (offZ + r > maxOffZ) maxOffZ = offZ + r;
    }
    x = THREE.MathUtils.clamp(x, -16.0 - minOffX, 16.0 - maxOffX);
    z = THREE.MathUtils.clamp(z, -12.0 - minOffZ, 12.0 - maxOffZ);
    return { x, z };
  }

  function syncCameraToSpherical() {
    const sinP = Math.sin(camState.phi);
    camera.position.set(
      camState.target.x + camState.radius * sinP * Math.cos(camState.theta),
      camState.target.y + camState.radius * Math.cos(camState.phi),
      camState.target.z + camState.radius * sinP * Math.sin(camState.theta)
    );
    camera.lookAt(camState.target);
  }

  function poseToSpherical(posArr, targetArr) {
    const t = new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]);
    const p = new THREE.Vector3(posArr[0], posArr[1], posArr[2]).sub(t);
    const radius = p.length();
    const phi = Math.acos(THREE.MathUtils.clamp(p.y / radius, -0.99, 0.99));
    const theta = Math.atan2(p.z, p.x);
    return { theta, phi, radius, target: t };
  }

  function flyToPose(pose) {
    if (!pose) return;
    const sph = poseToSpherical(pose.pos, pose.target);
    camState.goalTheta = sph.theta;
    camState.goalPhi = sph.phi;
    camState.goalRadius = sph.radius;
    camState.goalTarget.copy(sph.target);
    camState.flying = true;
  }

  // Raycast skips faded/ghosted upper-layer meshes when looking through to focused Deck 1 components
  function pickAtPointer() {
    raycaster.setFromCamera(pointerNdc, camera);
    const wireHits = raycaster.intersectObjects(wireHitMeshes, false).filter((h) => {
      const entry = wireEntries.find((w) => w.id === h.object.userData.wireId);
      return entry && entry.mat.opacity > 0.25;
    });
    const allSolidHits = raycaster.intersectObjects(solidPickMeshes, false);
    const clearSolidHits = allSolidHits.filter((h) => h.object.material && h.object.material.opacity > 0.25);
    const solidHits = focusedModuleId ? clearSolidHits : (clearSolidHits.length > 0 ? clearSolidHits : allSolidHits);

    const wDist = wireHits.length > 0 ? wireHits[0].distance : Infinity;
    const sDist = solidHits.length > 0 ? solidHits[0].distance : Infinity;

    if (wDist < Infinity && wDist <= sDist + 0.03) {
      return { type: "wire", wireId: wireHits[0].object.userData.wireId, moduleId: null, partObj: null };
    }
    if (sDist < Infinity) {
      const obj = solidHits[0].object;
      return { type: "module", wireId: null, moduleId: obj.userData.moduleId, partObj: obj.userData.partObj || obj };
    }
    const deckHits = raycaster.intersectObjects(deckMeshes, false).filter((h) => h.object.material && h.object.material.opacity > 0.22);
    if (deckHits.length > 0) {
      const obj = deckHits[0].object;
      return { type: "module", wireId: null, moduleId: obj.userData.moduleId, partObj: obj.userData.partObj || obj };
    }
    return { type: null, wireId: null, moduleId: null, partObj: null };
  }

  function panCameraByPixels(dx, dy, domEl) {
    if (!camera) return;
    camera.updateMatrixWorld();
    const h = Math.max(1, domEl.clientHeight || 420);
    const scale = (2 * camState.radius * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))) / h;
    panRightVec.setFromMatrixColumn(camera.matrixWorld, 0);
    panUpVec.setFromMatrixColumn(camera.matrixWorld, 1);
    camState.target.addScaledVector(panRightVec, -dx * scale);
    camState.target.addScaledVector(panUpVec, dy * scale);
    camState.target.x = THREE.MathUtils.clamp(camState.target.x, -22.0, 22.0);
    camState.target.y = THREE.MathUtils.clamp(camState.target.y, -1.5, 4.5);
    camState.target.z = THREE.MathUtils.clamp(camState.target.z, -22.0, 22.0);
    camState.goalTarget.copy(camState.target);
  }

  function bindPointerEvents(domEl) {
    domEl.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    domEl.addEventListener("pointerdown", (e) => {
      if (![0, 1, 2].includes(e.button)) return;
      const wantPan = e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey);
      dragMode = wantPan ? "pan" : "rotate";
      isDragging = true;
      dragMoved = false;
      camState.flying = false;
      prevPtr = { x: e.clientX, y: e.clientY };
      domEl.style.cursor = dragMode === "pan" ? "move" : "grabbing";
      domEl.setPointerCapture(e.pointerId);
    });

    domEl.addEventListener("pointermove", (e) => {
      const rect = domEl.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevPtr.x;
        const dy = e.clientY - prevPtr.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
        if (dragMode === "pan") {
          panCameraByPixels(dx, dy, domEl);
        } else {
          camState.theta += dx * 0.008;
          camState.phi = THREE.MathUtils.clamp(camState.phi - dy * 0.008, 0.25, 1.44);
        }
        prevPtr = { x: e.clientX, y: e.clientY };
        return;
      }

      const pick = pickAtPointer();
      hoveredWireId = pick.type === "wire" ? pick.wireId : null;
      hoveredModuleId = pick.type === "module" ? pick.moduleId : null;
      hoveredPartObj = pick.type === "module" ? pick.partObj : null;
      domEl.style.cursor = hoveredWireId || hoveredModuleId ? "pointer" : "grab";
      if (hoveredWireId && onHoverWireCb) {
        if (onHoverCb) onHoverCb(null, null);
        onHoverWireCb(hoveredWireId, e);
      } else {
        if (onHoverWireCb) onHoverWireCb(null, null);
        if (onHoverCb) onHoverCb(hoveredModuleId, e);
      }
    });

    domEl.addEventListener("pointerup", (e) => {
      if (isDragging && !dragMoved && dragMode === "rotate" && e.button === 0) {
        const rect = domEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        const pick = pickAtPointer();
        if (pick.type === "wire" && onSelectWireCb) {
          onSelectWireCb(pick.wireId);
        } else if (pick.type === "module" && onSelectCb) {
          onSelectCb(pick.moduleId);
        } else if (onClearCb) {
          onClearCb();
        }
      }
      isDragging = false;
      dragMode = null;
      domEl.style.cursor = hoveredWireId || hoveredModuleId ? "pointer" : "grab";
      if (domEl.hasPointerCapture && domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
    });

    domEl.addEventListener("pointercancel", (e) => {
      isDragging = false;
      dragMode = null;
      domEl.style.cursor = "grab";
      if (domEl.hasPointerCapture && domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
    });

    domEl.addEventListener("pointerleave", () => {
      if (!isDragging) {
        dragMode = null;
      }
      hoveredModuleId = null;
      hoveredPartObj = null;
      hoveredWireId = null;
      if (onHoverCb) onHoverCb(null, null);
      if (onHoverWireCb) onHoverWireCb(null, null);
    });

    domEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        camState.flying = false;
        camState.radius = THREE.MathUtils.clamp(camState.radius + e.deltaY * 0.006, 3.0, 36.0);
      },
      { passive: false }
    );
  }

  function resize() {
    if (!containerEl || !renderer || !camera) return;
    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 420;
    const aspect = w / h;
    camera.fov = aspect < 1.15 ? 46 : 36;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function computeRecordTargetFactor(rec) {
    // 1. If a single wire is selected, highlight its two endpoint modules slightly more, dim others strongly
    if (selectedWireId) {
      const wSpec = (window.MAZEBOT_WIRES || []).find((w) => w.id === selectedWireId);
      if (wSpec) {
        const endGrps = [wSpec.start.group, wSpec.end.group];
        const mapGroupToMod = { arduino: "arduino", l298n: "l298n", batt: "power", bb: "power", usFront: "ultrasonic", usLeft: "ultrasonic", usRight: "ultrasonic", motorL: "mechanics", motorR: "mechanics" };
        const endMods = endGrps.map((g) => mapGroupToMod[g]);
        if (rec.isDeck1 || rec.isDeck2) return 0.14;
        if (endMods.includes(rec.moduleId)) {
          // If wire touches Deck 1 battery/L298N, still fade Deck 2 Breadboard/Uno unless it's also an endpoint
          if (rec.subTag === "breadboard" && !endGrps.includes("bb")) return 0.10;
          if (rec.subTag === "battery" && !endGrps.includes("batt")) return 0.10;
          return 0.78;
        }
        return 0.12;
      }
    }

    // 2. Overview mode (no isolated module) -> full clarity
    if (!focusedModuleId) return 1.0;

    // 3. Maze mode shows whole robot with maze walls
    if (focusedModuleId === "maze") {
      if (rec.isDeck2) return 0.35;
      return 1.0;
    }

    // 4. Deck 1 component focused -> aggressively fade Deck 2 (Upper Mica, Uno, Breadboard) to see clearly underneath!
    const isDeck1Target =
      focusedModuleId === "l298n" ||
      focusedModuleId === "ultrasonic" ||
      (focusedModuleId === "power" && (focusedSubpartId === "cells" || focusedSubpartId === "holder"));

    if (isDeck1Target) {
      if (rec.isDeck2) return 0.05;
      if (rec.moduleId === "arduino") return 0.07;
      if (rec.subTag === "breadboard") return 0.07;
    }

    if (rec.moduleId === focusedModuleId) {
      if (focusedModuleId === "power" && focusedSubpartId === "breadboard" && rec.subTag === "battery") return 0.14;
      if (focusedModuleId === "power" && (focusedSubpartId === "cells" || focusedSubpartId === "holder") && rec.subTag === "breadboard") return 0.07;
      return 1.0;
    }

    if (rec.isDeck2) return 0.09;
    if (rec.isDeck1) return 0.16;
    return 0.10;
  }

  function animate() {
    if (isRenderPaused || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);
    const now = performance.now() * 0.001;
    const dt = Math.min(0.05, Math.max(0.001, now - prevAnimTime));
    prevAnimTime = now;

    if (liveSimMode !== "off" && robotRoot) {
      const rays = cast3DSensorRays(now);
      liveTelemetry.leftCm = Math.round(rays.dL * 10);
      liveTelemetry.frontCm = Math.round(rays.dF * 10);
      liveTelemetry.rightCm = Math.round(rays.dR * 10);
      liveTelemetry.leftOff = Boolean(rays.leftOff);
      liveTelemetry.rightOff = Boolean(rays.rightOff);

      let vLinear = 0;
      let dYaw = 0;
      let diffRatio = 0;

      if (liveSimMode === "auto") {
        if (optimalPathLine) optimalPathLine.visible = liveMazeRule === "optimal";
        const distGoal = Math.hypot(robotRoot.position.x - (-11.5), robotRoot.position.z - (-8.0));
        if (distGoal < 2.4) {
          liveTelemetry.goalReached = true;
          recoverTimer = 0;
          stuckTimer = 0;
          liveTelemetry.action = "🏆 ĐÃ TỚI ĐÍCH!";
        } else {
          liveTelemetry.goalReached = false;

          // A. Anti-Stuck Auto-Reverse Recovery
          if (antiStuckEnabled) {
            if (recoverTimer > 0) {
              recoverTimer -= dt;
              if (recoverTimer > sensorTurnCfg.revDur * 0.44) {
                vLinear = -3.4;
                dYaw = recoverTurnDir * 0.85 * dt;
                diffRatio = recoverTurnDir * 0.4;
                liveTelemetry.action = "↩ Chống kẹt → Đang tự lùi...";
              } else {
                vLinear = 0.0;
                dYaw = recoverTurnDir * 2.4 * dt;
                diffRatio = recoverTurnDir * 0.9;
                liveTelemetry.action = "↻ Chống kẹt → Xoay thoát góc";
              }
            } else {
              const moved = Math.hypot(
                robotRoot.position.x - stuckCheckPos.x,
                robotRoot.position.z - stuckCheckPos.z
              );
              if (rays.dF < 1.9 && Math.min(rays.dL, rays.dR) < 1.9) {
                stuckTimer += dt * 3.0;
              } else if (moved < 0.38) {
                stuckTimer += dt;
              } else {
                stuckTimer = 0;
                stuckCheckPos = { x: robotRoot.position.x, z: robotRoot.position.z };
              }
              if (stuckTimer > sensorTurnCfg.stuckDelay) {
                recoverTimer = sensorTurnCfg.revDur;
                recoverTurnDir = rays.dL >= rays.dR ? -1 : 1;
                stuckTimer = 0;
                stuckCheckPos = { x: robotRoot.position.x, z: robotRoot.position.z };
                vLinear = -3.4;
                dYaw = recoverTurnDir * 0.85 * dt;
                diffRatio = recoverTurnDir * 0.4;
                liveTelemetry.action = "↩ Chống kẹt → Kích hoạt tự lùi";
              }
            }
          }

          // B. Normal Auto-Drive algorithms (when not reversing to unstick)
          if (!antiStuckEnabled || recoverTimer <= 0) {
            if (liveMazeRule === "optimal" && frontierMap) {
              markRobotFreeInMap(robotRoot.position.x, robotRoot.position.z);
              const lastPt = exploredTrailPts[exploredTrailPts.length - 1];
              if (!lastPt || Math.hypot(robotRoot.position.x - lastPt.x, robotRoot.position.z - lastPt.z) > 0.65) {
                exploredTrailPts.push(new THREE.Vector3(robotRoot.position.x, 0.08, robotRoot.position.z));
                if (exploredTrailPts.length > 260) exploredTrailPts.shift();
                if (optimalPathLine && exploredTrailPts.length >= 2) {
                  optimalPathLine.geometry.setFromPoints(exploredTrailPts);
                  optimalPathLine.computeLineDistances();
                }
              }

              const fr = findNearestFrontierWaypoint(robotRoot.position.x, robotRoot.position.z);
              if (rays.dF < sensorTurnCfg.front * 0.65 || rays.dL < sensorTurnCfg.left * 0.65 || rays.dR < sensorTurnCfg.right * 0.65) {
                const turnDir = rays.dL >= rays.dR ? -1 : 1;
                dYaw = turnDir * 2.1 * dt;
                vLinear = rays.dF < sensorTurnCfg.front * 0.55 ? 0.0 : 0.9;
                diffRatio = turnDir * 0.9;
                liveTelemetry.action = `Khám phá mù (Frontier) · Tránh ngưỡng (${fr ? fr.exploredPct : 0}%)`;
              } else if (fr && fr.found) {
                const targetYaw = Math.atan2(fr.tz - robotRoot.position.z, -(fr.tx - robotRoot.position.x));
                let angErr = targetYaw - robotRoot.rotation.y;
                while (angErr > Math.PI) angErr -= Math.PI * 2;
                while (angErr < -Math.PI) angErr += Math.PI * 2;
                dYaw = THREE.MathUtils.clamp(angErr * 3.0, -2.3, 2.3) * dt;
                vLinear = Math.abs(angErr) > 0.72 ? 1.2 : rays.dF < 3.4 ? 2.4 : 4.6;
                diffRatio = THREE.MathUtils.clamp(angErr * 0.75, -0.85, 0.85);
                liveTelemetry.action = `Khám phá mù (Frontier) · Đã quét ${fr.exploredPct}%`;
              } else {
                // Fallback wall-follower when all local frontiers are swept
                const turnDir = rays.dL > rays.dR + 0.4 ? -1 : rays.dR > rays.dL + 0.4 ? 1 : -1;
                if (rays.dF < sensorTurnCfg.front) {
                  dYaw = turnDir * 1.75 * dt;
                  vLinear = 1.0;
                  diffRatio = turnDir * 0.85;
                } else {
                  const err = THREE.MathUtils.clamp(rays.dR - rays.dL, -2.5, 2.5);
                  dYaw = err * 0.45 * dt;
                  vLinear = 4.2;
                  diffRatio = err * 0.14;
                }
                liveTelemetry.action = `Khám phá mù (Frontier) · Đã quét ${fr ? fr.exploredPct : 100}%`;
              }
            } else if (liveMazeRule === "straight") {
              if (rays.dF < sensorTurnCfg.front) {
                const turnDir = rays.dL >= rays.dR ? -1 : 1;
                dYaw = turnDir * 2.0 * dt;
                vLinear = rays.dF < sensorTurnCfg.front * 0.65 ? 0.0 : 1.1;
                diffRatio = turnDir * 0.88;
                liveTelemetry.action = turnDir < 0 ? "Trước < ngưỡng → Rẽ Trái" : "Trước < ngưỡng → Rẽ Phải";
              } else if (rays.dL < sensorTurnCfg.left) {
                dYaw = 1.45 * dt;
                vLinear = 3.4;
                diffRatio = 0.45;
                liveTelemetry.action = "Trái < ngưỡng → Né Phải";
              } else if (rays.dR < sensorTurnCfg.right) {
                dYaw = -1.45 * dt;
                vLinear = 3.4;
                diffRatio = -0.45;
                liveTelemetry.action = "Phải < ngưỡng → Né Trái";
              } else {
                const err = THREE.MathUtils.clamp(rays.dR - rays.dL, -2.5, 2.5);
                dYaw = err * 0.55 * dt;
                vLinear = 4.6;
                diffRatio = err * 0.16;
                liveTelemetry.action = "Bám thẳng giữa hành lang";
              }
            } else if (liveMazeRule === "left") {
              // True single-wall Left follower: uses ONLY Front & Left sensors (Right sensor OFF)
              if (rays.dF < sensorTurnCfg.front) {
                dYaw = 2.15 * dt;
                vLinear = rays.dF < sensorTurnCfg.front * 0.65 ? 0.0 : 1.0;
                diffRatio = 0.88;
                liveTelemetry.action = "Bám Trái: Gặp tường trước → Rẽ Phải";
              } else if (rays.dL > sensorTurnCfg.openSide) {
                dYaw = -1.65 * dt;
                vLinear = 3.1;
                diffRatio = -0.55;
                liveTelemetry.action = "Bám Trái: Trái mở lối → Bám cua Trái";
              } else {
                const target = sensorTurnCfg.left;
                const err = THREE.MathUtils.clamp(rays.dL - target, -2.0, 2.0);
                dYaw = -err * 0.85 * dt;
                vLinear = 4.0;
                diffRatio = -err * 0.22;
                liveTelemetry.action =
                  rays.dL < target * 0.85
                    ? "Bám Trái: Sát tường → Chỉnh Phải"
                    : rays.dL > target * 1.15
                      ? "Bám Trái: Xa tường → Áp sát Trái"
                      : "Bám Trái: Đang bám sát tường Trái";
              }
            } else if (liveMazeRule === "right") {
              // True single-wall Right follower: uses ONLY Front & Right sensors (Left sensor OFF)
              if (rays.dF < sensorTurnCfg.front) {
                dYaw = -2.15 * dt;
                vLinear = rays.dF < sensorTurnCfg.front * 0.65 ? 0.0 : 1.0;
                diffRatio = -0.88;
                liveTelemetry.action = "Bám Phải: Gặp tường trước → Rẽ Trái";
              } else if (rays.dR > sensorTurnCfg.openSide) {
                dYaw = 1.65 * dt;
                vLinear = 3.1;
                diffRatio = 0.55;
                liveTelemetry.action = "Bám Phải: Phải mở lối → Bám cua Phải";
              } else {
                const target = sensorTurnCfg.right;
                const err = THREE.MathUtils.clamp(rays.dR - target, -2.0, 2.0);
                dYaw = err * 0.85 * dt;
                vLinear = 4.0;
                diffRatio = err * 0.22;
                liveTelemetry.action =
                  rays.dR < target * 0.85
                    ? "Bám Phải: Sát tường → Chỉnh Trái"
                    : rays.dR > target * 1.15
                      ? "Bám Phải: Xa tường → Áp sát Phải"
                      : "Bám Phải: Đang bám sát tường Phải";
              }
            } else if (rays.dF < sensorTurnCfg.front) {
              const leftOpen = rays.dL > sensorTurnCfg.openSide;
              const rightOpen = rays.dR > sensorTurnCfg.openSide;
              const turnDir =
                leftOpen && !rightOpen
                  ? -1
                  : rightOpen && !leftOpen
                    ? 1
                    : rays.dL > rays.dR + 0.4
                      ? -1
                      : rays.dR > rays.dL + 0.4
                        ? 1
                        : liveMazeRule === "left"
                          ? -1
                          : 1;
              dYaw = turnDir * 2.0 * dt;
              vLinear = rays.dF < sensorTurnCfg.front * 0.65 ? 0.0 : 1.1;
              diffRatio = turnDir * 0.88;
              liveTelemetry.action = turnDir < 0 ? "Trước < ngưỡng → Rẽ Trái" : "Trước < ngưỡng → Rẽ Phải";
            } else if (rays.dL < sensorTurnCfg.left) {
              dYaw = 1.4 * dt;
              vLinear = 3.2;
              diffRatio = 0.45;
              liveTelemetry.action = "Trái < ngưỡng → Né Phải";
            } else if (rays.dR < sensorTurnCfg.right) {
              dYaw = -1.4 * dt;
              vLinear = 3.2;
              diffRatio = -0.45;
              liveTelemetry.action = "Phải < ngưỡng → Né Trái";
            } else if (liveMazeRule === "left" && rays.dL > sensorTurnCfg.openSide && rays.dF <= sensorTurnCfg.openFront) {
              dYaw = -1.35 * dt;
              vLinear = 3.2;
              diffRatio = -0.45;
              liveTelemetry.action = "Trái > mở lối → Rẽ Trái";
            } else if (liveMazeRule === "right" && rays.dR > sensorTurnCfg.openSide && rays.dF <= sensorTurnCfg.openFront) {
              dYaw = 1.35 * dt;
              vLinear = 3.2;
              diffRatio = 0.45;
              liveTelemetry.action = "Phải > mở lối → Rẽ Phải";
            } else {
              const err = THREE.MathUtils.clamp(rays.dR - rays.dL, -2.5, 2.5);
              dYaw = err * 0.42 * dt;
              vLinear = 4.2;
              diffRatio = err * 0.14;
              liveTelemetry.action =
                rays.dF > sensorTurnCfg.openFront
                  ? "Trước trống (> ngưỡng) → Đi thẳng"
                  : "Bám hành lang → Đi thẳng";
            }
          }
        }
      } else if (liveSimMode === "manual") {
        if (optimalPathLine) optimalPathLine.visible = false;
        vLinear = manualInput.forward * 5.2;
        dYaw = manualInput.turn * 2.1 * dt;
        diffRatio = manualInput.turn * 0.7;
        liveTelemetry.action =
          manualInput.forward > 0
            ? "Đang lái Tiến"
            : manualInput.forward < 0
              ? "Đang lái Lùi"
              : manualInput.turn !== 0
                ? "Xoay tại chỗ"
                : "Chờ lệnh lái (WASD / Mũi tên)";
      }

      robotRoot.rotation.y += dYaw;
      const yaw = robotRoot.rotation.y;
      const stepX = -Math.cos(yaw) * vLinear * dt;
      const stepZ = Math.sin(yaw) * vLinear * dt;
      const nextPos = resolveArenaWallCollision(
        robotRoot.position.x,
        robotRoot.position.z,
        robotRoot.position.x + stepX,
        robotRoot.position.z + stepZ,
        yaw
      );
      const actualDx = nextPos.x - robotRoot.position.x;
      const actualDz = nextPos.z - robotRoot.position.z;
      robotRoot.position.x = nextPos.x;
      robotRoot.position.z = nextPos.z;

      camState.target.x += actualDx;
      camState.target.z += actualDz;
      camState.goalTarget.x += actualDx;
      camState.goalTarget.z += actualDz;

      const baseSpd = vLinear * 38;
      speedL = baseSpd + diffRatio * 120;
      speedR = baseSpd - diffRatio * 120;

      if (onSimTelemetryCb && now - lastTelemetryEmit > 0.08) {
        lastTelemetryEmit = now;
        onSimTelemetryCb({ ...liveTelemetry });
      }
    }

    if (camState.flying) {
      let dTheta = camState.goalTheta - camState.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      camState.theta += dTheta * 0.09;
      camState.phi += (camState.goalPhi - camState.phi) * 0.09;
      camState.radius += (camState.goalRadius - camState.radius) * 0.09;
      camState.target.lerp(camState.goalTarget, 0.09);

      if (
        Math.abs(dTheta) < 0.004 &&
        Math.abs(camState.goalPhi - camState.phi) < 0.004 &&
        Math.abs(camState.goalRadius - camState.radius) < 0.02
      ) {
        camState.flying = false;
      }
    } else if (autoRotate && !isDragging) {
      camState.theta += 0.0035;
    }
    syncCameraToSpherical();

    // Smooth 2-Deck Exploded Interpolation + Live Wire Re-routing
    const targetExp = layerMode === "exploded" ? 1 : 0;
    const prevExp = explodeBlend;
    explodeBlend += (targetExp - explodeBlend) * 0.14;
    if (Math.abs(targetExp - explodeBlend) < 0.001) explodeBlend = targetExp;

    Object.keys(moduleGroups).forEach((id) => {
      const grp = moduleGroups[id];
      const base = moduleBasePos[id];
      const off = moduleExplodeOffset[id];
      if (!grp || !base || !off) return;
      grp.position.copy(base).addScaledVector(off, explodeBlend);
    });

    if (deck2AcrylicMesh) deck2AcrylicMesh.position.y = 1.54 + explodeBlend * 0.91;
    if (breadboardSubGroup) breadboardSubGroup.position.y = 1.56 + explodeBlend * 1.30;
    if (batterySubGroup) batterySubGroup.position.y = 0.62 + explodeBlend * 0.34;
    if (explodeGuidesGroup) explodeGuidesGroup.visible = explodeBlend > 0.05;

    if (wheelLeftGroup && wheelRightGroup) {
      wheelLeftGroup.position.z = -1.56 - explodeBlend * 0.55;
      wheelRightGroup.position.z = 1.56 + explodeBlend * 0.55;
      wheelLeftGroup.rotation.z += speedL * 0.00075;
      wheelRightGroup.rotation.z += speedR * 0.00075;
      if (encoderLeftMesh) encoderLeftMesh.rotation.z = wheelLeftGroup.rotation.z;
      if (encoderRightMesh) encoderRightMesh.rotation.z = wheelRightGroup.rotation.z;
    }

    if (Math.abs(explodeBlend - prevExp) > 0.0002) {
      updateDynamicWires(explodeBlend);
    }

    // Smooth Focus Isolation & Upper-Deck Transparency
    const isXray = layerMode === "xray";
    focusRecords.forEach((rec) => {
      const factor = computeRecordTargetFactor(rec);
      const isFaded = factor < 0.45;
      rec.obj.traverse((child) => {
        if (child.isMesh) child.renderOrder = isFaded ? 1 : 3;
      });
      rec.mats.forEach((m) => {
        let targetOp = m.baseOpacity * factor;
        if (isXray) targetOp = Math.min(targetOp, rec.isDeck1 || rec.isDeck2 ? 0.14 : 0.22);
        m.mat.opacity += (targetOp - m.mat.opacity) * 0.16;
        m.mat.depthWrite = m.mat.opacity > 0.48 && !rec.isDeck1 && !rec.isDeck2;
      });
      rec.edges.forEach((e) => {
        const targetEd = e.baseOpacity * (isFaded ? 0.18 : 1.0);
        e.mat.opacity += (targetEd - e.mat.opacity) * 0.16;
      });
    });

    if (hoverBoxHelper) {
      if (hoveredPartObj && !deckMeshes.includes(hoveredPartObj)) {
        tempBox3.setFromObject(hoveredPartObj).expandByScalar(0.05);
        hoverBoxHelper.box.copy(tempBox3);
        hoverBoxHelper.visible = true;
      } else {
        hoverBoxHelper.visible = false;
      }
    }

    const showWaves = liveSimMode === "off" && (activeModuleId === "ultrasonic" || activeModuleId === "maze" || showObstacleWall);
    if (ultraWaveRig) {
      ultraWaveRig.group.visible = showWaves;
      if (showWaves) {
        const ox = -3.56;
        const oy = 0.98;
        const oz = 0;
        const L =
          showObstacleWall && obstacleWallGroup
            ? Math.max(0.7, Math.min(3.2, -3.56 - obstacleWallGroup.position.x - 0.14))
            : 2.8;
        const spreadZ = 0.44 + L * Math.tan(THREE.MathUtils.degToRad(14));
        const tipX = ox - L;

        const vbAttr = ultraWaveRig.vBorderMesh.geometry.attributes.position;
        writeRibbonQuad(vbAttr.array, 0, -3.54, -0.44, tipX, -spreadZ, oy, 0.032);
        writeRibbonQuad(vbAttr.array, 18, -3.54, 0.44, tipX, spreadZ, oy, 0.032);
        vbAttr.needsUpdate = true;

        const vfAttr = ultraWaveRig.vFillMesh.geometry.attributes.position;
        const vf = vfAttr.array;
        vf[0] = -3.54; vf[1] = oy - 0.002; vf[2] = -0.44;
        vf[3] = tipX; vf[4] = oy - 0.002; vf[5] = -spreadZ;
        vf[6] = tipX; vf[7] = oy - 0.002; vf[8] = spreadZ;
        vf[9] = -3.54; vf[10] = oy - 0.002; vf[11] = -0.44;
        vf[12] = tipX; vf[13] = oy - 0.002; vf[14] = spreadZ;
        vf[15] = -3.54; vf[16] = oy - 0.002; vf[17] = 0.44;
        vfAttr.needsUpdate = true;

        const phase = (now * 0.55) % 1;
        const txAttr = ultraWaveRig.txArcMesh.geometry.attributes.position;
        writeWaveArcStream(
          txAttr.array,
          0,
          ox,
          oz,
          -1,
          0,
          0,
          1,
          oy + 0.005,
          L,
          phase,
          false,
          ultraWaveRig.arcCount,
          ultraWaveRig.arcSegs
        );
        txAttr.needsUpdate = true;

        const rxAttr = ultraWaveRig.rxArcMesh.geometry.attributes.position;
        writeWaveArcStream(
          rxAttr.array,
          0,
          ox,
          oz,
          -1,
          0,
          0,
          1,
          oy + 0.005,
          L,
          phase,
          true,
          ultraWaveRig.arcCount,
          ultraWaveRig.arcSegs
        );
        rxAttr.needsUpdate = true;
      }
    }

    if (jumper5VMesh) {
      const targetY = powerState.jumper5V ? 0.20 : 0.52;
      jumper5VMesh.position.y += (targetY - jumper5VMesh.position.y) * 0.15;
    }
    if (rockerSwitchMesh) {
      rockerSwitchMesh.rotation.x = powerState.batteryOn ? 0.18 : -0.18;
    }
    if (l298PwrLedMesh && l298PwrLedMesh.material) {
      l298PwrLedMesh.material.color.setHex(powerState.batteryOn ? 0xef4444 : 0x451a1a);
      l298PwrLedMesh.material.emissive.setHex(powerState.batteryOn ? 0xef4444 : 0x000000);
      l298PwrLedMesh.material.emissiveIntensity = powerState.batteryOn ? 0.85 : 0.0;
    }
    if (unoLedOnMesh && unoLedOnMesh.material) {
      const unoOn = powerState.batteryOn && powerState.jumper5V;
      unoLedOnMesh.material.color.setHex(unoOn ? 0x22c55e : 0x14532d);
      unoLedOnMesh.material.emissive.setHex(unoOn ? 0x22c55e : 0x000000);
      unoLedOnMesh.material.emissiveIntensity = unoOn ? 0.85 : 0.0;
    }

    const effHoverWireId = hoveredWireId || externalHoveredWireId;
    const pSpeedMult = !powerState.batteryOn ? 0 : isXray ? 1.8 : 0.85;
    pulseItems.forEach((item) => {
      const entry = wireEntries[item.entryIndex];
      const wireBelongsToFocus = !focusedModuleId || entry.spec.moduleId === focusedModuleId || (focusedModuleId === "arduino" && entry.spec.num >= 5);
      const showPulse = powerState.batteryOn && (selectedWireId ? entry.id === selectedWireId : effHoverWireId ? entry.id === effHoverWireId : wireBelongsToFocus);
      item.mesh.visible = showPulse;
      if (showPulse) {
        const t = (now * item.speed * pSpeedMult + item.offset) % 1;
        entry.curve.getPointAt(t, item.mesh.position);
      }
    });

    wireEntries.forEach((w) => {
      const isSelected = selectedWireId === w.id;
      const isHovered = effHoverWireId === w.id;
      const isEmphasized = isSelected || isHovered;
      let targetOpacity = 1.0;
      if (selectedWireId) {
        targetOpacity = isSelected || isHovered ? 1.0 : 0.08;
      } else if (focusedModuleId && focusedModuleId !== "maze") {
        const touchesFocus =
          w.spec.moduleId === focusedModuleId ||
          (focusedModuleId === "arduino" && w.spec.start.group === "arduino") ||
          (focusedModuleId === "arduino" && w.spec.end.group === "arduino") ||
          (focusedModuleId === "l298n" && (w.spec.start.group === "l298n" || w.spec.end.group === "l298n")) ||
          (focusedModuleId === "power" && (w.spec.start.group === "batt" || w.spec.end.group === "batt" || w.spec.start.group === "bb" || w.spec.end.group === "bb"));
        targetOpacity = touchesFocus || isHovered ? 0.96 : 0.08;
      }
      w.mat.opacity += (targetOpacity - w.mat.opacity) * 0.18;
      w.capStart.material.opacity = w.mat.opacity;
      w.capEnd.material.opacity = w.mat.opacity;

      w.boldMesh.visible = isEmphasized;
      w.haloMesh.visible = isEmphasized;
      if (isEmphasized) {
        w.haloMesh.material.opacity = isSelected ? 0.28 + 0.10 * Math.sin(now * 6) : 0.22;
      }
      const capScale = isSelected ? 1.42 : isHovered ? 1.24 : 1.0;
      w.capStart.scale.set(capScale, isEmphasized ? 1.25 : 1.0, capScale);
      w.capEnd.scale.copy(w.capStart.scale);

      if (w.isGnd && !powerState.commonGnd) {
        const blink = Math.sin(now * 8) > 0;
        w.mat.color.setHex(blink ? 0xf59e0b : 0x18181b);
        w.mat.emissive.setHex(blink ? 0xf59e0b : 0x000000);
        w.mat.emissiveIntensity = blink ? 0.9 : 0.1;
      } else {
        w.mat.color.setHex(w.baseColor);
        w.mat.emissive.setHex(w.isGnd ? 0x1e293b : w.baseColor);
        w.mat.emissiveIntensity = isSelected ? 0.85 : isHovered ? 0.7 : isXray ? 0.50 : w.isGnd ? 0.05 : 0.10;
      }
    });

    Object.keys(moduleHighlightMats).forEach((id) => {
      const mats = moduleHighlightMats[id];
      const isHovered = hoveredModuleId === id;
      mats.forEach((mat) => {
        if (mat.emissive) {
          mat.emissive.setHex(isHovered ? 0xcf7b57 : 0x000000);
          mat.emissiveIntensity = isHovered ? 0.18 : 0.0;
        }
      });
    });

    renderer.render(scene, camera);

    if (onProjectCb && activeModuleId && subpartsDataByModule[activeModuleId]) {
      const w = containerEl.clientWidth;
      const h = containerEl.clientHeight;
      const grp = moduleGroups[activeModuleId];
      const modOffset = grp && moduleBasePos[activeModuleId]
        ? grp.position.clone().sub(moduleBasePos[activeModuleId])
        : new THREE.Vector3();

      const projected = subpartsDataByModule[activeModuleId].map((sp) => {
        let extraY = 0;
        if (explodeBlend > 0 && activeModuleId === "power") {
          extraY = explodeBlend * (sp.id === "breadboard" ? 1.30 : sp.id === "gnd" ? 0.55 : 0.34);
        }
        if (explodeBlend > 0 && activeModuleId === "mechanics" && sp.id === "chassis") {
          extraY = explodeBlend * 0.91;
        }
        const worldPos = new THREE.Vector3(sp.pos3d[0], sp.pos3d[1] + extraY, sp.pos3d[2]).add(modOffset);
        if (robotRoot) {
          robotRoot.updateMatrixWorld();
          worldPos.applyMatrix4(robotRoot.matrixWorld);
        }
        const ndc = worldPos.project(camera);
        return {
          id: sp.id,
          num: sp.num,
          x: (ndc.x * 0.5 + 0.5) * w,
          y: (-ndc.y * 0.5 + 0.5) * h,
          visible: ndc.z >= -1 && ndc.z <= 1
        };
      });
      onProjectCb(projected);
    }

    if (onProjectWireCb) {
      const pinWireId = selectedWireId || effHoverWireId;
      const entry = pinWireId ? wireEntries.find((w) => w.id === pinWireId) : null;
      if (entry && robotRoot) {
        const w = containerEl.clientWidth;
        const h = containerEl.clientHeight;
        robotRoot.updateMatrixWorld();
        const projectLocal = (pt) => {
          const wp = pt.clone().applyMatrix4(robotRoot.matrixWorld);
          const ndc = wp.project(camera);
          return {
            x: (ndc.x * 0.5 + 0.5) * w,
            y: (-ndc.y * 0.5 + 0.5) * h,
            visible: ndc.z >= -1 && ndc.z <= 1
          };
        };
        const midProj = projectLocal(entry.curve.getPointAt(0.5));
        const startProj = projectLocal(entry.pStart.clone().addScaledVector(entry.nStart, 0.16));
        const endProj = projectLocal(entry.pEnd.clone().addScaledVector(entry.nEnd, 0.16));
        onProjectWireCb({
          wireId: entry.id,
          isSelected: selectedWireId === entry.id,
          x: midProj.x,
          y: midProj.y,
          visible: midProj.visible,
          startPin: startProj,
          endPin: endProj
        });
      } else {
        onProjectWireCb(null);
      }
    }
  }

  function init(container, callbacks) {
    containerEl = container;
    onSelectCb = callbacks.onSelect;
    onHoverCb = callbacks.onHover;
    onProjectCb = callbacks.onProjectHotspots;
    onSelectWireCb = callbacks.onSelectWire;
    onHoverWireCb = callbacks.onHoverWire;
    onProjectWireCb = callbacks.onProjectWirePoint;
    onClearCb = callbacks.onClearSelection || null;
    onSimTelemetryCb = callbacks.onSimTelemetry || null;

    if (window.MAZEBOT_DATA) {
      window.MAZEBOT_DATA.modules.forEach((m) => {
        subpartsDataByModule[m.id] = m.subparts || [];
      });
    }

    scene = new THREE.Scene();
    robotRoot = new THREE.Group();
    scene.add(robotRoot);

    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 420;
    camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 160);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    containerEl.innerHTML = "";
    renderer.domElement.className = "webgl-canvas";
    containerEl.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xfff8f0, 0x7a6353, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf3, 0.95);
    keyLight.position.set(-6, 12, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 26;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffdfc4, 0.45);
    rimLight.position.set(7, 5, -6);
    scene.add(rimLight);

    buildFloor();
    buildMechanics();
    buildUltrasonic();
    buildL298N();
    buildPower();
    buildArduino();
    buildWiringAndPulses();
    buildMazeProps();
    buildExplodeGuides();
    buildLiveArena();

    hoverBoxHelper = new THREE.Box3Helper(new THREE.Box3(), 0xcf7b57);
    hoverBoxHelper.visible = false;
    scene.add(hoverBoxHelper);

    bindPointerEvents(renderer.domElement);
    window.addEventListener("resize", resize);
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(containerEl);
    }

    if (window.MAZEBOT_DATA && window.MAZEBOT_DATA.overviewCamera) {
      const sph = poseToSpherical(window.MAZEBOT_DATA.overviewCamera.pos, window.MAZEBOT_DATA.overviewCamera.target);
      camState.theta = sph.theta;
      camState.phi = sph.phi;
      camState.radius = sph.radius;
      camState.target.copy(sph.target);
    }
    syncCameraToSpherical();

    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        } else if (!isRenderPaused && !rafId && renderer) {
          prevAnimTime = performance.now() * 0.001;
          animate();
        }
      });
    }

    if (rafId) cancelAnimationFrame(rafId);
    animate();
  }

  function setActiveModule(modId, shouldFly = true, isolate = true) {
    activeModuleId = modId;
    if (isolate) focusedModuleId = modId;
    if (mazePropsGroup) mazePropsGroup.visible = modId === "maze";
    if (obstacleWallGroup && modId !== "ultrasonic") {
      obstacleWallGroup.visible = false;
      showObstacleWall = false;
    }
    if (shouldFly && window.MAZEBOT_DATA) {
      const mod = window.MAZEBOT_DATA.modules.find((m) => m.id === modId);
      if (mod && mod.cameraPose) flyToPose(mod.cameraPose);
    }
  }

  function setFocusedSubpart(subId) {
    focusedSubpartId = subId || null;
  }

  function clearFocus() {
    focusedModuleId = null;
    focusedSubpartId = null;
    selectedWireId = null;
  }

  function resetOverview() {
    clearFocus();
    if (window.MAZEBOT_DATA && window.MAZEBOT_DATA.overviewCamera) {
      flyToPose(window.MAZEBOT_DATA.overviewCamera);
    }
  }

  function setLayerMode(mode) {
    layerMode = mode;
  }

  function setWheelMotion(left, right) {
    speedL = left;
    speedR = right;
  }

  function setLedState(isOn) {
    if (ledPin11Mesh && ledPin11Halo) {
      ledPin11Mesh.material.color.setHex(isOn ? 0xfacc15 : 0x475569);
      ledPin11Mesh.material.emissive.setHex(isOn ? 0xfacc15 : 0x000000);
      ledPin11Mesh.material.emissiveIntensity = isOn ? 0.95 : 0;
      ledPin11Halo.material.opacity = isOn ? 0.48 : 0;
    }
  }

  function setObstacleDistance(cm) {
    showObstacleWall = cm !== null && cm <= 400;
    if (obstacleWallGroup) {
      obstacleWallGroup.visible = showObstacleWall;
      if (showObstacleWall) {
        const norm = THREE.MathUtils.clamp((cm - 2) / 398, 0, 1);
        const worldX = -3.85 - norm * 2.65;
        obstacleWallGroup.position.x = worldX;
      }
    }
  }

  function setPowerState(nextState) {
    Object.assign(powerState, nextState);
  }

  function setAutoRotate(enabled) {
    autoRotate = enabled;
  }

  function setTheme(theme) {
    if (floorGridHelper) {
      floorGridHelper.material.opacity = theme === "dark" ? 0.14 : 0.22;
    }
  }

  function selectWire(wireId) {
    selectedWireId = wireId || null;
  }

  function setHoveredWire(wireId) {
    externalHoveredWireId = wireId || null;
  }

  function resetLiveSimPose() {
    if (!robotRoot) return;
    robotRoot.position.set(11.5, 0, 8.0);
    robotRoot.rotation.set(0, 0, 0);
    stuckTimer = 0;
    recoverTimer = 0;
    stuckCheckPos = { x: 11.5, z: 8.0 };
    resetFrontierMap();
    liveTelemetry.goalReached = false;
    liveTelemetry.action = liveSimMode === "manual" ? "Chờ lệnh lái (WASD / Mũi tên)" : "Đang xuất phát từ START...";
    if (liveSimMode !== "off") {
      flyToPose({ pos: [20.5, 13.5, 16.5], target: [11.5, 0.9, 8.0] });
    }
  }

  function setAntiStuck(enabled) {
    antiStuckEnabled = Boolean(enabled);
    if (!antiStuckEnabled) {
      recoverTimer = 0;
      stuckTimer = 0;
    }
  }

  function setSensorThresholds(cfg = {}) {
    if (typeof cfg.leftCm === "number") sensorTurnCfg.left = THREE.MathUtils.clamp(cfg.leftCm / 10, 1.5, 9.0);
    if (typeof cfg.frontCm === "number") sensorTurnCfg.front = THREE.MathUtils.clamp(cfg.frontCm / 10, 1.5, 9.0);
    if (typeof cfg.rightCm === "number") sensorTurnCfg.right = THREE.MathUtils.clamp(cfg.rightCm / 10, 1.5, 9.0);
    if (typeof cfg.left === "number") sensorTurnCfg.left = THREE.MathUtils.clamp(cfg.left, 1.5, 9.0);
    if (typeof cfg.front === "number") sensorTurnCfg.front = THREE.MathUtils.clamp(cfg.front, 1.5, 9.0);
    if (typeof cfg.right === "number") sensorTurnCfg.right = THREE.MathUtils.clamp(cfg.right, 1.5, 9.0);
    if (typeof cfg.openFrontCm === "number" && Number.isFinite(cfg.openFrontCm)) {
      sensorTurnCfg.openFront = THREE.MathUtils.clamp(cfg.openFrontCm / 10, 3.5, 15.0);
    }
    if (typeof cfg.openSideCm === "number" && Number.isFinite(cfg.openSideCm)) {
      sensorTurnCfg.openSide = THREE.MathUtils.clamp(cfg.openSideCm / 10, 3.5, 13.0);
    }
    if (typeof cfg.stuckDelay === "number" && Number.isFinite(cfg.stuckDelay)) {
      sensorTurnCfg.stuckDelay = THREE.MathUtils.clamp(cfg.stuckDelay, 0.3, 3.0);
    }
    if (typeof cfg.revDur === "number" && Number.isFinite(cfg.revDur)) {
      sensorTurnCfg.revDur = THREE.MathUtils.clamp(cfg.revDur, 0.4, 2.5);
    }
    if (typeof cfg.timeoutMs === "number" && Number.isFinite(cfg.timeoutMs)) {
      sensorTurnCfg.timeoutMs = THREE.MathUtils.clamp(cfg.timeoutMs, 4, 38);
      sensorTurnCfg.maxRange = THREE.MathUtils.clamp((sensorTurnCfg.timeoutMs / 24) * 18.0, 2.5, 18.0);
    }
  }

  function setLiveSimMode(mode, opts = {}) {
    const prevMode = liveSimMode;
    liveSimMode = mode || "off";
    if (opts.rule) liveMazeRule = opts.rule;
    if (typeof opts.antiStuck === "boolean") setAntiStuck(opts.antiStuck);
    if (optimalPathLine) {
      optimalPathLine.visible = liveSimMode === "auto" && liveMazeRule === "optimal";
    }
    if (liveSimMode !== "off") {
      clearFocus();
      layerMode = "assembly";
      autoRotate = false;
      if (mazePropsGroup) mazePropsGroup.visible = false;
      if (obstacleWallGroup) {
        obstacleWallGroup.visible = false;
        showObstacleWall = false;
      }
      if (liveArenaGroup) liveArenaGroup.visible = true;
      if (prevMode === "off" || opts.reset) {
        resetLiveSimPose();
      }
      if (liveSimMode === "auto") {
        liveTelemetry.goalReached = false;
      }
    } else {
      if (liveArenaGroup) liveArenaGroup.visible = false;
      manualInput = { forward: 0, turn: 0 };
      speedL = 0;
      speedR = 0;
      if (robotRoot) {
        robotRoot.position.set(0, 0, 0);
        robotRoot.rotation.set(0, 0, 0);
      }
      resetOverview();
    }
  }

  function setManualDrive(forward, turn) {
    manualInput.forward = THREE.MathUtils.clamp(forward || 0, -1, 1);
    manualInput.turn = THREE.MathUtils.clamp(turn || 0, -1, 1);
  }

  function getLiveSimState() {
    return {
      mode: liveSimMode,
      rule: liveMazeRule,
      antiStuck: antiStuckEnabled,
      recovering: recoverTimer > 0,
      sensorTurnCfg: {
        leftCm: Math.round(sensorTurnCfg.left * 10),
        frontCm: Math.round(sensorTurnCfg.front * 10),
        rightCm: Math.round(sensorTurnCfg.right * 10),
        openFrontCm: Math.round(sensorTurnCfg.openFront * 10),
        openSideCm: Math.round(sensorTurnCfg.openSide * 10),
        stuckDelay: Number(sensorTurnCfg.stuckDelay.toFixed(1)),
        revDur: Number(sensorTurnCfg.revDur.toFixed(1)),
        timeoutMs: Math.round(sensorTurnCfg.timeoutMs),
        maxRange: Number(sensorTurnCfg.maxRange.toFixed(2))
      },
      pos: robotRoot ? [robotRoot.position.x, robotRoot.position.y, robotRoot.position.z] : [0, 0, 0],
      yaw: robotRoot ? robotRoot.rotation.y : 0,
      telemetry: { ...liveTelemetry }
    };
  }

  // Geometry self-audit helper for verification tests
  function auditWiresNoBodyCollisions() {
    const bodyKeys = ["arduino", "l298n", "batt", "bb", "motorL", "motorR", "wheelL", "wheelR"];
    const boxes = {};
    if (robotRoot) robotRoot.updateMatrixWorld();
    bodyKeys.forEach((k) => {
      if (auditBoxes[k]) {
        auditBoxes[k].updateMatrixWorld();
        const b = new THREE.Box3().setFromObject(auditBoxes[k]);
        b.expandByScalar(-0.08); // Ignore outer connector/pin margin
        boxes[k] = b;
      }
    });
    const violations = [];
    wireEntries.forEach((w) => {
      for (let i = 5; i <= 25; i++) {
        const pt = w.curve.getPointAt(i / 30);
        if (robotRoot) pt.applyMatrix4(robotRoot.matrixWorld);
        for (const k of bodyKeys) {
          if (boxes[k] && boxes[k].containsPoint(pt)) {
            violations.push({ wire: w.id, body: k, pt: [pt.x, pt.y, pt.z] });
            break;
          }
        }
      }
    });
    return violations;
  }

  function setPaused(paused) {
    isRenderPaused = Boolean(paused);
    if (isRenderPaused) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!document.hidden && !rafId && renderer) {
      prevAnimTime = performance.now() * 0.001;
      animate();
    }
  }

  function getDebugSnapshot() {
    return {
      wireCount: wireEntries.length,
      focusedModuleId,
      focusedSubpartId,
      selectedWireId,
      liveSimMode,
      isRenderPaused,
      boldWireVisible: wireEntries.some((w) => w.boldMesh && w.boldMesh.visible),
      deck2Opacity: deck2AcrylicMesh ? deck2AcrylicMesh.material.opacity : 1,
      unoOpacity: auditBoxes.arduino ? auditBoxes.arduino.children[0].material.opacity : 1,
      camTarget: [camState.target.x, camState.target.y, camState.target.z],
      camAngles: [camState.theta, camState.phi, camState.radius]
    };
  }

  return {
    init,
    resize,
    setActiveModule,
    setFocusedSubpart,
    clearFocus,
    resetOverview,
    setLayerMode,
    setWheelMotion,
    setLedState,
    setObstacleDistance,
    setPowerState,
    setAutoRotate,
    setPaused,
    setTheme,
    selectWire,
    setHoveredWire,
    setLiveSimMode,
    setAntiStuck,
    setSensorThresholds,
    setManualDrive,
    resetLiveSimPose,
    getLiveSimState,
    auditWiresNoBodyCollisions,
    getDebugSnapshot
  };
})();
