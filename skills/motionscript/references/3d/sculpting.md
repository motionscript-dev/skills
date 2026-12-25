# Grown things: animals, figures, bones, rocks, plants

`Solid.sculpt({ symmetry, blend, edits })` melts masses into each other, then works the surface. All its words are in `references/custom-node/graphics-3d/solids.mdx`, "Sculpting". Plants are the exception: thin leaves are ordinary solids. The component around it is the one at the top of `modeling.md`.

**The order never changes:** masses → limbs → hollows and muscles → folds you can count → what stays smooth (eyes, nails, teeth) → the cut at the ground → the skin, **in the material**. Wrinkles, pores, fur and grain are finer than a sculpture's triangles: sculpted, they cost a lot and don't show (`materials.md`).

- **Name every edit.** `compare` and `check` speak of them by name.
- `symmetry: "x"` makes everything on the other side too. An edit for one side only takes `once: true`.
- `blend` is how softly a form melts in: 0.3 to 0.5 of the smaller form's radius. Eyes, teeth and claws take 0.
- **`tube` is the form you need most.** One `radius` for each point, and it reaches past its end points by that radius. Flat things (ears, fins, flippers) add `thickness`, half of it like `radius`, and `facing`, the way the flat side looks.
- `onto: "front"` (or `right`, `back`, `top`…) drops an edit on the surface from that side. The number along that direction is then the distance off the surface: **give 0**. Keep its points inside the outline, or that edit is left out, and told. When something else stands in front, name the form it belongs on: `of: "trunk"`.
- `smooth` over a large place is slow: the triangles get larger, or the last one is left out. Use a wider `blend` instead.
- Leave `detail` out until the form is right, then try a third of what it picked.

## Animal

One `tube` for the line of the body, from tail to neck. Skull and muzzle are two forms. Then legs, starting inside the body.

```ts
const seal = Solid.sculpt({
  symmetry: "x", blend: 0.06,
  edits: [
    { op: "tube", name: "body", points: [[0, 0.1, -0.82], [0, 0.16, -0.5], [0, 0.23, -0.1], [0, 0.27, 0.25], [0, 0.4, 0.48], [0, 0.52, 0.56]], radius: [0.06, 0.13, 0.22, 0.2, 0.13, 0.1] },
    { op: "sphere", name: "skull", radius: [0.105, 0.095, 0.125], position: [0, 0.55, 0.6], blend: 0.05 },
    { op: "sphere", name: "muzzle", radius: [0.062, 0.045, 0.06], position: [0, 0.525, 0.71], blend: 0.05 },
    { op: "tube", name: "front_flipper", points: [[0.16, 0.16, 0.3], [0.27, 0.05, 0.27], [0.4, 0.022, 0.16]], radius: [0.075, 0.08, 0.05], thickness: [0.05, 0.028, 0.012], facing: [0.3, 1, 0] },
    { op: "inflate", name: "eye_hollow", position: [0.055, 0.572, 0], radius: 0.035, amount: -0.008, onto: "front" },
    { op: "sphere", name: "eye", radius: 0.018, position: [0.055, 0.574, -0.006], onto: "front", blend: 0, part: "dark" },
    { op: "box", name: "ground", mode: "carve", width: 4, height: 1, depth: 4, position: [0, -0.5, 0], blend: 0.01, once: true },
  ],
});
```

- Legs are not columns: wide at the shoulder, narrow above the foot, the hind leg bent. Their lower half stands under the body, not beside it.
- A bulge where a leg starts: start it deeper inside, or smaller. A root or a flared foot is two tubes, a ridge and one below it along the ground, or it stands on air.
- Eyes sit in a hollow under a brow, or they look glued on.
- Rings and folds: `crease`s in a loop over a list of heights, unevenly spaced, 1 to 2 mm deep on a metre, and only half round.

## Figure or statue

A standing adult is 7 to 7.5 heads high; the hips are at half. Skull to chin is 0.23 m.

1. **Weight on one leg.** That hip goes up, the shoulder above it down, the head turns a little. This, more than detail, makes a figure out of a doll.
2. Masses: ribcage, a `tube` across the shoulders, pelvis, legs. For a robe one `lathe` with `scale: [1, 1, 0.8]`, and the free knee pushing through it.
3. **Cloth before arms.** A fold is two edits: an `inflate` along a line of points, and a `crease` beside it. Folds hang from where the cloth is held, and are of uneven width. Lay them on the front and the back; near the outline of a side they tear.
4. The head is a `group` with its own `edits`, made at the origin, then placed and turned: skull, face in front and below, jaw, chin, then the face; hair a larger sphere set back, or locks (`solids.mdx`, "Sculpting").
5. A closed or half-hidden hand is one egg and a `crease` or two.

### The face

Faces come out as statues, not as people: say so before you start.

**Read it from the shading, not from lines.** Where the photo goes slowly from light to dark, the form turns slowly: an `inflate` with a wide radius. Only three things are sharp: the edge of the upper lid, the line between the lips, the nostrils. Lids, lips and brows made of `tube`s with a small `blend` look like wire laid on a mask. Light it from where the photo's light came, then the shadows can be compared too.

For a head 2.3 high, its middle at the origin, the front of the face (without the nose) at z 0.84. Yours has other distances:

```ts fragment
{ op: "inflate", name: "socket", points: [[0.17, 0.02, 0], [0.3, 0.03, 0], [0.42, 0, 0]], radius: [0.14, 0.17, 0.13], amount: -0.1, onto: "front" },
{ op: "tube", name: "nose", points: [[0, 0.2, 0.76], [0, -0.05, 0.88], [0, -0.25, 0.98], [0, -0.35, 1.03]], radius: [0.09, 0.075, 0.085, 0.07], blend: [0.12, 0.08] },
{ op: "sphere", name: "nose_wing", radius: [0.07, 0.06, 0.11], position: [0.085, -0.36, 0.92], blend: 0.07 },
{ op: "sphere", name: "nostril", mode: "carve", radius: [0.026, 0.02, 0.045], position: [0.05, -0.425, 0.97], blend: 0.015 },
{ op: "sphere", name: "eye", radius: 0.145, position: [0.29, 0.02, 0.625], blend: 0.01 },
{ op: "inflate", name: "upper_lid", points: [[0.15, 0.03, 0], [0.29, 0.09, 0], [0.45, 0.02, 0]], radius: [0.03, 0.055, 0.03], amount: 0.022, onto: "front" },
{ op: "crease", name: "lid_edge", points: [[0.15, 0, 0], [0.22, 0.05, 0], [0.3, 0.062, 0], [0.39, 0.035, 0], [0.45, -0.01, 0]], radius: 0.02, depth: 0.014, onto: "front" },
{ op: "sphere", name: "muzzle", radius: [0.26, 0.24, 0.16], position: [0, -0.64, 0.7], blend: 0.18, once: true },
{ op: "inflate", name: "upper_lip", points: [[0, -0.585, 0], [0.07, -0.575, 0], [0.19, -0.625, 0]], radius: [0.05, 0.06, 0.03], amount: 0.035, onto: "front" },
{ op: "inflate", name: "lower_lip", points: [[0, -0.71, 0], [0.08, -0.705, 0], [0.16, -0.665, 0]], radius: [0.07, 0.065, 0.03], amount: 0.04, onto: "front" },
{ op: "crease", name: "mouth", points: [[0, -0.64, 0], [0.08, -0.635, 0], [0.21, -0.65, 0]], radius: 0.035, depth: 0.03, onto: "front" },
```

- **There is no edit for the brow**: it is the edge the socket leaves. Move and deepen the socket.
- A nose is blunt when one `tube` does it all: keep the tip small, with a wing on each side.
- Likeness is distances first: eye to eye, to nostril, to mouth, to chin. Mark them in `points.json`, and get them right before any lid.

## Bone

Shaft first, one `tube`, thinnest at a third of its length. Then several knobs at each end, `sphere`s with `blend` of half their radius, and a groove carved between them (`mode: "carve"`). Muscle ridges are `inflate` along points, 2 to 3 mm. Make each knob another size, and flatten where bones meet, or it is a dog's toy.

## Rock

A lump, broken flat, then cracks. The breaks make it stone; noise alone makes it dough. The grain is the material's: `maps: { normal: { noise: "ridged", scale: 12, octaves: 5 } }, relief: { normal: 0.07 }`.

```ts
const face = (name: string, position: [number, number, number], facing: [number, number, number]) =>
  ({ op: "flatten" as const, name, position, radius: 2, facing, blend: 0.03 });
const rock = Solid.sculpt({ edits: [
  { op: "sphere", name: "mass", radius: [0.55, 0.36, 0.42], position: [0, 0.22, 0] },
  { op: "sphere", name: "shoulder", radius: [0.3, 0.28, 0.3], position: [0.26, 0.34, -0.06], blend: 0.15 },
  { op: "noise", name: "lumps", size: 0.5, amount: 0.07, octaves: 2, seed: 4 },
  face("front", [-0.1, 0.3, 0.29], [-0.25, 0.25, 1]), face("corner", [0.32, 0.3, 0.24], [0.8, 0.1, 1]),
  face("right", [0.44, 0.3, 0.05], [1, 0.3, 0.1]), face("top", [0.15, 0.52, 0], [-0.15, 1, 0.2]),
  { op: "noise", name: "chips", noise: "cellular", size: 0.2, amount: 0.018, octaves: 2, seed: 9 },
  { op: "crease", name: "crack", points: [[-0.1, 0.6, 0], [-0.04, 0.44, 0], [-0.08, 0.3, 0], [0.03, 0.14, 0]], radius: [0.03, 0.04, 0.03, 0.02], depth: 0.045, onto: "front" },
  { op: "box", name: "ground", mode: "carve", width: 3, height: 1, depth: 3, position: [0, -0.5, 0] },
] });
```

## Plant

One leaf, made well, then turned and scaled many times. Half its outline is extruded, tilted and mirrored, so it folds along its vein.

```ts
const leaf = Solid.extrude({ path: { points: [[0, 0], [0.12, 0.1], [0.21, 0.32], [0.2, 0.55], [0.1, 0.84], [0, 1]], smooth: true }, depth: 0.008 })
  .rotate([0, -18, 0]).mirror("x").bend({ angle: 55, axis: "y" });
const plant = Solid.group(...Array.from({ length: 13 }, (_, i) => {
  const age = 1 - i / 13, stalk = 0.07 + 0.2 * (1 - age * 0.6);
  return Solid.group(
    Solid.sweep({ path: { circle: 0.0035 }, points: [[0, 0, 0], [0, stalk * 0.6, 0.015], [0, stalk, 0.06]], smooth: true }).part("stem"),
    leaf.scale(0.12 + 0.16 * age).rotate([35 + 45 * age, 0, 0]).move([0, stalk, 0.06]).part("leaf"),
  ).rotate([6 + 16 * age, i * 137.5, 0]);
}));
```

- Grass, ivy, pebbles and fallen leaves are thousands of small copies: `references/custom-node/graphics-3d/scattering.mdx`.
