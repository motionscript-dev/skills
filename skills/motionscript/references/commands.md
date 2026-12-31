# The motionscript CLI

Run every command through the launcher (SKILL.md, "Running the CLI"), from the project folder, with `--json`. Stdout is then one JSON value, and progress and warnings go to stderr. Every command also takes `--cwd <dir>`. The launcher adds it for you, so pass it only to work on another folder. Relative paths in arguments are read against that folder.

Read the JSON, not only the exit code: a `check` with warnings succeeds, and the warnings still matter. `NOT COMPLETE` with exit code 3 means that a picture was written without some object or image: mend that first.

| Command | Does |
| --- | --- |
| `doctor [--verbose]` | Checks Node, the GPU adapter, ffmpeg and ffprobe with their encoders, and on Linux PipeWire. Reports the project's mode and the editors registered on this machine. With `--json` it is a summary: versions, each problem with its `fix`, and the editors (`id`, `installed`, `running`, `ready`, and the `workspace` open in each). `--verbose` gives every probe in full. |
| `init [dir] [--size 1920x1080\|short\|square] [--fps 30] [--name "Title"] [--theme <id\|auto\|path>] [--tag <t>] [--code]` | Writes `video.json` (a one-track project with `formatVersion`), `public/` and `.gitignore`. `--theme` starts it in a theme from the library or a `.theme.json` path: the compiled theme into `theme`, a `themeSource` reference, `THEME.md` with its guide and every name's use, its picture sheet and plates into `themes/<id>/`, and its fonts fetched into `public/fonts/` (bundled faces stand in offline, listed under `fallbacks`). `auto` picks the least recently used theme, among those tagged `--tag` if given. `--code` also writes `package.json` pinned to this CLI's version and `src/project.ts`, and runs `npm install` (see Project modes). |
| `init --component "<Name>" [--3d]` | Starts `components/<slug>/node.tsx` in the project: a key, one state, one named command and a render, or with `--3d` a lit 3D one for a `canvas3d`. Replies `{ component: { slug, key, file } }`. |
| `nodes [type] [--all]` | Lists every node type the project can use, with its commands and its `origin` (`"components/<slug>"` for the project's own). With a type, lists the props (kind and default) and commands that type adds to its `base` (`node2d`, `node3d` or `audio`). `nodes base` lists the shared ones once: position, size, scale, rotation, opacity, pivot, effects, layout, and `moveTo`, `fadeTo`, `scaleTo` and the rest. `--all` lists everything for one type. |
| `kits ["<object>"…]` | Searches the Library kits, one list per argument: `{ results: [{ find, parts: [{ id, name, line, look, goodFor, notFor, commands, picture, alreadyHere }] }] }`. With no argument, every kit and its parts. |
| `kits <kit>/<part>` | One part: its props and commands as `nodes <type>` gives them, and the `camera` that shows a 3D one whole; for a material, look or curve its `value` and its `use`. Leaves the project alone. |
| `add <kit>/<part>…` | Copies parts in: a component to `components/<kit>/<part>/`, a material, look or curve to `components/<kit>/<part>.json` (put its value into the document), a file to `public/kits/<kit>/`. `add <kit>` copies the whole kit. Replies `{ added: [{ id, type, path, use, src, camera, alreadyHere, older }] }`. An address (`github:owner/repo`, `https://…/kit.json`) is a kit Motionscript has not checked: `references/components.md`. |
| `update [kit]… [--yes]` | Shows what a newer version of the copied kits changes, file by file; `--yes` replaces what nobody edited here. |
| `kit check [dir] [--pack]` | Checks a kit the person is making to give away, and draws every part. |
| `check [file] [--no-layout]` | Validates the document against the node registry, and compiles and lints `components/`. Also reports missing `public/` files, undeclared fonts, italic text with no italic face, `path` data written in pixels, a `moveTo` path in unit-box units, an alignment that isn't one of the nine, hex colours in a themed document, what breaks the theme's rules (a shape or solid with no style, or with its own corners, lines, finish or materials), maps and molecules whose data is not there, and `to`/`set` commands. Then it checks where nodes land once each command settles: off the frame, too near the edge, text on text, text spilling out of its box (`references/review.md`). Each issue is `{ severity, path, message, fix }`, where `path` points into the JSON or names a component file. |
| `still [file] --at <list> [--out out/stills] [--scale 0.5] [--samples 64]` | Validates, then renders one PNG per moment and prints the paths. `--samples` averages that many passes: soft shadows and blur out of focus come out smooth. Read `messages` too: a part that could not be built is left out of the picture and named there. |
| `still [file] --theme a,b,c [--at mid]` | Renders the same frame under each theme (ids or paths) into `out/theme-frames/<id>.png`, to compare looks on your own scene. |
| `filmstrip [file] [--every 0.5] [--from 2s] [--to 6s] [--scale 0.2] [--cols 4] [--out out/filmstrip]` | Contact sheets of the timeline: a frame every `--every` seconds, each track's first and last frame and each command's settled frame, labelled with frame and time, six rows to a sheet. `--json` replies `{ sheets: [{ file, cells: [{ frame, time, track, reason, x, y, w, h }] }], fps, totalFrames }`. |
| `review [file] [--component <key>] [--node a,b] [--hide a,b] [--real] [--target x,y,z --span <m>]` | A 3D model from six sides in plain clay, and its wireframe, on one sheet, with its size. `--component` needs no document. `--real` keeps its own materials, `--target` with `--span` is a close-up. |
| `camera <points.json>` | The cameras 1 to 6 photos were taken from, and the places of the points marked in them. Writes `<name>.camera.json` (`references/3d/from-photos.md`). |
| `camera <photo> --region x,y,w,h` | That part of the photo, enlarged under a grid of its pixels, to mark points by; `"door:x,y,w,h sill:x,y,w,h"` puts several on one sheet. `camera <points.json> --photo <name> --region …` draws the marks in. |
| `compare [file] --camera <points.camera.json>` | The model over each photo, the overlap, and what to change, biggest first. `--out` is a folder. For one photo without solved cameras: `--reference <photo> --mask <picture or outline>`. |
| `form --camera <points.camera.json> --start <component or .glb> [--detail x0,y0,z0,x1,y1,z1]` | The fine form of an uneven thing, finer still inside the `--detail` box, measured from photos 15 to 30 degrees apart: `public/forms/<name>.glb` and the corrected cameras (`references/3d/from-photos.md`). Minutes. |
| `wrap [file] --camera <points.camera.json>` | The photos laid on the finished model: a picture in `public/wraps/`, and the lines to paste. `--only`, `--skip` name parts, `--light 0` or `1` how much of the photos' light to take out, `--out` a sheet to check (`references/3d/from-photos.md`). |
| `themes [id] [--tag <t>]` | The built-in themes: `{ themes: [{ id, name, description, tags, colors, fonts, entrance, finishes, sheet, lastUsed }] }`, where `sheet` is a picture to read. With an id or a path: the guide, plates, styles, finishes, colours and text styles with their use, motion, `avoid` and rules; `--all` gives the theme file whole. |
| `themes <id> --plate <plate>` | One finished scene of the theme, as a document to copy from, with its picture. |
| `themes sheet <id\|path> [--out file]` | Draws a theme's picture sheet. For a theme of the project's own it goes into `themes/<id>/`. |
| `render [file] [--out out/<name>.mp4] [--codec] [--quality high\|standard] [--scale] [--samples 16]` | Validates, then renders the video. Needs ffmpeg. `--samples` averages several draws of a frame, more than its scenes ask for, and takes that much longer. Motion blur is not a flag: scenes set `motionBlur` ([document.md](document.md)). |
| `fonts` | Lists the font faces a render can use (`{ faces }`): the bundled ones and those in `public/fonts/`, each with its family, weight and slant. |
| `fonts add "<Family>"…` | Downloads a Google Fonts family, every weight and italic it has, into `public/fonts/` and replies `{ publicDir, added }`. Google Fonts families are open licensed, most under the SIL OFL. |
| `editors` | Lists registered editors: whether each is running, and when it is, its `/status` (`ready`, `workspace` as `{ id, name }`, `project`, `features`). |
| `open [file] [--workspace <name\|id\|folder>] [--into <projectId>] [--new]` | Hands a project folder to the editor (the folder route; with the app running and `ready`, work in it live instead). The first time it imports a new project and records it in `.motionscript/editor.json`; later it updates that project in place. Replies `{ projectId, name, updated }`. `--workspace` imports only into an editor with that workspace open. `--into` updates the project it names (its `projectId` or `documentId` from `project_list`), `--new` imports a copy. It never imports a copy on its own: see "`open` refusals". If an editor is installed but not running, it launches it and waits up to 60 s. |
| `pull [file] [--project <projectId>]` | Writes the project open in the editor back to the document, with the media it uses in `public/`, and replies `{ projectId, name, files, missingFonts, backup }`. Refuses unless the open project is the linked one or `--project`. The file it replaced is kept in `.motionscript/<name>.before-pull.json`. |
| `mcp --surface scene\|library` | A stdio MCP server that relays to the running editor's tools. The plugin starts it, so you never run it yourself. |

`file` defaults to `video.json` in the project folder.

## `--at`: which frames `still` draws

A comma-separated list:

- `first`, `mid` and `last` (with no `--at`, `still` draws all three).
- A time: `2.5s` or `2.5`.
- A **whole number, which is a frame index**: `--at 3` is frame 3, not 3 seconds. Always write seconds with `s`.

Pick the moments that matter: the first frame, each beat once its move has landed, and the last frame. Read every PNG it printed before you say it looks right.

## `render`

- **Output:** `mp4` (H.264 + AAC) by default. `--codec` picks another codec the container and the local ffmpeg can hold: `avc`, `hevc`, `av1` or `vp9`.
- **Quality:** `--quality high` raises the bitrate.
- **Draft:** `--scale 0.5` is a quick half-size preview.
- **Hardware:** frames are drawn at twice the output size and averaged down, and the machine's hardware encoder is used where it works.
- **Time:** a render takes a while. Tell the person it started, and report the output path when it ends.

## `open` refusals

A refusal imports nothing. Its JSON is `{ error: { code, message, fix, … } }`:

| `error.code` | Means | Then |
| --- | --- | --- |
| `NOT_LINKED` | The folder is linked to no project, and the editor already has some named like it. `candidates` lists each `id`, `name`, `kind` and `updatedAt`. | Ask the person which one this is, then `open --into <id>`, or `open --new` for a separate copy. |
| `LINK_GONE` | The linked project (`projectId`) is not in the editor's open workspace: deleted, or another workspace is open. | Tell the person, then open that workspace, `--into` another project, or `--new` on their say. |
| `NOT_READY` | The editor runs but nobody is signed in or no workspace is open. | Ask the person to do that, then `open` again. |
| `WRONG_WORKSPACE` | With `--workspace`: the editor has another workspace open (`workspace`). Nothing was imported. | Ask the person to open the right workspace, then `open` again. |
| `NO_EDITOR` | No editor is installed. | Stay headless. |

## Project modes

- **Document mode (the default):** a folder with `video.json`, `public/` and, optionally, `components/`. The CLI's own engine renders it with every built-in node, the chart, code, math and geography kits, and the project's components, which it compiles on every command (cached in `.motionscript/cache/`). Nothing is installed in the folder.
- **Code mode:** the folder's `package.json` depends on `@motionscript/server`, and `src/project.ts` exports the project's own nodes. The CLI then loads the engine and that entry from the project's `node_modules` and warns when the versions differ from its own. A code-mode project doesn't read `components/`: its node types are the ones `src/project.ts` exports. Use it only when the person wants a TypeScript package.

## Typical session (the folder route)

```bash
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" doctor --json
# for the app: ask which workspace, have it open there (doctor's editors[].workspace), then build
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" init hello --name "Hello" --theme auto --json
cd hello
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" init --component "Lighthouse" --json
# draw components/lighthouse/node.tsx
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" nodes lighthouse --json
# write video.json
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" check --json
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" filmstrip --json
# REVIEW.md, fix the worst three, look again
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" still --at 2.5s --scale 1 --json
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" render --json        # when asked or approved
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" open --workspace "Channel" --json   # when the route says so
# later rounds, after the person edited in the app:
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" pull --json          # app edits back into video.json
# edit, check, still, then
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" open --json          # updates the same project
```

## A scratch project

For your own visuals and experiments (SKILL.md, "Scratch projects"), init the folder by absolute path and name it with `--cwd` on every command:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" init "$HOME/.motionscript/scratch/hero" --size 1600x900 --fps 30 --name "Hero" --json
node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" still --at 2s --scale 1 --cwd "$HOME/.motionscript/scratch/hero" --json
```
