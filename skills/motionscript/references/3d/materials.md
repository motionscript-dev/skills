# Materials that look real

Go from form to surface as soon as the outline is right to a few percent; from there on the surface decides whether it looks real. Work in the final light (`light.md`). All fields: `references/custom-node/graphics-3d/materials.mdx`.

**Folds you can count belong in the form. Wrinkles, pores, grain, mortar and weave belong in the material**, as relief: they are finer than any triangle, and relief costs none.

- **`metalness` is 0 or 1.** Nothing real is half metal.
- **`roughness` does most of the work.** Polished 0.05 to 0.15, satin 0.3 to 0.45, matt 0.7, plaster and stone 0.85 to 0.95.
- **No pure white, black or full colour.** White paint is `#e8e6e1`, black plastic `#1b1c1f`. Strong colours look like plastic.
- **Nothing real is one even colour.** A `fill` of `noise` with two near colours is enough.
- The rarer fields (`maps`, `relief`, `coat`, `glass`) go straight in with `fill`, or together in `material`.
- A `part` has the maps of the whole thing. One that shouldn't takes `maps: {}, relief: {}`: eyes, tusks, buttons.

## Starting points

For a head about 1 m high. `scale` is how many lumps to a metre: on a cup, ten times as much.

```json materials
{
  "plaster, clay": { "fill": "#ece7dc", "roughness": 0.85 },
  "granite": { "fill": { "noise": "fbm", "scale": 45, "octaves": 3, "colors": ["#55504c", "#c4bdb4"] }, "roughness": 0.6 },
  "limestone": { "fill": { "noise": "fbm", "scale": 9, "octaves": 5, "colors": ["#d9ccb2", "#b8a888"] }, "roughness": 0.95,
    "material": { "maps": { "normal": { "noise": "fbm", "scale": 60 } }, "relief": { "normal": 0.015 } } },
  "marble": { "fill": { "noise": "ridged", "scale": 1.1, "octaves": 5, "colors": ["#ece8e0", "#c4bfb6"] }, "roughness": 0.3 },
  "bronze": { "fill": "#8a6a4c", "metalness": 1, "roughness": 0.42 },
  "chrome": { "fill": "#d9dce0", "metalness": 1, "roughness": 0.05 },
  "lacquer, car paint": { "fill": "#b8322a", "roughness": 0.5, "material": { "coat": { "roughness": 0.04 } } },
  "clear glass": { "fill": "#ffffff", "roughness": 0.02, "material": { "glass": { "thickness": 0.02 } } }
}
```

- **Metal shows only what is around it.** Two soft boxes alone leave it black: keep the studio at 1 for chrome, and see `light.md`.
- **Glass is as dark as what is behind it.** Put something bright there. A window pane is not glass (`modeling.md`).
- Relief from fine noise is strong: 0.01 to 0.015 on stone, 0.004 on skin; twice that is sandpaper. The coarser the noise, the more it takes.

## Wrinkles, bark, dry earth

Noise makes grain, not cracks. Copy `references/3d/cracks.ts` beside `node.tsx`: it computes relief that tiles, from cracks of several sizes.

```ts
import { cracks } from "./cracks";
// Outside the component, so once. Each kind: cells across, cells up, how wide, how deep. Then metres to a tile.
const hide = cracks([[7, 12, 0.3, 0.5], [17, 26, 0.4, 0.45], [45, 60, 0.6, 0.3]], 0.3);
const bark = cracks([[14, 4, 0.5, 0.8], [30, 9, 0.5, 0.4]], 0.5);
const earth = cracks([[6, 6, 0.12, 0.9], [15, 15, 0.12, 0.4]], 0.6);
```

For the shape: `fill: "#9a8e85", roughness: 0.9, maps: hide, relief: { normal: 0.6, occlusion: 0.8 }`. The 0.3 m are for an animal 1 m high. At `normal: 1` skin looks like dried mud; bark and earth want 1.

## Scanned sets

A set (colour, normal, orm) beats noise for wood, brick, cloth and soil. None comes with the CLI: use the person's files, copied into `public/`. Don't download any without asking.

```json fragment
"fill": "#ffffff", "roughness": 1,
"material": { "maps": { "color": "mat/oak/color.webp", "normal": "mat/oak/normal.webp", "orm": "mat/oak/orm.webp",
  "size": 1.83, "projection": "object" } }
```

- **`size` is how many metres one picture covers.** The set's page says it. Brick courses are 75 mm high, floor boards 100 to 200 mm wide.
- `fill` white and `roughness` 1 leave the pictures as they are; both multiply them. A `fill` tints a pale wood darker.
- `projection: "object"` for sculpted and cut solids.
- A set repeats in sight on a wall or a field: there noise is better.

## Light through a material

<!-- STEP A5: being redesigned. Values live only in the engine page; check the last line below when it is done. -->

Skin, wax, marble, jade, milk, leaves and paper let light in and give it back beside the place. `material.subsurface` does it; its values for each are in `references/custom-node/graphics-3d/materials.mdx`, "Subsurface".

- Use it when the thing is thin, lit from the side or behind, or seen close. Not for metal, glass, plastic, painted wood, fired clay, or a building.
- `radius` is how deep light goes, in metres. Values are for life size: a head three times as large takes three times the radius.
- Pale lines or stains in creases or at the edge of the shade: take `amount` down. A lamp very near loses the thing's shadow.

## Wear, dirt and patina

<!-- STEP A6 (edges and hollows): not built yet. Replace this section. -->

`material.layers` paints over a material by `where`: `all`, `rim`, `facing` or `bottom`. It doesn't know edges or hollows yet, so real wear can't be made. What works:

- Dirt from the ground up: `{ "where": "bottom", "pattern": "noise", "scale": 3, "strength": 0.4, "changes": [{ "slot": "color", "color": "#3a2a1c" }, { "slot": "roughness", "amount": 0.8 }] }`.
- Spots over the whole: `strength` under 0.3, or patina looks like camouflage.
- A worn edge that matters is its own `part`.

## Does it still look like plastic?

Look at a `still` at full size, whole and from a third of the `distance`, beside the photo. Mend each "no":

1. Does the highlight break up? One clean, even shine is plastic: raise `roughness`, add relief.
2. Close up, is there something to see, at its real size?
3. Is the colour uneven, darker in the hollows and low down?
4. Do the materials differ in shine, not only in colour?
5. Are the edges soft, and no two repeated things quite alike?
