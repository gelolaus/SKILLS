# Building the deck in Figma instead

Use this only when the user asks for Figma, or already has a Figma deck to extend. The HTML kit is the default because it works in every agent; Figma needs an agent with Figma tools (an MCP server or plugin) and the right to write to the file.

## Before you start

1. Load whatever Figma-writing guidance your agent provides before the first write call. Skipping it causes hard-to-debug failures.
2. Ask for the Figma file URL or key, and whether to work on an existing deck page or a new one.
3. If a reference deck exists, clone slides from it instead of redrawing them. Cloning keeps fonts, illustrations, and spacing exact.

## Mapping the kit to Figma

| Kit | Figma |
| --- | ----- |
| `.slide` 1920 x 1080 | One frame per slide, 1920 x 1080, named `NN Title` (`10 Join the community`) |
| Slide order | One row on one page: `x = (n - 1) x 2040`, `y = 0` |
| Tokens in `design-system.md` | Figma variables or styles with the same names; fall back to Inter and Literata |
| `.card`, `.pill`, `.panel` | Rectangles with the radius, fill, and stroke from the design system. Use absolute layout inside slides so nothing reflows |
| `.qr-box` SVG | `figma.createNodeFromSvg(svg)`, then rescale so the width is 270, inside a 330 white rounded square |
| Demo video | A frame holding only the video rectangle at 0,0, 1920 x 1080, constraints Scale. Playback: autoplay on, loop off, sound on |

## Working rules

- When you insert a slide, shift every later frame right by 2040 and renumber their names in the same call, so order and names never drift.
- Screenshot each slide you touched and look at it before reporting. Batch about five per call.
- Run the QR script from this skill and check the decoded result before the QR goes into a frame.
- Images from the web are often blocked in agent sandboxes. Ask the user for the file, or have them drop it into Figma, then set the node's image fill.
- Videos: the user usually drops the MP4 into Figma themselves. Afterwards find the new video node (it often lands just above the slide), move it into the slide at 0,0 full size, delete the old one, and set playback. Remind them to click through those slides once in presentation mode to confirm sound.
- The speaker notes still go in a separate file or doc, with numbering that matches the page.
