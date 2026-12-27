---
name: translate
description: Translate a Motionscript document (a video, a deck, a drawing or a project folder) into one or more languages, as a copy beside the original with the words translated and the layout refitted. Use when someone asks to translate or localize a Motionscript video, presentation, slide, drawing or project, wants it "in Spanish" or "for Japan", or asks for a version in another language.
---

# Translate a Motionscript document

Each language is a **copy of the document**, named after it (`Launch (Spanish)`). The original is never edited. In the copy, change the words and the layout they need, and nothing else: not the scenes, their order, the look or the motion.

The `motionscript` skill in this plugin has the rest: how to find the app, the scene tools and `video.json`. Every `motionscript <command>` here means `node "${CLAUDE_SKILL_DIR}/../motionscript/scripts/cli.mjs" <command>`, run from the project folder.

## 1. Settle what and where

- **Which languages.** Ask only if the person did not say. A language spoken differently in different places (Portuguese, Spanish, Chinese) needs a region: take it from their words, otherwise pick the most likely one and say which.
- **Which document.** In the app, the one they named or have open (`project_list`, `project_get`). In a folder, its `video.json`.
- **Already translated?** Look for a copy with that language in its name. If there is one, bring it up to date with the original's current words instead of making another.

## 2. Make the copy

**In the app** (running and `ready`): `project_duplicate({ projectId, name })`, once per language. It copies everything and opens the copy for the other tools. Every id in it is new, so read them from the answer, never from the original. If there is no such tool, the app is older than this skill: ask the person to update it, or to give you a copy to work in. Don't rebuild the document by hand.

**In a folder:** copy the folder to a sibling (`launch-es`) without `.motionscript/`, `out/` and `node_modules/`. `.motionscript/` links the folder to a project in the app, and a copy that keeps it would overwrite the original there. Give the copy its own `name` in `video.json`.

## 3. Read everything first

List every place the document holds words, before you translate any:

- text, rich text and code comments on nodes, and labels on charts, axes, tables, diagrams and custom nodes;
- words inside **commands**: a text that is appended, morphed or replaced later;
- variables whose value is a phrase;
- a deck's speaker notes, and the storyboard's beats (`storyboard_get`) when it has one.

Then write down the terms that recur and one translation for each, so a term reads the same in every scene.

## 4. Translate one scene at a time

Take a scene all the way through before you start the next. In the app, check it out, change it, look, check it in.

**The words**
- Write what a native speaker would put on screen, not a word-for-word version: short, in the original's register.
- Keep product names, code, formulas and units as the audience reads them. Leave expressions such as `{count}` and `=[t]` alone.
- Give a pun, an idiom, a date, a currency or a decimal mark its local form.
- `animateLetters` names letters by their place in the string. Set its `ranges` again so it moves the same idea in the new words. Letters that join (Arabic, Hindi) come in by words, not one by one.

**The fit.** Look at the scene (`filmstrip`, or `screenshot` when it is complete) and fix what you see, in this order:
1. let the box grow: a wider `width`, or hugging its text;
2. then the line height or the position;
3. then a smaller size, still readable, and the same for every matching line in the scene;
4. if it still does not fit, say it in fewer words.

Text must not wrap where the original did not, leave the frame, overlap anything, or sit off its button or callout. Arabic and Hebrew read from the right: align their text right, and check that what points at it still does.

**The letters.** Empty boxes mean the font has no letters for this language. Set a family that has them, close to the original's weight:

| Language | Family |
| --- | --- |
| Japanese, Korean | Noto Sans JP, Noto Sans KR |
| Chinese, simplified or traditional | Noto Sans SC, Noto Sans TC |
| Arabic, Hebrew | Noto Sans Arabic, Noto Sans Hebrew |
| Hindi, Bengali, Tamil, Telugu, Thai | Noto Sans Devanagari, Bengali, Tamil, Telugu, Thai |
| Greek, Cyrillic | Noto Sans, or Noto Serif for a serif |

In the app, set it as the text's `fontFamily`. In a folder, first run `motionscript fonts add "Noto Sans JP" --json`. If the boxes stay, the family is not available there: tell the person.

**What the words come from**
- **A chart drawn from a CSV:** save a translated copy of the file under a new name and point the copy's chart at it. The original still reads the old one.
- **Timing stays.** If a longer line cannot be read in the time it has, use fewer words. Change the timing only when the person agrees.

## 5. Check the whole, and hand over

- Go through every scene once more in order: same terms, same sizes for matching lines, nothing left in the original language.
- In a folder, run `motionscript check --json && motionscript filmstrip --json`. Render, or put it in the app with `motionscript open --new --json`, only when the person wants it there.
- Then say in two or three plain sentences what you changed besides the words, and what is left for the person: words inside pictures and videos, and recorded voice, are not translated by this. Name each one.
- You are not a native reviewer. For anything public, suggest that someone who speaks the language reads it.
