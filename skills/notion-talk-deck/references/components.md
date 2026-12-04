# Components that need care

Read this when a slide holds a QR code, an event card, a photo, or a mock of someone else's app. These are the places a deck most often looks wrong or ships a mistake.

## QR codes

Generate every QR with `python scripts/make_qr.py "<url>" <stem>`. It writes `<stem>.svg` and `<stem>.png`, decodes the PNG, and fails unless the decoded text is exactly the URL you passed.

- Paste the SVG inline inside `.qr-box` (a 330 px white rounded square). The SVG carries a `viewBox`, so the box scales it to 270 px.
- Under the box: a 30 px semibold title, the short URL in gray 24 px with no `https://`, and a dark pill with a two or three word label.
- Never ship a QR you have not decoded. A QR that looks right and points nowhere is the worst failure on a talk slide.
- Use the link the user gave you, character for character. Do not shorten, add tracking, or fix what looks like a typo; ask first.
- Leave 45 to 60 seconds on a QR slide in the speaker notes so phones have time to scan.

## Event card

Mirror the public page of the event, not an invented layout: cover square, title, calendar tile (month over day number), location tile with a pin, a registration panel (status line and a black button), then the people rows.

- Use the real cover image and the host's real photo when the user provides them. Crop the face tight (hairline to chin) so it reads at 30 px.
- A long title shrinks until it fits one line. Do not let it wrap.
- Match date, venue, and times to every other slide and to the speaker notes. When one changes, search the whole deck for the old value.

## Images

An HTML deck can reference a local file (`<img src="photo.jpg">`) or inline a small one as a data URI. Keep the deck folder together: `deck.html`, `deck.css`, `components.css`, `deck.js`, and an `img/` folder.

- Ask the user for photos instead of fetching them from the web. Many networks and agent sandboxes block downloads, and a photo of someone is the user's to supply.
- Crop and compress before use: 1600 px wide is plenty for a full tile, and about 200 px for an avatar.
- Set a `background-image` on `.tile__img` or `.avatar`, or use `<img>` with `object-fit: cover`.

## Mock UIs of other apps (an AI chat, a terminal, a dashboard)

Copy the real app from a current screenshot the user gives you. Do not invent chrome from memory; apps change, and an audience of people who use the app will spot a wrong layout at once.

- Ask for the screenshot, then match its layout, label text, and colors. Take what the user says over what you remember: model names, product names, and button positions change often.
- Use the user's own avatar or logo where the real app would show one, never a letter in a circle.
- Use the user's own names for tools and events. If they call a tool by a new name, use the new name everywhere.
- A chat reply sits on its own line under any tool chip, and a long answer is cut to what the story needs.
- Brand marks: use only logos the user supplies or that are public brand assets. Never redraw a trademarked logo from memory.
