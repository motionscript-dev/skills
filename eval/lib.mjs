// Shared helpers for the eval harness: arguments, process runs, frame picking, image fingerprints
// and colour maths. Pure functions are exported for test/eval.test.mjs; nothing here has dependencies.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const EVAL_DIR = fileURLToPath(new URL(".", import.meta.url));
export const REPO_DIR = resolve(EVAL_DIR, "..");

/** `--name value` and `--flag` pairs into an object; repeated names collect into an array. */
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      out._.push(a);
      continue;
    }
    const [name, inline] = a.slice(2).split("=", 2);
    const value = inline ?? (argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[++i] : true);
    if (name in out) out[name] = [].concat(out[name], value);
    else out[name] = value;
  }
  return out;
}

/** True when the module at `url` is the script node was started with. */
export function isMain(url) {
  return Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(url);
}

export function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Runs `cmd args` and resolves with { code, stdout, stderr }; never rejects on a non-zero exit. */
export function run(cmd, args, { cwd, env, input, timeoutMs, onStdout } = {}) {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd, env, windowsHide: true });
    let stdout = "";
    let stderr = "";
    let timer;
    if (timeoutMs) timer = setTimeout(() => child.kill(), timeoutMs);
    child.stdout.on("data", (d) => {
      stdout += d;
      onStdout?.(String(d));
    });
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (err) => {
      clearTimeout(timer);
      done({ code: -1, stdout, stderr: stderr + String(err) });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      done({ code, stdout, stderr });
    });
    if (input !== undefined) child.stdin.end(input);
    else child.stdin.end();
  });
}

/** Runs async jobs with at most `limit` in flight; results keep the input order. */
export async function pool(items, limit, job) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await job(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return results;
}

/** Finds the project document an agent made: `video.json` at the root or one folder down. */
export function findDocument(projectDir) {
  const direct = join(projectDir, "video.json");
  if (existsSync(direct)) return direct;
  if (!existsSync(projectDir)) return null;
  for (const entry of readdirSync(projectDir)) {
    if (entry.startsWith(".") || entry === "node_modules") continue;
    const candidate = join(projectDir, entry, "video.json");
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/** Files under `dir` (recursively, skipping node_modules and dot folders) whose name passes `keep`. */
export function listFiles(dir, keep) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...listFiles(path, keep));
    else if (keep(entry, path)) out.push(path);
  }
  return out;
}

const PRIMITIVES = new Set(["rect", "ellipse", "path", "polygon", "line"]);

/** Counts from a project document: tracks, nodes, primitive shapes, commands, length, node types. */
export function documentStats(doc) {
  const tracks = doc.tracks ?? [];
  const types = {};
  let nodes = 0;
  let primitives = 0;
  let commands = 0;
  for (const track of tracks) {
    const clip = track.clip ?? {};
    for (const node of clip.nodes ?? []) {
      nodes++;
      types[node.type] = (types[node.type] ?? 0) + 1;
      if (PRIMITIVES.has(node.type)) primitives++;
    }
    commands += (clip.commands ?? []).length;
  }
  const duration = Math.max(0, ...tracks.map((t) => (t.startAt ?? 0) + (t.duration ?? 0)));
  return { tracks: tracks.length, nodes, primitives, commands, duration, fps: doc.fps ?? 30, types };
}

const VIEWPORTS_3D = new Set(["canvas3d", "axes3d"]);

const hasShaderFill = (fill) => (Array.isArray(fill) ? fill : [fill]).some((f) => f?.type === "shader");

/**
 * How a document draws its scenes: `3d` on a 3D viewport, `shader` when a flat 2D node's shader fill fakes the
 * picture, `mixed` for both, `2d` for neither. A shader inside a 3D stage (an environment, a material) is part of
 * the 3D route, not a fake of it.
 */
export function sceneApproach(doc) {
  let stages = 0;
  let flatShaders = 0;
  for (const track of doc.tracks ?? []) {
    const nodes = track.clip?.nodes ?? [];
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const in3d = (node) => {
      for (let p = byId.get(node.parentId), hops = 0; p && hops < 64; p = byId.get(p.parentId), hops++) {
        if (VIEWPORTS_3D.has(p.type)) return true;
      }
      return false;
    };
    for (const node of nodes) {
      if (VIEWPORTS_3D.has(node.type)) stages++;
      else if (!in3d(node) && hasShaderFill(node.props?.fill)) flatShaders++;
    }
  }
  const approach = stages ? (flatShaders ? "mixed" : "3d") : flatShaders ? "shader" : "2d";
  return { approach, stages, flatShaders };
}

/** Component keys declared in source text (`key: 'car'`). */
export function componentKeys(source) {
  return [...source.matchAll(/\bkey\s*:\s*["'`]([A-Za-z][\w-]*)["'`]/g)].map((m) => m[1]);
}

/**
 * The Library kit parts a document uses, each `{ id, changed }`, from its components' folders: `{ config, source, given }`,
 * `config` being `node.json`, `source` its `node.tsx` and `given` the part's source as the kit has it, when known.
 */
export function kitPartsUsed(components, types) {
  return components.flatMap(({ config, source, given }) => {
    const id = /^([a-z0-9-]+\/[A-Za-z0-9]+)@/.exec(config?.kit ?? "")?.[1];
    if (!id || !componentKeys(source).some((key) => types[key])) return [];
    const plain = (text) => text.replace(/\r\n/g, "\n").trim();
    return [{ id, changed: given === null || given === undefined ? null : plain(source) !== plain(given) }];
  });
}

/**
 * How well a run judged the kits, against a prompt's `expect.kits`: `{ use: [ids] }` (any of them), `{ change: [ids] }`
 * (one of them, its code changed) or `{ avoid: true }`. `right`, `missed` (a fitting part not used), `unchanged` (used
 * where it had to be changed) or `wrong` (a part that doesn't belong).
 */
export function kitVerdict(expect, used) {
  const wanted = expect.use ?? expect.change ?? [];
  if (used.some(({ id }) => !wanted.includes(id) && !(expect.may ?? []).includes(id))) return "wrong";
  const hit = used.find(({ id }) => wanted.includes(id));
  if (wanted.length > 0 && !hit) return "missed";
  return expect.change && hit.changed === false ? "unchanged" : "right";
}

/**
 * Frames for a contact sheet: one every `every` seconds plus the first and last frame of every track,
 * so a cut shows as two neighbouring cells. Returns sorted unique frame indices.
 */
export function sheetFrames(doc, every = 0.5) {
  const fps = doc.fps ?? 30;
  const tracks = doc.tracks ?? [];
  const end = Math.max(0, ...tracks.map((t) => (t.startAt ?? 0) + (t.duration ?? 0)));
  const last = Math.max(0, Math.round(end * fps) - 1);
  const frames = new Set();
  for (let t = 0; t < end - 1e-9; t += every) frames.add(Math.min(last, Math.round(t * fps)));
  for (const track of tracks) {
    const a = Math.round((track.startAt ?? 0) * fps);
    const b = Math.round(((track.startAt ?? 0) + (track.duration ?? 0)) * fps) - 1;
    frames.add(Math.min(last, Math.max(0, a)));
    frames.add(Math.min(last, Math.max(0, b)));
  }
  frames.add(last);
  return [...frames].sort((x, y) => x - y);
}

/** A 64-bit difference hash from a 9x8 grey image (72 bytes, row-major), as a hex string. */
export function dHash(grey9x8) {
  let bits = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) bits += grey9x8[y * 9 + x] > grey9x8[y * 9 + x + 1] ? "1" : "0";
  }
  let hex = "";
  for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}

export function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      d += x & 1;
      x >>= 1;
    }
  }
  return d;
}

/** sRGB 0..255 to CIE Lab (D65). */
export function rgbToLab([r, g, b]) {
  const lin = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}

export function deltaE(a, b) {
  const [l1, a1, b1] = rgbToLab(a);
  const [l2, a2, b2] = rgbToLab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

/** The most common of `rgb` triples after rounding each channel to `step`, as the triple. */
export function dominantColour(pixels, step = 32) {
  const counts = new Map();
  for (const [r, g, b] of pixels) {
    const key = [r, g, b].map((c) => Math.min(255, Math.round(c / step) * step)).join(",");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const [best] = [...counts.entries()].sort((x, y) => y[1] - x[1]);
  return best ? best[0].split(",").map(Number) : [0, 0, 0];
}

/** Raw pixels of an image scaled to w x h through ffmpeg (`gray` or `rgb24`), or null without ffmpeg. */
export function rawPixels(file, w, h, format = "rgb24") {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${w}:${h}:flags=area,format=${format}`, "-f", "rawvideo", "-"], {
    maxBuffer: 1 << 24,
    windowsHide: true,
  });
  if (r.status !== 0) return null;
  return r.stdout;
}

/** Colour and layout fingerprints of one frame: dominant colour, average colour and a dHash. */
export function fingerprint(file) {
  const grey = rawPixels(file, 9, 8, "gray");
  const rgb = rawPixels(file, 16, 9, "rgb24");
  if (!grey || !rgb) return null;
  const pixels = [];
  for (let i = 0; i + 2 < rgb.length; i += 3) pixels.push([rgb[i], rgb[i + 1], rgb[i + 2]]);
  const mean = [0, 1, 2].map((c) => Math.round(pixels.reduce((s, p) => s + p[c], 0) / pixels.length));
  return { dominant: dominantColour(pixels), mean, dhash: dHash(grey) };
}

/** Deterministic shuffle (mulberry32) so a judge's blind labels can be reproduced from the seed. */
export function shuffled(items, seed = 1) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The first `{...}` JSON object in a model's text answer. */
export function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export function mean(values) {
  const xs = values.filter((v) => typeof v === "number" && Number.isFinite(v));
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}
