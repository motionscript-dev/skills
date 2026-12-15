// Runs the prompt suite through fresh headless Claude Code sessions, one per (variant, prompt, seed),
// each in its own temp, home and project folder, then collects sheets and metrics for every run.
//
//   node eval/run.mjs --variants eval/variants.json [--prompts ev,heatpump] [--seeds 2]
//                     [--concurrency 3] [--out eval/runs/<name>] [--model <id>] [--timeout 45]
//   node eval/run.mjs --variants … --out eval/runs/<name> --rerun spoke-s1,lighthouse-s2   (redo runs in a batch)
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { collect } from "./collect.mjs";
import { EVAL_DIR, isMain, parseArgs, pool, readJson, run } from "./lib.mjs";

export const HARNESS = [
  "This is an automated evaluation run and nobody can answer questions: choose sensible defaults and say which in your final message.",
  "Use the current working folder as the project folder: initialise the project here, not in a subfolder.",
  "Work headlessly: never run `open` or `pull`, and use no Motionscript app tools.",
  "Put the deliverables in ./out.",
].join(" ");

export const DEFAULT_TOOLS = ["Bash", "Read", "Write", "Edit", "Glob", "Grep"];

/** The argv for one headless session. */
export function claudeArgs({ plugin, tools = DEFAULT_TOOLS, model, system = HARNESS }) {
  const args = [
    "-p",
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
    "--plugin-dir",
    plugin,
    "--setting-sources",
    "project",
    "--strict-mcp-config",
    "--permission-mode",
    "acceptEdits",
  ];
  if (model) args.push("--model", model);
  args.push("--allowedTools", ...tools, "--append-system-prompt", system);
  return args;
}

/** Reads the final `result` event of a stream-json transcript. */
export function resultOf(transcript) {
  const lines = transcript.split("\n").filter((l) => l.trim().startsWith("{"));
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const event = JSON.parse(lines[i]);
      if (event.type === "result") {
        const u = event.usage ?? {};
        return {
          ok: !event.is_error,
          seconds: Math.round((event.duration_ms ?? 0) / 1000),
          turns: event.num_turns ?? null,
          costUsd: event.total_cost_usd ?? null,
          tokens: {
            input: u.input_tokens ?? 0,
            output: u.output_tokens ?? 0,
            cacheRead: u.cache_read_input_tokens ?? 0,
            cacheWrite: u.cache_creation_input_tokens ?? 0,
          },
          summary: typeof event.result === "string" ? event.result : "",
        };
      }
    } catch {
      // a partial line at the end of a killed run
    }
  }
  return { ok: false, summary: "no result event (timed out or crashed)" };
}

async function runOne({ variant, prompt, seed, out, model, tools, timeoutMinutes, claude }) {
  const dir = join(out, variant.name, `${prompt.id}-s${seed}`);
  const project = join(dir, "project");
  const tmp = join(dir, "tmp");
  const home = join(dir, "home");
  for (const d of [project, tmp, home]) mkdirSync(d, { recursive: true });
  const env = {
    ...process.env,
    ...variant.env,
    TMPDIR: tmp,
    TEMP: tmp,
    TMP: tmp,
    CLAUDE_CODE_TMPDIR: tmp,
    MOTIONSCRIPT_HOME: home,
  };
  const message = `${prompt.prompt}\n\n${prompt.deliver}`;
  const started = Date.now();
  process.stderr.write(`start  ${variant.name}/${prompt.id}-s${seed}\n`);
  const r = await run(claude, claudeArgs({ plugin: variant.plugin, tools, model }), {
    cwd: project,
    env,
    input: message,
    timeoutMs: timeoutMinutes * 60_000,
  });
  writeFileSync(join(dir, "transcript.jsonl"), r.stdout);
  if (r.stderr) writeFileSync(join(dir, "stderr.txt"), r.stderr);
  const result = { variant: variant.name, prompt: prompt.id, seed, wallSeconds: Math.round((Date.now() - started) / 1000), ...resultOf(r.stdout) };
  writeFileSync(join(dir, "result.json"), JSON.stringify(result, null, 2));
  process.stderr.write(`done   ${variant.name}/${prompt.id}-s${seed} in ${result.wallSeconds}s${result.ok ? "" : " (failed)"}\n`);
  await collect(dir, { pluginDir: variant.plugin, env, kind: prompt.kind, expect: prompt.expect ?? null });
  return { variant: variant.name, prompt: prompt.id, seed, dir: `${variant.name}/${prompt.id}-s${seed}` };
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const variantsFile = resolve(args.variants ?? join(EVAL_DIR, "variants.json"));
  const variants = readJson(variantsFile).map((v) => ({ ...v, plugin: resolve(dirname(variantsFile), v.plugin), env: v.env ?? {} }));
  const only = args.variant ? String(args.variant).split(",") : null;
  const allPrompts = readJson(join(EVAL_DIR, "prompts.json"));
  const wanted = args.prompts ? String(args.prompts).split(",") : null;
  const prompts = wanted ? allPrompts.filter((p) => wanted.includes(p.id)) : allPrompts;
  const seeds = Number(args.seeds ?? 1);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const out = resolve(args.out ?? join(EVAL_DIR, "runs", stamp));
  const jobs = [];
  for (const prompt of prompts) {
    for (let seed = 1; seed <= seeds; seed++) {
      for (const variant of variants) if (!only || only.includes(variant.name)) jobs.push({ variant, prompt, seed });
    }
  }
  const rerun = args.rerun ? String(args.rerun).split(",") : null;
  const previous = rerun && existsSync(join(out, "batch.json")) ? readJson(join(out, "batch.json")) : null;
  if (rerun) {
    if (!previous) throw new Error(`--rerun needs an existing batch in ${out}`);
    jobs.splice(0, jobs.length, ...jobs.filter((j) => rerun.includes(`${j.prompt.id}-s${j.seed}`)));
    for (const j of jobs) rmSync(join(out, j.variant.name, `${j.prompt.id}-s${j.seed}`), { recursive: true, force: true });
  }
  mkdirSync(out, { recursive: true });
  const tools = args.tools ? String(args.tools).split(",") : DEFAULT_TOOLS;
  const batch = {
    created: new Date().toISOString(),
    variants: variants.map(({ name, plugin, env }) => ({ name, plugin, env: Object.keys(env) })),
    prompts: prompts.map((p) => p.id),
    seeds,
    model: args.model ?? null,
    runs: [],
  };
  if (!previous) writeFileSync(join(out, "batch.json"), JSON.stringify(batch, null, 2));
  process.stderr.write(`${jobs.length} runs into ${out}\n`);
  const done = await pool(jobs, Number(args.concurrency ?? 3), (job) =>
    runOne({ ...job, out, model: args.model, tools, timeoutMinutes: Number(args.timeout ?? 45), claude: args.claude ?? "claude" }),
  );
  if (previous) {
    const redone = new Set(done.map((r) => r.dir));
    batch.runs = [...previous.runs.filter((r) => !redone.has(r.dir)), ...done];
    batch.prompts = previous.prompts;
    batch.seeds = previous.seeds;
  } else batch.runs = done;
  writeFileSync(join(out, "batch.json"), JSON.stringify(batch, null, 2));
  process.stderr.write(`next: node eval/grade.mjs ${out} && node eval/report.mjs ${out}\n`);
}
