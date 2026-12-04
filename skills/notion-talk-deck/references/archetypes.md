# Slide archetypes

Each archetype is a copy-whole block in `assets/deck-kit/gallery.html`, between `<!-- archetype: name -->` and `<!-- /archetype -->`. Copy the block into the deck, change the slide id to the next number, and replace the content. Cloning keeps spacing and type right, which is the point of the kit.

## Story arc

Hook, personal story, lessons (one slide each), where things are now (numbers, what shipped), demo, offer or call to action (QR), closing line, thank you. A 30-minute talk lands around 20 to 24 slides. Agree this arc in chat before building.

## The archetypes

| Archetype | Gallery id | Use it for | Notes |
| --------- | ---------- | ---------- | ----- |
| `cover` | s01 | Opening slide | Event name top-left, host or community center, date pill top-right, 116 px headline, one-line subhead, speaker pills, product window on a gradient stage |
| `intro` | s02 | Who is speaking | Headline and a gray blurb on the left, a property-row profile card on the right (Role, Community, Honors, School, Status) |
| `hook` | s03 | The first idea | One huge centered line and a fake search box with two results |
| `story-window` | s04 | A story beat with proof | Headline, one line, then a Notion window (database or home) on a soft stage. Reuse for several beats, changing the window |
| `lesson` | s05 | One lesson per slide | Small "Lesson N" label, 104 px headline, serif body, two discs bleeding off opposite corners |
| `photo-grid` | s06 | People and places | Three-up tiles with title and gray caption. With an odd count, center the last row |
| `numbers` | s07 | Where things are now | One 300 px figure card and two 150 px figure cards, source line in `#A8A6A2` |
| `event-invite` | s08 | Invite to an event | Event-page style card plus a gray QR card |
| `community-qr` | s09 | Join links | Two 790 px QR cards side by side |
| `offer-qr` | s10 | Offer and call to action | Headline, one-line offer, link pill, checklist card with a QR |
| `timeline` | s11 | What shipped | Date column left, title and one line right, thin dividers, a disc top-right |
| `system-diagram` | s12 | How the parts connect | Source cards, dashed wires, hub circle, result window. Wires must end exactly on the hub edge |
| `chat-box` | s13 | Showing a prompt | AI composer with greeting, the prompt, model and effort label, send button |
| `demo-video` | s14 | Playing a recording | Frame holds only the video, 1920 x 1080 at 0,0 |
| `closing-quote` | s15 | The line to remember | One sentence, 96 px, centered |
| `thank-you` | s16 | Last slide | Thank-you headline, Questions pill, thanks line, contacts footer |

## Optional parts

Archetypes assume a full set of facts. When you lack one, delete the element that needs it; do not write a placeholder on the slide.

- `intro`: keep only the property rows you have (Role, Community, Honors, School, Status). One or two rows is fine.
- `event-invite`: without a date, drop the calendar tile; without a venue, drop the location tile; without a host, drop the people row. A link alone still earns the QR card.
- `numbers`: with two figures, use one large card and one medium card, or two equal cards. Do not invent a third.
- `cover`: leave out the co-speaker pill, the host line, or the date pill when they do not apply.

## Rules that hold for every archetype

- One idea per slide. If a slide needs two headlines, it is two slides.
- Headlines are short sentences that end with a period. Subheads are one plain line.
- Keep 160 px side margins. Content that bleeds (discs, stages, windows) bleeds off the edge on purpose, never by accident.
- Do not invent a new archetype before checking whether one of these fits. A new layout is fine when the story needs it; build it from the same tokens in `references/design-system.md`.
- Slide ids and names stay `NN`, in order. When you insert a slide, renumber the ids after it in the same edit.
