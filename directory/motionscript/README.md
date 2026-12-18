# Motionscript for Claude Code

This plugin teaches Claude to make motion graphics and videos with [Motionscript](https://motionscript.dev): explainers, title cards, animated diagrams, charts, math and code animations, and vertical shorts. Ask Claude to "build this with motionscript". It writes the video as a JSON document, checks it, looks at stills, and renders an mp4, with no GUI.

## What it runs

The plugin is one skill, in Markdown. It has no scripts, hooks or MCP servers.

To check, draw and render a video, Claude runs the Motionscript CLI through `npx`. It comes from npm as [`@motionscript/cli`](https://www.npmjs.com/package/@motionscript/cli), at the exact release the skill names, and downloads on first use. The CLI and its engine are open source (Apache-2.0): [motionscript-dev/motionscript](https://github.com/motionscript-dev/motionscript).

## What you need

- Node.js 20 or newer, from [nodejs.org](https://nodejs.org).
- A GPU, or a software adapter on Linux or Windows.
- [ffmpeg](https://ffmpeg.org/download.html) to render video. Stills don't need it.

`motionscript doctor` checks all three. Claude passes on its fixes and asks before installing anything.

## With the Motionscript app

The [Motionscript app](https://motionscript.dev) is a desktop editor, and it is optional. Claude can hand a finished project to it, and bring your edits back. To have Claude work live in the open app, connect the app's tools from its Settings → Agents.

## Safety

A Motionscript project can hold code: its `components/`, and `src/` in TypeScript projects. That code runs when the project is checked or rendered. The skill tells Claude to read a project it did not write before running anything on it.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
