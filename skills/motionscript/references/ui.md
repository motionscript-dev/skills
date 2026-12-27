# UI from code or a running app

When the person wants their UI in a video (a component, a page, a link, a running app), **import it; never redraw it.** A browser lays it out, so sizes, type, colours, icons, shadows and states are exact, and the motion is what its own CSS plays. Redrawing from the code, or from memory of what shadcn looks like, is slower and visibly wrong.

| What you have | In the app (`ui_import`) | On the folder route (`motionscript import`) |
| --- | --- | --- |
| A running app or a public page | `url` | the URL |
| A React component file in their project | `code`, its TSX | the `.tsx` path: it is bundled with their own React, components and Tailwind |
| Markup | `html` | an `.html` file |
| Only a picture of the UI | nothing to import | nothing to import |

With only a picture, build it from nodes as usual, and say once that the code or a link would make it exact.

## In the app

`ui_import` adds one new scene of editable layers, at the video's size. `code` can import `react`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@/lib/utils` and `@/components/ui/*` (the app's own shadcn set). For their own components, their theme exactly or other libraries, pass the `url` of their running app. With `code`, pass the `:root`, `.dark` and `@theme` blocks of their `globals.css` as `css`.

It returns the browser's own pictures and the times they belong to. Screenshot the scene at those times and fix what differs.

## On the folder route

```bash
motionscript import src/components/login-form.tsx --steps steps.json --name login --json
```

It writes the scene into `video.json` (made when there is none), puts images and fonts in `public/`, and prints the `still` command that compares the engine with the browser's pictures. Run that and look. `--name` again replaces the same scene. `--export <name>` picks a component that is not the default export, `--css` names the stylesheet when it isn't found, `--dark` takes the dark theme, `--selector` keeps one element, centred. It needs Chrome or Chromium on the machine.

## Steps: using the UI on camera

A step does one thing to the page, and what it changes animates as it does in the browser, with a cursor travelling to it: a menu opening, a tab sliding, a dialog zooming in, a field filling.

```json
[
  { "action": "click", "target": "#email" },
  { "action": "type", "text": "ada@example.com" },
  { "action": "click", "target": "text=Sign in" },
  { "action": "wait", "amount": 1 }
]
```

`click`, `hover`, `type`, `press` (a key in `text`), `scroll` and `wait`. A `target` is a CSS selector or `text=` and what the element says. Choose one flow that makes the point, a few steps, not a tour of every control. A state the code only reaches with data needs that data in the component.

## After the import

- The layers are named after their elements and every id starts with the scene's prefix. Edit them like any other: add a camera move, a highlight or a headline, or retime a command.
- Keep the UI's own look. Do not restyle it to the video's theme unless asked.
- The frame is the video's size. For a short, import at 1080×1920 so the page lays out as it would on a phone.
- A font it could not find is named in the warnings. Add its `.ttf` and set `fontFamily`, or say it is set in Inter.
