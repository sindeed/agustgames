"use strict";

const scene = document.querySelector("#scene");
const ctx = scene.getContext("2d");
const atlas = document.querySelector("#map");
const mapCtx = atlas.getContext("2d");
const VIEW = Math.PI / 2.85;
const EYE_HEIGHT = 1.43;
const WALL_HEIGHT = 2.85;

let world3D = null;
if (location.protocol !== "file:") {
  import("./world3d.js?v=6").then(async ({ createWorld3D }) => {
    world3D = await createWorld3D(scene);
  }).catch(() => {});
}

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

function polygon(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fill();
}

function gradient(g, from, to, start, end) {
  const fill = g.createLinearGradient(...from, ...to);
  fill.addColorStop(0, start);
  fill.addColorStop(1, end);
  return fill;
}

function spriteSheet(kind, crouched = false, back = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 120;
  canvas.height = crouched ? 135 : 178;
  const g = canvas.getContext("2d");
  g.scale(2, 2);
  const height = canvas.height / 2;

  const shadow = g.createRadialGradient(30, 0, 1, 30, 0, 29);
  shadow.addColorStop(0, "#091015bf");
  shadow.addColorStop(1, "#09101500");
  g.save();
  g.translate(0, height - 5);
  g.scale(1, .23);
  g.fillStyle = shadow;
  g.fillRect(0, -30, 60, 60);
  g.restore();

  if (kind === "pickup") {
    const metal = gradient(g, [30, 44], [30, 72], "#dbe4c4", "#596663");
    polygon(g, "#121c1d", [[6, 51], [47, 42], [56, 49], [55, 59], [34, 64], [34, 74], [24, 77], [19, 66], [9, 67]]);
    polygon(g, metal, [[7, 51], [47, 43], [54, 49], [52, 55], [31, 59], [32, 71], [25, 73], [20, 61], [10, 63]]);
    return canvas;
  }

  const guard = kind === "guard";
  const cloth = guard ? ["#879269", "#4b5a38", "#2d382e"] : ["#4c5156", "#24292e", "#10161b"];
  const boot = gradient(g, [13, 61], [43, 82], "#3b4747", "#10181d");
  const jacket = gradient(g, [14, 28], [47, height - 17], cloth[0], cloth[2]);
  const pants = gradient(g, [13, height - 38], [49, height - 6], cloth[1], "#192529");
  const shoulder = crouched ? 22 : 24;
  const belt = crouched ? 43 : 54;

  polygon(g, "#111a1d", [[15, belt - 3], [45, belt - 3], [48, height - 13], [50, height - 4], [34, height - 3],
    [31, height - 10], [28, belt + 10], [25, height - 8], [26, height - 3], [9, height - 3], [12, height - 11]]);
  polygon(g, pants, [[17, belt - 2], [43, belt - 2], [46, height - 11], [33, height - 10],
    [29, belt + 10], [24, height - 11], [13, height - 11]]);
  polygon(g, boot, [[13, height - 13], [24, height - 13], [25, height - 6], [9, height - 5], [10, height - 9]]);
  polygon(g, boot, [[34, height - 14], [46, height - 14], [50, height - 8], [47, height - 5], [33, height - 5]]);
  polygon(g, "#10171b", [[13, shoulder], [24, shoulder - 4], [38, shoulder - 3], [49, shoulder + 1], [55, shoulder + 15],
    [48, shoulder + 25], [42, belt + 5], [17, belt + 4], [11, shoulder + 25], [5, shoulder + 16]]);
  polygon(g, jacket, [[14, shoulder + 1], [24, shoulder - 3], [38, shoulder - 2], [48, shoulder + 2], [52, shoulder + 14],
    [45, shoulder + 23], [42, belt + 2], [17, belt + 3], [14, shoulder + 23], [7, shoulder + 15]]);
  polygon(g, cloth[1], [[21, shoulder + 3], [40, shoulder + 3], [45, shoulder + 20], [40, belt + 1], [20, belt + 1], [17, shoulder + 20]]);
  polygon(g, cloth[2], [[20, shoulder + 10], [40, shoulder + 10], [42, belt - 2], [18, belt - 2]]);
  polygon(g, cloth[0], [[10, shoulder + 5], [18, shoulder + 2], [16, shoulder + 9], [9, shoulder + 11]]);
  polygon(g, cloth[1], [[42, shoulder + 1], [49, shoulder + 5], [51, shoulder + 11], [44, shoulder + 8]]);
  g.fillStyle = "#1a2225";
  g.fillRect(17, belt - 2, 26, 4);
  g.fillStyle = "#6b7774";
  g.fillRect(28, belt - 2, 4, 3);

  if (back) {
    polygon(g, jacket, [[20, shoulder + 2], [40, shoulder + 2], [44, belt - 3], [16, belt - 3]]);
    g.fillStyle = cloth[2];
    g.fillRect(20, shoulder + 7, 3, 17);
    g.fillRect(37, shoulder + 7, 3, 17);
  } else {
    for (const x of [19, 27, 35]) {
      g.fillStyle = cloth[1];
      g.fillRect(x, shoulder + 15, 5, 6);
      g.fillStyle = "#ffffff22";
      g.fillRect(x, shoulder + 15, 5, 1);
    }
    const steel = gradient(g, [34, shoulder + 11], [34, shoulder + 21], "#5c6565", "#172125");
    polygon(g, "#141b1e", [[25, shoulder + 13], [50, shoulder + 11], [56, shoulder + 13], [56, shoulder + 18],
      [39, shoulder + 21], [35, shoulder + 27], [28, shoulder + 26]]);
    polygon(g, steel, [[28, shoulder + 13], [51, shoulder + 12], [55, shoulder + 14], [54, shoulder + 17], [29, shoulder + 19]]);
    g.fillStyle = guard ? "#637752" : "#1d2428";
    g.fillRect(16, shoulder + 21, 14, 5);
  }

  const headY = crouched ? 2 : 3;
  const skin = gradient(g, [22, headY + 9], [44, headY + 18], "#c79c84", "#715548");
  const hood = gradient(g, [23, headY], [41, headY + 19], cloth[0], "#172026");
  polygon(g, "#11191c", [[18, headY + 10], [21, headY + 4], [27, headY], [37, headY + 1],
    [43, headY + 6], [45, headY + 15], [40, headY + 15], [37, shoulder + 1], [25, shoulder + 1], [21, headY + 15]]);
  polygon(g, back || !guard ? hood : skin, [[21, headY + 8], [27, headY + 2], [37, headY + 2],
    [41, headY + 8], [40, headY + 15], [36, shoulder], [26, shoulder], [23, headY + 16]]);
  polygon(g, hood, [[19, headY + 12], [21, headY + 6], [27, headY + 1], [36, headY + 1],
    [40, headY + 4], [43, headY + 10], [44, headY + 13], [31, headY + 12]]);
  if (!back) {
    g.fillStyle = guard ? "#2a302b" : "#a78976";
    g.fillRect(25, headY + 14, 12, 2);
    g.fillStyle = "#161d20";
    g.fillRect(28, headY + 14, 2, 2);
    g.fillRect(34, headY + 14, 2, 2);
  }
  return canvas;
}

const sprites = {
  guard: spriteSheet("guard"),
  "guard-back": spriteSheet("guard", false, true),
  crouch: spriteSheet("guard", true),
  "crouch-back": spriteSheet("guard", true, true),
  thief: spriteSheet("thief"),
  "thief-back": spriteSheet("thief", false, true),
  pickup: spriteSheet("pickup")
};

function wallSurface(kind) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 120;
  const g = canvas.getContext("2d");
  const concrete = kind === "wall";
  const top = concrete ? "#aeb5b4" : "#829091";
  const bottom = concrete ? "#656e70" : "#3e5054";
  g.fillStyle = gradient(g, [0, 0], [32, 120], top, bottom);
  g.fillRect(0, 0, 120, 120);

  let seed = 43;
  function grain() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let dot = 0; dot < 310; dot++) {
    g.fillStyle = dot % 3 ? "#253f4414" : "#e4eceb1e";
    g.fillRect(grain() * 120, grain() * 120, 1 + grain() * 4, 1);
  }
  if (concrete) {
    g.fillStyle = "#25343b42";
    g.fillRect(0, 0, 2, 120);
    g.fillRect(0, 92, 120, 1);
    g.fillStyle = "#dbe6e22b";
    g.fillRect(2, 0, 1, 120);
    g.fillRect(0, 22, 120, 2);
    g.fillStyle = "#28383b43";
    g.fillRect(0, 111, 120, 9);
    for (const x of [8, 111]) for (const y of [10, 104]) {
      g.fillStyle = "#202d3366";
      g.fillRect(x, y, 2, 2);
    }
  } else {
    g.fillStyle = "#19252b82";
    g.fillRect(0, 0, 5, 120);
    g.fillRect(115, 0, 5, 120);
    g.fillRect(0, 1, 120, 6);
    g.strokeStyle = "#bfcacb70";
    g.strokeRect(12, 14, 96, 95);
    g.strokeStyle = "#25383d72";
    g.strokeRect(14, 16, 92, 91);
    if (kind === "gate") {
      g.fillStyle = "#25363b72";
      for (let y = 16; y < 111; y += 12) g.fillRect(0, y, 120, 3);
    }
  }
  return canvas;
}

const surfaces = {
  wall: wallSurface("wall"), door: wallSurface("door"), gate: wallSurface("gate")
};

function projectLine(actor, a, b, height, horizon, focal, c, s) {
  const view = ([x, y]) => {
    const dx = x - actor.x, dy = y - actor.y;
    return { z: dx * c + dy * s, side: dy * c - dx * s };
  };
  const start = view(a);
  const end = view(b);
  const near = .25;
  if (start.z < near && end.z < near) return;
  if (start.z < near || end.z < near) {
    const behind = start.z < near ? start : end;
    const ahead = behind === start ? end : start;
    behind.side += (ahead.side - behind.side) * (near - behind.z) / (ahead.z - behind.z);
    behind.z = near;
  }
  ctx.moveTo(scene.width / 2 + start.side * focal / start.z, horizon + height * focal / start.z);
  ctx.lineTo(scene.width / 2 + end.side * focal / end.z, horizon + height * focal / end.z);
}

function drawPlane(actor, focal, horizon, c, s, outdoor) {
  const radius = 16;
  const spacing = outdoor ? 3.2 : 2;
  const bx = Math.floor(actor.x / spacing) * spacing;
  const by = Math.floor(actor.y / spacing) * spacing;
  ctx.lineWidth = 1;
  for (const elevation of outdoor ? [EYE_HEIGHT] : [EYE_HEIGHT, EYE_HEIGHT - WALL_HEIGHT]) {
    ctx.strokeStyle = elevation > 0 ? "#0e20253e" : "#111b1f37";
    ctx.beginPath();
    for (let offset = -radius; offset <= radius; offset += spacing) {
      projectLine(actor, [bx + offset, by - radius], [bx + offset, by + radius], elevation, horizon, focal, c, s);
      projectLine(actor, [bx - radius, by + offset], [bx + radius, by + offset], elevation, horizon, focal, c, s);
    }
    ctx.stroke();
  }
}

function renderWorld(mission, actor, time, shooting = 0, hurt = 0) {
  if (!mission || !actor) return;
  fitScene();
  const { width, height } = scene;
  if (world3D) {
    try {
      if (world3D.draw(mission, actor, time, shooting, width, height, VIEW)) {
        ctx.clearRect(0, 0, width, height);
        if (hurt > 0) {
          ctx.fillStyle = `rgba(182,55,47,${Math.min(0.24, hurt)})`;
          ctx.fillRect(0, 0, width, height);
        }
        return;
      }
    } catch {
      world3D.hide();
      world3D = null;
    }
  }
  const focal = width / (2 * Math.tan(VIEW / 2));
  const horizon = height * (0.5 + actor.pitch);
  const outdoor = mission.outside && insideZone(actor.x, actor.y, mission.outside);
  const c = Math.cos(actor.angle);
  const s = Math.sin(actor.angle);
  const upper = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 1));
  upper.addColorStop(0, outdoor ? "#274560" : "#273134");
  upper.addColorStop(.68, outdoor ? "#547486" : "#3c4849");
  upper.addColorStop(1, outdoor ? "#a8b7b2" : "#545f61");
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, width, Math.max(0, horizon));
  const lower = ctx.createLinearGradient(0, Math.max(0, horizon), 0, height);
  lower.addColorStop(0, outdoor ? "#646f65" : "#727979");
  lower.addColorStop(.68, outdoor ? "#394846" : "#3d494d");
  lower.addColorStop(1, outdoor ? "#303e3e" : "#28363c");
  ctx.fillStyle = lower;
  ctx.fillRect(0, horizon, width, height - horizon);
  drawPlane(actor, focal, horizon, c, s, outdoor);

  const step = width > 650 ? 3 : 2;
  const rayCount = Math.ceil(width / step);
  const walls = new Float32Array(rayCount);
  const foreground = new Float32Array(rayCount);
  const glass = [];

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
    const verticalWall = edge.x1 === edge.x2;
    const u = verticalWall ? actor.y + dy * distance : actor.x + dx * distance;
    const kind = edge.kind === "exit" ? "door" : edge.kind;
    const material = surfaces[kind];
    const along = u - (verticalWall ? edge.y1 : edge.x1);
    const length = Math.hypot(edge.x2 - edge.x1, edge.y2 - edge.y1);
    const repeat = u / 2.65;
    const ratio = kind === "wall" ? repeat - Math.floor(repeat) : along / length;
    const column = Math.max(0, Math.min(material.width - 1, Math.floor(ratio * material.width)));
    ctx.drawImage(material, column, 0, 1, material.height, x, top, step, span + 1);

    const shadow = Math.min(.60, (verticalWall ? .18 : .065) + distance * .019);
    ctx.fillStyle = `rgba(18,30,39,${shadow})`;
    ctx.fillRect(x, top, step, span + 1);
    if (kind === "door") {
      ctx.fillStyle = "#bccbce";
      if (along > length - .41 && along < length - .18) {
        ctx.fillRect(x, top + span * .60, step, Math.max(2, span * .018));
      }
      if (edge.kind === "exit" && along > length * .35 && along < length * .65) {
        ctx.fillStyle = "#edf2e8";
        ctx.fillRect(x, top + span * .14, step, Math.max(2, span * .030));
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

    const back = object.type !== "pickup" &&
      (actor.x - object.x) * Math.cos(object.angle) + (actor.y - object.y) * Math.sin(object.angle) < 0;
    const img = sprites[object.type + (back ? "-back" : "")];
    const spriteHeight = object.tall * focal / object.z;
    const spriteWidth = spriteHeight * img.width / img.height;
    const start = object.screen - spriteWidth / 2;
    const end = start + spriteWidth;
    const spriteStep = step;
    ctx.globalAlpha = Math.max(0.59, 1 - object.z * 0.013);
    for (let x = Math.max(0, Math.floor(start)); x < Math.min(width, end); x += spriteStep) {
      const column = Math.floor(x / step);
      if (object.z > walls[column]) continue;
      foreground[column] = Math.min(foreground[column], object.z);
      const offset = Math.max(0, Math.min(img.width - 1, Math.floor((x - start) / spriteWidth * img.width)));
      const sourceWidth = Math.max(1, Math.min(img.width - offset, Math.ceil(spriteStep / spriteWidth * img.width)));
      ctx.drawImage(img, offset, 0, sourceWidth, img.height, x, foot - spriteHeight, spriteStep + .2, spriteHeight);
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
    for (let crack = 0; crack < pane.hits; crack++) {
      const sway = Math.sin(pane.x * .015 + crack * 2.4) * .06;
      const zigzag = Math.abs((pane.x % 100) - 50) * .0012;
      ctx.fillStyle = "#dceef0b4";
      ctx.fillRect(pane.x, top + (bottom - top) * (.44 + sway + zigzag + crack * .12), step, 1);
    }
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
  ctx.fillStyle = gradient(ctx, [-26, -48], [37, 10], "#353e45", "#0b1118");
  ctx.beginPath(); ctx.moveTo(-44, 2); ctx.lineTo(-8, -39); ctx.lineTo(13, -46); ctx.lineTo(40, 4); ctx.fill();
  ctx.fillStyle = gradient(ctx, [-26, -59], [29, -34], "#3d4d55", "#111c24");
  ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(-25, -51); ctx.lineTo(-18, -85); ctx.lineTo(15, -85); ctx.lineTo(26, -55); ctx.lineTo(24, -10); ctx.fill();
  ctx.fillStyle = "#414c4e";
  ctx.fillRect(-18, -82, 33, 11);
  polygon(ctx, "#84979b8a", [[-18, -82], [-23, -53], [-20, -40], [-17, -72], [14, -72], [16, -80]]);
  polygon(ctx, "#0b161b99", [[19, -64], [26, -53], [24, -10], [18, -19]]);
  ctx.fillStyle = "#8b9b9f4f";
  for (let mark = 0; mark < 5; mark++) ctx.fillRect(-17 + mark * 3.6, -55, 1.3, 12);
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
