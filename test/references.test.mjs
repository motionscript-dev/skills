import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const skill = fileURLToPath(new URL("../skills/motionscript/", import.meta.url));
const translate = fileURLToPath(new URL("../skills/translate/SKILL.md", import.meta.url));
const docs = [translate, join(skill, "SKILL.md"), ...readdirSync(join(skill, "references")).filter((f) => f.endsWith(".md")).map((f) => join(skill, "references", f))];
const GLOBAL = new Set(["--json", "--cwd", "--help", "--version", "--software", "--ffmpeg"]);

/** Every `motionscript <command> …` the skill tells an agent to run, as [command, flags, file]. */
function invocations() {
  const out = [];
  for (const file of docs) {
    const text = readFileSync(file, "utf8");
    const spans = [...text.matchAll(/`motionscript ([^`]+)`/g), ...text.matchAll(/scripts\/cli\.mjs" ([^\n#]+)/g)].map((m) => m[1]);
    for (const span of spans) {
      const [command] = span.trim().split(/\s+/);
      if (!/^[a-z]+$/.test(command)) continue;
      out.push([command, [...span.matchAll(/(--[a-z][a-z-]*)/g)].map((m) => m[1]), file]);
    }
  }
  return out;
}

test("every command and flag the skill names is in the CLI's help", (t) => {
  const bin = process.env.MOTIONSCRIPT_CLI_BIN;
  if (!bin) {
    t.skip("set MOTIONSCRIPT_CLI_BIN to a built CLI to check the skill against it");
    return;
  }
  const help = spawnSync(process.execPath, [bin, "--help"], { encoding: "utf8" }).stdout;
  const commands = new Set([...help.matchAll(/^ {2}([a-z]+)\b/gm)].map((m) => m[1]));
  const found = invocations();
  assert.ok(found.length > 20, "the skill names commands");
  const missing = [];
  for (const [command, flags, file] of found) {
    if (!commands.has(command)) missing.push(`${command} (${file})`);
    for (const flag of flags) if (!GLOBAL.has(flag) && !help.includes(flag)) missing.push(`${command} ${flag} (${file})`);
  }
  assert.deepEqual([...new Set(missing)], []);
});
