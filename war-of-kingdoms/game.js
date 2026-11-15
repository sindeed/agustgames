import * as THREE from "./vendor/three.module.js";

(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const canvas = $("#game");
  const shell = $("#game-shell");
  if (!canvas || !shell) return;

  const ui = {
    menu: $("#menu-screen"),
    start: $("#start-btn"),
    hud: $("#hud"),
    healthValue: $("#health-value"),
    healthFill: $("#health-fill"),
    money: $("#money-value"),
    diamonds: $("#diamond-value"),
    phase: $("#phase-label"),
    clock: $("#clock-value"),
    weapon: $("#weapon-label"),
    followers: $("#followers-value"),
    dragonBoss: $("#dragon-boss-hud"),
    dragonBossFill: $("#dragon-boss-fill"),
    dragonBossText: $("#dragon-boss-text"),
    dragonBossMeter: $("#dragon-boss-meter"),
    upperPhase: $("#upper-phase-hud"),
    upperPhaseLabel: $("#upper-phase-label"),
    journeyHud: $("#journey-hud"),
    journeyDestination: $("#journey-destination"),
    journeyTime: $("#journey-time"),
    journeyState: $("#journey-state"),
    raceHud: $("#race-hud"),
    raceLabel: $("#race-label"),
    raceStatus: $("#race-status"),
    raceCooldown: $("#race-cooldown"),
    prompt: $("#interaction-prompt"),
    toast: $("#toast"),
    map: $("#world-map"),
    mapGrid: $("#map-grid"),
    closeMap: $("#close-map-btn"),
    mapDescription: $("#map-description"),
    mapTip: $("#map-tip"),
    question: $("#question-dialog"),
    questionTitle: $("#question-title"),
    questionText: $("#question-text"),
    questionYes: $("#question-yes"),
    questionNo: $("#question-no"),
    questionThird: $("#question-third"),
    questionBack: $("#question-back"),
    questionActions: $("#question-actions"),
    selection: $("#selection-dialog"),
    selectionTitle: $("#selection-title"),
    selectionCopy: $("#selection-copy"),
    selectionTotal: $("#selection-total"),
    selectionConfirm: $("#selection-confirm"),
    selectionCancel: $("#selection-cancel"),
    shop: $("#shop-dialog"),
    closeShop: $("#close-shop-btn"),
    sellDiamond: $("#sell-diamond-btn"),
    outcome: $("#outcome-dialog"),
    outcomeTitle: $("#outcome-title"),
    outcomeText: $("#outcome-text"),
    outcomeContinue: $("#outcome-continue"),
    pause: $("#pause-dialog"),
    pauseButton: $("#pause-btn"),
    resume: $("#resume-btn"),
    restart: $("#restart-btn"),
    fullscreen: $("#fullscreen-btn"),
    touch: $("#touch-controls"),
    joystick: $("#move-stick"),
    joystickKnob: $("#move-stick-knob"),
    attack: $("#attack-btn"),
    use: $("#use-btn"),
    switchWeapon: $("#switch-btn"),
  };

  const TAU = Math.PI * 2;
  const FIXED_STEP = 1 / 60;
  const DAY_SECONDS = 180;
  const NIGHT_SECONDS = 180;
  const PLAYER_RADIUS = 0.48;
  const EYE_HEIGHT = 1.62;
  const UNIT_TYPES = ["sword", "archer", "cavalry"];
  const UNIT_LABELS = {
    sword: "SVÄRD + SKÖLD",
    archer: "PILBÅGE",
    cavalry: "SPJUT + HÄST",
  };
  const UNIT_PRICES = { sword: 10, archer: 15, cavalry: 20 };
  const COMBAT_RANGES = Object.freeze({
    swordGuard: 2.15,
    cavalrySpear: 3.2,
    kingSword: 3.2,
    archerBow: 13.5,
    kingBow: 34,
    towerArcherBow: 100,
  });
  const MINER_PRICE = 15;
  const MAX_MINERS = 9;
  const MINE_PAYOUT_SECONDS = 30;
  const MINE_INCOME = Object.freeze([0, 3, 5, 10, 13, 15, 20, 23, 25, 30]);
  const MINE_DIAMOND_EVERY_PAYOUTS = 4;
  const SEA_JOURNEY_SECONDS = 18 * 60;
  const SWIM_RACE_COOLDOWN_SECONDS = 30;
  const SWIM_RACE_APPLAUSE_SECONDS = 5;
  const SWIM_RACE_GUARD_SPEED = 3.05;
  const CASTLE_GATE_WIDTH = 6;
  const REAR_DRAWBRIDGE = Object.freeze({ x: 0, z: -20.5, width: 6, length: 14 });
  const ENEMY_MINER_COUNTS = Object.freeze([0, 2, 5, 8, 1, 7, 4]);
  const MINE_WORKER_SPOTS = Object.freeze([
    [-1.8, -41.2], [1.8, -41], [-3.5, -38.8], [3.5, -38.6], [-1.6, -36.8],
    [1.7, -36.5], [-4.8, -34.8], [4.4, -32.8], [0, -33.5],
  ]);
  const MINE_GUARD_SPOTS = Object.freeze([
    [-10.5, -32.5], [10.5, -32.5], [-9, -36.5], [9, -36.5], [-11, -40.5], [11, -40.5],
  ]);
  const INITIAL_SEED = 741928;
  const KINGDOM_COLORS = [0x2f8fff, 0xd94a4a, 0x7e5ce4, 0xe5a72e, 0x31a56c, 0xd85aa8, 0x4f728c];
  const ABANDONED_MAX_GUARDS = 10;
  const ABANDONED_STATUE_HP = 200;
  const ABANDONED_STATUE_RESPAWN_SECONDS = 30;
  const ABANDONED_S_GUARDIAN_RESPAWN_SECONDS = 15;
  const ABANDONED_S_GUARDIAN_ATTACK_SECONDS = 2;
  const ABANDONED_S_GUARDIAN_RANGE = 18;
  const ABANDONED_MONEY_PER_TAKE = 10;
  const ABANDONED_MAX_MONEY_PER_VISIT = 500;
  const ABANDONED_TREASURE_SECONDS = 30;
  const ABANDONED_GUARD_MONEY_PER_SECOND = 10;
  const ABANDONED_STATUE_ATTACK_SECONDS = 3;
  const ABANDONED_LARGE_STATUE_ATTACK_SECONDS = 2;
  const ABANDONED_HEAL_SECONDS = 3;
  const ABANDONED_DRAGON_HP = 1500;
  const ABANDONED_DRAGON_REWARD = 1500;
  const ABANDONED_DRAGON_HAND_SECONDS = 2;
  const ABANDONED_DRAGON_HAND_DAMAGE = 32;
  const ABANDONED_DRAGON_MELEE_RANGE = 5.1;
  const ABANDONED_DRAGON_FIRE_SECONDS = 4.5;
  const ABANDONED_DRAGON_FIRE_WARNING_SECONDS = 0.9;
  const ABANDONED_DRAGON_FIRE_DAMAGE = 24;
  const ABANDONED_DRAGON_FIRE_RADIUS = 3.7;
  const ABANDONED_UPPER_TOWER_ATTACK_SECONDS = 2.8;
  const ABANDONED_UPPER_TOWER_DAMAGE = 5;
  const ABANDONED_UPPER = Object.freeze({
    width: 70,
    depth: 184,
    playerSpawn: Object.freeze({ x: 0, z: 77 }),
    rivalSpawn: Object.freeze({ x: 0, z: -77 }),
    dragon: Object.freeze({ x: 0, z: 0 }),
    playerStairRoomId: "small-28",
    rivalStairRoomId: "small-3",
    groundPlayerStair: Object.freeze({ x: 16.35, z: 84.55 }),
    groundRivalStair: Object.freeze({ x: 16.35, z: -84.55 }),
    upperPlayerStair: Object.freeze({ x: 0, z: 84 }),
    upperRivalStair: Object.freeze({ x: 0, z: -84 }),
    towerPositions: Object.freeze([
      Object.freeze({ x: -36, z: -92 }),
      Object.freeze({ x: 36, z: -92 }),
      Object.freeze({ x: -36, z: 92 }),
      Object.freeze({ x: 36, z: 92 }),
    ]),
  });
  const ABANDONED_ARROW_TRAP_DAMAGE = "instant-death";
  const ABANDONED_FRONT_BRIDGE = Object.freeze({
    side: "front",
    x: 0,
    z: 103.5,
    width: 7,
    length: 27,
    gateZ: 90,
    facadeZ: 92,
    insideWaypointZ: 86.4,
    bridgeWaypointZ: 116,
    spawnZ: 144,
    exitZ: 145,
  });
  const ABANDONED_REAR_BRIDGE = Object.freeze({
    side: "rear",
    x: 0,
    z: -103.5,
    width: 7,
    length: 27,
    gateZ: -90,
    facadeZ: -92,
    insideWaypointZ: -86.4,
    bridgeWaypointZ: -116,
    spawnZ: -144,
    exitZ: -145,
  });
  const ABANDONED_DRAWBRIDGES = Object.freeze([ABANDONED_FRONT_BRIDGE, ABANDONED_REAR_BRIDGE]);
  const ABANDONED_TREASURE_ROOM_IDS = Object.freeze(Array.from({ length: 7 }, (_, index) => `large-${index + 1}`));
  const ABANDONED_S_ALCOVES = Object.freeze([
    Object.freeze({ id: "s-rear", name: "S-VAKTENS RUM VID A", x: -15, z: -82, width: 20, depth: 12, doorX: -5, doorZ: -82 }),
    Object.freeze({ id: "s-front", name: "S-VAKTENS RUM VID V", x: -15, z: 82, width: 20, depth: 12, doorX: -5, doorZ: 82 }),
  ]);
  const ABANDONED_ARROW_TRAPS = Object.freeze([
    Object.freeze({ id: "arrow-trap-1", z: -60, direction: 1, fromFrontGuardianRoomId: "large-2", fromRearGuardianRoomId: "large-1" }),
    Object.freeze({ id: "arrow-trap-2", z: -36, direction: -1, fromFrontGuardianRoomId: "large-3", fromRearGuardianRoomId: "large-2" }),
    Object.freeze({ id: "arrow-trap-3", z: -12, direction: 1, fromFrontGuardianRoomId: "large-4", fromRearGuardianRoomId: "large-3" }),
    Object.freeze({ id: "arrow-trap-4", z: 36, direction: -1, fromFrontGuardianRoomId: "large-6", fromRearGuardianRoomId: "large-5" }),
    Object.freeze({ id: "arrow-trap-5", z: 60, direction: 1, fromFrontGuardianRoomId: "large-7", fromRearGuardianRoomId: "large-6" }),
  ]);
  const TREASURE_FOUND_TEXT = "Skattkammaren är här borta!";
  const ABANDONED_CASTLE = Object.freeze({
    id: "abandoned-giant-castle",
    name: "ÖVERGIVNA JÄTTESLOTTET",
    ruler: null,
    inhabited: false,
    sizeEquivalentNormalCastles: 7,
    largeRooms: 7,
    smallRooms: 28,
    roomsTotal: 35,
    explorable: true,
    maxPlayerGuards: ABANDONED_MAX_GUARDS,
    statues: 39,
    roomStatues: 33,
    stairRoomStatues: 0,
    sGuardianStatues: 2,
    statueHp: ABANDONED_STATUE_HP,
    statueRespawnSeconds: ABANDONED_STATUE_RESPAWN_SECONDS,
    sGuardianRespawnSeconds: ABANDONED_S_GUARDIAN_RESPAWN_SECONDS,
    arrowTraps: ABANDONED_ARROW_TRAPS.length,
    arrowTrapDamage: ABANDONED_ARROW_TRAP_DAMAGE,
    arrowTrapRule: "defeat-nearest-large-room-sword-shield-statue-before-crossing",
    treasureCandidateRoomIds: ABANDONED_TREASURE_ROOM_IDS,
    moneyPerTake: ABANDONED_MONEY_PER_TAKE,
    maxMoneyPerVisit: ABANDONED_MAX_MONEY_PER_VISIT,
    guardMoneyPerSecond: ABANDONED_GUARD_MONEY_PER_SECOND,
    treasureSecondsPerVisit: ABANDONED_TREASURE_SECONDS,
    alternativeUpperFloor: true,
    rewardQuestionInActiveTreasureRoom: true,
    rewardOptions: Object.freeze(["money", "dragon"]),
    dragonRouteInitiallyLocked: true,
    dragonHp: ABANDONED_DRAGON_HP,
    dragonReward: ABANDONED_DRAGON_REWARD,
    dragonColor: "green",
    dragonAttackableByPlayerWeapons: Object.freeze(["sword", "bow"]),
    dragonMeleeRange: ABANDONED_DRAGON_MELEE_RANGE,
    dragonFireRange: `>${ABANDONED_DRAGON_MELEE_RANGE}`,
    upperTowerStatues: 4,
    upperTowerStatuesInvulnerable: true,
    statueAttackSeconds: ABANDONED_STATUE_ATTACK_SECONDS,
    smallStatueAttackSeconds: ABANDONED_STATUE_ATTACK_SECONDS,
    largeStatueAttackSeconds: ABANDONED_LARGE_STATUE_ATTACK_SECONDS,
    labyrinth: true,
    rivalKing: true,
    attackable: false,
    stealthable: false,
    mineRaidable: false,
  });
  const ABANDONED_WINGS = Object.freeze([
    { z: -72, side: 1 },
    { z: -48, side: -1 },
    { z: -24, side: 1 },
    { z: 0, side: -1 },
    { z: 24, side: 1 },
    { z: 48, side: -1 },
    { z: 72, side: 1 },
  ]);
  const ABANDONED_ROOMS = Object.freeze(ABANDONED_WINGS.flatMap((wing, wingIndex) => {
    const hallNumber = wingIndex + 1;
    const hallId = `large-${hallNumber}`;
    const hallX = wing.side * 15;
    const firstSmallNumber = wingIndex * 4 + 1;
    const smallRooms = [
      { id: `small-${firstSmallNumber}`, name: `SMÅRUM ${firstSmallNumber}`, x: wing.side * 29, z: wing.z - 4, width: 8, depth: 7.6, position: "outerNorth" },
      { id: `small-${firstSmallNumber + 1}`, name: `SMÅRUM ${firstSmallNumber + 1}`, x: wing.side * 29, z: wing.z + 4, width: 8, depth: 7.6, position: "outerSouth" },
      { id: `small-${firstSmallNumber + 2}`, name: `SMÅRUM ${firstSmallNumber + 2}`, x: hallX, z: wing.z - 11.75, width: 8, depth: 7.5, position: "north" },
      { id: `small-${firstSmallNumber + 3}`, name: `SMÅRUM ${firstSmallNumber + 3}`, x: hallX, z: wing.z + 11.75, width: 8, depth: 7.5, position: "south" },
    ].map((room) => Object.freeze({ ...room, type: "small", wing: hallNumber, connectsTo: [hallId] }));
    const hall = Object.freeze({
      id: hallId,
      name: `SKATTKAMMARRUM ${hallNumber}`,
      type: "large",
      treasureCandidate: true,
      wing: hallNumber,
      side: wing.side,
      x: hallX,
      z: wing.z,
      width: 20,
      depth: 16,
      connectsTo: ["main-corridor", ...smallRooms.map((room) => room.id)],
    });
    return [hall, ...smallRooms];
  }));
  const ABANDONED_DOORS = Object.freeze(ABANDONED_WINGS.flatMap((wing, wingIndex) => {
    const hallNumber = wingIndex + 1;
    const hallId = `large-${hallNumber}`;
    const firstSmallNumber = wingIndex * 4 + 1;
    const hallX = wing.side * 15;
    return [
      Object.freeze({ id: `door-corridor-${hallNumber}`, orientation: "vertical", x: wing.side * 5, z: wing.z, width: 3.4, connects: ["main-corridor", hallId] }),
      Object.freeze({ id: `door-small-${firstSmallNumber}`, orientation: "vertical", x: wing.side * 25, z: wing.z - 4, width: 2.8, connects: [hallId, `small-${firstSmallNumber}`] }),
      Object.freeze({ id: `door-small-${firstSmallNumber + 1}`, orientation: "vertical", x: wing.side * 25, z: wing.z + 4, width: 2.8, connects: [hallId, `small-${firstSmallNumber + 1}`] }),
      Object.freeze({ id: `door-small-${firstSmallNumber + 2}`, orientation: "horizontal", x: hallX, z: wing.z - 8, width: 2.8, connects: [hallId, `small-${firstSmallNumber + 2}`] }),
      Object.freeze({ id: `door-small-${firstSmallNumber + 3}`, orientation: "horizontal", x: hallX, z: wing.z + 8, width: 2.8, connects: [hallId, `small-${firstSmallNumber + 3}`] }),
    ];
  }));
  // The child's new drawing has one long open corridor. Its five thick lines
  // are pressure-triggered arrow traps, so the former slalom walls are gone.
  const ABANDONED_MAZE_BARRIERS = Object.freeze([]);
  const touchDevice = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

  const makeKingdoms = () => Array.from({ length: 7 }, (_, index) => ({
    index,
    player: index === 0,
    towerArchers: index === 0 ? 0 : (index * 3 + 1) % 5,
    miners: ENEMY_MINER_COUNTS[index],
    money: 50,
    mineElapsed: 0,
    defeated: false,
  }));

  const state = {
    screen: "menu",
    scene: "home",
    paused: false,
    pausedModal: null,
    modal: null,
    time: 0,
    phase: "day",
    phaseElapsed: 0,
    day: 1,
    sleeping: 0,
    askedNight: false,
    aiAttackTriggered: false,
    aiAttackAt: 42,
    enemyWar: null,
    enemyWarTriggered: false,
    enemyWarAt: 28,
    money: 50,
    diamonds: 0,
    guards: { sword: 0, archer: 0, cavalry: 0 },
    miners: 0,
    mineElapsed: 0,
    minePayouts: 0,
    towerSlots: [false, false, false, false],
    quickStealth: { sword: 0, archer: 0, cavalry: 0 },
    quickStealthIds: [],
    weapon: "sword",
    player: {
      x: 0,
      y: 0,
      z: 9,
      yaw: 0,
      pitch: 0,
      hp: 100,
      alive: true,
      attackCooldown: 0,
      swing: 0,
      moving: 0,
      abandonedFloor: null,
      abandonedDamagedAt: null,
      abandonedHealSecondsRemaining: 0,
    },
    kingdoms: makeKingdoms(),
    units: [],
    loot: [],
    particles: [],
    battle: null,
    stealth: null,
    mineRaid: null,
    mineDefense: null,
    pendingMineDefense: null,
    loadNotice: "",
    nightMineRaidTriggered: false,
    nightMineRaidAt: 52,
    sleepRaidMessage: "",
    mineTransferId: 0,
    lastMineTransfer: null,
    selection: null,
    question: null,
    nearest: null,
    enteredEnemyCastle: false,
    abandonedCastleVisit: null,
    lastAbandonedCastleOutcome: null,
    mapMode: "view",
    journey: null,
    enemyJourney: null,
    deterministicSeed: INITIAL_SEED,
  };

  const keys = Object.create(null);
  const joystick = { x: 0, y: 0, pointerId: null };
  const lookPointers = new Map();
  let toastTimer = 0;
  let lastTime = performance.now();
  let accumulator = 0;
  let manualMode = false;
  let manualRemainderMs = 0;
  let rafId = 0;
  let contextLost = false;
  let pausedBeforeContextLoss = false;
  let resetLookInput = () => { lookPointers.clear(); };
  let soundReady = false;
  let audioContext = null;

  function showRendererStartupError(error) {
    console.error("War of Kingdoms kunde inte starta WebGL-renderaren.", error);
    canvas.hidden = true;
    if (ui.start) {
      ui.start.disabled = true;
      ui.start.textContent = "3D-GRAFIKEN KUNDE INTE STARTA";
    }
    const host = ui.menu?.querySelector(".menu-card") || ui.menu || shell;
    const message = document.createElement("p");
    message.id = "graphics-startup-error";
    message.setAttribute("role", "alert");
    message.textContent = "3D-grafiken kunde inte starta på den här enheten. Ladda om sidan eller prova att stänga andra appar.";
    message.style.cssText = "margin:16px auto 0;max-width:34rem;padding:12px 14px;border:2px solid #ffe59a;border-radius:10px;background:#591f2b;color:#fff7df;font-weight:800;line-height:1.35";
    host?.append(message);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: Boolean(navigator.webdriver),
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  } catch (error) {
    showRendererStartupError(error);
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x73c9f4);
  scene.fog = new THREE.Fog(0xaddff0, 48, 145);
  const camera = new THREE.PerspectiveCamera(73, 16 / 9, 0.035, 220);
  camera.rotation.order = "YXZ";
  scene.add(camera);

  const hemisphere = new THREE.HemisphereLight(0xc8efff, 0x405b34, 1.85);
  const sun = new THREE.DirectionalLight(0xffefd1, 2.65);
  sun.position.set(-28, 46, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(touchDevice ? 1024 : 1536, touchDevice ? 1024 : 1536);
  sun.shadow.camera.left = -55;
  sun.shadow.camera.right = 55;
  sun.shadow.camera.top = 55;
  sun.shadow.camera.bottom = -55;
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 130;
  sun.shadow.bias = -0.00035;
  const fill = new THREE.DirectionalLight(0x78bfff, 0.55);
  fill.position.set(32, 20, 40);
  scene.add(hemisphere, sun, sun.target, fill);

  const worldRoot = new THREE.Group();
  const actorRoot = new THREE.Group();
  const effectRoot = new THREE.Group();
  scene.add(worldRoot, actorRoot, effectRoot);

  const colliders = [];
  const actorModels = new Map();
  const interactables = [];
  const homeGuardVisuals = [];
  const minerVisuals = [];
  const towerMarkers = [];
  const journeyScenery = [];
  let abandonedMoneyGroup = null;
  let abandonedWallSegmentsBuilt = 0;
  let lastAbandonedTreasureRoomId = null;

  const textureCanvas = (base, fleck, lines = false) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const context = c.getContext("2d");
    context.fillStyle = base;
    context.fillRect(0, 0, 256, 256);
    let seed = 9341;
    for (let i = 0; i < 420; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const x = seed % 256;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const y = seed % 256;
      context.globalAlpha = 0.08 + ((seed >>> 8) % 12) / 100;
      context.fillStyle = fleck;
      context.fillRect(x, y, 1 + (seed % 3), 1 + ((seed >>> 3) % 3));
    }
    context.globalAlpha = 1;
    if (lines) {
      context.strokeStyle = "rgba(75,63,48,.24)";
      context.lineWidth = 2;
      for (let y = 0; y <= 256; y += 32) {
        context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke();
      }
      for (let x = 0; x <= 256; x += 64) {
        context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 256); context.stroke();
      }
    }
    const texture = new THREE.CanvasTexture(c);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };

  const grassTexture = textureCanvas("#66ad54", "#315f2d");
  grassTexture.repeat.set(18, 18);
  const stoneTexture = textureCanvas("#aeb9bd", "#647278", true);
  stoneTexture.repeat.set(5, 3);
  const woodTexture = textureCanvas("#a8682d", "#5d321d", true);
  woodTexture.repeat.set(2, 7);
  const sandTexture = textureCanvas("#d9bc75", "#8f713c");
  sandTexture.repeat.set(10, 10);

  const materials = {
    grass: new THREE.MeshStandardMaterial({ map: grassTexture, color: 0x8bd56d, roughness: 0.96 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTexture, color: 0xffffff, roughness: 0.86 }),
    stoneDark: new THREE.MeshStandardMaterial({ color: 0x748188, roughness: 0.9 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTexture, color: 0xc17a37, roughness: 0.82 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x5e3521, roughness: 0.86 }),
    water: new THREE.MeshStandardMaterial({ color: 0x168fd4, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.9 }),
    sand: new THREE.MeshStandardMaterial({ map: sandTexture, color: 0xeed68e, roughness: 0.95 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xffcf3c, roughness: 0.28, metalness: 0.62 }),
    iron: new THREE.MeshStandardMaterial({ color: 0xb8c8d1, roughness: 0.33, metalness: 0.72 }),
    ironDark: new THREE.MeshStandardMaterial({ color: 0x263746, roughness: 0.48, metalness: 0.5 }),
    red: new THREE.MeshStandardMaterial({ color: 0xc93e3e, roughness: 0.74 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2f8fff, roughness: 0.72 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xefb98e, roughness: 0.82 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x704125, roughness: 0.9 }),
    rock: new THREE.MeshStandardMaterial({ color: 0x59636a, roughness: 0.96 }),
    rockDark: new THREE.MeshStandardMaterial({ color: 0x20292e, roughness: 1 }),
    gem: new THREE.MeshStandardMaterial({ color: 0x5cecff, emissive: 0x075f76, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.12 }),
    marker: new THREE.MeshStandardMaterial({ color: 0xffd93f, emissive: 0x5c3a00, emissiveIntensity: 0.5, roughness: 0.55 }),
  };
  const persistentMaterials = new Set(Object.values(materials));
  const persistentTextures = new Set([grassTexture, stoneTexture, woodTexture, sandTexture]);

  const addMesh = (geometry, material, parent = worldRoot, cast = true, receive = true) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  };

  const box = (x, y, z, w, h, d, material, parent = worldRoot, cast = true, receive = true) => {
    const mesh = addMesh(new THREE.BoxGeometry(w, h, d), material, parent, cast, receive);
    mesh.position.set(x, y, z);
    return mesh;
  };

  const cylinder = (x, y, z, radius, height, material, parent = worldRoot, sides = 12) => {
    const mesh = addMesh(new THREE.CylinderGeometry(radius, radius, height, sides), material, parent);
    mesh.position.set(x, y, z);
    return mesh;
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const rounded = (value) => Math.round(value * 100) / 100;
  const seeded = () => {
    state.deterministicSeed = (state.deterministicSeed * 1664525 + 1013904223) >>> 0;
    return state.deterministicSeed / 4294967296;
  };
  const randomRange = (min, max) => min + (max - min) * seeded();
  const SAVE_KEY = "agust-games-war-of-kingdoms-v3";
  const PREVIOUS_SAVE_KEY = "agust-games-war-of-kingdoms-v2";
  const LEGACY_SAVE_KEY = "agust-games-war-of-kingdoms-v1";
  const SAVE_VERSION = 3;
  const LEGACY_FREE_GUARDS = { sword: 4, archer: 4, cavalry: 2 };

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: SAVE_VERSION,
        money: state.money,
        diamonds: state.diamonds,
        guards: state.guards,
        towerSlots: state.towerSlots,
        miners: state.miners,
        mineElapsed: state.mineElapsed,
        minePayouts: state.minePayouts,
        kingdoms: state.kingdoms.map((kingdom) => ({
          miners: kingdom.miners,
          money: kingdom.money,
          mineElapsed: kingdom.mineElapsed,
        })),
        pendingMineDefense: state.pendingMineDefense,
      }));
    } catch { /* private browsing may block storage */ }
  }

  function normalizeTowerSlots() {
    let filled = state.towerSlots.filter(Boolean).length;
    for (let i = state.towerSlots.length - 1; i >= 0 && filled > state.guards.archer; i--) {
      if (state.towerSlots[i]) {
        state.towerSlots[i] = false;
        filled--;
      }
    }
  }

  function loadProgress() {
    try {
      let saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      let migratedOlderSave = false;
      let migrateFreeStartingGuards = false;
      if (!saved || typeof saved !== "object") {
        saved = JSON.parse(localStorage.getItem(PREVIOUS_SAVE_KEY) || "null");
        migratedOlderSave = Boolean(saved && typeof saved === "object");
      }
      if (!saved || typeof saved !== "object") {
        saved = JSON.parse(localStorage.getItem(LEGACY_SAVE_KEY) || "null");
        migrateFreeStartingGuards = Boolean(saved && typeof saved === "object");
        migratedOlderSave = migrateFreeStartingGuards;
      }
      if (!saved || typeof saved !== "object") return;
      if (Number.isFinite(saved.money)) state.money = Math.max(0, Math.floor(saved.money));
      if (Number.isFinite(saved.diamonds)) state.diamonds = Math.max(0, Math.floor(saved.diamonds));
      UNIT_TYPES.forEach((type) => {
        if (!Number.isFinite(saved.guards?.[type])) return;
        const savedCount = Math.max(0, Math.floor(saved.guards[type]));
        state.guards[type] = migrateFreeStartingGuards
          ? Math.max(0, savedCount - LEGACY_FREE_GUARDS[type])
          : savedCount;
      });
      if (Array.isArray(saved.towerSlots) && saved.towerSlots.length === 4) state.towerSlots = saved.towerSlots.map(Boolean);
      if (Number.isFinite(saved.miners)) state.miners = clamp(Math.floor(saved.miners), 0, MAX_MINERS);
      if (Number.isFinite(saved.mineElapsed)) state.mineElapsed = clamp(saved.mineElapsed, 0, MINE_PAYOUT_SECONDS);
      if (Number.isFinite(saved.minePayouts)) state.minePayouts = Math.max(0, Math.floor(saved.minePayouts));
      if (Array.isArray(saved.kingdoms)) {
        for (let index = 1; index < state.kingdoms.length; index++) {
          const savedKingdom = saved.kingdoms[index];
          if (!savedKingdom || typeof savedKingdom !== "object") continue;
          if (Number.isFinite(savedKingdom.miners)) state.kingdoms[index].miners = clamp(Math.floor(savedKingdom.miners), 1, MAX_MINERS);
          if (Number.isFinite(savedKingdom.money)) state.kingdoms[index].money = Math.max(0, Math.floor(savedKingdom.money));
          if (Number.isFinite(savedKingdom.mineElapsed)) state.kingdoms[index].mineElapsed = clamp(savedKingdom.mineElapsed, 0, MINE_PAYOUT_SECONDS);
        }
      }
      const pending = saved.pendingMineDefense;
      if (pending && Number.isInteger(pending.attacker) && state.kingdoms[pending.attacker] && !state.kingdoms[pending.attacker].player) {
        state.pendingMineDefense = null;
        const transfer = applyMineTransfer("incoming", pending.attacker, pending.requested);
        state.loadNotice = transfer?.transferred > 0
          ? `FIENDEKUNG ${pending.attacker} STAL ${transfer.transferred} ${transfer.transferred === 1 ? "MINER" : "MINERS"} NÄR GRUVFÖRSVARET AVBRÖTS`
          : `DET AVBRUTNA GRUVFÖRSVARET KOSTADE INGA MINERS`;
      }
      normalizeTowerSlots();
      if (migratedOlderSave) saveProgress();
    } catch { /* an invalid old save is ignored */ }
  }

  function setVisible(element, visible) {
    if (!element) return;
    element.hidden = !visible;
    element.classList.toggle("is-active", visible);
  }

  function setModal(name, visible) {
    state.modal = visible ? name : null;
    if (visible) {
      clearTimeout(toastTimer);
      setVisible(ui.toast, false);
    }
    const map = { map: ui.map, question: ui.question, selection: ui.selection, shop: ui.shop, outcome: ui.outcome, pause: ui.pause };
    Object.entries(map).forEach(([key, element]) => setVisible(element, visible && key === name));
  }

  function showToast(message, duration = 1800) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    setVisible(ui.toast, true);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => setVisible(ui.toast, false), duration);
  }

  function resetJoystickInput() {
    joystick.pointerId = null;
    joystick.x = 0;
    joystick.y = 0;
    if (ui.joystickKnob) ui.joystickKnob.style.transform = "translate(0, 0)";
  }

  function resetControls() {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    resetJoystickInput();
    resetLookInput();
  }

  function showPersistentGraphicsMessage(message) {
    if (!ui.toast) return;
    clearTimeout(toastTimer);
    ui.toast.textContent = message;
    setVisible(ui.toast, true);
  }

  function handleWebGLContextLost(event) {
    event.preventDefault();
    if (contextLost) return;
    contextLost = true;
    pausedBeforeContextLoss = state.paused;
    state.paused = true;
    resetControls();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    showPersistentGraphicsMessage("3D-grafiken pausades. Spelet försöker återställa bilden automatiskt…");
  }

  function handleWebGLContextRestored() {
    if (!contextLost) return;
    try {
      renderer.resetState?.();
      resize();
      contextLost = false;
      state.paused = pausedBeforeContextLoss;
      lastTime = performance.now();
      accumulator = 0;
      render();
      showToast("3D-grafiken är tillbaka!", 2200);
      if (!rafId) rafId = requestAnimationFrame(frame);
    } catch (error) {
      contextLost = true;
      state.paused = true;
      console.error("War of Kingdoms kunde inte återställa WebGL-grafiken.", error);
      showPersistentGraphicsMessage("3D-grafiken kunde inte återställas. Ladda om sidan för att fortsätta.");
    }
  }

  function sfx(kind) {
    if (!soundReady) return;
    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      const tones = { click: 520, sword: 180, bow: 650, hit: 95, coin: 880, win: 740, lose: 120 };
      oscillator.frequency.setValueAtTime(tones[kind] || 330, now);
      if (kind === "sword") oscillator.frequency.exponentialRampToValueAtTime(90, now + 0.12);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.17);
    } catch { /* audio is optional */ }
  }

  function enableSound() {
    if (soundReady) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioContext = new AudioCtor();
    soundReady = true;
  }

  function clearGroup(group) {
    const disposedGeometries = new Set();
    const disposedMaterials = new Set();
    const disposedTextures = new Set();
    while (group.children.length) {
      const child = group.children[group.children.length - 1];
      group.remove(child);
      child.traverse?.((node) => {
        if (node.geometry && !disposedGeometries.has(node.geometry)) {
          disposedGeometries.add(node.geometry);
          node.geometry.dispose?.();
        }
        const nodeMaterials = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
        nodeMaterials.forEach((material) => {
          if (persistentMaterials.has(material) || disposedMaterials.has(material)) return;
          disposedMaterials.add(material);
          Object.values(material).forEach((value) => {
            if (!value?.isTexture || persistentTextures.has(value) || disposedTextures.has(value)) return;
            disposedTextures.add(value);
            value.dispose?.();
          });
          material.dispose?.();
        });
      });
    }
  }

  function addCollider(x, z, w, d, minY = -1, maxY = 4.2) {
    colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, minY, maxY });
  }

  function crenellations(x, z, w, d, y = 6.8) {
    const step = 2.4;
    if (w > d) {
      for (let px = x - w / 2 + 1; px <= x + w / 2 - 1; px += step) box(px, y, z, 1.15, 1.25, d, materials.stone);
    } else {
      for (let pz = z - d / 2 + 1; pz <= z + d / 2 - 1; pz += step) box(x, y, pz, w, 1.25, 1.15, materials.stone);
    }
  }

  function buildTower(x, z) {
    box(x, 3.2, z, 6.4, 6.4, 6.4, materials.stone);
    box(x, 6.1, z, 7, 0.55, 7, materials.stoneDark);
    crenellations(x, z - 3.1, 7, 0.9, 7.05);
    crenellations(x, z + 3.1, 7, 0.9, 7.05);
    crenellations(x - 3.1, z, 0.9, 7, 7.05);
    crenellations(x + 3.1, z, 0.9, 7, 7.05);
  }

  function buildCastle({ enemy = false } = {}) {
    box(0, -0.35, 0, 37, 0.7, 27, materials.sand, worldRoot, false, true);
    // The rear wall mirrors the front entrance, leaving a real doorway from
    // the courtyard to the mine path instead of sealing the mine outside.
    box(-11.5, 3, -14, 17, 6, 1.5, materials.stone);
    box(11.5, 3, -14, 17, 6, 1.5, materials.stone);
    box(-11.5, 3, 14, 17, 6, 1.5, materials.stone);
    box(11.5, 3, 14, 17, 6, 1.5, materials.stone);
    box(-20, 3, 0, 1.5, 6, 28, materials.stone);
    box(20, 3, 0, 1.5, 6, 28, materials.stone);
    addCollider(-11.5, -14, 17, 1.5);
    addCollider(11.5, -14, 17, 1.5);
    addCollider(-11.5, 14, 17, 1.5);
    addCollider(11.5, 14, 17, 1.5);
    addCollider(-20, 0, 1.5, 28);
    addCollider(20, 0, 1.5, 28);
    crenellations(-11.5, -14, 17, 1.2);
    crenellations(11.5, -14, 17, 1.2);
    crenellations(-11.5, 14, 17, 1.2);
    crenellations(11.5, 14, 17, 1.2);
    crenellations(-20, 0, 1.2, 28);
    crenellations(20, 0, 1.2, 28);

    [[-20, -14], [20, -14], [-20, 14], [20, 14]].forEach(([x, z]) => buildTower(x, z));

    box(0, 5.2, -11.8, 34, 0.6, 3.2, materials.stoneDark);
    box(0, 5.2, 11.8, 34, 0.6, 3.2, materials.stoneDark);
    box(-17.8, 5.2, 0, 3.2, 0.6, 21, materials.stoneDark);
    box(17.8, 5.2, 0, 3.2, 0.6, 21, materials.stoneDark);

    for (let i = 0; i < 10; i++) {
      const z = 6.7 - i * 0.95;
      const y = 0.25 + i * 0.52;
      box(15.1, y, z, 3.2, 0.5, 1.05, materials.stoneDark);
    }

    // A stone lintel and two open wooden door leaves make the rear opening
    // read as a castle door while keeping the middle clear to walk through.
    box(0, 5.15, -14, CASTLE_GATE_WIDTH, 1.7, 1.5, materials.stone);
    box(-2.82, 2.05, -12.7, 0.24, 4.1, 2.45, materials.wood);
    box(2.82, 2.05, -12.7, 0.24, 4.1, 2.45, materials.wood);
    for (const x of [-2.82, 2.82]) {
      box(x, 2.05, -12.08, 0.29, 0.14, 1.05, materials.ironDark);
      box(x, 2.05, -13.32, 0.29, 0.14, 1.05, materials.ironDark);
      addCollider(x, -12.7, 0.24, 2.45);
    }

    // The second drawbridge crosses the rear moat and meets the mine road.
    box(REAR_DRAWBRIDGE.x, 0.15, REAR_DRAWBRIDGE.z, REAR_DRAWBRIDGE.width, 0.35, REAR_DRAWBRIDGE.length, materials.wood, worldRoot, true, true);
    for (let z = -27; z <= -14; z += 1.25) box(0, 0.4, z, 6.3, 0.18, 0.12, materials.woodDark);
    box(-3.15, 1, REAR_DRAWBRIDGE.z, 0.22, 1.8, REAR_DRAWBRIDGE.length, materials.woodDark);
    box(3.15, 1, REAR_DRAWBRIDGE.z, 0.22, 1.8, REAR_DRAWBRIDGE.length, materials.woodDark);

    box(0, 0.15, 20.5, 6, 0.35, 14, materials.wood, worldRoot, true, true);
    for (let z = 14.4; z <= 27; z += 1.25) box(0, 0.4, z, 6.3, 0.18, 0.12, materials.woodDark);
    box(-3.15, 1, 20.5, 0.22, 1.8, 14, materials.woodDark);
    box(3.15, 1, 20.5, 0.22, 1.8, 14, materials.woodDark);

    box(-13.5, -0.25, 19.5, 13, 0.45, 13, materials.water, worldRoot, false, true);
    box(13.5, -0.25, 19.5, 13, 0.45, 13, materials.water, worldRoot, false, true);
    box(0, -0.25, -19.5, 53, 0.45, 10, materials.water, worldRoot, false, true);
    box(-24.5, -0.25, 0, 8, 0.45, 29, materials.water, worldRoot, false, true);
    box(24.5, -0.25, 0, 8, 0.45, 29, materials.water, worldRoot, false, true);

    const bannerMaterial = enemy ? new THREE.MeshStandardMaterial({ color: 0xb83c3c, roughness: 0.75 }) : materials.blue;
    box(0, 4.9, 13.15, 2.3, 3.8, 0.12, bannerMaterial);
    const crown = addMesh(new THREE.ConeGeometry(0.85, 0.8, 5), materials.gold);
    crown.position.set(0, 5.35, 12.95);
    crown.rotation.x = Math.PI / 2;

    buildMapTable(!enemy);
    buildBed(!enemy);
    buildTowerMarkers(!enemy);
  }

  function buildMapTable(interactive = true) {
    box(0, 0.72, 0, 4.8, 0.28, 3.6, materials.wood);
    [[-1.8, -1.25], [1.8, -1.25], [-1.8, 1.25], [1.8, 1.25]].forEach(([x, z]) => box(x, 0.35, z, 0.35, 0.75, 0.35, materials.woodDark));
    const mapMaterial = new THREE.MeshStandardMaterial({ color: 0xe7d69d, roughness: 0.92 });
    box(0, 0.9, 0, 3.8, 0.04, 2.65, mapMaterial, worldRoot, false, true);
    if (interactive) interactables.push({ kind: "map", x: 0, z: 0, radius: 3.2, label: "ÖPPNA KARTAN" });
  }

  function buildBed(interactive = true) {
    box(-13.2, 0.45, 1.2, 4.2, 0.8, 7, materials.woodDark);
    box(-13.2, 0.92, 1.2, 3.7, 0.35, 6.3, new THREE.MeshStandardMaterial({ color: 0x3d78c4, roughness: 0.9 }));
    box(-13.2, 1.15, -1.2, 3.6, 0.42, 1.25, new THREE.MeshStandardMaterial({ color: 0xf4ead3, roughness: 0.95 }));
    if (interactive) interactables.push({ kind: "bed", x: -13.2, z: 1.2, radius: 3.1, label: "SOV I SÄNGEN" });
  }

  function buildTowerMarkers(interactive = true) {
    const positions = [[-20, -14], [20, -14], [-20, 14], [20, 14]];
    positions.forEach(([x, z], index) => {
      const marker = cylinder(x, 5.58, z, 1.15, 0.18, materials.marker, worldRoot, 12);
      marker.userData.slot = index;
      towerMarkers.push(marker);
      if (interactive) interactables.push({ kind: "tower", x, z, y: 5.2, radius: 2.7, slot: index, label: "PLACERA BÅGSKYTT" });
    });
  }

  function buildHouse(x, z, color, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    worldRoot.add(group);
    const wall = new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
    box(0, 2.1, 0, 7, 4.2, 6, wall, group);
    const roof = addMesh(new THREE.ConeGeometry(5.1, 2.6, 4), new THREE.MeshStandardMaterial({ color: 0x8f402d, roughness: 0.86 }), group);
    roof.position.y = 5;
    roof.rotation.y = Math.PI / 4;
    box(0, 1.15, 3.02, 1.5, 2.3, 0.18, materials.woodDark, group);
    box(-2.1, 2.35, 3.04, 1.3, 1.25, 0.12, new THREE.MeshStandardMaterial({ color: 0x5bc9e9, roughness: 0.25, metalness: 0.05 }), group);
    addCollider(x, z, 7, 6);
  }

  function buildTree(x, z, scale = 1) {
    cylinder(x, 1.55 * scale, z, 0.45 * scale, 3.1 * scale, materials.leather, worldRoot, 8);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x48b14f, roughness: 0.94 });
    [[0, 3.8, 0], [-0.8, 3.4, 0.2], [0.8, 3.5, -0.1]].forEach(([dx, y, dz]) => {
      const crown = addMesh(new THREE.IcosahedronGeometry(1.65 * scale, 1), leafMat);
      crown.position.set(x + dx * scale, y * scale, z + dz * scale);
    });
  }

  function buildMine({ enemy = false, showWorkers = true } = {}) {
    const targetKingdom = state.mineRaid?.target ?? state.stealth?.target ?? 1;
    const minerCount = enemy ? state.kingdoms[targetKingdom]?.miners || 1 : state.miners;
    box(0, -0.42, -38.25, 28, 0.72, 24.5, materials.rockDark, worldRoot, false, true);
    box(0, 0.02, -34, 5.8, 0.08, 15, materials.sand, worldRoot, false, true);

    const opening = box(0, 2.35, -45.2, 5.2, 4.7, 0.42, materials.rockDark, worldRoot, false, false);
    opening.castShadow = false;
    const rockSpots = [
      [-5.7, 1.7, -44.9, 3.7], [-3.5, 3.7, -45.1, 3.2], [0, 5.2, -45.2, 3.7],
      [3.5, 3.7, -45.1, 3.2], [5.7, 1.7, -44.9, 3.7], [-8, 0.8, -44, 3.2], [8, 0.8, -44, 3.2],
    ];
    rockSpots.forEach(([x, y, z, scale], index) => {
      const rock = addMesh(new THREE.IcosahedronGeometry(scale, 1), index % 2 ? materials.rock : materials.stoneDark);
      rock.position.set(x, y, z);
      rock.scale.set(1.1, 0.85 + (index % 3) * 0.08, 0.78);
      rock.rotation.set(index * 0.19, index * 0.37, index * 0.11);
    });

    box(-2.65, 2.25, -44.65, 0.42, 4.5, 0.42, materials.woodDark);
    box(2.65, 2.25, -44.65, 0.42, 4.5, 0.42, materials.woodDark);
    box(0, 4.45, -44.65, 5.7, 0.42, 0.42, materials.woodDark);
    addCollider(-6, -44.3, 6.8, 4.2);
    addCollider(6, -44.3, 6.8, 4.2);
    addCollider(0, -45.25, 5.4, 0.7);
    for (const x of [-1.25, 1.25]) box(x, 0.12, -37.4, 0.12, 0.13, 12.5, materials.ironDark);
    for (let z = -43.2; z <= -31.4; z += 1.15) box(0, 0.08, z, 3.2, 0.1, 0.2, materials.woodDark);

    const cart = new THREE.Group();
    cart.position.set(5.2, 0, -34.8);
    worldRoot.add(cart);
    box(0, 0.85, 0, 2.5, 1.15, 1.65, materials.wood, cart);
    for (const x of [-0.83, 0.83]) for (const z of [-0.65, 0.65]) {
      const wheel = cylinder(x, 0.28, z, 0.32, 0.16, materials.ironDark, cart, 12);
      wheel.rotation.z = Math.PI / 2;
    }
    for (let i = 0; i < 7; i++) {
      const nuggetMaterial = i === 5 ? materials.gold : i === 6 ? materials.gem : materials.rock;
      const nuggetGeometry = i === 6 ? new THREE.OctahedronGeometry(0.34, 0) : new THREE.DodecahedronGeometry(0.22 + (i % 3) * 0.05, 0);
      const nugget = addMesh(nuggetGeometry, nuggetMaterial, cart);
      nugget.position.set(-0.85 + (i % 4) * 0.55, 1.48 + (i % 2) * 0.16, -0.45 + Math.floor(i / 4) * 0.75);
    }
    addCollider(5.2, -34.8, 2.8, 2);

    for (let index = 0; index < minerCount && showWorkers; index++) {
      const [x, z] = MINE_WORKER_SPOTS[index];
      const data = { id: `${enemy ? "enemy" : "home"}-miner-${index}`, team: enemy ? 1 : 0, type: "miner", x, z, hp: 100, alive: true, color: enemy ? KINGDOM_COLORS[targetKingdom] : 0xc58832 };
      const model = makeActor(data);
      model.rotation.y = index % 2 ? 0.22 : -0.22;
      minerVisuals.push({ data, model, phase: index * 0.83, enemy });
    }

    interactables.push({ kind: "mine", x: 0, z: -34.5, radius: 5.5, label: `${enemy ? "FIENDENS GRUVA" : "GRUVAN"} · ${minerCount}/${MAX_MINERS} MINERS` });
  }

  function buildVillage() {
    box(0, -0.45, 48, 70, 0.8, 45, materials.grass, worldRoot, false, true);
    box(0, 0.01, 43, 7, 0.08, 42, materials.sand, worldRoot, false, true);
    buildHouse(-12, 39, 0xf0c15b, 0);
    buildHouse(12, 39, 0xd46a56, 0);
    buildHouse(-15, 55, 0x6b9ed5, Math.PI);
    buildHouse(15, 55, 0x9d78cb, Math.PI);
    buildHouse(-27, 48, 0xe28c49, Math.PI / 2);
    buildHouse(27, 48, 0x64b987, -Math.PI / 2);
    [[-6, 33], [7, 35], [-8, 51], [7, 53], [-22, 36], [22, 58]].forEach(([x, z], index) => buildTree(x, z, 0.8 + (index % 2) * 0.12));

    box(7.5, 0.55, 29.5, 7.2, 1.1, 3.2, materials.wood);
    box(7.5, 2.9, 30.7, 8.4, 0.4, 1.4, materials.red);
    box(4.1, 1.7, 30.7, 0.35, 3.2, 0.35, materials.woodDark);
    box(10.9, 1.7, 30.7, 0.35, 3.2, 0.35, materials.woodDark);
    interactables.push({ kind: "shop", x: 7.5, z: 28.5, radius: 3.5, label: "ÖPPNA AFFÄREN" });

    if (state.phase === "day") {
      const villagerSpots = [[-5, 37], [5, 41], [-11, 50], [11, 50], [0, 58], [-21, 47], [21, 44]];
      villagerSpots.forEach(([x, z], index) => {
        const villager = makeActor({ id: `villager-${index}`, team: 0, type: "villager", x, z, hp: 100, alive: true, color: [0x54a7d8, 0xe38b4a, 0x7abf5f, 0xc970a0][index % 4] });
        villager.userData.homeVisual = true;
        homeGuardVisuals.push({ data: { id: `villager-${index}`, x, z, type: "villager", alive: true }, model: villager, villager: true });
      });
    }
  }

  function buildLongship(x, z, rotation = 0, parent = worldRoot) {
    const ship = new THREE.Group();
    ship.position.set(x, 0, z);
    ship.rotation.y = rotation;
    parent.add(ship);
    const hull = new THREE.Group();
    hull.position.y = 0.32;
    ship.add(hull);
    for (let index = -5; index <= 5; index++) {
      const width = 2.1 + (1 - Math.abs(index) / 6) * 1.9;
      const plank = box(0, 0.25 + Math.abs(index) * 0.035, index * 1.12, width, 0.62, 1.28, index % 2 ? materials.wood : materials.woodDark, hull);
      plank.rotation.z = index < 0 ? -0.06 : 0.06;
    }
    box(0, 0.9, 0, 3.35, 0.24, 10.7, materials.wood, hull);
    box(-2.05, 1.12, 0, 0.23, 1.3, 11.8, materials.woodDark, hull);
    box(2.05, 1.12, 0, 0.23, 1.3, 11.8, materials.woodDark, hull);
    const prow = addMesh(new THREE.ConeGeometry(1.0, 3.6, 8), materials.woodDark, hull);
    prow.position.set(0, 1.7, -7.1);
    prow.rotation.x = -0.28;
    const stern = prow.clone();
    stern.position.z = 7.1;
    stern.rotation.x = 0.28;
    hull.add(stern);
    const mast = cylinder(0, 4.9, 0, 0.2, 8.2, materials.woodDark, hull, 10);
    mast.castShadow = true;
    box(0, 5.15, 0.05, 0.18, 5.6, 7.4, materials.red, hull);
    box(0, 5.15, 0, 0.24, 5.9, 0.24, materials.gold, hull);
    for (const side of [-1, 1]) {
      for (let row = -4; row <= 4; row += 2) {
        const oar = cylinder(side * 3.2, 0.48, row * 1.08, 0.08, 4.3, materials.wood, hull, 8);
        oar.rotation.z = Math.PI / 2 + side * 0.18;
        oar.rotation.x = row * 0.014;
      }
    }
    return ship;
  }

  function buildHarbor(interactive = true) {
    box(69, -0.54, 49, 42, 0.72, 58, materials.water, worldRoot, false, true);
    box(43.5, 0.15, 49, 19, 0.32, 5.4, materials.wood, worldRoot, true, true);
    for (let x = 35; x <= 52; x += 2.1) {
      box(x, -0.34, 46.9, 0.42, 1.15, 0.42, materials.woodDark);
      box(x, -0.34, 51.1, 0.42, 1.15, 0.42, materials.woodDark);
    }
    buildLongship(55.5, 49, Math.PI / 2);
    buildLongship(72, 36, Math.PI / 2);
    buildLongship(77, 61, Math.PI / 2);
    box(38, 2.1, 49, 0.35, 4.2, 0.35, materials.woodDark);
    box(38, 3.35, 49, 3.4, 1.5, 0.12, materials.blue);
    if (interactive) interactables.push({ kind: "longship", x: 51.5, z: 49, radius: 5.4, label: "GÅ OMBORD PÅ LÅNGSKEPPET" });
  }

  function buildSeaIsland(x, z, scale, color = 0x5f9f55) {
    const islandMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.96 });
    const rock = addMesh(new THREE.CylinderGeometry(7 * scale, 10 * scale, 3.2 * scale, 14), islandMaterial);
    rock.position.set(x, 0.15, z);
    for (let index = 0; index < 5; index++) {
      const angle = index / 5 * TAU;
      buildTree(x + Math.cos(angle) * 4.2 * scale, z + Math.sin(angle) * 4.2 * scale, 0.7 * scale);
    }
  }

  function buildSeaJourneyWorld() {
    box(0, -1.28, 0, 260, 0.5, 260, materials.water, worldRoot, false, true);
    for (let line = -100; line <= 100; line += 12) {
      const wake = box(0, -0.94, line, 1.2, 0.04, 6, new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.36 }), worldRoot, false, false);
      journeyScenery.push(wake);
    }
    buildLongship(0, 0, 0);
    cylinder(0, -0.22, -18, 0.62, 1.45, materials.gold, worldRoot, 12);
    const buoyFlag = box(0, 1.05, -18, 2.1, 0.92, 0.08, materials.gold);
    buoyFlag.rotation.y = 0.05;
    buildSeaIsland(-58, -66, 1.2, 0x5b9a50);
    buildSeaIsland(67, -25, 0.9, 0x739f4c);
    buildSeaIsland(-72, 49, 0.75, 0x4f8f57);
    buildSeaIsland(61, 76, 1.15, 0x668e49);
    interactables.push({ kind: "swim", x: 0, z: 0, radius: 8.4, label: state.journey?.swimming ? "KLÄTTRA UPP I LÅNGSKEPPET" : "HOPPA I VATTNET" });
  }

  function buildSkyDecor() {
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf3fbff, roughness: 0.96 });
    [[-35, 25, -50], [15, 29, -65], [42, 24, -30], [-18, 32, 18], [48, 30, 42]].forEach(([x, y, z], index) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      worldRoot.add(group);
      for (let i = 0; i < 5; i++) {
        const puff = addMesh(new THREE.IcosahedronGeometry(2.2 + (i % 2) * 0.55, 1), cloudMat, group, false, false);
        puff.position.set((i - 2) * 2.4, Math.sin(i * 1.7) * 0.8, 0);
      }
      group.userData.cloud = index;
    });
  }

  function buildHomeWorld(enemy = false) {
    box(0, -0.65, 12, 110, 1.2, 125, materials.grass, worldRoot, false, true);
    buildCastle({ enemy });
    buildVillage();
    buildHarbor(!enemy && state.scene === "home");
    buildSkyDecor();
    buildMine({ enemy, showWorkers: state.scene !== "mineRaid" });
    if (!enemy) buildHomeGuards();
  }

  function buildArena() {
    box(0, -0.45, 0, 50, 0.8, 68, materials.grass, worldRoot, false, true);
    box(0, 0.02, 0, 12, 0.12, 68, materials.sand, worldRoot, false, true);
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x64a852, roughness: 0.96 });
    const leftHill = addMesh(new THREE.CylinderGeometry(9, 13, 8, 12, 1, false, 0, Math.PI), hillMat);
    leftHill.position.set(-24, 3.5, 0);
    leftHill.rotation.z = Math.PI / 2;
    const rightHill = leftHill.clone();
    rightHill.position.x = 24;
    rightHill.rotation.z = -Math.PI / 2;
    rightHill.castShadow = rightHill.receiveShadow = true;
    worldRoot.add(rightHill);
    for (let z = -29; z <= 29; z += 7) {
      buildTree(-17.5, z, 0.65);
      buildTree(17.5, z + 2, 0.65);
    }
    buildArenaGate(34.8, 0);
    buildArenaGate(-34.8, state.battle?.target || 1);
    // The hills stay climbable, but their high outer faces block arrows.
    addCollider(-23.2, 0, 4.8, 68, 2.2, 8.5);
    addCollider(23.2, 0, 4.8, 68, 2.2, 8.5);
    buildSkyDecor();
  }

  function buildArenaGate(z, kingdom) {
    const color = new THREE.MeshStandardMaterial({ color: KINGDOM_COLORS[kingdom], roughness: 0.74 });
    box(-11.5, 3, z, 17, 6, 1.4, materials.stone);
    box(11.5, 3, z, 17, 6, 1.4, materials.stone);
    addCollider(-11.5, z, 17, 1.4, -1, 6.4);
    addCollider(11.5, z, 17, 1.4, -1, 6.4);
    buildTower(-20, z);
    buildTower(20, z);
    addCollider(-20, z, 6.4, 6.4, -1, 7.4);
    addCollider(20, z, 6.4, 6.4, -1, 7.4);
    crenellations(-11.5, z, 17, 1.1);
    crenellations(11.5, z, 17, 1.1);
    box(0, 4.7, z + (z > 0 ? -0.78 : 0.78), 2.2, 3.2, 0.12, color);
  }

  function buildAbandonedSegmentedWall(orientation, fixed, start, end, gaps, material) {
    const orderedGaps = gaps
      .map((gap) => ({ start: Math.max(start, gap.center - gap.width / 2), end: Math.min(end, gap.center + gap.width / 2), ...gap }))
      .filter((gap) => gap.end > start && gap.start < end)
      .sort((a, b) => a.start - b.start);
    let cursor = start;
    const addSegment = (segmentStart, segmentEnd) => {
      const length = segmentEnd - segmentStart;
      if (length <= 0.08) return;
      const middle = (segmentStart + segmentEnd) / 2;
      if (orientation === "horizontal") {
        box(middle, 3, fixed, length, 6, 0.48, material);
        addCollider(middle, fixed, length, 0.48, -0.2, 6.2);
      } else {
        box(fixed, 3, middle, 0.48, 6, length, material);
        addCollider(fixed, middle, 0.48, length, -0.2, 6.2);
      }
      abandonedWallSegmentsBuilt++;
    };
    orderedGaps.forEach((gap) => {
      addSegment(cursor, Math.max(cursor, gap.start));
      const openingCenter = clamp(gap.center, start, end);
      const openingWidth = Math.min(gap.width, end - start);
      if (orientation === "horizontal") box(openingCenter, 5.45, fixed, openingWidth, 1.1, 0.55, material);
      else box(fixed, 5.45, openingCenter, 0.55, 1.1, openingWidth, material);
      cursor = Math.max(cursor, gap.end);
    });
    addSegment(cursor, end);
  }

  function buildAbandonedDrawbridgeEntrance(bridge, abandonedStone) {
    box(bridge.x, 0.16, bridge.z, bridge.width, 0.36, bridge.length, materials.wood, worldRoot, true, true);
    for (let offset = -13; offset <= 13; offset += 1.25) {
      box(bridge.x, 0.42, bridge.z + offset, bridge.width + 0.25, 0.16, 0.12, materials.woodDark);
    }
    const railX = bridge.width / 2 + 0.12;
    box(-railX, 1.05, bridge.z, 0.2, 1.8, bridge.length, materials.woodDark);
    box(railX, 1.05, bridge.z, 0.2, 1.8, bridge.length, materials.woodDark);

    buildAbandonedSegmentedWall("horizontal", bridge.facadeZ, -33, 33, [{ center: 0, width: bridge.width }], abandonedStone);
    box(0, 7.25, bridge.facadeZ, 8.5, 2.5, 1.1, materials.stoneDark);
    buildTower(-36, bridge.facadeZ);
    buildTower(36, bridge.facadeZ);
    addCollider(-36, bridge.facadeZ, 7, 7, -0.2, 7.5);
    addCollider(36, bridge.facadeZ, 7, 7, -0.2, 7.5);
  }

  function buildStoneStaircase(x, z, direction = 1, width = 2.55, steps = 7, parent = worldRoot) {
    for (let index = 0; index < steps; index++) {
      const height = 0.24 + index * 0.25;
      const stepZ = z + direction * (index - (steps - 1) / 2) * 0.44;
      box(x, height / 2, stepZ, width, height, 0.58, index % 2 ? materials.stone : materials.stoneDark, parent, true, true);
    }
    const railX = width / 2 + 0.12;
    for (const side of [-1, 1]) {
      box(x + side * railX, 1.04, z, 0.14, 1.85, steps * 0.48, materials.ironDark, parent);
      cylinder(x + side * railX, 1.68, z + direction * 1.25, 0.1, 0.48, materials.gold, parent, 8);
    }
    addCollider(x, z, width + 0.28, steps * 0.48, -0.1, 2.25);
  }

  function buildAbandonedRoom(room, abandonedStone, abandonedFloor) {
    const doors = { north: [], south: [], east: [], west: [] };
    const skippedSides = new Set();
    if (room.type === "large") {
      skippedSides.add(room.side > 0 ? "west" : "east");
      doors[room.side > 0 ? "east" : "west"].push(
        { center: room.z - 4, width: 2.8 },
        { center: room.z + 4, width: 2.8 },
      );
      doors.north.push({ center: room.x, width: 2.8 });
      doors.south.push({ center: room.x, width: 2.8 });
    } else if (room.position === "outerNorth" || room.position === "outerSouth") {
      const wing = ABANDONED_WINGS[room.wing - 1];
      skippedSides.add(wing.side > 0 ? "west" : "east");
    } else if (room.position === "north") skippedSides.add("south");
    else if (room.position === "south") skippedSides.add("north");

    const minX = room.x - room.width / 2;
    const maxX = room.x + room.width / 2;
    const minZ = room.z - room.depth / 2;
    const maxZ = room.z + room.depth / 2;
    const roomFloor = room.type === "large"
      ? new THREE.MeshStandardMaterial({ color: [0x765a48, 0x526473, 0x5d5549, 0x63506b, 0x4b665b, 0x6b5548, 0x505e72][room.wing - 1], roughness: 0.93 })
      : abandonedFloor;
    box(room.x, -0.18, room.z, room.width - 0.35, 0.34, room.depth - 0.35, roomFloor, worldRoot, false, true);
    box(room.x, 6.22, room.z, room.width, 0.44, room.depth, materials.rockDark, worldRoot, false, true);
    if (!skippedSides.has("north")) buildAbandonedSegmentedWall("horizontal", minZ, minX, maxX, doors.north, abandonedStone);
    if (!skippedSides.has("south")) buildAbandonedSegmentedWall("horizontal", maxZ, minX, maxX, doors.south, abandonedStone);
    if (!skippedSides.has("west")) buildAbandonedSegmentedWall("vertical", minX, minZ, maxZ, doors.west, abandonedStone);
    if (!skippedSides.has("east")) buildAbandonedSegmentedWall("vertical", maxX, minZ, maxZ, doors.east, abandonedStone);

    cylinder(room.x, 0.13, room.z, room.type === "large" ? 1.15 : 0.82, 0.26, materials.stoneDark, worldRoot, 12);
    if (room.type === "large") {
      const bannerMaterial = new THREE.MeshStandardMaterial({ color: [0x8b3038, 0x385c85, 0x6c4b83, 0x8a682e, 0x397052, 0x884d6d, 0x445d73][room.wing - 1], roughness: 0.88 });
      const bannerX = room.x + room.side * (room.width / 2 - 0.28);
      box(bannerX, 3.45, room.z, 0.08, 3.7, 4.2, bannerMaterial, worldRoot, false, true);
      for (const dx of [-7.3, 7.3]) for (const dz of [-5.4, 5.4]) {
        cylinder(room.x + dx, 2.8, room.z + dz, 0.42, 5.6, abandonedStone, worldRoot, 10);
        addCollider(room.x + dx, room.z + dz, 0.72, 0.72, -0.2, 5.9);
      }
      const roomLight = new THREE.PointLight([0xffb46b, 0x8fb9ff, 0xc7a2ff, 0xffd27a, 0x8fe1b5, 0xff9fc3, 0x9ec8ff][room.wing - 1], 1.8, 24, 1.8);
      roomLight.position.set(room.x, 4.75, room.z);
      worldRoot.add(roomLight);
      cylinder(room.x, 5.28, room.z, 0.24, 0.42, materials.gold, worldRoot, 8);
    } else if ([ABANDONED_UPPER.playerStairRoomId, ABANDONED_UPPER.rivalStairRoomId].includes(room.id)) {
      const isPlayerStair = room.id === ABANDONED_UPPER.playerStairRoomId;
      const stair = isPlayerStair ? ABANDONED_UPPER.groundPlayerStair : ABANDONED_UPPER.groundRivalStair;
      buildStoneStaircase(stair.x, stair.z, isPlayerStair ? 1 : -1, 2.2, 7);
      const runeZ = stair.z + (isPlayerStair ? 1.65 : -1.65);
      box(stair.x, 2.85, runeZ, 1.35, 1.05, 0.12, materials.gold, worldRoot, false, true);
      if (isPlayerStair && state.abandonedCastleVisit?.rewardRoute !== "dragon") {
        const gateZ = stair.z - 1.62;
        for (const offset of [-0.92, -0.46, 0, 0.46, 0.92]) {
          cylinder(stair.x + offset, 1.62, gateZ, 0.075, 3.24, materials.ironDark, worldRoot, 8);
        }
        box(stair.x, 0.58, gateZ, 2.18, 0.14, 0.16, materials.ironDark);
        box(stair.x, 2.56, gateZ, 2.18, 0.14, 0.16, materials.ironDark);
        box(stair.x, 1.55, gateZ - 0.12, 0.44, 0.5, 0.24, materials.red);
      }
      const stairLight = new THREE.PointLight(0xffca78, 3.4, 18, 1.55);
      stairLight.position.set(room.x, 4.45, room.z);
      worldRoot.add(stairLight);
    } else {
      const wing = ABANDONED_WINGS[room.wing - 1];
      const awayX = room.position.startsWith("outer") ? wing.side * 2.25 : 0;
      const awayZ = room.position === "north" ? -2.05 : room.position === "south" ? 2.05 : 0;
      box(room.x + awayX, 0.42, room.z + awayZ, 1.85, 0.84, 1.2, room.wing % 2 ? materials.woodDark : materials.stoneDark);
      box(room.x + awayX, 0.9, room.z + awayZ, 1.95, 0.12, 1.3, materials.ironDark);
    }
  }

  function buildAbandonedSAlcove(alcove, abandonedStone, abandonedFloor) {
    const minX = alcove.x - alcove.width / 2;
    const maxX = alcove.x + alcove.width / 2;
    const minZ = alcove.z - alcove.depth / 2;
    const maxZ = alcove.z + alcove.depth / 2;
    box(alcove.x, -0.18, alcove.z, alcove.width - 0.35, 0.34, alcove.depth - 0.35, abandonedFloor, worldRoot, false, true);
    box(alcove.x, 6.22, alcove.z, alcove.width, 0.44, alcove.depth, materials.rockDark, worldRoot, false, true);
    buildAbandonedSegmentedWall("horizontal", minZ, minX, maxX, [], abandonedStone);
    buildAbandonedSegmentedWall("horizontal", maxZ, minX, maxX, [], abandonedStone);
    buildAbandonedSegmentedWall("vertical", minX, minZ, maxZ, [], abandonedStone);

    // A glowing block-built S marks the two special archer-statue chambers.
    const signX = minX + 0.16;
    box(signX, 4.25, alcove.z - 1.45, 0.1, 0.22, 2.55, materials.gold, worldRoot, false, true);
    box(signX, 2.8, alcove.z, 0.1, 0.22, 2.55, materials.gold, worldRoot, false, true);
    box(signX, 1.35, alcove.z + 1.45, 0.1, 0.22, 2.55, materials.gold, worldRoot, false, true);
    box(signX, 3.53, alcove.z - 2.62, 0.1, 1.35, 0.22, materials.gold, worldRoot, false, true);
    box(signX, 2.08, alcove.z + 2.62, 0.1, 1.35, 0.22, materials.gold, worldRoot, false, true);
    cylinder(alcove.x, 0.13, alcove.z, 1.08, 0.26, materials.stoneDark, worldRoot, 12);

    const roomLight = new THREE.PointLight(0xff826f, 2.1, 23, 1.9);
    roomLight.position.set(alcove.x, 4.7, alcove.z);
    worldRoot.add(roomLight);
  }

  function buildAbandonedArrowTrap(trap, index) {
    const trapMaterial = new THREE.MeshStandardMaterial({
      color: 0x8f2222,
      emissive: 0x3f0808,
      emissiveIntensity: 0.72,
      roughness: 0.64,
      metalness: 0.34,
    });
    box(0, 0.08, trap.z, 9.25, 0.12, 0.58, trapMaterial, worldRoot, false, true);
    for (let x = -4.05; x <= 4.05; x += 1.35) box(x, 0.17, trap.z, 0.72, 0.08, 0.82, materials.ironDark, worldRoot, false, true);
    const launcherX = trap.direction > 0 ? -4.73 : 4.73;
    for (let offset = -0.48; offset <= 0.48; offset += 0.48) {
      const slit = box(launcherX, 1.38 + offset * 1.15, trap.z, 0.12, 0.18, 0.5, materials.ironDark, worldRoot, false, true);
      slit.rotation.y = index % 2 ? 0.08 : -0.08;
    }
  }

  function buildAbandonedUpperWorld() {
    abandonedWallSegmentsBuilt = 0;
    const upperFloor = new THREE.MeshStandardMaterial({ color: 0x55565b, roughness: 0.93, metalness: 0.04 });
    const upperStone = new THREE.MeshStandardMaterial({ map: stoneTexture, color: 0x656d73, roughness: 0.96 });
    const ember = new THREE.MeshStandardMaterial({ color: 0xb5321e, emissive: 0x5b0c05, emissiveIntensity: 0.72, roughness: 0.64 });

    box(0, -0.68, 0, 92, 1.25, 208, materials.rockDark, worldRoot, false, true);
    box(0, -0.12, 0, ABANDONED_UPPER.width, 0.38, ABANDONED_UPPER.depth, upperFloor, worldRoot, false, true);
    box(0, 0.035, 0, 5.4, 0.07, 168, ember, worldRoot, false, true);

    buildAbandonedSegmentedWall("vertical", -35, -92, 92, [], upperStone);
    buildAbandonedSegmentedWall("vertical", 35, -92, 92, [], upperStone);
    buildAbandonedSegmentedWall("horizontal", -92, -35, 35, [{ center: 0, width: 7 }], upperStone);
    buildAbandonedSegmentedWall("horizontal", 92, -35, 35, [{ center: 0, width: 7 }], upperStone);
    crenellations(-17.5, -92, 31, 1.1);
    crenellations(17.5, -92, 31, 1.1);
    crenellations(-17.5, 92, 31, 1.1);
    crenellations(17.5, 92, 31, 1.1);

    ABANDONED_UPPER.towerPositions.forEach((tower) => {
      buildTower(tower.x, tower.z);
      addCollider(tower.x, tower.z, 7, 7, -0.2, 7.6);
      const brazier = new THREE.PointLight(0xff6838, 2.4, 28, 1.75);
      brazier.position.set(tower.x * 0.86, 6.1, tower.z * 0.93);
      worldRoot.add(brazier);
      cylinder(tower.x * 0.86, 5.65, tower.z * 0.93, 0.34, 0.42, materials.ironDark, worldRoot, 8);
    });

    buildStoneStaircase(ABANDONED_UPPER.upperPlayerStair.x, ABANDONED_UPPER.upperPlayerStair.z, 1, 4.2, 9);
    buildStoneStaircase(ABANDONED_UPPER.upperRivalStair.x, ABANDONED_UPPER.upperRivalStair.z, -1, 4.2, 9);
    interactables.push({
      kind: "abandonedStairsDown",
      side: "front",
      x: ABANDONED_UPPER.upperPlayerStair.x,
      z: ABANDONED_UPPER.upperPlayerStair.z,
      radius: 3.15,
      label: "GÅ NER TILL LABYRINTEN",
    });

    for (const x of [-24, -12, 12, 24]) for (const z of [-62, -30, 30, 62]) {
      const pillarHeight = 2.2 + ((Math.abs(x + z) / 6) % 3);
      cylinder(x, pillarHeight / 2, z, 0.55, pillarHeight, upperStone, worldRoot, 10);
      cylinder(x, 0.1, z, 1.05, 0.2, materials.stoneDark, worldRoot, 12);
      addCollider(x, z, 1.15, 1.15, -0.2, pillarHeight + 0.1);
    }
    const dragonDais = cylinder(0, 0.11, 0, 7.8, 0.22, materials.stoneDark, worldRoot, 16);
    dragonDais.receiveShadow = true;
    buildSkyDecor();
  }

  function buildAbandonedCastleWorld() {
    if (state.abandonedCastleVisit?.playerFloor === "upper") {
      buildAbandonedUpperWorld();
      return;
    }
    abandonedWallSegmentsBuilt = 0;
    const abandonedStone = new THREE.MeshStandardMaterial({ map: stoneTexture, color: 0x72787a, roughness: 0.98 });
    const abandonedFloor = new THREE.MeshStandardMaterial({ color: 0x4c4a46, roughness: 0.97 });
    const runner = new THREE.MeshStandardMaterial({ color: 0x4d1f29, roughness: 0.94 });

    box(0, -0.65, 0, 74, 1.2, 190, materials.rockDark, worldRoot, false, true);
    box(0, -0.18, 0, 9.6, 0.34, 180, abandonedFloor, worldRoot, false, true);
    box(0, 0.015, 0, 3.7, 0.03, 174, runner, worldRoot, false, true);
    box(0, 6.22, 0, 10, 0.44, 180, materials.rockDark, worldRoot, false, true);

    const rightGaps = ABANDONED_WINGS.filter((wing) => wing.side > 0).map((wing) => ({ center: wing.z, width: 3.4 }));
    const leftGaps = [
      ...ABANDONED_WINGS.filter((wing) => wing.side < 0).map((wing) => ({ center: wing.z, width: 3.4 })),
      ...ABANDONED_S_ALCOVES.map((alcove) => ({ center: alcove.doorZ, width: 3.4 })),
    ];
    buildAbandonedSegmentedWall("vertical", 5, -90, 90, rightGaps, abandonedStone);
    buildAbandonedSegmentedWall("vertical", -5, -90, 90, leftGaps, abandonedStone);
    buildAbandonedSegmentedWall("horizontal", -90, -5, 5, [{ center: 0, width: 6.4 }], abandonedStone);
    buildAbandonedSegmentedWall("horizontal", 90, -5, 5, [{ center: 0, width: 6.4 }], abandonedStone);
    ABANDONED_MAZE_BARRIERS.forEach((barrier) => {
      buildAbandonedSegmentedWall(
        "horizontal",
        barrier.z,
        -5,
        5,
        [{ center: barrier.gapX, width: barrier.gapWidth }],
        abandonedStone,
      );
      // A different rune on each divider helps the player remember turns
      // without revealing which room contains the treasure.
      box(-barrier.gapX, 2.75, barrier.z + 0.28, 0.72, 1.35, 0.08, materials.gold, worldRoot, false, true);
    });

    [-82, -60, -36, -12, 12, 36, 60, 82].forEach((z) => {
      const corridorLight = new THREE.PointLight(0xffb36a, 1.25, 18, 2);
      corridorLight.position.set(0, 4.6, z);
      worldRoot.add(corridorLight);
      box(-4.68, 2.75, z, 0.16, 0.85, 0.52, materials.gold, worldRoot, false, true);
      box(4.68, 2.75, z, 0.16, 0.85, 0.52, materials.gold, worldRoot, false, true);
    });

    ABANDONED_ROOMS.forEach((room) => buildAbandonedRoom(room, abandonedStone, abandonedFloor));
    ABANDONED_S_ALCOVES.forEach((alcove) => buildAbandonedSAlcove(alcove, abandonedStone, abandonedFloor));
    ABANDONED_ARROW_TRAPS.forEach((trap, index) => buildAbandonedArrowTrap(trap, index));

    // Forest floor surrounds the whole ruin. The player party approaches from
    // the south/front while the rival party gets an equally real north/rear
    // route, with one lowered drawbridge through each side of the moat.
    box(0, -0.62, 139, 122, 1.15, 58, materials.grass, worldRoot, false, true);
    box(0, -0.62, -139, 122, 1.15, 58, materials.grass, worldRoot, false, true);
    box(-78, -0.62, 0, 58, 1.15, 220, materials.grass, worldRoot, false, true);
    box(78, -0.62, 0, 58, 1.15, 220, materials.grass, worldRoot, false, true);
    box(0, 0.015, 132, 7.2, 0.08, 45, materials.sand, worldRoot, false, true);
    box(0, 0.015, -132, 7.2, 0.08, 45, materials.sand, worldRoot, false, true);
    box(-27, -0.27, ABANDONED_FRONT_BRIDGE.z, 42, 0.44, 15, materials.water, worldRoot, false, true);
    box(27, -0.27, ABANDONED_FRONT_BRIDGE.z, 42, 0.44, 15, materials.water, worldRoot, false, true);
    box(-43, -0.27, 0, 12, 0.44, 192, materials.water, worldRoot, false, true);
    box(43, -0.27, 0, 12, 0.44, 192, materials.water, worldRoot, false, true);
    box(-27, -0.27, ABANDONED_REAR_BRIDGE.z, 42, 0.44, 15, materials.water, worldRoot, false, true);
    box(27, -0.27, ABANDONED_REAR_BRIDGE.z, 42, 0.44, 15, materials.water, worldRoot, false, true);

    ABANDONED_DRAWBRIDGES.forEach((bridge) => buildAbandonedDrawbridgeEntrance(bridge, abandonedStone));

    const forestTrees = [
      [-50, 122, 1.25], [-39, 137, 1.05], [-54, 151, 1.2], [-25, 126, 0.9], [-22, 148, 1.15],
      [50, 122, 1.25], [39, 137, 1.05], [54, 151, 1.2], [25, 126, 0.9], [22, 148, 1.15],
      [-12, 157, 0.92], [13, 158, 1.08], [-46, 158, 0.95], [47, 157, 1.12],
      [-16, 134, 0.95], [16, 135, 1.05], [-10, 164, 1], [10, 166, 0.9],
      [-32, 160, 1.2], [33, 161, 0.98], [-57, 132, 0.9], [57, 134, 1.12],
      [-50, -122, 1.25], [-39, -137, 1.05], [-54, -151, 1.2], [-25, -126, 0.9], [-22, -148, 1.15],
      [50, -122, 1.25], [39, -137, 1.05], [54, -151, 1.2], [25, -126, 0.9], [22, -148, 1.15],
      [-12, -157, 0.92], [13, -158, 1.08], [-46, -158, 0.95], [47, -157, 1.12],
      [-16, -134, 0.95], [16, -135, 1.05], [-10, -164, 1], [10, -166, 0.9],
      [-32, -160, 1.2], [33, -161, 0.98], [-57, -132, 0.9], [57, -134, 1.12],
      [-58, -88, 1.05], [-76, -67, 1.2], [-95, -42, 0.98], [-61, -18, 1.14], [-89, 7, 1.04],
      [-64, 31, 1.22], [-96, 54, 1.08], [-72, 78, 1.16], [-56, 96, 0.95],
      [-68, -96, 1.08], [-84, -82, 0.96], [-59, -55, 1.14], [-102, -15, 1.02],
      [-73, 13, 1.2], [-101, 31, 0.94], [-58, 61, 1.08], [-85, 95, 1.16],
      [58, -88, 1.05], [76, -67, 1.2], [95, -42, 0.98], [61, -18, 1.14], [89, 7, 1.04],
      [64, 31, 1.22], [96, 54, 1.08], [72, 78, 1.16], [56, 96, 0.95],
      [68, -96, 1.08], [84, -82, 0.96], [59, -55, 1.14], [102, -15, 1.02],
      [73, 13, 1.2], [101, 31, 0.94], [58, 61, 1.08], [85, 95, 1.16],
    ];
    forestTrees.forEach(([x, z, scale]) => buildTree(x, z, scale));
    buildSkyDecor();

    if (state.abandonedCastleVisit?.rewardRoute === "dragon") {
      interactables.push({
        kind: "abandonedStairsUp",
        side: "front",
        roomId: ABANDONED_UPPER.playerStairRoomId,
        x: ABANDONED_UPPER.groundPlayerStair.x,
        z: ABANDONED_UPPER.groundPlayerStair.z,
        radius: 3.2,
        label: "GÅ UPP TILL DRAKEN",
      });
    }

    const moneyRoom = ABANDONED_ROOMS.find((room) => room.id === activeAbandonedTreasureRoomId());
    if (moneyRoom && state.abandonedCastleVisit?.treasureAvailable !== false) {
      const moneyX = moneyRoom.x + moneyRoom.side * 4;
      const moneyZ = moneyRoom.z + 2.6;
      abandonedMoneyGroup = new THREE.Group();
      abandonedMoneyGroup.position.set(moneyX, 0, moneyZ);
      worldRoot.add(abandonedMoneyGroup);
      box(0, 0.48, 0, 2.65, 0.92, 1.55, materials.woodDark, abandonedMoneyGroup);
      box(0, 0.98, 0, 2.75, 0.14, 1.65, materials.gold, abandonedMoneyGroup);
      box(-0.82, 0.48, -0.81, 0.18, 1.02, 0.12, materials.gold, abandonedMoneyGroup);
      box(0.82, 0.48, -0.81, 0.18, 1.02, 0.12, materials.gold, abandonedMoneyGroup);
      for (let index = 0; index < 18; index++) {
        const coin = cylinder(-0.9 + (index % 6) * 0.34, 1.12 + Math.floor(index / 6) * 0.1, -0.55 + Math.floor(index / 6) * 0.48, 0.17, 0.07, materials.gold, abandonedMoneyGroup, 12);
        coin.rotation.x = Math.PI / 2;
        coin.rotation.z = index * 0.37;
      }
      const gem = addMesh(new THREE.OctahedronGeometry(0.46, 0), materials.gem, abandonedMoneyGroup);
      gem.position.set(0, 1.68, 0);
      interactables.push({ kind: "infiniteMoney", x: moneyX, z: moneyZ, radius: 2.35, label: "SKATTKAMMARE · SAMLA HELA GRUPPEN" });
    }
  }

  function rebuildWorld() {
    clearGroup(worldRoot);
    clearGroup(actorRoot);
    clearGroup(effectRoot);
    colliders.length = 0;
    interactables.length = 0;
    homeGuardVisuals.length = 0;
    minerVisuals.length = 0;
    towerMarkers.length = 0;
    journeyScenery.length = 0;
    abandonedMoneyGroup = null;
    actorModels.clear();
    if (state.scene === "battle") buildArena();
    else if (state.scene === "journey") buildSeaJourneyWorld();
    else if (state.scene === "abandonedCastle") buildAbandonedCastleWorld();
    else buildHomeWorld(state.scene === "stealth" || state.scene === "mineRaid");
    const visibleAbandonedFloor = state.abandonedCastleVisit?.playerFloor || "ground";
    state.units.filter((unit) => state.scene !== "abandonedCastle" || (unit.abandonedFloor || "ground") === visibleAbandonedFloor).forEach((unit) => {
      const model = makeActor(unit);
      actorModels.set(unit.id, model);
    });
    if (state.scene !== "abandonedCastle" || visibleAbandonedFloor === "ground") state.loot.forEach((loot) => buildLoot(loot));
    updateLighting(true);
  }

  function makeWeaponModel(type, material = materials.iron, parent = null) {
    const group = new THREE.Group();
    if (parent) parent.add(group);
    if (type === "sword") {
      const blade = box(0, 0.75, 0, 0.14, 1.65, 0.08, material, group);
      blade.rotation.z = -0.08;
      box(0, -0.12, 0, 0.72, 0.12, 0.18, materials.gold, group);
      box(0, -0.48, 0, 0.17, 0.65, 0.18, materials.leather, group);
    } else if (type === "bow") {
      const curve = addMesh(new THREE.TorusGeometry(0.58, 0.055, 7, 20, Math.PI * 1.45), materials.wood, group);
      curve.rotation.z = -Math.PI * 0.73;
      const stringMaterial = new THREE.LineBasicMaterial({ color: 0xe9e4d4 });
      const points = [new THREE.Vector3(-0.42, -0.42, 0), new THREE.Vector3(0.02, 0, 0), new THREE.Vector3(-0.42, 0.42, 0)];
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), stringMaterial));
    } else if (type === "shield") {
      const shield = cylinder(0, 0, 0, 0.48, 0.12, materials.ironDark, group, 12);
      shield.rotation.x = Math.PI / 2;
      cylinder(0, 0, -0.08, 0.34, 0.08, materials.blue, group, 12).rotation.x = Math.PI / 2;
    } else if (type === "spear") {
      box(0, 0.7, 0, 0.08, 2.4, 0.08, materials.woodDark, group);
      const tip = addMesh(new THREE.ConeGeometry(0.14, 0.5, 5), materials.iron, group);
      tip.position.y = 2.1;
    }
    return group;
  }

  function buildDragonModel(parent) {
    const scales = new THREE.MeshStandardMaterial({ color: 0x36a443, roughness: 0.6, metalness: 0.08 });
    const darkScales = new THREE.MeshStandardMaterial({ color: 0x123f22, roughness: 0.76 });
    const belly = new THREE.MeshStandardMaterial({ color: 0xb1cf63, emissive: 0x18330c, emissiveIntensity: 0.32, roughness: 0.72 });
    const fire = new THREE.MeshStandardMaterial({ color: 0xffb12e, emissive: 0xff2d00, emissiveIntensity: 1.4, roughness: 0.25 });
    const body = addMesh(new THREE.SphereGeometry(2.6, 18, 13), scales, parent);
    body.scale.set(1.15, 1.18, 1.55);
    body.position.y = 3.25;
    const chest = addMesh(new THREE.SphereGeometry(1.72, 16, 11), belly, parent);
    chest.scale.set(0.82, 1.1, 0.62);
    chest.position.set(0, 3.15, -1.35);
    const neck = addMesh(new THREE.CylinderGeometry(1.12, 1.5, 3.4, 10), scales, parent);
    neck.rotation.x = -0.72;
    neck.position.set(0, 5.15, -2.1);
    const head = addMesh(new THREE.SphereGeometry(1.6, 16, 11), scales, parent);
    head.scale.set(1.1, 0.78, 1.35);
    head.position.set(0, 6.3, -3.9);
    const muzzle = addMesh(new THREE.BoxGeometry(1.9, 0.8, 1.85), darkScales, parent);
    muzzle.position.set(0, 5.95, -5.05);
    for (const x of [-0.72, 0.72]) {
      const horn = addMesh(new THREE.ConeGeometry(0.25, 1.4, 7), materials.ironDark, parent);
      horn.position.set(x, 7.55, -3.25);
      horn.rotation.x = -0.35;
      const eye = addMesh(new THREE.SphereGeometry(0.15, 8, 6), fire, parent, false, false);
      eye.position.set(x * 0.72, 6.55, -5.15);
    }
    for (const side of [-1, 1]) {
      const wing = addMesh(new THREE.ConeGeometry(4.2, 7.8, 3), darkScales, parent);
      wing.position.set(side * 3.65, 5.2, 1.1);
      wing.rotation.z = side * 1.2;
      wing.rotation.x = -0.18;
      const arm = addMesh(new THREE.CylinderGeometry(0.42, 0.62, 3.5, 8), scales, parent);
      arm.position.set(side * 2.9, 2.8, -1.5);
      arm.rotation.z = side * 0.9;
      const hand = addMesh(new THREE.SphereGeometry(0.72, 10, 7), darkScales, parent);
      hand.position.set(side * 4.1, 1.8, -2.35);
      for (let clawIndex = -1; clawIndex <= 1; clawIndex++) {
        const claw = addMesh(new THREE.ConeGeometry(0.12, 0.62, 6), materials.iron, parent);
        claw.position.set(side * (4.35 + clawIndex * 0.12), 1.52, -2.78 - Math.abs(clawIndex) * 0.18);
        claw.rotation.x = Math.PI / 2;
      }
    }
    for (let segment = 0; segment < 6; segment++) {
      const tail = addMesh(new THREE.ConeGeometry(Math.max(0.25, 1.25 - segment * 0.17), 2.65, 9), scales, parent);
      tail.rotation.x = Math.PI / 2;
      tail.position.set(Math.sin(segment * 0.55) * 0.8, 2.4 - segment * 0.14, 3.4 + segment * 1.65);
    }
    parent.userData.dragonBody = body;
    parent.userData.dragonHead = head;
  }

  function makeActor(data) {
    const root = new THREE.Group();
    root.position.set(data.x, data.y || 0, data.z);
    actorRoot.add(root);
    const color = data.color ?? KINGDOM_COLORS[data.team || 0];
    const cloth = data.statue ? null : new THREE.MeshStandardMaterial({ color, roughness: 0.76 });
    const darkCloth = data.statue ? null : new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.62), roughness: 0.82 });
    const body = new THREE.Group();
    root.add(body);

    if (data.dragon) {
      buildDragonModel(body);
    } else if (data.statue) {
      buildGuardianStatue(body, data);
    } else if (data.type === "cavalry") {
      const horse = new THREE.Group();
      body.add(horse);
      box(0, 1.05, 0, 1.05, 1.05, 2.15, materials.leather, horse);
      box(0, 1.55, -1.05, 0.62, 1.15, 0.68, materials.leather, horse).rotation.x = -0.25;
      for (const x of [-0.38, 0.38]) for (const z of [-0.65, 0.65]) box(x, 0.37, z, 0.2, 0.9, 0.2, materials.leather, horse);
      const rider = new THREE.Group();
      rider.position.y = 1.55;
      body.add(rider);
      buildHumanoid(rider, cloth, darkCloth, data, 0.82);
      body.userData.leftArm = rider.userData.leftArm;
      body.userData.rightArm = rider.userData.rightArm;
      body.userData.leftLeg = rider.userData.leftLeg;
      body.userData.rightLeg = rider.userData.rightLeg;
      const spear = makeWeaponModel("spear", materials.iron, rider);
      spear.position.set(0.72, 1.2, -0.2);
      spear.rotation.z = -0.28;
      const shield = makeWeaponModel("shield", materials.iron, rider);
      shield.position.set(-0.62, 1.2, -0.18);
    } else {
      buildHumanoid(body, cloth, darkCloth, data, data.type === "villager" ? 0.84 : 1);
    }

    root.userData.body = body;
    root.userData.data = data;
    root.traverse((part) => { if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; } });
    return root;
  }

  function buildGuardianStatue(parent, data) {
    const torso = box(0, 1.65, 0, 1.16, 1.55, 0.72, materials.stoneDark, parent);
    torso.name = "torso";
    const head = addMesh(new THREE.DodecahedronGeometry(0.47, 0), materials.stone, parent);
    head.position.y = 2.72;
    const helmet = addMesh(new THREE.ConeGeometry(0.55, 0.7, 5), materials.ironDark, parent);
    helmet.position.y = 3.28;
    const leftArm = box(-0.77, 1.62, 0, 0.34, 1.46, 0.38, materials.stoneDark, parent);
    const rightArm = box(0.77, 1.62, 0, 0.34, 1.46, 0.38, materials.stoneDark, parent);
    const leftLeg = box(-0.31, 0.52, 0, 0.42, 1.08, 0.48, materials.rock, parent);
    const rightLeg = box(0.31, 0.52, 0, 0.42, 1.08, 0.48, materials.rock, parent);
    if (data.weapon === "bow") {
      const bow = makeWeaponModel("bow", materials.wood, leftArm);
      bow.scale.setScalar(0.92);
      bow.position.set(-0.08, -0.48, -0.42);
      bow.rotation.y = Math.PI / 2;
    } else {
      const sword = makeWeaponModel("sword", materials.ironDark, rightArm);
      sword.scale.setScalar(0.78);
      sword.position.set(0, -0.82, -0.24);
      sword.rotation.z = -0.38;
      if (data.shield !== false) {
        const shield = makeWeaponModel("shield", materials.ironDark, leftArm);
        shield.scale.setScalar(0.92);
        shield.position.set(-0.08, -0.36, -0.45);
      }
    }
    const eyeGroup = new THREE.Group();
    eyeGroup.name = "statueEyes";
    parent.add(eyeGroup);
    for (const x of [-0.16, 0.16]) {
      const eye = addMesh(new THREE.SphereGeometry(0.055, 7, 5), materials.gem, eyeGroup, false, false);
      eye.position.set(x, 2.77, -0.43);
    }
    parent.userData.leftArm = leftArm;
    parent.userData.rightArm = rightArm;
    parent.userData.leftLeg = leftLeg;
    parent.userData.rightLeg = rightLeg;
    parent.userData.statueEyes = eyeGroup;
  }

  function buildHumanoid(parent, cloth, darkCloth, data, scale = 1) {
    const torso = box(0, 1.45 * scale, 0, 0.92 * scale, 1.28 * scale, 0.54 * scale, cloth, parent);
    torso.name = "torso";
    const head = addMesh(new THREE.SphereGeometry(0.39 * scale, 14, 10), materials.skin, parent);
    head.position.y = 2.38 * scale;
    const helmet = addMesh(new THREE.SphereGeometry(0.405 * scale, 14, 7, 0, TAU, 0, Math.PI / 2), data.king ? materials.gold : materials.ironDark, parent);
    helmet.position.y = 2.45 * scale;
    const leftArm = box(-0.63 * scale, 1.42 * scale, 0, 0.26 * scale, 1.18 * scale, 0.28 * scale, cloth, parent);
    const rightArm = box(0.63 * scale, 1.42 * scale, 0, 0.26 * scale, 1.18 * scale, 0.28 * scale, cloth, parent);
    leftArm.name = "leftArm";
    rightArm.name = "rightArm";
    const leftLeg = box(-0.23 * scale, 0.48 * scale, 0, 0.32 * scale, 0.96 * scale, 0.38 * scale, darkCloth, parent);
    const rightLeg = box(0.23 * scale, 0.48 * scale, 0, 0.32 * scale, 0.96 * scale, 0.38 * scale, darkCloth, parent);
    leftLeg.name = "leftLeg";
    rightLeg.name = "rightLeg";
    if (data.king) {
      const crown = addMesh(new THREE.ConeGeometry(0.34 * scale, 0.46 * scale, 5), materials.gold, parent);
      crown.position.y = 2.94 * scale;
    }
    if (data.type === "sword" || (data.king && data.weapon === "sword")) {
      const sword = makeWeaponModel("sword", materials.iron, rightArm);
      sword.scale.setScalar(0.62 * scale);
      sword.position.set(0, -0.68, -0.2);
      sword.rotation.z = -0.35;
      const shield = makeWeaponModel("shield", materials.iron, leftArm);
      shield.scale.setScalar(0.72 * scale);
      shield.position.set(-0.05, -0.3, -0.38);
    } else if (data.type === "archer" || (data.king && data.weapon === "bow")) {
      const bow = makeWeaponModel("bow", materials.wood, leftArm);
      bow.scale.setScalar(0.82 * scale);
      bow.position.set(-0.05, -0.45, -0.35);
      bow.rotation.y = Math.PI / 2;
    } else if (data.type === "miner") {
      const pickaxe = new THREE.Group();
      rightArm.add(pickaxe);
      pickaxe.position.set(0.02, -0.7, -0.18);
      pickaxe.rotation.z = -0.24;
      box(0, 0.55, 0, 0.09, 1.5, 0.09, materials.woodDark, pickaxe);
      box(0, 1.28, 0, 0.82, 0.12, 0.14, materials.iron, pickaxe);
      const lamp = cylinder(0, 2.62 * scale, -0.31 * scale, 0.12 * scale, 0.16 * scale, materials.gold, parent, 10);
      lamp.rotation.x = Math.PI / 2;
    }
    parent.userData.leftArm = leftArm;
    parent.userData.rightArm = rightArm;
    parent.userData.leftLeg = leftLeg;
    parent.userData.rightLeg = rightLeg;
  }

  const weaponRig = new THREE.Group();
  camera.add(weaponRig);
  weaponRig.position.set(0.53, -0.46, -1.08);
  const hand = addMesh(new THREE.SphereGeometry(0.115, 12, 9), materials.skin, weaponRig, false, false);
  hand.scale.set(1.25, 1.6, 1.1);
  hand.position.set(0.02, -0.05, 0.05);
  const sleeve = cylinder(0.02, -0.22, 0.08, 0.13, 0.36, materials.blue, weaponRig, 10);
  sleeve.rotation.z = -0.15;
  const fpSword = makeWeaponModel("sword", materials.iron, weaponRig);
  fpSword.position.set(0.03, 0.17, -0.04);
  fpSword.scale.setScalar(0.5);
  fpSword.rotation.z = -0.34;
  fpSword.rotation.x = 0.1;
  const fpBow = makeWeaponModel("bow", materials.wood, weaponRig);
  fpBow.position.set(-0.08, 0.17, -0.1);
  fpBow.scale.setScalar(0.56);
  fpBow.rotation.y = Math.PI / 2;
  fpBow.rotation.z = -0.32;
  weaponRig.traverse((part) => {
    part.frustumCulled = false;
    if (!part.isMesh) return;
    part.material = part.material.clone();
    part.material.depthTest = false;
    part.material.depthWrite = false;
    part.renderOrder = 100;
  });

  function makeHomeGuardSpots(total) {
    const spots = [
      [-7, 7], [7, 7], [-9, -5], [9, -5], [-4, 11], [4, 11], [-12, 8], [12, 8],
      [-6, -8], [6, -8], [-15, -2], [15, -2], [-2, 6], [2, 6], [-10, 4], [10, 4],
    ];
    if (total <= spots.length) return spots.slice(0, total);

    const spacing = clamp(Math.sqrt(520 / Math.max(1, total)), 1.05, 2.35);
    for (let z = -10.5; z <= 11 && spots.length < total; z += spacing) {
      for (let x = -16; x <= 16 && spots.length < total; x += spacing) {
        const besideMap = Math.hypot(x, z) < 5.2;
        const besideBed = x < -10.2 && z > -3.2 && z < 5.4;
        const besideStairs = x > 12.2 && z > -3.5 && z < 8;
        const rearDoorRoute = Math.abs(x) < 3.8 && z < -7.5;
        const atPlayerStart = Math.hypot(x, z - 9) < 2.7;
        const tooCloseToPreferredSpot = spots.some(([spotX, spotZ]) => Math.hypot(x - spotX, z - spotZ) < spacing * 0.72);
        if (!besideMap && !besideBed && !besideStairs && !rearDoorRoute && !atPlayerStart && !tooCloseToPreferredSpot) spots.push([x, z]);
      }
    }

    // Extremely large armies are packed more tightly, but every purchased guard still gets a place.
    for (let index = spots.length; index < total; index++) {
      const column = index % 32;
      const row = Math.floor(index / 32) % 22;
      spots.push([-16 + column * (32 / 31), -10.5 + row * (21 / 21)]);
    }
    return spots;
  }

  function buildHomeGuards() {
    const reserved = { sword: 0, archer: 0, cavalry: 0 };
    if (state.scene === "mineDefense") {
      state.units.filter((unit) => unit.team === 0 && unit.alive && UNIT_TYPES.includes(unit.sourceType)).forEach((unit) => reserved[unit.sourceType]++);
    }
    const remaining = Object.fromEntries(UNIT_TYPES.map((type) => [type, Math.max(0, state.guards[type] - reserved[type])]));
    const filledTowerIndices = state.towerSlots.map((filled, index) => filled ? index : -1).filter((index) => index >= 0);
    const visibleTowerIndices = filledTowerIndices.slice(0, remaining.archer);
    const assignedArchers = visibleTowerIndices.length;
    const floorGuardTotal = UNIT_TYPES.reduce((total, type) => total + Math.max(0, remaining[type] - (type === "archer" ? assignedArchers : 0)), 0);
    const spots = makeHomeGuardSpots(floorGuardTotal);
    let spot = 0;
    UNIT_TYPES.forEach((type) => {
      const assigned = type === "archer" ? assignedArchers : 0;
      const count = Math.max(0, remaining[type] - assigned);
      for (let i = 0; i < count; i++) {
        const [x, z] = spots[spot++];
        const data = { id: `home-${type}-${i}`, team: 0, type, x, z, hp: 100, alive: true, color: KINGDOM_COLORS[0] };
        const model = makeActor(data);
        homeGuardVisuals.push({ data, model, villager: false });
      }
    });
    state.towerSlots.forEach((filled, index) => {
      if (!filled || !visibleTowerIndices.includes(index)) return;
      const [x, z] = [[-20, -14], [20, -14], [-20, 14], [20, 14]][index];
      const data = { id: `tower-${index}`, team: 0, type: "archer", x, z, y: 5.55, hp: 100, alive: true, color: KINGDOM_COLORS[0] };
      const model = makeActor(data);
      homeGuardVisuals.push({ data, model, villager: false, tower: true });
    });
  }

  function buildLoot(loot) {
    const material = loot.kind === "diamond"
      ? new THREE.MeshStandardMaterial({ color: 0x4fe8ff, emissive: 0x08768e, emissiveIntensity: 0.9, roughness: 0.18, metalness: 0.18 })
      : materials.gold;
    const mesh = loot.kind === "diamond"
      ? addMesh(new THREE.OctahedronGeometry(0.48, 0), material, effectRoot)
      : cylinder(loot.x, 0.45, loot.z, 0.42, 0.14, material, effectRoot, 16);
    if (loot.kind === "diamond") mesh.position.set(loot.x, 0.7, loot.z);
    mesh.userData.lootId = loot.id;
    loot.mesh = mesh;
  }

  function resetPlayerForHome() {
    Object.assign(state.player, { x: 0, y: 0, z: 9, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0, swing: 0, abandonedFloor: null, abandonedDamagedAt: null, abandonedHealSecondsRemaining: 0 });
  }

  function startGame() {
    enableSound();
    state.screen = "playing";
    state.scene = "home";
    state.paused = false;
    setVisible(ui.menu, false);
    setVisible(ui.hud, true);
    setVisible(ui.touch, touchDevice);
    setVisible(ui.pauseButton, true);
    resetPlayerForHome();
    rebuildWorld();
    canvas.focus();
    const startNotice = state.loadNotice;
    state.loadNotice = "";
    showToast(startNotice || "VÄLKOMMEN, ERS MAJESTÄT!", startNotice ? 3400 : 2200);
    updateHud();
    sfx("click");
  }

  function availableGuards(type) {
    if (type !== "archer") return state.guards[type];
    return Math.max(0, state.guards.archer - state.towerSlots.filter(Boolean).length);
  }

  function selectionAvailable(type, selection = state.selection) {
    if (type === "archer" && ["attack", "stealth", "mineRaid", "mineDefense", "abandonedCastle"].includes(selection?.kind)) return state.guards.archer;
    return availableGuards(type);
  }

  function showQuestion(title, text, yes, no, yesLabel = "JA", noLabel = "NEJ", options = {}) {
    state.question = { yes, no, third: options.third || null, back: options.back || null };
    if (ui.questionTitle) ui.questionTitle.textContent = title;
    if (ui.questionText) ui.questionText.textContent = text;
    if (ui.questionYes) ui.questionYes.textContent = yesLabel;
    if (ui.questionNo) ui.questionNo.textContent = noLabel;
    if (ui.questionThird) {
      ui.questionThird.textContent = options.thirdLabel || "MER";
      setVisible(ui.questionThird, Boolean(options.third));
    }
    if (ui.question) ui.question.dataset.mode = options.mode || "confirm";
    ui.questionActions?.classList.toggle("mission-choice", ["mission", "reward"].includes(options.mode));
    ui.questionActions?.classList.toggle("travel-mission-choice", options.mode === "travel-mission");
    if (ui.questionBack) {
      ui.questionBack.textContent = options.backLabel || "TILLBAKA";
      setVisible(ui.questionBack, Boolean(options.back));
    }
    setModal("question", true);
  }

  function answerQuestion(answer) {
    const question = state.question;
    state.question = null;
    setModal(null, false);
    sfx("click");
    if (!question) return;
    if (answer === "third") question.third?.();
    else (answer ? question.yes : question.no)?.();
  }

  function backQuestion() {
    const question = state.question;
    state.question = null;
    setModal(null, false);
    question?.back?.();
  }

  function openWorldMap(mode = "view") {
    if (state.scene !== "home") return;
    state.mapMode = mode === "travel" ? "travel" : "view";
    populateMap();
    const mapDialog = ui.map?.querySelector(".map-dialog");
    if (mapDialog) mapDialog.dataset.mapMode = state.mapMode;
    if (ui.mapDescription) ui.mapDescription.textContent = state.mapMode === "travel"
      ? "Vart vill du resa? Välj ett rike eller det övergivna jätteslottet."
      : "Här ser du hur rikena och haven ligger. Uppdrag startas vid långskeppen i hamnen.";
    if (ui.mapTip) ui.mapTip.innerHTML = state.mapMode === "travel"
      ? '<span aria-hidden="true">⛵</span> RESAN TAR TRE SPELDYGN · 18 MINUTER'
      : '<span aria-hidden="true">⚓</span> GÅ TILL HAMNEN OCH KLIV OMBORD FÖR ATT VÄLJA UPPDRAG';
    setModal("map", true);
    sfx("click");
  }

  function kingdomAtEnemyWar(index) {
    return Boolean(state.enemyWar && [state.enemyWar.attacker, state.enemyWar.defender].includes(index));
  }

  function startEnemyWar(attackerOverride = null, defenderOverride = null, durationOverride = 45) {
    if (state.phase !== "day" || state.enemyWar || state.enemyWarTriggered) return false;
    let attacker = Number.isInteger(attackerOverride) ? clamp(attackerOverride, 1, 6) : 1 + Math.floor(seeded() * 6);
    let defender = Number.isInteger(defenderOverride) ? clamp(defenderOverride, 1, 6) : null;
    if (!defender || defender === attacker) {
      const offset = 1 + Math.floor(seeded() * 5);
      defender = 1 + ((attacker - 1 + offset) % 6);
    }
    const duration = clamp(Number(durationOverride) || 45, 5, 120);
    state.enemyWar = { attacker, defender, duration, remaining: duration, day: state.day };
    state.enemyWarTriggered = true;
    if (state.modal === "map") populateMap();
    showToast(`FIENDEKUNG ${attacker} OCH FIENDEKUNG ${defender} HAR STARTAT KRIG!`, 2800);
    return true;
  }

  function startIncomingEnemyJourney(kind, attacker) {
    if (state.enemyJourney || !state.kingdoms[attacker] || state.kingdoms[attacker].player) return false;
    state.enemyJourney = {
      kind,
      attacker,
      totalSeconds: SEA_JOURNEY_SECONDS,
      remainingSeconds: SEA_JOURNEY_SECONDS,
      arrived: false,
    };
    showToast(`FIENDEKUNG ${attacker} SEGLAR MOT DITT RIKE · ANKOMMER OM 18 MINUTER`, 3600);
    if (state.modal === "map") populateMap();
    return true;
  }

  function updateIncomingEnemyJourney(dt) {
    const voyage = state.enemyJourney;
    if (!voyage) return;
    voyage.remainingSeconds = Math.max(0, voyage.remainingSeconds - dt);
    voyage.arrived = voyage.remainingSeconds <= 1e-9;
    if (!voyage.arrived || state.scene !== "home" || state.modal || state.sleeping > 0) return;
    state.enemyJourney = null;
    if (voyage.kind === "attack") {
      showToast(`FIENDEKUNG ${voyage.attacker} HAR KOMMIT MED SITT LÅNGSKEPP!`, 2600);
      openSelection("attack", voyage.attacker, 20, true);
    } else if (state.miners > 0) {
      showToast(`FIENDEKUNG ${voyage.attacker} HAR KOMMIT FÖR ATT STJÄLA MINERS!`, 2600);
      const arrivalPhase = state.phase;
      state.phase = "night";
      state.nightMineRaidTriggered = false;
      triggerIncomingMineRaid(voyage.attacker);
      state.phase = arrivalPhase;
    } else {
      showToast(`FIENDEKUNG ${voyage.attacker} HITTADE INGA MINERS OCH SEGLADE HEM`, 2600);
    }
  }

  function finishEnemyWar(announce = true) {
    const war = state.enemyWar;
    if (!war) return false;
    state.enemyWar = null;
    if (state.modal === "map") populateMap();
    if (announce) showToast(`KRIGET MELLAN RIKE ${war.attacker} OCH RIKE ${war.defender} ÄR SLUT`, 2300);
    return true;
  }

  function updateEnemyWar(dt) {
    if (state.phase !== "day") return;
    if (state.enemyWar) {
      state.enemyWar.remaining = Math.max(0, state.enemyWar.remaining - dt);
      if (state.enemyWar.remaining <= 0) finishEnemyWar();
      return;
    }
    if (!state.enemyWarTriggered && state.phaseElapsed >= state.enemyWarAt && !state.modal) startEnemyWar();
  }

  function populateMap() {
    if (!ui.mapGrid) return;
    ui.mapGrid.replaceChildren();
    state.kingdoms.forEach((kingdom) => {
      const button = document.createElement("button");
      button.type = "button";
      const atWar = kingdomAtEnemyWar(kingdom.index);
      const sailingToPlayer = state.enemyJourney?.attacker === kingdom.index;
      const warOpponent = atWar
        ? state.enemyWar.attacker === kingdom.index ? state.enemyWar.defender : state.enemyWar.attacker
        : null;
      button.className = `kingdom-node${kingdom.player ? " player-kingdom" : " enemy-kingdom"}${atWar ? " kingdom-at-war" : ""}${sailingToPlayer ? " kingdom-sailing" : ""}`;
      button.dataset.kingdom = String(kingdom.index);
      if (atWar || state.mapMode === "view" || kingdom.player) button.setAttribute("aria-disabled", "true");
      const miners = kingdom.player ? state.miners : kingdom.miners;
      const minerLabel = miners === 1 ? "MINER" : "MINERS";
      const archerLabel = kingdom.towerArchers === 1 ? "TORNSKYTT" : "TORNSKYTTAR";
      button.setAttribute("aria-label", kingdom.player
        ? `Din borg, du har ${miners} ${minerLabel.toLowerCase()}`
        : atWar
          ? `Fiendeborg ${kingdom.index} är i krig mot rike ${warOpponent} och kan inte attackeras nu`
          : `Fiendeborg ${kingdom.index}, ${miners} ${minerLabel.toLowerCase()}, ${kingdom.towerArchers} ${archerLabel.toLowerCase()}`);
      button.innerHTML = kingdom.player
        ? `<span class="castle-symbol" aria-hidden="true">♜</span><strong>DIN BORG</strong><small>DU ÄR HÄR · ${miners} ${minerLabel}</small>`
        : `<span class="castle-symbol" aria-hidden="true">♜</span><strong>FIENDEBORG ${kingdom.index}</strong>${atWar ? `<span class="war-badge">⚔ KRIG MOT RIKE ${warOpponent}</span>` : sailingToPlayer ? `<span class="war-badge">⛵ PÅ VÄG MOT DIG · ${Math.ceil(state.enemyJourney.remainingSeconds / 60)} MIN</span>` : ""}<small class="kingdom-stats"><span class="kingdom-stat">⛏ ${miners} ${minerLabel}</span><span class="kingdom-stat">➶ ${kingdom.towerArchers} ${archerLabel}</span></small>`;
      button.addEventListener("click", () => {
        if (state.mapMode === "view") {
          showToast(kingdom.player ? "DET HÄR ÄR DITT RIKE" : `FIENDERIKE ${kingdom.index} · RES DIT FRÅN HAMNEN`);
          return;
        }
        chooseKingdom(kingdom.index, true);
      });
      ui.mapGrid.append(button);
    });
    const abandoned = document.createElement("button");
    abandoned.type = "button";
    abandoned.className = "kingdom-node abandoned-castle";
    abandoned.dataset.castle = ABANDONED_CASTLE.id;
    abandoned.setAttribute("aria-label", "Utforska det övergivna jätteslottet med 7 stora rum, 28 små rum och 35 levande statyer. Högst 10 vakter får följa med.");
    abandoned.innerHTML = `
      <span class="abandoned-castle-art" aria-hidden="true"></span>
      <strong>${ABANDONED_CASTLE.name}</strong>
      <small class="abandoned-castle-details">
        <span>LIKA STORT SOM 7 SLOTT</span>
        <span>UTFORSKA 35 RUM · MAX 10 VAKTER</span>
      </small>`;
    abandoned.addEventListener("click", () => {
      if (state.mapMode === "view") {
        showToast("DET ÖVERGIVNA JÄTTESLOTTET · RES DIT FRÅN HAMNEN");
        return;
      }
      openSelection("abandonedCastle", null, ABANDONED_MAX_GUARDS, false, true);
    });
    ui.mapGrid.append(abandoned);
  }

  function showNightMissionChoice(index, travel = false) {
    showQuestion(
      "VÄLJ NATTLIGT UPPDRAG",
      `Fienderike ${index} har ${state.kingdoms[index].miners} miners. Smyg till borgen efter skatter eller gör en räd mot gruvan.`,
      () => openSelection("stealth", index, 5, false, travel),
      () => openSelection("mineRaid", index, 5, false, travel),
      "SMYGUPPDRAG",
      "GRUVUPPDRAG",
      { mode: "mission", back: () => openWorldMap(travel ? "travel" : "view"), backLabel: "TILLBAKA TILL KARTAN" },
    );
  }

  function showTravelMissionChoice(index) {
    showQuestion(
      "VÄLJ UPPDRAG",
      `Vad vill du göra i fienderike ${index}? Attackera med en armé, smyg till borgen eller gör en räd mot gruvan.`,
      () => openSelection("attack", index, 20, false, true),
      () => openSelection("stealth", index, 5, false, true),
      "ATTACK",
      "SMYGUPPDRAG",
      {
        mode: "travel-mission",
        third: () => openSelection("mineRaid", index, 5, false, true),
        thirdLabel: "GRUVUPPDRAG",
        back: () => openWorldMap("travel"),
        backLabel: "TILLBAKA TILL KARTAN",
      },
    );
  }

  function chooseKingdom(index, travel = false) {
    if (index === 0) {
      showToast("DET HÄR ÄR DIN EGEN BORG");
      return;
    }
    if (kingdomAtEnemyWar(index)) {
      const opponent = state.enemyWar.attacker === index ? state.enemyWar.defender : state.enemyWar.attacker;
      showToast(`FIENDEBORG ${index} ÄR REDAN I KRIG MOT RIKE ${opponent}`);
      return;
    }
    setModal(null, false);
    if (travel) {
      showTravelMissionChoice(index);
      return;
    }
    if (state.phase === "day") {
      showQuestion(
        "VILL DU ATTACKERA?",
        `Fiendeborg ${index} försvaras av en kung och 20 vakter.`,
        () => openSelection("attack", index, 20, false, travel),
        () => openWorldMap(travel ? "travel" : "view"),
      );
    } else {
      showNightMissionChoice(index, travel);
    }
  }

  function openSelection(kind, target, max, incoming = false, travel = false) {
    const counts = { sword: 0, archer: 0, cavalry: 0 };
    const minimums = { sword: 0, archer: 0, cavalry: 0 };
    if (kind === "attack" && incoming) {
      minimums.archer = Math.min(state.towerSlots.filter(Boolean).length, max, state.guards.archer);
      counts.archer = minimums.archer;
    }
    if (kind === "stealth") {
      UNIT_TYPES.forEach((type) => { counts[type] = Math.min(state.quickStealth[type], availableGuards(type)); });
      while (Object.values(counts).reduce((sum, value) => sum + value, 0) > max) {
        const type = UNIT_TYPES.find((candidate) => counts[candidate] > 0);
        if (!type) break;
        counts[type]--;
      }
    }
    state.selection = { kind, target, max, counts, minimums, incoming, travel };
    if (ui.selectionTitle) {
      ui.selectionTitle.textContent = kind === "attack"
        ? "VÄLJ DIN ARMÉ"
        : kind === "abandonedCastle"
          ? "VÄLJ GRUPP TILL JÄTTESLOTTET"
        : kind === "stealth"
          ? "VÄLJ SMYGGRUPP"
          : kind === "mineDefense"
            ? "FÖRSVARA GRUVAN"
            : "VÄLJ GRUVGRUPP";
    }
    if (ui.selectionCopy) {
      ui.selectionCopy.textContent = kind === "attack"
        ? "Högst 20 av dina egna vakter får följa med."
        : kind === "abandonedCastle"
          ? "Högst tio egna vakter får följa med in bland de 35 levande statyerna. Du får också gå ensam."
        : kind === "mineDefense"
          ? "En fiendekung anfaller din gruva. Välj högst fem vakter som försvar."
          : kind === "mineRaid"
            ? "Högst fem vakter får följa med för att besegra gruvans försvar och stjäla miners."
            : "Högst fem vakter. Du får också gå helt ensam.";
    }
    if (ui.selectionConfirm) {
      ui.selectionConfirm.textContent = travel
        ? "BÖRJA RESAN"
        : kind === "attack"
        ? "STARTA KRIGET"
        : kind === "abandonedCastle"
          ? "UTFORSKA JÄTTESLOTTET"
        : kind === "stealth"
          ? "STARTA SMYGUPPDRAG"
          : kind === "mineDefense"
            ? "FÖRSVARA GRUVAN"
            : "STARTA GRUVUPPDRAG";
    }
    if (ui.selectionCancel) ui.selectionCancel.textContent = incoming ? "STRID UTAN FLER VAKTER" : "TILLBAKA";
    updateSelectionUi();
    setModal("selection", true);
  }

  function updateSelectionUi() {
    const selection = state.selection;
    if (!selection) return;
    UNIT_TYPES.forEach((type) => {
      const count = selection.counts[type];
      const available = selectionAvailable(type, selection);
      const countNode = $(`[data-unit-count="${type}"]`);
      const availableNode = $(`[data-unit-available="${type}"]`);
      if (countNode) countNode.textContent = String(count);
      if (availableNode) availableNode.textContent = `AV ${available}`;
      $$(`[data-unit="${type}"][data-delta]`).forEach((button) => {
        const delta = Number(button.dataset.delta);
        const total = Object.values(selection.counts).reduce((sum, value) => sum + value, 0);
        button.disabled = delta > 0
          ? count >= available || total >= selection.max
          : count <= (selection.minimums?.[type] || 0);
      });
    });
    const total = Object.values(selection.counts).reduce((sum, value) => sum + value, 0);
    if (ui.selectionTotal) ui.selectionTotal.textContent = `${total} / ${selection.max}`;
  }

  function adjustSelection(type, delta) {
    const selection = state.selection;
    if (!selection || !UNIT_TYPES.includes(type)) return;
    const total = Object.values(selection.counts).reduce((sum, value) => sum + value, 0);
    const available = selectionAvailable(type, selection);
    if (delta > 0 && (selection.counts[type] >= available || total >= selection.max)) return;
    selection.counts[type] = clamp(selection.counts[type] + delta, selection.minimums?.[type] || 0, available);
    updateSelectionUi();
    sfx("click");
  }

  function confirmSelection() {
    const selection = state.selection;
    if (!selection) return;
    state.selection = null;
    setModal(null, false);
    if (selection.travel) {
      startSeaJourney(selection.kind, selection.target, selection.counts);
      return;
    }
    if (selection.kind === "attack") startBattle(selection.target, selection.counts, selection.incoming);
    else if (selection.kind === "abandonedCastle") startAbandonedCastle(selection.counts);
    else if (selection.kind === "stealth") startStealth(selection.target, selection.counts);
    else if (selection.kind === "mineRaid") startMineRaid(selection.target, selection.counts);
    else if (selection.kind === "mineDefense") startMineDefense(selection.target, selection.counts);
  }

  function journeyDestinationLabel(kind, target) {
    return kind === "abandonedCastle" ? "ÖVERGIVNA JÄTTESLOTTET" : `FIENDERIKE ${target}`;
  }

  function startSeaJourney(kind, target, counts) {
    const max = kind === "attack" ? 20 : kind === "abandonedCastle" ? ABANDONED_MAX_GUARDS : 5;
    const safeCounts = guardCountsLimitedTo(counts, max);
    state.scene = "journey";
    state.modal = null;
    state.units = [];
    state.loot = [];
    state.battle = null;
    state.stealth = null;
    state.mineRaid = null;
    state.abandonedCastleVisit = null;
    state.journey = {
      kind,
      target,
      counts: { ...safeCounts },
      totalSeconds: SEA_JOURNEY_SECONDS,
      elapsedSeconds: 0,
      remainingSeconds: SEA_JOURNEY_SECONDS,
      swimming: false,
      shipStopped: false,
      completed: false,
      race: null,
      raceCooldown: 0,
      proposalCountdown: 8,
      proposalActive: false,
      applauseRemaining: 0,
      applauseWinner: null,
      racesCompleted: 0,
      playerWins: 0,
      guardWins: 0,
    };
    let index = 0;
    UNIT_TYPES.forEach((type) => {
      for (let count = 0; count < safeCounts[type]; count++, index++) {
        const unit = makeUnit(0, type, -1.3 + (index % 3) * 1.3, -3.6 + Math.floor(index / 3) * 1.35, { journeyGuard: true, sourceType: type });
        unit.y = 1.18;
        unit.facing = 0;
        unit.salute = 0;
        state.units.push(unit);
      }
    });
    Object.assign(state.player, { x: 0, y: 1.2, z: 4.5, yaw: 0, pitch: 0, hp: 100, alive: true });
    rebuildWorld();
    updateCamera();
    updateNearestInteraction();
    updateHud();
    showToast(`RESAN TILL ${journeyDestinationLabel(kind, target)} HAR BÖRJAT · 18 MINUTER`, 3400);
  }

  function setJourneySwimming(swimming) {
    const journey = state.journey;
    if (!journey || state.scene !== "journey") return;
    if (!swimming && journey.race?.status === "racing") {
      showToast("SIMTÄVLINGEN MÅSTE BLI KLAR FÖRST");
      return;
    }
    journey.swimming = Boolean(swimming);
    journey.shipStopped = Boolean(swimming);
    journey.proposalCountdown = swimming ? Math.min(journey.proposalCountdown, 8) : 8;
    journey.proposalActive = false;
    if (swimming) {
      Object.assign(state.player, { x: 9.2, y: -0.86, z: 3.6, yaw: -Math.PI / 2, pitch: 0 });
      state.units.forEach((unit, index) => {
        unit.journeySwimming = true;
        unit.x = index % 2 ? 8.2 + (index % 3) * 1.3 : -8.2 - (index % 3) * 1.3;
        unit.z = 2.4 + Math.floor(index / 2) * 2.1;
        unit.y = -0.82;
      });
      showToast("SKEPPET STANNAR · RESTIDEN FORTSÄTTER ATT RÄKNAS");
    } else {
      Object.assign(state.player, { x: 0, y: 1.2, z: 4.5, yaw: 0, pitch: 0 });
      state.units.forEach((unit, index) => {
        unit.journeySwimming = false;
        unit.x = -1.3 + (index % 3) * 1.3;
        unit.z = -3.6 + Math.floor(index / 3) * 1.35;
        unit.y = 1.18;
      });
      showToast("ALLA ÄR OMBORD · LÅNGSKEPPET SEGLAR IGEN");
    }
  }

  function startSwimRace(guardId = null) {
    const journey = state.journey;
    if (!journey?.swimming || journey.raceCooldown > 0 || journey.race?.status === "racing") return false;
    const guard = state.units.find((unit) => unit.id === guardId && unit.alive) || state.units.find((unit) => unit.alive && unit.journeyGuard);
    if (!guard) {
      showToast("DU BEHÖVER HA MED EN VAKT FÖR ATT TÄVLA");
      return false;
    }
    Object.assign(state.player, { x: 2.5, y: -0.86, z: 12, yaw: 0, pitch: 0 });
    Object.assign(guard, { x: -2.5, y: -0.82, z: 12, journeySwimming: true, facing: Math.PI });
    journey.race = { status: "racing", guardId: guard.id, finishZ: -18, startedAt: state.time, winner: null };
    journey.proposalActive = false;
    journey.applauseRemaining = 0;
    showToast("SIMTÄVLING! SIMMA FRAMÅT TILL DEN GULA BOJEN!", 2500);
    return true;
  }

  function finishSwimRace(winner) {
    const journey = state.journey;
    if (!journey?.race || journey.race.status !== "racing") return;
    journey.race.status = "finished";
    journey.race.winner = winner;
    journey.racesCompleted++;
    if (winner === "king") journey.playerWins++;
    else journey.guardWins++;
    journey.raceCooldown = SWIM_RACE_COOLDOWN_SECONDS;
    journey.applauseRemaining = SWIM_RACE_APPLAUSE_SECONDS;
    journey.applauseWinner = winner;
    journey.proposalActive = false;
    journey.proposalCountdown = SWIM_RACE_COOLDOWN_SECONDS + 6;
    showToast(winner === "king" ? "KUNGEN VANN · ALLA VAKTER APPLÅDERAR!" : "VAKTEN VANN · ALLA VAKTER APPLÅDERAR!", 5000);
  }

  function advanceJourneyClock(dt) {
    state.phaseElapsed += dt;
    const duration = state.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS;
    if (state.phaseElapsed + 1e-9 < duration) return;
    state.phaseElapsed = Math.max(0, state.phaseElapsed - duration);
    if (state.phase === "day") state.phase = "night";
    else {
      state.phase = "day";
      state.day++;
    }
    updateLighting(true);
  }

  function completeSeaJourney() {
    const journey = state.journey;
    if (!journey || journey.completed) return;
    journey.completed = true;
    const { kind, target, counts } = journey;
    state.journey = null;
    if (kind === "attack") startBattle(target, counts, false);
    else if (kind === "stealth") startStealth(target, counts);
    else if (kind === "mineRaid") startMineRaid(target, counts);
    else startAbandonedCastle(counts);
  }

  function updateSeaJourney(dt) {
    const journey = state.journey;
    if (state.scene !== "journey" || !journey) return;
    journey.elapsedSeconds = Math.min(journey.totalSeconds, journey.elapsedSeconds + dt);
    journey.remainingSeconds = Math.max(0, journey.totalSeconds - journey.elapsedSeconds);
    advanceJourneyClock(dt);
    journey.raceCooldown = Math.max(0, journey.raceCooldown - dt);
    journey.applauseRemaining = Math.max(0, journey.applauseRemaining - dt);
    if (journey.applauseRemaining <= 0 && journey.race?.status === "finished") journey.race = null;
    if (journey.swimming && !journey.race && journey.raceCooldown <= 0 && state.units.some((unit) => unit.alive)) {
      journey.proposalCountdown -= dt;
      if (journey.proposalCountdown <= 0 && !journey.proposalActive) {
        journey.proposalActive = true;
        showToast("EN VAKT FÖRESLÅR EN NY SIMTÄVLING!", 2300);
      }
    }
    const race = journey.race;
    if (race?.status === "racing") {
      const guard = state.units.find((unit) => unit.id === race.guardId);
      if (guard?.alive) {
        guard.z -= SWIM_RACE_GUARD_SPEED * dt;
        guard.walk += dt * 7;
        guard.facing = Math.PI;
        if (guard.z <= race.finishZ) finishSwimRace("guard");
      }
      if (state.player.z <= race.finishZ) finishSwimRace("king");
    }
    state.units.filter((unit) => unit.alive).forEach((unit) => {
      const distance = Math.hypot(unit.x - state.player.x, unit.z - state.player.z);
      unit.salute = distance < 3.2 ? 1 : Math.max(0, (unit.salute || 0) - dt * 1.8);
      const model = actorModels.get(unit.id);
      if (!model) return;
      model.position.set(unit.x, unit.y || 0, unit.z);
      model.rotation.y = unit.facing + Math.PI;
      const body = model.userData.body;
      if (body?.userData.rightArm) body.userData.rightArm.rotation.z = -unit.salute * 1.9;
      if (journey.applauseRemaining > 0) {
        const clap = Math.sin(state.time * 15) * 0.85;
        if (body?.userData.rightArm) body.userData.rightArm.rotation.z = -1.1 + clap;
        if (body?.userData.leftArm) body.userData.leftArm.rotation.z = 1.1 - clap;
      }
    });
    if (!journey.shipStopped) {
      journeyScenery.forEach((object) => {
        object.position.z += dt * 2.4;
        if (object.position.z > 115) object.position.z -= 230;
      });
    }
    if (journey.remainingSeconds <= 1e-9) completeSeaJourney();
  }

  function openShop() {
    if (state.phase !== "day") {
      showToast("AFFÄREN ÄR STÄNGD PÅ NATTEN");
      return;
    }
    updateShopUi();
    setModal("shop", true);
  }

  function updateShopUi() {
    UNIT_TYPES.forEach((type) => {
      const owned = $(`[data-owned="${type}"]`);
      if (owned) owned.textContent = String(state.guards[type]);
      const buy = $(`[data-buy="${type}"]`);
      if (buy) buy.disabled = state.money < UNIT_PRICES[type];
    });
    const minersOwned = $('[data-owned="miner"]');
    if (minersOwned) minersOwned.textContent = String(state.miners);
    const buyMinerButton = $('[data-buy="miner"]');
    if (buyMinerButton) {
      buyMinerButton.disabled = state.money < MINER_PRICE || state.miners >= MAX_MINERS;
      const label = buyMinerButton.querySelector("span");
      if (label) label.textContent = state.miners >= MAX_MINERS ? "MAX 9" : "KÖP 1";
    }
    if (ui.sellDiamond) {
      ui.sellDiamond.disabled = state.diamonds < 1;
      ui.sellDiamond.textContent = state.diamonds ? "SÄLJ 1 DIAMANT · +10" : "INGA DIAMANTER ATT SÄLJA";
    }
    updateHud();
  }

  function buyGuards(type) {
    if (!UNIT_TYPES.includes(type)) return;
    const price = UNIT_PRICES[type];
    if (state.money < price) {
      showToast("DU HAR INTE NOG MED PENGAR");
      return;
    }
    state.money -= price;
    state.guards[type] += 2;
    saveProgress();
    rebuildWorld();
    updateShopUi();
    sfx("coin");
    showToast(`TVÅ VAKTER MED ${UNIT_LABELS[type]} ÄR REDO`);
  }

  function buyMiner() {
    if (state.miners >= MAX_MINERS) {
      showToast("GRUVAN HAR REDAN MAX NIO MINERS");
      return;
    }
    if (state.money < MINER_PRICE) {
      showToast("DU HAR INTE NOG MED PENGAR");
      return;
    }
    if (state.miners === 0) state.mineElapsed = 0;
    state.money -= MINER_PRICE;
    state.miners++;
    saveProgress();
    rebuildWorld();
    updateShopUi();
    sfx("coin");
    showToast(`EN MINER JOBBAR NU I GRUVAN (${state.miners}/${MAX_MINERS})`);
  }

  function sellDiamond() {
    if (state.diamonds < 1) return;
    state.diamonds--;
    state.money += 10;
    saveProgress();
    updateShopUi();
    sfx("coin");
    showToast("DIAMANT SÅLD FÖR 10 PENGAR");
  }

  function placeTowerArcher(slot) {
    if (state.towerSlots[slot] || availableGuards("archer") <= 0) return;
    showQuestion(
      "VILL DU PLACERA EN VAKT MED PILBÅGE?",
      "Bågskytten stannar här och vaktar från tornet.",
      () => {
        state.towerSlots[slot] = true;
        saveProgress();
        rebuildWorld();
        showToast("BÅGSKYTTEN VAKTAR TORNET");
      },
      () => {},
    );
  }

  function chooseMineRaider() {
    const candidates = state.kingdoms.slice(1).filter((kingdom) => kingdom.miners < MAX_MINERS);
    if (!candidates.length) return null;
    return candidates[Math.floor(seeded() * candidates.length)].index;
  }

  function resolveSleepingMineRaid(attackerOverride = null, requestedOverride = null) {
    if (state.phase !== "night" || state.nightMineRaidTriggered || state.miners <= 0) return null;
    state.nightMineRaidTriggered = true;
    const attacker = Number.isInteger(attackerOverride) ? attackerOverride : chooseMineRaider();
    if (!attacker || !state.kingdoms[attacker] || state.kingdoms[attacker].player || state.kingdoms[attacker].miners >= MAX_MINERS) return null;
    const requested = Number.isFinite(requestedOverride) ? requestedOverride : 1 + Math.floor(seeded() * 3);
    const transfer = applyMineTransfer("incoming", attacker, requested);
    state.sleepRaidMessage = transfer.transferred > 0
      ? `MEDAN DU SOV STAL FIENDEKUNG ${attacker} ${transfer.transferred} ${transfer.transferred === 1 ? "MINER" : "MINERS"}!`
      : `FIENDEKUNG ${attacker} FÖRSÖKTE PLUNDRA GRUVAN MEN KUNDE INTE TA NÅGON MINER`;
    return transfer;
  }

  function triggerIncomingMineRaid(attacker = chooseMineRaider()) {
    if (state.phase !== "night" || state.scene !== "home" || state.modal || state.nightMineRaidTriggered || state.miners <= 0 || !attacker) return false;
    state.nightMineRaidTriggered = true;
    state.pendingMineDefense = { attacker, requested: 1 + Math.floor(seeded() * 3) };
    saveProgress();
    showToast(`FIENDEKUNG ${attacker} KOMMER FÖR ATT STJÄLA DINA MINERS!`, 2200);
    openSelection("mineDefense", attacker, 5, true);
    return true;
  }

  function sleepOneSecond() {
    resolveSleepingMineRaid();
    setModal(null, false);
    state.sleeping = 1;
    showToast("DU SOVER...", 1100);
  }

  function startNightChoice() {
    state.askedNight = true;
    showQuestion(
      "VILL DU VARA VAKEN?",
      "Välj Ja för att vara vaken och kunna gå på smyg- eller gruvuppdrag. Fiendekungar kan också anfalla din gruva.",
      () => showToast("NATTEN HAR BÖRJAT"),
      () => sleepOneSecond(),
    );
  }

  function makeUnit(team, type, x, z, extra = {}) {
    return {
      id: extra.id || `${state.scene}-${team}-${type}-${state.time.toFixed(3)}-${Math.floor(seeded() * 1e8)}`,
      team,
      type,
      x,
      y: extra.y || 0,
      z,
      hp: Number.isFinite(extra.hp) ? extra.hp : 100,
      maxHp: Number.isFinite(extra.hp) ? extra.hp : 100,
      alive: true,
      king: Boolean(extra.king),
      worker: Boolean(extra.worker),
      statue: Boolean(extra.statue),
      shield: extra.shield === false ? false : Boolean(extra.shield || extra.statue),
      rival: Boolean(extra.rival),
      rivalParty: Boolean(extra.rivalParty || extra.rival),
      broughtGuard: Boolean(extra.broughtGuard),
      searchParty: extra.searchParty || null,
      searchTargetRoomId: null,
      roomId: extra.roomId || null,
      sGuardian: Boolean(extra.sGuardian),
      abandonedFloor: extra.abandonedFloor || (state.scene === "abandonedCastle" ? "ground" : null),
      dragon: Boolean(extra.dragon),
      upperTowerStatue: Boolean(extra.upperTowerStatue),
      journeyGuard: Boolean(extra.journeyGuard),
      journeySwimming: Boolean(extra.journeySwimming),
      invulnerable: Boolean(extra.invulnerable),
      lockedTargetId: extra.lockedTargetId || null,
      infiniteArrows: Boolean(extra.infiniteArrows),
      awake: Boolean(extra.awake),
      attackEverySeconds: Number.isFinite(extra.attackEverySeconds) ? extra.attackEverySeconds : null,
      respawnAfterSeconds: Number.isFinite(extra.respawnAfterSeconds) ? extra.respawnAfterSeconds : ABANDONED_STATUE_RESPAWN_SECONDS,
      respawnTimer: Number(extra.respawnTimer) || 0,
      abandonedDamagedAt: null,
      abandonedHealSecondsRemaining: 0,
      originX: Number.isFinite(extra.originX) ? extra.originX : x,
      originZ: Number.isFinite(extra.originZ) ? extra.originZ : z,
      kingdom: Number.isInteger(extra.kingdom) ? extra.kingdom : team === 0 ? 0 : 1,
      weapon: extra.weapon || (extra.statue ? "sword" : type === "king" ? (seeded() > 0.5 ? "sword" : "bow") : null),
      fixed: Boolean(extra.fixed),
      towerSlot: Number.isInteger(extra.towerSlot) ? extra.towerSlot : null,
      respawned: false,
      cooldown: randomRange(0.1, 0.7),
      facing: team === 0 ? Math.PI : 0,
      walk: randomRange(0, TAU),
      salute: 0,
      color: Number.isFinite(extra.color) ? extra.color : extra.statue ? 0x7b8183 : KINGDOM_COLORS[team === 0 ? 0 : extra.kingdom || 1],
      sourceType: extra.sourceType || type,
      lossRecorded: false,
    };
  }

  function battleTowerPosition(team, slot) {
    const x = [-20.5, -19.1, 19.1, 20.5][clamp(slot, 0, 3)];
    return { x, y: 6.72, z: team === 0 ? 33.25 : -33.25 };
  }

  function chooseAbandonedTreasureRoomId() {
    const choices = ABANDONED_TREASURE_ROOM_IDS.filter((roomId) => roomId !== lastAbandonedTreasureRoomId);
    const roomId = choices[Math.floor(seeded() * choices.length)] || ABANDONED_TREASURE_ROOM_IDS[0];
    lastAbandonedTreasureRoomId = roomId;
    return roomId;
  }

  function activeAbandonedTreasureRoomId() {
    return state.abandonedCastleVisit?.treasureRoomId || ABANDONED_TREASURE_ROOM_IDS[0];
  }

  function makeAbandonedSearchState(partySize = 0, treasureRoomId = activeAbandonedTreasureRoomId()) {
    // The treasure can only be in one of the seven marked halls, but searchers
    // inspect the whole 35-room labyrinth. That keeps the 28 guarded small
    // rooms meaningful and guarantees that every helper first checks a wrong
    // room before somebody calls the group to the real treasury.
    const order = ABANDONED_ROOMS.map((room) => room.id);
    for (let index = order.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(seeded() * (index + 1));
      [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
    }
    // Every searcher must first inspect a wrong room. The treasure then appears
    // soon enough in the independently shuffled route that helpers remain useful.
    const treasureIndex = order.indexOf(treasureRoomId);
    const firstLaterSearch = Math.min(order.length - 1, Math.max(1, partySize));
    const lastLaterSearch = Math.min(order.length - 1, firstLaterSearch + 4);
    const earlySearchIndex = firstLaterSearch + Math.floor(seeded() * (lastLaterSearch - firstLaterSearch + 1));
    [order[treasureIndex], order[earlySearchIndex]] = [order[earlySearchIndex], order[treasureIndex]];
    return {
      order,
      nextIndex: 0,
      claims: {},
      searchedRoomIds: [],
      treasureFound: false,
      foundByUnitId: null,
      foundAt: null,
      announced: false,
      announcementCount: 0,
    };
  }

  function startAbandonedCastle(counts = { sword: 0, archer: 0, cavalry: 0 }) {
    const safeCounts = Object.fromEntries(UNIT_TYPES.map((type) => [type, clamp(Math.floor(Number(counts?.[type]) || 0), 0, state.guards[type])]));
    while (Object.values(safeCounts).reduce((sum, value) => sum + value, 0) > ABANDONED_MAX_GUARDS) {
      const reducible = UNIT_TYPES.find((type) => safeCounts[type] > 0);
      if (!reducible) break;
      safeCounts[reducible]--;
    }
    const rivalCandidates = state.kingdoms.slice(1).filter((kingdom) => !kingdomAtEnemyWar(kingdom.index));
    const rivalKingdom = (rivalCandidates[Math.floor(seeded() * Math.max(1, rivalCandidates.length))] || state.kingdoms[1]).index;
    const treasureRoomId = chooseAbandonedTreasureRoomId();
    const rivalRouteChoice = seeded() < 0.58 ? "dragon" : "treasury";
    state.scene = "abandonedCastle";
    state.units = [];
    state.loot = [];
    state.battle = null;
    state.stealth = null;
    state.mineRaid = null;
    state.mineDefense = null;
    state.lastAbandonedCastleOutcome = null;
    state.abandonedCastleVisit = {
      counts: { ...safeCounts },
      playerFloor: "ground",
      rivalFloor: "ground",
      rewardRoute: null,
      rewardChoicePrompted: false,
      rewardChoiceOpenedAt: null,
      rewardChoiceMadeAt: null,
      rivalRouteChoice,
      playerPartyEnteredUpper: false,
      rivalPartyEnteredUpper: false,
      rivalUpperArrivalTimer: null,
      upperPhase: "dragon",
      upperWarActive: false,
      upperWarResult: null,
      dragonId: "abandoned-upper-dragon",
      dragonDefeated: false,
      dragonDefeatedAt: null,
      dragonRewardClaimed: false,
      dragonRewardPaid: 0,
      upperTowerIds: ABANDONED_UPPER.towerPositions.map((_, index) => `abandoned-upper-tower-${index + 1}`),
      currentRoomId: null,
      visitedRoomIds: [],
      statuesDefeated: 0,
      statueRespawns: 0,
      moneyTakes: 0,
      totalMoneyTaken: 0,
      guardMoneyTaken: 0,
      guardPayoutAccumulator: 0,
      guardPayoutTicks: 0,
      treasureTimerStarted: false,
      treasureStartedAt: null,
      treasureSecondsRemaining: ABANDONED_TREASURE_SECONDS,
      treasureAvailable: true,
      treasureRoomId,
      treasureMaxReached: false,
      treasureUnlocked: false,
      allFriendlyInsideTreasure: false,
      friendlySearch: makeAbandonedSearchState(Object.values(safeCounts).reduce((sum, value) => sum + value, 0), treasureRoomId),
      rivalSearch: makeAbandonedSearchState(11, treasureRoomId),
      rivalKingdom,
      rivalKingId: null,
      rivalReachedMoney: false,
      rivalEscaping: false,
      rivalEscaped: false,
      rivalStolenMoney: 0,
      rivalGuardIds: [],
      enteredCastle: false,
      playerFoundTreasure: false,
      playerEscaping: false,
      playerEscapeSide: null,
      playerEscapeWaitingNotice: false,
      playerKingRespawnedAtHome: false,
      playerDeathCause: null,
      clearedGuardianRoomIds: [],
      arrowTrapActorPositions: {},
      arrowTrapTriggers: Object.fromEntries(ABANDONED_ARROW_TRAPS.map((trap) => [trap.id, {
        count: 0,
        crossingCount: 0,
        lethalTriggerCount: 0,
        safeCrossingCount: 0,
        lastTriggeredBy: null,
        lastTriggeredAt: null,
        lastRequiredGuardianRoomId: null,
        lastCrossingSide: null,
      }])),
    };
    Object.assign(state.player, { x: -6, y: 0, z: ABANDONED_FRONT_BRIDGE.spawnZ, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0, swing: 0, abandonedFloor: "ground", abandonedDamagedAt: null, abandonedHealSecondsRemaining: 0 });

    let followerIndex = 0;
    UNIT_TYPES.forEach((type) => {
      for (let index = 0; index < safeCounts[type]; index++) {
        const x = -10 + (followerIndex % 4) * 2.05;
        const z = ABANDONED_FRONT_BRIDGE.spawnZ + 2.3 + Math.floor(followerIndex / 4) * 1.55;
        state.units.push(makeUnit(0, type, x, z, { sourceType: type, broughtGuard: true, searchParty: "friendly" }));
        followerIndex++;
      }
    });

    ABANDONED_ROOMS.forEach((room) => {
      if ([ABANDONED_UPPER.playerStairRoomId, ABANDONED_UPPER.rivalStairRoomId].includes(room.id)) return;
      state.units.push(makeUnit(2, "statue", room.x, room.z, {
        id: `statue-${room.id}`,
        statue: true,
        roomId: room.id,
        hp: ABANDONED_STATUE_HP,
        attackEverySeconds: room.type === "large" ? ABANDONED_LARGE_STATUE_ATTACK_SECONDS : ABANDONED_STATUE_ATTACK_SECONDS,
        respawnAfterSeconds: ABANDONED_STATUE_RESPAWN_SECONDS,
        weapon: "sword",
        shield: true,
        y: 0.26,
        color: 0x7b8183,
      }));
    });

    ABANDONED_S_ALCOVES.forEach((alcove) => {
      state.units.push(makeUnit(2, "statue", alcove.x, alcove.z, {
        id: `statue-${alcove.id}`,
        statue: true,
        sGuardian: true,
        roomId: alcove.id,
        hp: ABANDONED_STATUE_HP,
        attackEverySeconds: ABANDONED_S_GUARDIAN_ATTACK_SECONDS,
        respawnAfterSeconds: ABANDONED_S_GUARDIAN_RESPAWN_SECONDS,
        weapon: "bow",
        shield: false,
        infiniteArrows: true,
        y: 0.26,
        color: 0x687a83,
      }));
    });

    const rival = makeUnit(1, "king", 6, ABANDONED_REAR_BRIDGE.spawnZ, { king: true, rival: true, rivalParty: true, searchParty: "rival", kingdom: rivalKingdom });
    state.units.push(rival);
    state.abandonedCastleVisit.rivalKingId = rival.id;
    const rivalGuardTypes = ["sword", "archer", "cavalry", "sword", "archer", "cavalry", "sword", "archer", "cavalry", "sword"];
    rivalGuardTypes.forEach((type, index) => {
      const guard = makeUnit(1, type, 10 - (index % 4) * 2.05, ABANDONED_REAR_BRIDGE.spawnZ - 2.3 - Math.floor(index / 4) * 1.55, { rivalParty: true, searchParty: "rival", kingdom: rivalKingdom });
      state.units.push(guard);
      state.abandonedCastleVisit.rivalGuardIds.push(guard.id);
    });
    state.units.push(makeUnit(2, "dragon", ABANDONED_UPPER.dragon.x, ABANDONED_UPPER.dragon.z, {
      id: state.abandonedCastleVisit.dragonId,
      dragon: true,
      abandonedFloor: "upper",
      hp: ABANDONED_DRAGON_HP,
      shield: false,
      weapon: "fire-and-claws",
      color: 0x36a443,
    }));
    ABANDONED_UPPER.towerPositions.forEach((position, index) => {
      state.units.push(makeUnit(2, "archer", position.x, position.z, {
        id: state.abandonedCastleVisit.upperTowerIds[index],
        statue: true,
        upperTowerStatue: true,
        invulnerable: true,
        abandonedFloor: "upper",
        hp: ABANDONED_STATUE_HP,
        weapon: "bow",
        shield: false,
        infiniteArrows: true,
        fixed: true,
        awake: true,
        y: 7.15,
        attackEverySeconds: ABANDONED_UPPER_TOWER_ATTACK_SECONDS,
        respawnAfterSeconds: 0,
        color: 0x4f4447,
      }));
    });
    rebuildWorld();
    showToast("PILFÄLLOR ÄR DÖDLIGA · BESEGRA STATYN MED SVÄRD OCH SKÖLD I STORA RUMMET BREDVID", 4200);
    updateHud();
  }

  function finishAbandonedCastle(playerDied = false) {
    const visit = state.abandonedCastleVisit;
    if (!visit) return;
    const playerDiedInArrowTrap = playerDied && visit.playerDeathCause === "arrowTrap";
    const dead = { sword: 0, archer: 0, cavalry: 0 };
    state.units
      .filter((unit) => unit.team === 0 && !unit.alive && UNIT_TYPES.includes(unit.sourceType))
      .forEach((unit) => dead[unit.sourceType]++);
    UNIT_TYPES.forEach((type) => { state.guards[type] = Math.max(0, state.guards[type] - dead[type]); });
    normalizeTowerSlots();
    const visited = visit.visitedRoomIds.length;
    const moneyTaken = visit.totalMoneyTaken + (visit.dragonRewardPaid || 0);
    state.lastAbandonedCastleOutcome = {
      playerDied,
      deathCause: playerDied ? visit.playerDeathCause || "combat" : null,
      arrowTrapId: visit.playerDeathTrapId || null,
      requiredGuardianRoomId: visit.playerDeathGuardianRoomId || null,
      visitedRoomCount: visited,
      moneyTaken,
      rewardRoute: visit.rewardRoute,
      treasuryMoneyTaken: visit.totalMoneyTaken,
      dragonRewardPaid: visit.dragonRewardPaid || 0,
      dragonDefeated: Boolean(visit.dragonDefeated),
      upperWarResult: visit.upperWarResult || null,
      finishedAt: state.time,
    };
    state.abandonedCastleVisit = null;
    state.units = [];
    state.loot = [];
    state.scene = "home";
    resetPlayerForHome();
    saveProgress();
    rebuildWorld();
    showOutcome(
      playerDied ? playerDiedInArrowTrap ? "PILFÄLLAN BESEGRADE KUNGEN" : "STATYERNA BESEGRADE KUNGEN" : "NI ÄR TILLBAKA FRÅN JÄTTESLOTTET",
      playerDied
        ? `${playerDiedInArrowTrap ? "Statyn med svärd och sköld i rummet bredvid måste besegras före fällan. " : ""}Du började om i din borg. Gruppen hann besöka ${visited} av 35 rum och ta ${moneyTaken} pengar.`
        : `Ni besökte ${visited} av 35 rum och tog ${moneyTaken} pengar. Överlevande vakter är helade till 100 liv.`,
    );
  }

  function startBattle(target, counts, incoming = false) {
    const safeCounts = Object.fromEntries(UNIT_TYPES.map((type) => [type, clamp(Math.floor(Number(counts?.[type]) || 0), 0, state.guards[type])]));
    const placedTowerSlots = state.towerSlots
      .map((filled, slot) => filled ? slot : -1)
      .filter((slot) => slot >= 0);
    if (incoming) safeCounts.archer = Math.max(safeCounts.archer, placedTowerSlots.length);
    while (Object.values(safeCounts).reduce((sum, value) => sum + value, 0) > 20) {
      const reducible = UNIT_TYPES.find((type) => safeCounts[type] > (incoming && type === "archer" ? placedTowerSlots.length : 0));
      if (!reducible) break;
      safeCounts[reducible]--;
    }
    state.scene = "battle";
    state.phaseElapsed = clamp(state.phaseElapsed, 0, DAY_SECONDS - 1);
    state.units = [];
    state.loot = [];
    state.battle = {
      target,
      incoming,
      counts: { ...safeCounts },
      over: false,
      resultTimer: 0,
      result: null,
      playerKingRespawnedAtHome: false,
      enemyKingRespawnedAtHome: false,
    };
    state.stealth = null;
    state.mineRaid = null;
    state.mineDefense = null;
    Object.assign(state.player, { x: 0, y: 0, z: 27, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0 });
    let friendIndex = 0;
    UNIT_TYPES.forEach((type) => {
      for (let i = 0; i < safeCounts[type]; i++) {
        const row = Math.floor(friendIndex / 7);
        const col = friendIndex % 7;
        const towerSlot = incoming && type === "archer" ? placedTowerSlots[i] : undefined;
        const fixed = Number.isInteger(towerSlot);
        const position = fixed ? battleTowerPosition(0, towerSlot) : { x: -9 + col * 3, y: 0, z: 21 - row * 2.6 };
        state.units.push(makeUnit(0, type, position.x, position.z, { fixed, y: position.y, towerSlot }));
        friendIndex++;
      }
    });
    const enemyTowerCount = clamp(state.kingdoms[target]?.towerArchers || 0, 0, 4);
    const enemyCounts = { sword: 1, archer: Math.max(1, enemyTowerCount), cavalry: 1 };
    for (let i = Object.values(enemyCounts).reduce((sum, value) => sum + value, 0); i < 20; i++) enemyCounts[UNIT_TYPES[Math.floor(seeded() * 3)]]++;
    let enemyIndex = 0;
    UNIT_TYPES.forEach((type) => {
      for (let i = 0; i < enemyCounts[type]; i++) {
        const row = Math.floor(enemyIndex / 7);
        const col = enemyIndex % 7;
        const fixed = type === "archer" && i < enemyTowerCount;
        const position = fixed ? battleTowerPosition(1, i) : { x: -9 + col * 3, y: 0, z: -21 + row * 2.6 };
        state.units.push(makeUnit(1, type, position.x, position.z, { kingdom: target, fixed, y: position.y, towerSlot: fixed ? i : undefined }));
        enemyIndex++;
      }
    });
    state.units.push(makeUnit(1, "king", 0, -27, { king: true, kingdom: target }));
    rebuildWorld();
    showToast(incoming ? "FIENDEN ANFALLER DIN BORG!" : "KRIGET HAR BÖRJAT!", 2200);
    updateHud();
  }

  function startStealth(target, counts) {
    state.scene = "stealth";
    state.units = [];
    state.loot = [];
    state.battle = null;
    state.mineRaid = null;
    state.mineDefense = null;
    state.stealth = { target, counts: { ...counts }, deadFollowers: { sword: 0, archer: 0, cavalry: 0 }, result: null, enemyKingRespawnsAfterMission: false };
    state.quickStealth = { sword: 0, archer: 0, cavalry: 0 };
    state.quickStealthIds = [];
    state.enteredEnemyCastle = false;
    Object.assign(state.player, { x: 0, y: 0, z: 25.5, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0 });
    let index = 0;
    UNIT_TYPES.forEach((type) => {
      for (let i = 0; i < counts[type]; i++) {
        state.units.push(makeUnit(0, type, -2 + (index % 3) * 2, 27 + Math.floor(index / 3) * 2, { sourceType: type }));
        index++;
      }
    });
    const defenders = 5 + Math.floor(seeded() * 4);
    for (let i = 0; i < defenders; i++) {
      if (seeded() < 0.5) continue;
      const type = UNIT_TYPES[Math.floor(seeded() * 3)];
      state.units.push(makeUnit(1, type, randomRange(-14, 14), randomRange(-9, 10), { kingdom: target }));
    }
    const towerPositions = [[-20, -14], [20, -14], [-20, 14], [20, 14]];
    for (let i = 0; i < state.kingdoms[target].towerArchers; i++) {
      if (seeded() >= 0.5) continue;
      const [x, z] = towerPositions[i];
      state.units.push(makeUnit(1, "archer", x, z, { kingdom: target, fixed: true, y: 5.55 }));
    }
    if (seeded() < 0.5) state.units.push(makeUnit(1, "king", -12, 1, { king: true, kingdom: target }));
    state.loot.push(
      { id: "loot-money-a", kind: "money", amount: 10, x: -5, z: -4, taken: false },
      { id: "loot-money-b", kind: "money", amount: 10, x: 8, z: 4, taken: false },
      { id: "loot-diamond", kind: "diamond", amount: 1, x: 2, z: -8, taken: false },
    );
    rebuildWorld();
    showToast("SMYG IN, TA FYNDEN OCH ÅTERVÄND ÖVER BRON", 2800);
    updateHud();
  }

  function guardCountsLimitedTo(counts, max) {
    const safe = Object.fromEntries(UNIT_TYPES.map((type) => [type, clamp(Math.floor(Number(counts?.[type]) || 0), 0, state.guards[type])]));
    while (Object.values(safe).reduce((sum, value) => sum + value, 0) > max) {
      const reducible = UNIT_TYPES.find((type) => safe[type] > 0);
      if (!reducible) break;
      safe[reducible]--;
    }
    return safe;
  }

  function calculateMineTransfer(direction, playerMiners, enemyMiners, requested) {
    const playerBefore = clamp(Math.floor(Number(playerMiners) || 0), 0, MAX_MINERS);
    const enemyBefore = clamp(Math.floor(Number(enemyMiners) || 0), 1, MAX_MINERS);
    const wanted = Math.max(0, Math.floor(Number(requested) || 0));
    const transferred = direction === "incoming"
      ? Math.min(wanted, playerBefore, MAX_MINERS - enemyBefore)
      : Math.min(wanted, Math.max(0, enemyBefore - 1), MAX_MINERS - playerBefore);
    return {
      direction,
      requested: wanted,
      transferred,
      playerBefore,
      enemyBefore,
      playerAfter: direction === "incoming" ? playerBefore - transferred : playerBefore + transferred,
      enemyAfter: direction === "incoming" ? enemyBefore + transferred : enemyBefore - transferred,
    };
  }

  function applyMineTransfer(direction, enemyKingdomIndex, requested) {
    const enemyKingdom = state.kingdoms[enemyKingdomIndex];
    if (!["outgoing", "incoming"].includes(direction) || !enemyKingdom || enemyKingdom.player) return null;
    const transfer = calculateMineTransfer(direction, state.miners, enemyKingdom.miners, requested);
    state.miners = transfer.playerAfter;
    enemyKingdom.miners = transfer.enemyAfter;
    state.mineTransferId++;
    state.lastMineTransfer = {
      id: state.mineTransferId,
      source: direction === "outgoing" ? enemyKingdomIndex : 0,
      target: direction === "outgoing" ? 0 : enemyKingdomIndex,
      enemyKingdom: enemyKingdomIndex,
      ...transfer,
    };
    if (transfer.playerBefore === 0 && transfer.playerAfter > 0) state.mineElapsed = 0;
    if (state.miners === 0) state.mineElapsed = 0;
    saveProgress();
    return transfer;
  }

  function startMineRaid(target, counts) {
    target = clamp(Math.floor(Number(target) || 1), 1, state.kingdoms.length - 1);
    const safeCounts = guardCountsLimitedTo(counts, 5);
    state.scene = "mineRaid";
    state.units = [];
    state.loot = [];
    state.battle = null;
    state.stealth = null;
    state.mineDefense = null;
    state.mineRaid = {
      target,
      counts: { ...safeCounts },
      incoming: false,
      defeatedMiners: 0,
      stolenMiners: 0,
      result: null,
      resolved: false,
      enemyKingRespawnedAtHome: false,
    };
    Object.assign(state.player, { x: 0, y: 0, z: -27.5, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0 });

    let friendIndex = 0;
    UNIT_TYPES.forEach((type) => {
      for (let index = 0; index < safeCounts[type]; index++) {
        state.units.push(makeUnit(0, type, -4 + (friendIndex % 5) * 2, -25.8 + Math.floor(friendIndex / 5) * 1.8, { sourceType: type }));
        friendIndex++;
      }
    });

    const defenderCount = 2 + Math.ceil(state.kingdoms[target].miners / 3);
    for (let index = 0; index < defenderCount; index++) {
      const type = UNIT_TYPES[(target + index) % UNIT_TYPES.length];
      const [x, z] = MINE_GUARD_SPOTS[index];
      state.units.push(makeUnit(1, type, x, z, { kingdom: target }));
    }
    if (seeded() < 0.5) state.units.push(makeUnit(1, "king", 5.8, -39.5, { king: true, kingdom: target }));
    for (let index = 0; index < state.kingdoms[target].miners; index++) {
      const [x, z] = MINE_WORKER_SPOTS[index];
      state.units.push(makeUnit(1, "miner", x, z, { worker: true, kingdom: target }));
    }

    rebuildWorld();
    showToast("BESEGRA GRUVANS FÖRSVAR OCH STJÄL MINERS!", 2800);
    updateHud();
  }

  function startMineDefense(attacker, counts) {
    attacker = clamp(Math.floor(Number(attacker) || 1), 1, state.kingdoms.length - 1);
    const safeCounts = guardCountsLimitedTo(counts, 5);
    state.scene = "mineDefense";
    state.units = [];
    state.loot = [];
    state.battle = null;
    state.stealth = null;
    state.mineRaid = null;
    if (!state.pendingMineDefense || state.pendingMineDefense.attacker !== attacker) {
      state.pendingMineDefense = { attacker, requested: 1 + Math.floor(seeded() * 3) };
      saveProgress();
    }
    state.mineDefense = {
      attacker,
      counts: { ...safeCounts },
      over: false,
      result: null,
      resultTimer: 0,
      stolenMiners: 0,
      resolved: false,
      playerKingRespawnedAtHome: false,
      enemyKingRespawnedAtHome: false,
      theftRequested: state.pendingMineDefense.requested,
    };
    Object.assign(state.player, { x: 0, y: 0, z: -27.5, yaw: 0, pitch: 0, hp: 100, alive: true, attackCooldown: 0 });

    let friendIndex = 0;
    UNIT_TYPES.forEach((type) => {
      for (let index = 0; index < safeCounts[type]; index++) {
        state.units.push(makeUnit(0, type, -4 + (friendIndex % 5) * 2, -25.5 + Math.floor(friendIndex / 5) * 1.8, { sourceType: type }));
        friendIndex++;
      }
    });

    const enemyGuardCount = 4 + Math.floor(seeded() * 3);
    for (let index = 0; index < enemyGuardCount; index++) {
      const type = UNIT_TYPES[(attacker + index) % UNIT_TYPES.length];
      const [x, z] = MINE_GUARD_SPOTS[index];
      state.units.push(makeUnit(1, type, x, z, { kingdom: attacker }));
    }
    state.units.push(makeUnit(1, "king", 0, -32, { king: true, kingdom: attacker }));
    rebuildWorld();
    showToast(`FIENDEKUNG ${attacker} ANFALLER DIN GRUVA!`, 2500);
    updateHud();
  }

  function finishMineRaid(title, text) {
    if (!state.mineRaid || state.mineRaid.resolved) return;
    state.mineRaid.resolved = true;
    const dead = { sword: 0, archer: 0, cavalry: 0 };
    state.units.filter((unit) => unit.team === 0 && !unit.alive && !unit.lossRecorded && UNIT_TYPES.includes(unit.sourceType)).forEach((unit) => dead[unit.sourceType]++);
    UNIT_TYPES.forEach((type) => { state.guards[type] = Math.max(0, state.guards[type] - dead[type]); });
    normalizeTowerSlots();
    state.mineRaid = null;
    state.units = [];
    state.loot = [];
    state.scene = "home";
    resetPlayerForHome();
    saveProgress();
    rebuildWorld();
    showOutcome(title, `${text} Överlevande vakter är hemma igen och har läkts till 100 liv.`);
  }

  function stealFromEnemyMine(requestedOverride = null) {
    const raid = state.mineRaid;
    if (!raid || raid.incoming) return;
    const defendersAlive = state.units.some((unit) => unit.team === 1 && unit.alive && !unit.worker);
    if (defendersAlive) {
      showToast("BESEGRA GRUVANS VAKTER FÖRST");
      return;
    }
    const enemyKingdom = state.kingdoms[raid.target];
    const requested = Number.isFinite(requestedOverride) ? requestedOverride : 1 + Math.floor(seeded() * 3);
    const transfer = applyMineTransfer("outgoing", raid.target, requested);
    if (!transfer) return;
    const stolen = transfer.transferred;
    raid.stolenMiners = stolen;
    if (stolen > 0) {
      finishMineRaid(
        "GRUVUPPDRAGET LYCKADES!",
        `Du stal ${stolen} ${stolen === 1 ? "miner" : "miners"}. Fienderiket har ${enemyKingdom.miners} kvar och du har ${state.miners}.`,
      );
      sfx("win");
      return;
    }
    const reason = transfer.playerBefore >= MAX_MINERS
      ? "Din egen gruva är full med nio miners."
      : "Fienderikets sista miner måste stanna kvar.";
    finishMineRaid("INGEN MINER KUNDE STJÄLAS", reason);
  }

  function finishMineDefense(result) {
    if (!state.mineDefense || state.mineDefense.over) return;
    state.mineDefense.over = true;
    state.mineDefense.result = result;
    state.mineDefense.resultTimer = 1.5;
    if (result === "win") {
      state.pendingMineDefense = null;
      saveProgress();
    }
  }

  function resolveMineDefense(requestedOverride = null) {
    const defense = state.mineDefense;
    if (!defense || defense.resolved) return;
    defense.resolved = true;
    const dead = { sword: 0, archer: 0, cavalry: 0 };
    state.units.filter((unit) => unit.team === 0 && !unit.alive && !unit.lossRecorded && UNIT_TYPES.includes(unit.sourceType)).forEach((unit) => dead[unit.sourceType]++);
    UNIT_TYPES.forEach((type) => { state.guards[type] = Math.max(0, state.guards[type] - dead[type]); });
    normalizeTowerSlots();

    let stolen = 0;
    if (defense.result === "lose") {
      const requested = Number.isFinite(requestedOverride) ? requestedOverride : defense.theftRequested;
      state.pendingMineDefense = null;
      const transfer = applyMineTransfer("incoming", defense.attacker, requested);
      stolen = transfer.transferred;
      defense.stolenMiners = stolen;
    } else {
      state.pendingMineDefense = null;
    }

    const won = defense.result === "win";
    const title = won ? "GRUVAN ÄR RÄDDAD!" : "FIENDEN TOG SIG IN I GRUVAN";
    const text = won
      ? "Fiendekungen och vakterna besegrades. Alla dina överlevande miners är kvar."
      : stolen > 0
        ? `Fiendekung ${defense.attacker} stal ${stolen} ${stolen === 1 ? "miner" : "miners"}. Du har ${state.miners} kvar.`
        : "Fienden vann striden men kunde inte bära bort någon miner.";
    state.mineDefense = null;
    state.units = [];
    state.scene = "home";
    resetPlayerForHome();
    saveProgress();
    rebuildWorld();
    showOutcome(title, text);
    sfx(won ? "win" : "lose");
  }

  function finishStealth(playerDied = false) {
    if (!state.stealth) return;
    const dead = { sword: 0, archer: 0, cavalry: 0 };
    state.units.filter((unit) => unit.team === 0 && !unit.alive && UNIT_TYPES.includes(unit.sourceType)).forEach((unit) => dead[unit.sourceType]++);
    UNIT_TYPES.forEach((type) => { state.guards[type] = Math.max(0, state.guards[type] - dead[type]); });
    normalizeTowerSlots();
    saveProgress();
    state.stealth = null;
    state.quickStealth = { sword: 0, archer: 0, cavalry: 0 };
    state.quickStealthIds = [];
    state.units = [];
    state.loot = [];
    state.scene = "home";
    resetPlayerForHome();
    rebuildWorld();
    showOutcome(
      playerDied ? "SMYGUPPDRAGET MISSLYCKADES" : "NI ÄR TILLBAKA",
      playerDied
        ? "Du började om i din borg. Alla överlevande vakter återvände och har 100 liv."
        : "Överlevande vakter är hemma igen och har läkts till 100 liv.",
    );
  }

  function finishBattle(result) {
    if (!state.battle || state.battle.over) return;
    state.battle.over = true;
    state.battle.result = result;
    state.battle.resultTimer = 1.5;
  }

  function resolveBattle() {
    const battle = state.battle;
    if (!battle) return;
    const dead = { sword: 0, archer: 0, cavalry: 0 };
    state.units.filter((unit) => unit.team === 0 && !unit.alive && UNIT_TYPES.includes(unit.sourceType)).forEach((unit) => dead[unit.sourceType]++);
    UNIT_TYPES.forEach((type) => { state.guards[type] = Math.max(0, state.guards[type] - dead[type]); });
    normalizeTowerSlots();
    if (battle.result === "win") state.money += 50;
    else state.money = Math.max(0, state.money - 20);
    saveProgress();
    const title = battle.result === "win" ? "DU VANN KRIGET!" : "DU FÖRLORADE KRIGET";
    const copy = battle.result === "win" ? "Riket får 50 pengar." : "Riket förlorar 20 pengar.";
    state.battle = null;
    state.units = [];
    state.scene = "home";
    resetPlayerForHome();
    rebuildWorld();
    showOutcome(title, copy);
    sfx(battle.result === "win" ? "win" : "lose");
  }

  function showOutcome(title, text) {
    if (ui.outcomeTitle) ui.outcomeTitle.textContent = title;
    if (ui.outcomeText) ui.outcomeText.textContent = text;
    setModal("outcome", true);
    updateHud();
  }

  function updateLighting(force = false) {
    const night = state.scene === "stealth" || state.phase === "night";
    const t = force ? 1 : clamp(FIXED_STEP * 2.4, 0, 1);
    scene.background.lerp(new THREE.Color(night ? 0x101936 : 0x73c9f4), t);
    scene.fog.color.lerp(new THREE.Color(night ? 0x172445 : 0xaddff0), t);
    hemisphere.intensity = lerp(hemisphere.intensity, night ? 0.42 : 1.85, t);
    sun.intensity = lerp(sun.intensity, night ? 0.18 : 2.65, t);
    fill.intensity = lerp(fill.intensity, night ? 0.78 : 0.55, t);
    renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, night ? 0.82 : 1.08, t);
  }

  function floorHeight(x, z, previousY = 0) {
    if (state.scene === "journey") return state.journey?.swimming ? -0.86 : 1.2;
    if (state.scene === "abandonedCastle") return 0;
    if (state.scene === "battle") {
      const edge = Math.max(0, Math.abs(x) - 17.5);
      return Math.min(5.5, edge * 0.82);
    }
    if (x >= 13.3 && x <= 16.9 && z >= -3 && z <= 7.4) return clamp((7.4 - z) / 10.4 * 5.2, 0, 5.2);
    const onNorthSouth = Math.abs(z) >= 10.2 && Math.abs(z) <= 15.4 && Math.abs(x) <= 20.8;
    const onEastWest = Math.abs(x) >= 15.3 && Math.abs(x) <= 20.8 && Math.abs(z) <= 15.4;
    const onTower = Math.hypot(Math.abs(x) - 20, Math.abs(z) - 14) < 4.1;
    if ((previousY > 3.1 || x > 13.1) && (onNorthSouth || onEastWest || onTower)) return 5.2;
    return 0;
  }

  function isMoat(x, z) {
    if (state.scene === "battle") return false;
    if (state.scene === "abandonedCastle") {
      const onGiantBridge = ABANDONED_DRAWBRIDGES.some((bridge) => (
        Math.abs(x - bridge.x) < bridge.width / 2 - 0.05
        && Math.abs(z - bridge.z) < bridge.length / 2 + 0.5
      ));
      const frontMoat = Math.abs(x) < 49 && z > 96 && z < 111;
      const rearMoat = Math.abs(x) < 49 && z > -111 && z < -96;
      const sideMoat = Math.abs(x) > 37 && Math.abs(x) < 49 && z > -109 && z < 111;
      return (frontMoat || rearMoat || sideMoat) && !onGiantBridge;
    }
    const inOuter = Math.abs(x) < 29 && z > -25 && z < 26.8;
    const outsideCastle = Math.abs(x) > 21 || z < -15.2 || z > 15.2;
    const onFrontBridge = Math.abs(x) < 3.15 && z > 13.5 && z < 28;
    const onRearBridge = Math.abs(x - REAR_DRAWBRIDGE.x) < REAR_DRAWBRIDGE.width / 2 - 0.05
      && Math.abs(z - REAR_DRAWBRIDGE.z) < REAR_DRAWBRIDGE.length / 2 + 0.45;
    return inOuter && outsideCastle && !onFrontBridge && !onRearBridge && z < 27;
  }

  function collides(x, z, y) {
    if (state.scene === "journey") {
      if (state.journey?.swimming) return Math.abs(x) > 34 || Math.abs(z) > 31;
      return Math.abs(x) > 1.78 || Math.abs(z) > 5.45;
    }
    if (state.scene === "battle") return Math.abs(x) > 24 || Math.abs(z) > 33;
    if (state.scene === "home" && x > 53.2 && z > 20 && z < 78) return true;
    if (isMoat(x, z)) return true;
    return colliders.some((wall) => y >= wall.minY && y <= wall.maxY && x + PLAYER_RADIUS > wall.minX && x - PLAYER_RADIUS < wall.maxX && z + PLAYER_RADIUS > wall.minZ && z - PLAYER_RADIUS < wall.maxZ);
  }

  function movePlayer(dt) {
    if (!state.player.alive) return;
    let forwardInput = 0;
    let sideInput = 0;
    if (keys.KeyW || keys.ArrowUp) forwardInput += 1;
    if (keys.KeyS || keys.ArrowDown) forwardInput -= 1;
    if (keys.KeyD || keys.ArrowRight) sideInput += 1;
    if (keys.KeyA || keys.ArrowLeft) sideInput -= 1;
    forwardInput += -joystick.y;
    sideInput += joystick.x;
    const magnitude = Math.hypot(forwardInput, sideInput);
    if (magnitude > 1) { forwardInput /= magnitude; sideInput /= magnitude; }
    const sprint = keys.ShiftLeft || keys.ShiftRight;
    const baseSpeed = state.scene === "journey" && state.journey?.swimming ? 3.8 : 4.4;
    const speed = sprint ? baseSpeed * 1.35 : baseSpeed;
    const sin = Math.sin(state.player.yaw);
    const cos = Math.cos(state.player.yaw);
    const vx = (-sin * forwardInput + cos * sideInput) * speed;
    const vz = (-cos * forwardInput - sin * sideInput) * speed;
    const nextX = state.player.x + vx * dt;
    const nextZ = state.player.z + vz * dt;
    if (!collides(nextX, state.player.z, state.player.y)) state.player.x = nextX;
    if (!collides(state.player.x, nextZ, state.player.y)) state.player.z = nextZ;
    const targetY = floorHeight(state.player.x, state.player.z, state.player.y);
    state.player.y = lerp(state.player.y, targetY, clamp(dt * 11, 0, 1));
    state.player.moving = lerp(state.player.moving, magnitude > 0.1 ? 1 : 0, clamp(dt * 9, 0, 1));
    camera.fov = lerp(camera.fov, sprint && magnitude > 0.1 ? 78 : 73, clamp(dt * 7, 0, 1));
    camera.updateProjectionMatrix();
    if (state.scene === "stealth") {
      const insideCourtyard = Math.abs(state.player.x) < 19.1 && state.player.z > -12.6 && state.player.z < 12.6;
      if (insideCourtyard) state.enteredEnemyCastle = true;
      const leftByFrontBridge = Math.abs(state.player.x) < 3.2 && state.player.z > 25.2;
      const leftByRearBridge = Math.abs(state.player.x) < 3.2 && state.player.z < -27.2;
      if (state.enteredEnemyCastle && (leftByFrontBridge || leftByRearBridge)) finishStealth(false);
    } else if (state.scene === "abandonedCastle" && state.abandonedCastleVisit?.playerFloor === "ground") {
      const visit = state.abandonedCastleVisit;
      if (abandonedNavigationZoneAt(state.player.x, state.player.z)) visit.enteredCastle = true;
      const crossedFrontGate = Math.abs(state.player.x) < 4.2 && state.player.z > 91;
      const crossedRearGate = Math.abs(state.player.x) < 4.2 && state.player.z < -91;
      if (visit.enteredCastle && !visit.playerEscaping && (crossedFrontGate || crossedRearGate)) {
        visit.playerEscaping = true;
        visit.playerEscapeSide = crossedRearGate ? "rear" : "front";
        visit.friendlySearch.claims = {};
        abandonedPartyMembers("friendly").forEach((unit) => { unit.searchTargetRoomId = null; });
        showToast(`FLY UT ÖVER DEN ${visit.playerEscapeSide === "rear" ? "BAKRE" : "FRÄMRE"} VINDBRYGGAN · VAKTERNA FÖLJER!`, 2400);
      }
      const playerReachedForest = visit.playerEscapeSide === "rear" ? state.player.z < -138 : state.player.z > 138;
      if (visit.playerEscaping && playerReachedForest) {
        const guardsStillReturning = abandonedPartyMembers("friendly").filter((unit) => (
          visit.playerEscapeSide === "rear" ? unit.z >= -138 : unit.z <= 138
        ));
        if (!guardsStillReturning.length) {
          finishAbandonedCastle(false);
          return;
        }
        if (!visit.playerEscapeWaitingNotice) {
          visit.playerEscapeWaitingNotice = true;
          showToast(`VÄNTA PÅ ${guardsStillReturning.length} ${guardsStillReturning.length === 1 ? "VAKT" : "VAKTER"}`, 2400);
        }
      }
    }
  }

  function updateCamera() {
    const bob = Math.sin(state.time * 10.2) * 0.045 * state.player.moving;
    camera.position.set(state.player.x, state.player.y + EYE_HEIGHT + bob, state.player.z);
    camera.rotation.set(state.player.pitch + Math.sin(state.time * 7.5) * 0.004 * state.player.moving, state.player.yaw, Math.sin(state.time * 5) * 0.006 * state.player.moving);
    const swing = state.player.swing;
    weaponRig.position.x = 0.53 + Math.sin(state.time * 8.6) * 0.018 * state.player.moving;
    weaponRig.position.y = -0.46 + Math.abs(Math.sin(state.time * 8.6)) * 0.018 * state.player.moving - Math.sin(swing * Math.PI) * 0.08;
    weaponRig.rotation.z = state.weapon === "sword" ? -Math.sin(swing * Math.PI) * 0.72 : Math.sin(swing * Math.PI) * 0.08;
    weaponRig.rotation.x = state.weapon === "sword" ? -Math.sin(swing * Math.PI) * 0.28 : Math.sin(swing * Math.PI) * 0.18;
    weaponRig.visible = state.player.alive;
    fpSword.visible = state.player.alive && state.weapon === "sword";
    fpBow.visible = state.player.alive && state.weapon === "bow";
  }

  function nearestEnemyTo(x, z, team, maxRange = Infinity, excludeWorkers = false) {
    let best = null;
    let bestDistance = maxRange;
    const visit = state.scene === "abandonedCastle" ? state.abandonedCastleVisit : null;
    const activeFloor = visit?.playerFloor || "ground";
    state.units.forEach((unit) => {
      if (!unit.alive || unit.team === team || unit.invulnerable || isTowerArcher(unit) || (unit.statue && !unit.awake) || (unit.rivalParty && state.scene === "abandonedCastle" && activeFloor === "ground" && Math.abs(unit.z) > 90) || (excludeWorkers && unit.worker)) return;
      if (visit && abandonedActorFloor(unit) !== activeFloor) return;
      if (visit && activeFloor === "upper") {
        if (visit.upperPhase === "dragon" && [0, 1].includes(team) && !unit.dragon) return;
        if (visit.upperPhase === "war" && [0, 1].includes(team) && ![0, 1].includes(unit.team)) return;
        if (visit.upperPhase === "cleared" && [0, 1].includes(team)) return;
      }
      const distance = Math.hypot(unit.x - x, unit.z - z);
      if (distance < bestDistance) { best = unit; bestDistance = distance; }
    });
    const playerIsHostile = !visit || activeFloor === "ground" || team === 2 || visit.upperPhase === "war";
    if (team !== 0 && state.player.alive && playerIsHostile) {
      const playerDistance = Math.hypot(state.player.x - x, state.player.z - z);
      if (playerDistance < bestDistance) return { player: true, x: state.player.x, z: state.player.z, hp: state.player.hp, alive: true, distance: playerDistance };
    }
    if (best) best.distance = bestDistance;
    return best;
  }

  function hasLineOfSight(from, to, ignoreOriginCollider = false) {
    const distance = Math.hypot(to.x - from.x, to.z - from.z);
    const steps = Math.max(1, Math.ceil(distance / 0.65));
    const fromY = (from.y || 0) + 1.45;
    const toY = (to.y || 0) + 1.25;
    const originColliders = ignoreOriginCollider
      ? new Set(colliders.filter((wall) => {
          const compactTowerFootprint = wall.maxX - wall.minX <= 7.1 && wall.maxZ - wall.minZ <= 7.1;
          return compactTowerFootprint && from.x > wall.minX && from.x < wall.maxX && from.z > wall.minZ && from.z < wall.maxZ;
        }))
      : null;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = lerp(from.x, to.x, t);
      const z = lerp(from.z, to.z, t);
      const y = lerp(fromY, toY, t);
      if (colliders.some((wall) => !originColliders?.has(wall) && y >= wall.minY && y <= wall.maxY && x > wall.minX && x < wall.maxX && z > wall.minZ && z < wall.maxZ)) return false;
    }
    return true;
  }

  function abandonedRoomAt(x, z) {
    return ABANDONED_ROOMS.find((room) => (
      x > room.x - room.width / 2 + 0.12
      && x < room.x + room.width / 2 - 0.12
      && z > room.z - room.depth / 2 + 0.12
      && z < room.z + room.depth / 2 - 0.12
    )) || null;
  }

  function abandonedSAlcoveAt(x, z, margin = 0) {
    return ABANDONED_S_ALCOVES.find((alcove) => (
      x > alcove.x - alcove.width / 2 - margin
      && x < alcove.x + alcove.width / 2 + margin
      && z > alcove.z - alcove.depth / 2 - margin
      && z < alcove.z + alcove.depth / 2 + margin
    )) || null;
  }

  function abandonedZoneAt(x, z) {
    const room = abandonedRoomAt(x, z);
    if (room) return room;
    const alcove = abandonedSAlcoveAt(x, z);
    if (alcove) return { ...alcove, type: "sAlcove" };
    if (Math.abs(x) < 4.78 && z > -89.5 && z < 89.5) return { id: "main-corridor", type: "corridor", x: 0, z };
    return null;
  }

  function abandonedNavigationZoneAt(x, z) {
    const transitionMargin = 0.72;
    const room = ABANDONED_ROOMS.find((entry) => (
      x > entry.x - entry.width / 2 - transitionMargin
      && x < entry.x + entry.width / 2 + transitionMargin
      && z > entry.z - entry.depth / 2 - transitionMargin
      && z < entry.z + entry.depth / 2 + transitionMargin
    ));
    if (room) return room;
    const alcove = abandonedSAlcoveAt(x, z, transitionMargin);
    if (alcove) return { ...alcove, type: "sAlcove" };
    if (Math.abs(x) < 5.3 && z > -90.3 && z < 89.7) return { id: "main-corridor", type: "corridor", x: 0, z };
    return null;
  }

  function abandonedMazeTransitTarget(from, target) {
    const deltaZ = target.z - from.z;
    if (Math.abs(deltaZ) < 0.7) return target;
    const direction = deltaZ < 0 ? -1 : 1;
    const barriers = ABANDONED_MAZE_BARRIERS
      .filter((barrier) => direction < 0
        ? barrier.z < from.z + 0.85 && barrier.z > target.z + 0.25
        : barrier.z > from.z - 0.85 && barrier.z < target.z - 0.25)
      .sort((a, b) => direction < 0 ? b.z - a.z : a.z - b.z);
    const barrier = barriers[0];
    if (!barrier) return target;
    const approachZ = barrier.z - direction * 1.15;
    const beyondZ = barrier.z + direction * 1.15;
    if (Math.abs(from.x - barrier.gapX) > 0.42) {
      const safeZ = direction < 0
        ? Math.max(from.z, barrier.z + 0.78)
        : Math.min(from.z, barrier.z - 0.78);
      return { x: barrier.gapX, z: Number.isFinite(safeZ) ? safeZ : approachZ };
    }
    return { x: barrier.gapX, z: beyondZ };
  }

  function abandonedNavigationTarget(from, target) {
    if (state.scene !== "abandonedCastle") return target;
    const fromZone = abandonedNavigationZoneAt(from.x, from.z);
    const targetZone = abandonedNavigationZoneAt(target.x, target.z);
    if (!fromZone && targetZone && from.z > 87) {
      if (from.z > 118) return { x: 0, z: ABANDONED_FRONT_BRIDGE.bridgeWaypointZ };
      if (from.z > 90) return { x: 0, z: 89.7 };
      return { x: 0, z: ABANDONED_FRONT_BRIDGE.insideWaypointZ };
    }
    if (!fromZone && targetZone && from.z < -87) {
      if (from.z < -118) return { x: 0, z: ABANDONED_REAR_BRIDGE.bridgeWaypointZ };
      if (from.z < -90) return { x: 0, z: -89.7 };
      return { x: 0, z: ABANDONED_REAR_BRIDGE.insideWaypointZ };
    }
    if (!fromZone || !targetZone) return target;
    // Ordinary rooms and the two S alcoves each have one real doorway to the
    // long corridor, so pursuing actors must line up with that opening first.
    if (fromZone.id === targetZone.id && fromZone.type !== "corridor") return target;
    if (fromZone.type === "corridor" && from.z > 88 && target.z < 88) return { x: 0, z: 87.2 };
    if (fromZone.type === "corridor" && from.z < -88 && target.z > -88) return { x: 0, z: -87.2 };

    if (fromZone.type === "sAlcove") {
      const alcove = ABANDONED_S_ALCOVES.find((entry) => entry.id === fromZone.id);
      if (!alcove) return target;
      if (Math.hypot(from.x - alcove.doorX, from.z - alcove.doorZ) > 0.78) return { x: alcove.doorX, z: alcove.doorZ };
      return { x: -3.9, z: alcove.doorZ };
    }

    if (fromZone.type === "small") {
      const exitDoor = ABANDONED_DOORS.find((door) => door.connects.includes(fromZone.id));
      if (exitDoor && Math.hypot(from.x - exitDoor.x, from.z - exitDoor.z) > 0.8) return exitDoor;
      return ABANDONED_ROOMS.find((room) => room.id === `large-${fromZone.wing}`) || target;
    }

    if (fromZone.type === "large") {
      if (targetZone.type === "small" && targetZone.wing === fromZone.wing) {
        const roomDoor = ABANDONED_DOORS.find((door) => door.connects.includes(targetZone.id));
        if (roomDoor && Math.hypot(from.x - roomDoor.x, from.z - roomDoor.z) > 0.8) return roomDoor;
        return target;
      }
      const corridorDoor = ABANDONED_DOORS.find((door) => door.connects.includes(fromZone.id) && door.connects.includes("main-corridor"));
      if (corridorDoor && Math.hypot(from.x - corridorDoor.x, from.z - corridorDoor.z) > 0.8) return corridorDoor;
      return { x: 0, z: fromZone.z };
    }

    if (fromZone.type === "corridor" && targetZone.type !== "corridor") {
      if (targetZone.type === "sAlcove") {
        const alcove = ABANDONED_S_ALCOVES.find((entry) => entry.id === targetZone.id);
        if (!alcove) return target;
        if (Math.abs(from.z - alcove.doorZ) > 0.85) return abandonedMazeTransitTarget(from, { x: 0, z: alcove.doorZ });
        return { x: alcove.doorX, z: alcove.doorZ };
      }
      const targetHall = targetZone.type === "large"
        ? targetZone
        : ABANDONED_ROOMS.find((room) => room.id === `large-${targetZone.wing}`);
      if (!targetHall) return target;
      if (Math.abs(from.z - targetHall.z) > 0.85) return abandonedMazeTransitTarget(from, { x: 0, z: targetHall.z });
      const corridorDoor = ABANDONED_DOORS.find((door) => door.connects.includes(targetHall.id) && door.connects.includes("main-corridor"));
      return corridorDoor || targetHall;
    }
    if (fromZone.type === "corridor" && targetZone.type === "corridor") return abandonedMazeTransitTarget(from, target);
    return target;
  }

  function abandonedTrapGuardianRoomId(trap, deltaZ) {
    if (!trap || Math.abs(deltaZ) <= 1e-9) return null;
    return deltaZ < 0 ? trap.fromFrontGuardianRoomId : trap.fromRearGuardianRoomId;
  }

  function abandonedGuardianRoomCleared(roomId) {
    return Boolean(roomId && state.abandonedCastleVisit?.clearedGuardianRoomIds?.includes(roomId));
  }

  function abandonedCorridorRouteZ(position) {
    const zone = abandonedNavigationZoneAt(position.x, position.z);
    if (!zone) {
      if (position.z > ABANDONED_FRONT_BRIDGE.gateZ) return ABANDONED_FRONT_BRIDGE.gateZ;
      if (position.z < ABANDONED_REAR_BRIDGE.gateZ) return ABANDONED_REAR_BRIDGE.gateZ;
      return position.z;
    }
    if (zone.type === "corridor") return position.z;
    if (zone.type === "sAlcove") return zone.doorZ;
    if (zone.type === "large") return zone.z;
    if (zone.type === "small") return ABANDONED_WINGS[zone.wing - 1]?.z ?? zone.z;
    return position.z;
  }

  function abandonedRequiredGuardianGate(from, target) {
    if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit || !from || !target) return null;
    const fromZ = abandonedCorridorRouteZ(from);
    const targetZ = abandonedCorridorRouteZ(target);
    const deltaZ = targetZ - fromZ;
    if (Math.abs(deltaZ) <= 0.1) return null;
    const direction = deltaZ < 0 ? -1 : 1;
    const crossedTraps = ABANDONED_ARROW_TRAPS
      .filter((trap) => direction < 0
        ? trap.z < fromZ - 0.05 && trap.z > targetZ + 0.05
        : trap.z > fromZ + 0.05 && trap.z < targetZ - 0.05)
      .sort((a, b) => direction < 0 ? b.z - a.z : a.z - b.z);
    for (const trap of crossedTraps) {
      const guardianRoomId = abandonedTrapGuardianRoomId(trap, deltaZ);
      if (abandonedGuardianRoomCleared(guardianRoomId)) continue;
      const room = ABANDONED_ROOMS.find((entry) => entry.id === guardianRoomId);
      if (room) return { trap, room, guardianRoomId, crossingSide: direction < 0 ? "front" : "rear" };
    }
    return null;
  }

  function abandonedGuardianAwareNavigationTarget(unit, target) {
    const gate = unit?.statue ? null : abandonedRequiredGuardianGate(unit, target);
    if (!gate) {
      if (unit) {
        unit.requiredGuardianRoomId = null;
        unit.requiredArrowTrapId = null;
      }
      return abandonedNavigationTarget(unit, target);
    }
    unit.requiredGuardianRoomId = gate.guardianRoomId;
    unit.requiredArrowTrapId = gate.trap.id;
    return abandonedNavigationTarget(unit, gate.room);
  }

  function abandonedMoneyPosition() {
    const room = ABANDONED_ROOMS.find((entry) => entry.id === activeAbandonedTreasureRoomId());
    return room ? { x: room.x + room.side * 4, z: room.z + 2.6 } : { x: 0, z: -84 };
  }

  function abandonedPartyMembers(party, aliveOnly = true) {
    return state.units.filter((unit) => {
      const belongs = party === "friendly" ? unit.broughtGuard && unit.team === 0 : unit.rivalParty && unit.team === 1;
      return belongs && (!aliveOnly || unit.alive);
    });
  }

  function abandonedActorFloor(actor) {
    if (actor?.player) return state.abandonedCastleVisit?.playerFloor || "ground";
    return actor?.abandonedFloor || "ground";
  }

  function abandonedUnitOnVisibleFloor(unit) {
    return state.scene !== "abandonedCastle"
      || abandonedActorFloor(unit) === (state.abandonedCastleVisit?.playerFloor || "ground");
  }

  function abandonedStairGuardianDefeated(roomId) {
    if ([ABANDONED_UPPER.playerStairRoomId, ABANDONED_UPPER.rivalStairRoomId].includes(roomId)) return true;
    const guardian = state.units.find((unit) => unit.id === `statue-${roomId}`);
    return Boolean(guardian && !guardian.alive);
  }

  function chooseAbandonedReward(choice) {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit || !visit.rewardChoicePrompted || visit.rewardRoute || !["treasury", "dragon"].includes(choice)) return false;
    visit.rewardRoute = choice;
    visit.rewardChoiceMadeAt = state.time;
    if (choice === "dragon") {
      visit.treasureAvailable = false;
      visit.treasureUnlocked = false;
      visit.treasureTimerStarted = false;
      visit.treasureStartedAt = null;
      visit.treasureSecondsRemaining = 0;
      rebuildWorld();
      showToast("DU VALDE DRAKEN · DRAKVÄGEN ÄR ÖPPEN VID TRAPPAN!", 3000);
    } else {
      showToast("DU VALDE PENGAR · SAMLA HELA GRUPPEN I SKATTKAMMAREN!", 3000);
    }
    updateHud();
    return true;
  }

  function placeAbandonedPartyOnFloor(party, floor) {
    const members = abandonedPartyMembers(party);
    const spawn = party === "friendly" ? ABANDONED_UPPER.playerSpawn : ABANDONED_UPPER.rivalSpawn;
    const direction = party === "friendly" ? 1 : -1;
    members.forEach((unit, index) => {
      unit.abandonedFloor = floor;
      unit.searchTargetRoomId = null;
      unit.requiredGuardianRoomId = null;
      unit.requiredArrowTrapId = null;
      if (floor === "upper") {
        unit.x = -5.4 + (index % 5) * 2.7;
        unit.z = spawn.z + direction * (3.2 + Math.floor(index / 5) * 2.3);
        unit.y = 0;
        unit.facing = party === "friendly" ? 0 : Math.PI;
      }
    });
  }

  function enterAbandonedUpper(party = "friendly") {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit) return false;
    if (party === "friendly") {
      if (visit.rewardRoute !== "dragon") {
        showToast(
          visit.rewardRoute === "treasury"
            ? "DU HAR VALT PENGAR · DRAKVÄGEN ÄR STÄNGD DET HÄR BESÖKET"
            : "DRAKVÄGEN ÄR STÄNGD · HITTA SKATTKAMMAREN OCH VÄLJ DRAKEN FÖRST",
          2800,
        );
        return false;
      }
      visit.treasureAvailable = false;
      visit.playerFloor = "upper";
      visit.playerPartyEnteredUpper = true;
      visit.playerEnteredUpperAt = state.time;
      Object.assign(state.player, {
        x: ABANDONED_UPPER.playerSpawn.x,
        y: 0,
        z: ABANDONED_UPPER.playerSpawn.z,
        yaw: 0,
        pitch: 0,
        abandonedFloor: "upper",
      });
      placeAbandonedPartyOnFloor("friendly", "upper");
      delete visit.arrowTrapActorPositions["player-king"];
      abandonedPartyMembers("friendly").forEach((unit) => { delete visit.arrowTrapActorPositions[unit.id]; });
      if (visit.rivalRouteChoice === "dragon" && !visit.rivalPartyEnteredUpper) visit.rivalUpperArrivalTimer = 4.5;
      rebuildWorld();
      showToast("DRAKEN HAR 1 500 LIV · DIN GRUPP FÖLJER KUNGEN", 3000);
      return true;
    }

    const rivalKing = state.units.find((unit) => unit.id === visit.rivalKingId && unit.alive);
    if (!rivalKing || visit.rivalPartyEnteredUpper) return false;
    visit.rivalFloor = "upper";
    visit.rivalPartyEnteredUpper = true;
    visit.rivalEnteredUpperAt = state.time;
    visit.rivalUpperArrivalTimer = null;
    placeAbandonedPartyOnFloor("rival", "upper");
    rebuildWorld();
    if (visit.playerFloor === "upper") showToast(`FIENDEKUNG ${visit.rivalKingdom} OCH TIO VAKTER KOMMER UPP · NI HJÄLPS ÅT MOT DRAKEN!`, 3000);
    return true;
  }

  function leaveAbandonedUpper() {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit || visit.playerFloor !== "upper") return false;
    visit.playerFloor = "ground";
    Object.assign(state.player, {
      x: 15,
      y: 0,
      z: 81.15,
      yaw: Math.PI,
      pitch: 0,
      abandonedFloor: "ground",
    });
    abandonedPartyMembers("friendly").forEach((unit, index) => {
      unit.abandonedFloor = "ground";
      unit.x = 12.2 + (index % 4) * 1.75;
      unit.z = 78.4 - Math.floor(index / 4) * 1.5;
      unit.y = 0;
      unit.facing = Math.PI;
      delete visit.arrowTrapActorPositions[unit.id];
    });
    delete visit.arrowTrapActorPositions["player-king"];
    rebuildWorld();
    showToast("HELA DIN ÖVERLEVANDE GRUPP FÖLJDE MED NER", 2200);
    return true;
  }

  function abandonedSearchState(party) {
    const visit = state.abandonedCastleVisit;
    return party === "friendly" ? visit?.friendlySearch : visit?.rivalSearch;
  }

  function releaseAbandonedSearchClaims(party) {
    const search = abandonedSearchState(party);
    if (!search) return;
    const liveIds = new Set(abandonedPartyMembers(party).map((unit) => unit.id));
    Object.entries(search.claims).forEach(([roomId, unitId]) => {
      if (!liveIds.has(unitId)) delete search.claims[roomId];
    });
  }

  function markAbandonedTreasureFound(party, finder = null) {
    const search = abandonedSearchState(party);
    if (!search || search.treasureFound) return false;
    search.treasureFound = true;
    search.foundByUnitId = finder?.id || "player-king";
    search.foundAt = state.time;
    abandonedPartyMembers(party).forEach((unit) => {
      if (unit.searchTargetRoomId && search.claims[unit.searchTargetRoomId] === unit.id) delete search.claims[unit.searchTargetRoomId];
      unit.searchTargetRoomId = null;
    });
    if (party === "friendly") {
      search.announced = true;
      search.announcementCount++;
      showToast(finder?.broughtGuard ? TREASURE_FOUND_TEXT : "DU HITTADE SKATTKAMMAREN!", 3000);
    } else {
      search.announced = true;
      search.announcementCount++;
      showToast(`FIENDEVAKT: ${TREASURE_FOUND_TEXT}`, 3000);
    }
    search.lastCalloutText = TREASURE_FOUND_TEXT;
    search.heardByUnitIds = abandonedPartyMembers(party).map((unit) => unit.id);
    return true;
  }

  function abandonedRallyPosition(unit, party) {
    const room = ABANDONED_ROOMS.find((entry) => entry.id === activeAbandonedTreasureRoomId());
    if (!room) return abandonedMoneyPosition();
    const members = abandonedPartyMembers(party).sort((a, b) => a.id.localeCompare(b.id));
    const index = Math.max(0, members.findIndex((entry) => entry.id === unit.id));
    const columns = [-2.45, -0.85, 0.75, 2.35];
    const rows = [-2.05, 0, 2.05];
    return {
      x: room.x + columns[index % columns.length],
      z: room.z + rows[Math.floor(index / columns.length) % rows.length],
    };
  }

  function abandonedSearchGoal(unit, party) {
    const search = abandonedSearchState(party);
    if (!search) return null;
    releaseAbandonedSearchClaims(party);
    if (unit.searchTargetRoomId && search.searchedRoomIds.includes(unit.searchTargetRoomId)) {
      if (search.claims[unit.searchTargetRoomId] === unit.id) delete search.claims[unit.searchTargetRoomId];
      unit.searchTargetRoomId = null;
    }
    if (search.treasureFound) return abandonedRallyPosition(unit, party);
    if (!unit.searchTargetRoomId) {
      const nextRoomId = search.order.find((roomId) => !search.searchedRoomIds.includes(roomId) && !search.claims[roomId]);
      if (nextRoomId) {
        unit.searchTargetRoomId = nextRoomId;
        search.claims[nextRoomId] = unit.id;
      }
    }
    const targetRoom = ABANDONED_ROOMS.find((room) => room.id === unit.searchTargetRoomId);
    return targetRoom ? { x: targetRoom.x, z: targetRoom.z } : null;
  }

  function updateAbandonedSearchDiscoveries() {
    if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
    ["friendly", "rival"].forEach((party) => {
      if (party === "friendly" && (state.abandonedCastleVisit.playerFloor !== "ground" || state.abandonedCastleVisit.rewardRoute === "dragon")) return;
      if (party === "rival" && (state.abandonedCastleVisit.rivalFloor !== "ground" || state.abandonedCastleVisit.rivalRouteChoice === "dragon")) return;
      if (party === "friendly" && state.abandonedCastleVisit.playerEscaping) return;
      if (party === "rival" && state.abandonedCastleVisit.rivalEscaping) return;
      const search = abandonedSearchState(party);
      if (!search) return;
      releaseAbandonedSearchClaims(party);
      abandonedPartyMembers(party).filter((unit) => abandonedActorFloor(unit) === "ground").forEach((unit) => {
        const room = abandonedRoomAt(unit.x, unit.z);
        if (!room) return;
        if (!search.searchedRoomIds.includes(room.id)) search.searchedRoomIds.push(room.id);
        if (search.claims[room.id]) delete search.claims[room.id];
        if (unit.searchTargetRoomId === room.id) unit.searchTargetRoomId = null;
        if (room.id === activeAbandonedTreasureRoomId()) markAbandonedTreasureFound(party, unit);
      });
    });
  }

  function moveUnit(unit, dx, dz) {
    const nextX = unit.x + dx;
    const nextZ = unit.z + dz;
    if (["stealth", "mineRaid", "mineDefense", "abandonedCastle"].includes(state.scene)) {
      if (!collides(nextX, unit.z, unit.y || 0)) unit.x = nextX;
      if (!collides(unit.x, nextZ, unit.y || 0)) unit.z = nextZ;
    } else {
      unit.x = nextX;
      unit.z = nextZ;
    }
    if (state.scene === "battle") {
      unit.x = clamp(unit.x, -23.5, 23.5);
      unit.z = clamp(unit.z, -32.5, 32.5);
    }
  }

  function unitAvoidance(unit) {
    let x = 0;
    let z = 0;
    state.units.forEach((other) => {
      if (other === unit || !other.alive || other.team !== unit.team || (state.scene === "abandonedCastle" && abandonedActorFloor(other) !== abandonedActorFloor(unit))) return;
      const dx = unit.x - other.x;
      const dz = unit.z - other.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= 1.3) return;
      if (distance < 0.001) {
        const side = unit.id < other.id ? -1 : 1;
        x += side;
        z -= side * 0.5;
        return;
      }
      const strength = (1.3 - distance) / 1.3;
      x += dx / distance * strength;
      z += dz / distance * strength;
    });
    return { x, z };
  }

  function rearBridgeWaypoint(from, target) {
    if (!["stealth", "mineRaid", "mineDefense"].includes(state.scene)) return null;
    const targetInsideCourtyard = Math.abs(target.x) < 19.1 && target.z > -12.8 && target.z < 12.8;
    if (targetInsideCourtyard && from.z < -13) {
      // First line up on the mine side, then stay centered until the actor is
      // through the rear doorway. This keeps units off the moat at an angle.
      if (from.z < -26.1 && Math.abs(from.x) > 1.7) return { x: 0, z: -26.2 };
      return { x: 0, z: -11.8 };
    }
    const targetBeyondMineSide = target.z < -27;
    if (targetBeyondMineSide && from.z > -27) {
      if (from.z > -13 && Math.abs(from.x) > 1.7) return { x: 0, z: -12 };
      return { x: 0, z: -27.25 };
    }
    return null;
  }

  function fireTracer(from, to, color = 0xffd45a) {
    const points = [new THREE.Vector3(from.x, (from.y || 0) + 1.45, from.z), new THREE.Vector3(to.x, (to.y || 0) + 1.2, to.z)];
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }));
    line.userData.life = 0.18;
    effectRoot.add(line);
  }

  function isTowerArcher(unit) {
    return Boolean(unit?.fixed && unit.type === "archer");
  }

  function onAbandonedDragonDefeated(dragon) {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit || visit.dragonDefeated) return false;
    visit.dragonDefeated = true;
    visit.dragonDefeatedAt = state.time;
    visit.lastDragonHp = dragon.hp;
    const playerWasInFight = visit.playerFloor === "upper" && state.player.alive;
    if (playerWasInFight && !visit.dragonRewardClaimed) {
      visit.rewardRoute = "dragon";
      visit.dragonRewardClaimed = true;
      visit.dragonRewardPaid = ABANDONED_DRAGON_REWARD;
      state.money += ABANDONED_DRAGON_REWARD;
      saveProgress();
      sfx("coin");
    }
    const rivalsAliveUpstairs = abandonedPartyMembers("rival").some((unit) => unit.abandonedFloor === "upper");
    const friendlySideAlive = state.player.alive || abandonedPartyMembers("friendly").some((unit) => unit.abandonedFloor === "upper");
    if (rivalsAliveUpstairs && friendlySideAlive) {
      visit.upperPhase = "war";
      visit.upperWarActive = true;
      showToast(`DRAKEN ÄR BESEGRAD · ${playerWasInFight ? "+1 500 PENGAR · " : ""}NU BÖRJAR KRIGET MOT FIENDEKUNGEN!`, 3600);
    } else {
      visit.upperPhase = "cleared";
      visit.upperWarActive = false;
      showToast(playerWasInFight ? "DRAKEN ÄR BESEGRAD · DU FÅR 1 500 PENGAR!" : "DRAKEN ÄR BESEGRAD", 3200);
    }
    updateHud();
    return true;
  }

  function damageUnit(unit, amount) {
    if (!unit?.alive) return;
    // Tornskyttar stannar i tornen hela striden. De kan skjuta, men kan inte
    // skadas och räknas därför inte heller som markstridande i resultatet.
    if (unit.invulnerable || isTowerArcher(unit)) return;
    if (unit.worker && state.mineRaid && !state.mineRaid.incoming) {
      const kingdom = state.kingdoms[state.mineRaid.target];
      if (unit.hp - amount <= 0 && kingdom.miners <= 1) {
        unit.hp = 1;
        showToast("FIENDERIKETS SISTA MINER KAN INTE TAS BORT", 1500);
        sfx("hit");
        return;
      }
    }
    unit.hp = Math.max(0, unit.hp - amount);
    const healsInAbandonedCastle = state.scene === "abandonedCastle"
      && !unit.statue
      && !unit.worker
      && (unit.king || UNIT_TYPES.includes(unit.type))
      && unit.hp > 0;
    if (healsInAbandonedCastle) {
      unit.abandonedDamagedAt = state.time;
      unit.abandonedHealSecondsRemaining = ABANDONED_HEAL_SECONDS;
    }
    if (unit.hp <= 0) {
      unit.alive = false;
      unit.cooldown = 999;
      if (unit.dragon) onAbandonedDragonDefeated(unit);
      if (unit.statue) {
        unit.awake = false;
        unit.lockedTargetId = null;
        unit.respawnTimer = unit.respawnAfterSeconds || ABANDONED_STATUE_RESPAWN_SECONDS;
        if (state.abandonedCastleVisit) {
          const visit = state.abandonedCastleVisit;
          visit.statuesDefeated++;
          const room = ABANDONED_ROOMS.find((entry) => entry.id === unit.roomId);
          const isSwordShieldGuardian = !unit.sGuardian
            && room?.type === "large"
            && unit.weapon === "sword"
            && unit.shield === true;
          if (isSwordShieldGuardian && !visit.clearedGuardianRoomIds.includes(room.id)) {
            visit.clearedGuardianRoomIds.push(room.id);
            visit.lastClearedGuardianRoomId = room.id;
            visit.lastClearedGuardianAt = state.time;
            showToast(`STATYN I ${room.name} ÄR BESEGRAD · PILFÄLLAN ÄR SÄKER FRÅN DEN HÄR SIDAN!`, 2600);
          }
        }
      }
      if (unit.team === 0 && ["mineRaid", "mineDefense"].includes(state.scene) && UNIT_TYPES.includes(unit.sourceType) && !unit.lossRecorded) {
        unit.lossRecorded = true;
        state.guards[unit.sourceType] = Math.max(0, state.guards[unit.sourceType] - 1);
        normalizeTowerSlots();
        saveProgress();
      }
      if (unit.worker && state.mineRaid && !state.mineRaid.incoming) {
        const kingdom = state.kingdoms[state.mineRaid.target];
        kingdom.miners = Math.max(1, kingdom.miners - 1);
        state.mineRaid.defeatedMiners++;
        saveProgress();
      }
      if (unit.king && state.battle && unit.team === 1) {
        state.battle.enemyKingRespawnedAtHome = true;
        Object.assign(unit, { respawned: true, hp: 100, x: 0, y: 0, z: -38.5 });
      }
      if (unit.king && state.stealth && unit.team === 1) {
        state.stealth.enemyKingRespawnsAfterMission = true;
        Object.assign(unit, { respawned: true, hp: 100, x: -13.2, y: 0, z: 1.2 });
      }
      if (unit.king && state.mineRaid && unit.team === 1) {
        state.mineRaid.enemyKingRespawnedAtHome = true;
        Object.assign(unit, { respawned: true, hp: 100, x: 0, y: 0, z: 9 });
      }
      if (unit.king && state.mineDefense && unit.team === 1) {
        state.mineDefense.enemyKingRespawnedAtHome = true;
        Object.assign(unit, { respawned: true, hp: 100, x: 0, y: 0, z: -52 });
      }
      const model = actorModels.get(unit.id);
      if (model) model.userData.fall = unit.respawned ? 0 : 0.01;
    }
    sfx("hit");
  }

  function damagePlayer(amount) {
    if (!state.player.alive) return;
    state.player.hp = Math.max(0, state.player.hp - amount);
    if (state.scene === "abandonedCastle" && state.player.hp > 0) {
      state.player.abandonedDamagedAt = state.time;
      state.player.abandonedHealSecondsRemaining = ABANDONED_HEAL_SECONDS;
    }
    if (state.player.hp <= 0) {
      state.player.alive = false;
      if (state.scene === "stealth") {
        showToast("DU FÖLLER OCH BÖRJAR OM I DIN BORG", 1800);
        finishStealth(true);
      } else if (state.scene === "mineRaid") {
        finishMineRaid(
          "GRUVUPPDRAGET MISSLYCKADES",
          "Du började om i din borg. Besegrade miners förblir borta, men du lyckades inte stjäla någon.",
        );
      } else if (state.scene === "mineDefense") {
        state.mineDefense.playerKingRespawnedAtHome = true;
        state.player.x = 0;
        state.player.z = 9;
        state.player.y = 0;
        state.player.hp = 100;
        showToast("DU ÄR I BORGEN TILLS GRUVSTRIDEN ÄR ÖVER", 2300);
      } else if (state.scene === "abandonedCastle") {
        state.abandonedCastleVisit.playerKingRespawnedAtHome = true;
        finishAbandonedCastle(true);
      } else if (state.scene === "battle") {
        state.battle.playerKingRespawnedAtHome = true;
        showToast("DU ÄR TILLBAKA I BORGEN TILLS KRIGET ÄR ÖVER", 2300);
        state.player.x = 0;
        state.player.z = 38.5;
        state.player.y = 0;
        state.player.hp = 100;
      }
    }
    updateHud();
  }

  function unitUsesRangedWeapon(unit) {
    return unit.type === "archer" || (unit.king && unit.weapon === "bow");
  }

  function unitAttackRange(unit) {
    if (state.scene === "battle" && isTowerArcher(unit)) return COMBAT_RANGES.towerArcherBow;
    if (unit.king) return unit.weapon === "bow" ? COMBAT_RANGES.kingBow : COMBAT_RANGES.kingSword;
    if (unit.type === "archer") return COMBAT_RANGES.archerBow;
    if (unit.type === "cavalry") return COMBAT_RANGES.cavalrySpear;
    return COMBAT_RANGES.swordGuard;
  }

  function playerAttack() {
    enableSound();
    if (state.screen !== "playing" || state.modal || state.paused || !state.player.alive || state.player.attackCooldown > 0) return;
    const visit = state.scene === "abandonedCastle" ? state.abandonedCastleVisit : null;
    const attackableForPlayer = (unit) => {
      if (!unit.alive || unit.team === 0 || unit.invulnerable || isTowerArcher(unit) || (unit.statue && !unit.awake)) return false;
      if (!visit) return true;
      if (abandonedActorFloor(unit) !== visit.playerFloor) return false;
      if (visit.playerFloor !== "upper") return true;
      if (visit.upperPhase === "dragon") return unit.dragon;
      if (visit.upperPhase === "war") return unit.team === 1;
      return false;
    };
    if (!state.units.some(attackableForPlayer)) {
      state.player.swing = 0.001;
      state.player.attackCooldown = state.weapon === "sword" ? 0.48 : 0.72;
      sfx(state.weapon);
      return;
    }
    const forward = { x: -Math.sin(state.player.yaw), z: -Math.cos(state.player.yaw) };
    const range = state.weapon === "sword" ? COMBAT_RANGES.kingSword : COMBAT_RANGES.kingBow;
    let target = null;
    let best = range;
    state.units.forEach((unit) => {
      if (!attackableForPlayer(unit)) return;
      const dx = unit.x - state.player.x;
      const dz = unit.z - state.player.z;
      const distance = Math.hypot(dx, dz);
      if (distance > best) return;
      const dot = (dx * forward.x + dz * forward.z) / Math.max(0.001, distance);
      if (dot < (state.weapon === "sword" ? 0.45 : 0.965)) return;
      if (!hasLineOfSight(state.player, unit)) return;
      best = distance;
      target = unit;
    });
    state.player.swing = 0.001;
    state.player.attackCooldown = state.weapon === "sword" ? 0.48 : 0.72;
    sfx(state.weapon);
    if (target) {
      damageUnit(target, state.weapon === "sword" ? 34 : 25);
      if (state.weapon === "bow") fireTracer(state.player, target, 0x8fe8ff);
    } else if (state.weapon === "bow") {
      fireTracer(state.player, { x: state.player.x + forward.x * range, z: state.player.z + forward.z * range, y: state.player.y }, 0x8fe8ff);
    }
  }

  function updateAbandonedCastleVisit() {
    if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
    const visit = state.abandonedCastleVisit;
    if (visit.playerFloor !== "ground" || visit.rewardRoute === "dragon") {
      visit.currentRoomId = null;
      visit.allFriendlyInsideTreasure = false;
      return;
    }
    const room = abandonedRoomAt(state.player.x, state.player.z);
    visit.currentRoomId = room?.id || null;
    if (room && !visit.visitedRoomIds.includes(room.id)) {
      visit.visitedRoomIds.push(room.id);
      if (room.id !== activeAbandonedTreasureRoomId() && visit.friendlySearch.foundAt !== state.time) showToast(`${room.name} · ${visit.visitedRoomIds.length}/35 RUM BESÖKTA`, 1700);
    }
    const livingGuards = abandonedPartyMembers("friendly");
    if (room?.id === activeAbandonedTreasureRoomId()) {
      visit.playerFoundTreasure = true;
      // With no surviving helpers, the king can open the treasury alone.
      // Otherwise the guards keep searching until one of them truly finds it
      // and calls the rest of the group over.
      if (livingGuards.length === 0) markAbandonedTreasureFound("friendly");
    }
    const guardsInside = livingGuards.filter((unit) => abandonedRoomAt(unit.x, unit.z)?.id === activeAbandonedTreasureRoomId());
    const playerInside = room?.id === activeAbandonedTreasureRoomId();
    visit.allFriendlyInsideTreasure = playerInside && guardsInside.length === livingGuards.length;
    const moneyInteraction = interactables.find((item) => item.kind === "infiniteMoney");

    if (playerInside && !visit.rewardChoicePrompted && !visit.rewardRoute) {
      visit.rewardChoicePrompted = true;
      visit.rewardChoiceOpenedAt = state.time;
      showQuestion(
        "VILL DU TA PENGAR ELLER GÅ UPP TILL DRAKEN?",
        "Du kan bara välja en av vägarna under det här besöket.",
        () => chooseAbandonedReward("treasury"),
        () => chooseAbandonedReward("dragon"),
        "PENGAR",
        "DRAKEN",
        { mode: "reward" },
      );
    }

    if (!visit.treasureTimerStarted && visit.rewardRoute === "treasury" && visit.treasureAvailable && visit.friendlySearch.treasureFound && visit.allFriendlyInsideTreasure) {
      visit.treasureUnlocked = true;
      visit.treasureTimerStarted = true;
      visit.treasureStartedAt = state.time;
      if (moneyInteraction) moneyInteraction.label = `TA ${ABANDONED_MONEY_PER_TAKE} PENGAR · MAX 500`;
      if (visit.friendlySearch.foundAt !== state.time) showToast("ALLA ÄR INNE · SKATTKAMMAREN ÄR ÖPPEN I 30 SEKUNDER!", 2600);
    } else if (moneyInteraction && !visit.treasureTimerStarted) {
      const missing = Math.max(0, livingGuards.length - guardsInside.length);
      moneyInteraction.label = !visit.rewardRoute
        ? "VÄLJ PENGAR ELLER DRAKEN"
        : visit.friendlySearch.treasureFound
        ? missing > 0 ? `VÄNTA PÅ ${missing} ${missing === 1 ? "VAKT" : "VAKTER"}` : "KUNGEN MÅSTE VARA I SKATTKAMMAREN"
        : visit.playerFoundTreasure ? "VÄNTA PÅ ATT EN VAKT HITTAR HIT" : "HITTA SKATTKAMMAREN I LABYRINTEN";
    }
  }

  function closeAbandonedTreasure(reason = "time") {
    const visit = state.abandonedCastleVisit;
    if (!visit || !visit.treasureAvailable) return false;
    visit.treasureAvailable = false;
    visit.treasureMaxReached = reason === "max";
    visit.treasureSecondsRemaining = 0;
    if (abandonedMoneyGroup) abandonedMoneyGroup.visible = false;
    for (let index = interactables.length - 1; index >= 0; index--) {
      if (interactables[index].kind === "infiniteMoney") interactables.splice(index, 1);
    }
    if (state.nearest?.kind === "infiniteMoney") state.nearest = null;
    showToast(
      reason === "max"
        ? "NI HAR TAGIT MAX 500 PENGAR · SKATTEN ÄR SLUT FÖR DET HÄR BESÖKET"
        : "DE 30 SEKUNDERNA ÄR SLUT · ALLA PENGAR FÖRSVANN",
      2800,
    );
    return true;
  }

  function updateAbandonedTreasure(dt) {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || visit?.playerFloor !== "ground" || !visit?.treasureTimerStarted || !visit.treasureAvailable) return;
    if (visit.treasureStartedAt === state.time) return;
    const activeDt = Math.min(dt, visit.treasureSecondsRemaining);
    visit.guardPayoutAccumulator += activeDt;
    while (visit.guardPayoutAccumulator >= 1 - 1e-9) {
      visit.guardPayoutAccumulator = Math.max(0, visit.guardPayoutAccumulator - 1);
      const helpingGuards = abandonedPartyMembers("friendly")
        .filter((unit) => abandonedRoomAt(unit.x, unit.z)?.id === activeAbandonedTreasureRoomId());
      const remaining = Math.max(0, ABANDONED_MAX_MONEY_PER_VISIT - visit.totalMoneyTaken);
      const payout = Math.min(remaining, helpingGuards.length * ABANDONED_GUARD_MONEY_PER_SECOND);
      if (payout > 0) {
        state.money += payout;
        visit.guardMoneyTaken += payout;
        visit.totalMoneyTaken += payout;
        visit.guardPayoutTicks = (visit.guardPayoutTicks || 0) + 1;
        saveProgress();
        updateHud();
      }
      if (visit.totalMoneyTaken >= ABANDONED_MAX_MONEY_PER_VISIT) {
        closeAbandonedTreasure("max");
        break;
      }
    }
    if (!visit.treasureAvailable) return;
    visit.treasureSecondsRemaining = Math.max(0, visit.treasureSecondsRemaining - activeDt);
    if (visit.treasureSecondsRemaining > 1e-9) return;
    closeAbandonedTreasure("time");
  }

  function abandonedSGuardianTarget(unit) {
    if (unit.lockedTargetId === "player-king") {
      return state.player.alive
        ? { id: "player-king", player: true, x: state.player.x, y: state.player.y, z: state.player.z, alive: true }
        : null;
    }
    if (unit.lockedTargetId) {
      const locked = state.units.find((candidate) => candidate.id === unit.lockedTargetId);
      return locked?.alive && !locked.statue ? locked : null;
    }
    const candidates = state.units.filter((candidate) => (
      candidate.alive
      && !candidate.statue
      && [0, 1].includes(candidate.team)
      && abandonedActorFloor(candidate) === "ground"
      && Math.abs(candidate.z - unit.originZ) <= 8
      && Math.hypot(candidate.x - unit.x, candidate.z - unit.z) <= ABANDONED_S_GUARDIAN_RANGE
    ));
    if (
      state.player.alive
      && state.abandonedCastleVisit?.playerFloor === "ground"
      && Math.abs(state.player.z - unit.originZ) <= 8
      && Math.hypot(state.player.x - unit.x, state.player.z - unit.z) <= ABANDONED_S_GUARDIAN_RANGE
    ) candidates.push({ id: "player-king", player: true, x: state.player.x, y: state.player.y, z: state.player.z, alive: true });
    candidates.sort((a, b) => Math.hypot(a.x - unit.x, a.z - unit.z) - Math.hypot(b.x - unit.x, b.z - unit.z));
    const target = candidates[0] || null;
    if (target) unit.lockedTargetId = target.id;
    return target;
  }

  function moveAbandonedStatueToward(unit, target, dt, speed) {
    const waypoint = abandonedNavigationTarget(unit, target);
    const dx = waypoint.x - unit.x;
    const dz = waypoint.z - unit.z;
    const distance = Math.hypot(dx, dz) || 1;
    unit.facing = Math.atan2(dx, dz);
    const move = Math.min(distance, speed * dt);
    moveUnit(unit, dx / distance * move, dz / distance * move);
    unit.walk += dt * speed * 3.3;
  }

  function updateAbandonedSGuardian(unit, dt, model, statueEyes) {
    let target = abandonedSGuardianTarget(unit);
    if (unit.lockedTargetId && !target) unit.lockedTargetId = null;
    target = target || abandonedSGuardianTarget(unit);
    if (target && !unit.awake) {
      unit.awake = true;
      unit.cooldown = Math.max(unit.cooldown, unit.attackEverySeconds || ABANDONED_S_GUARDIAN_ATTACK_SECONDS);
      if (target.player) showToast("S-STATYN VAKNAR OCH LÅSER SIKTET PÅ DIG!", 1900);
    }
    if (statueEyes) statueEyes.visible = unit.awake;

    if (!target) {
      const homeDistance = Math.hypot(unit.originX - unit.x, unit.originZ - unit.z);
      if (unit.awake && homeDistance > 0.18) moveAbandonedStatueToward(unit, { x: unit.originX, z: unit.originZ }, dt, 1.45);
      else {
        unit.x = unit.originX;
        unit.z = unit.originZ;
        unit.awake = false;
        unit.lockedTargetId = null;
        if (statueEyes) statueEyes.visible = false;
      }
      if (model) animateActor(model, unit, dt);
      return;
    }

    const dx = target.x - unit.x;
    const dz = target.z - unit.z;
    const distance = Math.hypot(dx, dz) || 1;
    unit.facing = Math.atan2(dx, dz);
    if (distance > ABANDONED_S_GUARDIAN_RANGE || !hasLineOfSight(unit, target)) {
      moveAbandonedStatueToward(unit, target, dt, 1.45);
    } else if (unit.cooldown <= 1e-9) {
      unit.cooldown = unit.attackEverySeconds || ABANDONED_S_GUARDIAN_ATTACK_SECONDS;
      unit.shotsFired = (unit.shotsFired || 0) + 1;
      unit.lastShotAt = state.time;
      if (target.player) damagePlayer(18);
      else damageUnit(target, 18);
      if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
      fireTracer(unit, target, 0xff6d4a);
    }
    if (model) animateActor(model, unit, dt);
  }

  function updateStatues(dt) {
    if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
    state.units.filter((unit) => unit.statue && !unit.upperTowerStatue && abandonedActorFloor(unit) === "ground" && state.abandonedCastleVisit?.playerFloor === "ground").forEach((unit) => {
      if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
      const attackEverySeconds = unit.attackEverySeconds || ABANDONED_STATUE_ATTACK_SECONDS;
      const model = actorModels.get(unit.id);
      const statueEyes = model?.userData.body?.userData.statueEyes;
      if (!unit.alive) {
        unit.respawnTimer = Math.max(0, unit.respawnTimer - dt);
        if (model) {
          model.userData.fall = Math.min(1, (model.userData.fall || 0) + dt * 2.8);
          model.rotation.z = -model.userData.fall * Math.PI / 2;
          model.position.y = unit.y + model.userData.fall * 0.2;
        }
        if (statueEyes) statueEyes.visible = false;
        if (unit.respawnTimer <= 1e-9) {
          unit.respawnTimer = 0;
          Object.assign(unit, {
            alive: true,
            hp: unit.maxHp,
            awake: false,
            lockedTargetId: null,
            x: unit.originX,
            z: unit.originZ,
            cooldown: attackEverySeconds,
            walk: 0,
          });
          if (model) {
            model.userData.fall = 0;
            model.rotation.z = 0;
            model.position.set(unit.x, unit.y, unit.z);
          }
          if (state.abandonedCastleVisit) state.abandonedCastleVisit.statueRespawns++;
        }
        return;
      }

      unit.cooldown -= dt;
      if (unit.sGuardian) {
        updateAbandonedSGuardian(unit, dt, model, statueEyes);
        return;
      }
      const room = ABANDONED_ROOMS.find((entry) => entry.id === unit.roomId);
      if (!room) return;
      const candidates = state.units.filter((other) => (
        other !== unit
        && !other.statue
        && other.alive
        && abandonedActorFloor(other) === "ground"
        && [0, 1].includes(other.team)
        && abandonedRoomAt(other.x, other.z)?.id === room.id
      ));
      if (state.player.alive && state.abandonedCastleVisit?.playerFloor === "ground" && abandonedRoomAt(state.player.x, state.player.z)?.id === room.id) {
        candidates.push({ player: true, x: state.player.x, z: state.player.z, alive: true });
      }
      let target = null;
      let bestDistance = Infinity;
      candidates.forEach((candidate) => {
        const distance = Math.hypot(candidate.x - unit.x, candidate.z - unit.z);
        if (distance < bestDistance) { target = candidate; bestDistance = distance; }
      });

      if (target && !unit.awake) {
        unit.awake = true;
        unit.cooldown = Math.max(unit.cooldown, attackEverySeconds);
        if (abandonedRoomAt(state.player.x, state.player.z)?.id === room.id && state.abandonedCastleVisit?.friendlySearch?.foundAt !== state.time) showToast(`STATYN I ${room.name} VAKNAR!`, 1600);
      }
      if (statueEyes) statueEyes.visible = unit.awake;

      if (!target) {
        const homeDistance = Math.hypot(unit.originX - unit.x, unit.originZ - unit.z);
        if (unit.awake && homeDistance > 0.18) {
          const move = Math.min(homeDistance, dt * 1.2);
          unit.x += (unit.originX - unit.x) / homeDistance * move;
          unit.z += (unit.originZ - unit.z) / homeDistance * move;
          unit.walk += dt * 4;
        } else {
          unit.x = unit.originX;
          unit.z = unit.originZ;
          unit.awake = false;
          if (statueEyes) statueEyes.visible = false;
        }
        if (model) animateActor(model, unit, dt);
        return;
      }

      const dx = target.x - unit.x;
      const dz = target.z - unit.z;
      const distance = Math.hypot(dx, dz) || 1;
      unit.facing = Math.atan2(dx, dz);
      if (distance > 2.55) {
        const move = Math.min(distance - 2.3, dt * 1.35);
        unit.x = clamp(unit.x + dx / distance * move, room.x - room.width / 2 + 0.8, room.x + room.width / 2 - 0.8);
        unit.z = clamp(unit.z + dz / distance * move, room.z - room.depth / 2 + 0.8, room.z + room.depth / 2 - 0.8);
        unit.walk += dt * 4.5;
      } else if (unit.cooldown <= 1e-9) {
        unit.cooldown = attackEverySeconds;
        if (target.player) damagePlayer(32);
        else damageUnit(target, 32);
        if (state.scene !== "abandonedCastle" || !state.abandonedCastleVisit) return;
      }
      if (model) animateActor(model, unit, dt);
    });
  }

  function crossAbandonedArrowTrap(trap, actor, deltaZ) {
    const visit = state.abandonedCastleVisit;
    if (!visit) return { safe: false, lethal: false };
    const guardianRoomId = abandonedTrapGuardianRoomId(trap, deltaZ);
    const crossingSide = deltaZ < 0 ? "front" : "rear";
    const trigger = visit.arrowTrapTriggers[trap.id];
    if (trigger) {
      trigger.crossingCount = (trigger.crossingCount || 0) + 1;
      trigger.lastCrossedBy = actor.id;
      trigger.lastCrossedAt = state.time;
      trigger.lastRequiredGuardianRoomId = guardianRoomId;
      trigger.lastCrossingSide = crossingSide;
    }
    visit.arrowTrapTotalCrossings = (visit.arrowTrapTotalCrossings || 0) + 1;
    if (abandonedGuardianRoomCleared(guardianRoomId)) {
      if (trigger) trigger.safeCrossingCount = (trigger.safeCrossingCount || 0) + 1;
      visit.arrowTrapSafeCrossings = (visit.arrowTrapSafeCrossings || 0) + 1;
      if (actor.player) showToast("STATYN ÄR BESEGRAD · DU KORSAR PILFÄLLAN SÄKERT!", 1500);
      return { safe: true, lethal: false, guardianRoomId, crossingSide };
    }
    if (trigger) {
      trigger.count++;
      trigger.lethalTriggerCount = (trigger.lethalTriggerCount || 0) + 1;
      trigger.lastTriggeredBy = actor.id;
      trigger.lastTriggeredAt = state.time;
    }
    visit.arrowTrapTotalTriggers = (visit.arrowTrapTotalTriggers || 0) + 1;
    const left = { x: -4.72, y: 0.1, z: trap.z };
    const right = { x: 4.72, y: 0.1, z: trap.z };
    fireTracer(trap.direction > 0 ? left : right, trap.direction > 0 ? right : left, 0xffb14a);
    if (actor.player) {
      visit.playerDeathCause = "arrowTrap";
      visit.playerDeathTrapId = trap.id;
      visit.playerDeathGuardianRoomId = guardianRoomId;
      showToast("PILFÄLLAN ÄR LÅST! BESEGRA STATYN MED SVÄRD OCH SKÖLD I RUMMET BREDVID!", 1900);
      damagePlayer(Math.max(1, state.player.hp));
    } else damageUnit(actor, Math.max(1, actor.hp));
    return { safe: false, lethal: true, guardianRoomId, crossingSide };
  }

  function updateAbandonedArrowTraps() {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit) return;
    const actors = state.units
      .filter((unit) => unit.alive && !unit.statue && abandonedActorFloor(unit) === "ground" && [0, 1].includes(unit.team))
      .map((unit) => ({ ...unit, actor: unit }));
    if (state.player.alive && visit.playerFloor === "ground") actors.push({ id: "player-king", player: true, x: state.player.x, y: state.player.y, z: state.player.z });

    actors.forEach((entry) => {
      if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
      const previous = visit.arrowTrapActorPositions[entry.id];
      if (previous) {
        const deltaZ = entry.z - previous.z;
        if (Math.abs(deltaZ) > 1e-9) {
          const crossings = ABANDONED_ARROW_TRAPS.map((trap) => {
            const crossing = (trap.z - previous.z) / deltaZ;
            if (crossing <= 1e-6 || crossing > 1 + 1e-6) return null;
            const crossingX = lerp(previous.x, entry.x, clamp(crossing, 0, 1));
            // The launchers only cover the long central corridor; crossing the
            // same z-coordinate inside a side room cannot trigger a volley.
            if (Math.abs(crossingX) >= 4.55) return null;
            return { trap, crossing };
          }).filter(Boolean).sort((a, b) => a.crossing - b.crossing);
          for (const crossing of crossings) {
            if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) break;
            const actor = entry.player ? entry : entry.actor;
            const result = crossAbandonedArrowTrap(crossing.trap, actor, deltaZ);
            if (result.lethal || (!entry.player && !actor.alive)) break;
          }
        }
      }
      if (state.scene === "abandonedCastle" && state.abandonedCastleVisit === visit) {
        visit.arrowTrapActorPositions[entry.id] = { x: entry.x, z: entry.z };
      }
    });
  }

  function updateAbandonedCombatantHealing() {
    if (state.scene !== "abandonedCastle") return;
    state.units.forEach((unit) => {
      const isLivingCombatant = unit.alive
        && !unit.statue
        && !unit.worker
        && (unit.king || UNIT_TYPES.includes(unit.type));
      if (!isLivingCombatant || !Number.isFinite(unit.abandonedDamagedAt) || unit.hp >= unit.maxHp) return;
      const elapsed = Math.max(0, state.time - unit.abandonedDamagedAt);
      unit.abandonedHealSecondsRemaining = Math.max(0, ABANDONED_HEAL_SECONDS - elapsed);
      if (unit.abandonedHealSecondsRemaining > 1e-9) return;
      unit.hp = unit.maxHp;
      unit.abandonedDamagedAt = null;
      unit.abandonedHealSecondsRemaining = 0;
    });
    if (state.player.alive && Number.isFinite(state.player.abandonedDamagedAt) && state.player.hp < 100) {
      const elapsed = Math.max(0, state.time - state.player.abandonedDamagedAt);
      state.player.abandonedHealSecondsRemaining = Math.max(0, ABANDONED_HEAL_SECONDS - elapsed);
      if (state.player.abandonedHealSecondsRemaining <= 1e-9) {
        state.player.hp = 100;
        state.player.abandonedDamagedAt = null;
        state.player.abandonedHealSecondsRemaining = 0;
      }
    }
  }

  function abandonedUpperPartyTargets() {
    const targets = state.units.filter((unit) => (
      unit.alive
      && !unit.statue
      && !unit.dragon
      && abandonedActorFloor(unit) === "upper"
      && [0, 1].includes(unit.team)
    ));
    if (state.player.alive && state.abandonedCastleVisit?.playerFloor === "upper") {
      targets.push({ id: "player-king", player: true, team: 0, x: state.player.x, y: state.player.y, z: state.player.z, hp: state.player.hp, alive: true });
    }
    return targets;
  }

  function damageAbandonedUpperTarget(target, amount) {
    if (!target?.alive) return;
    if (target.player) damagePlayer(amount);
    else damageUnit(target, amount);
  }

  function addDragonFireWarning(x, z) {
    const material = new THREE.MeshBasicMaterial({ color: 0xff6a1c, transparent: true, opacity: 0.62, depthWrite: false });
    const warning = addMesh(new THREE.CylinderGeometry(ABANDONED_DRAGON_FIRE_RADIUS, ABANDONED_DRAGON_FIRE_RADIUS, 0.08, 28), material, effectRoot, false, false);
    warning.position.set(x, 0.08, z);
    warning.userData.life = ABANDONED_DRAGON_FIRE_WARNING_SECONDS;
    return warning;
  }

  function burstDragonFire(x, z) {
    const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a24, transparent: true, opacity: 0.92, depthWrite: false });
    for (let index = 0; index < 11; index++) {
      const flame = addMesh(new THREE.IcosahedronGeometry(0.45 + (index % 3) * 0.28, 1), flameMaterial.clone(), effectRoot, false, false);
      const angle = index / 11 * TAU;
      const radius = (index % 4) * 0.72;
      flame.position.set(x + Math.cos(angle) * radius, 0.6 + (index % 5) * 0.52, z + Math.sin(angle) * radius);
      flame.userData.life = 0.48 + (index % 3) * 0.08;
    }
  }

  function updateAbandonedUpperCombat(dt) {
    const visit = state.abandonedCastleVisit;
    if (state.scene !== "abandonedCastle" || !visit) return;
    if (visit.playerFloor === "upper" && Number.isFinite(visit.rivalUpperArrivalTimer) && !visit.rivalPartyEnteredUpper) {
      visit.rivalUpperArrivalTimer = Math.max(0, visit.rivalUpperArrivalTimer - dt);
      if (visit.rivalUpperArrivalTimer <= 1e-9) {
        enterAbandonedUpper("rival");
        if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
      }
    }
    if (visit.playerFloor !== "upper") return;

    const towerTargets = abandonedUpperPartyTargets();
    state.units.filter((unit) => unit.upperTowerStatue && unit.alive && abandonedActorFloor(unit) === "upper").forEach((tower, towerIndex) => {
      if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
      tower.cooldown = Math.max(-0.01, tower.cooldown - dt);
      tower.awake = true;
      if (!towerTargets.length || tower.cooldown > 1e-9) return;
      tower.cooldown = tower.attackEverySeconds || ABANDONED_UPPER_TOWER_ATTACK_SECONDS;
      const target = towerTargets[(tower.shotCursor || towerIndex) % towerTargets.length];
      tower.shotCursor = (tower.shotCursor || towerIndex) + 1;
      tower.facing = Math.atan2(target.x - tower.x, target.z - tower.z);
      tower.shotsFired = (tower.shotsFired || 0) + 1;
      tower.lastShotAt = state.time;
      damageAbandonedUpperTarget(target, ABANDONED_UPPER_TOWER_DAMAGE);
      if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
      fireTracer(tower, target, 0xff5f48);
      const model = actorModels.get(tower.id);
      if (model) animateActor(model, tower, dt);
    });
    if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;

    const dragon = state.units.find((unit) => unit.dragon);
    const model = dragon ? actorModels.get(dragon.id) : null;
    if (dragon?.alive && visit.upperPhase === "dragon") {
      dragon.handCooldown = Number.isFinite(dragon.handCooldown) ? dragon.handCooldown - dt : 1.1;
      dragon.fireCooldown = Number.isFinite(dragon.fireCooldown) ? dragon.fireCooldown - dt : 2.2;
      const candidates = abandonedUpperPartyTargets();
      candidates.sort((a, b) => Math.hypot(a.x - dragon.x, a.z - dragon.z) - Math.hypot(b.x - dragon.x, b.z - dragon.z));
      const nearest = candidates[0] || null;
      const nearestDistance = nearest ? Math.hypot(nearest.x - dragon.x, nearest.z - dragon.z) : Infinity;
      dragon.targetDistance = nearest ? nearestDistance : null;
      dragon.attackMode = nearest ? nearestDistance <= ABANDONED_DRAGON_MELEE_RANGE ? "melee" : "fire" : "idle";
      if (dragon.pendingFire && dragon.attackMode !== "fire") {
        const warning = dragon.pendingFire.warning;
        if (warning?.parent === effectRoot) {
          warning.geometry.dispose?.();
          warning.material.dispose?.();
          effectRoot.remove(warning);
        }
        dragon.pendingFire = null;
      }
      if (dragon.pendingFire) {
        dragon.pendingFire.secondsRemaining = Math.max(0, dragon.pendingFire.secondsRemaining - dt);
        if (dragon.pendingFire.secondsRemaining <= 1e-9) {
          const impact = { ...dragon.pendingFire };
          dragon.pendingFire = null;
          dragon.fireBreaths = (dragon.fireBreaths || 0) + 1;
          dragon.lastFireAt = state.time;
          burstDragonFire(impact.x, impact.z);
          abandonedUpperPartyTargets().forEach((target) => {
            if (Math.hypot(target.x - impact.x, target.z - impact.z) <= ABANDONED_DRAGON_FIRE_RADIUS) damageAbandonedUpperTarget(target, ABANDONED_DRAGON_FIRE_DAMAGE);
          });
          if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
        }
      }
      if (nearest) {
        dragon.facing = Math.atan2(nearest.x - dragon.x, nearest.z - dragon.z);
        if (dragon.attackMode === "melee" && dragon.handCooldown <= 1e-9) {
          dragon.handCooldown = ABANDONED_DRAGON_HAND_SECONDS;
          dragon.handSwipes = (dragon.handSwipes || 0) + 1;
          dragon.lastHandAt = state.time;
          damageAbandonedUpperTarget(nearest, ABANDONED_DRAGON_HAND_DAMAGE);
          if (state.scene !== "abandonedCastle" || state.abandonedCastleVisit !== visit) return;
        } else if (dragon.attackMode === "fire" && !dragon.pendingFire && dragon.fireCooldown <= 1e-9) {
          dragon.fireCooldown = ABANDONED_DRAGON_FIRE_SECONDS;
          const warning = addDragonFireWarning(nearest.x, nearest.z);
          dragon.pendingFire = { x: nearest.x, z: nearest.z, secondsRemaining: ABANDONED_DRAGON_FIRE_WARNING_SECONDS, warning };
          showToast("DRAKEN SPRUTAR ELD · FLYTTA DIG FRÅN DEN ORANGE CIRKELN!", 1700);
        }
      }
      if (model) {
        model.position.x = lerp(model.position.x, dragon.x, clamp(dt * 7, 0, 1));
        model.position.z = lerp(model.position.z, dragon.z, clamp(dt * 7, 0, 1));
        model.position.y = Math.sin(state.time * 2.2) * 0.12;
        model.rotation.y = dragon.facing + Math.PI;
        const body = model.userData.body;
        if (body?.userData.dragonBody) body.userData.dragonBody.rotation.z = Math.sin(state.time * 1.8) * 0.035;
      }
    } else if (dragon && model && !dragon.alive) {
      model.userData.fall = Math.min(1, (model.userData.fall || 0) + dt * 0.65);
      model.rotation.z = -model.userData.fall * Math.PI / 2;
      model.position.y = model.userData.fall * 0.35;
    }

    if (visit.upperPhase === "war") {
      const rivalsAlive = abandonedPartyMembers("rival").some((unit) => unit.abandonedFloor === "upper");
      if (!rivalsAlive && !visit.upperWarResult) {
        visit.upperWarResult = "player-win";
        visit.upperWarActive = false;
        visit.upperPhase = "cleared";
        showToast("DU VANN KRIGET PÅ ÖVERVÅNINGEN · TORNSTATYERNA SKJUTER FORTFARANDE!", 3300);
      }
    }
  }

  function updateUnits(dt) {
    const unitsAtFrameStart = state.units;
    const sceneAtFrameStart = state.scene;
    unitsAtFrameStart.some((unit) => {
      // A lethal hit can finish a mission, replace the unit list and respawn
      // the king at home. Stop this old frame immediately so stale enemies
      // cannot keep attacking the newly respawned player.
      if (state.units !== unitsAtFrameStart || state.scene !== sceneAtFrameStart) return true;
      if (unit.statue || unit.dragon) return;
      if (state.scene === "abandonedCastle" && !abandonedUnitOnVisibleFloor(unit)) return;
      const model = actorModels.get(unit.id);
      if (!unit.alive) {
        if (model) {
          if (unit.respawned) {
            model.rotation.z = 0;
            model.position.set(unit.x, unit.y || 0, unit.z);
            return;
          }
          model.userData.fall = Math.min(1, (model.userData.fall || 0) + dt * 2.8);
          model.rotation.z = -model.userData.fall * Math.PI / 2;
          model.position.y = unit.y + model.userData.fall * 0.2;
        }
        return;
      }
      unit.cooldown -= dt;
      if (unit.worker) {
        unit.walk += dt * 4.6;
        if (model) animateActor(model, unit, dt);
        return;
      }
      const ranged = unitUsesRangedWeapon(unit);
      const range = unitAttackRange(unit);
      const stealthAwareness = unit.team === 0 ? 12 : 15;
      const detectionRange = state.scene === "abandonedCastle"
        ? state.abandonedCastleVisit?.playerFloor === "upper" ? Infinity : unit.rivalParty && Math.abs(unit.z) > 90 ? 0 : 16
        : state.scene === "stealth"
          ? Math.max(stealthAwareness, range)
          : Infinity;
      const target = nearestEnemyTo(unit.x, unit.z, unit.team, detectionRange, state.scene === "mineRaid" && unit.team === 0);
      if (!target) {
        if (state.scene === "abandonedCastle" && (unit.broughtGuard || unit.rivalParty)) {
          const visit = state.abandonedCastleVisit;
          let goal = null;
          let stopDistance = 0.42;
          if (unit.broughtGuard) {
            if (visit.playerFloor === "upper") {
              goal = state.player;
              stopDistance = 3.4;
            } else if (visit.rewardRoute === "dragon") {
              goal = state.player;
              stopDistance = 2.8;
            } else if (visit.playerEscaping) {
              if (visit.playerEscapeSide === "rear") {
                goal = unit.z > -87 ? { x: 0, z: -88 } : { x: 0, z: ABANDONED_REAR_BRIDGE.exitZ };
              } else {
                goal = unit.z < 87 ? { x: 0, z: 88 } : { x: 0, z: ABANDONED_FRONT_BRIDGE.exitZ };
              }
              stopDistance = 0.4;
            } else {
              goal = visit.enteredCastle ? abandonedSearchGoal(unit, "friendly") : state.player;
              stopDistance = visit.enteredCastle ? 0.4 : 2.6;
            }
          } else if (unit.rivalParty) {
            if (visit.rivalFloor === "upper") {
              const rivalKing = state.units.find((entry) => entry.id === visit.rivalKingId && entry.alive);
              goal = unit.rival ? ABANDONED_UPPER.dragon : rivalKing || ABANDONED_UPPER.dragon;
              stopDistance = unit.rival ? 5.2 : 3.2;
            } else if (visit.rivalRouteChoice === "dragon") {
              goal = ABANDONED_UPPER.groundRivalStair;
              stopDistance = 1.05;
              if (unit.rival && Math.hypot(unit.x - goal.x, unit.z - goal.z) <= 3) {
                enterAbandonedUpper("rival");
                return true;
              }
            } else {
            const rivalRoom = abandonedRoomAt(unit.x, unit.z);
            if (unit.rival && !visit.rivalEscaping && visit.rivalSearch.treasureFound && visit.treasureAvailable && rivalRoom?.id === activeAbandonedTreasureRoomId()) {
              visit.rivalReachedMoney = true;
              visit.rivalEscaping = true;
              visit.rivalStolenMoney = 100;
              showToast(`FIENDEKUNG ${unit.kingdom} TOG 100 PENGAR OCH FLYR!`, 2600);
            }
            if (visit.rivalEscaping) goal = unit.z > -87 ? { x: 0, z: -88 } : { x: 0, z: ABANDONED_REAR_BRIDGE.exitZ };
            else if (unit.z < -118) goal = { x: 0, z: ABANDONED_REAR_BRIDGE.bridgeWaypointZ };
            else if (unit.z < -87) goal = { x: 0, z: ABANDONED_REAR_BRIDGE.insideWaypointZ };
            else goal = abandonedSearchGoal(unit, "rival");
            }
          }
          if (goal) {
            const goalDistance = Math.hypot(goal.x - unit.x, goal.z - unit.z);
            if (goalDistance > stopDistance) {
              const moveTarget = visit.playerFloor === "upper" ? goal : abandonedGuardianAwareNavigationTarget(unit, goal);
              const waypointDistance = Math.hypot(moveTarget.x - unit.x, moveTarget.z - unit.z) || 1;
              let moveX = (moveTarget.x - unit.x) / waypointDistance;
              let moveZ = (moveTarget.z - unit.z) / waypointDistance;
              const inNarrowLabyrinthPassage = visit.playerFloor === "ground" && Math.abs(unit.x) < 5.25 && Math.abs(unit.z) < 120;
              const avoidance = inNarrowLabyrinthPassage ? { x: 0, z: 0 } : unitAvoidance(unit);
              moveX += avoidance.x * 0.72;
              moveZ += avoidance.z * 0.72;
              const moveLength = Math.hypot(moveX, moveZ) || 1;
              moveX /= moveLength;
              moveZ /= moveLength;
              const speed = unit.type === "cavalry" ? 3.1 : unit.king ? 2.1 : 2.15;
              unit.facing = Math.atan2(moveX, moveZ);
              moveUnit(unit, moveX * speed * dt, moveZ * speed * dt);
              unit.walk += dt * speed * 3.2;
            }
          }
          if (visit.rivalEscaping && unit.rivalParty && unit.z < -138) {
            unit.escaped = true;
            unit.alive = false;
            unit.respawned = true;
            if (model) model.visible = false;
            if (unit.rival) {
              visit.rivalEscaped = true;
              showToast(`FIENDEKUNG ${unit.kingdom} FÖRSVANN IN I SKOGEN MED 100 PENGAR`, 2500);
            }
          }
        } else if (["stealth", "mineRaid"].includes(state.scene) && unit.team === 0 && !unit.fixed) {
          const followDistance = dist(unit, state.player);
          if (followDistance > 2.6) {
            const followSpeed = unit.type === "cavalry" ? 3.1 : 2.15;
            const followTarget = rearBridgeWaypoint(unit, state.player) || state.player;
            const waypointDistance = Math.hypot(followTarget.x - unit.x, followTarget.z - unit.z) || 1;
            const dx = (followTarget.x - unit.x) / waypointDistance;
            const dz = (followTarget.z - unit.z) / waypointDistance;
            unit.facing = Math.atan2(dx, dz);
            moveUnit(unit, dx * followSpeed * dt, dz * followSpeed * dt);
            unit.walk += dt * followSpeed * 3.2;
          }
        }
        if (model) animateActor(model, unit, dt);
        return;
      }
      const dx = target.x - unit.x;
      const dz = target.z - unit.z;
      const distance = Math.hypot(dx, dz) || 1;
      const dirX = dx / distance;
      const dirZ = dz / distance;
      const speed = unit.fixed ? 0 : unit.type === "cavalry" ? 3.1 : unit.king ? 2.1 : 1.75;
      unit.facing = Math.atan2(dirX, dirZ);
      const arenaTowerShot = state.scene === "battle" && isTowerArcher(unit);
      const lineOfSight = distance <= range && (arenaTowerShot || hasLineOfSight(unit, target, isTowerArcher(unit)));
      if (distance > range || !lineOfSight) {
        if (speed > 0) {
          const waypoint = state.scene === "abandonedCastle"
            ? state.abandonedCastleVisit?.playerFloor === "upper" ? target : abandonedGuardianAwareNavigationTarget(unit, target)
            : rearBridgeWaypoint(unit, target);
          const moveTarget = waypoint || target;
          const moveDistance = Math.hypot(moveTarget.x - unit.x, moveTarget.z - unit.z) || 1;
          let moveX = (moveTarget.x - unit.x) / moveDistance;
          let moveZ = (moveTarget.z - unit.z) / moveDistance;
          unit.facing = Math.atan2(moveX, moveZ);
          if (["mineRaid", "mineDefense", "abandonedCastle"].includes(state.scene)) {
            const inNarrowLabyrinthPassage = state.scene === "abandonedCastle" && Math.abs(unit.x) < 5.25 && Math.abs(unit.z) < 120;
            const avoidance = inNarrowLabyrinthPassage ? { x: 0, z: 0 } : unitAvoidance(unit);
            moveX += avoidance.x * 1.15;
            moveZ += avoidance.z * 1.15;
            const moveLength = Math.hypot(moveX, moveZ) || 1;
            moveX /= moveLength;
            moveZ /= moveLength;
          }
          moveUnit(unit, moveX * speed * dt, moveZ * speed * dt);
          unit.walk += dt * speed * 3.2;
        }
      } else if (unit.cooldown <= 0) {
        unit.cooldown = ranged ? 1.25 : unit.type === "cavalry" ? 1.15 : 0.9;
        const damage = ranged ? 18 : unit.type === "cavalry" ? 30 : unit.king ? 25 : 24;
        if (target.player) damagePlayer(damage);
        else damageUnit(target, damage);
        if (state.units !== unitsAtFrameStart || state.scene !== sceneAtFrameStart) return true;
        if (ranged) fireTracer(unit, target, unit.team === 0 ? 0x72d6ff : 0xff765f);
      }
      if (model) animateActor(model, unit, dt);
      return false;
    });
  }

  function animateActor(model, unit, dt) {
    model.position.x = lerp(model.position.x, unit.x, clamp(dt * 12, 0, 1));
    model.position.z = lerp(model.position.z, unit.z, clamp(dt * 12, 0, 1));
    model.position.y = lerp(model.position.y, unit.y || floorHeight(unit.x, unit.z, unit.y || 0), clamp(dt * 10, 0, 1));
    model.rotation.y = unit.facing + Math.PI;
    const body = model.userData.body;
    if (!body) return;
    const stride = Math.sin(unit.walk) * 0.48;
    const leftLeg = body.userData.leftLeg;
    const rightLeg = body.userData.rightLeg;
    const leftArm = body.userData.leftArm;
    const rightArm = body.userData.rightArm;
    if (unit.worker) {
      const miningSwing = Math.sin(unit.walk);
      if (rightArm) rightArm.rotation.x = -0.72 + miningSwing * 0.78;
      if (leftArm) leftArm.rotation.x = 0.22 - miningSwing * 0.22;
      body.position.y = Math.max(0, miningSwing) * 0.025;
      return;
    }
    if (leftLeg) leftLeg.rotation.x = stride;
    if (rightLeg) rightLeg.rotation.x = -stride;
    if (leftArm) leftArm.rotation.x = -stride * 0.55;
    if (rightArm) rightArm.rotation.x = stride * 0.55;
    body.position.y = Math.abs(Math.sin(unit.walk)) * 0.05;
  }

  function updateHomeVisuals(dt) {
    homeGuardVisuals.forEach((entry, index) => {
      const distance = dist(entry.data, state.player);
      if (!entry.villager && distance < 3.2) entry.data.salute = 1;
      else entry.data.salute = Math.max(0, (entry.data.salute || 0) - dt * 1.4);
      const body = entry.model.userData.body;
      if (body?.userData.rightArm) body.userData.rightArm.rotation.z = -entry.data.salute * 1.9;
      if (entry.villager) {
        entry.data.x += Math.sin(state.time * 0.35 + index) * dt * 0.12;
        entry.data.z += Math.cos(state.time * 0.28 + index) * dt * 0.12;
        entry.model.position.set(entry.data.x, 0, entry.data.z);
        entry.model.rotation.y = state.time * 0.12 + index;
      } else {
        entry.model.rotation.y = Math.atan2(state.player.x - entry.data.x, state.player.z - entry.data.z) + Math.PI;
      }
    });
  }

  function updateMinerVisuals() {
    minerVisuals.forEach((entry) => {
      const body = entry.model.userData.body;
      const rightArm = body?.userData.rightArm;
      const leftArm = body?.userData.leftArm;
      const swing = Math.sin(state.time * 4.6 + entry.phase);
      if (rightArm) rightArm.rotation.x = -0.72 + swing * 0.78;
      if (leftArm) leftArm.rotation.x = 0.22 - swing * 0.22;
      if (body) body.position.y = Math.max(0, swing) * 0.025;
    });
  }

  function mineIncomeFor(miners = state.miners) {
    return MINE_INCOME[clamp(Math.floor(Number(miners) || 0), 0, MAX_MINERS)];
  }

  function updateMine(dt) {
    if (state.miners <= 0) {
      state.mineElapsed = 0;
      return;
    }
    state.mineElapsed += dt;
    while (state.mineElapsed + 1e-9 >= MINE_PAYOUT_SECONDS) {
      state.mineElapsed = Math.max(0, state.mineElapsed - MINE_PAYOUT_SECONDS);
      state.minePayouts++;
      const income = mineIncomeFor();
      const foundDiamond = state.minePayouts % MINE_DIAMOND_EVERY_PAYOUTS === 0;
      state.money += income;
      if (foundDiamond) state.diamonds++;
      saveProgress();
      updateHud();
      sfx("coin");
      showToast(foundDiamond ? `GRUVAN GAV ${income} PENGAR OCH 1 DIAMANT!` : `GRUVAN GAV ${income} PENGAR!`, 2300);
    }
  }

  function updateEnemyMines(dt) {
    let paid = false;
    state.kingdoms.slice(1).forEach((kingdom) => {
      kingdom.mineElapsed += dt;
      while (kingdom.mineElapsed + 1e-9 >= MINE_PAYOUT_SECONDS) {
        kingdom.mineElapsed = Math.max(0, kingdom.mineElapsed - MINE_PAYOUT_SECONDS);
        kingdom.money += mineIncomeFor(kingdom.miners);
        paid = true;
      }
    });
    if (paid) saveProgress();
  }

  function updateEffects(dt) {
    [...effectRoot.children].forEach((effect) => {
      if (effect.userData.lootId) {
        effect.rotation.y += dt * 1.8;
        effect.position.y += Math.sin(state.time * 3 + effect.position.x) * dt * 0.08;
        return;
      }
      if (typeof effect.userData.life === "number") {
        effect.userData.life -= dt;
        effect.material.opacity = clamp(effect.userData.life / 0.18, 0, 1);
        if (effect.userData.life <= 0) {
          effect.geometry.dispose?.();
          effect.material.dispose?.();
          effectRoot.remove(effect);
        }
      }
    });
  }

  function checkSceneResults(dt) {
    if (state.scene === "battle" && state.battle) {
      if (!state.battle.over) {
        const friendlyGroundCombatants = (state.player.alive ? 1 : 0)
          + state.units.filter((unit) => unit.team === 0 && unit.alive && !isTowerArcher(unit)).length;
        const enemyGroundCombatants = state.units.filter((unit) => unit.team === 1 && unit.alive && !isTowerArcher(unit)).length;
        if (enemyGroundCombatants === 0) finishBattle("win");
        else if (friendlyGroundCombatants === 0) finishBattle("lose");
      } else {
        state.battle.resultTimer -= dt;
        if (state.battle.resultTimer <= 0) resolveBattle();
      }
    } else if (state.scene === "mineDefense" && state.mineDefense) {
      if (!state.mineDefense.over) {
        const friendsAlive = (state.player.alive ? 1 : 0) + state.units.filter((unit) => unit.team === 0 && unit.alive).length;
        const enemiesAlive = state.units.filter((unit) => unit.team === 1 && unit.alive).length;
        if (enemiesAlive === 0) finishMineDefense("win");
        else if (friendsAlive === 0) finishMineDefense("lose");
      } else {
        state.mineDefense.resultTimer -= dt;
        if (state.mineDefense.resultTimer <= 0) resolveMineDefense();
      }
    }
  }

  function updateNearestInteraction() {
    state.nearest = null;
    if (state.scene === "home") {
      interactables.forEach((item) => {
        const distance = Math.hypot(item.x - state.player.x, item.z - state.player.z, (item.y || 0) - state.player.y);
        if (distance <= item.radius && (!state.nearest || distance < state.nearest.distance)) state.nearest = { ...item, distance };
      });
      if (state.phase === "night") {
        homeGuardVisuals.filter((entry) => !entry.villager && !entry.tower && !state.quickStealthIds.includes(entry.data.id)).forEach((entry) => {
          const distance = dist(entry.data, state.player);
          if (distance < 2.8 && (!state.nearest || distance < state.nearest.distance)) state.nearest = { kind: "guard", guardId: entry.data.id, type: entry.data.type, distance, label: "SMYG" };
        });
      }
      if (state.nearest?.kind === "tower" && (state.towerSlots[state.nearest.slot] || availableGuards("archer") <= 0)) state.nearest = null;
    } else if (state.scene === "journey") {
      const journey = state.journey;
      if (journey?.swimming) {
        const guard = state.units.filter((unit) => unit.alive).sort((a, b) => dist(a, state.player) - dist(b, state.player))[0];
        const guardDistance = guard ? dist(guard, state.player) : Infinity;
        if (guard && guardDistance < 3.35 && journey.raceCooldown <= 0 && journey.race?.status !== "racing") {
          state.nearest = {
            kind: "swimRace",
            guardId: guard.id,
            distance: guardDistance,
            label: journey.proposalActive ? "VAKTEN FÖRESLÅR SIMTÄVLING" : "UTMANA VAKTEN PÅ SIMTÄVLING",
          };
        } else if (Math.hypot(state.player.x, state.player.z) < 9 && journey.race?.status !== "racing") {
          state.nearest = { kind: "swim", x: 0, z: 0, distance: Math.hypot(state.player.x, state.player.z), label: "KLÄTTRA UPP I LÅNGSKEPPET" };
        }
      } else {
        state.nearest = { kind: "swim", x: 0, z: 0, distance: 0, label: "HOPPA I VATTNET" };
      }
    } else if (state.scene === "stealth") {
      state.loot.filter((loot) => !loot.taken).forEach((loot) => {
        const distance = dist(loot, state.player);
        if (distance < 2.2 && (!state.nearest || distance < state.nearest.distance)) state.nearest = { kind: "loot", loot, distance, label: loot.kind === "diamond" ? "TA DIAMANTEN" : "TA PENGARNA" };
      });
    } else if (state.scene === "mineRaid") {
      const mine = interactables.find((item) => item.kind === "mine");
      if (mine) {
        const distance = Math.hypot(mine.x - state.player.x, mine.z - state.player.z);
        if (distance <= mine.radius) {
          const defendersAlive = state.units.some((unit) => unit.team === 1 && unit.alive && !unit.worker);
          state.nearest = { ...mine, distance, label: defendersAlive ? "BESEGRA GRUVANS VAKTER" : "STJÄL MINERS" };
        }
      }
    } else if (state.scene === "abandonedCastle") {
      interactables.forEach((item) => {
        const distance = Math.hypot(item.x - state.player.x, item.z - state.player.z);
        if (distance <= item.radius && (!state.nearest || distance < state.nearest.distance)) {
          const candidate = { ...item, distance };
          if (item.kind === "abandonedStairsUp") {
            const route = state.abandonedCastleVisit?.rewardRoute;
            if (route !== "dragon") candidate.label = route === "treasury"
              ? "DRAKVÄGEN ÄR STÄNGD · DU VALDE PENGAR"
              : "DRAKVÄGEN ÄR STÄNGD · HITTA SKATTKAMMAREN";
          }
          state.nearest = candidate;
        }
      });
    }
    if (ui.prompt) {
      const visible = Boolean(state.nearest) && !state.modal;
      setVisible(ui.prompt, visible);
      if (visible) ui.prompt.innerHTML = `<kbd>E</kbd><span>${state.nearest.label}</span>`;
    }
  }

  function useInteraction() {
    if (state.modal || !state.nearest) return;
    const item = state.nearest;
    enableSound();
    if (item.kind === "map") openWorldMap("view");
    else if (item.kind === "longship") openWorldMap("travel");
    else if (item.kind === "swim") setJourneySwimming(!state.journey?.swimming);
    else if (item.kind === "swimRace") startSwimRace(item.guardId);
    else if (item.kind === "bed") {
      if (state.phase === "night") showQuestion("VILL DU SOVA?", "Efter en sekund blir det morgon.", () => sleepOneSecond(), () => {});
      else showToast("DET ÄR DAG. DU BEHÖVER INTE SOVA ÄN.");
    } else if (item.kind === "shop") openShop();
    else if (item.kind === "mine") {
      if (state.scene === "mineRaid") stealFromEnemyMine();
      else if (state.miners <= 0) showToast("KÖP EN MINER I AFFÄREN FÖR ATT STARTA GRUVAN");
      else showToast(`${state.miners} MINERS JOBBAR · ${mineIncomeFor()} PENGAR VAR 30:E SEKUND`);
    }
    else if (item.kind === "tower") placeTowerArcher(item.slot);
    else if (item.kind === "abandonedStairsUp") enterAbandonedUpper("friendly");
    else if (item.kind === "abandonedStairsDown") leaveAbandonedUpper();
    else if (item.kind === "infiniteMoney") {
      const visit = state.abandonedCastleVisit;
      if (visit?.rewardRoute === "dragon") {
        showToast("DU HAR VALT DRAKEN · SKATTKAMMAREN ÄR STÄNGD DET HÄR BESÖKET", 2400);
        return;
      }
      if (!visit?.treasureTimerStarted || !visit.treasureAvailable) {
        if (visit?.treasureMaxReached) {
          showToast("MAX 500 PENGAR ÄR REDAN TAGNA DET HÄR BESÖKET");
          return;
        }
        const living = abandonedPartyMembers("friendly");
        const inside = living.filter((unit) => abandonedRoomAt(unit.x, unit.z)?.id === activeAbandonedTreasureRoomId());
        const missing = Math.max(0, living.length - inside.length);
        showToast(missing > 0 ? `VÄNTA PÅ ${missing} ${missing === 1 ? "VAKT" : "VAKTER"}` : "HELA GRUPPEN MÅSTE VARA I SKATTKAMMAREN");
        return;
      }
      const remaining = Math.max(0, ABANDONED_MAX_MONEY_PER_VISIT - visit.totalMoneyTaken);
      const payout = Math.min(ABANDONED_MONEY_PER_TAKE, remaining);
      if (payout <= 0) {
        closeAbandonedTreasure("max");
        return;
      }
      state.money += payout;
      visit.moneyTakes++;
      visit.totalMoneyTaken += payout;
      saveProgress();
      sfx("coin");
      if (visit.totalMoneyTaken >= ABANDONED_MAX_MONEY_PER_VISIT) closeAbandonedTreasure("max");
      else showToast(`DU TOG ${payout} PENGAR · ${visit.totalMoneyTaken} / 500`, 1600);
      updateHud();
    }
    else if (item.kind === "guard") {
      const total = Object.values(state.quickStealth).reduce((sum, value) => sum + value, 0);
      if (state.quickStealthIds.includes(item.guardId)) showToast("DEN VAKTEN ÄR REDAN VALD");
      else if (total >= 5 || state.quickStealth[item.type] >= availableGuards(item.type)) showToast("SMYGGRUPPEN ÄR REDAN FULL");
      else {
        state.quickStealth[item.type]++;
        state.quickStealthIds.push(item.guardId);
        showToast(`VAKTEN ÄR VALD FÖR SMYGUPPDRAGET (${total + 1}/5)`);
      }
    } else if (item.kind === "loot") {
      item.loot.taken = true;
      if (item.loot.kind === "diamond") state.diamonds += item.loot.amount;
      else state.money += item.loot.amount;
      saveProgress();
      item.loot.mesh?.removeFromParent();
      sfx("coin");
      showToast(item.loot.kind === "diamond" ? "DU HITTADE EN DIAMANT!" : `DU HITTADE ${item.loot.amount} PENGAR!`);
      updateHud();
    }
  }

  function switchWeapon() {
    state.weapon = state.weapon === "sword" ? "bow" : "sword";
    updateHud();
    sfx("click");
  }

  function updateCycle(dt) {
    if (["battle", "stealth", "mineRaid", "mineDefense", "abandonedCastle", "journey"].includes(state.scene)) return;
    if (state.sleeping > 0) {
      state.sleeping -= dt;
      if (state.sleeping <= 0) {
        state.phase = "day";
        state.phaseElapsed = 0;
        state.day++;
        state.askedNight = false;
        state.aiAttackTriggered = false;
        state.aiAttackAt = 35 + seeded() * 35;
        state.enemyWar = null;
        state.enemyWarTriggered = false;
        state.enemyWarAt = 24 + seeded() * 38;
        state.quickStealth = { sword: 0, archer: 0, cavalry: 0 };
        state.quickStealthIds = [];
        rebuildWorld();
        const hadSleepingRaid = Boolean(state.sleepRaidMessage);
        const morningMessage = state.sleepRaidMessage || "GOD MORGON!";
        state.sleepRaidMessage = "";
        showToast(morningMessage, hadSleepingRaid ? 3200 : 1800);
      }
      return;
    }
    state.phaseElapsed += dt;
    const duration = state.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS;
    if (state.phaseElapsed >= duration) {
      state.phaseElapsed = 0;
      if (state.phase === "day") {
        finishEnemyWar(false);
        state.phase = "night";
        state.askedNight = false;
        state.nightMineRaidTriggered = false;
        state.nightMineRaidAt = 35 + seeded() * 55;
        state.sleepRaidMessage = "";
        rebuildWorld();
        startNightChoice();
      } else {
        state.phase = "day";
        state.day++;
        state.aiAttackTriggered = false;
        state.aiAttackAt = 35 + seeded() * 35;
        state.enemyWar = null;
        state.enemyWarTriggered = false;
        state.enemyWarAt = 24 + seeded() * 38;
        state.quickStealth = { sword: 0, archer: 0, cavalry: 0 };
        state.quickStealthIds = [];
        state.nightMineRaidTriggered = false;
        state.sleepRaidMessage = "";
        rebuildWorld();
        showToast("SOLEN GÅR UPP ÖVER RIKET");
      }
    }
    updateEnemyWar(dt);
    if (state.phase === "day" && !state.aiAttackTriggered && state.phaseElapsed >= state.aiAttackAt && !state.modal) {
      state.aiAttackTriggered = true;
      if (seeded() >= 0.58) {
        showToast("FIENDEKUNGARNA STANNAR I SINA BORGAR I DAG");
        return;
      }
      const availableAttackers = state.kingdoms.slice(1).filter((kingdom) => !kingdomAtEnemyWar(kingdom.index));
      if (!availableAttackers.length) return;
      const attacker = availableAttackers[Math.floor(seeded() * availableAttackers.length)].index;
      startIncomingEnemyJourney("attack", attacker);
    }
    if (state.phase === "night" && !state.nightMineRaidTriggered && state.phaseElapsed >= state.nightMineRaidAt && !state.modal) {
      if (state.miners > 0) {
        const attacker = chooseMineRaider();
        if (attacker) {
          state.nightMineRaidTriggered = true;
          startIncomingEnemyJourney("mineRaid", attacker);
        }
        else state.nightMineRaidTriggered = true;
      } else state.nightMineRaidTriggered = true;
    }
  }

  function update(dt) {
    if (state.screen !== "playing" || state.paused) return;
    state.time += dt;
    state.player.attackCooldown = Math.max(0, state.player.attackCooldown - dt);
    if (state.player.swing > 0) {
      state.player.swing += dt * 3.1;
      if (state.player.swing >= 1) state.player.swing = 0;
    }
    updateIncomingEnemyJourney(dt);
    if (!state.modal || state.sleeping > 0) {
      updateCycle(dt);
      updateMine(dt);
      updateEnemyMines(dt);
      movePlayer(dt);
      updateAbandonedSearchDiscoveries();
      updateStatues(dt);
      updateAbandonedUpperCombat(dt);
      updateUnits(dt);
      updateSeaJourney(dt);
      updateAbandonedArrowTraps();
      updateAbandonedCombatantHealing();
      updateAbandonedSearchDiscoveries();
      updateAbandonedCastleVisit();
      updateAbandonedTreasure(dt);
      updateHomeVisuals(dt);
      updateMinerVisuals();
      checkSceneResults(dt);
    }
    updateEffects(dt);
    updateLighting();
    updateNearestInteraction();
    updateCamera();
    updateHud();
  }

  function updateHud() {
    if (ui.healthValue) ui.healthValue.textContent = String(Math.round(state.player.hp));
    if (ui.healthFill) ui.healthFill.style.width = `${clamp(state.player.hp, 0, 100)}%`;
    if (ui.money) ui.money.textContent = String(state.money);
    if (ui.diamonds) ui.diamonds.textContent = String(state.diamonds);
    if (ui.phase) ui.phase.textContent = state.phase === "day" ? `DAG ${state.day}` : `NATT ${state.day}`;
    const duration = state.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS;
    const remaining = Math.max(0, Math.ceil(duration - state.phaseElapsed));
    if (ui.clock) ui.clock.textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
    if (ui.weapon) ui.weapon.textContent = state.weapon === "sword" ? "SVÄRD" : "PILBÅGE";
    if (ui.followers) {
      const followers = ["battle", "stealth", "mineRaid", "mineDefense", "abandonedCastle", "journey"].includes(state.scene)
        ? state.units.filter((unit) => unit.team === 0 && unit.alive).length
        : Object.values(state.quickStealth).reduce((sum, value) => sum + value, 0);
      ui.followers.textContent = String(followers);
    }
    const journey = state.scene === "journey" ? state.journey : null;
    setVisible(ui.journeyHud, Boolean(journey));
    if (journey) {
      if (ui.journeyDestination) ui.journeyDestination.textContent = `TILL ${journeyDestinationLabel(journey.kind, journey.target)}`;
      const journeySeconds = Math.max(0, Math.ceil(journey.remainingSeconds));
      if (ui.journeyTime) ui.journeyTime.textContent = `${Math.floor(journeySeconds / 60)}:${String(journeySeconds % 60).padStart(2, "0")}`;
      if (ui.journeyState) ui.journeyState.textContent = journey.shipStopped ? "SKEPPET STÅR STILLA · RESTIDEN GÅR" : "LÅNGSKEPPET SEGLAR";
    }
    const showRaceHud = Boolean(journey && (journey.race || journey.raceCooldown > 0));
    setVisible(ui.raceHud, showRaceHud);
    if (showRaceHud) {
      if (ui.raceLabel) ui.raceLabel.textContent = journey.race?.status === "racing" ? "SIMTÄVLING" : "NÄSTA SIMTÄVLING";
      if (ui.raceStatus) ui.raceStatus.textContent = journey.race?.status === "racing"
        ? "SIMMA TILL DEN GULA BOJEN!"
        : journey.applauseRemaining > 0
          ? journey.applauseWinner === "king" ? "KUNGEN FÅR APPLÅDER" : "VAKTEN FÅR APPLÅDER"
          : "VÄNTA LITE";
      if (ui.raceCooldown) ui.raceCooldown.textContent = journey.race?.status === "racing"
        ? ""
        : journey.applauseRemaining > 0
          ? `APPLÅDER · ${Math.ceil(journey.applauseRemaining)} S`
          : `${Math.ceil(journey.raceCooldown)} S`;
    }
    const visit = state.scene === "abandonedCastle" ? state.abandonedCastleVisit : null;
    const upstairs = Boolean(visit && visit.playerFloor === "upper");
    const dragon = visit ? state.units.find((unit) => unit.id === visit.dragonId) : null;
    const showBoss = upstairs && Boolean(dragon?.alive);
    if (ui.dragonBoss) setVisible(ui.dragonBoss, showBoss);
    if (ui.dragonBossText && dragon) ui.dragonBossText.textContent = `DRAKEN · ${Math.ceil(dragon.hp).toLocaleString("sv-SE")} / ${ABANDONED_DRAGON_HP.toLocaleString("sv-SE")} LIV`;
    if (ui.dragonBossFill && dragon) ui.dragonBossFill.style.width = `${clamp(dragon.hp / ABANDONED_DRAGON_HP * 100, 0, 100)}%`;
    if (ui.dragonBossMeter && dragon) {
      ui.dragonBossMeter.setAttribute("aria-valuenow", String(Math.ceil(dragon.hp)));
      ui.dragonBossMeter.setAttribute("aria-valuemax", String(ABANDONED_DRAGON_HP));
    }
    if (ui.upperPhase) {
      setVisible(ui.upperPhase, upstairs);
      const phase = visit?.upperPhase === "war" ? "war" : visit?.upperPhase === "cleared" ? "victory" : "truce";
      ui.upperPhase.dataset.phase = phase;
      if (ui.upperPhaseLabel) ui.upperPhaseLabel.textContent = phase === "war"
        ? "KRIG · BESEGRA FIENDEKUNGENS GRUPP"
        : phase === "victory"
          ? "DRAKEN ÄR BESEGRAD · TORNSTATYERNA SKJUTER ÄN"
          : "VAPENVILA · BESEGRA DRAKEN TILLSAMMANS";
    }
    shell.classList.toggle("upper-combat-active", upstairs);
  }

  function render() {
    if (contextLost) return;
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = shell.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const pixelRatio = Math.min(devicePixelRatio || 1, touchDevice ? 1.25 : 1.7);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    if (contextLost) {
      rafId = 0;
      return;
    }
    const delta = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!manualMode) {
      accumulator += delta;
      while (accumulator >= FIXED_STEP) {
        update(FIXED_STEP);
        accumulator -= FIXED_STEP;
      }
    }
    render();
    rafId = contextLost ? 0 : requestAnimationFrame(frame);
  }

  function setPaused(paused) {
    if (state.screen !== "playing") return;
    if (paused) {
      state.pausedModal = state.modal;
      state.paused = true;
      setModal("pause", true);
    } else {
      const returnModal = state.pausedModal;
      state.pausedModal = null;
      state.paused = false;
      if (returnModal) setModal(returnModal, true);
      else setModal(null, false);
    }
  }

  function resetGame() {
    Object.assign(state, {
      screen: "playing", scene: "home", paused: false, pausedModal: null, modal: null, time: 0, phase: "day", phaseElapsed: 0, day: 1,
      sleeping: 0, askedNight: false, aiAttackTriggered: false, aiAttackAt: 42,
      enemyWar: null, enemyWarTriggered: false, enemyWarAt: 28, money: 50, diamonds: 0,
      guards: { sword: 0, archer: 0, cavalry: 0 }, towerSlots: [false, false, false, false],
      miners: 0, mineElapsed: 0, minePayouts: 0,
      kingdoms: makeKingdoms(),
      quickStealth: { sword: 0, archer: 0, cavalry: 0 }, quickStealthIds: [], weapon: "sword", units: [], loot: [], battle: null, stealth: null, mineRaid: null, mineDefense: null, abandonedCastleVisit: null, lastAbandonedCastleOutcome: null, pendingMineDefense: null, loadNotice: "",
      nightMineRaidTriggered: false, nightMineRaidAt: 52, sleepRaidMessage: "", mineTransferId: 0, lastMineTransfer: null,
      selection: null, question: null, nearest: null, enteredEnemyCastle: false, mapMode: "view", journey: null, enemyJourney: null, deterministicSeed: INITIAL_SEED,
    });
    manualRemainderMs = 0;
    lastAbandonedTreasureRoomId = null;
    accumulator = 0;
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    joystick.x = joystick.y = 0;
    joystick.pointerId = null;
    lookPointers.clear();
    clearTimeout(toastTimer);
    setVisible(ui.toast, false);
    resetPlayerForHome();
    setModal(null, false);
    rebuildWorld();
    updateHud();
    saveProgress();
  }

  function getAbandonedCastleLayout() {
    const frontEntrance = { side: "front", x: 0, z: ABANDONED_FRONT_BRIDGE.gateZ, width: 6.4 };
    const rearEntrance = { side: "rear", x: 0, z: ABANDONED_REAR_BRIDGE.gateZ, width: 6.4 };
    const drawbridges = ABANDONED_DRAWBRIDGES.map((bridge) => ({
      side: bridge.side,
      x: bridge.x,
      z: bridge.z,
      width: bridge.width,
      length: bridge.length,
      lowered: true,
    }));
    return {
      kind: "open-central-corridor-with-guarded-room-labyrinth",
      entrance: { ...frontEntrance },
      frontEntrance,
      rearEntrance,
      entrances: { front: { ...frontEntrance }, rear: { ...rearEntrance } },
      forest: {
        surroundsEntireCastle: true,
        frontBand: { x: 0, z: 139, width: 122, depth: 58 },
        rearBand: { x: 0, z: -139, width: 122, depth: 58 },
        leftBand: { x: -78, z: 0, width: 58, depth: 220 },
        rightBand: { x: 78, z: 0, width: 58, depth: 220 },
        treeCountByRegion: { front: 22, rear: 22, left: 17, right: 17 },
      },
      forestSpawn: {
        player: { side: "front", x: -6, z: ABANDONED_FRONT_BRIDGE.spawnZ },
        friendlyGuards: { side: "front", z: ABANDONED_FRONT_BRIDGE.spawnZ + 2.3 },
        rivalKing: { side: "rear", x: 6, z: ABANDONED_REAR_BRIDGE.spawnZ },
        rivalGuards: { side: "rear", z: ABANDONED_REAR_BRIDGE.spawnZ - 2.3 },
      },
      exitToHome: {
        primarySide: "front",
        side: "front",
        x: 0,
        z: 138,
        sides: ["front", "rear"],
        front: { x: 0, z: 138, direction: "z > 138" },
        rear: { x: 0, z: -138, direction: "z < -138" },
        requiresPriorEntry: true,
      },
      exitRoutes: {
        front: { x: 0, z: 138, direction: "z > 138", requiresPriorEntry: true },
        rear: { x: 0, z: -138, direction: "z < -138", requiresPriorEntry: true },
      },
      rivalExit: { side: "rear", x: 0, z: -138, direction: "z < -138" },
      drawbridge: { ...drawbridges[0] },
      drawbridges,
      moat: { surroundsCastle: true, bridgesAreOnlySafeCrossings: true, bridgeIsOnlySafeFrontCrossing: false },
      staircases: {
        player: {
          side: "front",
          roomId: ABANDONED_UPPER.playerStairRoomId,
          ground: { ...ABANDONED_UPPER.groundPlayerStair },
          upper: { ...ABANDONED_UPPER.upperPlayerStair },
          guardianRequired: false,
          partyMovesOnlyWithKing: true,
          open: state.abandonedCastleVisit?.rewardRoute === "dragon",
          lockedUntilTreasureRoomChoice: true,
        },
        rival: {
          side: "rear",
          roomId: ABANDONED_UPPER.rivalStairRoomId,
          ground: { ...ABANDONED_UPPER.groundRivalStair },
          upper: { ...ABANDONED_UPPER.upperRivalStair },
          guardianRequired: false,
          partyMovesOnlyWithKing: true,
        },
      },
      upperFloor: {
        width: ABANDONED_UPPER.width,
        depth: ABANDONED_UPPER.depth,
        dragon: {
          ...ABANDONED_UPPER.dragon,
          hp: ABANDONED_DRAGON_HP,
          reward: ABANDONED_DRAGON_REWARD,
          appearance: "green",
          meleeRange: ABANDONED_DRAGON_MELEE_RANGE,
          fireRange: `>${ABANDONED_DRAGON_MELEE_RANGE}`,
        },
        towerPositions: ABANDONED_UPPER.towerPositions.map((position) => ({ ...position })),
        towerStatues: 4,
        towerStatueWeapon: "bow",
        towerStatuesInvulnerable: true,
        towerRange: "entire-upper-floor",
      },
      rooms: ABANDONED_ROOMS.map((room) => ({
        id: room.id,
        name: room.name,
        type: room.type,
        wing: room.wing,
        side: room.side ?? ABANDONED_WINGS[room.wing - 1]?.side ?? null,
        x: room.x,
        z: room.z,
        width: room.width,
        depth: room.depth,
        bounds: {
          minX: room.x - room.width / 2,
          maxX: room.x + room.width / 2,
          minZ: room.z - room.depth / 2,
          maxZ: room.z + room.depth / 2,
        },
        connectsTo: [...room.connectsTo],
        hasStatue: ![ABANDONED_UPPER.playerStairRoomId, ABANDONED_UPPER.rivalStairRoomId].includes(room.id),
        hasStaircase: [ABANDONED_UPPER.playerStairRoomId, ABANDONED_UPPER.rivalStairRoomId].includes(room.id),
        treasureCandidate: Boolean(room.treasureCandidate),
      })),
      doors: ABANDONED_DOORS.map((door) => ({ ...door, connects: [...door.connects] })),
      mazeBarriers: ABANDONED_MAZE_BARRIERS.map((barrier) => ({ ...barrier })),
      centralCorridor: { id: "main-corridor", x: 0, minZ: -90, maxZ: 90, width: 10, open: true },
      sAlcoves: ABANDONED_S_ALCOVES.map((alcove) => ({ ...alcove, type: "sAlcove", hasArcherStatue: true })),
      arrowTraps: ABANDONED_ARROW_TRAPS.map((trap) => ({
        ...trap,
        x: 0,
        corridorOnly: true,
        damage: ABANDONED_ARROW_TRAP_DAMAGE,
        requiresNearbyLargeRoomGuardian: true,
        guardianWeapon: "sword",
        guardianShield: true,
      })),
      treasureCandidateRoomIds: [...ABANDONED_TREASURE_ROOM_IDS],
      reachableRoomIds: ABANDONED_ROOMS.map((room) => room.id),
      reachableRoomCount: ABANDONED_ROOMS.length,
      largeRoomCount: ABANDONED_ROOMS.filter((room) => room.type === "large").length,
      smallRoomCount: ABANDONED_ROOMS.filter((room) => room.type === "small").length,
      wallSegmentsBuilt: abandonedWallSegmentsBuilt,
      colliderCount: colliders.length,
    };
  }

  function renderGameToText() {
    const nearbyUnits = state.units
      .filter((unit) => unit.alive && abandonedUnitOnVisibleFloor(unit) && dist(unit, state.player) < 18)
      .slice(0, 16)
      .map((unit) => ({
        id: unit.id, team: unit.team, type: unit.type, king: unit.king, worker: unit.worker,
        statue: unit.statue, sGuardian: unit.sGuardian, dragon: unit.dragon, upperTowerStatue: unit.upperTowerStatue,
        invulnerable: unit.invulnerable, abandonedFloor: abandonedActorFloor(unit), shield: unit.shield, weapon: unit.weapon, rivalParty: unit.rivalParty,
        broughtGuard: unit.broughtGuard, searchParty: unit.searchParty, searchTargetRoomId: unit.searchTargetRoomId,
        requiredGuardianRoomId: unit.requiredGuardianRoomId || null, requiredArrowTrapId: unit.requiredArrowTrapId || null,
        abandonedHealSecondsRemaining: rounded(unit.abandonedHealSecondsRemaining || 0),
        roomId: abandonedActorFloor(unit) === "ground" ? abandonedRoomAt(unit.x, unit.z)?.id || null : null,
        x: rounded(unit.x), y: rounded(unit.y || 0), z: rounded(unit.z), hp: unit.hp, maxHp: unit.maxHp, salute: rounded(unit.salute || 0),
        distance: rounded(dist(unit, state.player)),
      }));
    const duration = state.phase === "day" ? DAY_SECONDS : NIGHT_SECONDS;
    const abandonedVisitState = state.abandonedCastleVisit;
    const friendlyBrought = abandonedVisitState ? abandonedPartyMembers("friendly", false) : [];
    const friendlyAlive = friendlyBrought.filter((unit) => unit.alive);
    const friendlyInsideTreasure = friendlyAlive.filter((unit) => abandonedActorFloor(unit) === "ground" && abandonedRoomAt(unit.x, unit.z)?.id === activeAbandonedTreasureRoomId());
    const playerInsideTreasure = abandonedVisitState?.playerFloor === "ground" && abandonedRoomAt(state.player.x, state.player.z)?.id === activeAbandonedTreasureRoomId();
    const abandonedCastleState = abandonedVisitState ? {
      phase: abandonedVisitState.rewardRoute === "dragon" ? "dragon-route" : abandonedVisitState.treasureMaxReached ? "maxed" : !abandonedVisitState.treasureAvailable ? "expired" : abandonedVisitState.treasureTimerStarted ? "earning" : abandonedVisitState.friendlySearch.treasureFound ? "gathering" : "searching",
      playerFloor: abandonedVisitState.playerFloor,
      rivalFloor: abandonedVisitState.rivalFloor,
      rewardRoute: abandonedVisitState.rewardRoute,
      rewardChoicePrompted: abandonedVisitState.rewardChoicePrompted,
      rewardChoiceOpenedAt: abandonedVisitState.rewardChoiceOpenedAt,
      rewardChoiceMadeAt: abandonedVisitState.rewardChoiceMadeAt,
      stairsOpen: abandonedVisitState.rewardRoute === "dragon",
      rivalRouteChoice: abandonedVisitState.rivalRouteChoice,
      enteredCastle: abandonedVisitState.enteredCastle,
      playerFoundTreasure: abandonedVisitState.playerFoundTreasure,
      playerEscaping: abandonedVisitState.playerEscaping,
      playerEscapeSide: abandonedVisitState.playerEscapeSide,
      currentRoomId: abandonedVisitState.currentRoomId,
      visitedRoomIds: [...abandonedVisitState.visitedRoomIds],
      visitedRoomCount: abandonedVisitState.visitedRoomIds.length,
      clearedGuardianRoomIds: [...abandonedVisitState.clearedGuardianRoomIds],
      lastClearedGuardianRoomId: abandonedVisitState.lastClearedGuardianRoomId || null,
      lastClearedGuardianAt: abandonedVisitState.lastClearedGuardianAt ?? null,
      layout: getAbandonedCastleLayout(),
      friendlySearch: {
        order: [...abandonedVisitState.friendlySearch.order],
        searchedRoomIds: [...abandonedVisitState.friendlySearch.searchedRoomIds],
        claims: { ...abandonedVisitState.friendlySearch.claims },
        treasureFound: abandonedVisitState.friendlySearch.treasureFound,
        foundByUnitId: abandonedVisitState.friendlySearch.foundByUnitId,
        foundAt: abandonedVisitState.friendlySearch.foundAt,
        announced: abandonedVisitState.friendlySearch.announced,
        announcementCount: abandonedVisitState.friendlySearch.announcementCount,
        exactGuardCallout: TREASURE_FOUND_TEXT,
        lastCalloutText: abandonedVisitState.friendlySearch.lastCalloutText || null,
        heardByUnitIds: [...(abandonedVisitState.friendlySearch.heardByUnitIds || [])],
      },
      rivalSearch: {
        order: [...abandonedVisitState.rivalSearch.order],
        searchedRoomIds: [...abandonedVisitState.rivalSearch.searchedRoomIds],
        claims: { ...abandonedVisitState.rivalSearch.claims },
        treasureFound: abandonedVisitState.rivalSearch.treasureFound,
        foundByUnitId: abandonedVisitState.rivalSearch.foundByUnitId,
        foundAt: abandonedVisitState.rivalSearch.foundAt,
        announced: abandonedVisitState.rivalSearch.announced,
        announcementCount: abandonedVisitState.rivalSearch.announcementCount,
        exactGuardCallout: TREASURE_FOUND_TEXT,
        lastCalloutText: abandonedVisitState.rivalSearch.lastCalloutText || null,
        heardByUnitIds: [...(abandonedVisitState.rivalSearch.heardByUnitIds || [])],
      },
      friendlyGuards: {
        broughtIds: friendlyBrought.map((unit) => unit.id),
        aliveIds: friendlyAlive.map((unit) => unit.id),
        insideTreasureIds: friendlyInsideTreasure.map((unit) => unit.id),
        allSurvivorsInsideTreasure: abandonedVisitState.allFriendlyInsideTreasure,
      },
      playerInsideTreasure,
      upperFloor: {
        playerPartyEntered: abandonedVisitState.playerPartyEnteredUpper,
        rivalPartyEntered: abandonedVisitState.rivalPartyEnteredUpper,
        rivalArrivalSecondsRemaining: Number.isFinite(abandonedVisitState.rivalUpperArrivalTimer) ? rounded(abandonedVisitState.rivalUpperArrivalTimer) : null,
        phase: abandonedVisitState.upperPhase,
        truceActive: abandonedVisitState.upperPhase === "dragon",
        warActive: abandonedVisitState.upperWarActive,
        warResult: abandonedVisitState.upperWarResult,
        dragon: (() => {
          const dragon = state.units.find((unit) => unit.id === abandonedVisitState.dragonId);
          return dragon ? {
            id: dragon.id,
            floor: abandonedActorFloor(dragon),
            hp: dragon.hp,
            maxHp: dragon.maxHp,
            alive: dragon.alive,
            appearance: "green",
            attackableByPlayerWeapons: ["sword", "bow"],
            attackMode: dragon.attackMode || "idle",
            targetDistance: Number.isFinite(dragon.targetDistance) ? rounded(dragon.targetDistance) : null,
            meleeRange: ABANDONED_DRAGON_MELEE_RANGE,
            handSwipes: dragon.handSwipes || 0,
            fireBreaths: dragon.fireBreaths || 0,
            fireWarning: dragon.pendingFire ? { x: rounded(dragon.pendingFire.x), z: rounded(dragon.pendingFire.z), secondsRemaining: rounded(dragon.pendingFire.secondsRemaining) } : null,
          } : null;
        })(),
        dragonDefeated: abandonedVisitState.dragonDefeated,
        dragonDefeatedAt: abandonedVisitState.dragonDefeatedAt,
        rewardCap: ABANDONED_DRAGON_REWARD,
        rewardClaimed: abandonedVisitState.dragonRewardClaimed,
        rewardPaid: abandonedVisitState.dragonRewardPaid,
        towerStatues: state.units.filter((unit) => unit.upperTowerStatue).map((unit) => ({
          id: unit.id,
          x: unit.x,
          y: unit.y,
          z: unit.z,
          alive: unit.alive,
          life: "infinite",
          invulnerable: unit.invulnerable,
          infiniteArrows: unit.infiniteArrows,
          coversEntireUpperFloor: true,
          shotsFired: unit.shotsFired || 0,
          lastShotAt: unit.lastShotAt ?? null,
        })),
      },
      treasure: {
        roomId: activeAbandonedTreasureRoomId(),
        candidateRoomIds: [...ABANDONED_TREASURE_ROOM_IDS],
        unlocked: abandonedVisitState.treasureUnlocked,
        timerStarted: abandonedVisitState.treasureTimerStarted,
        secondsRemaining: rounded(abandonedVisitState.treasureSecondsRemaining),
        available: abandonedVisitState.treasureAvailable,
        maxReached: abandonedVisitState.treasureMaxReached,
        maxMoneyPerVisit: ABANDONED_MAX_MONEY_PER_VISIT,
        moneyRemaining: Math.max(0, ABANDONED_MAX_MONEY_PER_VISIT - abandonedVisitState.totalMoneyTaken),
        moneyPerPlayerUse: ABANDONED_MONEY_PER_TAKE,
        moneyPerGuardPerSecond: ABANDONED_GUARD_MONEY_PER_SECOND,
        guardPayoutAccumulator: rounded(abandonedVisitState.guardPayoutAccumulator),
        guardPayoutTicks: abandonedVisitState.guardPayoutTicks || 0,
        guardMoneyTaken: abandonedVisitState.guardMoneyTaken,
        playerMoneyTakes: abandonedVisitState.moneyTakes,
        totalMoneyTaken: abandonedVisitState.totalMoneyTaken,
        pileVisible: Boolean(abandonedMoneyGroup?.visible),
      },
      combatantHealing: {
        onlyInAbandonedCastle: true,
        secondsAfterLastDamage: ABANDONED_HEAL_SECONDS,
        restoresToFull: true,
        appliesTo: ["friendlyGuards", "enemyGuards", "playerKing", "enemyKing"],
        recovering: state.units.filter((unit) => unit.alive && Number.isFinite(unit.abandonedDamagedAt) && unit.hp < unit.maxHp).map((unit) => ({
          id: unit.id,
          hp: unit.hp,
          maxHp: unit.maxHp,
          secondsRemaining: rounded(unit.abandonedHealSecondsRemaining || 0),
        })).concat(Number.isFinite(state.player.abandonedDamagedAt) && state.player.hp < 100 ? [{
          id: "player-king",
          hp: state.player.hp,
          maxHp: 100,
          secondsRemaining: rounded(state.player.abandonedHealSecondsRemaining || 0),
        }] : []),
      },
      statues: state.units.filter((unit) => unit.statue).map((unit) => ({
        id: unit.id, roomId: unit.roomId, floor: abandonedActorFloor(unit), sGuardian: unit.sGuardian, upperTowerStatue: unit.upperTowerStatue,
        invulnerable: unit.invulnerable, life: unit.invulnerable ? "infinite" : unit.hp, hp: unit.hp, maxHp: unit.maxHp, alive: unit.alive,
        awake: unit.awake, respawnSecondsRemaining: rounded(unit.respawnTimer), weapon: unit.weapon,
        shield: unit.shield, attackEverySeconds: unit.attackEverySeconds || ABANDONED_STATUE_ATTACK_SECONDS,
        respawnAfterSeconds: unit.respawnAfterSeconds,
        lockedTargetId: unit.lockedTargetId,
        infiniteArrows: unit.infiniteArrows,
        shotsFired: unit.shotsFired || 0,
        lastShotAt: unit.lastShotAt ?? null,
      })),
      arrowTraps: ABANDONED_ARROW_TRAPS.map((trap) => ({
        ...trap,
        x: 0,
        corridorOnly: true,
        damage: ABANDONED_ARROW_TRAP_DAMAGE,
        requiresNearbyLargeRoomGuardian: true,
        fromFrontGuardianCleared: abandonedGuardianRoomCleared(trap.fromFrontGuardianRoomId),
        fromRearGuardianCleared: abandonedGuardianRoomCleared(trap.fromRearGuardianRoomId),
        triggerCount: abandonedVisitState.arrowTrapTriggers[trap.id]?.count || 0,
        crossingCount: abandonedVisitState.arrowTrapTriggers[trap.id]?.crossingCount || 0,
        lethalTriggerCount: abandonedVisitState.arrowTrapTriggers[trap.id]?.lethalTriggerCount || 0,
        safeCrossingCount: abandonedVisitState.arrowTrapTriggers[trap.id]?.safeCrossingCount || 0,
        lastTriggeredBy: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastTriggeredBy || null,
        lastTriggeredAt: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastTriggeredAt ?? null,
        lastCrossedBy: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastCrossedBy || null,
        lastCrossedAt: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastCrossedAt ?? null,
        lastRequiredGuardianRoomId: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastRequiredGuardianRoomId || null,
        lastCrossingSide: abandonedVisitState.arrowTrapTriggers[trap.id]?.lastCrossingSide || null,
      })),
      arrowTrapTotalTriggers: abandonedVisitState.arrowTrapTotalTriggers || 0,
      arrowTrapTotalCrossings: abandonedVisitState.arrowTrapTotalCrossings || 0,
      arrowTrapSafeCrossings: abandonedVisitState.arrowTrapSafeCrossings || 0,
      statueCounts: {
        total: state.units.filter((unit) => unit.statue).length,
        ordinaryRoomGuardians: state.units.filter((unit) => unit.statue && !unit.sGuardian && !unit.upperTowerStatue).length,
        sGuardians: state.units.filter((unit) => unit.statue && unit.sGuardian).length,
        upperTowerStatues: state.units.filter((unit) => unit.upperTowerStatue).length,
      },
      statuesDefeated: abandonedVisitState.statuesDefeated,
      statueRespawns: abandonedVisitState.statueRespawns,
      rival: {
        kingdom: abandonedVisitState.rivalKingdom,
        kingId: abandonedVisitState.rivalKingId,
        guardIds: [...abandonedVisitState.rivalGuardIds],
        guardCount: abandonedVisitState.rivalGuardIds.length,
        spawnSide: "rear",
        entryBridge: "rear",
        exitBridge: "rear",
        members: state.units.filter((unit) => unit.rivalParty).map((unit) => ({
          id: unit.id,
          king: unit.rival,
          type: unit.type,
          x: rounded(unit.x),
          z: rounded(unit.z),
          floor: abandonedActorFloor(unit),
          alive: unit.alive,
          escaped: Boolean(unit.escaped),
          roomId: abandonedActorFloor(unit) === "ground" ? abandonedRoomAt(unit.x, unit.z)?.id || null : null,
        })),
        reachedMoney: abandonedVisitState.rivalReachedMoney,
        escaping: abandonedVisitState.rivalEscaping,
        escaped: abandonedVisitState.rivalEscaped,
        kingEscaped: abandonedVisitState.rivalEscaped,
        allMembersEscaped: state.units.filter((unit) => unit.rivalParty).every((unit) => Boolean(unit.escaped) || !unit.alive),
        membersEscaped: state.units.filter((unit) => unit.rivalParty && unit.escaped).length,
        membersDefeated: state.units.filter((unit) => unit.rivalParty && !unit.alive && !unit.escaped).length,
        membersRemaining: state.units.filter((unit) => unit.rivalParty && unit.alive).length,
        stolenMoney: abandonedVisitState.rivalStolenMoney,
      },
    } : null;
    return JSON.stringify({
      coordinateSystem: "origin is the castle center; x increases east/right, +z is the player's front drawbridge, -z is the rival's rear drawbridge; y is height; yaw 0 looks north (-z)",
      graphics: "real-time WebGL 3D, Paint War 2 Deluxe inspired low-poly PBR",
      screen: state.screen,
      scene: state.scene,
      paused: state.paused,
      pausedModal: state.pausedModal,
      modal: state.modal,
      dialog: state.modal ? {
        type: state.modal,
        title: state.modal === "question" ? ui.questionTitle?.textContent : state.modal === "selection" ? ui.selectionTitle?.textContent : state.modal === "outcome" ? ui.outcomeTitle?.textContent : null,
        text: state.modal === "question" ? ui.questionText?.textContent : state.modal === "selection" ? ui.selectionCopy?.textContent : state.modal === "outcome" ? ui.outcomeText?.textContent : null,
        mode: state.modal === "question" ? ui.question?.dataset.mode || "confirm" : null,
        actions: state.modal === "question" ? {
          yes: ui.questionYes?.textContent,
          no: ui.questionNo?.textContent,
          third: ui.questionThird && !ui.questionThird.hidden ? ui.questionThird.textContent : null,
          back: ui.questionBack && !ui.questionBack.hidden ? ui.questionBack.textContent : null,
          actionIds: ui.question?.dataset.mode === "travel-mission"
            ? ["attack", "castleStealth", "mineRaid"]
            : ui.question?.dataset.mode === "mission"
            ? ["castleStealth", "mineRaid"]
            : ui.question?.dataset.mode === "reward" ? ["money", "dragon"] : null,
        } : null,
      } : null,
      dayNight: { phase: state.phase, day: state.day, elapsedSeconds: rounded(state.phaseElapsed), remainingSeconds: rounded(duration - state.phaseElapsed), durationSeconds: duration, sleepingSeconds: rounded(state.sleeping), mineRaidTriggered: state.nightMineRaidTriggered, mineRaidAtSeconds: rounded(state.nightMineRaidAt), enemyWarTriggered: state.enemyWarTriggered, enemyWarAtSeconds: rounded(state.enemyWarAt) },
      player: { x: rounded(state.player.x), y: rounded(state.player.y), z: rounded(state.player.z), yaw: rounded(state.player.yaw), pitch: rounded(state.player.pitch), hp: state.player.hp, alive: state.player.alive, weapon: state.weapon, abandonedFloor: state.abandonedCastleVisit?.playerFloor || null, abandonedHealSecondsRemaining: rounded(state.player.abandonedHealSecondsRemaining || 0) },
      resources: { money: state.money, diamonds: state.diamonds, diamondSellValue: 10 },
      mine: {
        behindPlayerCastle: true,
        miners: state.miners,
        maxMiners: MAX_MINERS,
        minerPrice: MINER_PRICE,
        incomePer30Seconds: mineIncomeFor(),
        incomeTable: MINE_INCOME.slice(1),
        elapsedSeconds: rounded(state.mineElapsed),
        secondsUntilPayout: state.miners > 0 ? rounded(MINE_PAYOUT_SECONDS - state.mineElapsed) : null,
        payouts: state.minePayouts,
        diamondEveryPayouts: MINE_DIAMOND_EVERY_PAYOUTS,
        visibleMiners: ["home", "mineDefense"].includes(state.scene) ? minerVisuals.filter((entry) => !entry.enemy).length : state.miners,
      },
      castle: {
        rearDoor: { open: true, x: 0, z: -14, width: CASTLE_GATE_WIDTH, leadsTo: "mine" },
        rearDrawbridge: { ...REAR_DRAWBRIDGE, lowered: true, crossesMoat: true },
      },
      combatRanges: { ...COMBAT_RANGES },
      guards: {
        owned: { ...state.guards },
        available: Object.fromEntries(UNIT_TYPES.map((type) => [type, availableGuards(type)])),
        visibleInCastle: Object.fromEntries(UNIT_TYPES.map((type) => [type, homeGuardVisuals.filter((entry) => !entry.villager && entry.data.type === type).length])),
        towerSlots: [...state.towerSlots],
        quickStealth: { ...state.quickStealth },
        quickStealthIds: [...state.quickStealthIds],
        unnamed: true,
      },
      kingdoms: {
        total: 7,
        player: 1,
        bots: 6,
        castlesIdentical: true,
        villagesPerKingdom: 1,
        entries: state.kingdoms.map((kingdom) => ({ index: kingdom.index, player: kingdom.player, miners: kingdom.index === 0 ? state.miners : kingdom.miners, money: kingdom.index === 0 ? state.money : kingdom.money, towerArchers: kingdom.towerArchers })),
      },
      worldMap: {
        kingdoms: 7,
        castles: 8,
        layout: "seven-separate-sea-kingdoms-plus-abandoned-castle-island",
        castleMapPurpose: "view-only",
        missionSelectionPlace: "longship-at-player-harbor",
        openMode: state.modal === "map" ? state.mapMode : null,
        playerCastles: 1,
        enemyCastles: 6,
        abandonedCastles: 1,
        abandonedCastle: { ...ABANDONED_CASTLE },
        enemyWar: state.enemyWar ? { ...state.enemyWar, remaining: rounded(state.enemyWar.remaining), blockedKingdoms: [state.enemyWar.attacker, state.enemyWar.defender] } : null,
        incomingEnemyLongship: state.enemyJourney ? { ...state.enemyJourney, remainingSeconds: rounded(state.enemyJourney.remainingSeconds) } : null,
      },
      abandonedCastleVisit: abandonedCastleState,
      seaJourney: state.journey ? {
        destination: journeyDestinationLabel(state.journey.kind, state.journey.target),
        mission: state.journey.kind,
        target: state.journey.target,
        selectedGuards: { ...state.journey.counts },
        totalSeconds: state.journey.totalSeconds,
        elapsedSeconds: rounded(state.journey.elapsedSeconds),
        remainingSeconds: rounded(state.journey.remainingSeconds),
        gameDays: 3,
        longship: true,
        shipStopped: state.journey.shipStopped,
        swimming: state.journey.swimming,
        travelTimerContinuesWhileSwimming: true,
        swimmingCannotFailJourney: true,
        guardsCanSwim: true,
        race: state.journey.race ? { ...state.journey.race } : null,
        raceCooldownSeconds: rounded(state.journey.raceCooldown),
        raceProposalActive: state.journey.proposalActive,
        applauseRemainingSeconds: rounded(state.journey.applauseRemaining),
        applauseWinner: state.journey.applauseWinner,
        racesCompleted: state.journey.racesCompleted,
        playerWins: state.journey.playerWins,
        guardWins: state.journey.guardWins,
      } : null,
      nearestInteraction: state.nearest ? { kind: state.nearest.kind, label: state.nearest.label, distance: rounded(state.nearest.distance) } : null,
      battle: state.battle ? {
        target: state.battle.target,
        incoming: state.battle.incoming,
        selected: state.battle.counts,
        over: state.battle.over,
        result: state.battle.result,
        playerKingRespawnedAtHome: state.battle.playerKingRespawnedAtHome,
        enemyKingRespawnedAtHome: state.battle.enemyKingRespawnedAtHome,
        friendlyAlive: state.units.filter((unit) => unit.team === 0 && unit.alive).length + (state.player.alive ? 1 : 0),
        enemyAlive: state.units.filter((unit) => unit.team === 1 && unit.alive).length,
        friendlyGroundCombatantsAlive: state.units.filter((unit) => unit.team === 0 && unit.alive && !isTowerArcher(unit)).length + (state.player.alive ? 1 : 0),
        enemyGroundCombatantsAlive: state.units.filter((unit) => unit.team === 1 && unit.alive && !isTowerArcher(unit)).length,
        towerArchersAlive: state.units.filter((unit) => unit.alive && isTowerArcher(unit)).length,
        towerArchersInvulnerable: true,
        towerArchersCountTowardOutcome: false,
        towerArchersCoverWholeArena: true,
        towerArcherArenaRange: COMBAT_RANGES.towerArcherBow,
      } : null,
      stealth: state.stealth ? { target: state.stealth.target, selected: state.stealth.counts, enteredCastle: state.enteredEnemyCastle, enemyKingRespawnsAfterMission: state.stealth.enemyKingRespawnsAfterMission, lootRemaining: state.loot.filter((loot) => !loot.taken).map((loot) => loot.kind) } : null,
      mineRaid: state.mineRaid ? {
        direction: "outgoing",
        target: state.mineRaid.target,
        selected: state.mineRaid.counts,
        defeatedMiners: state.mineRaid.defeatedMiners,
        stolenMiners: state.mineRaid.stolenMiners,
        resolved: state.mineRaid.resolved,
        enemyKingRespawnedAtHome: state.mineRaid.enemyKingRespawnedAtHome,
        enemyMinersRemaining: state.kingdoms[state.mineRaid.target].miners,
        workersAlive: state.units.filter((unit) => unit.worker && unit.alive).length,
        defendersAlive: state.units.filter((unit) => unit.team === 1 && !unit.worker && unit.alive).length,
        transferable: Math.min(Math.max(0, state.kingdoms[state.mineRaid.target].miners - 1), MAX_MINERS - state.miners),
      } : null,
      mineDefense: state.mineDefense ? {
        direction: "incoming",
        attacker: state.mineDefense.attacker,
        selected: state.mineDefense.counts,
        over: state.mineDefense.over,
        result: state.mineDefense.result,
        stolenMiners: state.mineDefense.stolenMiners,
        theftRequested: state.mineDefense.theftRequested,
        playerKingRespawnedAtHome: state.mineDefense.playerKingRespawnedAtHome,
        enemyKingRespawnedAtHome: state.mineDefense.enemyKingRespawnedAtHome,
        friendlyAlive: state.units.filter((unit) => unit.team === 0 && unit.alive).length + (state.player.alive ? 1 : 0),
        enemyAlive: state.units.filter((unit) => unit.team === 1 && unit.alive).length,
      } : null,
      pendingMineDefense: state.pendingMineDefense ? { ...state.pendingMineDefense } : null,
      lastAbandonedCastleOutcome: state.lastAbandonedCastleOutcome ? { ...state.lastAbandonedCastleOutcome } : null,
      lastMineTransfer: state.lastMineTransfer ? { ...state.lastMineTransfer } : null,
      selection: state.selection ? { kind: state.selection.kind, target: state.selection.target, max: state.selection.max, counts: { ...state.selection.counts }, minimums: { ...state.selection.minimums }, incoming: state.selection.incoming, travel: state.selection.travel } : null,
      loot: state.loot.filter((loot) => !loot.taken).map((loot) => ({ kind: loot.kind, amount: loot.amount, x: loot.x, z: loot.z })),
      fallenUnits: state.units.filter((unit) => !unit.alive && !unit.respawned).map((unit) => ({ team: unit.team, type: unit.type, x: rounded(unit.x), z: rounded(unit.z) })),
      nearbyUnits,
      controls: { keyboard: "WASD move, drag/mouse look, E use, click/space attack, Q switch weapon, F fullscreen, Esc pause", touch: "left joystick move, drag free game view to look, Attack/Use/Switch buttons" },
    });
  }

  function bindJoystick() {
    if (!ui.joystick) return;
    const updateStick = (event) => {
      const rect = ui.joystick.getBoundingClientRect();
      const radius = rect.width * 0.34;
      let x = (event.clientX - (rect.left + rect.width / 2)) / radius;
      let y = (event.clientY - (rect.top + rect.height / 2)) / radius;
      const length = Math.hypot(x, y);
      if (length > 1) { x /= length; y /= length; }
      joystick.x = x;
      joystick.y = y;
      if (ui.joystickKnob) ui.joystickKnob.style.transform = `translate(${x * radius * 0.65}px, ${y * radius * 0.65}px)`;
    };
    ui.joystick.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      joystick.pointerId = event.pointerId;
      ui.joystick.setPointerCapture?.(event.pointerId);
      updateStick(event);
    });
    ui.joystick.addEventListener("pointermove", (event) => { if (joystick.pointerId === event.pointerId) updateStick(event); });
    const release = (event) => {
      if (joystick.pointerId !== event.pointerId) return;
      resetJoystickInput();
    };
    ui.joystick.addEventListener("pointerup", release);
    ui.joystick.addEventListener("pointercancel", release);
    ui.joystick.addEventListener("lostpointercapture", release);
  }

  function bindLook() {
    let mouseLooking = false;
    let lastX = 0;
    let lastY = 0;
    let mouseTravel = 0;
    canvas.addEventListener("pointerdown", (event) => {
      if (state.screen !== "playing" || state.modal || event.target !== canvas || joystick.pointerId === event.pointerId) return;
      enableSound();
      if (event.pointerType === "mouse" && event.button === 0) {
        mouseLooking = true;
        mouseTravel = 0;
        lastX = event.clientX;
        lastY = event.clientY;
        canvas.setPointerCapture?.(event.pointerId);
      } else {
        lookPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        canvas.setPointerCapture?.(event.pointerId);
      }
    });
    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && mouseLooking) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        mouseTravel += Math.hypot(dx, dy);
        state.player.yaw -= dx * 0.004;
        state.player.pitch = clamp(state.player.pitch - dy * 0.0032, -0.72, 0.68);
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (lookPointers.has(event.pointerId)) {
        const last = lookPointers.get(event.pointerId);
        state.player.yaw -= (event.clientX - last.x) * 0.006;
        state.player.pitch = clamp(state.player.pitch - (event.clientY - last.y) * 0.0045, -0.72, 0.68);
        last.x = event.clientX;
        last.y = event.clientY;
      }
    });
    const stopLook = (event, allowAttack = false) => {
      if (event.pointerType === "mouse") {
        if (allowAttack && mouseLooking && mouseTravel < 5) playerAttack();
        mouseLooking = false;
      }
      lookPointers.delete(event.pointerId);
    };
    resetLookInput = () => {
      mouseLooking = false;
      mouseTravel = 0;
      lookPointers.clear();
    };
    canvas.addEventListener("pointerup", (event) => stopLook(event, true));
    canvas.addEventListener("pointercancel", (event) => stopLook(event));
    canvas.addEventListener("lostpointercapture", (event) => stopLook(event));
  }

  function bindUi() {
    ui.start?.addEventListener("click", startGame);
    ui.questionYes?.addEventListener("click", () => answerQuestion(true));
    ui.questionNo?.addEventListener("click", () => answerQuestion(false));
    ui.questionThird?.addEventListener("click", () => answerQuestion("third"));
    ui.questionBack?.addEventListener("click", backQuestion);
    ui.closeMap?.addEventListener("click", () => setModal(null, false));
    ui.selectionConfirm?.addEventListener("click", confirmSelection);
    ui.selectionCancel?.addEventListener("click", () => {
      const selection = state.selection;
      state.selection = null;
      setModal(null, false);
      if (selection?.kind === "mineDefense" && selection.incoming) startMineDefense(selection.target, { sword: 0, archer: 0, cavalry: 0 });
      else if (selection?.incoming) startBattle(selection.target, { ...selection.minimums }, true);
      else if (selection?.kind === "abandonedCastle") openWorldMap(selection.travel ? "travel" : "view");
      else if (selection?.travel && ["attack", "stealth", "mineRaid"].includes(selection.kind)) showTravelMissionChoice(selection.target);
      else if (selection && ["stealth", "mineRaid"].includes(selection.kind)) showNightMissionChoice(selection.target, false);
    });
    $$('[data-unit][data-delta]').forEach((button) => button.addEventListener("click", () => adjustSelection(button.dataset.unit, Number(button.dataset.delta))));
    $$('[data-buy]').forEach((button) => button.addEventListener("click", () => {
      if (button.dataset.buy === "miner") buyMiner();
      else buyGuards(button.dataset.buy);
    }));
    ui.sellDiamond?.addEventListener("click", sellDiamond);
    ui.closeShop?.addEventListener("click", () => setModal(null, false));
    ui.outcomeContinue?.addEventListener("click", () => setModal(null, false));
    ui.pauseButton?.addEventListener("click", () => setPaused(true));
    ui.resume?.addEventListener("click", () => setPaused(false));
    ui.restart?.addEventListener("click", resetGame);
    ui.attack?.addEventListener("pointerdown", (event) => { event.preventDefault(); playerAttack(); });
    ui.use?.addEventListener("click", useInteraction);
    ui.switchWeapon?.addEventListener("click", switchWeapon);
    ui.fullscreen?.addEventListener("click", () => {
      if (!document.fullscreenElement) shell.requestFullscreen?.();
      else document.exitFullscreen?.();
    });
    window.addEventListener("keydown", (event) => {
      keys[event.code] = true;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
      if (event.code === "KeyE") useInteraction();
      if (event.code === "KeyQ") switchWeapon();
      if (event.code === "Space") playerAttack();
      if (event.code === "KeyF") ui.fullscreen?.click();
      if (event.code === "Escape" && state.screen === "playing") setPaused(!state.paused);
    });
    window.addEventListener("keyup", (event) => { keys[event.code] = false; });
    window.addEventListener("blur", resetControls);
    window.addEventListener("pagehide", saveProgress);
    document.addEventListener("visibilitychange", () => { if (document.hidden) saveProgress(); });
    window.addEventListener("resize", resize);
    document.addEventListener("fullscreenchange", resize);
    canvas.addEventListener("webglcontextlost", handleWebGLContextLost, false);
    canvas.addEventListener("webglcontextrestored", handleWebGLContextRestored, false);
    bindJoystick();
    bindLook();
  }

  window.render_game_to_text = renderGameToText;
  window.advanceTime = (ms) => {
    manualMode = true;
    const stepMs = 1000 / 60;
    const totalMs = manualRemainderMs + Math.max(0, Number(ms) || 0);
    const steps = Math.floor(totalMs / stepMs + 1e-9);
    manualRemainderMs = totalMs - steps * stepMs;
    for (let i = 0; i < steps; i++) update(FIXED_STEP);
    render();
  };
  window.WarOfKingdoms = {
    state,
    startGame,
    openWorldMap,
    setPhase(phase, elapsed = 0) {
      if (!["day", "night"].includes(phase)) return;
      if (phase === "night") finishEnemyWar(false);
      state.phase = phase;
      state.phaseElapsed = elapsed;
      state.askedNight = phase === "night";
      rebuildWorld();
      updateHud();
    },
    startBattle: (target = 1, counts = { sword: 1, archer: 1, cavalry: 1 }, incoming = false) => startBattle(target, counts, incoming),
    startStealth: (target = 1, counts = { sword: 0, archer: 0, cavalry: 0 }) => startStealth(target, counts),
    startMineRaid: (target = 1, counts = { sword: 0, archer: 0, cavalry: 0 }) => startMineRaid(target, counts),
    startMineDefense: (attacker = 1, counts = { sword: 0, archer: 0, cavalry: 0 }) => startMineDefense(attacker, counts),
    startSeaJourney: (kind = "attack", target = 1, counts = { sword: 0, archer: 0, cavalry: 0 }) => startSeaJourney(kind, target, counts),
    setJourneySwimming,
    startSwimRace,
    completeSeaJourney,
    startAbandonedCastle: (counts = { sword: 0, archer: 0, cavalry: 0 }) => startAbandonedCastle(counts),
    finishAbandonedCastle,
    enterAbandonedUpper,
    leaveAbandonedUpper,
    abandonedStairGuardianDefeated,
    chooseAbandonedReward,
    startEnemyWar,
    startIncomingEnemyJourney,
    finishEnemyWar,
    getAbandonedCastleLayout,
    getAbandonedNavigationTarget: (from, target) => abandonedNavigationTarget(from, target),
    collisionProbe: (x, y, z) => collides(Number(x) || 0, Number(z) || 0, Number(y) || 0),
    setPlayerPosition(x, z, y = 0) {
      Object.assign(state.player, { x: Number(x) || 0, z: Number(z) || 0, y: Number(y) || 0 });
      updateCamera();
    },
    setUnitPosition(id, x, z, y = null) {
      const unit = state.units.find((entry) => entry.id === id);
      if (!unit) return false;
      unit.x = Number(x) || 0;
      unit.z = Number(z) || 0;
      if (Number.isFinite(Number(y))) unit.y = Number(y);
      return true;
    },
    finishMineDefense,
    resolveMineDefense,
    stealFromEnemyMine,
    triggerIncomingMineRaid,
    resolveSleepingMineRaid,
    calculateMineTransfer,
    applyMineTransfer,
    damagePlayer,
    damageUnit,
    isTowerArcher,
    playerAttack,
    unitAttackRange,
    mineIncomeFor,
    buyMiner,
    combatRanges: COMBAT_RANGES,
    useInteraction,
    resetGame,
  };

  loadProgress();
  bindUi();
  resize();
  rebuildWorld();
  updateCamera();
  updateHud();
  render();
  rafId = requestAnimationFrame(frame);
})();
