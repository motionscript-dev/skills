# Review: look at the motion, fix the worst three

A single still shows a layout; it can't show a pop, a dead stretch, a move that's too slow or a cut that jumps. Review the whole timeline as contact sheets, write down what is wrong with frame numbers, fix the worst three problems, and look again.

## 1. Check, including layout

```bash
motionscript check --motion --json
```

Besides document errors, `check` looks at where every node lands once each command settles and warns, at a node's path and a time (`At 1.50s (frame 45), …`), when:

| The message says | It means | Usual fix |
| --- | --- | --- |
| "cut off" | a node runs more than 2 % past the frame edge | move or shrink it, or make the bleed deliberate and big |
| "title-safe" | text sits within 5 % of the edge | pull it in, or inside the safe-area rect for a short |
| "on top of" | text overlaps text | separate them, or let one leave before the other arrives |
| "lies across the edge of" | text half overlaps a large shape | put the text fully on or fully off the shape |
| "spills out" | text's ink is bigger than its box | shorten the line, widen the box, or use a smaller variant |
| "nothing moves" | for more than 2.5 s nothing on screen visibly changes | give the hold one small live move (a 2–4 % drift or scale, a pulse), start the next beat sooner, or cut the beat shorter |

Fix every layout warning unless the overlap is the design. If it is, say so in `REVIEW.md`. `--no-layout` skips this check, for a quick pass while building. `--motion` renders the clip small to find holds that a slow drift hides; it adds a few seconds, so use it once per review round, not on every check.

## 2. Filmstrip

```bash
motionscript filmstrip --json
```

It writes contact sheets into `out/filmstrip/`, six rows of labelled frames per sheet. The frames are one every 0.5 s, the first and last frame of each track (so the two sides of a cut sit next to each other), and the frame where each command settles. The JSON maps each cell to its `frame`, `time`, `track` and `reason`, so a problem you see in a cell has an exact frame to fix.

Read every sheet. To zoom into one move or one cut, use `--from 2s --to 3.5s --every 0.1`.

## 3. Write `REVIEW.md`

Answer each question with frame numbers:

1. **Collisions:** does any text or shape collide, clip, or leave the frame?
2. **Dead stretches:** is there a stretch of more than 2 s where nothing moves?
3. **Pops:** does anything appear or vanish between two neighbouring frames with no move?
4. **Speed:** is any entrance still arriving after 0.5 s, or any move dragging?
5. **Cuts:** does each cut carry something across (an object, a camera move, a shape), or does it jump?
6. **Objects:** do the hero objects read as real, designed objects, or as piles of shapes?
7. **Look:** is it the look in `BRIEF.md`, or has it slid into one of the banned defaults?
8. **Reading:** can every sentence be read in the time it holds (`motion.md`, "Hold to read")?

## 4. Fix the worst three, then look again

Fix the three problems that hurt the piece most, run `check`, and take the filmstrip again. Stop after three rounds, or sooner when nothing on the list is worse than a nitpick. Use `still --at <time> --scale 1` only to check fine detail: type, edges, a component's drawing.

Keep `REVIEW.md` in the project: the next round of changes starts by reading it.
