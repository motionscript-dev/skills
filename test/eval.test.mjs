import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { judgePrompt } from "../eval/grade.mjs";
import {
  componentKeys,
  deltaE,
  dHash,
  documentStats,
  dominantColour,
  extractJson,
  hamming,
  kitPartsUsed,
  kitVerdict,
  parseArgs,
  pool,
  sceneApproach,
  sheetFrames,
  shuffled,
} from "../eval/lib.mjs";
import { lookDiversity } from "../eval/report.mjs";
import { claudeArgs, resultOf } from "../eval/run.mjs";

const doc = {
  fps: 30,
  tracks: [
    { startAt: 0, duration: 2, clip: { nodes: [{ type: "canvas2d" }, { type: "rect" }, { type: "car" }], commands: [{}, {}] } },
    { startAt: 2, duration: 1.5, clip: { nodes: [{ type: "text" }, { type: "path" }], commands: [{}] } },
  ],
};

describe("parseArgs", () => {
  test("reads flags, values, inline values and repeats", () => {
    const a = parseArgs(["run", "--seeds", "2", "--dry", "--prompts=ev,spoke", "--x", "1", "--x", "2"]);
    assert.deepEqual(a._, ["run"]);
    assert.equal(a.seeds, "2");
    assert.equal(a.dry, true);
    assert.equal(a.prompts, "ev,spoke");
    assert.deepEqual(a.x, ["1", "2"]);
  });
});

describe("documentStats", () => {
  test("counts nodes, primitives, commands and length", () => {
    const s = documentStats(doc);
    assert.equal(s.tracks, 2);
    assert.equal(s.nodes, 5);
    assert.equal(s.primitives, 2);
    assert.equal(s.commands, 3);
    assert.equal(s.duration, 3.5);
    assert.equal(s.types.car, 1);
  });
});

describe("the Library kits a run used", () => {
  const copy = (kit, source, given) => ({ config: { kit }, source, given });
  test("counts a copy the document places, and whether its code was changed", () => {
    const bridge = 'component3d({ key: "trussBridge" })';
    const used = kitPartsUsed(
      [
        copy("architecture/trussBridge@1a6d2d6027990967", `${bridge}\r\n`, bridge),
        copy("architecture/blockModel@0123456789abcdef", 'component3d({ key: "blockModel", atrium })', 'component3d({ key: "blockModel" })'),
        copy("architecture/towerModel@0123456789abcdef", 'component3d({ key: "towerModel" })', null),
        { config: {}, source: 'component2d({ key: "car" })', given: null },
      ],
      { trussBridge: 1, blockModel: 1, car: 2 },
    );
    assert.deepEqual(used, [
      { id: "architecture/trussBridge", changed: false },
      { id: "architecture/blockModel", changed: true },
    ]);
  });

  test("weighs a wrong use as it does a missed one", () => {
    const part = (id, changed = false) => ({ id, changed });
    assert.equal(kitVerdict({ use: ["a/b"] }, [part("a/b")]), "right");
    assert.equal(kitVerdict({ use: ["a/b"] }, []), "missed");
    assert.equal(kitVerdict({ use: ["a/b"] }, [part("a/b"), part("a/c")]), "wrong");
    assert.equal(kitVerdict({ change: ["a/b"], may: ["a/c"] }, [part("a/b", true), part("a/c")]), "right");
    assert.equal(kitVerdict({ change: ["a/b"] }, [part("a/b")]), "unchanged");
    assert.equal(kitVerdict({ avoid: true }, []), "right");
    assert.equal(kitVerdict({ avoid: true }, [part("a/b")]), "wrong");
  });
});

describe("sceneApproach", () => {
  const scene = (nodes) => ({ tracks: [{ startAt: 0, duration: 1, clip: { nodes } }] });
  const shader = { type: "shader", source: "fn fill() {}" };
  test("a 3D stage is the 3D route, shaders inside it included", () => {
    const s = sceneApproach(scene([
      { id: "r", type: "canvas2d" },
      { id: "s", type: "canvas3d", parentId: "r", props: { environment: shader } },
      { id: "w", type: "oceanWater", parentId: "s", props: { fill: [shader] } },
    ]));
    assert.deepEqual(s, { approach: "3d", stages: 1, flatShaders: 0 });
  });
  test("a flat node's shader fill faking the picture is the shader route", () => {
    assert.equal(sceneApproach(scene([{ id: "r", type: "canvas2d" }, { id: "q", type: "rect", parentId: "r", props: { fill: [shader] } }])).approach, "shader");
    assert.equal(sceneApproach(scene([{ id: "r", type: "canvas2d" }, { id: "q", type: "rect", parentId: "r", props: { fill: "#fff" } }])).approach, "2d");
  });
  test("both is mixed", () => {
    assert.equal(sceneApproach({ tracks: [
      scene([{ id: "q", type: "rect", props: { fill: shader } }]).tracks[0],
      scene([{ id: "s", type: "canvas3d" }]).tracks[0],
    ] }).approach, "mixed");
  });
});

describe("sheetFrames", () => {
  test("samples every step and keeps both sides of each cut", () => {
    const frames = sheetFrames(doc, 1);
    assert.deepEqual(frames, [0, 30, 59, 60, 90, 104]);
  });
  test("never goes past the last frame", () => {
    assert.ok(sheetFrames(doc, 0.5).every((f) => f <= 104));
  });
});

describe("componentKeys", () => {
  test("finds every declared key", () => {
    const src = "export const Car = component2d({ key: 'car', state: {} });\nconst W = component3d({\n  key: \"wheel-3d\" })";
    assert.deepEqual(componentKeys(src), ["car", "wheel-3d"]);
  });
});

describe("image fingerprints", () => {
  test("dHash of a left-to-right ramp is all zeros, and hamming counts differing bits", () => {
    const ramp = Array.from({ length: 72 }, (_, i) => (i % 9) * 10);
    assert.equal(dHash(ramp), "0000000000000000");
    assert.equal(hamming("0000000000000000", "000000000000000f"), 4);
  });
  test("deltaE is zero for one colour and large for black against white", () => {
    assert.equal(Math.round(deltaE([10, 20, 30], [10, 20, 30])), 0);
    assert.ok(deltaE([0, 0, 0], [255, 255, 255]) > 99);
  });
  test("dominantColour picks the most common bucket", () => {
    const px = [[250, 240, 224], [252, 242, 226], [20, 20, 20]];
    assert.deepEqual(dominantColour(px), [255, 255, 224]);
  });
  test("lookDiversity counts near-identical looks", () => {
    const cream = { dominant: [240, 232, 220] };
    const cream2 = { dominant: [236, 228, 214] };
    const navy = { dominant: [16, 24, 48] };
    const d = lookDiversity([cream, cream2, navy, null]);
    assert.equal(d.pairs, 3);
    assert.equal(d.closePairs, 1);
  });
});

describe("blind judging", () => {
  test("shuffles reproducibly", () => {
    assert.deepEqual(shuffled([1, 2, 3, 4, 5], 7), shuffled([1, 2, 3, 4, 5], 7));
    assert.deepEqual([...shuffled([1, 2, 3, 4, 5], 7)].sort(), [1, 2, 3, 4, 5]);
  });
  test("the judge prompt names every label and its sheets, and asks for every criterion", () => {
    const text = judgePrompt({ request: "Make X", kind: "video", rubric: "RUBRIC", runs: [{ label: "R1", sheets: ["/a/1.png"] }, { label: "R2", sheets: ["/b/1.png"] }] });
    for (const part of ["Make X", "RUBRIC", "R1:", "/a/1.png", "R2:", "/b/1.png", '"overall":0', '"fix"']) assert.ok(text.includes(part), part);
  });
  test("extractJson reads an object out of prose", () => {
    assert.deepEqual(extractJson('Sure.\n{"runs":{"R1":{"overall":7}}}\nDone'), { runs: { R1: { overall: 7 } } });
    assert.equal(extractJson("no json"), null);
  });
});

describe("run.mjs", () => {
  test("a session loads only the variant plugin, no user settings and no MCP servers", () => {
    const args = claudeArgs({ plugin: "/p", model: "m" });
    for (const flag of ["-p", "--plugin-dir", "--setting-sources", "--strict-mcp-config", "--no-session-persistence"]) assert.ok(args.includes(flag), flag);
    assert.equal(args[args.indexOf("--plugin-dir") + 1], "/p");
    assert.equal(args[args.indexOf("--setting-sources") + 1], "project");
    assert.ok(args.indexOf("--allowedTools") < args.indexOf("--append-system-prompt"), "the tool list is closed by the next flag");
  });
  test("resultOf reads the last result event", () => {
    const t = [
      '{"type":"system"}',
      '{"type":"result","is_error":false,"duration_ms":61000,"num_turns":9,"total_cost_usd":1.5,"usage":{"input_tokens":10,"output_tokens":20,"cache_read_input_tokens":30,"cache_creation_input_tokens":40},"result":"ok"}',
    ].join("\n");
    const r = resultOf(t);
    assert.equal(r.ok, true);
    assert.equal(r.seconds, 61);
    assert.deepEqual(r.tokens, { input: 10, output: 20, cacheRead: 30, cacheWrite: 40 });
    assert.equal(resultOf('{"type":"assistant"}').ok, false);
  });
  test("pool keeps order and limits concurrency", async () => {
    let live = 0;
    let peak = 0;
    const out = await pool([3, 1, 2, 5, 4], 2, async (n) => {
      live++;
      peak = Math.max(peak, live);
      await new Promise((r) => setTimeout(r, n * 3));
      live--;
      return n * 10;
    });
    assert.deepEqual(out, [30, 10, 20, 50, 40]);
    assert.equal(peak, 2);
  });
});

describe("merge.mjs", () => {
  test("points the merged batch at each batch's runs and refuses a repeated variant name", async () => {
    const { mergeBatches } = await import("../eval/merge.mjs");
    const a = { dir: "/r/a", batch: { variants: [{ name: "base" }], prompts: ["ev"], seeds: 2, runs: [{ variant: "base", prompt: "ev", seed: 1, dir: "base/ev-s1" }] } };
    const b = { dir: "/r/b", batch: { variants: [{ name: "next" }], prompts: ["ev", "spoke"], seeds: 1, runs: [{ variant: "next", prompt: "ev", seed: 1, dir: "next/ev-s1" }] } };
    const m = mergeBatches("/r/both", [a, b]);
    assert.deepEqual(m.variants.map((v) => v.name), ["base", "next"]);
    assert.deepEqual(m.prompts, ["ev", "spoke"]);
    assert.equal(m.seeds, 2);
    assert.deepEqual(m.runs.map((r) => r.dir), ["../a/base/ev-s1", "../b/next/ev-s1"]);
    assert.throws(() => mergeBatches("/r/both", [a, a]), /more than one batch/);
  });
});
