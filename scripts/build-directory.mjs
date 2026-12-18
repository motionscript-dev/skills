// Builds directory/motionscript, the plugin for Anthropic's plugin directory, from this repository's plugin.
// The directory refuses scripts and local MCP servers from organizations that are not Verified, so this
// copy has Markdown only: no launcher, no app relays, and the custom node docs as .md instead of .mdx.
// `--check` writes nothing and fails when the committed copy is out of date.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = fileURLToPath(new URL("../", import.meta.url));
export const OUT = join(repo, "directory", "motionscript");
/** Written by hand; everything else in OUT is generated. */
const BY_HAND = new Set(["README.md"]);
const SKILL = "skills/motionscript";
const LAUNCHER = 'node "${CLAUDE_SKILL_DIR}/scripts/cli.mjs"';

/**
 * What the launcher does, as one command: an exact release, and `--prefix ~` so npm takes packages and
 * settings from the home folder, never from the project. It runs in the project folder, so no `cd`.
 */
export const cliCommand = (version, command) =>
  `npx --prefix ~ --yes --package=@motionscript/cli@${version} -- motionscript ${command}`;

/** Whole lines that differ, found by how they start. Each must match exactly one line of its file. */
const lines = (version) => ({
  "SKILL.md": [
    [
      "**Running the CLI:**",
      `**Running the CLI:** every \`motionscript <command>\` here is short for this, run from the project folder:

\`\`\`bash
${cliCommand(version, "<command> --json")}
\`\`\`

Type it out in full each time, also after \`&&\`: there is no \`motionscript\` binary to call. Keep \`--prefix ~\` and the exact release: with them, nothing in a project decides which CLI runs. The first run downloads the CLI from npm (\`@motionscript/cli\`, open source): say so before you start it. Always pass \`--json\`. Stdout is then one JSON value, and progress goes to stderr.`,
    ],
    [
      "| The app running and `ready` |",
      `| The app running and \`ready\`, and you have its scene tools | **Live in the app**, the default for anything that should end up there (the live loop below). Find an existing design with \`project_list\` and \`project_open\`, or, when none matches, make one with \`project_create\`. No folder and no \`open\`. |
| The app running and \`ready\`, no scene tools | The folder route, handed over with \`motionscript open --workspace …\`. Say once that the app's Settings → Agents connects the scene tools, for working live next time. |`,
    ],
    [
      "With this plugin, the scene tools are named",
      "The scene tools are the app's own MCP servers, which the person connects once from the app's Settings → Agents. They are named `mcp__motionscript-studio-scene__*`. This plugin does not start them. Read `references/studio.md` before the first scene tool, `open` or `pull`.",
    ],
  ],
  "references/commands.md": [
    [
      "Run every command through the launcher",
      "Run every command as SKILL.md says (\"Running the CLI\"), from the project folder, with `--json`. Stdout is then one JSON value, and progress and warnings go to stderr. Every command also takes `--cwd <dir>`, to work on another folder. Relative paths in arguments are read against that folder.",
    ],
    ["| `mcp --surface", null],
    ["## Typical session", "## Typical session (the folder route)\n\nIn SKILL.md's short form: type each command out in full."],
  ],
  "references/studio.md": [
    ["Never read or edit these files yourself", "Never read or edit these files yourself: go through the CLI."],
    [
      "Use this whenever the app is running and `ready`,",
      "Use this whenever the app is running and `ready` and you have its scene tools, for anything that should end up in the app. Use the folder route instead when there is no app or no scene tools, when the person wants an mp4 rendered here, or when they ask for the files. Your own visuals stay in a scratch project (SKILL.md).",
    ],
    [
      "The plugin starts two MCP servers,",
      "The app has two MCP servers, `motionscript-studio-scene` and `motionscript-studio-library`. This plugin does not start them: the person connects them once from the app's Settings → Agents, which shows the commands to run.",
    ],
    ["- **Tool names:**", "- **Tool names:** `mcp__motionscript-studio-scene__<tool>` and `mcp__motionscript-studio-library__<tool>`."],
    [
      "- **When the app starts or quits mid-session,**",
      "- **When the app starts or quits mid-session,** the person may have to reconnect the servers from `/mcp` or start a new session before the tools appear.",
    ],
  ],
  "references/troubleshooting.md": [
    [
      "- **Always through the launcher**",
      "- **Always the full command** from SKILL.md (\"Running the CLI\"): with `--prefix ~` and the exact release. A project's own packages and npm settings therefore never choose which CLI runs.",
    ],
    ["  - It runs `npx` from the home folder", null],
    ["  - A registry or proxy setting belongs", null],
    ["- **Which release:**", "- **Which release:** the one SKILL.md names. It changes when the plugin updates."],
    ["  - **Plugin install:**", null],
    ["  - **Standalone skill install**", null],
    ["  - **Maintainers only:**", null],
    [
      "- **`ETARGET` / `No matching version`:**",
      "- **`ETARGET` / `No matching version`:** the person's npm cannot find that release. Check the network, or update the plugin.",
    ],
    ["- **\"…belongs to another account", null],
    ["- **`Cannot find npx-cli.js` (Windows):**", "- **`npx` is not found:** Node.js 20 or newer is missing, or was installed without npm. Ask the person to install it from nodejs.org."],
    [
      "- **ffmpeg** encodes video",
      "- **ffmpeg** encodes video and decodes video clips and audio. Stills don't need it, but `render` and any video fill do. doctor finds it and checks ffprobe and the encoders. If it is missing, pass on doctor's fix, or ffmpeg.org's download page, and ask first.",
    ],
    ["- **No `…motionscript-studio-scene__…` tools:**", "- **No `mcp__motionscript-studio-scene__…` tools:** this plugin does not start them. The person connects them from the app's Settings → Agents, with the app running, then starts a new session or reconnects in `/mcp`. Until then, use the folder route."],
    ["  - The relays list no tools", null],
    ["  - Once it runs, the tools appear", null],
    ["  - A standalone skill install", null],
  ],
});

function replaceLines(file, text, edits) {
  const rows = text.split("\n");
  for (const [start, to] of edits) {
    const at = rows.flatMap((row, index) => (row.startsWith(start) ? [index] : []));
    if (at.length !== 1) {
      throw new Error(`${SKILL}/${file}: ${at.length} lines start with "${start}", expected 1. Update the line in scripts/build-directory.mjs.`);
    }
    rows.splice(at[0], 1, ...(to === null ? [] : [to]));
  }
  return rows.join("\n");
}

const everywhere = (text) =>
  text
    .replaceAll(LAUNCHER, "motionscript")
    .replaceAll("$HOME/", "<home>/")
    .replace(/ \(`MOTIONSCRIPT_HOME` moves [^)]*\)/g, "")
    .replace(/(`[\w/-]+)\.mdx`/g, "$1.md`");

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join("/"))
    .sort();

/** Every generated file of the directory plugin, as path → contents. */
export function build() {
  const out = new Map();
  const manifest = JSON.parse(readFileSync(join(repo, ".claude-plugin/plugin.json"), "utf8"));
  out.set(".claude-plugin/plugin.json", Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
  for (const file of [".claude-plugin/icon.png", "LICENSE"]) out.set(file, readFileSync(join(repo, file)));
  const edits = lines(manifest.version);
  for (const file of files(join(repo, SKILL))) {
    if (file.startsWith("scripts/")) continue;
    if (!/\.mdx?$/.test(file)) throw new Error(`${SKILL}/${file}: the directory copy takes Markdown only.`);
    const text = readFileSync(join(repo, SKILL, file), "utf8");
    const edited = everywhere(replaceLines(file, text, edits[file] ?? []));
    out.set(`${SKILL}/${file.replace(/\.mdx$/, ".md")}`, Buffer.from(edited));
  }
  return out;
}

/** The paths whose committed copy is missing, different or no longer generated. */
export function stale(built = build()) {
  const present = files(OUT);
  const read = (file) => (present.includes(file) ? readFileSync(join(OUT, file)) : undefined);
  return [
    ...[...built].filter(([file, contents]) => !read(file)?.equals(contents)).map(([file]) => file),
    ...present.filter((file) => !built.has(file) && !BY_HAND.has(file)),
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const built = build();
  const changed = stale(built);
  if (process.argv.includes("--check")) {
    if (changed.length) {
      console.error(`directory/motionscript is out of date; run \`node scripts/build-directory.mjs\`:\n  ${changed.join("\n  ")}`);
      process.exitCode = 1;
    }
  } else {
    for (const file of changed) {
      const path = join(OUT, file);
      if (!built.has(file)) rmSync(path);
      else {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, built.get(file));
      }
    }
    console.log(`directory/motionscript: ${changed.length} file(s) updated`);
  }
}
