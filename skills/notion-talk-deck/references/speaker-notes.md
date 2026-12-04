# Speaker notes

Write the notes as a Markdown file next to the deck (`<deck-name>-notes.md`) so every agent can produce it. If the user has a Notion, Google Docs, or similar connector and asks for the notes there, paste the same content into a page or doc. Write in plain English, in the way the speaker talks, so they can add their own language on stage.

## Structure

1. One line: talk title, date, length (for example "30 min plus optional 5 min Q&A"), and "Slide numbers match `<deck file>` (N slides)."
2. **Part 1. Speaker notes.** A table with the columns `# | Slide | Time | The point`. Times are m:ss. The point is one short line. Under the table: the total, and which slides were trimmed to fit.
3. **Part 2. Full script.** A bold `Slide N · Title` line, then a short paragraph per slide, warm and direct, in short sentences. Stage directions go in [brackets]: [pause], [Let it play.], [Pause so people can scan.]
4. **Part 3. Before you present.** A checklist: photos to drop in, QR codes to scan from a phone, videos to test in presentation mode with sound, backups on the laptop, sources behind any numbers, anything to confirm with the organizers.

## Timing rules

- Budget the total to the slot. For 30 minutes aim at 29:30 to 29:45, so a late start does not cut the ending.
- Video slides: one lead-in line, then silence. Time is video length plus about 10 seconds.
- QR slides: build in 45 to 60 seconds for phones.
- When a slide is added, take the time back from the longest story slides (30 seconds each) and say which ones in the note under the table.

## Keeping it in sync

Whenever slides move, renumber in one pass from the highest number down. Going downward means "Slide 12" never collides with a freshly renamed "Slide 12". Then rewrite the table and update every slide reference in Part 3. The deck's slide ids (`s01`, `s02`, ...) and the notes numbers must match; `scripts/check_deck.mjs` checks the ids.
