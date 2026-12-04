// Run in Figma (use_figma) after install.js. Turns the data in SLIDES into finished slides on the "Deck" page.
// {layout, ...slots} adds a slide at the end, at: 3 inserts it as slide 3, replace: 3 rebuilds slide 3.
const SLIDES = [];
// One color for the whole deck: a name such as 'blue', or a hex code. Empty keeps the file's theme, 'none' removes it.
const THEME = '';

// The builder is stored in the file by install.js. It runs only if it matches this skill's copy exactly.
const ENGINE = '491439b33ec0b99a6044facdca6dcdff8cae59522ef0691eef7f9ff2a9595352';
// SHA-256, so a changed builder in the file never runs.
const sha256 = s => {
  const b = [...unescape(encodeURIComponent(s))].map(c => c.charCodeAt(0)), L = b.length * 8, K = [], frac = x => (x - Math.floor(x)) * 2 ** 32 | 0, r = (x, k) => x >>> k | x << 32 - k;
  let H = []; for (let n = 2; K.length < 64; n++) if ([...Array(n).keys()].slice(2).every(d => n % d)) { if (H.length < 8) H.push(frac(n ** .5)); K.push(frac(Math.cbrt(n))); }
  b.push(128); while (b.length % 64 !== 56) b.push(0); b.push(0, 0, 0, 0, L >>> 24 & 255, L >>> 16 & 255, L >>> 8 & 255, L & 255);
  for (let o = 0; o < b.length; o += 64) {
    const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3] : (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) + w[i - 7] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 16] | 0;
    let [a, c, d, e, f, g, h, k] = H;
    for (let i = 0; i < 64; i++) { const t = k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & h) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = h; h = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
    H = [a, c, d, e, f, g, h, k].map((x, i) => H[i] + x | 0);
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
};
const code = figma.root.getSharedPluginData('notion_talk_deck', 'engine');
if (!code) return { engine: 'missing', fix: 'Run kit/build-full.js with the same SLIDES and THEME. It stores the builder, so the next calls can use this short script again.' };
if (sha256(code) !== ENGINE) return { engine: 'different', fix: 'The builder in this file comes from another version of the skill, or someone changed it. Run kit/build-full.js with the same SLIDES and THEME. It replaces it.' };
return await (0, eval)('(' + code + ')')(SLIDES, THEME);
