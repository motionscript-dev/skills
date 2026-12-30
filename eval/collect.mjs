// After a run: find what the agent made, take uniform contact sheets, and write metrics.json.
// Usage on its own: node eval/collect.mjs <runDir> --plugin <pluginDir> [--every 0.5]
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative as nativeRelative, resolve } from "node:path";

const relative = (from, to) => nativeRelative(from, to).replace(/\\/g, "/");
import { componentKeys, documentStats, findDocument, sceneApproach, fingerprint, isMain, kitPartsUsed, kitVerdict, listFiles, parseArgs, readJson, run, sheetFrames } from "./lib.mjs";

const FONTS = ["C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"];
const PER_SHEET = 16;
const COLS = 4;

export function launcherOf(pluginDir) {
  return join(resolve(pluginDir), "skills", "motionscript", "scripts", "cli.mjs");
}

async function cli(launcher, args, env) {
  const r = await run(process.execPath, [launcher, ...args, "--json"], { env, timeoutMs: 10 * 60_000 });
  try {
    return { ok: r.code === 0, json: JSON.parse(r.stdout), stderr: r.stderr };
  } catch {
    return { ok: false, json: null, stderr: r.stderr || r.stdout };
  }
}

/** Tiles labelled frames into 4x4 sheets with ffmpeg. `cells` are { file, label }. Returns sheet paths. */
export function tile(cells, outDir) {
  const font = FONTS.find((f) => existsSync(f));
  const fontArg = font ? font.replace(/\\/g, "/").replace(/:/g, "\\:") : null;
  const sheets = [];
  for (let s = 0; s * PER_SHEET < cells.length; s++) {
    const chunk = cells.slice(s * PER_SHEET, (s + 1) * PER_SHEET);
    const tmp = join(outDir, `tmp${s}`);
    mkdirSync(tmp, { recursive: true });
    chunk.forEach((cell, i) => {
      const dst = join(tmp, `${String(i).padStart(3, "0")}.png`);
      const label = cell.label.replace(/[':\\]/g, " ");
      const vf = [
        "scale=384:-2",
        fontArg ? `pad=iw:ih+24:0:24:color=black,drawtext=fontfile='${fontArg}':text='${label}':x=6:y=4:fontsize=16:fontcolor=white` : null,
        "pad=iw+4:ih+4:2:2:color=0x808080",
      ]
        .filter(Boolean)
        .join(",");
      const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", cell.file, "-vf", vf, dst], { windowsHide: true });
      if (r.status !== 0) copyFileSync(cell.file, dst);
    });
    const rows = Math.ceil(chunk.length / COLS);
    const file = join(outDir, `sheet-${s + 1}.png`);
    const r = spawnSync(
      "ffmpeg",
      ["-v", "error", "-y", "-start_number", "0", "-i", join(tmp, "%03d.png"), "-vf", `tile=${COLS}x${rows}:color=0x202020`, "-frames:v", "1", file],
      { windowsHide: true },
    );
    rmSync(tmp, { recursive: true, force: true });
    if (r.status === 0) sheets.push(file);
  }
  return sheets;
}

/** The components with a `node.json`, and for a kit's copy the source it was copied with, from the CLI's cache. */
function kitCopies(docDir, home) {
  return listFiles(join(docDir, "components"), (name) => name === "node.json").flatMap((file) => {
    const entry = join(dirname(file), "node.tsx");
    if (!existsSync(entry)) return [];
    let config = null;
    try {
      config = readJson(file);
    } catch {
      // Not JSON: no record to read.
    }
    const [id, version] = String(config?.kit ?? "").split("@");
    const [item] = version ? listFiles(join(home, "kits"), (name) => name === `${version}.json`).filter((f) => f.replace(/\\/g, "/").includes(`/items/${id}/`)) : [];
    return [{ config, source: readFileSync(entry, "utf8"), given: item ? readJson(item).payload.source : null }];
  });
}

/** Collects one run folder (see run.mjs for its layout) and writes `metrics.json` beside it. */
export async function collect(runDir, { pluginDir, env = process.env, kind = "video", expect = null } = {}) {
  const project = join(runDir, "project");
  const launcher = launcherOf(pluginDir);
  const metrics = { project: relative(runDir, project) };
  const docFile = findDocument(project);
  const outFiles = listFiles(project, (name) => /\.(mp4|webm|png|jpe?g)$/i.test(name)).filter((f) => /[\\/]out[\\/]/.test(f) && !/[\\/]out[\\/](stills|filmstrip|theme-frames)[\\/]/.test(f));
  metrics.outputs = outFiles.map((f) => relative(runDir, f));
  metrics.videos = metrics.outputs.filter((f) => /\.(mp4|webm)$/i.test(f));
  metrics.images = metrics.outputs.filter((f) => /\.(png|jpe?g)$/i.test(f));

  if (!docFile) {
    metrics.error = "no video.json";
    writeFileSync(join(runDir, "metrics.json"), JSON.stringify(metrics, null, 2));
    return metrics;
  }
  const docDir = dirname(docFile);
  const doc = readJson(docFile);
  metrics.document = relative(runDir, docFile);
  metrics.stats = documentStats(doc);
  metrics.scene = sceneApproach(doc);
  if (expect?.approach) metrics.expected = { approach: expect.approach, met: metrics.scene.approach === expect.approach };

  const sources = [
    ...listFiles(join(docDir, "src"), (n) => /\.(ts|tsx)$/.test(n)),
    ...listFiles(join(docDir, "components"), (n) => /\.(ts|tsx)$/.test(n)),
  ];
  const keys = [...new Set(sources.flatMap((f) => componentKeys(readFileSync(f, "utf8"))))];
  const used = keys.filter((k) => metrics.stats.types[k]);
  metrics.components = {
    keys,
    used,
    files: sources.map((f) => relative(docDir, f)),
    lines: sources.reduce((n, f) => n + readFileSync(f, "utf8").split("\n").length, 0),
  };
  metrics.kits = { used: kitPartsUsed(kitCopies(docDir, env.MOTIONSCRIPT_HOME ?? join(runDir, "home")), metrics.stats.types) };
  if (expect?.kits) metrics.kits.verdict = kitVerdict(expect.kits, metrics.kits.used);
  metrics.brief = existsSync(join(docDir, "BRIEF.md"));
  metrics.review = existsSync(join(docDir, "REVIEW.md"));

  const check = await cli(launcher, ["check", "--cwd", docDir], env);
  metrics.check = check.json
    ? { errors: check.json.errors ?? 0, warnings: check.json.warnings ?? 0, issues: (check.json.issues ?? []).map((i) => `${i.severity}: ${i.message}`).slice(0, 30) }
    : { failed: check.stderr.slice(0, 500) };

  const sheetDir = join(runDir, "sheets");
  rmSync(sheetDir, { recursive: true, force: true });
  mkdirSync(sheetDir, { recursive: true });
  let cells = [];
  let fingerprintFrame = null;
  const still = kind === "still" || metrics.stats.duration <= 0.5;
  if (still && metrics.images.length) {
    cells = metrics.images.map((f) => ({ file: join(runDir, f), label: basename(f) }));
    fingerprintFrame = cells[0].file;
  } else {
    const every = Math.max(0.5, Math.round((metrics.stats.duration / 40) * 4) / 4);
    const frames = sheetFrames(doc, every);
    const rawDir = join(sheetDir, "raw");
    const shot = await cli(launcher, ["still", "--cwd", docDir, "--at", frames.join(","), "--scale", "0.25", "--out", rawDir], env);
    if (shot.json?.stills) {
      const fps = metrics.stats.fps;
      cells = shot.json.stills.map((s, i) => ({ file: s.file, label: `f${frames[i]}  ${(frames[i] / fps).toFixed(2)}s` }));
      const target = Math.round(metrics.stats.duration * fps * 0.6);
      const nearest = frames.reduce((best, f, i) => (Math.abs(f - target) < Math.abs(frames[best] - target) ? i : best), 0);
      fingerprintFrame = shot.json.stills[nearest]?.file ?? null;
    } else {
      metrics.sheetError = shot.stderr.slice(0, 500);
    }
    metrics.every = every;
  }
  metrics.sheets = tile(cells, sheetDir).map((f) => relative(runDir, f));
  if (fingerprintFrame) {
    const keep = join(sheetDir, "fingerprint.png");
    copyFileSync(fingerprintFrame, keep);
    metrics.fingerprint = fingerprint(keep);
  }
  rmSync(join(sheetDir, "raw"), { recursive: true, force: true });
  writeFileSync(join(runDir, "metrics.json"), JSON.stringify(metrics, null, 2));
  return metrics;
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const runDir = resolve(args._[0] ?? ".");
  if (!args.plugin) throw new Error("--plugin <pluginDir> is required");
  const m = await collect(runDir, { pluginDir: args.plugin, kind: args.kind ?? "video" });
  console.log(JSON.stringify(m, null, 2));
}
