# notion-talk-deck

Build Notion-looking slide decks and talks by prompting the AI agent you already use. White 1920x1080 slides, big black headlines, Notion product windows, QR and event-invite cards, AI chat-box mocks, stat cards, lesson slides, demo videos, and speaker notes.

The default output is one HTML deck that presents in a browser and prints to PDF, so it works in any agent that can write files. Figma is an optional route.

Files:

- `SKILL.md`: the steps an agent follows (brief, story, clone slides, QR, look, notes, checks).
- `assets/deck-kit/`: the starter `template.html`, a `gallery.html` of 16 copy-whole slide layouts, the stylesheets, and the presenter script.
- `assets/video-kit/`: an optional kit that turns an HTML scene into a screen-recording style MP4 with a soundtrack.
- `references/`: design system, archetypes, components, speaker notes, brief and copy rules, demo videos, and the Figma route.
- `scripts/make_qr.py`: makes a QR and refuses to finish unless it decodes to the exact URL.
- `scripts/check_deck.mjs`: lints a deck for leftover placeholders, slide ids, headlines, and QR boxes.

## Requirements

- An AI agent that can read and write files.
- Node.js to run `scripts/check_deck.mjs`.
- Python with `pip install segno zxing-cpp pillow` for QR codes.
- Only for demo videos: Python with `playwright` and `numpy`, plus `ffmpeg`.

## Install in Claude Code

```bash
npx skills add gelolaus/SKILLS@notion-talk-deck
```

Or copy the folder by hand:

```bash
git clone https://github.com/gelolaus/SKILLS
cp -r SKILLS/skills/notion-talk-deck ~/.claude/skills/
```

On Windows PowerShell:

```powershell
Copy-Item -Recurse SKILLS\skills\notion-talk-deck $HOME\.claude\skills\
```

Then ask for a deck, or type `/notion-talk-deck`.

## Use in other tools (ChatGPT, Gemini, Cursor, Grok, and others)

Tools without skill support can still follow it from a project folder:

1. Copy the whole `notion-talk-deck` folder into your project.
2. Put this line in the tool's custom instructions, project instructions, or rules file: `For slide decks, read notion-talk-deck/SKILL.md and follow it.`
3. Ask for your deck. Open the generated `.html` file in a browser to present it. Press `G` for the grid, `F` for fullscreen, and print to PDF to share.

## Example prompts

- "Make me a 20 minute talk deck on how our club uses Notion. I'm presenting at the campus event on Dec 13."
- "Add an event invite slide with a QR code for https://example.com/event after slide 9."
- "Write speaker notes for this deck, 30 minutes, with time for phones to scan the QR."

## Notes

- Slides use Inter and Literata from Google Fonts. Notion's own typeface is not redistributable, so the look is close, not identical.
- Brand logos are not bundled. Video scenes draw neutral lettered badges until you add logos you are allowed to use.
- Mock apps should be copied from screenshots you provide, not from memory.
