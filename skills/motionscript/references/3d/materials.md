# Materials that look real

Set them when the form stands, under the light of the final picture (`light.md`). All fields: `references/custom-node/graphics-3d/materials.mdx`.

- **`metalness` is 0 or 1.** Nothing real is half metal.
- **`roughness` does most of the work.** Polished 0.05 to 0.15, satin 0.3 to 0.45, matt 0.7, plaster and stone 0.85 to 0.95.
- **No pure white, black or full colour.** White paint is `#e8e6e1`, black plastic `#1b1c1f`. Strong colours look like plastic.
- **Nothing real is one even colour.** A `fill` of `noise` with two near colours is enough. Colours far apart look like camouflage.
- In a component, the rarer fields go straight in with `fill`; in `video.json` they go in `material`, as below.

## Starting points

Each was looked at on a head about 1 m high. `scale` of a noise is how many lumps to a metre, so on a cup it is ten times as much.

```json materials
{
  "plaster, clay": { "fill": "#ece7dc", "roughness": 0.85 },
  "granite": { "fill": { "noise": "fbm", "scale": 45, "octaves": 3, "colors": ["#55504c", "#c4bdb4"] }, "roughness": 0.6 },
  "limestone": { "fill": { "noise": "fbm", "scale": 9, "octaves": 5, "colors": ["#d9ccb2", "#b8a888"] }, "roughness": 0.95,
    "material": { "maps": { "normal": { "noise": "fbm", "scale": 60 } }, "relief": { "normal": 0.015 } } },
  "marble": { "fill": { "noise": "ridged", "scale": 1.1, "octaves": 5, "colors": ["#ece8e0", "#c4bfb6"] }, "roughness": 0.3 },
  "bronze": { "fill": "#8a6a4c", "metalness": 1, "roughness": 0.42 },
  "steel": { "fill": "#c9ccd2", "metalness": 1, "roughness": 0.2 },
  "chrome": { "fill": "#d9dce0", "metalness": 1, "roughness": 0.05 },
  "lacquer, car paint": { "fill": "#b8322a", "roughness": 0.5, "material": { "coat": { "roughness": 0.04 } } },
  "black plastic": { "fill": "#1b1c1f", "roughness": 0.4 },
  "skin": { "fill": "#e0b196", "roughness": 0.5 },
  "hide, bare animal skin": { "fill": { "noise": "fbm", "scale": 7, "octaves": 5, "colors": ["#94897f", "#7d7268"] }, "roughness": 0.75,
    "material": { "maps": { "normal": { "noise": "fbm", "scale": 90, "octaves": 4 } }, "relief": { "normal": 0.02 } } },
  "wax": { "fill": "#f3e7c9", "roughness": 0.42 },
  "clear glass": { "fill": "#ffffff", "roughness": 0.02, "material": { "glass": { "thickness": 0.02 } } }
}
```

- **Metal shows only what is around it.** Two soft boxes alone leave it black: keep the studio at 1 for chrome, and see `light.md`.
- **Glass is as dark as what is behind it.** Put something bright there. A pane is not glass by day: near black and smooth (`modeling.md`).
- Relief from noise is strong: 0.01 to 0.02 on stone, 0.004 on skin. At 0.4 it is a sponge.

## Scanned sets

A set (colour, normal, orm) beats noise for wood, brick, cloth and soil. None comes with the CLI: use the person's files, copied into `public/`. Don't download any without asking.

```json fragment
"fill": "#ffffff", "roughness": 1,
"material": { "maps": { "color": "mat/oak/color.webp", "normal": "mat/oak/normal.webp", "orm": "mat/oak/orm.webp",
  "size": 1.83, "projection": "object" } }
```

- **`size` is how many metres one picture covers.** The set's page says it. Wrong, a floor turns into a toy's: brick courses are 75 mm high, floor boards 100 to 200 mm wide. Without a page, count: a picture ten courses high is 0.75.
- `fill` white and `roughness` 1 leave the pictures as they are; both multiply them. A `fill` tints a pale wood darker. A metal set also wants `metalness: 1`.
- `projection: "object"` for sculpted and cut solids. It moves with the thing.
- A set of a few metres repeats in sight on a wall or a field. There, noise is better, or two sets on two parts.
- Marble and stone sets often show slabs with joints: right on a wall, wrong on a statue.
- Missing pictures are only told by the render, in its `messages`.

## Light through a material

<!-- STEP A5 (subsurface): its look at the edge of the shade is being redesigned. Values live only in the engine page linked here; check the limits below when it is done. -->

Skin, wax, marble, jade, milk, leaves and paper let light in and give it back beside the place. Without that they look like painted plaster. `material.subsurface` does it; its values for each are in `references/custom-node/graphics-3d/materials.mdx`, "Subsurface".

- Use it when the thing is thin, or lit from the side or from behind, or seen close. On a stone building it changes nothing.
- `radius` is how deep light goes, in metres of the real thing. Values are for life size: a head three times as large takes three times the radius.
- Not for metal, glass, plastic, painted wood or fired clay.
- Look at the edge of the shade and at the creases of a face. If pale lines or stains show there, take `amount` down.
- Keep a lamp well away from the thing: near it, its shadow is lost.

## Wear, dirt and patina

<!-- STEP A6 (wear on edges and in hollows). Not built yet. This section holds only what `layers` do today; replace it. -->

`material.layers` paints over a material by `where`: `all`, `rim`, `facing` or `bottom`. It doesn't know edges or hollows yet, so real wear can't be made. What works:

- Dirt from the ground up: `{ "where": "bottom", "pattern": "noise", "scale": 3, "strength": 0.4, "changes": [{ "slot": "color", "color": "#3a2a1c" }, { "slot": "roughness", "amount": 0.8 }] }`.
- Keep `strength` under 0.3 for spots over the whole. Above that, patina looks like camouflage.
- A worn edge that matters is its own `part`, made with the form.
