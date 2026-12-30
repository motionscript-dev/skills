# Skill eval

Measures what a change to the skill or the CLI does to what agents actually make. A fixed prompt suite runs through fresh headless Claude Code sessions, once per variant (a plugin folder plus environment) and seed. Every run gets uniform contact sheets and metrics. A blind judge scores the runs, and a report puts them side by side with cost and look diversity.

Not part of the plugin: Claude Code loads only `skills/`. Needs `claude` (signed in), Node 20+ and `ffmpeg` on PATH.

## Run

```sh
cp eval/variants.example.json eval/variants.json   # edit: which plugin folders and CLI builds to compare
node eval/run.mjs --seeds 2                         # every prompt × variant × seed → eval/runs/<time>/
node eval/grade.mjs eval/runs/<time>                # blind judge → grades.json
node eval/report.mjs eval/runs/<time>               # → report.html
```

### Comparing against an earlier batch

A judge's scores are comparable only within one pass. To compare a new variant with a batch you already ran, merge the two and judge them together; the runs are not copied or rerun:

```sh
node eval/merge.mjs eval/runs/compare eval/runs/baseline eval/runs/<new>
node eval/grade.mjs eval/runs/compare && node eval/report.mjs eval/runs/compare
```

Variant names must differ between the merged batches.

### `run.mjs` options
| Option | Effect |
|---|---|
| `--prompts ev,spoke` | Run only these prompts. |
| `--variant next` | Run only this variant. |
| `--seeds 2` | Run each prompt this many times. |
| `--concurrency 3` | Sessions running at once. |
| `--model <id>` | Model for the runs. |
| `--timeout 45` | Minutes before a run is stopped. |
| `--tools Bash,Read,...` | Tools a run may use. |
| `--out <dir>` | Where the batch goes. |

### `grade.mjs` options
| Option | Effect |
|---|---|
| `--model <id>` | Model for the judge. |
| `--seed 7` | Seed for the blind labels. |

## Variants

`variants.json` is a list of `{ name, plugin, env }`. `plugin` is a plugin folder, relative to the file, holding `.claude-plugin/plugin.json`.

- **To compare against a release:** make a worktree of its commit, `git worktree add ../skills-shipped <commit>`.
- **CLI version:** a run uses the CLI its `plugin.json` pins. Set `env.MOTIONSCRIPT_CLI_BIN` to a built `bin.js` to test an unreleased CLI.

## What a run is

`runs/<batch>/<variant>/<prompt>-s<seed>/` holds:

| Path | Contents |
|---|---|
| `project/` | The agent's working folder: its project and `out/`. |
| `tmp/`, `home/` | Its own temp folder and `MOTIONSCRIPT_HOME`. Runs never share scratch files or style history, and no editor is registered. |
| `transcript.jsonl`, `result.json` | The session, with turns, time, tokens and cost. |
| `sheets/` | Contact sheets made by the harness: frames every 0.5 s or more, both sides of every cut. Stills use their finished PNGs. |
| `metrics.json` | Node and primitive counts, how the scene is drawn (`scene`), components declared and used, Library kit parts used (`kits`), `check` results, outputs, and a colour/layout fingerprint of a frame at 60 %. |

Each session:
- runs `claude -p` with `--plugin-dir <variant>`, `--setting-sources project` (so your installed plugins and settings stay out) and `--strict-mcp-config` (no app tools);
- may only use the tools in `--tools`;
- has an appended system note: nobody answers questions, build headlessly in the working folder, and deliver to `./out`.

## Prompts and rubric

`prompts.json` holds the suite:
- explainer, promo, data, deck, poster, 3D, a vertical short and a narrated explainer;
- broad and specific requests;
- `animated: false` marks a still.
- `expect: { "approach": "3d" }` checks how the scene is drawn: `metrics.json` gets `scene` (`3d` on a 3D stage, `shader` when a flat node's shader fill fakes the picture, `mixed`, or `2d`) and `expected.met`, and the report marks a miss. `glasstank` uses it: a 3D subject must be built on a `canvas3d`, not painted as one shader.
- `expect: { "kits": … }` checks how a run judged the Library kits: `{ "use": [ids] }` when a part fits, `{ "change": [ids] }` when its copy has to be changed, `{ "avoid": true }` when kits should be left alone, with `may` for parts that are fine beside them. `metrics.json` gets `kits.used` and `kits.verdict`: `right`, `missed`, `unchanged` or `wrong`, a wrong use being as much a failure as a missed one. `truss`, `cradle` and `leaning` have a part that fits, `library` one to change, and `ebike` and `rent` none (`rent` is a plain chart, about houses). The runs need a CLI with `kits` and somewhere to read them: until kits are hosted, set `MOTIONSCRIPT_KITS_URL` in a variant's `env` to the local Studio stack's (`packages/cli/README.md`, "Library kits"). What only the app can add (looks, brushes, grades) is not covered here.

`rubric.md` is what the judge scores, 1–10 each: idea, composition, typography, colour, motion, objects, craft, plus an overall score and one fix.

The judge sees each prompt's runs under shuffled labels (R1, R2…) and reads every sheet.

## Reading the report

The summary compares variants on:
- judge score, split between animated pieces and stills;
- the share of animated runs that use components;
- primitives per document;
- **look collisions**: pairs of runs whose dominant colours are within ΔE 15, which catches every run landing on the same palette;
- time, tokens, cost and check warnings.

Below that, every prompt shows each run's first sheet with its scores and the judge's one fix.

Judge scores are a guide; look at the sheets. With one seed a difference of a point is noise; use `--seeds 2` or more before deciding anything.
