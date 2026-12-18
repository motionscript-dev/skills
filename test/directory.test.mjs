import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { describe, test } from "node:test";

import { OUT, build, cliCommand, stale } from "../scripts/build-directory.mjs";

const IMAGES = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico"]);
const files = readdirSync(OUT, { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
  .map((entry) => relative(OUT, join(entry.parentPath, entry.name)).split(sep).join("/"));
const texts = files
  .filter((file) => !IMAGES.has(extname(file)))
  .map((file) => ({ file, bytes: readFileSync(join(OUT, file)) }))
  .map(({ file, bytes }) => ({ file, bytes, text: bytes.toString("utf8") }));
const naming = (pattern) => texts.filter(({ text }) => pattern.test(text)).map(({ file }) => file);

// What the plugin directory accepts from an organization that is not Verified (portal findings, 2026-12-18).
describe("directory/motionscript", () => {
  test("is up to date with the skill", () => {
    assert.deepEqual(stale(), [], "run `node scripts/build-directory.mjs`");
  });
  test("holds only Markdown, the manifest, the licence and the icon", () => {
    const other = files.filter((file) => extname(file) !== ".md");
    assert.deepEqual(other.sort(), [".claude-plugin/icon.png", ".claude-plugin/plugin.json", "LICENSE"]);
    assert.deepEqual(files.filter((file) => /(^|\/)(claude(\.local)?|agents)\.md$/i.test(file)), []);
    assert.deepEqual(files.filter((file) => /(^|\/)(commands|agents|hooks|node_modules|\.claude)\//.test(file)), []);
  });
  test("is UTF-8 text with no NUL bytes or #! line, within 500 KiB", () => {
    for (const { file, bytes, text } of texts) {
      assert.ok(Buffer.from(text, "utf8").equals(bytes) && !bytes.includes(0), `${file} is not plain UTF-8`);
      assert.ok(!text.startsWith("#!"), `${file} starts with #!`);
    }
    const size = texts.reduce((sum, { bytes }) => sum + bytes.length, 0);
    assert.ok(size <= 500 * 1024, `${size} bytes of text`);
  });
  test("the manifest starts nothing", () => {
    const manifest = JSON.parse(readFileSync(join(OUT, ".claude-plugin/plugin.json"), "utf8"));
    for (const key of ["mcpServers", "hooks", "lspServers", "monitors", "settings"]) assert.equal(manifest[key], undefined, key);
  });
  test("names nothing it does not ship", () => {
    assert.deepEqual(naming(/cli\.mjs|CLAUDE_(SKILL_DIR|PLUGIN_ROOT)|\.mdx|mcp__plugin_motionscript|the launcher/), []);
  });
  test("runs no inline shell and reads no environment variable or npm settings", () => {
    assert.deepEqual(naming(/(^|\s)!`|^```!/m), []);
    assert.deepEqual(naming(/\$\{?[A-Z][A-Z_]+|MOTIONSCRIPT_[A-Z]+|process\.env|\.npmrc/), []);
  });
  test("every npx names the release in the manifest", () => {
    const { version } = JSON.parse(readFileSync(join(OUT, ".claude-plugin/plugin.json"), "utf8"));
    const packages = texts.flatMap(({ text }) => [...text.matchAll(/npx [^\n]*?--package=(\S+)/g)].map((match) => match[1]));
    assert.ok(packages.length > 0);
    assert.deepEqual([...new Set(packages)], [`@motionscript/cli@${version}`]);
    assert.ok(build().get("skills/motionscript/SKILL.md").includes(cliCommand(version, "<command> --json")));
  });
});
