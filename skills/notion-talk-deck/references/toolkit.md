# The Notion Community toolkit

Notion gives its community leads (Campus Leaders and Ambassadors) a Figma file with official icons, a community logo and event posters. With it, decks look like they came from Notion. Without it, the kit's own drawings are used and everything else is the same.

## Set it up

1. Ask the user to duplicate the toolkit and send the link to the copy. Figma only lets a file use its own components, so the deck has to live in that copy.
2. Install the kit there as usual. `install.js` finds the toolkit by its icon names (they end in `darkmode`) and answers `toolkit: true`.
3. Use the names in `icons.md`. The official icons answer to the same names, so a deck works with and without the toolkit.

If it answers `toolkit: false` but the user has official icons in the file, the names are different. Put an instance of each icon you need into the `Icons` frame on the `Deck Kit` page and name it, for example `rocket`. It works right away.

The same trick adds any logo: drop it into the `Icons` frame, name it `our-logo`, and write `icon: 'our-logo'`.

## What to use it for

| Where | What |
| ----- | ---- |
| `cover` | `host: { icon: 'community-logo', text: 'Notion Community Your City' }` |
| `lesson`, `section`, `quote`, `thanks` | Big official illustrations in the corner circles |
| `event` | An official poster instead of the plain picture |

For the poster, build the `event` slide first. Then edit the two lines at the top of `kit/poster.js` and run it. Designs: `Luma: Design 1`, `Luma: Design 2`, `Luma: Design 3`. Colors: Grey, Red, Yellow, Blue, Orange, Green, Purple, Pink, Teal. Keep the headline short and in capitals.

## Rules

- Use the community logo only for real Notion community events and talks.
- Don't recolor, stretch or redraw Notion's marks.
- When a slide shows a Notion mark, add this in small type on the closing slide: "Notion and the Notion logo are trademarks of Notion Labs, Inc."
- Never copy toolkit art into a public file, template or repo.
- If the user isn't sure they may use something, point them to Notion's Community Brand Guidelines.
