# A 3D model from photos

The order: `camera`, a rough model, `compare` until the outlines fit, `form` for an uneven surface, `wrap` for its colour. Never fit a model by eye: a wrong camera looks just like a wrong model.

**Choose how to build it:**

- **Made things**, with flat faces and round parts (a house, a chair, a camera): solids, `modeling.md`.
- **A likeness or a grown thing** (a statue, a face, an animal, a stump): `sculpting.md`. Then `form` (section 7).

## 1. Look, and write down what is true

Open every photo. Note what stands on the ground, what is mirrored, what is level or upright, which sides no photo shows, and one real size. Ask for a size: nothing can tell you that a lone one is false. If you take a usual one (a door, 2.1 m), say so.

Three photos or more, 40 to 100 degrees apart, are best for the cameras; one or two need more relations. `form` wants neighbours 15 to 30 degrees apart: ask for those if you can.

## 2. Mark points

`motionscript camera photos/1.jpg --region "door:100,200,300,400 sill:120,610,80,40" --out look/a.png` enlarges up to 12 parts on one sheet, under a grid of the photo's own pixels. Read each point off a close-up.

Mark 8 to 17 spots, near and far, high and low, **at least 6 in every photo**, each under the same name everywhere. A building or a product wants 20 to 50: a mark in two photos comes back as a measured place, so mark the corners of every window, step and panel.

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
- Other relations: `middle` (on the mirror plane), `level`, `above`, `plane`, `line`, `nearer`. Few points, or a model that leans? Put `"lines": [{ "from": [300, 2955], "to": [1100, 2948], "along": "x" }]` into the photo's own entry: the edges of a base or a floor (`x`, `z`), an upright edge (`y`). `circles` for rims.
- **Say only what you are sure of.**

## 3. Solve the cameras

`motionscript camera points.json` writes `points.camera.json`. Read it in this order:

1. `warnings`, `leftOut`, `unsure`, `flipped`. A relation that was left out is a mistake of yours. The warning lists every word that could be the false one, the likeliest first. Look at each in the photos.
2. The pixels each mark is off. Look again at one that is off twice as far as the others.
3. "The view is within": under 2 degrees is fine for a soft form, under 1 for a building.
4. "What would help most". Then solve again.

The places it prints are your measurements. **What only one photo shows** (how thick a post is, how wide a leg, a window) you mark in `places` and read off with `measure`. Neither moves the cameras. Add them to the points file:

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

- `rough` is 20 to 60 points round the subject, each within about 10 pixels of its edge, and one more line for each hole you can see through. Or give the photo a finished cut-out, `"mask": "photos/1-mask.png"`, white on black. Lines are lists in a list: three brackets. `camera points.json` moves them to the edge and writes them as the `outline`.
- `hidden` is a box `[x, y, w, h]` or a closed line round **everything** in front: a bush, a bench, a post, grass over a foot. Nothing is judged there, and `wrap` takes no colour from there. Keep it close to the thing. Trace on across it.
- **Look once:** `motionscript camera points.json --photo p1 --out look/p1.png`. It prints the spots it isn't sure of as `--region "…"`: look at those, put points of the line on the edge there, solve again. It loses the edge where subject and ground have one colour.

## 5. Rough model, then compare

Build the large masses only, from the printed places. Then:

1. `motionscript check --json`. It fails when an object is missing and names the step.
2. `motionscript compare --camera points.camera.json --out rounds/r1`: a folder, one sheet for each photo. NOT COMPLETE (exit code 3) means a part of the model isn't in the picture, so the numbers are worth nothing. With several tracks, see that it names the right one.

What the list says:

1. **"The whole model…" comes first and alone.** Move or scale all of it, compare again. The other entries are only true after that.
2. Then the first two or three entries, no more. Compare again.
3. **`lacks`** means a part or a hole that isn't there. Add it, don't stretch a neighbour.
4. The same error on every photo is a wrong size. One that leans one way in one photo only is that photo's camera: give it more marks.
5. An entry at a spot `camera` wasn't sure of is as likely the outline's fault. Look at the line first.

Look at the picture before you act on an entry: it names the nearest part, not always the one at fault.

## 6. When to stop

Expect 95% at first and 97 to 99% at the end for things with corners, 84 to 92% and then 92 to 97% for grown forms, in 3 to 5 rounds.

Stop when two rounds together bring less than 1 point. Then:

- Details no outline shows: folds, panels, rings, nails. `motionscript compare --camera points.camera.json --photo p2 --region 560,150,480,480 --out look/head` puts that part of the photo beside the model, enlarged.
- `motionscript review --component <key>` shows six sides in clay, also those no photo showed.
- **What no photo shows stays plain**: no mirrored windows or marks. Say what you guessed.

**A face is not in the outline.** A statue at 96% can have another person's face, and people look there first. As soon as the masses stand, look at the head alone with `--region`, from the front and the side, and after each change to it. Give it as many rounds as all the rest ("The face" in `sculpting.md`).

## 7. The fine form: `form`

For an uneven surface with a pattern or grain (skin, bark, stone, carving), when the outlines fit:

`motionscript form --camera points.camera.json --start stump --name stump --out look/form.png`

`--start` is your component, or a `.glb`. The photos move it where they show it. It writes `public/forms/stump.glb`, which takes the place of your component as a `model3d` node (`src: "forms/stump.glb"`), and `stump.form.camera.json`: **use those cameras from then on**, for `compare` and `wrap`.

- **Not for flat faces, clean curves, glaze or polish**: it dents them. A jug and a radio came out worse than they went in.
- Uneven and smooth in one, such as a rock on a plinth: outline only the uneven part, start from that part alone, and put the hand-made rest beside the `.glb`.
- **A figure's head: once more on its own**, for sharper eyes and hair. Copy the first run's camera file, cover all but the head with `hidden`, and start from head and neck alone; then the body the other way round. Both `.glb` files stand in one stage, and `wrap` takes them together, with the first run's cameras. Look at the join: a crumb can hang there.
- Photos more than 48 degrees apart: only their outlines are used.
- Without `--start` only for a compact lump, such as a rock, and only the side the photos show.
- **Look at the sheet** (green measured, amber only seen, pink your start form), then at the clay (`review`), not only at the wrapped model: at the rim a smooth band can take the place of detail.
- Fine work on a side no photo shows, such as hair, comes out smoother than you made it.
- It takes up to 5 minutes and 2.5 GB with four large photos: one run at a time, and only when the outlines fit.

## 8. Lay the photos on

When the form stands and the stage has its light (`light.md`): `motionscript wrap video.json --camera stump.form.camera.json --out look/wrap.png` (without section 7: `points.camera.json`). Paste the lines it prints as the material, and import `Mat` from the SDK. Write no shader for it.

- **For stone, bark, skin, rust, worn plaster, cloth.** Flat paint, glass and polished metal keep materials of your own: a painted house got worse. `--skip frame,door` names them; what is shiny is left out by itself.
- Every photo needs its `outline` or `mask`.
- **Look at the sheet.** Pink is made up. A bench on the wall is a missing `hidden`. Doubled edges, or a colour on its neighbour: a part is off. Mend the form, or skip the part. "Differ in colour" names where to look; "only darker" asks for nothing.
- **More than half made up?** Say so, and ask for a photo of that side.
- **The photos give colour, not relief.** Skin, bark and stone want both: `Mat.wrapped({ ...wrap, roughness: 0.9, maps: hide, relief: { normal: 0.6, occlusion: 0.8 } })`, with `hide` from "Wrinkles and bark" in `materials.md`, or a scanned set's normal picture. After `form` the relief is there, and `wrap` prints only a new `src`.
- The printed `brightness` holds for this stage's light only. Patches of shade left: `--light 1`. Colour gone flat: `--light 0`.
- After a larger change of form run it again.

What isn't wrapped: `materials.md`.
