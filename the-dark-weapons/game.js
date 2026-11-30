"use strict";

const $ = (selector) => document.querySelector(selector);
const STORAGE = "agustgames.dark-weapons.progress.v1";
const COARSE = matchMedia("(any-pointer: coarse)").matches;
const RADIUS = 0.30;
const HERO_LIVES = 6;
const GRID = 0.50;
const overlays = ["menu", "missions", "pause", "result", "commands", "map-panel"];
const keys = new Set();
const axes = { x: 0, y: 0 };
const touch = { move: null, look: null, fire: null };
const number = (value) => Math.round(value * 100) / 100;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

let mode = "menu";
let stage = 0;
let run;
let time = 0;
let unlocked = readProgress();
let heldFire = false;
let noticeUntil = 0;
let hitUntil = 0;
let hurtUntil = 0;
let mapError = null;
let endWon = false;
let pointerExpected = false;
let manualClock = false;
let previousFrame = performance.now();

function readProgress() {
  try {
    return clamp(Number.parseInt(localStorage.getItem(STORAGE), 10) || 0, 0, MISSIONS.length - 1);
  } catch { return 0; }
}
function writeProgress(value) {
  unlocked = value;
  try { localStorage.setItem(STORAGE, String(value)); } catch {}
}

function freshWeapon(id) {
  return { ammo: WEAPONS[id].capacity, reloads: WEAPONS[id].reloads };
}

function newRun(index) {
  const definition = MISSIONS[index];
  return {
    ...definition,
    edges: definition.edges.map(edge => ({ ...edge, hits: 0, broken: false, open: false })),
    guards: definition.guards.map(([x, y], i) => ({
      x, y, angle: Math.PI * (i % 5) / 2.5, homeX: x, homeY: y, hp: i % 3 + 1,
      maxHp: i % 3 + 1, duckUntil: 0, attackAt: 0, weapon: "rapid", alerted: false
    })),
    actors: definition.starts.map((start, id) => ({
      ...start, id, hp: HERO_LIVES, pitch: 0, motion: 0, equipped: "sidearm",
      inventory: { sidearm: freshWeapon("sidearm") }, task: null, shotAt: 0, flashUntil: 0, reloading: 0, hurtAt: 0
    })),
    active: 0,
    buttonUsed: false,
    pickups: [],
    random: 1217 + index * 177
  };
}

function player() { return run.actors[run.active]; }
function ally() { return run.actors[1 - run.active]; }

function stopInputs() {
  keys.clear();
  axes.x = axes.y = 0;
  touch.move = touch.look = touch.fire = null;
  heldFire = false;
  updateKnob();
}

function setMode(next) {
  mode = next;
  for (const id of overlays) $("#" + id).hidden = id !== mode;
  $("#game-ui").hidden = !["playing", "pause", "commands", "map-panel"].includes(mode);
  if (mode !== "playing") {
    stopInputs();
    pointerExpected = false;
    if (document.pointerLockElement === scene) document.exitPointerLock();
  }
}

function lockPointer() {
  if (COARSE || !scene.requestPointerLock || document.pointerLockElement === scene) return;
  try {
    pointerExpected = true;
    const pending = scene.requestPointerLock();
    if (pending?.catch) pending.catch(() => { pointerExpected = false; });
  } catch { pointerExpected = false; }
}

function openMissions() {
  const list = $("#mission-list");
  list.replaceChildren();
  MISSIONS.forEach((info, index) => {
    const button = document.createElement("button");
    button.className = "mission";
    button.disabled = index > unlocked;
    const label = document.createElement("span");
    label.textContent = info.name;
    const status = document.createElement("small");
    status.textContent = index > unlocked ? "Klara uppdrag " + index + " först" : info.label;
    label.append(status);
    const numeral = document.createElement("b");
    numeral.textContent = String(index + 1).padStart(2, "0");
    const arrow = document.createElement("span");
    arrow.textContent = index > unlocked ? "Låst" : "→";
    button.append(numeral, label, arrow);
    button.addEventListener("click", () => startMission(index));
    list.append(button);
  });
  setMode("missions");
}

function startMission(index) {
  if (index > unlocked || !MISSIONS[index]) return;
  stage = index;
  run = newRun(index);
  time = 0;
  noticeUntil = hitUntil = hurtUntil = 0;
  mapError = null;
  $("#notice").textContent = "";
  $("#level-title").textContent = run.label + " · " + run.name;
  $("#objective").textContent = run.objective;
  $("#wheel-touch").hidden = run.actors.length < 2;
  $("#controls-help").textContent = COARSE
    ? "Dra vänster styrspak för att gå. Dra i spelvyn för att titta. Tryck på vapnets namn för att byta vapen."
    : "WASD för att gå · Mus eller pilar för att titta · Klick för att skjuta · E för att använda · R för att ladda · Tab för hjulet.";
  setMode("playing");
  updateHud();
  lockPointer();
}

function finish(won) {
  if (mode !== "playing") return;
  endWon = won;
  if (won) writeProgress(Math.max(unlocked, Math.min(stage + 1, MISSIONS.length - 1)));
  $("#result-title").textContent = won ? "Uppdrag klart!" : "Försök igen";
  $("#result-copy").textContent = won
    ? stage === MISSIONS.length - 1 ? "Du har klarat båda uppdragen." : "Uppdrag två är upplåst."
    : "Tjuvens liv tog slut.";
  $("#result-action").textContent = won
    ? stage < MISSIONS.length - 1 ? "Nästa uppdrag" : "Till Missions" : "Försök igen";
  $("#result-retry").hidden = !won;
  setMode("result");
}

function notifyGame(message, duration = 1.65) {
  $("#notice").textContent = message;
  noticeUntil = time + duration;
}

function insideZone(x, y, zone) {
  return x >= zone[0] - 0.00001 && y >= zone[1] - 0.00001 && x <= zone[2] + 0.00001 && y <= zone[3] + 0.00001;
}
function inLevel(x, y) { return run.zones.some(zone => insideZone(x, y, zone)); }

function distanceToEdge(x, y, edge) {
  return Math.hypot(x - clamp(x, edge.x1, edge.x2), y - clamp(y, edge.y1, edge.y2));
}

function canStand(x, y, autoDoors = false, radius = RADIUS) {
  if (!inLevel(x, y)) return false;
  return !run.edges.some(edge => blocks(edge) && !(autoDoors && edge.kind === "door") && distanceToEdge(x, y, edge) < radius);
}

function mover(actor, dx, dy, autoDoors = false) {
  if (autoDoors) {
    for (const edge of run.edges) {
      if (edge.kind === "door" && !edge.open && distanceToEdge(actor.x + dx, actor.y + dy, edge) < RADIUS + .28) edge.open = true;
    }
  }
  const oldX = actor.x;
  const oldY = actor.y;
  if (canStand(actor.x + dx, actor.y)) actor.x += dx;
  if (canStand(actor.x, actor.y + dy)) actor.y += dy;
  actor.motion = Math.min(1, Math.hypot(actor.x - oldX, actor.y - oldY) * 32);
}

function nearExit(actor) {
  const exit = run.edges.find(edge => edge.kind === "exit");
  return exit.open && distanceToEdge(actor.x, actor.y, exit) < .24;
}

function sight(x, y, target, clearGlass = false) {
  const dx = target.x - x;
  const dy = target.y - y;
  const distance = Math.hypot(dx, dy);
  if (distance < .001) return true;
  return !run.edges.some(edge => {
    if (!blocks(edge) || (!clearGlass && edge.kind === "glass")) return false;
    return edgeDistance(x, y, dx / distance, dy / distance, edge) < distance - .005;
  });
}

function approachPath(actor, target) {
  if (!canStand(target.x, target.y, true)) return null;
  const start = [Math.round(actor.x / GRID), Math.round(actor.y / GRID)];
  const end = [Math.round(target.x / GRID), Math.round(target.y / GRID)];
  const keyOf = (x, y) => x + "," + y;
  const startNode = { x: start[0], y: start[1], cost: 0, parent: null };
  const reached = new Map([[keyOf(...start), startNode]]);
  const frontier = [startNode];
  const estimate = (x, y) => Math.hypot(x - end[0], y - end[1]);
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function canLink(x1, y1, x2, y2) {
    // Check between cell centers as well, so a thin wall cannot be skipped.
    for (const part of [.25, .5, .75, 1]) {
      if (!canStand(x1 + (x2 - x1) * part, y1 + (y2 - y1) * part, true)) return false;
    }
    return true;
  }
  while (frontier.length) {
    let best = 0;
    for (let i = 1; i < frontier.length; i++) {
      if (frontier[i].cost + estimate(frontier[i].x, frontier[i].y) < frontier[best].cost + estimate(frontier[best].x, frontier[best].y)) best = i;
    }
    const current = frontier.splice(best, 1)[0];
    if (reached.get(keyOf(current.x, current.y)) !== current) continue;
    const here = current.parent ? { x: current.x * GRID, y: current.y * GRID } : actor;
    if (Math.hypot(here.x - target.x, here.y - target.y) < GRID * 1.4 && canLink(here.x, here.y, target.x, target.y)) {
      const path = [target];
      let node = current;
      while (node.parent) {
        path.unshift({ x: node.x * GRID, y: node.y * GRID });
        node = node.parent;
      }
      return path;
    }
    for (const [dx, dy] of directions) {
      const x = current.x + dx;
      const y = current.y + dy;
      const id = keyOf(x, y);
      const cost = current.cost + Math.hypot(dx, dy);
      if (reached.has(id) && reached.get(id).cost <= cost) continue;
      if (!canLink(here.x, here.y, x * GRID, y * GRID)) continue;
      const node = { x, y, cost, parent: current };
      reached.set(id, node);
      frontier.push(node);
    }
  }
  return null;
}

function usePoint(actor) {
  if (run.button && !run.buttonUsed) {
    const button = run.button;
    if (Math.hypot(actor.x - button.x, actor.y - button.y) < 1.55 && sight(actor.x, actor.y, button, true)) {
      return { tip: "Tryck på knappen", action() {
        run.buttonUsed = true;
        run.edges.find(edge => edge.name === button.opens).open = true;
        notifyGame("Porten öppnades");
      } };
    }
  }
  let best = null;
  let min = Infinity;
  for (const edge of run.edges) {
    if (edge.kind !== "door" && edge.kind !== "exit") continue;
    if (edge.open) continue;
    const distance = distanceToEdge(actor.x, actor.y, edge);
    if (distance >= min || distance > 1.30) continue;
    const target = { x: clamp(actor.x, edge.x1, edge.x2), y: clamp(actor.y, edge.y1, edge.y2) };
    const forward = Math.cos(actor.angle) * (target.x - actor.x) + Math.sin(actor.angle) * (target.y - actor.y);
    if (forward < -.06 || !sight(actor.x, actor.y, target, true)) continue;
    min = distance;
    best = { tip: edge.kind === "exit" ? "Öppna utgången" : "Öppna dörren", action() { edge.open = true; } };
  }
  if (best) return best;
  const pickup = nearestPickup(actor);
  if (pickup) {
    return { tip: "Plocka upp " + WEAPONS[pickup.weapon].name.toLowerCase(), action() { collect(actor, pickup); } };
  }
  const gate = run.edges.find(edge => edge.kind === "gate" && !edge.open && distanceToEdge(actor.x, actor.y, edge) < 1.45);
  return gate ? { tip: "Porten styrs av en knapp", action() { notifyGame("Leta efter knappen"); } } : null;
}

function nearestPickup(actor) {
  return run.pickups.find(item => Math.hypot(actor.x - item.x, actor.y - item.y) < 1.12 && sight(actor.x, actor.y, item, true));
}

function collect(actor, pickup) {
  if (!run.pickups.includes(pickup)) return;
  run.pickups.splice(run.pickups.indexOf(pickup), 1);
  const id = pickup.weapon;
  if (actor.inventory[id]) {
    actor.inventory[id].reloads += WEAPONS[id].reloads;
    notifyGame("+" + WEAPONS[id].reloads + " omladdningar");
  } else {
    actor.inventory[id] = freshWeapon(id);
    equip(actor, id);
    notifyGame(WEAPONS[id].name);
  }
  updateHud();
}

function equip(actor, id) {
  actor.reloading = 0;
  actor.equipped = id;
}
function swapWeapon() {
  if (mode !== "playing") return;
  const actor = player();
  const owned = Object.keys(actor.inventory);
  if (owned.length < 2) return;
  equip(actor, owned[(owned.indexOf(actor.equipped) + 1) % owned.length]);
  updateHud();
}

function reload(actor) {
  const current = actor.inventory[actor.equipped];
  const info = WEAPONS[actor.equipped];
  if (actor.reloading || current.ammo >= info.capacity || current.reloads <= 0) return false;
  actor.reloading = time + .65;
  return true;
}

function random() {
  run.random = (Math.imul(run.random, 1664525) + 1013904223) >>> 0;
  return run.random / 4294967296;
}

function fire(actor, aim = null) {
  if (actor.reloading || time < actor.shotAt) return;
  const id = actor.equipped;
  const config = WEAPONS[id];
  const current = actor.inventory[id];
  if (!current.ammo) {
    if (aim) reload(actor);
    else if (current.reloads) notifyGame(COARSE ? "Tryck Ladda" : "Tryck R för att ladda");
    else notifyGame("Slut på skott");
    actor.shotAt = time + .22;
    return;
  }

  current.ammo--;
  actor.shotAt = time + config.delay;
  actor.flashUntil = time + .082;
  const angle = (aim ?? actor.angle) + (random() - .5) * 2 * config.spread;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const ray = cast(run, actor.x, actor.y, dx, dy);
  const maxRange = Math.min(config.range, ray.distance);
  const focal = scene.width / (2 * Math.tan(VIEW / 2));
  const vertical = aim === null ? actor.pitch * scene.height / focal : 0;
  let hit = null;
  let nearest = maxRange;
  for (const guard of run.guards) {
    if (guard.hp <= 0) continue;
    const x = guard.x - actor.x;
    const y = guard.y - actor.y;
    const forward = x * dx + y * dy;
    const across = Math.abs(x * dy - y * dx);
    const height = EYE_HEIGHT + vertical * forward;
    const maxHeight = aim === null && time < guard.duckUntil ? 1.21 : 1.84;
    if (forward > .06 && forward < nearest && across < (aim === null ? .36 : .42) && height > .07 && height < maxHeight) {
      nearest = forward;
      hit = guard;
    }
  }
  if (ray.glass && ray.glassDistance < nearest) {
    ray.glass.hits++;
    if (ray.glass.hits >= 3) {
      ray.glass.broken = true;
      if (actor === player()) notifyGame("Glaset gick sönder");
    }
  }
  if (hit) {
    hit.hp--;
    hit.alerted = true;
    if (hit.hp > 0) hit.duckUntil = time + 1;
    else run.pickups.push({ x: hit.x, y: hit.y, weapon: hit.weapon });
    if (actor === player()) hitUntil = time + .13;
  }
}

function updateGuard(guard, dt) {
  if (guard.hp <= 0 || time < guard.duckUntil) return;
  const targets = run.actors.map(actor => ({ actor, d: Math.hypot(guard.x - actor.x, guard.y - actor.y) }))
    .sort((a, b) => a.d - b.d);
  const visible = targets.find(({ actor, d }) => {
    if (d > (guard.alerted ? 9.5 : 6.8) || !sight(guard.x, guard.y, actor, true)) return false;
    const direction = Math.atan2(actor.y - guard.y, actor.x - guard.x);
    return guard.alerted || d < 2.6 || Math.cos(direction - guard.angle) > .27;
  });
  if (!visible) {
    guard.angle += dt * .34;
    guard.attackAt = 0;
    return;
  }
  const { actor, d } = visible;
  guard.alerted = true;
  guard.angle = Math.atan2(actor.y - guard.y, actor.x - guard.x);
  if (d > 3.65 && Math.hypot(guard.x - guard.homeX, guard.y - guard.homeY) < 1.4) {
    mover(guard, Math.cos(guard.angle) * dt * .55, Math.sin(guard.angle) * dt * .55);
  }
  if (!guard.attackAt) guard.attackAt = time + 1.15 + random() * .85;
  if (time < guard.attackAt) return;
  guard.attackAt = time + 1.65 + random() * 1.25;
  if (time < actor.hurtAt || random() > .58 - d * .03) return;
  actor.hp--;
  actor.hurtAt = time + .95;
  if (actor === player()) hurtUntil = time + .25;
  else if (actor.hp) notifyGame("Den andra tjuven blev träffad");
  if (actor.hp <= 0) finish(false);
}

function updatePartner(actor, dt) {
  const task = actor.task;
  actor.motion = 0;
  if (!task) return;
  if (task.type === "guard") {
    const enemy = run.guards.filter(guard => guard.hp > 0)
      .map(guard => ({ guard, distance: Math.hypot(guard.x - actor.x, guard.y - actor.y) }))
      .filter(({ guard, distance }) => distance < 12 && sight(actor.x, actor.y, guard, false))
      .sort((a, b) => a.distance - b.distance)[0]?.guard;
    if (enemy) {
      actor.angle = Math.atan2(enemy.y - actor.y, enemy.x - actor.x);
      fire(actor, actor.angle);
    }
    return;
  }

  const next = task.path[0];
  if (!next) { actor.task = null; return; }
  const dx = next.x - actor.x;
  const dy = next.y - actor.y;
  const distance = Math.hypot(dx, dy);
  const stride = dt * 2.75;
  if (distance <= stride + .015) {
    mover(actor, dx, dy, true);
    task.path.shift();
  } else {
    actor.angle = Math.atan2(dy, dx);
    mover(actor, dx / distance * stride, dy / distance * stride, true);
  }
}

function update(dt) {
  if (mode !== "playing") return;
  time += dt;
  const actor = player();
  const spin = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
  actor.angle += spin * dt * 1.95;
  const forward = Number(keys.has("KeyW") || keys.has("ArrowUp")) - Number(keys.has("KeyS") || keys.has("ArrowDown")) - axes.y;
  const side = Number(keys.has("KeyD")) - Number(keys.has("KeyA")) + axes.x;
  const scale = 3.1 * dt / Math.max(1, Math.hypot(forward, side));
  mover(actor, (Math.cos(actor.angle) * forward - Math.sin(actor.angle) * side) * scale,
    (Math.sin(actor.angle) * forward + Math.cos(actor.angle) * side) * scale);
  for (const member of run.actors) {
    if (member.reloading && time >= member.reloading) {
      const weapon = member.inventory[member.equipped];
      weapon.ammo = WEAPONS[member.equipped].capacity;
      weapon.reloads--;
      member.reloading = 0;
    }
  }
  if (heldFire || keys.has("Space")) fire(actor);
  if (ally()) updatePartner(ally(), dt);
  for (const guard of run.guards) {
    updateGuard(guard, dt);
    if (mode !== "playing") return;
  }
  if (nearExit(actor)) finish(true);
}

function updateHud() {
  if (!run) return;
  const actor = player();
  const weapon = actor.inventory[actor.equipped];
  const point = usePoint(actor);
  $("#hearts").textContent = actor.hp + " / " + HERO_LIVES;
  $("#character").textContent = run.actors.length === 2 ? "Tjuv " + (actor.id + 1) : "Tjuven";
  $("#weapon-name").textContent = WEAPONS[actor.equipped].name;
  $("#ammo").textContent = actor.reloading ? "Laddar..." : weapon.ammo + " / " + WEAPONS[actor.equipped].capacity;
  $("#reserve").textContent = weapon.reloads + " omladdningar";
  $("#interaction").hidden = !point || mode !== "playing";
  if (point) $("#interaction").textContent = (COARSE ? "" : "E · ") + point.tip;
  $("#notice").hidden = time > noticeUntil || mode !== "playing";
  $("#crosshair").classList.toggle("hit", time < hitUntil);
}

function openWheel() {
  if (mode !== "playing" || !ally()) return;
  setMode("commands");
}
function resume() {
  setMode("playing");
  lockPointer();
}

function blinkCommand(id) {
  const button = $(id);
  button.classList.remove("error");
  void button.offsetWidth;
  button.classList.add("error");
  setTimeout(() => button.classList.remove("error"), 700);
}

function goTo(target) {
  const other = ally();
  const path = approachPath(other, target);
  if (!path) {
    other.task = null;
    return false;
  }
  other.task = { type: "move", path };
  return true;
}

function chooseTarget(event) {
  const rect = atlas.getBoundingClientRect();
  const { scale, ox, oy } = mapTransform;
  const x = (event.clientX - rect.left - ox) / scale;
  const y = (event.clientY - rect.top - oy) / scale;
  if (goTo({ x, y })) {
    mapError = null;
    $("#map-status").textContent = "";
    resume();
  } else {
    const error = { x, y, expires: performance.now() + 720 };
    mapError = error;
    $("#map-status").textContent = "Det går inte att komma dit";
    setTimeout(() => {
      if (mapError !== error) return;
      mapError = null;
      $("#map-status").textContent = "";
    }, 750);
  }
}

function updateKnob() {
  $("#move-knob").style.transform = `translate(${axes.x * 91}%, ${axes.y * 91}%)`;
}

function dragPad(event) {
  const rect = $("#move-pad").getBoundingClientRect();
  const x = (event.clientX - rect.left - rect.width / 2) / (rect.width * .35);
  const y = (event.clientY - rect.top - rect.height / 2) / (rect.height * .35);
  const clampFactor = Math.max(1, Math.hypot(x, y));
  axes.x = x / clampFactor;
  axes.y = y / clampFactor;
  updateKnob();
}
function look(dx, dy, factor) {
  const actor = player();
  actor.angle += dx * factor;
  actor.pitch = clamp(actor.pitch - dy * factor * .67, -.32, .32);
}

function pause() {
  if (mode === "playing") setMode("pause");
}

$("#start-btn").onclick = openMissions;
$("#to-menu").onclick = () => setMode("menu");
$("#reset-btn").onclick = () => {
  if (unlocked === 0 || confirm("Börja om från uppdrag ett och lås upp banorna på nytt?")) {
    writeProgress(0);
    openMissions();
  }
};
$("#pause-btn").onclick = pause;
$("#resume-btn").onclick = resume;
$("#retry-btn").onclick = () => startMission(stage);
$("#leave-btn").onclick = openMissions;
$("#result-retry").onclick = () => startMission(stage);
$("#result-action").onclick = () => {
  if (!endWon) startMission(stage);
  else if (stage < MISSIONS.length - 1) startMission(stage + 1);
  else openMissions();
};
$("#weapon").onclick = swapWeapon;
$("#wheel-touch").onclick = openWheel;
$("#use-touch").onclick = () => { if (mode === "playing") usePoint(player())?.action(); };
$("#reload-touch").onclick = () => { if (mode === "playing") reload(player()); };
$("#close-wheel").onclick = resume;
$("#close-map").onclick = () => setMode("commands");
$("#go-cmd").onclick = () => {
  mapError = null;
  $("#map-status").textContent = "";
  setMode("map-panel");
  renderMap(run, player());
};
$("#guard-cmd").onclick = () => { ally().task = { type: "guard" }; resume(); };
$("#switch-cmd").onclick = () => {
  run.active = 1 - run.active;
  player().task = null;
  hurtUntil = 0;
  resume();
  updateHud();
};
$("#come-cmd").onclick = () => {
  const actor = player();
  const other = ally();
  const angle = Math.atan2(other.y - actor.y, other.x - actor.x);
  let arrived = false;
  if (Math.hypot(other.x - actor.x, other.y - actor.y) <= .63 && sight(actor.x, actor.y, other, true)) {
    other.task = null;
    arrived = true;
  }
  for (const offset of [0, .8, -.8, Math.PI]) {
    if (arrived) break;
    arrived = goTo({ x: actor.x + Math.cos(angle + offset) * .68, y: actor.y + Math.sin(angle + offset) * .68 });
  }
  if (arrived) resume();
  else blinkCommand("#come-cmd");
};
atlas.addEventListener("pointerup", chooseTarget);

const movePad = $("#move-pad");
movePad.addEventListener("pointerdown", (event) => {
  touch.move = event.pointerId;
  movePad.setPointerCapture(event.pointerId);
  dragPad(event);
});
movePad.addEventListener("pointermove", (event) => {
  if (event.pointerId === touch.move) dragPad(event);
});
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
  movePad.addEventListener(name, (event) => {
    if (event.pointerId !== touch.move) return;
    touch.move = null;
    axes.x = axes.y = 0;
    updateKnob();
  });
}

const fireTouch = $("#fire-touch");
fireTouch.addEventListener("pointerdown", (event) => {
  if (mode !== "playing") return;
  touch.fire = event.pointerId;
  fireTouch.setPointerCapture(event.pointerId);
  heldFire = true;
  fire(player());
});
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
  fireTouch.addEventListener(name, (event) => {
    if (event.pointerId !== touch.fire) return;
    heldFire = false;
    touch.fire = null;
  });
}
scene.addEventListener("pointerdown", (event) => {
  if (mode !== "playing") return;
  if (event.pointerType === "touch" || event.pointerType === "pen" || event.button === 2) {
    touch.look = { id: event.pointerId, x: event.clientX, y: event.clientY };
    scene.setPointerCapture(event.pointerId);
  } else if (event.button === 0) {
    heldFire = true;
    fire(player());
    lockPointer();
  }
});
scene.addEventListener("pointermove", (event) => {
  if (mode !== "playing" || touch.look?.id !== event.pointerId) return;
  look(event.clientX - touch.look.x, event.clientY - touch.look.y, .0083);
  touch.look.x = event.clientX;
  touch.look.y = event.clientY;
});
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
  scene.addEventListener(name, (event) => {
    if (event.pointerId === touch.look?.id) touch.look = null;
  });
}
window.addEventListener("mouseup", (event) => { if (event.button === 0 && touch.fire === null) heldFire = false; });
scene.addEventListener("contextmenu", (event) => event.preventDefault());
document.addEventListener("mousemove", (event) => {
  if (mode === "playing" && document.pointerLockElement === scene) look(event.movementX, event.movementY, .0028);
});
document.addEventListener("pointerlockchange", () => {
  if (pointerExpected && mode === "playing" && !document.pointerLockElement) pause();
});
window.addEventListener("blur", stopInputs);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

window.addEventListener("keydown", (event) => {
  const { code } = event;
  if (mode === "playing" && ["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) event.preventDefault();
  if (mode === "playing") keys.add(code);
  if (event.repeat) return;
  if (code === "Escape") {
    if (mode === "playing") pause();
    else if (mode === "pause" || mode === "commands") resume();
    else if (mode === "map-panel") setMode("commands");
    return;
  }
  if (mode !== "playing") return;
  if (code === "Tab" || code === "KeyQ") openWheel();
  if (code === "KeyE") usePoint(player())?.action();
  if (code === "KeyR") reload(player());
  if (code === "KeyF") {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
  if (code === "Digit1" && player().inventory.sidearm) equip(player(), "sidearm");
  if (code === "Digit2" && player().inventory.rapid) equip(player(), "rapid");
  if (code === "Digit3" && player().inventory.scope) equip(player(), "scope");
});
window.addEventListener("keyup", ({ code }) => keys.delete(code));

const backdrop = newRun(0);
const titleView = { x: 13.45, y: 26.4, angle: Math.PI * .83, pitch: -.045 };
function draw() {
  if (mode === "menu" || mode === "missions" || !run) {
    renderWorld(backdrop, titleView, 0);
    return;
  }
  const actor = player();
  renderWorld(run, actor, time, Math.max(0, actor.flashUntil - time), Math.max(0, hurtUntil - time));
  if (mode === "playing") updateHud();
  if (mode === "map-panel") {
    const show = mapError && performance.now() < mapError.expires && Math.floor((mapError.expires - performance.now()) / 125) % 2;
    renderMap(run, actor, show ? mapError : null);
  }
}

function animate(timestamp) {
  if (!manualClock) update(clamp((timestamp - previousFrame) / 1000, 0, .04));
  previousFrame = timestamp;
  draw();
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

window.advanceTime = (ms) => {
  manualClock = true;
  const steps = Math.max(1, Math.round(ms / (1000 / 60)));
  for (let i = 0; i < steps; i++) update(1 / 60);
  draw();
};

window.render_game_to_text = () => JSON.stringify({
  mode, unlocked: unlocked + 1, mission: run ? stage + 1 : null, time: number(time),
  coordinateSystem: "Kartans övre vänstra hörn är 0,0. x ökar åt höger och y nedåt.",
  active: run?.active,
  actors: run?.actors.map(actor => ({
    x: number(actor.x), y: number(actor.y), angle: number(actor.angle), pitch: number(actor.pitch),
    hp: actor.hp, weapon: actor.equipped, inventory: actor.inventory,
    order: actor.task?.type ?? null, remainingSteps: actor.task?.path?.length
  })),
  guards: run?.guards.map(guard => ({ x: number(guard.x), y: number(guard.y), hp: guard.hp, ducking: time < guard.duckUntil })),
  pickups: run?.pickups,
  doors: run?.edges.filter(edge => edge.kind !== "wall").map(edge => ({
    type: edge.kind, from: [edge.x1, edge.y1], to: [edge.x2, edge.y2], open: edge.open,
    hits: edge.kind === "glass" ? edge.hits : undefined, broken: edge.kind === "glass" ? edge.broken : undefined
  })),
  buttonUsed: run?.buttonUsed, mapError: !!mapError
});
