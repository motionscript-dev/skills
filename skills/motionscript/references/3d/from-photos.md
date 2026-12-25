# A 3D model from photos

The camera first, then a rough model, then `compare` says what is wrong and by how much. Never fit a model to a photo by eye: a wrong camera looks just like a wrong model.

Read this, one modeling chapter (`modeling.md` for made things, `sculpting.md` for grown ones), then `materials.md` and `light.md` when the form stands.

## 1. Look, and write down what is true

Open every photo. Note, in `BRIEF.md`: what stands on the ground, what is mirrored, what is level or upright, which sides no photo shows, and one real size. Ask for a size if nobody gave one: nothing can tell you that a lone size is false. If you take a usual one (a door is about 2.1 m), say so: everything is as wrong as that.

Three photos or more, 40 to 100 degrees apart, give a good answer. One or two work with more relations and are less sure.

## 2. Mark points

`motionscript camera <photo> --region x,y,w,h --out look/a.png --json` enlarges a part under a grid of the photo's own pixels. Read each point off a close-up, never off the whole photo.

Mark 8 to 17 spots, near and far, high and low, and **at least 6 in every photo**. Give a spot the same name in each photo. A building or a product wants 20 to 50: each mark in two photos comes back as a measured place, so mark the corners of every window, step and panel you will build.

- **Best: hard corners** (roof, window frame, step, printed edge). They come out within a pixel.
- **Good: small round things** (an eye, a tip, a nail).
- **Bad: the edge of a round form.** The outline of a cheek, or the lowest edge of a round foot, is another spot from each side. For a foot, mark the middle of its sole: a little above its lowest edge. The same goes for a "corner" where one thing only hides another.

```json
{
  "photos": [
    { "name": "p1", "file": "photos/1.jpg" },
    { "name": "p2", "file": "photos/2.jpg", "from": "front" }
  ],
  "sameLens": true,
  "points": [
    { "name": "ridge left", "pixels": { "p1": [482, 228], "p2": [349, 206] } },
    { "name": "ridge right", "pixels": { "p1": [1263, 171], "p2": [1195, 231] } }
  ],
  "relations": [
    { "mirrored": ["ridge left", "ridge right"] },
    { "ground": ["wall front left", "wall front right"] },
    { "distance": 2.1, "between": ["door top left", "door bottom left"] }
  ]
}
```

- `"from": "front"` on the photo taken nearest to the front turns the model to face +z. Without it the model may come out back to front.
- `sameLens` when one camera took them all, uncropped.
- Other relations: `middle` (on the mirror plane), `level`, `above`, `plane`, `line`, `nearer`. Add `lines` (`{ from, to, along: "y" }`) for upright edges and `circles` for rims when there are few points.
- **Say only what you are sure of.** A tail or a hanging strap is not in the `middle`.

## 3. Solve the cameras

`motionscript camera points.json` writes `points.camera.json`. Read it in this order:

1. `warnings`, `leftOut`, `unsure`, `flipped`. A relation that was left out is a mistake of yours. **The warning can name the wrong one:** it names what fits worst, and `or` holds the others it could be. Look at all of them, and take relations out one at a time until the warning goes.
2. The pixels each mark is off. Look again at any mark that is off twice as far as the others.
3. "The view is within": under 2 degrees is fine for a soft form, under 1 for a building.
4. "What would help most", then solve again.

The places it prints are your measurements. What no mark gives (how thick a leg is, how high a back) you read off the photo: at the subject, one pixel is `2 × distance × tan(fov / 2) ÷ the photo's height` metres, with that photo's `distance` and `fov`. Take widths from the front photo and lengths from the side one, at 5 or 6 heights each.

**Only the total height is known?** Solve with a guessed `distance`, compare the printed height of the highest mark with the real one, correct the guess by the same factor and solve again.

## 4. Outline each photo

`compare` needs the subject cut out. Add to each photo either

- `"mask": "photos/mask-1.png"`, white on black, best made by a small script when the subject's colour stands apart, or
- `"outline": [[[301, 408], [482, 228], …]]`: closed lines of pixels, so there are three brackets.

Trace what you will model. Leave out what stands in front, and draw the hidden edge from corner to corner, by the printed places. A second outline beside the first is added; one inside it is a hole. Solve once more, so that the outlines are in the camera file.

## 5. Rough model, then compare

Build the large masses only, from the printed places. Then:

1. `motionscript check --json`, and read its warnings. When one step of a solid is wrong the whole solid is left out, `check` still ends well, and only its warnings say which step.
2. `motionscript compare --camera points.camera.json` (without `--json` the list is easier to read; with it, the list is in `differences`). Keep each round's sheets.

   The clip must show the model at that moment: with several tracks, `--at` says which.

What the list says:

1. **"The whole model…" comes first and alone.** Move or scale all of it, compare again. The other entries are only true after that.
2. Then the first two or three entries, no more. Compare again.
3. **`lacks`** means a part or a hole that isn't there. Add it, don't stretch a neighbour.
4. The same error on every photo is a wrong size. An error that leans one way in one photo only is that photo's camera: give it more marks.
5. An entry about something you left out of the outline, or traced wrongly, is not an error of the model.

Look at the picture before you act on an entry. It names the nearest part, which is not always the one at fault, and it can't see that an ear opens the wrong way.

## 6. When to stop

| | First compare | After the large errors |
|---|---|---|
| Something with corners, sizes from marks | 95% and more | 97 to 99% |
| A grown form | 84 to 92% | 92 to 97%, in 4 or 5 rounds |

Stop when two rounds together bring less than 1 point. The list never runs dry. Then:

- Details no outline shows: creases, panels, rings, nails. Compare them by eye, the photo beside a `still` from the same side.
- `motionscript review --component <key>`: six sides in clay. Look at the sides no photo showed.
- **What no photo shows stays plain.** Don't mirror windows, seams or marks onto an unseen side. Say in your answer what you guessed.
- Then materials and light. A high overlap says nothing about how real it looks.
