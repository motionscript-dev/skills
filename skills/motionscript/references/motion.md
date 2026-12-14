# Motion: snappy, connected, then hold to read

Good motion design is quick and continuous. Things arrive fast with a little overshoot, several parts move together as one gesture, the eye always has somewhere to go, and a scene hands the viewer to the next one instead of stopping. Then the frame holds still long enough to read. Slowness reads as cheap, and so do dead stretches and hard pops.

`craft.md` still decides *what* is on screen: one idea and one picture at a time. This file decides how it moves.

## Timing

| Move | Duration | Ease |
| --- | --- | --- |
| An entrance (fade plus a short rise or scale) | 0.3–0.5 s | `{"kind":"out","args":"back"}` or `out` `quart` |
| A move across the frame, a camera move | 0.5–0.9 s | `inOut` `cubic` or `quart` |
| A state change on a hero object (a level fills, a needle swings) | 0.4–0.8 s | `out` `cubic`; `out` `back` for a mechanical snap |
| An exit | 0.2–0.35 s | `in` `cubic` |
| Drawing a line or a path (`progressTo`, `writeTo`) | 0.6–1.2 s | `inOut` `cubic` |
| A number counting up (`countTo`) | as long as the bar or line it belongs to | the same ease as that move |

Easing families are `sine`, `quad`, `cubic`, `quart`, `quint`, `expo`, `circ`, `back`, `elastic` and `bounce`, each `in`, `out` or `inOut`. `back` gives the overshoot, about 10 %; `{ "type": "back", "overshoot": 1.3 }` softens it to about 6 %, and a larger number pushes it further. Keep `elastic` and `bounce` for something that really is springy or dropped.

## Overlap: one gesture, many parts

- **Stagger, don't queue.** When parts of one picture arrive (bars, list items, letters, the pieces of an object), start each 0.06–0.12 s after the last. They overlap; nobody waits for the previous one to land.
- **Lead with the hero.** The object the beat is about moves first; supporting parts follow within 0.2 s.
- **One gesture per idea.** A fade, a rise and a scale on the same thing share an `at`. Two unrelated things arriving at once is still two ideas: that is a craft problem, not a motion one.
- **Next idea, not next frame.** The next beat's entrance may begin while the previous beat's last move eases out, as long as the previous text has had its reading hold.

## Hold to read

Once a beat's sentence has landed, hold it for **1 s plus 0.25 s per word, and at least 1.5 s**. With narration, the beat lasts as long as its line (words ÷ 2.5 s) and the hold is whatever is left.

During a hold something small stays alive, so the frame is never dead: a slow drift or scale of 2–4 % across the hold (`linear` or `inOut` `sine`), a `pulse` on the number that matters, a counter still settling, a light sweep. Only one thing lives at a time, and it never pulls the eye off the sentence.

No stretch of more than 2 s may pass with nothing moving at all, except the final frame of a still-like ending.

## Scene to scene

A cut should carry something across. In order of preference:

1. **Match cut on an object.** The hero object ends the scene where it starts the next one, at the same size and heading (a bar becomes a car, a phone screen becomes the next scene's background). The last frame of one track and the first frame of the next are the same picture.
2. **Camera move.** Push in, pan or rotate through the cut, with the same speed and direction either side.
3. **A shape that grows into the next frame.** A circle, a line or a card from scene A expands to fill the frame and becomes scene B's background.
4. **Overlap and dissolve,** half a second, as a last resort.

Never cut to a flat colour wipe or a fade through black between ideas of one piece. Never let a move run into a hard cut by accident: the last move of a track lands at least 0.4 s before the cut, unless it is the match cut itself.

## Hero objects move as objects

A heat pump's fan spins, a gauge's needle swings, a lamp's beam sweeps: give the object a state and a named command that changes it, so one command moves all its parts together (`components.md` when the person's project has components). Moving its parts one by one with separate `moveTo`s on loose shapes looks like a puppet with the strings showing.

## Check yourself

- Look at frames every 0.25–0.5 s across each beat, not just where it lands. A move you can't see in two neighbouring frames is too slow; a part that is on screen in one frame and absent in the frame before popped in.
- Read the frames either side of each cut: is something the same in both?
- Count the seconds between the last move and the next one. More than 2 s with nothing moving is a dead stretch.
