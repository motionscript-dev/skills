# A 3D model from photos

The camera first, then a rough model, then `compare` says what is wrong and by how much, then the surface. Never fit a model to a photo by eye: a wrong camera looks just like a wrong model.

Read one modeling chapter too (`modeling.md` for made things, `sculpting.md` for grown ones); `materials.md` and `light.md` when the form stands.

## 1. Look, and write down what is true

Open every photo. Note what stands on the ground, what is mirrored, what is level or upright, which sides no photo shows, and one real size. Ask for a size: nothing can tell you that a lone one is false. If you take a usual one (a door, 2.1 m), say so.

Three photos or more, 40 to 100 degrees apart, are best; one or two need more relations.

## 2. Mark points

`motionscript camera photos/1.jpg --region "door:100,200,300,400 sill:120,610,80,40" --out look/a.png` enlarges up to 12 parts on one sheet, under a grid of the photo's own pixels. Read each point off a close-up, never off the whole photo.

Mark 8 to 17 spots, near and far, high and low, and **at least 6 in every photo**. Give a spot the same name in each photo. A building or a product wants 20 to 50: each mark in two photos comes back as a measured place, so mark the corners of every window, step and panel you will build.

- **Best: hard corners** (roof, step, printed edge), within a pixel. **Good: small round things** (an eye, a tip, a nail).
- **Bad: the edge of a round form**, or a "corner" where one thing only hides another: it is another spot from each side. For a foot, mark the middle of its sole, a little above its lowest edge.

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

- `"from": "front"` on the photo taken nearest to the front turns the model to face +z.
- `sameLens`: one camera took them all, uncropped.
- Other relations: `middle` (on the mirror plane), `level`, `above`, `plane`, `line`, `nearer`. Add `lines` (`{ from, to, along: "y" }`) for upright edges and `circles` for rims when there are few points.
- **Say only what you are sure of.** A tail is not in the `middle`.

## 3. Solve the cameras

`motionscript camera points.json` writes `points.camera.json`. Read it in this order:

1. `warnings`, `leftOut`, `unsure`, `flipped`. A relation that was left out is a mistake of yours. The warning lists every word that could be the false one, the likeliest first. Look at each in the photos.
2. The pixels each mark is off. Look again at any mark that is off twice as far as the others.
3. "The view is within": under 2 degrees is fine for a soft form, under 1 for a building.
4. "What would help most". Then solve again.

The places it prints are your measurements; it also says where a photo has a spot you didn't mark. **What only one photo shows** (how thick a post is, how wide a leg, a window) you mark in `places` and read off with `measure`. Neither moves the cameras. Add them to the points file:

```json fragment
"places": [
  { "name": "post left edge", "photo": "p1", "pixel": [555, 755], "on": { "beside": "post foot" } },
  { "name": "post right edge", "photo": "p1", "pixel": [571, 755], "on": { "beside": "post foot" } },
  { "name": "sill corner", "photo": "p2", "pixel": [402, 610], "on": { "z": "wall front left" } }
],
"measure": [["post left edge", "post right edge"]]
```

`on` says where the spot lies: `{ "beside": "a mark" }` is as deep in the photo as that mark, right for a thickness; `{ "z": "a mark" }` is the wall that mark is on; `"ground"` is the ground. The answer says how far off it may be: on a wall seen nearly edge-on, a lot. For a grown form measure the widths of trunk and limbs at 5 or 6 heights, from the front photo and from the side one.

**Only the total height is known?** Solve with a guessed `distance`, then correct it by the factor the printed height is off, and solve again.

## 4. Outline each photo

`compare` needs the subject cut out. Give each photo a rough line, and what stands in front of the subject:

```json fragment
{ "name": "p1", "file": "photos/1.jpg",
  "rough": [[[301, 408], [482, 228], [760, 214], [905, 410]]],
  "hidden": [[620, 700, 180, 120]] }
```

- `rough` is 20 to 60 points round the subject, each within about 10 pixels of its edge, and one more line for each hole you can see through. Lines are lists in a list: three brackets. `camera points.json` moves them to the edge and writes them as the `outline`.
- `hidden` is a box `[x, y, w, h]` or a closed line round each thing in front: a bush, a bench, grass over a foot. Nothing is judged there. Trace on across it, roughly.
- **Look once:** `motionscript camera points.json --photo p1 --out look/p1.png`. It prints the spots it isn't sure of as `--region "…"`: look at those, put points of the line on the edge there, solve again. It loses the edge where subject and ground have one colour.

## 5. Rough model, then compare

Build the large masses only, from the printed places. Then:

1. `motionscript check --json`. It fails when an object is missing and names the step.
2. `motionscript compare --camera points.camera.json --out rounds/r1`: a folder, one sheet for each photo. NOT COMPLETE (exit code 3) means a part of the model isn't in the picture, so the numbers are worth nothing. With several tracks, see that it names the right one.

What the list says:

1. **"The whole model…" comes first and alone.** Move or scale all of it, compare again. The other entries are only true after that.
2. Then the first two or three entries, no more. Compare again.
3. **`lacks`** means a part or a hole that isn't there. Add it, don't stretch a neighbour.
4. The same error on every photo is a wrong size. An error that leans one way in one photo only is that photo's camera: give it more marks.
5. An entry at a spot `camera` wasn't sure of is as likely the outline's fault. Look at the line first.

Look at the picture before you act on an entry: it names the nearest part, not always the one at fault.

## 6. When to stop

Expect 95% at first and 97 to 99% at the end for things with corners, 84 to 92% and then 92 to 97% for grown forms, in 3 to 5 rounds.

Stop when two rounds together bring less than 1 point. The list never runs dry. Then:

- Details no outline shows: folds, panels, rings, nails. Compare them by eye, the photo beside a `still` from the same side.
- `motionscript review --component <key>` shows six sides in clay, also those no photo showed.
- **What no photo shows stays plain**: no mirrored windows or marks. Say in your answer what you guessed.
- **Now leave the form and work on the surface**: `materials.md`, then `light.md`. The overlap says nothing about how real it looks. A model at 97% with a bare `fill` is a plastic toy.
