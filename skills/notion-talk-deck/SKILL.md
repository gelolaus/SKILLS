---
name: notion-talk-deck
description: "Use when the user wants slides, a deck, a talk, keynote, workshop or pitch in a Notion look: white 1920x1080 slides, big black headlines, Notion product windows, QR and event-invite cards, AI chat-box mocks, stat cards, lesson slides, demo videos and speaker notes. Also use to add a slide, QR slide or invite slide to an existing deck, or write speaker notes for one, even when the user never says Notion, Figma or skill."
---

# Notion talk deck

Skill by Angelo Laus (gelolaus.com).

Builds restrained, Notion-looking talk decks from a prompt, in any AI agent that can write files. The default output is one HTML deck that presents in a browser and exports to PDF. Figma is an optional route. The look comes from a fixed design system and a kit of tested slide layouts, so a first draft already looks finished and you spend your effort on the story.

## Files

| File | Read it when |
| ---- | ------------ |
| `assets/deck-kit/` | Always. `template.html` is the starter, `gallery.html` holds 16 copy-whole slide layouts, `deck.css` and `components.css` hold the styles, `deck.js` presents |
| `references/brief-and-copy.md` | Before you ask questions or write any slide text |
| `references/archetypes.md` | When you pick layouts for the story |
| `references/design-system.md` | When a slide needs something the archetypes do not cover |
| `references/components.md` | A slide has a QR code, event card, photo, or a mock of another app |
| `references/speaker-notes.md` | The user wants notes, or the talk has a time slot |
| `references/demo-videos.md` | A slide needs a screen-recording demo |
| `references/figma.md` | The user asked for Figma or has a Figma deck |

## Workflow

1. **Get the brief.** Follow `references/brief-and-copy.md`. If the user gave only a topic, draft the arc and state your assumptions in two lines instead of interviewing them.
2. **Agree the story in chat before building.** Hook, personal story, lessons (one slide each), where things are now, demo, call to action, closing line, thank you. A 30-minute talk is 20 to 24 slides. List each slide as `NN Title: archetype` and get a yes.
3. **Set up the deck folder.** Copy `template.html` to the user's folder as the deck file, with `deck.css`, `components.css`, and `deck.js` beside it. Do not edit the kit files in this skill's folder.
4. **Build by cloning.** For each slide, copy the matching archetype block from `gallery.html` into the deck, change its id to the next `sNN`, and replace the content. Cloning keeps type and spacing right; redrawing from scratch is where decks go wrong. Rename the page `<title>`.
5. **Make every QR with the script.** `python scripts/make_qr.py "<url>" <stem>`, then paste the SVG into the card. It fails unless the code decodes to exactly the URL.
6. **Look at it.** Open the deck and view each slide you touched. Use your browser or screenshot tool if you have one; otherwise tell the user how to open the file (`F` for fullscreen, `G` for the grid) and which slides to check. Fix overflow and collisions you see.
7. **Write the speaker notes** (`references/speaker-notes.md`) when the user has a time slot or asks for them.
8. **Run the checks.** `node scripts/check_deck.mjs <deck>.html` must exit 0.
9. **Report** in a short table: what changed, per slide. Name anything only the user can do: drop in a photo or video, scan each QR with a phone, test sound in presentation mode. If a shared-memory skill such as `ai-brain` is available, log the work there.

## Rules that decide whether it looks right

These come from many rounds of review on real decks. They are why the output feels like Notion and not like a template.

- Restraint beats decoration: white canvas, near-black type, warm grays, one accent at a time. When in doubt, remove something.
- One idea per slide. Headlines are short sentences that end with a period. Subheads are one plain line.
- Use only the tokens in `deck.css`. A new color or font size is a sign the slide wants a different archetype.
- Slides are fixed 1920 x 1080 frames with pixel positions, so they look identical on every screen and in the PDF. Never use `%`, `vw`, or `rem` inside a slide.
- Do not invent facts. Names, dates, venues, links, and numbers come from the user, written exactly as they gave them. A number with no source stays out.
- Do not fetch photos or logos from the web, and never redraw another company's logo. Leave a gray placeholder and list it in the notes checklist.

## Output formats

- **HTML (default).** Open `<deck>.html`. Arrow keys move, `G` shows the grid, `F` goes fullscreen, a number then Enter jumps to a slide.
- **PDF.** In the browser, print the deck and choose Save as PDF with margins set to none. Each slide is one 1920 x 1080 page.
- **Figma.** Only when asked. Read `references/figma.md`.
- **PowerPoint or Keynote.** Not built in. Export the PDF, or ask the user whether a different skill should convert it.

## Before saying it is done

- `check_deck.mjs` exits 0 and you looked at every slide you changed.
- Every QR decoded and every link is the one the user gave.
- Slide ids and the speaker-notes numbering match the current order.
- Videos: one per video slide, full bleed, sound on.
- The report names what the user must still do.
