import * as T from "../the-camp/vendor/three.module.js";

const CEILING = 2.85;
const UNIT = new T.BoxGeometry(1, 1, 1);
const AXIS_UP = new T.Vector3(0, 1, 0);
const SKIN = 0xb38b72;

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
// Each row gives the height, width, depth, and optional forward shift of an oval slice.
function shaped(rings, sides = 14) {
  const vertices = [], uvs = [], indices = [];
  const [minY] = rings[0];
  const [maxY] = rings[rings.length - 1];
  rings.forEach(([height, width, depth, zOffset = 0], row) => {
    for (let side = 0; side <= sides; side++) {
      const t = side / sides;
      const angle = t * Math.PI * 2;
      vertices.push(Math.cos(angle) * width, height, Math.sin(angle) * depth + zOffset);
      uvs.push(t, (height - minY) / (maxY - minY));
      if (row === 0 || side === sides) continue;
      const bottom = (row - 1) * (sides + 1) + side;
      const top = bottom + sides + 1;
      indices.push(bottom, top, bottom + 1, bottom + 1, top, top + 1);
    }
  });
  const result = new T.BufferGeometry();
  result.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  result.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  result.setIndex(indices);
  result.computeVertexNormals();
  // UVs wrap at the back seam. Average the duplicate normals so it is only a seam in the texture.
  const normals = result.getAttribute("normal");
  const joined = new T.Vector3(), other = new T.Vector3();
  rings.forEach((_, row) => {
    const first = row * (sides + 1);
    const last = first + sides;
    joined.fromBufferAttribute(normals, first).add(other.fromBufferAttribute(normals, last)).normalize();
    normals.setXYZ(first, joined.x, joined.y, joined.z);
    normals.setXYZ(last, joined.x, joined.y, joined.z);
  });
  return result;
}

const JACKET = shaped([
  [.82,.025,.025], [.87,.218,.14], [.98,.202,.143], [1.11,.211,.152],
  [1.23,.235,.154], [1.35,.248,.142], [1.41,.209,.118], [1.45,.128,.09], [1.47,.061,.060]
]);
const CARRIER = shaped([
  [1.01,.188,.151], [1.02,.216,.164], [1.11,.226,.173], [1.23,.228,.176],
  [1.34,.213,.161], [1.375,.192,.139], [1.38,.12,.105]
]);
const HELMET_DOME = shaped([
  [.063,.127,.121,-.011], [.073,.133,.125,-.010], [.109,.128,.118,-.012],
  [.152,.103,.096,-.017], [.179,.060,.062,-.017], [.19,.001,.001,-.017]
], 20);
const HEAD = shaped([
  [-.094,.019,.042,.026], [-.088,.044,.063,.021], [-.063,.065,.080,.015], [-.024,.083,.086,.011],
  [.015,.099,.098,.004], [.054,.097,.097,-.002], [.096,.085,.089,-.007], [.142,.066,.070,-.010],
  [.160,.004,.004,-.010]
], 20);
const BICEP = shaped([
  [-.32,.058,.056,.010], [-.27,.065,.061,.002], [-.19,.079,.075,0], [-.08,.087,.079,-.002],
  [.01,.092,.074,0], [.045,.066,.056,-.004], [.059,.001,.001,-.005]
]);
const FOREARM = shaped([
  [-.234,.043,.039,.004], [-.20,.046,.039,.004], [-.15,.053,.051], [-.087,.064,.061,-.003],
  [-.024,.069,.061], [.021,.064,.054], [.038,.034,.032]
]);
const THIGH = shaped([
  [-.448,.065,.070,.003], [-.401,.078,.073,.012], [-.345,.086,.082,.006], [-.266,.091,.092,-.002],
  [-.18,.103,.098,-.007], [-.09,.111,.105,-.006], [.014,.111,.103,-.002], [.044,.070,.062,-.001]
]);
const CALF = shaped([
  [-.373,.057,.062,.007], [-.319,.061,.065,.003], [-.233,.069,.079,-.006],
  [-.146,.083,.090,-.013], [-.068,.081,.086,-.007], [.018,.072,.076,.008], [.039,.059,.059,.005]
]);
const SOLE = shaped([
  [-.055,.061,.14,.044], [-.052,.084,.144,.045], [-.024,.088,.145,.045],
  [.023,.080,.130,.036], [.054,.072,.105,.015], [.075,.070,.075,.002], [.083,.063,.065]
]);
const PERSON_GEOMETRIES = new Set([UNIT, BALL, CYLINDER, JACKET, CARRIER, HELMET_DOME, HEAD, BICEP, FOREARM, THIGH, CALF, SOLE]);

function mount(parent, geometry, material, x = 0, y = 0, z = 0) {
  return form(parent, geometry, material, x, y, z, 1, 1, 1);
}

function makePerson(parent, palette, materials, variation) {
  const root = new T.Group();
  const body = new T.Group();
  const height = 1 + (variation % 3 - 1) * .019;
  body.scale.set(1 + (variation % 4 - 1.5) * .021, height, .99);
  parent.add(root);
  root.add(body);
  mount(body, JACKET, palette.shirt);
  mount(body, CARRIER, palette.vest);
  for (const x of [-.114, 0, .114]) {
    const pocket = form(body, BALL, palette.fabric, x, 1.117, .164, .053, .067, .039);
    pocket.scale.z *= 1 + .16 * (variation % 2);
    flat(body, palette.vest, x, 1.145, .198, .076, .023, .009);
  }
  for (const x of [-.139, .139]) {
    const strap = flat(body, palette.fabric, x, 1.377, .123, .049, .139, .050);
    strap.rotation.x = -.35;
  }
  form(body, BALL, palette.fabric, 0, .924, 0, .220, .039, .155);
  flat(body, materials.buckle, .016, .931, .151, .058, .040, .022);
  const pouch = form(body, BALL, palette.vest, -.183, .987, -.066, .074, .108, .073);
  pouch.rotation.z = .13;

  const neck = form(body, CYLINDER, palette.skin || palette.fabric, 0, 1.473, -.010, .064, .14, .061);
  neck.rotation.x = .13;
  const head = new T.Group();
  head.position.y = 1.582;
  body.add(head);
  const detail = new T.Group();
  head.add(detail);
  const eyes = new T.Group();
  detail.add(eyes);
  const face = palette.skin || palette.fabric;
  mount(head, HEAD, face);
  if (palette.skin) {
    mount(head, HELMET_DOME, palette.helmet);
    form(head, BALL, palette.helmet, 0, .075, .085, .107, .019, .064);
    for (const side of [-1, 1]) {
      const x = side * .037;
      const ear = form(detail, BALL, face, side * .094, -.011, -.013, .020, .033, .027);
      ear.rotation.z = side * -.13;
      form(eyes, BALL, materials.eyeWhite, x, .024, .100, .014, .006, .007);
      form(eyes, BALL, materials.eyeDark, x, .024, .105, .0045, .0042, .003);
      const brow = form(detail, BALL, materials.brow, x, .035, .098, .017, .004, .006);
      brow.rotation.z = side * .09;
    }
    const nose = form(detail, BALL, face, 0, .003, .099, .017, .024, .027);
    nose.rotation.x = .35;
    form(detail, BALL, materials.lip, 0, -.048, .096, .022, .0035, .003);
    for (const side of [-1, 1]) {
      const strap = flat(detail, palette.fabric, side * .091, -.015, .034, .014, .109, .022);
      strap.rotation.z = side * -.18;
    }
  } else {
    form(eyes, BALL, materials.eye, 0, .026, .089, .067, .026, .023);
    for (const x of [-.027, .027]) form(eyes, BALL, materials.eyeDark, x, .026, .112, .009, .004, .003);
  }

  const arms = [-1, 1].map(side => {
    const joint = new T.Group();
    joint.position.set(side * .224, 1.374, -.002);
    body.add(joint);
    mount(joint, BICEP, palette.shirt);
    const elbow = new T.Group();
    elbow.position.set(0, -.289, .005);
    joint.add(elbow);
    mount(elbow, FOREARM, palette.shirt);
    form(elbow, BALL, palette.glove, 0, -.247, .009, .042, .061, .041);
    return { joint, elbow };
  });
  const held = new T.Group();
  held.position.set(0, -.236, .036);
  held.rotation.set(1.13, -.09, -.12);
  arms[1].elbow.add(held);
  flat(held, materials.blackSteel, 0, .026, .050, .057, .065, .182);
  flat(held, materials.pistolSlide, 0, .061, .047, .057, .033, .197);
  flat(held, materials.blackSteel, 0, -.027, .019, .050, .088, .059);

  const legs = [-1, 1].map(side => {
    const hip = new T.Group();
    hip.position.set(side * .108, .858, .004);
    body.add(hip);
    mount(hip, THIGH, palette.pants);
    const knee = new T.Group();
    knee.position.set(0, -.410, .007);
    hip.add(knee);
    mount(knee, CALF, palette.pants);
    const boot = mount(knee, SOLE, palette.glove, 0, -.376, -.002);
    boot.rotation.y = side * .11;
    form(knee, BALL, palette.vest, 0, -.007, .057, .061, .083, .032);
    return { hip, knee };
  });

  body.traverse(part => {
    if (!part.isMesh || part.parent === detail || part.parent === eyes) return;
    part.castShadow = true;
    part.receiveShadow = part.geometry === CARRIER;
  });
  lightDecal(root, materials.shadow, 0, 0, 1.26, .86, .012);
  return { root, body, head, eyes, arms, legs, detail, variation, lastX: null, lastY: null, walking: 0, duck: 0 };
}

function pose(model, person, direction, time, delta, crouching) {
  model.root.visible = person.hp > 0;
  if (!model.root.visible) return;
  const targetYaw = Math.PI / 2 - direction;
  if (model.lastX === null) model.body.rotation.y = targetYaw;
  if (model.lastX !== null && delta > 0) {
    const speed = Math.hypot(person.x - model.lastX, person.y - model.lastY) / delta;
    model.walking += (Math.min(speed / 2, 1) - model.walking) * Math.min(delta * 11, 1);
    const turn = targetYaw - model.body.rotation.y;
    model.body.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(delta * 13, 1);
  }
  model.lastX = person.x;
  model.lastY = person.y;
  model.root.position.set(person.x, 0, person.y);
  const stride = Math.sin(time * 10 + model.variation * .72) * .58 * model.walking;
  const breathe = Math.sin(time * 2.45 + model.variation * .9);
  model.duck += (Number(crouching) - model.duck) * Math.min(delta * 16, 1);
  const crouch = model.duck;
  model.body.position.y = Math.abs(stride) * .023 - crouch * .181 + breathe * .004;
  model.body.rotation.x = crouch * .085;
  model.head.rotation.set(-.04 * breathe + crouch * .07, stride * -.14, stride * .09);
  model.eyes.rotation.x = (time + model.variation * .43) % 4.1 < .10 ? -.22 : 0;
  model.arms[0].joint.rotation.set(-.06 - stride * .72, 0, -.095);
  model.arms[0].elbow.rotation.x = -.39 - crouch * .26;
  model.arms[1].joint.rotation.set(-.22 + stride * .19, -.10, .086);
  model.arms[1].elbow.rotation.x = -.86 - crouch * .22 - breathe * .025;
  model.legs.forEach(({ hip, knee }, i) => {
    const swing = i === 0 ? stride : -stride;
    hip.rotation.x = swing - crouch * .71 + (i === 0 ? -.021 : .017);
    knee.rotation.x = Math.max(0, -swing) * .86 + crouch * 1.44;
  });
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

export function createWorld3D(mainCanvas) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!context) return null;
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
  const oliveMap = surface([124, 132, 101]);
  const darkMap = surface([56, 59, 64]);
  materialAtlas([[concreteMap, 0, 0, true], [floorMap, 1, 0, true], [oliveMap, 0, 1, false], [darkMap, 1, 1, false]]);
  const cloth = (map, color, roughness) => new T.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: .011, roughness });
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
    eye: matte(0xa28675), eyeWhite: matte(0xc8bcad), eyeDark: matte(0x363938), brow: matte(0x4d3e35),
    lip: matte(0x764d44), thread: matte(0x585852),
    buckle: matte(0x555d60, .40, .32),
    pistolSlide: matte(0x343e45, .46, .10), blackSteel: matte(0x182028, .67), pool, shadow
  };

  const guard = {
    shirt: cloth(oliveMap, 0xe9ebd4, .96), pants: cloth(oliveMap, 0xbfccb3, .92), vest: cloth(oliveMap, 0xb9c2a8, .91),
    fabric: matte(0x303a2b), helmet: matte(0x566144, .72), skin: matte(SKIN), glove: matte(0x232b30)
  };
  const thief = {
    shirt: cloth(darkMap, 0xe2e4ec, .95), pants: cloth(darkMap, 0xc5c8d0, .94), vest: cloth(darkMap, 0xa2a8b2, .92),
    fabric: matte(0x15191e), glove: matte(0x14191c)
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
        arena.group.traverse(obj => { if (obj.geometry && !PERSON_GEOMETRIES.has(obj.geometry)) owned.add(obj.geometry); });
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
        else {
          model.detail.visible = cameraDistance < 10;
          pose(model, person, person.angle, time, delta, unit.guard && time < person.duckUntil);
        }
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
