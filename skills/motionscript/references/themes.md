# Themes: a whole style, already designed

A theme decides far more than colours and fonts. It says how a surface is drawn (chalk, printed dots, an engraver's lines), how lines and corners look, how 3D is lit and framed, how charts are set and how things move. The CLI has fifteen, each with finished scenes to look at and copy from:

| Theme | Looks like | Good for |
| --- | --- | --- |
| `printed-atlas` | A school atlas: flat inks, soft paper grain, shaded relief | Geography, history, nature |
| `drafting-table` | A technical drawing on tinted paper, with dimensions and red pencil | Engineering, products, how things work |
| `chalkboard` | Chalk on a green board, handwriting | Maths, lessons |
| `engraving` | A banknote: fine cut lines, ruled frames | Finance, history, anything formal |
| `woodblock` | A Japanese print: key lines, wiped inks, waves and clouds | Stories, places, weather |
| `field-notebook` | A naturalist's page: watercolour, pencil leaders | Biology, field science |
| `darkroom` | A photographer's darkroom: near black, soft grain, one red light | Products, film, serious subjects |
| `home-screen` | A phone's home screen: frosted glass, glossy icons, a soft wallpaper | Apps, how-tos, everyday technology |
| `signal` | Glowing volumes and fine lines on deep blue | Science, music, technology |
| `airbrush` | A sprayed poster: ripe round forms against a pale sky | Food, health, light subjects |
| `mercado` | Painted walls in hard sun, glazed tile, a cut-paper banner | Food, culture, travel in Latin America |
| `soft-goods` | Knitted and stitched toys on felt | Children, craft, stories |
| `desktop-95` | An old PC desktop: grey windows on teal, dotted solids | Technology, computer history |
| `pocket-screen` | One ink in square dots, in windows | Games, computing, code |
| `realism` | Photographs of real things in 3D: named materials, studio, daylight and lamp light, a real lens | Products, science, architecture, nature, any realistic 3D scene |

**A theme is a guide, not a set of limits.** It gives a starting look and keeps the scenes one piece. `BRIEF.md` decides the idea, the subject and the composition, and the picture comes first: a video that follows its theme to the letter looks bland and every scene alike. Take the background, type, main colours and feel from the theme, and depart from it wherever the scene is better for it (section 4, "When to depart").

## 1. Look before you choose

```bash
motionscript themes --json                 # each theme: description, tags, colours, lastUsed, and `sheet`, its picture
motionscript themes engraving              # one theme: its guide, plates and every name it has
```

**Read the `sheet` pictures** of the two or three that suit the subject. A sheet shows everything the theme names and five finished scenes: an object, a place, data, a diagram and a motion.

- **With the person here,** show them two or three sheets, name each in a few words, and wait for a pick.
- **With nobody to ask,** choose the theme that suits the subject, or `init --theme auto` for the one used longest ago. Say which you used in your last message.
- **The person's own theme** is a `.theme.json` file: pass its path. `motionscript themes sheet <path>` draws its sheet.
- **None suits?** Extend the closest one (see the last section) rather than building a look by hand scene by scene.

## 2. Start in it

```bash
motionscript init <dir> --name "<Title>" --theme <id|auto|path> [--tag <t>] --json
```

This writes the compiled theme into `video.json`, its fonts into `public/fonts/`, and two things for you:

- **`THEME.md`**: the guide, every name with its use, motion, what to avoid and the rules. Read all of it before you build.
- **`themes/<id>/`**: `sheet.jpg`, and each plate as `<plate>.json` with a picture beside it.

## 3. Copy the closest plate

For each shot in the brief, open the plate nearest to it and start from its nodes and commands. Then change the subject, the words and the composition.

- A plate is a whole document. It names its theme and does not carry it, so copy its `tracks`, or the nodes and commands inside them, into your `video.json`.
- Keep what ties the scenes together: the ground, the type, some of the ornament. The rest is yours to change.
- A path that begins `M -0.5 -0.5 L -0.5 -0.5` and ends `M 0.5 0.5 L 0.5 0.5` has two empty strokes that hold its box to the whole frame. Keep them when you change what is between.
- A plate's note under the title shows how small type is set. The rule about one short sentence (`craft.md`) still holds: keep a note only where the picture cannot be read without it.
- Copy a long path (a rosette, a coast) with a script, not by hand.
- Change what makes the piece: where the hero is, how large, what is empty. Five scenes with the plate's layout look like five copies.
- `motionscript themes <id> --plate <plate>` prints one without a project.

## 4. Build on the names

- **Every shape, chart, stage and solid takes a style:** `"variant": "shape"`. The same six are in every theme, and a theme may add its own (`THEME.md` lists them).

  | Style | For |
  | --- | --- |
  | `shape` | every filled shape and every chart |
  | `panel` | a ground for text, only when text cannot sit on the page |
  | `line` | arrows, plots, rules, leaders |
  | `highlight` | the one shape a scene is about |
  | `stage` | every `canvas3d` |
  | `solid` | every 3D object: meshes, molecules, globes |

  `"variant": null` marks a node meant to have no style.
- **Start from the style, then look.** It already sets corners, line weights, shadows, finishes, lights and materials. Set your own where the picture needs it.
- **Colours by name** where the theme has the one you want: `"fill": "primary"`, `"accent/50"`. Those follow a change of theme. Use a hex for a colour the theme lacks or a thing's real colour.
- **Text by variant:** `title`, `heading`, `body`, `label`, `figure`.
- **A finish** is how a surface is drawn. Styles carry it already. Set `"finish": "<name>"` only on something a style does not reach, such as a shape inside your own component.
- **Your own components** take the look too, and default their fills to theme colours (`components.md`). In 2D give the drawing `Paint.state`, whose `finish` the style fills in. In 3D put `finish: Types.finish()` in the state and hand it to every mesh beside the fill: `fill: () => state.fill, finish: () => state.finish`. `init --component "<Name>" --3d` starts one that does.
- **Motion:** start from the entrance, stagger and eases under Motion in `THEME.md` (chalk is drawn on, an engraving rules itself, a print slides), and move a subject the way it really moves.

### When to depart

- **The subject looks like itself.** A planet, a molecule, a metal part, a flag, a product or a face keeps its real colours, material and light. When a style spoils it (a knitted engine, a chalk photo), set `"variant": null` and give it its own fill, finish and material.
- **The scene is flat.** Add what the theme lacks: another colour, a gradient, a glow, depth, a bolder size, framing or movement.
- **`avoid`, `rules` and usage notes are advice.** Go against one when you can say what the scene gains.
- **Stay one piece.** A change made on purpose stays the same wherever that thing appears again, and text stays easy to read.
- **Follow it closely only when asked,** as for a company's own look.

## 5. Check it

```bash
motionscript check --json
motionscript still --at first,mid,last --json
```

`check` warns when a node has no style, sets its own corners, lines, finish or material, uses a colour or font from outside, or crowds the accent. Those are notes: fix the ones that were slips, and leave the ones you meant. Errors, contrast and text outside the safe area always need fixing. Fine lines and dots turn to blotches in a small picture: give `filmstrip` a `--scale` of 0.4 for a theme with a finish, and judge the texture from a full-size `still`. Then **look at your stills together**: they should be one piece, each with a picture of its own. A bland scene, or a part that looks odd in the theme's style, is not finished.

## A theme of your own

When the person describes a style none of them has, or wants a finished video's look again, write `themes/<id>.theme.json` in the project:

- `"extends": "<closest theme>"`, then only what differs: `colors`, `text`, `fonts`, `finishes`, `styles`, `motion`, `avoid`, `rules`, and a `guide` that says what makes it this look, how to compose and what not to do.
- A finish is a WGSL function, `fn finish(f: Finish) -> vec4f`, kept in a file the theme names with `file`. It draws flat shapes and solids alike. It reads the colour, the light and where it is on the object; `custom-node/finishes.mdx` lists the fields and helpers.
- Put two or three finished scenes in `themes/<id>/<plate>.json` and list them under `plates`.
- Run `motionscript themes sheet themes/<id>.theme.json`, read the picture, and correct the theme until every cell looks like the same hand made it. Then `init --theme` the video from it.
