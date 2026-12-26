# Craft: one thing at a time

These rules apply to every video, short or deck you make with Motionscript, whoever makes it. They are the same rules Motionscript's own templates are held to. The numbers are working numbers; the rules behind them are firm.

## Rules

1. **One thing at a time.** Show one idea, and one picture that shows it, at any moment. A frame that needs "and" is two beats. Three steps are three beats, one after another, not three columns.
2. **As few tracks as it can be made in.** Each track's clip is a fresh timeline that starts its nodes over (in the app, a track is a scene).
   - Start a new track only when most of what is on screen is cleared away and mostly new nodes replace it. Never start one for meaning or to keep things tidy: a new point, step or section is a beat, later on the same clip.
   - While the plot, map, chart, code, hero or background stays, the next beat goes on the same clip: a `morphTo`, a camera move or the next formula placed after the last command. Bring a few nodes in with `startAt`, and fade out the ones that leave before their `endAt`.
   - A clip of up to about 30 seconds is usually one track. A video of a minute or two is two to four.
   - A deck is different: every slide is a scene.
3. **No more text than one short sentence.** About eight words, set large.
   - Nothing sits beside it: no kicker, caption, footnote, chapter slug, page number or source line, and no second figure.
   - A number on its own counts as the sentence.
   - A word or two inside the picture is allowed only where the picture cannot be read without it.
   - A label that belongs to one beat is on screen for that beat only. Give it `startAt`/`endAt` and fade it out as it leaves.
   - Code and formulas are pictures, not text. A video that teaches programming or computer science shows real code in at least one beat: a `code` node of 3 to 10 correct lines, walked through with `spotlight` as the narration names each line. One about mathematics, or physics or statistics that rests on it, states its key relation as a `latex` node, written on with `writeTo`; never set a formula as plain text. Leave them out when the person asks for none, or when the piece only mentions the subject (a logo, a title card).
4. **The narration explains, the frame shows.** Write what will be said over each beat first, at about 2.5 words a second, and keep it out of the frame. The sentence on screen is the one thing to remember, not the script.
5. **Quick moves, then a hold to read.** One idea at a time, but it moves fast and as one gesture (`motion.md`).
   - An entrance takes 0.3–0.5 s, with a little overshoot.
   - The parts of one picture overlap, each starting 0.06–0.12 s after the last; nobody waits for the previous one to land.
   - Once the sentence lands, the beat holds long enough to read it: 1 s plus 0.25 s a word, at least 1.5 s. With narration the beat lasts as long as its line.
   - During the hold one small thing stays alive (a slow drift, a pulse, a counter settling). No stretch over 2 s has nothing moving.
6. **Format first.** Know where it will be watched before laying anything out, and ask if nobody said.
   - Landscape is 1920×1080.
   - A short for YouTube Shorts or TikTok is 1080×1920. The platform draws its title, caption and buttons over the edges, so the sentence and the picture stay inside a safe area (below). By default keep the top 250 px, the bottom 380 px and the right 180 px clear. Channels and platforms differ: use the person's own margins when they give them, and say which margins you used.
7. **Cut before shrinking.** When it does not fit the length, leave a point out. Never make the type smaller, the beats shorter or the frame fuller to keep one in.

## Safe area

Make the safe area one node, so the margins are explicit and change in one place. Put a `rect` with no `fill` under the root, sized and placed to the safe area, and make every node that must stay readable its child. Backgrounds that should run to the edges stay outside it, under the root.

For a frame `W`×`H` with margins `top`, `bottom`, `left` and `right`:

- `width` = W − left − right, `height` = H − top − bottom
- `x` = (left − right) ÷ 2, `y` = (bottom − top) ÷ 2 (y is up)

The default short (1080×1920, top 250, bottom 380, right 180, left 0):

```json
{ "id": "safe", "type": "rect", "parentId": null, "layerOrder": 1,
  "props": { "width": 900, "height": 1290, "x": -90, "y": 65 } }
```

Children of `safe` are placed from its centre, so `"y": 0` is the middle of the safe area, not of the frame. Give it `flow`, `gap` and `padding` for a stacked layout. To see the margins in stills, give it a `stroke` such as `{ "weight": 4, "fill": "red/70" }` while checking, and remove the stroke before `render` or `open`. When the person changes the margins, recompute the four props and nothing else moves.

## Plan before writing JSON

1. List the beats: for each, the narration line, the one thing on screen, and its length. With narration, length is the line's words ÷ 2.5 plus about half a second; without, it is the entrance plus the reading hold. A beat is at least 2.5 s.
2. Group the beats into pictures. Consecutive beats on the same picture share one track.
3. For each beat, write its moves as commands. The entrance sits at the beat's start, its parts staggered 0.06–0.12 s. The hero's change follows as the entrance lands, overlapping it. The last move lands with the reading hold still left, and one slow move covers the hold.
4. Write `video.json`, then check it and look at the stills.

A worked beat: "Revenue doubled in a year" is 6 words, about 2.4 s of speech, so the beat runs 3 s. The bar chart enters with `enter` from 0 s to 0.6 s. `spotlightCategory` on the last year starts at 0.5 s, as the bars land, and ends at 0.9 s. The total counts up alongside. From 0.9 s the frame holds while the camera drifts in 3 % until 3 s. The next beat is the same chart, so it goes on the same track from 3 s.

## Motion

Timings, eases, overlap, holds and scene changes are in `motion.md`. In short:

- **Entrances** take 0.3–0.5 s with an `out` `back` or `out` `quart` ease. A move across the frame uses `inOut`. Linear suits only a constant drift, or a `countTo` meant to read like a meter.
- **One entrance is one gesture.** A fade and a short rise sharing an `at` count as one move. Two different ideas arriving together do not.
- **Draw the eye** to something already on screen with `pulse`, `wiggle`, `flash` or a chart's spotlight. Don't move it.
- **Carry something across every cut:** an object, a camera move or a shape that grows into the next frame. The last move of a track lands at least 0.4 s before the cut unless it is that carry-over. For a dissolve, overlap two tracks by about half a second and fade the outgoing clip's root (`fadeTo` on `targetId: null`) or its nodes.

## Before calling it done

- Read each beat's text aloud. Is it one short sentence, and would the beat still work with the sound off?
- Name each beat's one thing in three words. A beat that needs more is two beats.
- Read the track list. If a track opens on the picture the last one left, it is the same picture, and its beats belong on that track's timeline.
- Look at frames every 0.25–0.5 s through each beat and either side of each cut, not only at the landings. Is anything popping in, is any stretch dead, does each cut carry something across?
- A deck follows the same rules, with a slide per beat: one idea and one sentence. What the speaker says is not on the slide.
