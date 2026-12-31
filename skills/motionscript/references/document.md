# video.json: the project document

`video.json` is an engine `ProjectDocument`: plain JSON, read by the CLI, by the app's import, and by `@motionscript/server` in code. `motionscript nodes --json` is the authority on which node types, props and commands exist. This page covers how the pieces fit together.

## The project

```jsonc
{
  "kind": "project",
  "formatVersion": 4,          // keep what init wrote
  "name": "Hello",
  "fps": 30,                   // init sets it; 60 when absent
  "viewport": { "width": 1920, "height": 1080 },
  "theme": { "colors": { "bg": "#12352b", "ink": "#f3efe2", "accent": "#f2b134" } },
  "tracks": [ /* Track, back to front */ ]
}
```

A **track** is `{ id, name?, startAt?, duration, clip }`:

- `id` is unique.
- `startAt` is in project seconds and defaults to 0.
- `duration` is **required**. Longer than the clip holds its last frame, shorter cuts it.
- Array order is paint order: the first track is at the back. There is no `z`.
- The video's length is the furthest track end, not the sum of the tracks.
- Scenes in sequence are tracks whose `startAt` follows the previous `startAt + duration`.
- A cross-dissolve is two overlapping tracks whose clips fade themselves.

A **clip** is one of three kinds:

| `kind` | Holds | Use |
| --- | --- | --- |
| `composition` | `nodes` (each may have `startAt`/`endAt`), `commands`, `variables?`, `theme?`, `duration?` | Almost everything |
| `still` | `nodes`, `variables?`, `theme?` | A backdrop or overlay that never moves |
| `audio` | an `audioBus` tree of `sound` nodes, plus `commands` | A music bed with no picture |

A composition's `duration` defaults to the last moment anything happens. Set it when the end should hold, and keep it equal to the track's `duration`.

## Nodes

Nodes are flat rows, not a nested tree:

```jsonc
{ "id": "title", "type": "text", "key": "title", "parentId": null, "layerOrder": 1,
  "props": { "text": "Hello", "fontSize": 160 }, "startAt": 0, "endAt": 6 }
```

- **The root** is the one row with `"id": ""`, `"type": "canvas2d"` and `"parentId": null`. Its props are the frame: background `fill`, `flow`, `padding`. Commands with `"targetId": null` act on it (`zoomTo` on the root is a camera push).
- `parentId` names a parent's `id`. `null` puts a row under the root.
- `layerOrder` orders siblings: higher paints in front, and it also sets the order inside a `flow` parent.
- `props` is **sparse**: write only what differs from the type's default (`nodes <type> --json` lists them).
- `startAt`/`endAt` (seconds on the clip) is when a node is on screen. Absent means the whole clip. This is a field of the node, not a command. A child never outlives its parent. `commands` is required in a composition, `[]` when nothing moves.
- `key` is optional. It is the name an expression reads the node by (`"=[title.x]"`), unique in the clip.

**Coordinates.** `x`/`y` are logical pixels from the **parent's centre, y up**: `y: -300` is below the middle. A node is placed by its centre, unless it sets `transformOrigin` (`"topLeft"`, `"centerLeft"`, …): then `x`/`y` place that point, and the node grows away from it. Inside a coordinate system (`axes2d`, `numberPlane`, `numberLine`, `polarPlane`, `axes3d`), a child's `x`/`y`(/`z`) are graph units.

**Size.** `width`/`height` take a number, `"fill"` (the parent's content box) or `"hug"` (the content). Text hugs by default. `fontSize: "autofit"` fits text to its box.

**Layout.** A parent with `flow` lays out its children:

- `flow` is `freeform` (the default, everything centred) or `horizontal`/`vertical`.
- `gap`, `padding` and `align` (`{ "x": -1..1, "y": -1..1 }`) shape the layout.
- `cornerRadius` rounds a rect.
- Children of a flow parent are placed by the flow. Animate the parent's `layoutTo` or a child's own size. A child's own `x`/`y` is an offset from its place, so an entrance can still move it.

**Text that can change.** Lines get reworded and translated, often a third longer. Lay them out so nothing else has to move by hand:

- Set `transformOrigin` to the side that must stay: `"topLeft"` for a heading, `"bottomLeft"` for a line that stands on something.
- Put lines that follow each other in one `rect` with `"flow": "vertical"`, a `gap`, a `width`, `"height": "hug"` and `"align": "topLeft"`, each line `"width": "fill", "wrap": true`. Never give each line a `y` of its own.
- A box around text hugs it, with `padding`: a button, a chip, a card.
- Break a line by hand only where the pause is meant. A headline that must stay one line takes `"fontSize": "autofit"` and the box it may fill.

## Paint

- **Colours:** `"#rrggbb"`, a CSS name, a theme token from `theme.colors` (`"accent"`), or any of these with alpha (`"white/20"`, `"accent/50"`).
- **`fill`:** a colour, or a list of fill layers:
  - `{ "type": "linear-gradient", "colors": ["#6990dd", "#e8617c"] }`, also `radial-gradient` and `conic-gradient`.
  - `{ "type": "image", "src": "photo.jpg", "fit": "fill" }`.
  - `{ "type": "video", "src": "clip.mp4", "fit": "fill", "playing": true }`.
  - A picture is a fill on a `rect`.
  - `fit` on an image or video fill: `"fill"` (the default) covers the shape and crops the overflow; `"fit"` shows the whole picture inside the shape, letterboxed, with the layers below showing in the gaps; `"stretch"` distorts it to the shape; `"tile"` repeats it at the file's own pixel size.
- **`stroke`:** `{ "weight": 3, "fill": "accent" }`. It may also take `dash`, `align`, `profile` and `brush`.
- **`shadow`:** `{ "blur": 10, "color": "black/50" }`.
- **`effects`:** a list such as `[{ "type": "blur", "radius": 6 }]`.
- `opacity`, `rotation` (degrees) and `scale` on any node.
- **`motionBlur`** in degrees on the scene (the root row, `""`), a group, any 2D or 3D node and a `canvas3d`: 180 smears as film does, 360 across all of a frame's movement, 0 keeps it sharp, and it goes to 720. The nearest one around a node counts, so set it once on the scene and `0` on text that has to stay readable. It animates like any number. `{ "amount": 300, "x": 1, "y": 0, "alignment": "behind" }` smears sideways only; `alignment` is `"behind"`, `"centered"` or `"ahead"`. It follows movement on screen, the camera's too, and costs one pass. For fast spins, moving shadows and reflections give the scene `samples: 16`, which draws each frame that many times. There is no motion blur effect and no `shutter`.
- **`blend`** on a 2D node: `"pass-through"` (the default) or `"normal"`, `"multiply"`, `"screen"`, `"overlay"`, `"darken"`, `"lighten"`, `"color-dodge"`, `"color-burn"`, `"hard-light"`, `"soft-light"`, `"difference"`, `"exclusion"`, `"hue"`, `"saturation"`, `"color"`, `"luminosity"`. Any mode but `"pass-through"` flattens the node and its children first, so its `opacity` fades them as one. A fill layer takes its own `blend` from the same list. 3D meshes have a different `blend` (3D below).
- A shape with no `fill` and no `stroke` draws nothing, and so does text with no `fill`.

**Paths.** A `path` node's `data` is an SVG `d` string (or a list of path commands) in a **unit box**: −0.5 to 0.5 on each axis, centred on the node, with y pointing **down** as in SVG. `width` and `height` stretch that box to pixels, so give both, and resize a path by changing them, never its data. A triangle 120 px wide: `"data": "M 0 -0.5 L 0.5 0.5 L -0.5 0.5 Z", "width": 120, "height": 100`. A `d` copied from an SVG file is in that file's pixels: divide each coordinate by the shape's size and subtract 0.5. Pixel-sized data draws hundreds of times too large, and `check` warns about it. The node's own `x`/`y` are still y up.

**Assets.** A relative `src` is read from `public/`: `"photo.jpg"` is `public/photo.jpg`. `check` reports a missing file. Use only media the person supplied or has rights to. Never hotlink a URL. In the app the same file is named by its library `src` (`references/studio.md`, "Assets in the app").

## Text and fonts

`text` (one style), `richtext` (styled runs) and `number` (a counter driven by `countTo`) take `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `letterSpacing`, `lineHeight`, `textAlign` and `fill`.

- **The engine never uses system fonts.** The CLI ships **Inter** (400, 500, 700) and **JetBrains Mono** (400, 700), upright only. Text with no `fontFamily` is set in Inter. `motionscript fonts --json` lists every face a render can use.
- **Any other family is files in `public/fonts/`** (`.ttf`, `.otf` or `.woff2`). Each file declares the family, weight and slant written inside it, so `PlayfairDisplay-Bold.ttf` is "Playfair Display" at 700. `motionscript fonts add "<Family>" --json` downloads a Google Fonts family, every weight and italic it has.
- **Italic is a style, not a family.** Write `"fontFamily": "Lora", "fontStyle": "italic"`, never `"Lora Italic"`. It is set in a true italic only when an italic face of that family is declared (`fonts add` brings them); the bundled fonts have none. `check` warns about italic text with no italic face.
- Use only fonts the person supplied or that are licensed for it (Google Fonts are OFL).
- **`code` nodes default to "Fira Mono", which is not bundled.** Set `"fontFamily": "JetBrains Mono"` on them.
- `check --json` warns on every family the project does not declare, with its fix. Follow it rather than swapping in a family you assume exists.
- A label written between dollar signs is typeset as maths.

## Commands

```jsonc
{ "id": "title-in", "type": "fadeTo", "targetId": "title", "at": 0.3, "duration": 1,
  "easing": { "kind": "out", "args": "cubic" }, "args": { "opacity": 1 } }
```

- `at` and `duration` are seconds on the clip, never frames. A missing or 0 `duration` applies the change at once.
- **Sequence:** the next `at` equals the previous `at + duration`.
- **Together:** two commands share an `at`.
- **Wait:** leave a gap. There is no sequence, parallel or wait command.
- `targetId` is a node id, `null` for the root, or a variable id for `variableTo`/`variableSet`.
- **`args` names what changes**, and the command lists its argument names (`nodes <type> --json`):

  | Command | Args |
  | --- | --- |
  | `moveTo` | `x`, `y` (or `path`, `target`) |
  | `fadeTo` | `opacity` |
  | `scaleTo` | `scale` |
  | `rotateTo` | `rotation` |
  | `layoutTo` | `width`, `height`, `padding` |
  | `progressTo` | `start`, `end`: draws an outline on |
  | `fillTo` / `strokeTo` / `shadowTo` / `effectTo` | `fill` / `stroke` / `shadow` / `effects` |
  | `countTo` | `value` |
  | `append` / `prepend` | `text` |
  | `pulse` / `wiggle` / `flash` | Draw the eye, then leave the node as it was |
  | `zoomTo`, `panTo`, `headingTo` | Cameras |
  | `scrollTo` | `parallax` |

  An argument the command does not list is dropped.
- **Never `to` or `set`** (SKILL.md, Rules). A kit node's own commands (`morphTo`, `rangeTo`, `writeTo`, `partFillTo`, `spotlightSeries`, `orbitTo`…) are named commands too.
- **`easing`** is `{ "kind": "linear" | "in" | "out" | "inOut", "args"?: family }`.
  - The families are `sine`, `quad` (the default), `cubic`, `quart`, `quint`, `expo`, `circ`, `back`, `elastic` and `bounce`.
  - `{ "kind": "custom", "args": [{ "x": 0, "y": 0 }, …, { "x": 1, "y": 1 }] }` is a curve.
  - Without `easing` a command is linear. `out` `back` or `out` `cubic` suits an entrance, `inOut` a move (`references/motion.md`).
- **`loop`** is `{ "count": 2, "direction": "alternate" }`. `count` is the number of repeats after the first pass, and `null` repeats to the clip's end. It is a field of the command, not an arg.

## Variables and expressions

A variable is a named value: `"variables": [{ "id": "t", "value": 0 }]`. A prop bound to it with a string starting with `=` follows it, as in `"opacity": "=[t]"` or `"x": "=[t] * 400 - 200"`. A `variableTo` command (`targetId: "t"`, `args: { "value": 1 }`) then drives every node bound to it. A prop can also read another node's prop: `"=[card.x]"` follows the `x` of the node keyed `card`. Use expressions in props only. A formula inside a command's `args` fails the build.

## The kits' parts

Graphs, formulas, charts and 3D are built from parts, and each part has a fixed place. `check` may not catch a part in the wrong place, so follow these rules and look at a still.

**Graphs:**

- A coordinate system (`axes2d`, `numberLine`, `polarPlane`) is the container. A `functionPlot` is its child.
- A `tangentLine` or `plotPoint` that follows one curve goes inside that plot.
- A `curveArea` or `riemannSum` goes in the coordinate system beside the plots, and names its plot's id in `on`.
- Commands:
  - `rangeTo` pans and zooms the axes.
  - `morphTo` changes an equation.
  - `transformTo` (a 2×2 matrix) and `warpTo` move an `axes2d` and everything on it.
- A point that travels along a curve is a variable driven by `variableTo`, with its fields bound to it.
- Fields and paths:
  - `vectorField` and `streamLines` draw `(-y, x)`-style fields, and `flowTo` sets the stream lines flowing.
  - A `camera` with `follow` keeps a node in view.

**Paints on kit nodes.** Each kit node takes only the paints it draws:

- A plot, tangent or arrow is a `stroke` with no `fill`.
- An area is a `fill` with no `stroke`.
- A field has one `stroke` for all its arrows.

**3D:**

- **A 3D subject goes on a 3D stage.** Something with depth that the camera could circle is a `canvas3d` holding 3D nodes (`box3d`, `sphere3d`, `group3d`, your `component3d`s), lit by the stage's `lights` and `environment`. Don't fake it with a shader fill on a flat `rect`. Shaders belong on a 3D mesh's material, in the stage's `environment`, or in a full-frame effect, unless the person asks for a shader.
- `axes3d` is its own viewport: put it straight on the stage, never inside `canvas3d`. `surfacePlot3d`, `curvePlot3d`, `vectorArrow3d` and `plotPoint3d` go in it. Graph z is up.
- **Inside `axes3d`, only a child's position is graph units.** Its own geometry stays in scene units on the scene's axes (scene x is graph y, scene y is graph z, scene z is graph x). A `line3d`'s `points`, a box's size and a mesh's vertices do not follow the ranges. To join graph points, use `vectorArrow3d` (`tail` and `head` are graph units) or a straight `curvePlot3d`: `"(x0 + (x1 - x0)t, y0 + (y1 - y0)t, z0 + (z1 - z0)t)"` over `"domain": [0, 1]`.
- **`group3d`** holds 3D nodes so they move together: its `x`/`y`/`z`, `rotationX`/`rotationY`/`rotationZ` and `scaleX`/`scaleY`/`scaleZ` apply to everything inside, and `moveTo`, `rotateTo` (`"args": { "rotationY": 90 }`) and `scaleTo` on it animate the whole rig.
- **Mesh surface props** (on `box3d`, `sphere3d` and the other mesh nodes): `fill`, `roughness`, `metalness`, `opacity`, `emission` with `emissionStrength`. There is no `color` prop: a mesh's colour is `fill`. Everything rarer goes in `material`:
  - `"material": { "lighting": { "type": "unlit" } }` draws flat colour that ignores the lights, right for anything that reads as its own light or a flat graphic. `{ "type": "toon" }` shades in two flat bands, as cel animation, or in those of its `ramp`, a picture from dark on the left to bright on the right. On the stage, `lighting` does it for every mesh that says none of its own.
  - `"flat": true` shows facets. `"faces"` is `"front"` (the default), `"back"` (the inside of a closed shape) or `"both"`. `"blend"` is `"normal"`, `"additive"` (glows add up), `"subtractive"`, `"multiply"` or `"none"`.
  - `maps`, `relief`, `coat`, `sheen`, `glass`, `brushed` and `film` make real surfaces (`references/3d/materials.md`).
- Frame the scene with the viewport's `orbitTo`. 3D nodes use `moveTo` (x, y, z), `rotateTo` and `scaleTo`. A curve is drawn on with `progressTo`.
- How a 3D scene looks is data on its viewport (`canvas3d`, `axes3d`): `lighting`, `lights`, `environment`, `indirect`, `ground`, `fog`, `exposure`, `tone`, `shadows` and `post`, and the camera's `lens`, `fStop` and `focus`. These animate with `lightTo`, `environmentTo`, `indirectTo`, `fogTo`, `exposureTo`, `postTo`, `lensTo` and `focusTo`; `lookTo` changes several at once. `tone`, `fog`, `environment` and `lighting` are objects with a `type` (`"tone": { "type": "agx" }`), and `null` is none; `shadows` is `true`, `false` or `{ "quality": "high" }`. Whole rigs to start from: `references/3d/light.md`.
- 3D shapes that touch never share a face, or both flicker in stripes. Inset a box flush with another, and lift anything laid on a surface by the camera distance ÷ 2000.

**Formulas and lines:**

- Any piece of a `latex` node's source names a part (`x^2`). `partFillTo` paints it and `writeTo` writes the formula on. A formula has no `progressTo`.
- A stroke's `brush` (`rough`, `nib`, `stamp`, `bristle`, `wash`) and `profile` (`taper`, `leaf`) make a line look drawn. Use one brush through a whole video. Keep charts and diagrams plain.

**Charts:**

- There are four chart types: `lineChart`, `barChart`, `pieChart` and `radarChart`. Each takes:
  - `data`, a list of rows.
  - `categoryField` (or `xField`).
  - `series` or `valueField`.
- The whole look is `style`: series fills, backgrounds, grid strokes, a text style per run of text, and `legend`.
- Reveal a chart with `enter`. Point at part of it with `spotlightSeries`, `spotlightCategory`, or `selectSlice`, never by redrawing it.

**Depth:** a `parallax` holds layers from back (first) to front (last). `scrollTo` slides them at speeds from `farSpeed` to `nearSpeed`.

**Code:** the `code` node shows highlighted source. Read its fields and commands with `nodes code --json`.

- In a code demo set `"showLineNumbers": true`, so the narration can say "line 3".
- Point with `spotlight`, not a band. `"lines": [3, 4]` (counted from 1, any order) keeps those lines bright and dims the rest to `dim`. Part of a line is `{ "line": 6, "text": "user" }` in the same list (`"nth": 2` for the second one on that line), so several words can stay bright together. `"text": "user.name"` keeps every occurrence of that text bright instead. `clearSpotlight` brings everything back. A spotlight that names nothing in the listing changes nothing and prints a warning.
- `highlight` lays a band behind `lines` (`fill`, `cornerRadius`, `cornerStyle`); the next one slides to its new lines and `clearHighlight` fades it. Use it to track the line that runs, after a spotlight has made the point, never instead of one.
- `remove` and `replace` still take a `target` range: `{ "startLine": 2, "startCol": 1, "endLine": 2, "endCol": 999 }`.

## A complete example: a three-second title card

```json
{
  "kind": "project",
  "formatVersion": 4,
  "name": "Hello",
  "fps": 30,
  "viewport": { "width": 1920, "height": 1080 },
  "theme": { "colors": { "bg": "#12352b", "ink": "#f3efe2", "accent": "#f2b134" } },
  "tracks": [
    {
      "id": "title-card",
      "startAt": 0,
      "duration": 3,
      "clip": {
        "kind": "composition",
        "duration": 3,
        "nodes": [
          { "id": "", "type": "canvas2d", "parentId": null, "layerOrder": 0, "props": { "fill": "bg" } },
          { "id": "title", "type": "text", "parentId": null, "layerOrder": 1,
            "props": { "text": "Hello", "fontFamily": "Inter", "fontSize": 160, "fontWeight": 700,
                       "fill": "ink", "opacity": 0, "y": -40 } },
          { "id": "rule", "type": "rect", "parentId": null, "layerOrder": 2,
            "props": { "width": 0, "height": 8, "y": -140, "fill": "accent" } }
        ],
        "commands": [
          { "id": "title-fade", "type": "fadeTo", "targetId": "title", "at": 0.15, "duration": 0.35,
            "easing": { "kind": "out", "args": "cubic" }, "args": { "opacity": 1 } },
          { "id": "title-rise", "type": "moveTo", "targetId": "title", "at": 0.15, "duration": 0.45,
            "easing": { "kind": "out", "args": "back" }, "args": { "y": 0 } },
          { "id": "rule-draw", "type": "layoutTo", "targetId": "rule", "at": 0.3, "duration": 0.5,
            "easing": { "kind": "out", "args": "quart" }, "args": { "width": 360 } },
          { "id": "title-drift", "type": "scaleTo", "targetId": "title", "at": 0.6, "duration": 2.4,
            "easing": { "kind": "inOut", "args": "sine" }, "args": { "scale": 1.03 } }
        ]
      }
    }
  ]
}
```

The title rises 40 px with a slight overshoot as it fades in, which counts as one entrance. The rule starts drawing while the title is still landing, so the two read as one gesture. From 0.8 s the frame holds to be read while the title drifts 3 % larger, so it never goes dead (`references/motion.md`). If `check` reports `Inter` as undeclared, apply its fix.
