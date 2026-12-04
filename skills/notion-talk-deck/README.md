# notion-talk-deck

Tell your AI agent what your talk is about. It builds the slides in Figma, in the Notion look, and every word and shape stays editable. The talk can be about Notion or about anything else.

![Nine slides from a talk about a rooftop garden, built with this skill](assets/preview.jpg)

## What you need

- An AI agent with the [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/) connected. Claude Code, Codex, Cursor and VS Code can all connect to it.
- A Figma plan that lets agents write to files: Professional, Education, Organization or Enterprise. Students and teachers can apply for Education for free.

Not connected yet? Ask your agent for a deck anyway. The skill tells it how to set Figma up.

## Install

```bash
npx skills add gelolaus/SKILLS@notion-talk-deck
```

Then ask for a deck.

**No skill support in your agent?** Copy the `notion-talk-deck` folder into your project and add this to the agent's instructions: `For slide decks, read notion-talk-deck/SKILL.md and follow it.`

## Things to ask for

- "Make a 15 minute talk about our robotics club for the school fair."
- "Turn these notes into a pitch deck with one chart and a QR code to our site."
- "Add a slide about our sponsors after slide 6."
- "Write speaker notes for this deck. I have 20 minutes."
- "Make the whole deck blue." or "Use our brand color, #2f80ed."

## One color, if you want

By default, decks mix yellow, green, pink and blue like Notion's own. Ask for one color, by name or as a hex code, and every slide turns into shades of it, including the slides added later. Ask for the original colors and they come back.

## Campus Leaders and Ambassadors

Do you have the Notion Community toolkit in Figma? Duplicate it and send your agent the link to the copy. The skill finds the toolkit by itself, then uses the official icons, the community logo and the event posters. Without it, you get the same layouts with the skill's own icons.

## Layouts

There are 51 layouts. Besides the classic Notion pages, windows and charts, 24 of them go bold: a chat, a receipt, a ticket, a front page, sticky notes, a podium, a poll, a phone full of notifications. Two of them take your own photos.

![24 bold layouts, from a sticker wall to a phone lock screen](assets/more-slides.jpg)

## Icons

The skill comes with 275 icons. If your topic needs one that isn't here, your agent draws it in the same style.

![All 275 icons on one sheet](assets/icons.jpg)

## What's inside

| Folder | What it holds |
| ------ | ------------- |
| `SKILL.md` | The steps your agent follows |
| `kit/` | 51 slide layouts, and the scripts that build them in Figma |
| `icons/` | 275 icons as SVG files |
| `references/` | Layout list, icon list, story tips, Figma setup, toolkit guide, speaker notes |
| `assets/video-kit/` | Optional: make a demo that looks like a screen recording |

To change a layout, color or icon, edit the files in `kit/source/`, run `node kit/source/build.mjs`, then install the kit again in a new Figma file.

## Good to know

This is a fan-made skill. It isn't made or endorsed by Notion. The icons were drawn for this skill, and no Notion artwork is included.
