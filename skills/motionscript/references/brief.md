# The brief: direct before you build

Write `BRIEF.md` in the project folder before the first node. Keep it under a page. It is where the piece gets an idea and a look of its own; skipping it is how every video ends up with the same centred title on the same dark background.

Skip it only for a change to an existing project; then read the project's `BRIEF.md` if it has one and keep to it.

## What goes in it

1. **The idea in one line,** beyond the literal request: a metaphor, a through-line or a payoff. "Global EV sales" is a topic; "the bars become cars, and one in five lights up" is an idea.
2. **Format:** where it is watched, the size, the length, and with or without narration (`craft.md`).
3. **The look:** the theme, by name, after looking at its picture sheet (`themes.md`). It is a starting point for the palette, the faces, the surfaces, the 3D and the motion. Then what this piece adds:
   - where it departs from the theme, and why: a subject that keeps its real colours, a colour or an effect the theme lacks;
   - the plate to learn from for each shot;
   - one visual motif that recurs, from the theme's own ornament or in its hand;
   - a composition habit: where the hero sits, how much of the frame is empty, whether text is set large and off-centre or small and anchored.

   **Name the two most obvious looks for this subject** and choose something else. A meditation app is not automatically pale blue and lavender; an energy explainer is not automatically dark with a glowing green.
4. **The cast:** the 1–4 hero objects the piece is about (a heat pump, a gauge, a phone, a lighthouse, a map pin). For each, say whether a built-in type already is that object (`nodes --json`: charts, maps, math, code, 3D shapes) or a Library kit part does (`kits "<object>" "<object>" --json`, once for all of them). If none is, and it moves or changes, it is a component (`components.md`).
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
- a theme's plate with only the words changed, or a theme followed so closely that every scene looks alike;
- the same layout as the last piece you made: if you made one recently, change where the hero sits.

## When the person is here

Before building the whole piece, show them the look. Show the picture sheets of the 2–3 themes that suit the subject, side by side, and wait for a pick. Build in the chosen look. When nobody can answer (an automated run, or the person said to go ahead), choose one yourself and say which in your last message.

## Example

```markdown
# Heat pump explainer

**Idea:** a heat pump is a fridge run backwards: the house is the cold box's outside.
**Format:** 1920×1080, 40 s, narrated, YouTube.
**Look:** theme `drafting-table`. Shots 1 and 2 start from its `object` plate, shot 3 from `diagram`.
Motif: a single refrigerant line that runs through every scene, in the accent. Hero right of centre, text top-left, a third of the frame empty.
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
