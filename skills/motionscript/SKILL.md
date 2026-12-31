---
name: motionscript
description: Make motion graphics and videos with Motionscript, live in the Motionscript app when it is running or headlessly with the motionscript CLI, which renders them to mp4. Covers explainers, title cards, animated diagrams, charts, math and code animations, realistic 3D models built from photos, UI demos from real React, shadcn and Tailwind code, vertical shorts and decks. Use when someone asks to build something "with motionscript", wants an animation, a motion graphic, an explainer, a title card or a video made, or asks to render one. Also use for a still or a clip inside an artifact, design or slide deck you are making, for a quick visual experiment, and when the Motionscript app or editor comes up.
---

**Running the CLI:** every `motionscript <command>` here means `node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs" <command>`, run from the project folder. Outside Claude Code, `${CLAUDE_SKILL_DIR}` is the folder this file is in. Never run `npx motionscript`, `npx @motionscript/cli` or a `motionscript` binary from the project: the launcher picks the CLI release and keeps the project's npm settings out of it (`references/troubleshooting.md`). Always pass `--json`. Stdout is then one JSON value, and progress goes to stderr.

**Work in few, full steps.** Every tool call re-reads the whole conversation, so the number of calls drives the cost more than their size.
- Chain the commands of one step in one call: `check --json && filmstrip --json`, or `nodes text --json && nodes barChart --json`.
- Ask `nodes` only for the types you will use, once each.
- Read a reference section by section (`document.md` has a heading per topic), and never read one twice.
- Read each image once. Prefer one filmstrip sheet to several stills.
- Write `video.json` whole, or with a small generator script for repetitive parts, not node by node.

# Motionscript

Motionscript is an open-source motion design engine. A video is data: `video.json`, a project document whose tracks hold clips. Each clip is a tree of nodes, where a node's props are its starting state, plus commands placed at times that animate them. A frame is a pure function of its time, so every render is identical. The CLI downloads the engine on first use. It checks the document, draws stills and renders the video on the GPU, with no browser and no `npm install` in the project. It includes node types for charts, code, math, geography and biology.

The Motionscript app is the desktop editor for the same documents. It is optional and not open source. While it runs, you work in it live through its scene tools, one scene at a time, while the person watches. The CLI can also hand it a project folder, keep that project up to date, and bring the person's edits back.

## Step 0: doctor, where it ends up, then the route

Run `motionscript doctor --json` once, before anything else. It reports Node, the GPU, ffmpeg and the editors it knows about: for each, whether it is installed, running and `ready`, and the `workspace` it has open. For each problem it gives an exact `fix`. ffmpeg, GPU drivers and system libraries are the person's own install: tell them what is missing and pass on the fix, and ask before you run any install command. Stills need no ffmpeg. `render` does.

**Settle where the result goes before you build anything.** Building first and finding out afterwards that the app can't take it means building twice, and every extra import is another project in the person's workspace.
- When an editor is installed or running and the request doesn't say where the result goes, ask once, up front: in the Motionscript app (in which workspace), or as files or an mp4 here.
- When it goes in the app, the workspace must be open there first. `doctor` or `motionscript editors --json` shows the `workspace` each running editor has open. If none has the one the person named (a name, or a workspace folder such as `C:\Users\…\Workspace`), ask them to open it, and check again before you build.
- Two copies of the app can run at once (a release and a development build). Work in the one that has the workspace open, and pass `--editor <id>` or `--workspace` to `open`.
- Then build once, in that place: live in that workspace, or a folder handed over with `motionscript open --workspace <name or folder> --json`.

| doctor shows | Route |
| --- | --- |
| The app running and `ready` | **Live in the app**, the default for anything that should end up there (the live loop below). Find an existing design with `project_list` and `project_open`, or, when none matches, make one with `project_create`. No folder and no `open`. |
| The app running, not `ready` | Ask the person to sign in and open the workspace it belongs in, and wait for `ready` before building anything. Then work live. |
| The app installed, not running | Ask whether it should end up in the app. If so, the folder route, handed over once with `motionscript open --workspace …`, which launches the app (and refuses if another workspace opens). If not, the folder route alone. |
| No editor | The folder route, headless. End with one line saying the video can be edited further in the Motionscript app (motionscript.dev). |
| Any of these, when the person asks for files or an mp4 made here | The folder route, even with the app ready. |
| The visual is for your own artifact, design or deck, or a test of an idea | A scratch project (below). Never `open` it. |

With this plugin, the scene tools are named `mcp__plugin_motionscript_motionscript-studio-scene__*`. If the person added them by hand, they are `mcp__motionscript-studio-scene__*`. Read `references/studio.md` before the first scene tool, `open` or `pull`.

## One project per piece of work

- **A request and its follow-ups are one project:** one design in the app, or one folder and at most one project it is linked to. A change of direction ("make it a short", "now a presentation", "turn the deck into a video") is an edit to that project. Never `project_create`, `init` or `open --new` a second one unless the person asks for a separate copy.
- **Pick the kind when you create it.** In the app a design keeps the kind it was created as: `project_create` with `video`, `presentation` for a deck, or `still` for a drawing. If the person later needs another kind, say so and ask before making a second design. On the folder route a deck is the same `video.json`, with a track per slide (`references/craft.md`).
- **`open` remembers its project** in `.motionscript/editor.json` beside the document and updates it in place. If the person edited in the app since the last `open`, run `pull` first, or `open` replaces their edits (`references/studio.md`, "Keeping a folder and the app in step").
- **Renaming the document, adding scenes or rebuilding it is still the same project.** Run `open` again; it updates that project. If `open` refuses (`NOT_LINKED`, `LINK_GONE`, `WRONG_WORKSPACE`, `NOT_READY`), stop and ask the person. Never answer a refusal with `--new` on your own.
- **Components travel with `open`.** A project folder's `components/` become the project's modules in the app. Don't also write them by hand with the library tools.
- **Duplicates already in the app** (from older `open`s): list them with `project_list` and ask which to keep before deleting any (`references/studio.md`).

- **Another language is a copy, on purpose.** To translate a document, follow the `translate` skill beside this one (`../translate/SKILL.md`).

## Scratch projects: your own visuals and experiments

- **When:** a still or a clip for an artifact, design or slide deck you are making, or a quick test of an idea (does the layout fit, which palette reads, how long a move feels) before it goes into the real project.
- **Where:** `<home>/.motionscript/scratch/<short-name>`, where `<home>` is the person's home folder (`MOTIONSCRIPT_HOME` moves `<home>/.motionscript`). Run `motionscript init "<that folder>" --name "<Title>" --json`, then pass `--cwd "<that folder>"` to every command.
- **Never `open` a scratch project,** and never put one in the person's folders. Delete its folder once the visual is delivered or the idea is settled.
- **Embedding a still or a clip in a page:** `references/visuals.md`.

## Live loop: in the app

1. **Brief.** As in the folder loop below, but in your reply when there is no folder (`references/brief.md`). While the design is empty, `project_get` lists the built-in `themes`. Once a design is open, call `theme_get` and use its theme as a guide: read it, look at a plate or two with `theme_plate`, and take the background, type and main colours from it by name. The picture comes first: give a subject its own colours, material and light where the theme's style doesn't suit it, and add what a flat scene lacks (`references/themes.md`).
2. **Design.** `project_get` says what is open. Find an existing design with `project_list`, then `project_open`; a design that is not on screen loads in a hidden window and the person's screen does not change, so work on it without asking to switch. Only when nothing matches, make one with `project_create({ kind, name, size? })`. A new video has no scenes: start with its storyboard (next step), or with `scene_create` when there is to be none.
3. **Storyboard, then ask.** For a new video, write the plan with `storyboard_set` before building: a beat for every distinct moment, each one card with what is said, seen and heard and its own picture, so the cards alone show how the video plays out. Each picture is a style frame, close to the finished shot with less detail, never a bare sketch: the real background, the theme's or subject's colours, light and shading, the type that will be on screen, and the subject drawn with the parts it is known by (once, in `parts`, then placed on each card). Look at them with `storyboard_get({ look: true })` and fix what is off. Scenes are structure, not moments: start another only where a large number of objects go and others replace them, so several cards share a scene and a short clip is usually one. Past a minute or so, group the beats into named sections with each beat's `section` (`Opening`, `How it works`, `Recap`). Then stop, say how the video goes and how it will look, and that it is in the app's Storyboard tab, and build only once the person agrees. Skip it when they want no storyboard, or the piece is one short picture. Later, `project_get` says `hasStoryboard` when there is one: read it with `storyboard_get` before changing a scene, build to the look its cards show, and keep the two the same.
4. **Vocabulary.** `node_types` lists the types and their commands. Never guess a prop or command name. Before you make an object yourself, look for it in the Library kits with `kit_search` (Rules).
5. **One scene at a time:** `scene_checkout` (a scene from `scene_create` is yours already), build it, read its `filmstrip` and fix what it shows, then `scene_checkin`, which sets the scene's card to the moment its picture is complete. Then the next scene.
6. **No render.** The person exports from the app. Render only on the folder route, when asked.

Decks, drawings, checkouts and the person's edits: `references/studio.md`, "Live in the app".

## Folder loop

1. **Brief.** For a new piece, write `BRIEF.md` first: the idea, the look, the hero objects and the shots (`references/brief.md`).
2. **Start in a theme.** Run `motionscript init <dir> --name "<Title>" --theme <id|auto|path> --json`. Add `--size 1080x1920` for a short, and `--fps 30` unless asked otherwise. It writes `video.json` with the theme compiled in, `THEME.md` (read it first), `themes/<id>/` with its picture sheet and finished scenes, `public/` with its fonts, and `.gitignore`. Look at the sheet for the feel to aim at. It is a guide, not a limit.
   - **With the person here,** show the picture sheets of 2–3 themes that suit the subject (`themes --json` gives each one's `sheet`) and let them pick (`references/themes.md`).
   - **With nobody to ask,** look at the sheets and choose the one that suits the subject, or use `--theme auto` for one not used recently.
   - **For an existing project,** read `video.json` first, plus `components/` and `src/` if it has them (Safety). If the folder has `.motionscript/editor.json`, it is linked to a project in the app: read "Keeping a folder and the app in step" in `references/studio.md` before changing it.
3. **Components for the hero objects.** For the objects in the brief's cast that no built-in type already is, search the Library kits once, one argument each: `motionscript kits "truss bridge" "river" --json`. A part that fits comes in with `motionscript add <kit>/<part>` (Rules, and `references/components.md`, "Look in the Library kits first"). For each of the others that moves or changes, run `motionscript init --component "<Name>" --json` and draw it in `components/<slug>/` (`references/components.md`). Nothing is installed; the CLI compiles them.
4. **Vocabulary.** `motionscript nodes --json` lists the node types, your components included, and their commands. Before you use a type, run `motionscript nodes <type> --json` for its fields, defaults and commands. Never guess a prop or command name.
5. **Write `video.json`.** The format and a full example are in `references/document.md`. Copy the closest plate's nodes and commands to start each shot. Start shapes, charts, stages and solids from a style by `variant` and name theme colours and text variants, then depart from them where the subject or the scene needs it (`references/themes.md`). Media and fonts go in `public/`. `motionscript fonts add "<Family>" --json` downloads a Google Fonts family, italics included.
6. **Check.** Run `motionscript check --json` and apply each issue's `fix`, layout warnings included. Repeat until it reports nothing you haven't decided to keep.
7. **Review the motion.** Run `motionscript check --motion --json && motionscript filmstrip --json` and read every sheet. Write `REVIEW.md` with frame numbers, fix the worst three problems, and look again, at most three rounds (`references/review.md`). Use `still --at <time> --scale 1` for fine detail.
8. **Render.** Run `motionscript render --json` only when the person asked for the file or approved the frames. It writes `out/<name>.mp4`. Say where the file is.
9. **Hand over** with `motionscript open --json` when the route says so, and again after each later round of changes.

Commands and flags: `references/commands.md`.

## Rules

- **The person's UI is imported, never redrawn.** A component, a page, a link or a running app goes in with `ui_import` (live) or `motionscript import` (folder), which gives exact layers and their real motion (`references/ui.md`).
- **Hero objects are components.** An object the piece is about, that moves, changes or recurs, is a component with named commands, not a pile of shapes moved one by one. Built-in shapes are for backgrounds, dividers and one-off decoration (`references/components.md`).
- **Look in the Library kits before you make an object.** Motionscript hosts finished parts, free to use and change. Search once, for all the objects the piece needs, then decide for each:
  - the same object, in a look that suits the piece or can be repainted: use it, in the project's colours;
  - the right object without a move or a detail it needs: add it and change the copy's code;
  - another object, the wrong look, or the person's own product: make it yourself. A near miss is worse than your own.

  Don't search for text, charts, maps or decoration. Say in one sentence which part you used, without asking first. If the person wants it drawn new, draw it.
- **A 3D subject is a 3D stage, not a shader.** Build an object or a place the camera could circle (a tank, a product, a building, a planet, a room) as a `canvas3d`. Fill it with 3D nodes and `component3d`s, light it with the stage's `lights` and `environment`, and move it with its camera. Don't paint a whole 3D scene as one flat shader fill: it can't be orbited, relit or edited in the app. A shader is right as a material on a 3D mesh (water, glass), as a sky or environment, as a full-frame effect with no 3D form, or when the person asks for one.
- **A realistic 3D thing is measured, not guessed.** From photos: solve the cameras, build rough, `compare`, correct the largest errors, judge a face beside its photo, take an uneven surface from the photos with `form`, then lay them on with `wrap` (`references/3d/from-photos.md`). Without photos: look up its real sizes first.
- **Props are the starting state.** A command changes a node from its `at` on and states only what it changes. Everything else carries forward.
- **Animate with the command that names the change.** That means `moveTo`, `fadeTo`, `scaleTo`, `rotateTo`, `layoutTo`, `progressTo`, `fillTo`, `strokeTo`, `effectTo`, `countTo`, `append`, or a kit node's own command (`morphTo`, `rangeTo`, `writeTo`…). Never use `to` or `set`: they are the person's escape hatch in the app, and `check` warns on them. If no named command writes a value, say so rather than reach for one.
- **One thing at a time.** Each frame shows one idea and one picture, with at most one short sentence of text (about eight words) set large. Add no captions, labels or footers beside it. Narration explains, the frame shows.
- **Snappy and connected, then hold to read.** Entrances take 0.3–0.5 s with a little overshoot (or at the pace the theme's `THEME.md` sets), and the parts of one picture overlap, each starting 0.06–0.12 s after the last. Once the sentence lands, hold it long enough to read (1 s plus 0.25 s a word, at least 1.5 s) while one small thing stays alive. Carry an object, a camera move or a shape across every cut, never a flat colour wipe (`references/motion.md`).
- **As few tracks (scenes) as you can.** Start a new one only when most of what is on screen is cleared away and mostly new nodes replace it, never for meaning or tidiness: the next point is a later beat on the same clip. A clip of up to about 30 seconds is usually one track; a minute or two is two to four.
- **Format first.** Ask where it will be watched if nobody said. A YouTube Shorts or TikTok short is 1080×1920 with a safe area: by default the top 250 px, the bottom 380 px and the right 180 px stay clear. Use the person's own margins when they give them, and build the frame around a safe-area rect so the margins live in one place (`references/craft.md`, "Safe area").
- **Cut before shrinking.** If it does not fit, leave a point out. Never make the type smaller or the frame fuller.
- **Build what was asked.** Add no voiceover, music or extra format unless the request calls for one.

The full craft rules and timing arithmetic are in `references/craft.md`.

## Safety

- **Projects run their own code.** Every `check`, `nodes`, `still`, `filmstrip` and `render` compiles and runs a project's `components/`, and in code mode its `src/`. Before running anything on a project you did not write here (cloned, downloaded or sent to the person), read everything under `components/` and `src/`, and `package.json` if it has one. Say what it does, and stop if anything reaches the network, the shell or files outside the project.
- **Code mode is for TypeScript projects.** `init --code` runs `npm install` in the project. Use it only when the person wants the project as a TypeScript package; components never need it.
- **System packages are the person's.** Never run `sudo` or a package manager on your own. Pass on doctor's fix and ask first.
- **`open` writes to the person's app.** The first `open` imports a project, and plan limits apply. Later ones replace that project's scenes with the file. `pull` before opening over edits the person made in the app, and use `--new` only when they ask for a copy.
- **The person's edits win.** When a scene tool's result, an error included, carries `personEdits`, the person changed a scene you hold: keep their change and re-read what it touched before editing it. If it conflicts with what you were doing, ask one short question and stop. Pass `rewind` `force: true` only when the person asks.
- **Deleting a project in the app is the person's call.** Ask, naming the project, before `project_delete`.

## What to read

| For | Read |
| --- | --- |
| `video.json`: tracks, nodes, commands, easing, variables, theme, assets, fonts, paths, 3D, the kits' parts | `references/document.md` |
| Every CLI command, its flags and its JSON | `references/commands.md` |
| Writing `BRIEF.md`: the idea, the look, the hero objects, the shots, and the defaults to avoid | `references/brief.md` |
| Themes: choosing by the picture sheet, copying a plate, styles, finishes, colours and text by name, a theme of your own | `references/themes.md` |
| Their UI in the video: React, shadcn, Tailwind, HTML or a running app, with clicks and typing on camera | `references/ui.md` |
| Library kits, and writing a component: when, the design rules, a worked example, traps, and the drawing API | `references/components.md` |
| A 3D model from one or more photos: marking points, `camera`, `compare`, `form`, `wrap` | `references/3d/from-photos.md`, then one of the next two |
| Modeling a building, product, piece of furniture or vessel | `references/3d/modeling.md` |
| Sculpting an animal, figure, statue, bone, rock or plant | `references/3d/sculpting.md` |
| 3D materials: metal, glass, stone, wrinkled hide, bark, scanned sets, and the check for "looks like plastic" | `references/3d/materials.md` |
| 3D light and camera: whole rigs for a product, a portrait, a building by day or evening, a room | `references/3d/light.md` |
| Reviewing the motion: layout warnings, the filmstrip, `REVIEW.md` | `references/review.md` |
| Timing, layout, text, safe area and format rules for a video, a short or a deck | `references/craft.md` |
| Entrance and move timings, eases, overlap, reading holds and cuts that carry across | `references/motion.md` |
| Working live in the app: designs, scenes and checkouts, decks, drawings, the person's edits, assets, the library tools; handing it a folder and keeping it in step | `references/studio.md` |
| Stills and clips inside your own artifacts, designs and slides | `references/visuals.md` |
| doctor fixes, GPU and ffmpeg, npx, fonts, failed checks | `references/troubleshooting.md` |
