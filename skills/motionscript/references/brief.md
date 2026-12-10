# The brief: direct before you build

Write `BRIEF.md` in the project folder before the first node. Keep it under a page. It is where the piece gets an idea and a look of its own; skipping it is how every video ends up with the same centred title on the same dark background.

Skip it only for a change to an existing project; then read the project's `BRIEF.md` if it has one and keep to it.

## What goes in it

1. **The idea in one line,** beyond the literal request: a metaphor, a through-line or a payoff. "Global EV sales" is a topic; "the bars become cars, and one in five lights up" is an idea.
2. **Format:** where it is watched, the size, the length, and with or without narration (`craft.md`).
3. **The look:**
   - a palette of 3–4 colours, one dominant, one sharp accent, as theme colours;
   - one display face and one text face (`fonts add`);
   - one visual motif that recurs (a grid, a hand-drawn line, a halftone, a cut-paper edge, a single colour block);
   - a composition habit: where the hero sits, how much of the frame is empty, whether text is set large and off-centre or small and anchored.

   **Name the two most obvious looks for this subject** and choose something else. A meditation app is not automatically pale blue and lavender; an energy explainer is not automatically dark with a glowing green.
4. **The cast:** the 1–4 hero objects the piece is about (a heat pump, a gauge, a phone, a lighthouse, a map pin). For each, say whether a built-in or kit node already is that object (`nodes --json`: charts, maps, math, code, 3D shapes). If none is, and it moves or changes, it is a component (`components.md`).
5. **The shots:** one line per beat, with its seconds:
   - what the beat shows;
   - what moves, and how (snappy, weighty, floaty);
   - what carries across into the next beat (`motion.md`, "Scene to scene").

## Banned defaults

Never land on these unless the person asks for them:

- a dark navy or black background with neon, cyan or purple glow;
- a cream or off-white paper background with a single orange or terracotta accent, used for everything;
- a centred title in Inter or another system sans that fades in;
- floating circles, blobs or gradient orbs as decoration;
- every element entering the same way;
- a flat colour wipe or a fade through black between scenes;
- icons faked from a circle and a letter;
- the same layout as the last piece you made: if you made one recently, change where the hero sits.

## When the person is here

Before building the whole piece, show them the look. Make 2–3 stills of the opening frame in clearly different looks (different palettes, faces and compositions, not three shades of one idea), show them side by side, and wait for a pick. Build in the chosen look. When nobody can answer (an automated run, or the person said to go ahead), choose one yourself and say which in your last message.

## Example

```markdown
# Heat pump explainer

**Idea:** a heat pump is a fridge run backwards: the house is the cold box's outside.
**Format:** 1920×1080, 40 s, narrated, YouTube.
**Look:** bg #1d3b53 slate, ink #f6f1e7, warm #ff8a3d, cold #7fd1e8. Display: Archivo Black; text: Archivo.
Motif: a single refrigerant line that runs through every scene. Hero right of centre, text top-left, a third of the frame empty.
Avoid: dark navy with glowing blue; cream paper with orange.
**Cast:**
- heatPump (component): outdoor unit, fan spins with `run`, frost builds with `frost`.
- house (component): walls, windows glow with `warm`.
- refrigerantLoop (component): the line, colour runs cold→warm with `flow`.
**Shots:**
1. 0–6 s: cold yard, the unit's fan spins up (snappy); the camera pushes toward the unit.
2. 6–14 s: through the unit, the loop draws itself to the house (weighty); the same line carries across.
3. 14–24 s: the line runs warm and the windows glow one by one (stagger 0.1 s).
…
```
