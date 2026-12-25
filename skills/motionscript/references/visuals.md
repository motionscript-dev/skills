# Motionscript in your own visuals

Motionscript can draw the pictures inside things you make for the person: a page, a design, a slide deck, a report. Use it where a rendered still or a short clip says more than HTML and CSS would: an animated diagram, a chart that builds, a formula, a 3D figure, a map, a title card. Use plain HTML for text and layout.

Everything here happens in a scratch project (SKILL.md, "Scratch projects"). Nothing goes to the Motionscript app.

## Make the picture

1. **Size it for where it goes.** `init` the scratch folder at the size the page shows it, or twice that for sharp screens: a slide 1920×1080, a hero 1600×900, a square card 1080×1080, a phone mock 1080×1920. Use `--fps 30`.
2. **Build and check** as for any video: `nodes`, `video.json`, `check`. The craft rules hold for anything that moves (`references/craft.md`).
3. **A still:** `motionscript still --at <time> --scale 1 --json` writes a full-size PNG (the default scale, 0.5, is a preview). Pick the moment the picture is complete, usually after its last move lands or `last`.
4. **A clip:** `motionscript render --scale 1 --json` writes an H.264 mp4 that plays in every browser. Keep it short, 3 to 8 s, and a few MB. For a loop, end on the frame it starts on. Render a still of its last frame too, for the poster.
5. **Read every PNG** before you use it, as with any still.

## Put it in the page

- **Ship the file beside the page,** never inlined as base64. Copy the PNG or mp4 next to the page's `index.html`, in a folder such as `media/`, and reference it by relative path:

  ```html
  <img src="media/growth.png" alt="Revenue doubling from 2024 to 2025" width="960" height="540">
  <video src="media/build.mp4" poster="media/build.png" autoplay muted loop playsinline width="960" height="540"></video>
  ```

  A video that plays by itself must be `muted` and `playsinline`. Give the `img` real `alt` text.
- **Publish the page with its media.** With Claude's artifact tools, publish the files together (`publish_files`, each file with its served path as `as`), so the page and its pictures go up as one artifact.
- **A slide deck:** one still per slide is the default. Use a clip only where the motion itself explains something, such as a process or a change over time.
- **A design:** stills work as hero images, diagrams and figures. Match the page's palette and type: start the scratch project in a theme and change its colours and fonts to the page's (`fonts add` for a Google Fonts family), or `init --theme` in one whose style is the page's. Look at the theme's sheet first and give shapes and 3D its styles by `variant`, so every picture on the page looks made by one hand (`references/themes.md`).

## Experiments and thinking

A still settles a visual question faster than reasoning about it: does the label fit, which of two layouts reads at a glance, how dense a chart can get, what a move looks like halfway. Make the smallest scratch project that answers it, draw the frames, read them, then delete the folder. Show the person a still only when it helps them decide.

## Afterwards

- **Delete the scratch folder** once the page is published or the question is answered.
- **The person wants the visual as a real video?** With the app running and `ready`, build it there live (`references/studio.md`). Otherwise make a project folder for it (`init` a new folder, then copy `video.json` and the `public/` files over). That folder is the one you `open` in the app, never the scratch one.
