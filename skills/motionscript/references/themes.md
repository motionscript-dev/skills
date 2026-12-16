# Themes: start from a look, then make it this piece's own

The CLI carries a library of about twenty themes. Each is a complete look in one `.theme.json` file: named colours with a note on where each one goes, text styles with their fonts, roles (background, foreground, body text, accent, chart series), a motion personality, a list of things the theme avoids and, in some, rules and a written guide. Starting a project in a theme gives it a designed palette and type in one step, and a different theme each time stops every piece looking alike.

A theme is a starting point. `BRIEF.md` still decides the idea, the motif, the composition and the hero objects; adjust the theme's colours or faces where the brief needs to.

## See the library

```bash
motionscript themes --json               # every theme: id, name, description, tags, colours, fonts, entrance, lastUsed
motionscript themes --tag finance --json # only those tagged finance (a mood, an energy or a use)
motionscript themes swiss-night --json   # one whole theme, as its file holds it
```

Each theme's `tags` are a `mood` list, an `energy` (`calm`, `steady` or `punchy`) and a `use` list (`explainer`, `pitch`, `data`, `poster`…). `lastUsed` says when it was last picked on this machine.

## Pick one

**With the person here:** show them looks before building.

1. Pick three themes that differ in mood and energy, and suit the subject. Not three dark ones, and not three that share a background.
2. Build the opening frame: the background, the hero object (or a stand-in) and the title. A bare starter scene shows only a ground and a title, which says little about a theme.
3. Run `motionscript still --theme a,b,c --at mid --json`. It renders the same frame under each theme into `out/theme-frames/<id>.png`.
4. Show the three PNGs side by side, name each theme in a few words, and wait for a pick.

**With nobody to ask** (an automated run, or the person said to go ahead): `init --theme auto` picks the least recently used theme. Add `--tag <use>` to keep it to themes that suit the subject. Say which theme you got in your last message.

Never pick a theme used in the last three pieces on this machine unless the person asks for it: `themes --json` shows `lastUsed`.

**The person's own theme:** if they give a `.theme.json` file (exported from the studio's Themes tab, or written by hand), pass its path: `init --theme ./acme.theme.json`. The CLI copies it into the project's `themes/` folder.

## Start the project in it

```bash
motionscript init <dir> --name "<Title>" --theme <id|auto|path> [--tag <t>] [--mode <m>] --json
```

- It compiles the theme into `video.json`'s `theme`: colours by name (`background`, `surface`, `ink`, `muted`, `primary`, `secondary`, `accent`, `rule`, `series-1`…) and text variants (`title`, `heading`, `body`, `label`, `figure`), and records `themeSource` (the theme's id, revision and mode) beside it.
- It writes `THEME.md`: the theme's guide, every colour and text style with its usage note, fonts, motion, `avoid` and rules. **Read `THEME.md` before you build.**
- It fetches the theme's fonts into `public/fonts/`. Offline, bundled faces stand in and the JSON lists them under `fallbacks`.
- It records the pick for `auto` and `lastUsed`.

For an existing project, `init` is not needed: read the theme with `themes <id> --json` and follow its usage notes.

## Use it

- **Colours by name.** Write `"fill": "primary"`, never a hex. `check` warns on a hex colour in a document with a theme, because a hex breaks when the theme changes. A component's fills name theme colours too (`Types.fill("surface")`). Follow each colour's `usage` note: an accent marked "one object at a time" is used once per frame.
- **Type by variant.** Give a text node `"variant": "title"` (or `heading`, `body`, `label`, `figure`) instead of a family, size and weight. Override one field only when the layout needs it.
- **Charts and kits follow the theme.** Chart plots, grids and series take `surface`, `rule` and `series-1…n` from the theme unless you set them. Leave them unset rather than copying the theme's hex in.
- **Motion from the theme.** `motion.entrance` is the default entrance, with `kind` and `seconds`. `motion.stagger` is the gap between parts, `motion.eases.enter`, `.exit` and `.move` are the eases, and `motion.overshoot` is the `back` ease's constant: write it as `{ "kind": "out", "args": { "type": "back", "overshoot": 1.3 } }`. The plain `"back"` family is 1.70158, about a 10 % overshoot; 1.3 is gentler, about 6 %. They sit inside the ranges in `motion.md`: a calm theme moves at the slow end, a punchy one at the fast end.
- **Respect `avoid` and `rules`.** `avoid` lists what breaks the look (`"neon"`, `"sans headlines"`, `"soft easing"`); `rules` are checked by `motionscript check`.
- **Vary the composition as well as the palette.** Two pieces in different themes with the hero centred under a centred title still look the same. Move the hero, change the scale, leave a different part of the frame empty.
