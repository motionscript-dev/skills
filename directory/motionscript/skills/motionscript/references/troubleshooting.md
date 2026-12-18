# Troubleshooting

Start with `motionscript doctor --json`. Each problem it reports carries a `fix` written for this machine's OS. Pass that fix on as it is, and run nothing that installs system software (`brew`, `apt`, `winget`, `sudo`, drivers) without the person's go-ahead.

## Running the CLI

- **Always the full command** from SKILL.md ("Running the CLI"): with `--prefix ~` and the exact release. A project's own packages and npm settings therefore never choose which CLI runs.
- **Which release:** the one SKILL.md names. It changes when the plugin updates.
- **The first run is slow.** npx downloads the CLI, the engine and the native renderer for this platform, then reuses them from npm's cache. Say so rather than retrying.
- **`ETARGET` / `No matching version`:** the person's npm cannot find that release. Check the network, or update the plugin.
- **`npx` is not found:** Node.js 20 or newer is missing, or was installed without npm. Ask the person to install it from nodejs.org.

## The machine

- **GPU:** rendering uses wgpu natively: Metal on macOS, Vulkan or DirectX on Windows and Linux.
  - A Linux machine with no GPU can use the software adapter (lavapipe, Mesa's Vulkan driver), and Windows has WARP.
  - macOS has no software adapter, so a Mac session without GPU access (some CI runners and remote shells) cannot render. Say so and stop.
- **ffmpeg** encodes video and decodes video clips and audio. Stills don't need it, but `render` and any video fill do. doctor finds it and checks ffprobe and the encoders. If it is missing, pass on doctor's fix, or ffmpeg.org's download page, and ask first.
- **Linux audio** needs libpipewire for mixing sound into a render. Stills work without it. doctor names the package.

## `check` issues

| Issue | What to do |
| --- | --- |
| Unknown node type | A typo, or a type no kit provides. Pick one from `nodes --json`. |
| Unknown command or argument for a type | Read `nodes <type> --json`. Arguments a command does not list are dropped. |
| `to` / `set` used | Replace it with the named command for that value (SKILL.md, Rules). If none exists, say so and keep it. |
| Missing asset | Put the file in `public/` or fix the `src`, which is relative to `public/`. Never fetch media the person did not supply. |
| Undeclared font | `motionscript fonts --json` lists what is declared. Add a Google Fonts family with `motionscript fonts add "<Family>" --json`, use Inter or JetBrains Mono (bundled), or put the person's files in `public/fonts/`. Don't substitute a family you assume is installed: the engine never uses system fonts. |
| Italic with no italic face, or "X Italic" used as a family | Name the family and set `fontStyle: "italic"`. Add the italic faces with `fonts add "<Family>"`; the bundled fonts have none. |
| `path` data larger than its box | `path` data is a unit box, −0.5 to 0.5, y down. Divide pixel coordinates by the shape's size, subtract 0.5, and set `width`/`height` in pixels (`references/document.md`, Paths). |
| No map data for a map node | The CLI's geography data was not found. Update the plugin, or put the data files in `public/geo/v1/`. Without them every globe and map draws nothing. |
| Expression in command `args` | Expressions live in props. Drive a variable with `variableTo` and bind the prop to it. |
| Parent missing, parent cycle, duplicate id or key | Every `parentId` names an existing row, ids are unique per clip, and each `key` is unique per clip. |
| Track without `duration` | Every track needs one. Keep a composition's own `duration` equal to it. |

## Stills look wrong

- **Nothing shows:**
  - Text needs a `fill`, and a shape needs a `fill` or a `stroke`.
  - Something starting at `opacity: 0` needs a `fadeTo`.
  - A node is visible only between its `startAt` and `endAt`, inside its parent's span.
- **Off screen, or moving the wrong way:** `y` points **up** from the parent's centre. Inside axes, `x`/`y` are graph units, not pixels.
- **Everything moves at once:** commands that share an `at` run together. Sequence them with `at = previous at + duration`.
- **A move snaps instead of easing:** the command has no `duration`, or the prop is not one a tween can interpolate (strings and booleans switch at the end).
- **3D surfaces flicker in stripes:** two faces touch. Inset one, or lift it by the camera distance ÷ 2000.
- **A path covers the frame, or is nowhere:** its data is in pixels, not the unit box (`check` warns).
- **A globe or map is blank:** no map data (`check` warns). A transparent `fill` (the ocean) is fine; the land, coast and borders still draw.
- **Italic text comes out upright:** no italic face of that family is declared (`check` warns).
- **A `line3d` inside `axes3d` points the wrong way or keeps its length on `rangeTo`:** its points are scene units on scene axes. Use `vectorArrow3d` or a straight `curvePlot3d` (`references/document.md`, 3D).
- **A short's text sits under the platform's buttons:** it is outside the safe area. Build the frame around the safe-area rect (`references/craft.md`).
- **A chart or kit node draws as a bare rectangle (code mode):** the project holds two copies of `@motionscript/core`. Reinstall so every `@motionscript/*` package is the same version.

## The app

- **`open` finds no editor:** the app is not installed. Stay headless.
- **"Sign in or open a workspace in Motionscript first":** the app is running but not `ready`. Ask the person to do that, then run `open` again.
- **A plan limit or a refused node type:** pass on the app's message. Don't work around it.
- **The workspace holds several copies of one project:** older releases imported a new copy on every `open`. Follow "Cleaning up duplicates" in `references/studio.md`.
- **`open` warns that the editor imported a copy instead of updating:** the app is older than this CLI. Ask the person to update the app; until then each `open` is a new project.
- **`open` refuses with `NOT_LINKED` or `LINK_GONE`:** it imported nothing. Follow "`open` refusals" in `references/commands.md`.
- **`pull` says the editor cannot export:** the app is older than this CLI. Ask the person to update it.
- **`pull` refuses because another project is open:** ask the person to open the linked project in the app, or pass `--project <id>` for the one they mean.
- **A scene tool or `screenshot` fails:** its error names the cause (nothing open, the renderer did not start, still loading, a node name that matches more than one node). Pass it on, or fix the input, rather than retrying the same call.
- **A scene write is refused until you hold the scene:** `scene_checkout` it first. If someone else holds it, the error names them: work in another scene or ask.
- **No `mcp__motionscript-studio-scene__…` tools:** this plugin does not start them. The person connects them from the app's Settings → Agents, with the app running, then starts a new session or reconnects in `/mcp`. Until then, use the folder route.
