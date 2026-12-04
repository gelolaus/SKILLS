---
name: notion-talk-deck
description: "Builds Notion-style slide decks in Figma, for any topic. Use when the user wants slides, a deck, a talk, keynote, pitch, workshop, class presentation or event slides in a Notion look, or wants to add, change or write speaker notes for slides in a deck made this way. Works for talks that have nothing to do with Notion. Needs the Figma MCP."
---

# Notion talk deck

Skill by Angelo Laus (gelolaus.com).

You write the story as plain data. Scripts in `kit/` draw it in the user's Figma file as finished, editable slides: white 1920x1080 canvas, big black headlines, Notion-style windows, painted backgrounds, hand-drawn icons and working QR codes. Never draw slides from scratch. The kit already has the spacing right.

Works in any AI agent with the Figma MCP. Follow the steps in order. File paths start at this skill's folder.

## 1. Check Figma

You need a Figma tool called `use_figma`. If you don't have it, read `references/setup.md`, help the user connect it, and stop until it works. Never switch to HTML, PowerPoint or images instead.

Before the first call, load Figma's own guide if your agent has one (a skill or resource named `figma-use`).

## 2. Pick the file

Ask this in one message, together with anything missing from step 3:

> Do you have the Notion Community toolkit in Figma? Campus Leaders and Ambassadors usually do. If so, duplicate it and send me the link. I'll use the official icons, logo and event posters.

- **Toolkit link:** build inside that copy. Read `references/toolkit.md`.
- **Other Figma link:** build there. The kit adds its own pages and leaves the rest alone.
- **No file:** make one with `create_new_file`, named after the talk, with `editorType: 'design'`. It needs a `planKey`: call `whoami`, and if the user is on more than one team, ask which one.

Skip the question if the user already sent a link or said no. The installer checks the file by itself and tells you whether it found the toolkit.

Once you know the file, call `create_session` if your agent has it, and reuse its id in every Figma call.

## 3. Plan the story

Read `references/story.md`. Then send the plan in chat: one line per slide with its number, headline and layout from `references/layouts.md`. Build after the user says yes. If nobody can answer, build your plan and list your assumptions in the report.

**Never make up** names, dates, places, links, quotes, numbers or photos. If one is missing, leave that slot out. The slide closes the gap by itself.

## 4. Install the kit (once per file)

1. Get `kit/deck-kit.svg` into the file. Call `upload_assets` with `count: 1`, then send the file to the URL it returns. Use the full path if your shell is in another folder:
   ```bash
   curl -F "file=@kit/deck-kit.svg;type=image/svg+xml" "<submitUrl>"
   ```
   No shell? Ask the user to drag `deck-kit.svg` onto the Figma canvas.
2. Run `kit/install.js` with `use_figma`, unchanged. If it answers `again`, run it once more.

It adds a `Deck Kit` page with every layout, icon and color. If that page already exists, skip this step.

## 5. Build the slides

Take `kit/build.js`, put your slides in `SLIDES` at the top, and run all of it with `use_figma`:

```js
const SLIDES = [
  { layout: 'hook', headline: 'Where does lunch come from?', query: 'where is our lettuce grown', results: ['The roof upstairs'] },
  { layout: 'thanks', headline: 'Thank you', name: 'Sam Rivera' },
];
const THEME = '';
```

`build.js` is short because the builder itself lives in the file, put there by `install.js`. If it answers `engine: 'missing'` or `engine: 'different'`, run `kit/build-full.js` once with the same `SLIDES` and `THEME`. It puts the builder back, and `build.js` works again from the next call. Never edit the builder in either file: `build.js` refuses to run a builder that doesn't match this skill's copy.

Ten to twelve slides per call works well. Slot names are in `references/layouts.md`, icon names in `references/icons.md`. If no icon fits the topic, draw one. `icons.md` shows how, and it takes one line.

- Add a slide in the middle: `{ at: 4, layout: ... }`. Rebuild slide 4: `{ replace: 4, layout: ... }`. Numbers and order update themselves.
- Fix every line in `warnings`. Shorten the text first. Don't shrink it.
- `uploads` lists empty photo boxes. Fill them with the user's pictures through `upload_assets` (`nodeIds`), or list them in your report.

**One color for the whole deck.** If the user wants one, or has a brand color, set `THEME` once: a name (`yellow`, `green`, `pink`, `blue`, `orange`, `red`, `purple`, `teal`) or a hex code such as `'#2f80ed'`. Every bright color becomes a shade of it, painted backgrounds follow, and the file remembers it, so later calls can leave `THEME` empty. `'none'` brings the original colors back. Without a wish, leave it empty: the mix of colors is the Notion look.

## 6. Look at every slide

Screenshot each slide and look at it: `get_screenshot` with each id from `made`, or `await node.screenshot()` inside `use_figma` to see the images right away. Check for text that runs into something, a headline that breaks badly, an icon that doesn't fit the point, and the same layout twice in a row. Fix and look again.

For a small change, edit the layer itself. Layers are named after their slots (`headline`, `sub`, `items`). For something no layout covers, copy the closest slide and change it, using only the `deck/` colors and `Deck/` backgrounds.

## 7. Notes and video, if wanted

- Speaker notes, a timing plan, or both: `references/speaker-notes.md`. Write them only when the user asks. A talk length alone shapes the plan in step 3, not a notes file.
- A demo that looks like a screen recording: `references/demo-videos.md`.

## 8. Report

Give the link to the `Deck` page and a short list of what only the user can do: add photos, scan each QR code with a phone, check names and dates, click through once in Present mode. Say what you assumed.

## What makes it look right

- One idea per slide. Cut words before anything else.
- Use at least five different layouts in a deck of ten or more.
- Pick icons that mean something for this talk. Never keep a sample icon or sample text.
- Two or three backgrounds per deck, not eight.
- No Notion logo, and no claim that Notion is involved, unless the talk is about Notion and the user has the toolkit.
