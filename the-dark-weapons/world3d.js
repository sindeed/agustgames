import * as T from "../the-camp/vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { clone as cloneRig } from "./vendor/SkeletonUtils.js";

const CEILING = 2.85;
const UNIT = new T.BoxGeometry(1, 1, 1);
const AXIS_UP = new T.Vector3(0, 1, 0);

function surface(rgb, tiled = false) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  const pixels = g.createImageData(size, size);
  let seed = 471;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const cloud = Math.cos(x * .148 + Math.sin(y * .096) * 2.3) * Math.sin(y * .15) * 5;
    const stain = Math.sin(x * .023 + y * .034) * 2.5;
    const shade = cloud + stain + (random() - .5) * 13 + (random() < .018 ? -17 : 0);
    const i = (y * size + x) * 4;
    for (let channel = 0; channel < 3; channel++) pixels.data[i + channel] = rgb[channel] + shade;
    pixels.data[i + 3] = 255;
  }
  g.putImageData(pixels, 0, 0);
  if (tiled) {
    g.fillStyle = "#141b2040";
    g.fillRect(0, 0, size, 1);
    g.fillRect(0, 0, 1, size);
    g.fillStyle = "#e3e5e617";
    g.fillRect(0, 1, size, 1);
    g.fillRect(1, 0, 1, size);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function materialAtlas(textures) {
  const atlas = new Image();
  atlas.onload = () => {
    const half = atlas.naturalWidth / 2;
    const halfHeight = atlas.naturalHeight / 2;
    for (const [texture, x, y, seams] of textures) {
      const canvas = texture.image;
      const g = canvas.getContext("2d");
      g.drawImage(atlas, x * half + 2, y * halfHeight + 2, half - 4, halfHeight - 4, 0, 0, canvas.width, canvas.height);
      if (seams) {
        g.fillStyle = "#1f282e38";
        g.fillRect(0, 0, canvas.width, 1);
        g.fillRect(0, 0, 1, canvas.height);
        g.fillStyle = "#f4f3e819";
        g.fillRect(0, 1, canvas.width, 1);
        g.fillRect(1, 0, 1, canvas.height);
      }
      texture.needsUpdate = true;
    }
  };
  atlas.src = new URL("./materials-20261201.jpg", import.meta.url).href;
}

function decalTexture(color) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d");
  const glow = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "#00000000");
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function matte(color, roughness = .87, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}

function flat(parent, material, x, y, z, width, height, depth) {
  const mesh = new T.Mesh(UNIT, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  parent.add(mesh);
  return mesh;
}

function form(parent, geometry, material, x, y, z, width, height, depth) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  parent.add(mesh);
  return mesh;
}

function texturePlane(parent, material, x1, y1, x2, y2, elevation, spacing) {
  const width = x2 - x1;
  const depth = y2 - y1;
  const geometry = new T.PlaneGeometry(width, depth);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * width + x1) / spacing, (uv.getY(i) * depth - y2) / spacing);
  const mesh = new T.Mesh(geometry, material);
  mesh.rotation.x = elevation > 1 ? Math.PI / 2 : -Math.PI / 2;
  mesh.position.set((x1 + x2) / 2, elevation, (y1 + y2) / 2);
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function lightDecal(parent, mat, x, z, width, depth, elevation) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, elevation, z);
  parent.add(mesh);
  return mesh;
}

function buildArchitecture(world, mission, materials) {
  const group = new T.Group();
  world.add(group);
  for (const [x1, y1, x2, y2] of mission.zones) {
    const outside = mission.outside && y1 < mission.outside[3] && y2 > mission.outside[1];
    if (outside) {
      texturePlane(group, materials.floor, x1, y1, x2, mission.outside[1], 0, 2.2);
      texturePlane(group, materials.asphalt, x1, mission.outside[1], x2, y2, 0, 3.6);
      texturePlane(group, materials.ceiling, x1, y1, x2, mission.outside[1], CEILING, 2.6);
    } else {
      texturePlane(group, materials.floor, x1, y1, x2, y2, 0, 2.2);
      texturePlane(group, materials.ceiling, x1, y1, x2, y2, CEILING, 2.6);
    }
  }

  const edges = mission.edges.map(edge => {
    const length = Math.hypot(edge.x2 - edge.x1, edge.y2 - edge.y1);
    const wall = new T.Group();
    wall.position.set((edge.x1 + edge.x2) / 2, 0, (edge.y1 + edge.y2) / 2);
    wall.rotation.y = edge.x1 === edge.x2 ? -Math.PI / 2 : 0;
    group.add(wall);
    const item = { edge, wall };
    if (edge.kind === "wall") {
      const geometry = new T.BoxGeometry(length, CEILING, .13);
      const points = geometry.attributes.position;
      const uv = geometry.attributes.uv;
      const origin = edge.x1 === edge.x2 ? edge.y1 : edge.x1;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (points.getX(i) + length / 2 + origin) / 2.5);
      const slab = new T.Mesh(geometry, materials.concrete);
      slab.position.y = CEILING / 2;
      slab.receiveShadow = slab.castShadow = true;
      wall.add(slab);
      flat(wall, materials.baseboard, 0, .13, 0, length, .22, .155).receiveShadow = true;
      if (length > 2.5) {
        for (const side of [-.085, .085]) {
          flat(wall, materials.conduit, 0, 2.62, side, length - .09, .038, .034);
          const clamps = Math.floor(length / 1.8);
          for (let i = 0; i < clamps; i++) {
            const x = ((i + .5) / clamps - .5) * length;
            flat(wall, materials.handle, x, 2.62, side * 1.20, .04, .064, .034);
          }
        }
      }
    } else if (edge.kind === "glass") {
      const glass = new T.Group();
      wall.add(glass);
      flat(glass, materials.glass, 0, CEILING / 2, 0, length - .1, CEILING - .15, .02);
      flat(glass, materials.frame, 0, .08, 0, length, .16, .15);
      flat(glass, materials.frame, 0, CEILING - .055, 0, length, .11, .13);
      flat(glass, materials.frame, -.5 * length + .04, CEILING / 2, 0, .08, CEILING, .12);
      flat(glass, materials.frame, .5 * length - .04, CEILING / 2, 0, .08, CEILING, .12);
      item.moving = glass;
      item.cracks = [];
      for (const [x, y, turn] of [[-.19 * length, 1.53, -.34], [.16 * length, 1.18, .39]]) {
        const cluster = new T.Group();
        cluster.position.set(x, y, 0);
        cluster.rotation.z = turn;
        glass.add(cluster);
        for (const [dx, dy, angle, reach] of [[.13,.14,-.83,.40], [-.08,.22,.37,.45], [.22,-.13,1.10,.5], [-.17,-.16,-.74,.47], [.23,.21,-.26,.20]]) {
          const line = flat(cluster, materials.crack, dx, dy, 0, .010, reach, .028);
          line.rotation.z = angle;
        }
        cluster.visible = false;
        item.cracks.push(cluster);
      }
    } else {
      const lip = .065;
      flat(wall, materials.frame, -length / 2 + lip / 2, CEILING / 2, 0, lip, CEILING, .14);
      flat(wall, materials.frame, length / 2 - lip / 2, CEILING / 2, 0, lip, CEILING, .14);
      flat(wall, materials.frame, 0, CEILING - .045, 0, length, .09, .16);
      const leaf = new T.Group();
      wall.add(leaf);
      const panel = flat(leaf, materials.door, 0, CEILING / 2, 0, length - 2 * lip, CEILING - .045, .12);
      panel.castShadow = panel.receiveShadow = true;
      if (edge.kind === "gate") {
        for (let y = .23; y < CEILING - .10; y += .22) flat(leaf, materials.baseboard, 0, y, 0, length - .14, .025, .14);
      } else {
        for (const side of [-1, 1]) {
          flat(leaf, materials.frame, 0, 2.37, side * .068, length - .34, .028, .015);
          flat(leaf, materials.handle, length / 2 - .25, 1.06, side * .084, .115, .05, .050);
          if (edge.kind === "exit") flat(leaf, materials.marker, 0, 2.39, side * .081, Math.min(.62, length / 2), .09, .028);
        }
      }
      item.moving = leaf;
    }
    return item;
  });

  let switchMesh;
  if (mission.button) {
    const { x, y } = mission.button;
    flat(group, materials.frame, x, 1.43, y + .02, .25, .31, .12);
    switchMesh = flat(group, materials.handle, x, 1.43, y + .115, .12, .12, .10);
  }

  const corridorLights = mission.button
    ? [[4, 1.8], [11, 1.8], [8, 5.2], [1.5, 10.1], [7, 11.6], [18.5, 7.7], [13.1, 12.4], [18.2, 13.4], [7.6, 18], [4, 20.7], [11, 20.7]]
    : [[4.5, 1.7], [11.4, 1.7], [17.6, 4.2], [6.8, 5.7], [13.2, 6.7], [9.4, 10.6], [7, 14.15], [12.5, 18], [7.5, 21.3], [18.6, -1.1]];
  for (const [x, z] of corridorLights) {
    flat(group, materials.frame, x, 2.76, z, 1.18, .095, .34);
    flat(group, materials.bulb, x, 2.703, z, 1.02, .045, .23);
    lightDecal(group, materials.pool, x, z, 4.6, 3.6, .003);
  }
  return { group, edges, switchMesh, corridorLights, fighters: [], drops: [] };
}

const BALL = new T.SphereGeometry(1, 10, 7);
const CYLINDER = new T.CylinderGeometry(.8, 1, 1, 8);
function makePerson(parent, asset, materials, variation) {
  const root = new T.Group();
  const body = cloneRig(asset.scene);
  body.scale.multiplyScalar(1 + (variation % 3 - 1) * .019);
  parent.add(root);
  root.add(body);
  body.traverse(part => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
  });
  lightDecal(root, materials.shadow, 0, 0, 1.23, .86, .012);

  const mixer = new T.AnimationMixer(body);
  const clip = name => mixer.clipAction(asset.animations.find(animation => animation.name === name));
  const idle = clip("Pistol idle (low ready)");
  const actions = { idle, walk: clip("Pistol walk"), aim: clip("Pistol aim"), crouch: clip("Crouch idle") };
  idle.play();
  idle.time = variation * .13;
  mixer.update(0);
  return { root, body, mixer, actions, active: idle, lastX: null, lastY: null, speed: 0 };
}

function pose(model, person, direction, delta, crouching) {
  model.root.visible = person.hp > 0;
  if (!model.root.visible) return;
  const targetYaw = Math.PI / 2 - direction;
  if (model.lastX === null) model.root.rotation.y = targetYaw;
  if (model.lastX !== null && delta > 0) {
    const speed = Math.hypot(person.x - model.lastX, person.y - model.lastY) / delta;
    const change = Math.atan2(Math.sin(targetYaw - model.root.rotation.y), Math.cos(targetYaw - model.root.rotation.y));
    model.speed += (speed - model.speed) * Math.min(delta * 11, 1);
    model.root.rotation.y += change * Math.min(delta * 13, 1);
  }
  model.lastX = person.x;
  model.lastY = person.y;
  model.root.position.set(person.x, 0, person.y);

  const { idle, walk, aim, crouch } = model.actions;
  const next = crouching ? crouch : model.speed > .20 ? walk : person.alerted || person.task?.type === "guard" ? aim : idle;
  if (next !== model.active) {
    next.reset().play();
    next.crossFadeFrom(model.active, crouching ? .12 : .20, false);
    model.active = next;
  }
  if (next === walk) walk.setEffectiveTimeScale(Math.max(.47, Math.min(1.65, model.speed / 1.4)));
  model.mixer.update(delta);
}

function viewPistol(parent, materials) {
  const rig = new T.Group();
  parent.add(rig);
  rig.scale.setScalar(.77);
  const frame = materials.blackSteel;
  const slide = materials.pistolSlide;
  flat(rig, frame, 0, -.01, -.075, .145, .099, .27);
  flat(rig, slide, 0, .052, -.095, .135, .074, .30);
  flat(rig, frame, 0, .093, .036, .075, .024, .031);
  flat(rig, frame, 0, .093, -.22, .027, .02, .021);
  const grip = flat(rig, frame, 0, -.098, .051, .098, .17, .083);
  grip.rotation.x = -.27;
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const rib = flat(rig, frame, side * .069, .054, .03 - i * .014, .011, .048, .006);
    rib.rotation.x = -.2;
  }
  const glove = matte(0x171b21);
  const palm = form(rig, BALL, glove, .033, -.115, .076, .071, .091, .065);
  palm.rotation.z = -.28;
  form(rig, BALL, glove, -.026, -.088, .008, .064, .052, .08);
  const sleeve = form(rig, CYLINDER, glove, .108, -.204, .169, .083, .23, .078);
  sleeve.quaternion.setFromUnitVectors(AXIS_UP, new T.Vector3(-.5, .76, -.42).normalize());
  const rapid = flat(rig, slide, 0, -.003, -.138, .159, .101, .21);
  const scope = flat(rig, frame, 0, .125, -.092, .093, .069, .15);
  const flash = form(rig, BALL, new T.MeshBasicMaterial({ color: 0xffe6aa, transparent: true, opacity: .8 }), 0, .04, -.27, .083, .071, .16);
  return { rig, rapid, scope, flash };
}

export async function createWorld3D(mainCanvas) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!context) return null;
  const loader = new GLTFLoader();
  const version = new URL(import.meta.url).search;
  const [guard, thief] = await Promise.all(["guard", "thief"].map(name => {
    const file = new URL("./models/" + name + ".glb", import.meta.url);
    file.search = version;
    return loader.loadAsync(file.href);
  }));
  const sharedGeometry = new Set([UNIT, BALL, CYLINDER]);
  for (const asset of [guard, thief]) asset.scene.traverse(part => {
    if (part.geometry) sharedGeometry.add(part.geometry);
  });
  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x637787);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.className = "world-canvas";
  canvas.setAttribute("aria-hidden", "true");
  mainCanvas.before(canvas);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    canvas.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", () => { canvas.hidden = false; });

  const world = new T.Scene();
  world.background = new T.Color(0x657c8c);
  world.fog = new T.Fog(0x63737a, 14, 39);
  const camera = new T.PerspectiveCamera(54, 1, .055, 53);
  world.add(new T.HemisphereLight(0xe6edf2, 0x867c6d, 1.56));
  const wash = new T.DirectionalLight(0xe4dcd1, .77);
  wash.position.set(-7, 9, -4);
  world.add(wash);
  const lamp = new T.SpotLight(0xffddb5, 27, 10.5, Math.PI * .41, .83, 2);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(512, 512);
  lamp.shadow.camera.near = .18;
  lamp.shadow.camera.far = 14;
  lamp.shadow.bias = -.00025;
  lamp.shadow.normalBias = .024;
  lamp.shadow.radius = 3;
  lamp.shadow.intensity = .72;
  const spill = new T.PointLight(0xffe6c9, 6, 8.5, 2);
  world.add(lamp, lamp.target, spill);

  const pool = new T.MeshBasicMaterial({ map: decalTexture("#ffd7a23d"), transparent: true, depthWrite: false, toneMapped: false });
  const shadow = new T.MeshBasicMaterial({ map: decalTexture("#111a246e"), transparent: true, depthWrite: false, toneMapped: false });
  const concreteMap = surface([147, 151, 152], true);
  const floorMap = surface([91, 100, 103], true);
  materialAtlas([[concreteMap, 0, 0, true], [floorMap, 1, 0, true]]);
  const materials = {
    concrete: new T.MeshStandardMaterial({ map: concreteMap, bumpMap: concreteMap, bumpScale: .032, roughness: .94 }),
    floor: new T.MeshStandardMaterial({ map: floorMap, bumpMap: floorMap, bumpScale: .018, roughness: .87 }),
    asphalt: new T.MeshStandardMaterial({ map: surface([78, 89, 84]), roughness: .99 }),
    ceiling: new T.MeshStandardMaterial({ map: surface([91, 98, 102], true), roughness: .90 }),
    baseboard: matte(0x51585a), frame: matte(0x384043), conduit: matte(0x535a5c, .73), door: matte(0x727d80, .62),
    handle: matte(0x95a3a6, .42, .35),
    marker: new T.MeshBasicMaterial({ color: 0xc3ccbb }),
    bulb: new T.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false }),
    glass: new T.MeshBasicMaterial({ color: 0xa2ccde, transparent: true, opacity: .24, depthWrite: false }),
    crack: new T.MeshBasicMaterial({ color: 0xe9f8ff, transparent: true, opacity: .68, depthWrite: false }),
    pistolSlide: matte(0x343e45, .46, .10), blackSteel: matte(0x182028, .67), pool, shadow
  };

  const view = new T.Scene();
  const viewCamera = new T.PerspectiveCamera(53, 1, .04, 6);
  view.add(new T.HemisphereLight(0xe0f3ff, 0x738a90, 2.25));
  const viewLight = new T.DirectionalLight(0xfaf1db, 1.27);
  viewLight.position.set(-1, 3, 1);
  view.add(viewLight);
  const pistol = viewPistol(view, materials);
  const arenas = new Map();
  let selected = null;
  let previousTime = 0;
  let shadowTime = -1;
  let lastLamp = null;

  function switchMission(mission, preview) {
    if (arenas.has(selected)) arenas.get(selected).group.visible = false;
    if (!arenas.has(mission)) {
      // The title preview is reusable. Other arenas are discarded when an attempt restarts.
      for (const [old, arena] of arenas) {
        if (arena.preview) continue;
        world.remove(arena.group);
        const owned = new Set();
        arena.group.traverse(obj => { if (obj.geometry && !sharedGeometry.has(obj.geometry)) owned.add(obj.geometry); });
        for (const geometry of owned) geometry.dispose();
        arenas.delete(old);
      }
      const arena = buildArchitecture(world, mission, materials);
      arena.preview = preview;
      arena.fighters = [
        ...mission.guards.map((person, i) => ({ person, model: makePerson(arena.group, guard, materials, i), guard: true })),
        ...mission.actors.map((person, i) => ({ person, model: makePerson(arena.group, thief, materials, i + 1), guard: false }))
      ];
      arenas.set(mission, arena);
    }
    const arena = arenas.get(mission);
    arena.group.visible = true;
    selected = mission;
    return arena;
  }

  const front = new T.Vector3();
  return {
    draw(mission, actor, time, shooting, width, height, horizontalView) {
      if (canvas.hidden || context.isContextLost()) return false;
      const arena = selected === mission ? arenas.get(mission) : switchMission(mission, !actor.inventory);
      if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
      const aspect = width / height;
      const radians = 2 * Math.atan(Math.tan(horizontalView / 2) / aspect);
      camera.fov = radians * 180 / Math.PI;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      viewCamera.aspect = aspect;
      viewCamera.updateProjectionMatrix();

      const tilt = Math.atan(actor.pitch * 2 * Math.tan(radians / 2));
      front.set(Math.cos(actor.angle) * Math.cos(tilt), Math.sin(tilt), Math.sin(actor.angle) * Math.cos(tilt));
      camera.position.set(actor.x, 1.43, actor.y);
      camera.lookAt(front.add(camera.position));
      const delta = Math.min(.20, Math.max(0, time - previousTime));
      previousTime = time;

      for (const item of arena.edges) {
        if (!item.moving) continue;
        item.moving.visible = !item.edge.open && !item.edge.broken;
        item.cracks?.forEach((crack, i) => { crack.visible = item.edge.hits > i; });
      }
      if (arena.switchMesh) arena.switchMesh.material = mission.buttonUsed ? materials.marker : materials.handle;
      const nearLights = arena.corridorLights
        .map(pos => ({ pos, distance: Math.hypot(actor.x - pos[0], actor.y - pos[1]) }))
        .sort((a, b) => a.distance - b.distance);
      const outside = mission.outside && actor.x > mission.outside[0] && actor.x < mission.outside[2] &&
        actor.y > mission.outside[1] && actor.y < mission.outside[3];
      const focus = outside ? mission.outside : nearLights[0].pos;
      const painted = lastLamp !== focus || time < shadowTime || time - shadowTime > .043;
      lastLamp = focus;
      if (outside) {
        lamp.position.set(6, 9.5, 22.5);
        lamp.target.position.set(11, 0, 27.5);
        lamp.intensity = 69;
        lamp.distance = 27;
        spill.intensity = 0;
      } else {
        lamp.position.set(focus[0], 2.69, focus[1]);
        lamp.target.position.set(focus[0], 0, focus[1]);
        lamp.intensity = 25;
        lamp.distance = 10.5;
        const second = nearLights[1];
        spill.position.set(second.pos[0], 2.58, second.pos[1]);
        spill.intensity = second.distance < 10 ? 7.7 : 0;
      }
      lamp.target.updateMatrixWorld();

      for (const unit of arena.fighters) {
        const { person, model } = unit;
        const cameraDistance = Math.hypot(person.x - actor.x, person.y - actor.y);
        if (person === actor || cameraDistance > 25) model.root.visible = false;
        else pose(model, person, person.angle, delta, unit.guard && time < person.duckUntil);
      }
      while (arena.drops.length < mission.pickups.length) {
        const prop = new T.Group();
        flat(prop, materials.pistolSlide, 0, .036, 0, .29, .064, .12);
        flat(prop, materials.blackSteel, -.073, .034, .09, .092, .058, .15);
        arena.group.add(prop);
        arena.drops.push(prop);
      }
      arena.drops.forEach((prop, i) => {
        const item = mission.pickups[i];
        prop.visible = !!item;
        if (item) prop.position.set(item.x, .024 + .012 * Math.sin(time * 4 + i), item.y);
      });

      if (painted) {
        shadowTime = time;
        renderer.shadowMap.needsUpdate = true;
      }
      renderer.clear();
      renderer.render(world, camera);
      if (actor.inventory) {
        const bob = Math.min(actor.motion, 1);
        pistol.rig.position.set(aspect < 1 ? .105 : .175 + (aspect - 1) * .055 + .013 * Math.sin(time * 9) * bob,
          -.213 + .010 * Math.cos(time * 9) * bob - shooting * .20, -.49 + shooting * .42);
        pistol.rig.rotation.set(.075 + shooting * 1.8, .13, -.09);
        pistol.rapid.visible = actor.equipped !== "sidearm";
        pistol.scope.visible = actor.equipped === "scope";
        pistol.flash.visible = shooting > .041;
        renderer.clearDepth();
        renderer.render(view, viewCamera);
      }
      return true;
    },
    hide() { canvas.hidden = true; }
  };
}
