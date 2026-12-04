// Lint a notion-talk-deck HTML file before you call it done.
// Usage: node scripts/check_deck.mjs path/to/deck.html
// Exits 1 when it finds a problem, 0 when the deck is clean. No dependencies.
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/check_deck.mjs path/to/deck.html");
  process.exit(2);
}
const html = readFileSync(file, "utf8");
const problems = [];

// Split into slides so each message can name its slide.
const slides = [...html.matchAll(/<section\s+([^>]*\bclass="slide"[^>]*)>([\s\S]*?)<\/section>/g)].map((m, i) => ({
  n: i + 1,
  id: (m[1].match(/\bid="([^"]*)"/) || [])[1] || "",
  body: m[2],
}));
if (slides.length === 0) problems.push("no <section class=\"slide\"> found");

// 1. Ids run s01, s02, ... in order, so slide names and speaker-note numbers cannot drift.
slides.forEach((s) => {
  const want = "s" + String(s.n).padStart(2, "0");
  if (s.id !== want) problems.push(`slide ${s.n}: id is "${s.id}", expected "${want}"`);
});

// 2. Placeholder text from the template and gallery must not ship.
const placeholders = [
  "Talk title", "Event name", "Speaker name", "Co-speaker name", "Community name", "Your name",
  "example.com", "you@example.com", "Lesson in one line", "A story beat", "Demo video goes here",
  "Source one", "First photo", "First release", "Model name", "__QR__", "lorem ipsum",
  "to confirm", "tbd", "todo",
];
slides.forEach((s) => {
  const text = s.body.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ");
  placeholders.forEach((p) => {
    const hit = p.length <= 4 ? new RegExp(`\\b${p}\\b`, "i").test(text) : text.toLowerCase().includes(p.toLowerCase());
    if (hit) problems.push(`slide ${s.n}: placeholder text "${p}" is still there`);
  });
});

// 2b. Square-bracket text such as [your role] is an unfilled slot. Stage directions belong in the notes, not on slides.
slides.forEach((s) => {
  const text = s.body.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ");
  const m = text.match(/\[[^\]]{2,}\]/);
  if (m) problems.push(`slide ${s.n}: unfilled slot ${m[0]}`);
});

// 3. Headlines are short sentences that end with a period (or ? or !).
slides.forEach((s) => {
  [...s.body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].forEach((m) => {
    const t = m[1].replace(/<[^>]+>/g, "").trim();
    if (t && !/[.?!]$/.test(t)) problems.push(`slide ${s.n}: headline "${t}" does not end with a period`);
  });
});

// 4. Every QR card holds an inline QR svg, and no short URL shows https://.
slides.forEach((s) => {
  [...s.body.matchAll(/<div class="qr-box"[^>]*>([\s\S]*?)<\/div>/g)].forEach((m) => {
    if (!/<svg[\s\S]*<path/.test(m[1])) problems.push(`slide ${s.n}: qr-box has no inline QR svg (run scripts/make_qr.py)`);
  });
  [...s.body.matchAll(/<div class="qr-card__url"[^>]*>([\s\S]*?)<\/div>/g)].forEach((m) => {
    if (/https?:\/\//.test(m[1])) problems.push(`slide ${s.n}: short URL under a QR should not include https://`);
  });
});

// 5. Slides are fixed 1920x1080 frames, so absolute positions must be pixels, and slide count is stated.
slides.forEach((s) => {
  if (/(?:left|top|right|bottom|width|height):\s*-?\d+(?:\.\d+)?(?:%|vw|vh|rem|em)/.test(s.body))
    problems.push(`slide ${s.n}: uses %, vw, vh, rem, or em for position or size; use px inside a 1920x1080 slide`);
});

// 6. The page has a real title and loads the runtime.
if (/<title>\s*(Talk title|Notion talk deck gallery)\s*<\/title>/i.test(html)) problems.push("page <title> is still a placeholder");
if (!/deck\.js/.test(html)) problems.push("deck.js is not loaded, so the deck cannot present");

if (problems.length) {
  console.error(`${file}: ${problems.length} problem(s) in ${slides.length} slide(s)`);
  problems.forEach((p) => console.error("  - " + p));
  process.exit(1);
}
console.log(`${file}: ${slides.length} slides, no problems found`);
