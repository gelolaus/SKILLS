// Packs the icons, colors and layouts into ../deck-kit.svg. Run it after any edit in this folder.
// Figma imports the icons as editable shapes and the rest as plain text layers, which ../install.js reads.
import fs from 'fs';
import { ICONS } from './icons.mjs';
import { COLORS, GRADIENTS } from './tokens.mjs';
import { LAYOUTS } from './layouts.mjs';

const names = Object.keys(ICONS), W = 960, H = Math.ceil(names.length / 12) * 80;
const icons = names.map((n, i) => {
  const p = ICONS[n].split(';').map(d => `<path d="${d}"${d.endsWith('Z') ? ' fill="#fff"' : ''}/>`).join('');
  return `<g id="${n}" transform="translate(${i % 12 * 80 + 8} ${Math.floor(i / 12) * 80 + 8})"><g stroke="#fff" stroke-width="9">${p}</g><g stroke="#000" stroke-width="2.6">${p}</g></g>`;
});

const spec = JSON.stringify({ icons: names, colors: COLORS, gradients: GRADIENTS, layouts: Object.fromEntries(Object.entries(LAYOUTS).map(([k, v]) => [k, v.is])) });
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const text = spec.match(/[^]{1,8000}/g).map((s, i) => `<text id="spec-${i}" xml:space="preserve" x="0" y="${H + 10 + i * 10}" font-size="2" fill="#000">${esc(s)}</text>`);

fs.writeFileSync(new URL('../deck-kit.svg', import.meta.url),
  `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">\n${[...icons, ...text].join('\n')}\n</svg>\n`);
console.log(`deck-kit.svg: ${names.length} icons, ${Object.keys(LAYOUTS).length} layouts`);
