// Builds report.html for a batch: a per-variant summary (judge scores, cost, components, look
// diversity) and, per prompt, every run's first contact sheet side by side.
//
//   node eval/report.mjs <batchDir>
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { deltaE, EVAL_DIR, hamming, isMain, mean, parseArgs, readJson } from "./lib.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n, d = 1) => (n === null || n === undefined ? "–" : Number(n).toFixed(d));

function jpegDataUri(file, width = 900) {
  if (!existsSync(file)) return null;
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${width}:-2`, "-q:v", "5", "-f", "image2pipe", "-vcodec", "mjpeg", "-"], {
    maxBuffer: 1 << 26,
    windowsHide: true,
  });
  return r.status === 0 ? `data:image/jpeg;base64,${r.stdout.toString("base64")}` : null;
}

/** Look diversity of a set of runs: how many pairs share a dominant colour (ΔE < 15) and the mean ΔE. */
export function lookDiversity(fingerprints) {
  const fps = fingerprints.filter(Boolean);
  let pairs = 0;
  let close = 0;
  const distances = [];
  for (let i = 0; i < fps.length; i++) {
    for (let j = i + 1; j < fps.length; j++) {
      const d = deltaE(fps[i].dominant, fps[j].dominant);
      distances.push(d);
      pairs++;
      if (d < 15) close++;
    }
  }
  return { runs: fps.length, pairs, closePairs: close, meanDeltaE: mean(distances) };
}

export function summarise(rows, variants) {
  return variants.map((name) => {
    const mine = rows.filter((r) => r.variant === name);
    const animated = mine.filter((r) => r.animated);
    const stills = mine.filter((r) => !r.animated);
    const tokens = (r) => (r.result?.tokens ? r.result.tokens.input + r.result.tokens.output + r.result.tokens.cacheRead + r.result.tokens.cacheWrite : null);
    return {
      name,
      runs: mine.length,
      ok: mine.filter((r) => r.result?.ok).length,
      overall: mean(mine.map((r) => r.score?.overall)),
      overallAnimated: mean(animated.map((r) => r.score?.overall)),
      overallStill: mean(stills.map((r) => r.score?.overall)),
      componentRate: animated.length ? animated.filter((r) => (r.metrics?.components?.used ?? []).length > 0).length / animated.length : null,
      kits: { judged: mine.filter((r) => r.metrics?.kits?.verdict).length, ...Object.fromEntries(["right", "missed", "unchanged", "wrong"].map((v) => [v, mine.filter((r) => r.metrics?.kits?.verdict === v).length])) },
      primitives: mean(mine.map((r) => r.metrics?.stats?.primitives)),
      minutes: mean(mine.map((r) => (r.result?.seconds ?? r.result?.wallSeconds ?? 0) / 60)),
      tokensK: mean(mine.map((r) => (tokens(r) ?? NaN) / 1000)),
      costUsd: mean(mine.map((r) => r.result?.costUsd)),
      warnings: mean(mine.map((r) => r.metrics?.check?.warnings)),
      diversity: lookDiversity(mine.map((r) => r.metrics?.fingerprint)),
    };
  });
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const batchDir = resolve(args._[0] ?? ".");
  const batch = readJson(join(batchDir, "batch.json"));
  const prompts = Object.fromEntries(readJson(join(EVAL_DIR, "prompts.json")).map((p) => [p.id, p]));
  const gradesFile = join(batchDir, "grades.json");
  const grades = existsSync(gradesFile) ? readJson(gradesFile) : null;
  const scoreOf = (dir) => grades?.prompts.find((p) => p.scores && dir in p.scores)?.scores[dir] ?? null;
  const load = (dir, f) => (existsSync(join(batchDir, dir, f)) ? readJson(join(batchDir, dir, f)) : null);
  const rows = batch.runs.map((r) => ({
    ...r,
    animated: prompts[r.prompt]?.animated ?? true,
    result: load(r.dir, "result.json"),
    metrics: load(r.dir, "metrics.json"),
    score: scoreOf(r.dir),
  }));
  const variants = batch.variants.map((v) => v.name);
  const summary = summarise(rows, variants);

  const summaryRows = [
    ["Runs finished", (s) => `${s.ok} / ${s.runs}`],
    ["Judge overall (all)", (s) => fmt(s.overall)],
    ["Judge overall (animated)", (s) => fmt(s.overallAnimated)],
    ["Judge overall (stills)", (s) => fmt(s.overallStill)],
    ["Animated runs using components", (s) => (s.componentRate === null ? "–" : `${Math.round(s.componentRate * 100)}%`)],
    ["Kit judgement right", (s) => (s.kits.judged === 0 ? "–" : `${s.kits.right} of ${s.kits.judged} (${s.kits.missed} missed, ${s.kits.unchanged} not adapted, ${s.kits.wrong} wrong)`)],
    ["Primitive shapes per document", (s) => fmt(s.primitives, 0)],
    ["Look collisions (pairs with ΔE < 15)", (s) => `${s.diversity.closePairs} of ${s.diversity.pairs}`],
    ["Mean colour distance between runs (ΔE)", (s) => fmt(s.diversity.meanDeltaE, 0)],
    ["Minutes per run", (s) => fmt(s.minutes)],
    ["Tokens per run (k, incl. cache)", (s) => fmt(s.tokensK, 0)],
    ["Cost per run (USD)", (s) => fmt(s.costUsd, 2)],
    ["Check warnings per run", (s) => fmt(s.warnings)],
  ];
  const table = `<table><tr><th></th>${summary.map((s) => `<th>${esc(s.name)}</th>`).join("")}</tr>${summaryRows
    .map(([label, f]) => `<tr><td>${label}</td>${summary.map((s) => `<td class="num">${f(s)}</td>`).join("")}</tr>`)
    .join("")}</table>`;

  const sections = batch.prompts
    .map((id) => {
      const p = prompts[id];
      const cols = variants
        .map((name) => {
          const runs = rows.filter((r) => r.prompt === id && r.variant === name);
          const cells = runs
            .map((r) => {
              const sheet = r.metrics?.sheets?.[0] ? jpegDataUri(join(batchDir, r.dir, r.metrics.sheets[0])) : null;
              const s = r.score;
              const comps = r.metrics?.components?.used ?? [];
              const video = r.metrics?.videos?.[0];
              return `<figure>
  <figcaption><b>seed ${r.seed}</b> ${s ? `<span class="score">${fmt(s.overall, 0)}/10</span>` : ""}</figcaption>
  ${sheet ? `<img src="${sheet}" alt="">` : `<div class="missing">${esc(r.metrics?.error ?? r.metrics?.sheetError ?? "no sheet")}</div>`}
  <p class="meta">${r.metrics?.stats ? `${r.metrics.stats.nodes} nodes · ${r.metrics.stats.primitives} primitives · ${fmt(r.metrics.stats.duration)} s` : ""}
  · components: ${comps.length ? esc(comps.join(", ")) : "none"}${r.metrics?.scene ? ` · drawn: ${esc(r.metrics.scene.approach)}${r.metrics.expected ? (r.metrics.expected.met ? " ✓" : ` ✗ (wanted ${esc(r.metrics.expected.approach)})`) : ""}` : ""}${r.metrics?.kits?.used?.length || r.metrics?.kits?.verdict ? ` · kits: ${esc((r.metrics.kits.used ?? []).map((k) => `${k.id}${k.changed ? " (changed)" : ""}`).join(", ") || "none")}${r.metrics.kits.verdict ? ` (${esc(r.metrics.kits.verdict)})` : ""}` : ""} · ${fmt((r.result?.seconds ?? 0) / 60)} min
  ${video ? ` · <a href="${esc(`${r.dir}/${video}`.replace(/\\/g, "/"))}">video</a>` : ""}</p>
  ${s ? `<p class="meta">${["idea", "composition", "typography", "colour", "motion", "objects", "craft"].map((c) => `${c} ${s[c] ?? "–"}`).join(" · ")}</p><p class="fix">${esc(s.fix ?? "")}</p>` : ""}
</figure>`;
            })
            .join("");
          return `<div class="col"><h4>${esc(name)}</h4>${cells}</div>`;
        })
        .join("");
      return `<section><h3>${esc(id)} <span class="tag">${esc(p?.kind ?? "")} · ${esc(p?.breadth ?? "")}</span></h3><p class="prompt">“${esc(p?.prompt ?? "")}”</p><div class="cols" style="grid-template-columns:repeat(${variants.length},1fr)">${cols}</div></section>`;
    })
    .join("");

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Motionscript skill eval</title><style>
body{margin:0;font:14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;color:#1d2124;background:#f6f7f8}
main{max-width:1600px;margin:0 auto;padding:28px}
h1{font-size:24px;margin:0 0 4px}h3{margin:0 0 4px}h4{margin:0 0 8px}
table{border-collapse:collapse;background:#fff;border:1px solid #d9dde1;margin:12px 0 28px}
th,td{padding:6px 12px;border-bottom:1px solid #d9dde1;text-align:left}td.num{text-align:right;font-variant-numeric:tabular-nums}
section{background:#fff;border:1px solid #d9dde1;border-radius:8px;padding:16px;margin:16px 0}
.prompt{color:#5d6670;font-style:italic;margin:0 0 10px}.tag{font-weight:400;color:#5d6670;font-size:13px}
.cols{display:grid;gap:16px}figure{margin:0 0 14px}img{width:100%;border:1px solid #d9dde1;border-radius:4px}
figcaption{display:flex;justify-content:space-between}.score{font-weight:700}.meta{margin:4px 0;color:#5d6670;font-size:12.5px}
.fix{margin:2px 0;font-size:13px}.missing{padding:40px;background:#f0f2f4;color:#5d6670;text-align:center}
</style></head><body><main>
<h1>Motionscript skill eval</h1>
<p>${esc(batch.created)} · ${batch.seeds} seed(s) · model ${esc(batch.model ?? "default")} · judge ${esc(grades?.model ?? (grades ? "default" : "not run"))}</p>
${table}${sections}
</main></body></html>`;
  writeFileSync(join(batchDir, "report.html"), html);
  process.stderr.write(`wrote ${join(batchDir, "report.html")}\n`);
}
