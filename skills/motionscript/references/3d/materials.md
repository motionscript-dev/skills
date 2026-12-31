# Materials that look real

**Have photos of the thing? Lay them on first**: `motionscript wrap` (`from-photos.md`, section 8). This chapter is for the rest. Work in the final light (`light.md`). All fields: `references/custom-node/graphics-3d/materials.mdx`.

**Folds you can count belong in the form. Wrinkles, pores, grain, mortar and weave belong in the material**, as relief: they are finer than any triangle, and relief costs none.

- **`metalness` is 0 or 1.** Nothing real is half metal.
- **`roughness` does most of the work.** Polished 0.05 to 0.15, satin 0.3 to 0.45, matt 0.7, plaster and stone 0.85 to 0.95.
- **No pure white, black or full colour.** White paint is `#e8e6e1`, black plastic `#1b1c1f`. Strong colours look like plastic.
- **Nothing real is one even colour**: a `fill` of `noise` with two near colours.
- The rarer fields (`maps`, `relief`, `coat`) go beside `fill`, or in `material`.
- A `part` has the maps of the whole thing. One that shouldn't takes `maps: {}, relief: {}`: eyes, tusks, buttons.

## Starting points

For a head about 1 m high. `scale` is how many lumps to a metre: on a cup, ten times as much.

```json materials
{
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

## Wrinkles and bark

Noise makes grain, not cracks. Copy `references/3d/cracks.ts` beside `node.tsx`: it computes pictures that tile, from cracks of several sizes.

```ts
import { cracks } from "./cracks";
// Outside the component, so once. Each kind: cells across, cells up, how wide, how deep. Then metres to a tile.
const hide = cracks([[7, 12, 0.3, 0.5], [17, 26, 0.4, 0.45], [45, 60, 0.6, 0.3]], 0.3);
const bark = cracks([[22, 5, 0.7, 0.8], [40, 12, 0.6, 0.4]], 0.7, 0.6); // last: how dark the cracks are
```

For the shape: `fill: "#9a8e85", roughness: 0.9, maps: hide, relief: { normal: 0.6, occlusion: 0.8 }`. The 0.3 m are for an animal 1 m high. At `normal: 1` skin looks like dried mud; bark (`#a08c74`) wants 1. The `fill` is one colour here: a noise takes the place of the cracks' own.

## Scanned sets

A set (colour, normal, orm) beats noise for wood, brick, cloth and soil. None comes with the CLI: copy the person's files into `public/`, and ask before you download any.

```json fragment
"fill": "#ffffff", "roughness": 1,
"material": { "maps": { "color": "mat/oak/color.webp", "normal": "mat/oak/normal.webp", "orm": "mat/oak/orm.webp",
  "size": 1.83, "projection": "object" } }
```

- **`size` is how many metres one picture covers.** The set's page says it. Brick courses are 75 mm high, floor boards 100 to 200 mm wide.
- `fill` white and `roughness` 1 leave the pictures as they are; both multiply them.

## Light through a material

Marble, wax, skin, jade and leaves let light in: `material: { subsurface: { color: "#fff0dc", radius: 0.02 } }` is marble. The others are in `references/custom-node/graphics-3d/materials.mdx`, "Subsurface".

- For what is thin, lit from the side or behind, or seen close. Not for metal, glass, plastic, paint, clay, nor on `Mat.wrapped`.
- `radius` is how deep light goes, in metres, at life size: a head three times as large takes three times it.

## Wear, dirt and dust

**Only where the photos show it.** `material.layers`, the topmost first, finds the places by the form:

```json worn
"layers": [
  { "mask": { "type": "top" }, "strength": 0.4, "changes": [{ "slot": "color", "color": "#b8b0a3", "amount": 0.75 }, { "slot": "roughness" }] },
  { "mask": { "type": "creases" }, "changes": [{ "slot": "color", "color": "#3d342b", "amount": 0.8 }, { "slot": "roughness", "to": 0.95 }] },
  { "mask": { "type": "edges" }, "changes": [{ "slot": "color", "color": "#a3a29e" }, { "slot": "metal" }, { "slot": "roughness", "to": 0.35 }] }
]
```

Dust, grime, bare steel. Wood gets paler edges and no `metal`.

- **Start with the defaults**; they fit the thing's size and its bevels, up to a twenty-fifth of its middle side. Set the mask's `width` for wider or rounder edges: a third to a half of the way from one fold to the next. `spread` is how much is worn: 0.25 a little, 0.7 all.
- Dirt is mid brown, not black: corners are dark anyway. Damp from the ground up: `"mask": { "type": "bottom" }`. Patchy: a list, `[{ "type": "bottom" }, { "type": "noise", "scale": 0.1 }]`.
- New copies in `instances` go at the end, or the chips move to other copies. No wear on a body of over 100,000 triangles that changes form every frame: it is slow.
- `Mat.wrapped` has no layers: its photos show the wear.

## Does it still look like plastic?

Look at a `still` at full size, whole and from a third of the `distance`, beside the photo. Mend each "no":

1. Does the highlight break up? One clean, even shine is plastic: raise `roughness`, add relief.
2. Close up, is there something to see, at its real size?
3. Is the colour uneven, darker in the hollows and low down?
4. Do the materials differ in shine, not only in colour?
5. Are the edges soft, and no two repeated things quite alike?
