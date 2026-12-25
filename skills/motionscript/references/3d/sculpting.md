# Grown things: animals, figures, bones, rocks, plants

`Solid.sculpt({ symmetry, blend, edits })` builds a form as a sculptor does: masses melt into each other, then the surface is worked. All its words are in `references/custom-node/graphics-3d/solids.mdx`, "Sculpting". Plants are the exception: thin leaves are ordinary solids. The component around it is the one at the top of `modeling.md`.

**The order never changes:** masses → limbs → hollows and muscles → lines → grain → what stays smooth (eyes, nails, teeth) → the cut at the ground.

- **Name every edit.** `compare` and `check` speak of them by name.
- `symmetry: "x"` makes everything on the other side too. An edit for one side only takes `once: true`.
- `blend` is how softly a form melts in: 0.3 to 0.5 of the smaller form's radius. Eyes, teeth and claws take 0.
- **`tube` is the form you need most.** One `radius` for each point, and it reaches past its end points by that radius. Flat things (ears, fins, flippers) add `thickness`, half of it like `radius`, and `facing`, the way the flat side looks. A flat `sphere` gets a ragged rim.
- `onto: "front"` (or `right`, `back`, `top`…) drops an edit on the surface from that side. The number along that direction is then the distance off the surface: **give 0**. Keep its points inside the outline, or the whole sculpture is left out. When something else stands in front, name the form it belongs on: `of: "trunk"`.
- `crease` and `groove` take `radius` and `depth`. `noise` takes `size` and `amount`.
- `smooth` over a large place is slow, and two of them can be too much work, which leaves the whole sculpture out. Use a wider `blend` instead.
- Leave `detail` out until the form is right.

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
        { op: "tube", name: "hind_flipper", points: [[0.03, 0.09, -0.8], [0.07, 0.07, -0.95], [0.13, 0.06, -1.1]], radius: [0.05, 0.06, 0.075], thickness: [0.04, 0.02, 0.01], facing: [0, 1, 0] },
        { op: "inflate", name: "shoulder", position: [0, 0.24, 0.27], radius: [0.1, 0.12, 0.14], amount: 0.02, onto: "right" },
        { op: "inflate", name: "eye_hollow", position: [0.055, 0.572, 0], radius: 0.035, amount: -0.008, onto: "front" },
        { op: "crease", name: "mouth", points: [[0, 0.497, 0], [0.028, 0.49, 0], [0.052, 0.5, 0]], radius: 0.012, depth: 0.007, onto: "front" },
        { op: "sphere", name: "nose", radius: [0.017, 0.012, 0.012], position: [0, 0.55, 0], onto: "front", blend: 0.004, part: "dark" },
        { op: "sphere", name: "eye", radius: 0.018, position: [0.055, 0.574, -0.006], onto: "front", blend: 0, part: "dark" },
        { op: "box", name: "ground", mode: "carve", width: 4, height: 1, depth: 4, position: [0, -0.5, 0], blend: 0.01, once: true },
    ],
});
```

- Legs are not columns: wide at the shoulder, narrow above the foot, the hind leg bent. Their lower half stands under the body, not beside it.
- Where a leg starts, a bulge shows if its first radius is larger than the body there. Start it deeper inside, or make it smaller.
- An ear or a fin that is the right size in one photo and wrong in the next has the wrong `facing`. Turn it before you change its size.
- Eyes sit in a hollow under a brow. Without the hollow they look glued on.
- Rings and folds: `crease`s in a loop over a list of heights, unevenly spaced, 1 to 2 mm deep on a metre, and only half round.

## Figure or statue

A standing adult is 7 to 7.5 heads high; the hips are at half. Skull to chin is 0.23 m.

1. **Weight on one leg.** That hip goes up, the shoulder above it down, the head turns a little. This, more than detail, makes a figure out of a doll.
2. Masses: ribcage, a `tube` across the shoulders, pelvis, legs. For a robe one `lathe` with `scale: [1, 1, 0.8]`, and the free knee pushing through it.
3. **Cloth before arms.** A fold is two edits: an `inflate` along a line of points, and a `crease` beside it. Folds hang from where the cloth is held, and are of uneven width. Lay them on the front and the back; near the outline of a side they tear.
4. The head is a `group` with its own `edits`, made at the origin, then placed and turned: skull (0.078, 0.09, 0.098), face in front and below, sockets with `amount: -0.012`, nose a `tube`, eyes and lips `onto: "front"`, hair as a second, larger sphere set back.
5. Hands are the hardest. A closed or half-hidden hand is one egg and a `crease` or two.

Faces come out as statues, not as people. For a photo of a person say so before you start.

## Bone

Shaft first, one `tube` that is thinnest at a third of its length. Then the ends as several knobs, each its own `sphere` with `blend` of half its radius. Between the knobs carve a groove (`mode: "carve"`). Muscle ridges are `inflate` along points, 2 to 3 mm. Last `noise` with `size: 0.008`, `amount: 0.0005`. Knobs that are all round and alike look like a dog's toy: make each one another size, and flatten where bones meet.

## Rock

A lump, broken flat, then cracks and grain. The flat breaks make it stone; noise alone makes it dough.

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
    { op: "noise", name: "grain", noise: "ridged", size: 0.08, amount: 0.009, octaves: 4, seed: 2 },
    { op: "box", name: "ground", mode: "carve", width: 3, height: 1, depth: 3, position: [0, -0.5, 0] },
] });
```

## Plant

One leaf, made well, then turned and scaled many times. Half the leaf's outline is extruded, tilted and mirrored, which folds it along its vein, then bent.

```ts
const leaf = Solid.extrude({ path: { points: [[0, 0], [0.12, 0.1], [0.21, 0.32], [0.2, 0.55], [0.1, 0.84], [0, 1]], smooth: true }, depth: 0.008 })
    .rotate([0, -18, 0]).mirror("x").bend({ angle: 55, axis: "y" });
const plant = Solid.group(...Array.from({ length: 13 }, (_, i) => {
    const age = 1 - i / 13, stalk = 0.07 + 0.2 * (1 - age * 0.6); // the oldest are longest and lie flattest
    return Solid.group(
        Solid.sweep({ path: { circle: 0.0035 }, points: [[0, 0, 0], [0, stalk * 0.6, 0.015], [0, stalk, 0.06]], smooth: true }).part("stem"),
        leaf.scale(0.12 + 0.16 * age).rotate([35 + 45 * age, 0, 0]).move([0, stalk, 0.06]).part("leaf"),
    ).rotate([6 + 16 * age, i * 137.5, 0]); // the angle leaves grow at
}));
```

- No two leaves alike: vary length, tilt and turn.
- Grass, ivy, pebbles and fallen leaves are thousands of small copies: `references/custom-node/graphics-3d/scattering.mdx`.
- A tree from a distance is a trunk with branches and scattered leaves, not a green ball.
