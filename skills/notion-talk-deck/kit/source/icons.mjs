// Reads the icon drawings. Each SVG in ../../icons keeps its recipe in data-ink, and ../install.js holds the engine that inks it.
import fs from 'fs';
const dir = new URL('../../icons/', import.meta.url), install = fs.readFileSync(new URL('../install.js', import.meta.url), 'utf8');
export const ink = new Function(install.match(/const ink = src => \{[^]*?\n\};\n/)[0] + 'return ink')();
export const svg = src => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" fill="none" stroke-linecap="round" stroke-linejoin="round" data-ink="${src}">\n${ink(src).replace(/></g, '>\n<')}\n</svg>\n`;

export const GROUPS = {}, ICONS = {};
for (const group of ['talk', 'ideas', 'school', 'party', 'food', 'nature', 'travel', 'things', 'hobbies', 'interface']) {
  GROUPS[group] = fs.readdirSync(new URL(group, dir)).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
  for (const n of GROUPS[group]) ICONS[n] = fs.readFileSync(new URL(`${group}/${n}.svg`, dir), 'utf8').match(/data-ink="([^"]*)"/)[1];
}
