# Light and camera

A new 3D stage is in a photo studio already: soft light, a soft shadow, a ground. Each rig below is a whole stage to copy; the thing stands at the origin, its front to +z. Fields: `references/custom-node/graphics-3d/scene.mdx`.

- `orbit` 90 looks at the front, 0 at the right side (+x), 180 at the left. A good first view is 50 to 70, `elevation` 3 to 15.
- Strengths: 1 is a well lit white card. `exposure` counts stops: 1 is twice as bright. Set the light first, the exposure last.
- **One light leads.** Two of the same strength make a flat picture.
- Light comes back off walls and floor by itself (`indirect`). In a room give it `reach: 1.5`.
- Real pictures have a dark side. If you see every part equally well, take the fill down.

## Lens

`lens` 24 for a room from inside, 35 a building with its surroundings, 50 furniture, a figure, an animal, 85 products and heads, 135 small things and details.

Near a small thing a wide lens makes it look bent: step back and use a longer one. From 1.6 m, a person's eye, a building is large; from above it is a toy.

Blur: `fStop` 8 to 11 for a product that must be sharp, 1.4 to 2.8 for a head, none for a building. `focus` is the point that is sharp.

## Product

A large soft box on one side, a narrow one on the other for the edge. In metal and glass both are seen as bright shapes, which is what makes them read. Sizes are for a thing 0.2 m high: scale positions, boxes and `distance` with yours.

```json rig product
{ "type": "canvas3d", "props": {
  "fill": "#d3d5d8", "target": [0, 0.1, 0], "orbit": 70, "elevation": 12, "distance": 1.5, "lens": 85, "fStop": 11,
  "environment": { "type": "studio", "intensity": 1 },
  "lights": [
  { "type": "softBox", "intensity": 0.8, "position": [-0.7, 0.35, 0.5], "target": [0, 0.1, 0], "width": 0.5, "height": 0.8 },
  { "type": "softBox", "intensity": 0.25, "position": [0.8, 0.3, 0.2], "target": [0, 0.1, 0], "width": 0.2, "height": 0.8 }
  ] } }
```

For dark things turn the `fill` darker and the narrow box up to 0.6.

## Portrait, statue

One large box, high and to one side; a warm lamp from behind draws the other edge. Here the head is 1 m high and its middle at the origin.

```json rig portrait
{ "type": "canvas3d", "props": {
  "fill": "#2b2d31", "target": [0, 0.05, 0], "orbit": 72, "elevation": 2, "distance": 6.5, "lens": 85, "exposure": 0.2,
  "environment": { "type": "studio", "layout": "portrait", "intensity": 0.35 },
  "lights": [
  { "type": "softBox", "intensity": 0.9, "position": [-2.2, 1.6, 2.4], "target": [0, 0, 0.2], "width": 1.4, "height": 1.4 },
  { "type": "spot", "intensity": 1, "position": [1.4, 1.8, -2.2], "target": [0, 0.1, 0], "angle": 20, "temperature": 4500, "size": 0.3 }
  ] } }
```

Stone, bark and hide live from their shadows: a smaller box, lower and more from the side. A whole animal or figure: lens 50, a lighter `fill`, the studio at 0.6, everything scaled to its size.

## Architecture by day

The sun from the side of the front, not from behind the camera. The sky is a small shader: it fills the shadows, stands behind the building and **is what the windows mirror**. Without a sky they are black holes.

```json rig day
{ "type": "canvas3d", "props": {
  "target": [0, 5.4, 0], "orbit": 62, "elevation": 2, "distance": 34, "lens": 35,
  "environment": { "type": "shader", "background": true, "intensity": 0.75,
  "source": "struct Params { top: vec3f, low: vec3f, land: vec3f }\nfn sky(dir: vec3f) -> vec3f { return mix(mix(u.low, u.top, sqrt(max(dir.y, 0.0))), u.land, smoothstep(0.0, -0.06, dir.y)); }",
  "uniforms": { "top": [0.13, 0.29, 0.62], "low": [0.62, 0.76, 0.9], "land": [0.17, 0.17, 0.13] } },
  "lights": [{ "type": "sun", "intensity": 0.95, "temperature": 5200, "orbit": 115, "elevation": 38, "size": 0.6 }] } }
```

Add a ground: a `plane3d` of 400 m, `rotation: [-90, 0, 0]`, matt, in the colour of the place. A picture of a sky (`.hdr`) from the person replaces sky and sun: `{ "type": "image", "src": "sky.hdr", "background": true, "sun": true }`.

## Architecture in the evening

The day's stage with these fields changed: the last sun is weak and warm, windows glow. Light only some of them, and keep the glow low: `emission: "#ffb765"`, `emissionStrength: 0.45` on those panes, which then need a part of their own.

```json evening
{ "exposure": 0.65,
  "uniforms": { "top": [0.03, 0.07, 0.22], "low": [0.42, 0.24, 0.17], "land": [0.03, 0.035, 0.035] },
  "lights": [{ "type": "sun", "intensity": 0.1, "orbit": 115, "elevation": 6, "temperature": 2800 }],
  "post": [{ "type": "bloom", "strength": 0.25 }] }
```

## Interior

The room is one closed shell with a real window hole, open towards the camera. The sun comes in by the window. A soft box of the window's size, a few centimetres **inside** the wall, is the light of the sky.

```json rig room
{ "type": "canvas3d", "props": {
  "fill": "#c9dcf2", "target": [0, 1.15, -0.5], "orbit": 90, "elevation": 3, "distance": 5.4, "lens": 24,
  "indirect": { "reach": 1.5 },
  "lights": [
  { "type": "sun", "intensity": 2, "orbit": 172, "elevation": 34, "size": 0.6 },
  { "type": "softBox", "intensity": 0.5, "temperature": 7500, "position": [-2.46, 1.5, 0.1], "target": [2.5, 1.5, 0.1], "width": 1, "height": 1.4 }
  ] } }
```

At night: a dark `fill`, `exposure` 0.5, the studio at 0.15, and one `lamp` of 0.8 and 3000 K with a small glowing sphere in the same place as its bulb.

## The final picture

- `motionscript still --at 0.5s --scale 1 --json`. Leave `--samples` out: shadows of soft boxes are averaged by themselves. `--samples 64` takes away faint bands in deep shade, and softens text.
- Don't judge shadows by `review` and `compare`: they are drawn once.
<!-- STEP A3 (videos): being built. -->
- A video is drawn once a frame too, so a wide soft shadow has a fine grain there.

Then look at it, next to the photo if there is one: does the thing stand on the ground, is there a dark side, do metal and glass show something, is the size believable? Last, the plastic check at the end of `materials.md`.
