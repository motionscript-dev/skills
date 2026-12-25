# Made things: buildings, products, furniture, vessels

One component that draws one `Solid`, in metres, its foot at y 0 and its front to +z. `init --component` writes a flat, 2D component: replace the whole file with this frame. All the words are in `references/custom-node/graphics-3d/solids.mdx`; this page is the order of work.

```ts
import { Graphics3D, Solid, component3d } from "@motionscript/sdk/v2";
```

The frame, here for the stool further down:

```ts
export default component3d({
    key: "stool",
    render: (ctx) => ctx.draw(new Graphics3D().shape(stool, {
        roughness: 0.6,
        parts: { seat: { fill: "#b98d5a" }, legs: { fill: "#2a2623", roughness: 0.5 } },
    })),
});
```

For everything here:

- **Sizes come first, as constants.** Read them off the photos or look them up. Then each part is placed from them.
- **Give each material its own `part`** as you make it. A cut takes the part of the cutter, so the inside of a hole can have its own.
- **Bevel what you made, last.** Real edges are 0.5 to 3 mm on products, 5 to 20 mm on buildings. Without them it looks like a drawing.
- **Repeat, don't copy.** `.array({ count, step, centered: true })` takes one direction; call it again for the other. Without `centered` the row starts where the solid stood. Add `join: false` when the copies don't touch.
- **`group` for what stands side by side, `union` for what is one piece.** A thing laid on another goes into it by 1 mm or stands off it: faces that share a plane flicker.
- **Run `check` after each part you add.** One wrong word leaves the whole solid out of the picture.

## Building

Walls as one block → holes → a window made once → roof → what stands out (sills, cornice, steps, porch) → bevel.

The hole and the window share one placing, so they always meet. Here the gable is the front. When it is the side, turn the finished walls and roof by `.rotate([0, 90, 0])` and place the front's windows after that:

```ts
const W = 7.2, D = 9, H = 6.4;
const hole = Solid.box({ width: 1.05, height: 1.7, depth: 1, part: "reveal" });
const bar = (width: number, height: number, x = 0, y = 0) => Solid.box({ width, height, depth: 0.06, position: [x, y, -0.16] });
const window = Solid.group(
    Solid.union(bar(0.07, 1.7, -0.49), bar(0.07, 1.7, 0.49), bar(1.05, 0.07, 0, 0.815), bar(1.05, 0.07, 0, -0.815), bar(0.05, 1.7)).bevel(0.006).part("frame"),
    Solid.box({ width: 1, height: 1.64, depth: 0.01, position: [0, 0, -0.18], part: "pane" }),
    Solid.box({ width: 1.35, height: 0.09, depth: 0.24, position: [0, -0.9, 0.06], part: "stone" }).bevel(0.012),
);
const place = (one: Solid) => one
    .array({ count: 3, step: [2.1, 0, 0], centered: true, join: false })
    .array({ count: 2, step: [0, 3, 0], join: false })
    .move([0, 1.7, D / 2]);
// The gable is part of the wall. An extrude goes along +z, from 0.
const walls = Solid.extrude({ path: [[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, H + 3], [-W / 2, H]], depth: D, part: "wall" })
    .move([0, 0, -D / 2]).subtract(place(hole)).bevel(0.015);
const slope = Math.atan2(3, W / 2), deg = (slope * 180) / Math.PI;
const roof = Solid.box({ width: W / 2 / Math.cos(slope) + 0.4, height: 0.14, depth: D + 0.7 })
    .rotate([0, 0, -deg]).move([W / 4 + 0.13, H + 1.5, 0]).mirror("x").part("roof");
const building = Solid.group(walls, place(window), roof);
```

- Glass sits 10 to 20 cm behind the wall's face. A pane flush with the wall is the surest sign of a model.
- A pane is near black by day: `fill: "#11171c"`, `roughness: 0.04`. It lives from what it mirrors: give the scene a sky (`light.md`).
- Give it what shows its size: a door with a handle, sills, a step, a plinth.

## Product

The large body → cuts and seams → what moves (buttons, hinges, lids) → small parts → a very small bevel.

Anything turned is a `lathe`: `[distance from the middle, height]` from the foot up. **A point given twice is a sharp corner** in a smooth line.

```ts
const body = Solid.lathe({
    points: [[0, 0], [0.0125, 0], [0.0125, 0], [0.0135, 0.014], [0.0135, 0.075], [0.013, 0.086], [0.0185, 0.1], [0.0185, 0.1], [0.0185, 0.128], [0.0185, 0.128], [0, 0.128]],
    segments: 96,
}).bevel({ width: 0.0006, segments: 2 }).part("alloy");
const groove = Solid.box({ width: 0.0012, height: 0.05, depth: 0.0016 }).rotate([0, 45, 0]).move([0, 0.045, 0.0137]);
const button = Solid.cylinder({ radius: 0.0052, height: 0.003 }).bevel(0.0008).rotate([90, 0, 0]).move([0, 0.092, 0.0165]).part("rubber");
const torch = Solid.group(body.subtract(groove.radial({ count: 40, axis: "y", join: false })), button);
```

- Seams, a split line, a gap round a button: 0.2 to 0.5 mm grooves. They make a product out of a shape.
- A screen or a label goes in 0.3 mm deep, or stands out as much.
- Bevels of one size everywhere look like a toy: hard parts small, moulded parts large.

## Furniture

The surface you touch (seat, top) → legs → rails, from the leg's own line → joints.

A leg that leans and tapers is a `loft` of two outlines. A loft grows along z, so build it lying down: a place `[x, y, z]` goes in as `[x, -z, y]`, and `.rotate([-90, 0, 0])` stands it up.

```ts
const SEAT = 0.45, TOP = 0.42, FOOT = [0.17, 0.17], HEAD = [0.11, 0.11];
const seat = Solid.cylinder({ radius: 0.17, height: 0.034, segments: 96 })
    .subtract(Solid.sphere({ radius: 0.75, position: [0, 0.758, 0], segments: 96 })) // the hollow you sit in
    .bevel({ width: 0.008, segments: 4 }).move([0, SEAT - 0.017, 0]).part("seat");
const leg = Solid.loft({ sections: [
    { path: { circle: 0.011 }, position: [FOOT[0]!, -FOOT[1]!, 0] },
    { path: { circle: 0.016 }, position: [HEAD[0]!, -HEAD[1]!, TOP] },
] }).rotate([-90, 0, 0]);
/** Where a leg is at a height, so that a rail meets it. */
const at = (y: number) => FOOT[0]! + ((HEAD[0]! - FOOT[0]!) * y) / TOP;
const rail = Solid.cylinder({ radius: 0.008, height: 2 * at(0.17) }).rotate([0, 0, 90]).move([0, 0.17, at(0.17)]);
const stool = Solid.group(seat, Solid.group(leg.radial({ count: 4, axis: "y", join: false }), rail.mirror("z")).part("legs"));
```

- Boards are 18 to 40 mm thick, legs 22 to 45 mm. Too thick is the usual mistake.
- Cushions: a box with `.subdivide(2)`, or a sculpt. Never a box with a large bevel.
- Wood grain runs along each piece: `projection: "object"` on its maps, and a part for each direction.

## Vessel

The outside line → handle and spout joined to it → the hollow cut last, through all of it → the rim.

```ts
const outside: [number, number][] = [[0, 0], [0.045, 0], [0.045, 0], [0.048, 0.006], [0.072, 0.05], [0.078, 0.09], [0.066, 0.14], [0.046, 0.178], [0.045, 0.2], [0.053, 0.225]];
const WALL = 0.004;
const hollow = Solid.lathe({
    points: [[0, WALL], ...outside.slice(3).map(([r, y]): [number, number] => [r - WALL, Math.max(y, 0.008)]), [0.049, 0.24], [0.049, 0.24], [0, 0.24]],
    smooth: true, segments: 128, part: "glaze",
});
const handle = Solid.sweep({
    path: { rect: [0.02, 0.01], cornerRadius: 0.0045 },
    points: [[0.046, 0.2, 0], [0.085, 0.212, 0], [0.115, 0.17, 0], [0.105, 0.115, 0], [0.074, 0.085, 0]], smooth: true, segments: 48,
});
const pitcher = Solid.lathe({ points: [...outside, [0.053, 0.225], [0, 0.225]], smooth: true, segments: 128 })
    .union(handle).subtract(hollow).bevel({ width: 0.0015, segments: 3 });
```

- Read the outline off the photo nearest to level: half the width at 6 to 10 heights.
- Give glass and porcelain a real wall, 1.5 to 4 mm. A rim without thickness looks like paper.
- `check` notes that a bevel got narrower where the handle meets the body. That is fine.
