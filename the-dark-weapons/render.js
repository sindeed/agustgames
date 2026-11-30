"use strict";

const scene = document.querySelector("#scene");
const ctx = scene.getContext("2d", { alpha: false });
const atlas = document.querySelector("#map");
const mapCtx = atlas.getContext("2d");
const VIEW = Math.PI / 2.85;
const EYE_HEIGHT = 1.43;
const WALL_HEIGHT = 2.85;

function fitScene() {
  const scale = Math.min(1, 960 / innerWidth, 700 / innerHeight);
  const width = Math.max(1, Math.round(innerWidth * scale));
  const height = Math.max(1, Math.round(innerHeight * scale));
  if (scene.width !== width || scene.height !== height) {
    scene.width = width;
    scene.height = height;
  }
}

function edgeDistance(x, y, dx, dy, edge) {
  let distance;
  if (edge.x1 === edge.x2) {
    if (Math.abs(dx) < 0.000001) return Infinity;
    distance = (edge.x1 - x) / dx;
    const hit = y + dy * distance;
    if (hit < edge.y1 - 0.000001 || hit > edge.y2 + 0.000001) return Infinity;
  } else {
    if (Math.abs(dy) < 0.000001) return Infinity;
    distance = (edge.y1 - y) / dy;
    const hit = x + dx * distance;
    if (hit < edge.x1 - 0.000001 || hit > edge.x2 + 0.000001) return Infinity;
  }
  return distance > 0.00001 ? distance : Infinity;
}

function blocks(edge) {
  return edge.kind === "wall" || (!edge.open && !edge.broken);
}

function cast(mission, x, y, dx, dy) {
  let wall = null;
  let glass = null;
  let distance = 55;
  let glassDistance = 55;
  for (const edge of mission.edges) {
    if (!blocks(edge)) continue;
    const hit = edgeDistance(x, y, dx, dy, edge);
    if (edge.kind === "glass") {
      if (hit < glassDistance) { glass = edge; glassDistance = hit; }
    } else if (hit < distance) {
      wall = edge;
      distance = hit;
    }
  }
  return { wall, distance, glass: glassDistance < distance ? glass : null, glassDistance };
}

function spriteSheet(kind, crouched) {
  const canvas = document.createElement("canvas");
  canvas.width = 52;
  canvas.height = crouched ? 58 : 78;
  const g = canvas.getContext("2d");
  const guard = kind === "guard";
  if (kind === "pickup") {
    g.fillStyle = "#819248";
    g.beginPath();
    g.ellipse(26, 62, 24, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#efffb0";
    g.fillRect(6, 48, 41, 5);
    g.fillRect(10, 54, 28, 5);
    g.fillRect(12, 57, 8, 10);
    return canvas;
  }

  const offset = crouched ? -13 : 0;
  g.fillStyle = "#17201b";
  g.beginPath(); g.ellipse(26, canvas.height - 4, 24, 4, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = guard ? "#303a23" : "#101113";
  g.fillRect(13, 47 + offset, 11, crouched ? 19 : 26);
  g.fillRect(28, 47 + offset, 11, crouched ? 19 : 26);
  g.fillStyle = "#111516";
  g.fillRect(11, canvas.height - 10, 15, 7);
  g.fillRect(27, canvas.height - 10, 15, 7);

  g.fillStyle = guard ? "#56623a" : "#141719";
  g.fillRect(11, 20 + offset, 30, 30);
  g.fillRect(6, 24 + offset, 10, 24);
  g.fillRect(36, 24 + offset, 11, 23);
  g.fillStyle = guard ? "#76864e" : "#292d30";
  g.fillRect(12, 23 + offset, 8, 18);
  g.fillRect(32, 23 + offset, 8, 18);
  g.fillStyle = guard ? "#293220" : "#08090b";
  g.fillRect(13, 42 + offset, 26, 6);
  g.fillRect(22, 23 + offset, 8, 16);

  const head = crouched ? 2 : 5;
  g.fillStyle = guard ? "#b48767" : "#0d0f11";
  g.fillRect(18, head + 6, 17, 15);
  g.fillStyle = guard ? "#3d492d" : "#1c2023";
  g.fillRect(16, head + 1, 21, 10);
  g.fillRect(13, head + 8, 27, 4);
  g.fillStyle = guard ? "#22291e" : "#a48873";
  g.fillRect(21, head + 13, 11, 3);

  g.fillStyle = "#202626";
  g.fillRect(29, 34 + offset, 20, 7);
  g.fillStyle = "#394546";
  g.fillRect(30, 34 + offset, 19, 3);
  return canvas;
}

const sprites = {
  guard: spriteSheet("guard", false),
  crouch: spriteSheet("guard", true),
  thief: spriteSheet("thief", false),
  pickup: spriteSheet("pickup", false)
};

function renderWorld(mission, actor, time, shooting = 0, hurt = 0) {
  if (!mission || !actor) return;
  fitScene();
  const { width, height } = scene;
  const focal = width / (2 * Math.tan(VIEW / 2));
  const horizon = height * (0.5 + actor.pitch);
  const outdoor = mission.outside && insideZone(actor.x, actor.y, mission.outside);
  const upper = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 1));
  upper.addColorStop(0, outdoor ? "#213e50" : "#222827");
  upper.addColorStop(1, outdoor ? "#749ba3" : "#646966");
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, width, Math.max(0, horizon));
  const lower = ctx.createLinearGradient(0, Math.max(0, horizon), 0, height);
  lower.addColorStop(0, outdoor ? "#5d6958" : "#555b58");
  lower.addColorStop(1, outdoor ? "#263229" : "#252a29");
  ctx.fillStyle = lower;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.strokeStyle = outdoor ? "#a3ad9c18" : "#c0cec316";
  for (let distance = 2; distance < 30; distance += 2) {
    const row = Math.round(horizon + EYE_HEIGHT * focal / distance);
    if (row >= height) continue;
    ctx.beginPath(); ctx.moveTo(0, row); ctx.lineTo(width, row); ctx.stroke();
  }

  const step = width > 650 ? 3 : 2;
  const rayCount = Math.ceil(width / step);
  const walls = new Float32Array(rayCount);
  const foreground = new Float32Array(rayCount);
  const glass = [];
  const c = Math.cos(actor.angle);
  const s = Math.sin(actor.angle);

  for (let i = 0; i < rayCount; i++) {
    const x = i * step;
    const plane = (x + step / 2 - width / 2) / focal;
    const dx = c - plane * s;
    const dy = s + plane * c;
    const hit = cast(mission, actor.x, actor.y, dx, dy);
    walls[i] = Math.max(hit.distance, 0.10);
    foreground[i] = walls[i];
    if (hit.glass) glass.push({ x, distance: hit.glassDistance, hits: hit.glass.hits });
    if (!hit.wall) continue;

    const edge = hit.wall;
    const distance = walls[i];
    const top = horizon - (WALL_HEIGHT - EYE_HEIGHT) * focal / distance;
    const bottom = horizon + EYE_HEIGHT * focal / distance;
    const span = bottom - top;
    const u = edge.x1 === edge.x2 ? actor.y + dy * distance : actor.x + dx * distance;
    const seam = Math.abs(u % 1.75) < 0.026;
    const base = edge.kind === "door" || edge.kind === "exit" ? 129 : edge.kind === "gate" ? 112 : 154;
    const light = (edge.x1 === edge.x2 ? 0.77 : 1) * Math.max(0.39, 1 - distance * 0.030);
    const shade = Math.round((base - (seam ? 26 : 0)) * light);
    ctx.fillStyle = `rgb(${shade - 2},${shade + 1},${shade})`;
    ctx.fillRect(x, top, step, span + 1);
    ctx.fillStyle = "#1017193a";
    ctx.fillRect(x, bottom - span * 0.09, step, span * 0.09 + 1);
    ctx.fillStyle = "#d5ded118";
    ctx.fillRect(x, top + span * 0.08, step, Math.max(1, span * 0.012));
    if (edge.kind === "door" || edge.kind === "exit") {
      const along = u - (edge.x1 === edge.x2 ? edge.y1 : edge.x1);
      const length = Math.hypot(edge.x2 - edge.x1, edge.y2 - edge.y1);
      ctx.fillStyle = "#26303069";
      if (along < .06 || along > length - .06) ctx.fillRect(x, top, step, span);
      ctx.fillRect(x, top + span * .092, step, Math.max(1, span * .018));
      ctx.fillStyle = "#d1d6d3";
      if (along > length - .39 && along < length - .19) {
        ctx.fillRect(x, top + span * .60, step, Math.max(2, span * .018));
      }
      if (edge.kind === "exit") ctx.fillRect(x, top + span * .15, step, Math.max(2, span * .024));
    }
    if (edge.kind === "gate") {
      const rail = Math.abs(u % 0.45) < 0.065;
      if (rail) {
        ctx.fillStyle = "#26303096";
        ctx.fillRect(x, top, step, span);
      }
    }
  }

  const visible = [];
  for (const guard of mission.guards) if (guard.hp > 0) {
    visible.push({ ...guard, type: guard.duckUntil > time ? "crouch" : "guard", tall: guard.duckUntil > time ? 1.14 : 1.8 });
  }
  for (const thief of mission.actors) if (thief !== actor && thief.hp > 0) {
    visible.push({ ...thief, type: "thief", tall: 1.8 });
  }
  for (const pickup of mission.pickups) visible.push({ ...pickup, type: "pickup", tall: 0.6 });
  if (mission.button) visible.push({ ...mission.button, type: "button", tall: 1.55, lit: mission.buttonUsed });
  for (const object of visible) {
    const dx = object.x - actor.x;
    const dy = object.y - actor.y;
    object.z = dx * c + dy * s;
    object.screen = width / 2 + (-dx * s + dy * c) * focal / object.z;
  }
  visible.sort((a, b) => b.z - a.z);

  for (const object of visible) {
    if (object.z < 0.22 || object.z > 36) continue;
    const foot = horizon + EYE_HEIGHT * focal / object.z;
    if (object.type === "button") {
      const buttonWidth = Math.max(4, 0.24 * focal / object.z);
      const column = Math.max(0, Math.min(rayCount - 1, Math.floor(object.screen / step)));
      if (object.z > walls[column] || object.screen < -buttonWidth || object.screen > width + buttonWidth) continue;
      const buttonY = foot - object.tall * focal / object.z;
      ctx.fillStyle = "#263030";
      ctx.fillRect(object.screen - buttonWidth * .72, buttonY - buttonWidth * .72, buttonWidth * 1.44, buttonWidth * 1.44);
      ctx.fillStyle = object.lit ? "#f5f8ee" : "#a6afae";
      ctx.fillRect(object.screen - buttonWidth * .5, buttonY - buttonWidth * .5, buttonWidth, buttonWidth);
      continue;
    }

    const img = sprites[object.type];
    const spriteHeight = object.tall * focal / object.z;
    const spriteWidth = spriteHeight * img.width / img.height;
    const start = object.screen - spriteWidth / 2;
    const end = start + spriteWidth;
    const spriteStep = Math.max(step, Math.ceil(spriteWidth / img.width));
    ctx.globalAlpha = Math.max(0.56, 1 - object.z * 0.014);
    for (let x = Math.max(0, Math.floor(start)); x < Math.min(width, end); x += spriteStep) {
      const column = Math.floor(x / step);
      if (object.z > walls[column]) continue;
      foreground[column] = Math.min(foreground[column], object.z);
      const offset = Math.max(0, Math.min(img.width - 1, Math.floor((x - start) / spriteWidth * img.width)));
      ctx.drawImage(img, offset, 0, 1, img.height, x, foot - spriteHeight, spriteStep + 0.3, spriteHeight);
    }
    ctx.globalAlpha = 1;
  }

  for (const pane of glass) {
    if (pane.distance > foreground[Math.floor(pane.x / step)]) continue;
    const z = Math.max(pane.distance, 0.1);
    const top = horizon - (WALL_HEIGHT - EYE_HEIGHT) * focal / z;
    const bottom = horizon + EYE_HEIGHT * focal / z;
    ctx.fillStyle = pane.hits ? "#b4d8de49" : "#98c4cd2f";
    ctx.fillRect(pane.x, top, step, bottom - top);
    ctx.fillStyle = "#c8ebed80";
    ctx.fillRect(pane.x, top + 0.12 * (bottom - top), step, 2);
    ctx.fillRect(pane.x, bottom - 0.14 * (bottom - top), step, 2);
  }

  if (actor.inventory) drawHeldWeapon(width, height, actor, time, shooting);
  if (hurt > 0) {
    ctx.fillStyle = `rgba(182,55,47,${Math.min(0.24, hurt)})`;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawHeldWeapon(width, height, actor, time, shooting) {
  const size = Math.min(width, height) * 0.32;
  const x = width * .59 + Math.sin(time * 10) * Math.min(6, actor.motion * 6);
  const y = height - Math.abs(Math.cos(time * 10)) * Math.min(5, actor.motion * 5) + shooting * 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 130, size / 130);
  ctx.fillStyle = "#0e1114";
  ctx.beginPath(); ctx.moveTo(-44, 2); ctx.lineTo(-8, -39); ctx.lineTo(13, -46); ctx.lineTo(40, 4); ctx.fill();
  ctx.fillStyle = "#1e2528";
  ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(-25, -51); ctx.lineTo(-18, -85); ctx.lineTo(15, -85); ctx.lineTo(26, -55); ctx.lineTo(24, -10); ctx.fill();
  ctx.fillStyle = "#414c4e";
  ctx.fillRect(-18, -82, 33, 11);
  ctx.fillStyle = "#0b1114";
  ctx.fillRect(-2, -88, 7, 7);
  if (actor.equipped !== "sidearm") {
    ctx.fillStyle = "#334043";
    ctx.fillRect(-19, -67, 41, 18);
    ctx.fillStyle = "#101719";
    ctx.fillRect(-15, -65, 34, 3);
  }
  if (shooting > 0.02) {
    ctx.fillStyle = "#ffe4a0";
    ctx.beginPath(); ctx.moveTo(1, -130); ctx.lineTo(12, -103); ctx.lineTo(28, -109);
    ctx.lineTo(11, -90); ctx.lineTo(-11, -90); ctx.lineTo(-23, -108); ctx.lineTo(-7, -106); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fffbde";
    ctx.fillRect(-4, -112, 9, 18);
  }
  ctx.restore();
}

let mapTransform;
function renderMap(mission, active, failedTarget) {
  const rect = atlas.getBoundingClientRect();
  const width = Math.max(100, Math.round(rect.width));
  const height = Math.max(100, Math.round(rect.height));
  if (atlas.width !== width || atlas.height !== height) { atlas.width = width; atlas.height = height; }
  const gutter = 16;
  const minX = Math.min(...mission.zones.map(z => z[0]));
  const minY = Math.min(...mission.zones.map(z => z[1]));
  const maxX = Math.max(...mission.zones.map(z => z[2]));
  const maxY = Math.max(...mission.zones.map(z => z[3]));
  const scale = Math.min((width - 2 * gutter) / (maxX - minX), (height - 2 * gutter) / (maxY - minY));
  const ox = (width - (maxX - minX) * scale) / 2 - minX * scale;
  const oy = (height - (maxY - minY) * scale) / 2 - minY * scale;
  mapTransform = { scale, ox, oy };

  const g = mapCtx;
  g.fillStyle = "#111c1f"; g.fillRect(0, 0, width, height);
  g.save();
  g.translate(ox, oy); g.scale(scale, scale);
  for (const [x1, y1, x2, y2] of mission.zones) {
    g.fillStyle = "#273536"; g.fillRect(x1, y1, x2 - x1, y2 - y1);
  }
  if (mission.outside) {
    const [x1, y1, x2, y2] = mission.outside;
    g.fillStyle = "#304039"; g.fillRect(x1, y1, x2 - x1, y2 - y1);
  }
  g.lineWidth = 2.4 / scale;
  for (const edge of mission.edges) {
    if (edge.broken || (edge.open && edge.kind !== "exit")) continue;
    g.strokeStyle = { wall: "#9daaab", door: "#91b78c", exit: "#ddf18b", glass: "#84bcca", gate: "#e5aa66" }[edge.kind];
    g.beginPath(); g.moveTo(edge.x1, edge.y1); g.lineTo(edge.x2, edge.y2); g.stroke();
  }
  function dot(x, y, radius, color) {
    g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.fillStyle = color; g.fill();
  }
  if (mission.button) dot(mission.button.x, mission.button.y, 0.23, "#e5aa66");
  for (const person of mission.actors) {
    if (person.hp <= 0) continue;
    dot(person.x, person.y, person === active ? 0.30 : 0.23, person.id ? "#95d4e5" : "#fc9284");
    if (person === active) {
      g.lineWidth = 1.5 / scale;
      g.strokeStyle = "#f4f0e2";
      g.beginPath(); g.moveTo(person.x, person.y);
      g.lineTo(person.x + Math.cos(person.angle) * .63, person.y + Math.sin(person.angle) * .63); g.stroke();
    }
  }
  if (failedTarget) {
    g.lineWidth = 2.4 / scale;
    g.strokeStyle = "#ff6d68";
    g.strokeRect(failedTarget.x - .42, failedTarget.y - .42, .84, .84);
  }
  g.restore();
}
