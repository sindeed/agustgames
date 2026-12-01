import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { AssetLibrary } from "./src/core/assets";
import { buildHuman } from "./src/core/human";
import { neededTargets } from "./src/core/morph";
import { triangleCount } from "./src/core/mesh";
import { DEFAULT_PARAMS, PRESETS, type HumanParams } from "./src/core/params";
import { runExport } from "./src/export";
import { DEFAULT_EXPORT, planExport } from "./src/export/plan";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, resample, simplify, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

const target = process.argv[2];
if (!target) throw new Error("Ange en mapp för GLB-filerna.");
const output = resolve(target);
const cache = process.env.AGUST_ARA_CACHE || join(tmpdir(), "agust-ara-assets");
const site = "https://ara3dgen.com/assets/";
const lib = await new AssetLibrary({
  async read(name) {
    const file = join(cache, name);
    try { return new Uint8Array(await readFile(file)); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      const url = new URL(name, site);
      if (!url.href.startsWith(site)) throw new Error("Ogiltig sökväg för en Ara-tillgång.");
      const response = await fetch(url, { signal: AbortSignal.timeout(18000) });
      if (!response.ok) throw new Error(response.status + " " + name);
      let bytes: Uint8Array = new Uint8Array(await response.arrayBuffer());
      if (/^(web\/)?textures\/.+\.(png|jpe?g)$/.test(name)) {
        const image = sharp(bytes).resize(512, 512, {fit:"inside", withoutEnlargement:true});
        bytes = name.endsWith(".png") ? await image.png().toBuffer() : await image.jpeg({quality:85}).toBuffer();
      }
      await mkdir(dirname(file), {recursive:true});
      await writeFile(file, bytes);
      return bytes;
    }
  }
}).initWeb();

const common: Partial<HumanParams> = {
  weapon: "pistol", detail: "low", rig: "game", faceBones: false,
  faceShapes: false, speechShapes: false, teeth: "none", tongue: false, animations: true
};
const guard: HumanParams = { ...DEFAULT_PARAMS, ...PRESETS["The Soldier"], ...common, name:"guard",
  top:"uniform_shirt_long", bottom:"uniform_trousers", accessories:["helmet", "belt"],
  garmentStyles: {
    uniform_shirt_long: {pattern:"khaki",color:"#53623e",color2:"#475436"},
    uniform_trousers: {pattern:"khaki",color:"#485438",color2:"#424c34"},
    helmet: {pattern:"solid",color:"#475239",color2:"#343d2d"},
    combat_boots: {pattern:"leather",color:"#202222",color2:"#202222"},
    belt: {pattern:"solid",color:"#272b25"}
  }
};
const thief: HumanParams = { ...DEFAULT_PARAMS, ...PRESETS["The Masked Robber"], ...common, name:"thief", bottom:"uniform_trousers",
  garmentStyles: {
    techwear_jacket:{pattern:"solid",color:"#1e2022",color2:"#282a2d"},
    uniform_trousers:{pattern:"solid",color:"#1b1d1f",color2:"#242627"},
    face_mask:{pattern:"rib",color:"#17191b"},
    gloves:{pattern:"nappa",color:"#17191b"},
    combat_boots:{pattern:"leather",color:"#202222",color2:"#202222"}
  }
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
await mkdir(output, { recursive: true });
for (const params of [guard, thief]) {
  await lib.loadTargets(neededTargets(lib, params));
  const built = await buildHuman(lib, params);
  const plan = planExport(built, {...DEFAULT_EXPORT, format:"glb", clips:["pistol_idle", "pistol_walk", "pistol_aim", "crouch"]});
  const file = await runExport(lib, built, plan, {smallTextures:true});
  const document = await io.readBinary(file.data);
  await document.transform(
    dedup(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: .66, error: .009, lockBorder: true }),
    resample(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [256, 256], quality: 85, slots: /^normalTexture$/ }),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [512, 512], quality: 86, slots: /^(?!normalTexture$).+/ }),
    prune(),
    dedup()
  );
  const bytes = await io.writeBinary(document);
  await writeFile(join(output, file.name), bytes);
  console.log(file.name, Math.round(bytes.length / 1024) + " KiB", triangleCount(built.mesh) + " trianglar före förenkling");
}
