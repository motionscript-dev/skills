// Blind judging: for each prompt, every run's contact sheets go to a fresh Claude session under a
// shuffled label (R1, R2…), scored against rubric.md. Writes grades.json in the batch folder.
//
//   node eval/grade.mjs <batchDir> [--model <id>] [--seed 7] [--concurrency 2]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { EVAL_DIR, extractJson, isMain, parseArgs, pool, readJson, run, shuffled } from "./lib.mjs";

export const CRITERIA = ["idea", "composition", "typography", "colour", "motion", "objects", "craft", "overall"];

/** The judge's instructions for one prompt; `runs` are { label, sheets: [absolute paths] }. */
export function judgePrompt({ request, kind, rubric, runs }) {
  const list = runs.map((r) => `${r.label}:\n${r.sheets.map((s) => `  - ${s}`).join("\n")}`).join("\n");
  const shape = `{"runs":{${runs.map((r) => `"${r.label}":{${CRITERIA.map((c) => `"${c}":0`).join(",")},"fix":"..."}`).join(",")}}}`;
  return [
    `You are judging ${runs.length} attempts at the same ${kind} request, made by different automated designers. The labels are random.`,
    `The request was: "${request}"`,
    "",
    rubric,
    "",
    "Open every image below with the Read tool before scoring. Each attempt's images are its contact sheets in time order (or its finished stills).",
    list,
    "",
    `Answer with JSON only, in exactly this shape: ${shape}`,
  ].join("\n");
}

async function gradePrompt({ promptId, request, kind, entries, rubric, model, seed, batchDir, claude }) {
  const labelled = shuffled(entries, seed).map((e, i) => ({ ...e, label: `R${i + 1}` }));
  const runs = labelled.map((e) => ({ label: e.label, sheets: e.sheets }));
  if (!runs.some((r) => r.sheets.length)) return { prompt: promptId, error: "no sheets" };
  const args = ["-p", "--output-format", "json", "--no-session-persistence", "--setting-sources", "project", "--strict-mcp-config", "--add-dir", batchDir];
  if (model) args.push("--model", model);
  args.push("--allowedTools", "Read");
  const r = await run(claude, args, { cwd: batchDir, input: judgePrompt({ request, kind, rubric, runs }), timeoutMs: 20 * 60_000 });
  let text = r.stdout;
  try {
    text = JSON.parse(r.stdout).result ?? r.stdout;
  } catch {
    // plain text answer
  }
  const answer = extractJson(text);
  const scores = {};
  for (const e of labelled) scores[e.dir] = answer?.runs?.[e.label] ?? null;
  process.stderr.write(`graded ${promptId}${answer ? "" : " (unparsed answer)"}\n`);
  return { prompt: promptId, labels: Object.fromEntries(labelled.map((e) => [e.label, e.dir])), scores, raw: answer ? undefined : text.slice(0, 2000) };
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const batchDir = resolve(args._[0] ?? ".");
  const batch = readJson(join(batchDir, "batch.json"));
  const prompts = Object.fromEntries(readJson(join(EVAL_DIR, "prompts.json")).map((p) => [p.id, p]));
  const rubric = readFileSync(join(EVAL_DIR, "rubric.md"), "utf8");
  const byPrompt = {};
  for (const r of batch.runs) {
    const metricsFile = join(batchDir, r.dir, "metrics.json");
    const sheets = existsSync(metricsFile) ? (readJson(metricsFile).sheets ?? []).map((s) => join(batchDir, r.dir, s)) : [];
    (byPrompt[r.prompt] ??= []).push({ dir: r.dir, sheets });
  }
  const results = await pool(Object.entries(byPrompt), Number(args.concurrency ?? 2), ([promptId, entries]) =>
    gradePrompt({
      promptId,
      request: prompts[promptId]?.prompt ?? promptId,
      kind: prompts[promptId]?.kind ?? "video",
      entries,
      rubric,
      model: args.model,
      seed: Number(args.seed ?? 7),
      batchDir,
      claude: args.claude ?? "claude",
    }),
  );
  const grades = { created: new Date().toISOString(), model: args.model ?? null, criteria: CRITERIA, prompts: results };
  writeFileSync(join(batchDir, "grades.json"), JSON.stringify(grades, null, 2));
  process.stderr.write(`wrote ${join(batchDir, "grades.json")}\n`);
}
