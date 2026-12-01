# Agust Games assetbibliotek

Gemensamma startfiler för nya spel. Grafikfilerna här är de versioner som testades i The Dark Weapons. Spel kan använda dem från biblioteket eller spara en egen version om de behöver ändra designen.

## Färdiga filer

| Asset | Innehåll | Storlek |
| --- | --- | --- |
| [Vakt](characters/guard.glb) | Animerad människa med militärgrön uniform, hjälm och spelpistol. | 906 KiB |
| [Tjuv](characters/thief.glb) | Animerad människa med svarta kläder, mask och spelpistol. | 966 KiB |
| [Industrimaterial](materials/industrial-atlas.jpg) | Fyra fotografiskt inspirerade texturer i en bild på 512 × 512 pixlar. | 93 KiB |

Figurerna är fristående glTF-filer i binärformat (GLB). Skelett, texturer och animationer ingår. De är byggda i meter, med Y uppåt, fötterna vid golvet och ansiktet åt +Z. Spelmotorn flyttar figuren. Gånganimationen spelar på stället. Klippen heter `Pistol idle (low ready)`, `Pistol walk`, `Pistol aim` och `Crouch idle`. [Källor och licenser för figurerna](characters/CREDITS.txt).

Industribilden är indelad i fyra lika delar. Övre vänster är betongvägg, övre höger är betonggolv, nedre vänster är olivgrönt tyg och nedre höger är svart tyg. Bilden skapades för Agust Games med den inbyggda bildgeneratorn. [Prompt och materialanteckningar](../the-dark-weapons/progress.md#materialbild).

## Använd i nästa spel

- Använd `GLTFLoader` för att ladda modellerna och `SkeletonUtils.clone` för att ge varje figur ett eget skelett. Det finns ett fungerande exempel i [3D-renderaren](../the-dark-weapons/world3d.js). Exemplet använder [Three.js r185](../the-camp/vendor/three.module.js) och de matchande [hjälpmodulerna](../the-dark-weapons/vendor/).
- Gör en ny modell när kläder, kroppsform eller animeringar behöver ändras. Receptet innehåller utseendet på de två figurerna och hur de komprimerades. Byt `weapon` till `none` och välj till exempel klippen `idle`, `walk` och `crouch` för figurer utan spelpistol. [Exportrecept](recipes/README.md).
- Börja med små texturer och använd de animationer som faktiskt behövs. Prova figurerna på det avstånd och med det antal som syns i spelet. Kontrollera resultatet på en iPad-skärm inför publicering.

[Fler gratis resurser och licenser](SOURCES.md).
