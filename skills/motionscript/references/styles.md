# Styles: start from a look, then make it this piece's own

The CLI carries a library of about twenty styles. Each is a complete look: eight theme colours, six type presets with their fonts, a background, a motion personality and a list of things the style avoids. Starting a project in a style gives it a designed palette and type in one step, and a different style each time stops every piece looking alike.

A style is a starting point. `BRIEF.md` still decides the idea, the motif, the composition and the hero objects; adjust the style's colours or faces where the brief needs to.

## See the library

```bash
motionscript styles --json               # every style: id, name, description, tags, colours, fonts, entrance, lastUsed
motionscript styles --tag finance --json # only those tagged finance (a mood, an energy or a use)
motionscript styles swiss-night --json   # one whole style
```

Each style's `tags` are a `mood` list, an `energy` (`calm`, `steady` or `punchy`) and a `use` list (`explainer`, `pitch`, `data`, `poster`…). `lastUsed` says when it was last picked on this machine.

## Pick one

**With the person here:** show them looks before building.

1. Pick three styles that differ in mood and energy, and suit the subject. Not three dark ones, and not three that share a background.
2. Build the opening frame: the background, the hero object (or a stand-in) and the title. A bare starter scene shows only a ground and a title, which says little about a style.
3. Run `motionscript still --style a,b,c --at mid --json`. It renders the same frame under each style into `out/style-frames/<id>.png`.
4. Show the three PNGs side by side, name each style in a few words, and wait for a pick.

**With nobody to ask** (an automated run, or the person said to go ahead): `init --style auto` picks the least recently used style. Add `--tag <use>` to keep it to styles that suit the subject. Say which style you got in your last message.

Never pick a style used in the last three pieces on this machine unless the person asks for it: `styles --json` shows `lastUsed`.

## Start the project in it

```bash
motionscript init <dir> --name "<Title>" --style <id|auto> [--tag <t>] --json
```

- It writes the style's `theme` into `video.json`: colours `background`, `surface`, `ink`, `muted`, `primary`, `secondary`, `accent` and `rule`, plus type presets `default`, `title`, `heading`, `body`, `label` and `figure`.
- It fetches the style's fonts into `public/fonts/`. Offline, bundled faces stand in and the JSON lists them under `fallbacks`.
- It records the pick for `auto` and `lastUsed`.

For an existing project, read the style with `styles <id> --json` and copy its `theme` in.

## Use it

- **Colours by name.** Write `"fill": "primary"`, never a hex. `check` warns on a hex colour in a document with a theme, because a hex breaks when the style changes. A component's fills name theme colours too (`Types.fill("surface")`).
- **Type by variant.** Give a text node `"variant": "title"` (or `heading`, `body`, `label`, `figure`) instead of a family, size and weight. Override one field only when the layout needs it.
- **Motion from the style.** `motion.entrance` is the default entrance, with `kind` and `seconds`. `motion.stagger` is the gap between parts, `motion.eases.enter`, `.exit` and `.move` are the eases, and `motion.overshoot` is the `back` ease's constant: write it as `{ "kind": "out", "args": { "type": "back", "overshoot": 1.3 } }`. The plain `"back"` family is 1.70158, about a 10 % overshoot; 1.3 is gentler, about 6 %. They sit inside the ranges in `motion.md`: a calm style moves at the slow end, a punchy one at the fast end.
- **Respect `avoid`.** It lists what breaks the look (`"neon"`, `"sans headlines"`, `"soft easing"`).
- **Vary the composition as well as the palette.** Two pieces in different styles with the hero centred under a centred title still look the same. Move the hero, change the scale, leave a different part of the frame empty.
