// Combines finished batches into one, so their runs are judged in the same blind pass: a judge's
// scores are only comparable within one pass. The runs stay where they are; the new batch points at them.
//
//   node eval/merge.mjs <outDir> <batchDir> <batchDir>...
//   node eval/grade.mjs <outDir> && node eval/report.mjs <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { isMain, readJson } from "./lib.mjs";

/** The merged batch.json for `batches` ({ dir, batch }) written into `outDir`. */
export function mergeBatches(outDir, batches) {
  const variants = [];
  const prompts = [];
  const runs = [];
  for (const { dir, batch } of batches) {
    for (const v of batch.variants) {
      if (variants.some((w) => w.name === v.name)) throw new Error(`variant "${v.name}" is in more than one batch; rename one`);
      variants.push(v);
    }
    for (const p of batch.prompts) if (!prompts.includes(p)) prompts.push(p);
    const rel = relative(outDir, dir).replace(/\\/g, "/");
    for (const r of batch.runs) runs.push({ ...r, dir: `${rel}/${r.dir}` });
  }
  const seeds = Math.max(...batches.map((b) => b.batch.seeds ?? 1));
  return { created: new Date().toISOString(), merged: batches.map((b) => relative(outDir, b.dir).replace(/\\/g, "/")), variants, prompts, seeds, model: batches[0]?.batch.model ?? null, runs };
}

if (isMain(import.meta.url)) {
  const [out, ...dirs] = process.argv.slice(2).map((d) => resolve(d));
  if (!out || dirs.length < 2) throw new Error("usage: node eval/merge.mjs <outDir> <batchDir> <batchDir>...");
  mkdirSync(out, { recursive: true });
  const merged = mergeBatches(
    out,
    dirs.map((dir) => ({ dir, batch: readJson(join(dir, "batch.json")) })),
  );
  writeFileSync(join(out, "batch.json"), JSON.stringify(merged, null, 2));
  process.stderr.write(`merged ${merged.runs.length} runs into ${out}\n`);
}
