# Design system

Everything is restrained: white canvas, near-black type, warm grays, one accent at a time. When in doubt, remove something. These values are also the CSS variables in `assets/deck-kit/deck.css`, so use the variables, not the raw hex.

## Canvas

| Token | Value |
| ----- | ----- |
| Slide | 1920 x 1080, white, side margins 160 (content width 1600) |
| Corner radius | cards 28 to 32, inner panels 18, tiles 20 |
| Pill radius | half the pill height |

## Type

Notion's own typeface is not redistributable, so the kit uses fonts any machine can load, in this fallback order.

| Role | Font stack | Spec |
| ---- | ---------- | ---- |
| Headline | Inter, system-ui | 600, 104 px, line height 102%, tracking -5%, #000. Cover headline 116 px. Ends with a period |
| Subhead | Inter | 400, 34 px, #5F5E5B, about 18 px under the headline |
| Body and labels | Inter | 400, 18 to 30 px |
| Lesson body | Literata, Georgia, serif | 400, 30 px, line height 155%, #37352F, 900 wide, centered |
| Hand lettering | any handwriting face | Event covers only. Skip it when none is available |

Gray scale: `#37352F` text, `#5F5E5B` secondary, `#8A8986` labels, `#A8A6A2` sources.

## Surfaces

| Surface | Spec |
| ------- | ---- |
| Gray card | `#F6F5F4`, no stroke |
| White card | `#FFFFFF`, 2 px `#E9E9E7` stroke, shadow 0 12 40 at 6% black |
| Inner panel | `#F7F7F5`, 2 px `#ECECEA` stroke, radius 18 |
| Dark pill | `#191918` with white text |
| Light pill | `#F1F1EF` with dark text |
| Link | `#2563EB`, only for URLs inside mock UIs |

## Notion app UI (for mock windows)

Text `#37352F`, icons `#91918E`, blue `New` button `#2383E2`, tags from Notion's pastel set (gray, brown, orange, yellow, green, blue, purple, pink, red).

## Illustration discs

Lesson slides use two flat circles bleeding off opposite corners. Palette: yellow `#FFC95E`, green `#79EB92`, pink `#F7A8C4`, blue `#8EC5FF`, orange `#FFA463`, teal `#5FD0C6`. Draw a simple line illustration inside, or leave the disc empty.

## Layout

Absolute positioning inside a fixed 1920 x 1080 frame. Nothing reflows, so a slide looks the same on every screen and in the PDF.
