# Motionscript for Claude Code

This plugin teaches Claude to make motion graphics and videos with [Motionscript](https://motionscript.dev): explainers, title cards, animated diagrams, charts, math and code animations, and vertical shorts. Ask Claude to "build this with motionscript". It writes the video as a JSON document, checks it, looks at stills, and renders an mp4, with no GUI.

## Try it

- "Make a 20-second explainer of the Pythagorean theorem with Motionscript, and render it to mp4."
- "Turn this data into a 10-second animated bar chart with Motionscript: 2023, 12; 2024, 19; 2025, 31. Render it to mp4."
- "Make a vertical 1080x1920 title card with Motionscript that says 'Lesson 3: Gravity', five seconds long, and show me a still first."

## What it runs

The plugin is one skill, in Markdown. It has no scripts, hooks or MCP servers.

To check, draw and render a video, Claude runs the Motionscript CLI through `npx`. It comes from npm as [`@motionscript/cli`](https://www.npmjs.com/package/@motionscript/cli), at the exact release the skill names, and downloads on first use. The CLI and its engine are open source (Apache-2.0): [motionscript-dev/motionscript](https://github.com/motionscript-dev/motionscript).

## What you need

- Node.js 20 or newer, from [nodejs.org](https://nodejs.org).
- A GPU, or a software adapter on Linux or Windows.
- [ffmpeg](https://ffmpeg.org/download.html) to render video. Stills don't need it.

`motionscript doctor` checks all three. Claude passes on its fixes and asks before installing anything.

## What it reads and sends

The plugin works on the files of your video project, on your computer. It does not ask for personal data, and the CLI has no telemetry. It reaches other services only for this:

- **npm:** downloads the CLI and its engine. A TypeScript project, made only when you ask for one, also installs its packages from npm.
- **Google Fonts:** when a video uses a Google font, sends the font's name and downloads its files.
- **Web addresses in a video:** if a video names an image, clip or sound by its web address, downloads it from there.
- **The Motionscript app, if you use it:** a project goes to the app on your own computer. If the workspace open there is a cloud workspace, the app stores the project with Motionscript until you delete it (deleted items are purged after 30 days). A local workspace stays on your computer. See the [privacy policy](https://motionscript.dev/legal/privacy).

## With the Motionscript app

The [Motionscript app](https://motionscript.dev) is a desktop editor, and it is optional. Claude can hand a finished project to it, and bring your edits back. To have Claude work live in the open app, connect the app's tools from its Settings → Agents.

## Safety

A Motionscript project can hold code: its `components/`, and `src/` in TypeScript projects. That code runs when the project is checked or rendered. The skill tells Claude to read a project it did not write before running anything on it.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
