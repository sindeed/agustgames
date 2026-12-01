# Gör nya figurer med Ara 3D Gen

[ara-characters.ts](ara-characters.ts) beskriver exakt vilka kläder, färger, animationer och inställningar som användes för figurerna i biblioteket. Alla val finns i filen och går att ändra före export. Exportera till en ny mapp när du gör en variant.

## Kör receptet

Börja i Agust Games-repots rot. Sätt upp Ara i en separat mapp. Receptet hämtar tillgångar från Aras officiella webbplats och sparar de använda filerna i en lokal cache. En internetuppkoppling behövs första gången. Cachemappen kan styras med miljövariabeln `AGUST_ARA_CACHE`.

```sh
agust_games_recipe="$PWD/assets/recipes/ara-characters.ts"
ara_checkout="$(mktemp -d)"
git clone https://github.com/olatunde85/3d-gen.git "$ara_checkout/ara"
cd "$ara_checkout/ara"
git checkout 7c9659bab056642ccb79c5bdf5be09067ecb4803
npm ci --ignore-scripts
npm install --no-save --ignore-scripts @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0
cp "$agust_games_recipe" ./agust-games-export.ts
node --import tsx agust-games-export.ts ./agust-export
```

Receptet verifierades med Node 26.3.1. Utdata är `guard.glb` och `thief.glb`, med fyra klipp i varje. De inbäddade texturerna komprimeras med WebP. Webbläsaren behöver kunna läsa WebP för att visa dem. Gångklippet bygger på CMU:s rörelsedata. Ta med [källinformationen](../characters/CREDITS.txt) när du använder det i ett spel.

För att använda samma arbetsgång utan kod kan du öppna [Ara 3D Gen](https://ara3dgen.com/), välja **The Soldier** eller **The Masked Robber** och ställa in kläderna enligt receptet. Spara sedan en animerad GLB. Optimeringen i skriptet gör filerna mindre för webbläsaren.
