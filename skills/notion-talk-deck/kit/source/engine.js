// The slide builder. kit/source/build.mjs wraps it into ../build.js. It reads SLIDES and returns what it made.
const kit = figma.root.children.find(p => p.name === 'Deck Kit');
if (!kit) return { error: 'No "Deck Kit" page in this file. Run install.js first.' };
await kit.loadAsync();
let deck = figma.root.children.find(p => p.name === 'Deck'), [empty] = figma.root.children;
if (!deck) { await empty.loadAsync(); deck = empty.name === 'Page 1' && !empty.children.length ? empty : figma.createPage(); deck.name = 'Deck'; }
await figma.setCurrentPageAsync(deck);
const V = Object.fromEntries((await figma.variables.getLocalVariablesAsync('COLOR')).map(v => [v.name.slice(5), v]));
const S = Object.fromEntries((await figma.getLocalPaintStylesAsync()).map(s => [s.name.slice(5), s.id]));
const icons = {}; for (const n of kit.children.find(n => n.name === 'Icons').children) icons[n.name] = n.type === 'INSTANCE' ? await n.getMainComponentAsync() : n;
const fonts = {}; for (const n of kit.findAllWithCriteria({ types: ['TEXT'] })) if (n.fontName.family) fonts[n.fontName.family + n.fontName.style] = n.fontName;
for (const f of Object.values(fonts)) await figma.loadFontAsync(f);

const warnings = [], uploads = []; let slide, label, fit;
const warn = s => warnings.push(label + ': ' + s);
const paint = async (n, v) => {
  if (S[v]) await n.setFillStyleIdAsync(S[v]);
  else if (V[v]) { const { r, g, b } = Object.values(V[v].valuesByMode)[0]; n.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r, g, b } }, 'color', V[v])]; }
  else warn(`no color called "${v}"`);
};
const photo = (n, v) => { if (v === 'upload') uploads.push({ id: n.id, slide: label }); else n.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: v }]; };

// QR code, byte mode, error correction M, up to 106 characters.
const qr = (box, url) => {
  const b = [...unescape(encodeURIComponent(url))].map(c => c.charCodeAt(0)), v = [14, 26, 42, 62, 84, 106].findIndex(c => b.length <= c);
  if (v < 0) return warn('this link is too long for a clean QR code, use a shorter one: ' + url);
  const E = [10, 16, 26, 18, 24, 16][v], B = [1, 1, 1, 2, 2, 4][v], D = [16, 28, 44, 64, 86, 108][v], N = 21 + 4 * v;
  const w = ('0100' + [b.length, ...b].map(x => x.toString(2).padStart(8, '0')).join('') + '0000').match(/.{8}/g).map(x => parseInt(x, 2));
  for (let i = 0; w.length < D; i++) w.push(i % 2 ? 17 : 236);
  const exp = [1]; for (let i = 1; i < 255; i++) exp[i] = exp[i - 1] * 2 ^ (exp[i - 1] > 127 ? 285 : 0);
  const mul = (x, y) => x && y ? exp[(exp.indexOf(x) + exp.indexOf(y)) % 255] : 0;
  let g = [1]; for (let i = 0; i < E; i++) g = [...g, 0].map((x, j) => x ^ mul(g[j - 1] || 0, exp[i]));
  const data = [...Array(B)].map((_, i) => w.slice(i * D / B, (i + 1) * D / B));
  const ecc = data.map(d => { const r = [...d, ...Array(E).fill(0)]; for (let i = 0; i < d.length; i++) { const f = r[i]; g.forEach((x, j) => { r[i + j] ^= mul(x, f); }); } return r.slice(d.length); });
  const bits = [data, ecc].flatMap(s => s[0].flatMap((_, i) => s.map(k => k[i]))).map(x => x.toString(2).padStart(8, '0')).join('');
  const grid = k => {
    const m = [...Array(N)].map(() => Array(N)), set = (x, y, on) => { if (m[y] && x >= 0 && x < N) m[y][x] = !!on; };
    for (let i = 0; i < N; i++) { set(6, i, i % 2 < 1); set(i, 6, i % 2 < 1); }
    for (const [x, y] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) set(x + i, y + j, ![2, 4].includes(Math.max(Math.abs(i), Math.abs(j))));
    if (v) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(N - 7 + i, N - 7 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    let r = k << 10; for (let i = 14; i > 9; i--) if (r >> i & 1) r ^= 1335 << i - 10;
    const f = (k << 10 | r) ^ 21522;
    for (let i = 0; i < 15; i++) { const on = f >> i & 1; i < 6 ? set(8, i, on) : i < 8 ? set(8, i + 1, on) : i < 9 ? set(7, 8, on) : set(14 - i, 8, on); i < 8 ? set(N - 1 - i, 8, on) : set(8, N - 15 + i, on); }
    set(8, N - 8, 1);
    let i = 0; for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x = 5; for (let t = 0; t < N; t++) for (const c of [x, x - 1]) { const y = (x + 1) & 2 ? t : N - 1 - t; if (m[y][c] === undefined) set(c, y, (bits[i++] === '1') !== ([(c + y) % 2, y % 2, c % 3, (c + y) % 3, ((c / 3 | 0) + (y / 2 | 0)) % 2, c * y % 2 + c * y % 3, (c * y % 2 + c * y % 3) % 2, ((c + y) % 2 + c * y % 3) % 2][k] === 0)); } }
    return m;
  };
  const same = m => m.reduce((s, r, y) => s + r.filter((c, x) => c === r[x + 1] || (m[y + 1] && c === m[y + 1][x])).length, 0);
  const m = [0, 1, 2, 3, 4, 5, 6, 7].map(grid).sort((a, b) => same(a) - same(b))[0], u = Math.floor(box.width / (N + 8)), o = Math.floor((box.width - u * N) / 2);
  const d = m.flatMap((r, y) => r.map((on, x) => on ? `M${x * u} ${y * u}h${u}v${u}h-${u}z` : '')).join('');
  const n = figma.createNodeFromSvg(`<svg width="${N * u}" height="${N * u}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000"/></svg>`);
  box.appendChild(n); n.x = n.y = o; n.name = 'QR ' + url;
};

const put = async (n, v, max) => {
  const [name, kind] = n.name.replace('#', '').split(':'); n.name = name;
  if (kind === 'photo' || v === 'upload') { for (const c of n.children || []) c.remove(); if (kind === 'icon') { n.cornerRadius = n.width / 2; await paint(n, 'card'); } return photo(n, v); }
  if (kind === 'qr') return qr(n, v);
  if (kind === 'bar') { n.resize(n.width, Math.max(6, n.maxHeight * v / max)); return paint(n, v === max ? 'green' : 'blue'); }
  if (kind === 'icon') {
    const [k, color] = v.split('|'), old = n.children[0]; if (color) await paint(n, color);
    if (!icons[k]) { const parts = s => s.split('-').map(w => w.slice(0, 4)), near = Object.keys(icons).filter(n => parts(n).some(w => parts(k).includes(w))).slice(0, 6); return warn(`no icon called "${k}". ${near.length ? 'Close: ' + near.join(', ') + '. ' : ''}All names are in references/icons.md`); }
    const i = icons[k].createInstance ? icons[k].createInstance() : icons[k].clone(), a = old.rotation * Math.PI / 180, c = Math.cos(a), d = Math.sin(a); n.appendChild(i); i.name = 'art'; i.rescale(Math.max(old.width, old.height) / Math.max(i.width, i.height)); old.remove();
    i.relativeTransform = [[c, d, n.width / 2 - c * i.width / 2 - d * i.height / 2], [-d, c, n.height / 2 + d * i.width / 2 - c * i.height / 2]]; return;
  }
  if (n.type === 'TEXT') { const m = n.maxLines; n.textTruncation = 'DISABLED'; n.characters = String(v); fit.push([n, m]); return; }
  if (kind === 'tag') {
    const [s, color] = String(v).split('|'); await put(n.children[0], s); n.paddingLeft = n.paddingRight = color ? 11 : 0;
    if (color) await paint(n, 'tag/' + color); else n.fills = []; return paint(n.children[0], color ? 'on/' + color : 'text');
  }
  if (Array.isArray(v)) {
    const kids = [...n.children], all = v.map((_, i) => kids[i] || kids[kids.length - 1].clone()); all.forEach(c => n.appendChild(c)); kids.slice(v.length).forEach(c => c.remove());
    // Items without an icon share the first one's, so every row lines up.
    const top = Math.max(...v.map(x => +(x && x.value) || 0)), icon = v[0] && v[0].icon !== 'upload' && v[0].icon;
    for (const [i, c] of all.entries()) await put(c, icon && !Array.isArray(v[i]) && c.findOne && c.findOne(x => x.name === '#icon:icon') ? { icon, ...(typeof v[i] === 'object' ? v[i] : { text: v[i] }) } : v[i], top);
    return;
  }
  await fill(n, typeof v === 'object' ? v : { text: v }, max);
};
const fill = async (n, d, max, seen) => {
  const own = !seen; seen = seen || new Set();
  for (const c of [...n.children]) {
    if (c.type === 'INSTANCE' || c.type === 'TEXT' && c.name[0] !== '#') continue;
    const [k, kind] = c.name.slice(1).split(':');
    if (c.name[0] !== '#') { await fill(c, d, max, seen); continue; }
    seen.add(k);
    if (kind === 'paint') { if (d[k]) await paint(c, d[k]); c.name = k; await fill(c, d, max, seen); } else if (d[k] === undefined || d[k] === null || d[k] === false) c.remove(); else await put(c, d[k], max);
  }
  if (own) for (const k of Object.keys(d)) if (!seen.has(k) && !['layout', 'at', 'replace'].includes(k)) warn(`"${k}" has no place here. Use: ${[...seen].join(', ')}`);
};
const box = n => n.absoluteBoundingBox;
const links = () => {
  const layer = slide.children.find(n => n.name === 'Links'), get = k => slide.findOne(n => n.name === k); if (!layer) return;
  const from = get('from'), hub = get('hub'), to = get('to'), o = box(slide); if (!hub) return;
  const h = box(hub), y = h.y + h.height / 2, line = (x1, y1, x2, y2) => `M ${x1 - o.x} ${y1 - o.y} C ${(x1 + x2) / 2 - o.x} ${y1 - o.y} ${(x1 + x2) / 2 - o.x} ${y2 - o.y} ${x2 - o.x} ${y2 - o.y}`;
  const paths = [...(from ? from.children.map(c => { const b = box(c); return line(b.x + b.width, b.y + b.height / 2, h.x, y); }) : []), ...(to ? [line(h.x + h.width, y, box(to).x, y)] : [])];
  for (const p of paths) { const s = figma.createNodeFromSvg(`<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><path d="${p}" fill="none" stroke="#c9c7c2" stroke-width="2.5" stroke-dasharray="5 7"/></svg>`); layer.appendChild(s); s.x = s.y = 0; s.name = 'Link'; }
};

const slides = () => deck.children.filter(n => /^\d\d /.test(n.name)).sort((a, b) => a.x - b.x), made = [];
for (const d of SLIDES) {
  const master = kit.children.find(n => n.name === 'kit/' + d.layout), order = slides(); label = (d.headline || d.quote || d.layout).slice(0, 40);
  if (!master) { warn(`no layout called "${d.layout}"`); continue; }
  slide = master.clone(); deck.appendChild(slide); fit = []; await fill(slide, d);
  // Shrink long text to its line limit, then even out the lines of big text.
  for (const [n, m] of fit) if (!n.removed && m) {
    const lines = () => Math.round(n.height / (n.fontSize * n.lineHeight.value / 100)), z = n.fontSize; while (lines() > m && n.fontSize > z * .7) n.fontSize = Math.floor(n.fontSize * .95);
    if (lines() > m) warn(`too long, cut it: "${n.characters.slice(0, 50)}"`);
    else if (n.name === 'headline' && lines() > 2) warn(`the headline takes ${lines()} lines. Keep it to two: "${n.characters.slice(0, 50)}"`);
    if (z > 80 && lines() > 1) { const h = n.height; let lo = n.width / 2, hi = n.width; n.layoutSizingHorizontal = 'FIXED'; while (hi - lo > 8) { const w = (lo + hi) / 2; n.resize(w, n.height); if (n.height > h + 1) lo = w; else hi = w; } n.resize(Math.ceil(hi) + 2, n.height); }
  }
  links();
  for (const [n] of fit) {
    const b = !n.removed && box(n);
    // Text that doesn't wrap can run out of a fixed-width box, such as a table cell, into its neighbor.
    let out = false; for (let p = n.parent; b && p !== slide; p = p.parent) { const q = box(p); if (b.x + b.width > q.x + q.width + 2) { out = true; break; } }
    if (out) { warn(`runs out of its box, shorten it: "${n.characters.slice(0, 50)}"`); continue; }
    for (let p = n.parent; b && p !== deck; p = p.parent) if (p.clipsContent && (b.y + b.height > box(p).y + box(p).height + 2 || b.x + b.width > box(p).x + box(p).width + 2)) { warn(`cut off: "${n.characters.slice(0, 50)}"`); break; }
  }
  const old = d.replace && order[d.replace - 1], i = old ? d.replace - 1 : d.at ? d.at - 1 : order.length; order.splice(i, old ? 1 : 0, slide); if (old) old.remove();
  slide.name = '00 ' + label; slide.y = 0; made.push(slide);
  order.forEach((s, k) => { s.x = k * 2040; s.name = String(k + 1).padStart(2, '0') + s.name.slice(2); });
}
// Theme: one color for the whole deck. Bright colors become three shades of it, and painted backgrounds the gradient closest to it.
// THEME is a color name or a hex code. The file remembers it, so later slides follow. 'none' brings the original colors back.
const NS = 'notion_talk_deck', BRIGHT = ['yellow', 'green', 'pink', 'blue', 'orange', 'red', 'purple', 'teal'];
const GLOW = { yellow: 'ember', orange: 'ember', red: 'ember', pink: 'dusk', purple: 'violet', blue: 'sky', teal: 'teal', green: 'mint' };
const want = THEME ? (THEME === 'none' ? '' : String(THEME).trim()) : figma.root.getSharedPluginData(NS, 'theme');
let theme;
if (want) {
  const rgb = k => { const { r, g, b } = Object.values(V[k].valuesByMode)[0]; return [r, g, b]; }, mix = (a, t) => a.map(x => x + (1 - x) * t);
  const hue = ([r, g, b]) => { const M = Math.max(r, g, b), d = M - Math.min(r, g, b); return !d ? 0 : M === r ? (g - b) / d % 6 * 60 : M === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60; };
  const lum = c => c.map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  const hex = /^#?[0-9a-f]{6}$/i.test(want) && want.replace('#', '');
  let base = BRIGHT.includes(want) ? rgb(want) : hex ? [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) : null;
  if (!base) { label = 'theme'; warn(`"${want}" is not a color. Use ${BRIGHT.join(', ')} or a hex code like #2f80ed.`); }
  else {
    // Black text stays readable: lighten a dark color until it reaches 4.5:1.
    let light = 0; while (lum(base) < .18 && light < 20) { base = mix(base, .1); light++; }
    if (light) { label = 'theme'; warn(`"${want}" is too dark for black text, so it was lightened.`); }
    const near = BRIGHT.map(k => [k, Math.abs((hue(rgb(k)) - hue(base) + 540) % 360 - 180)]).sort((a, b) => a[1] - b[1])[0][0];
    const set = await figma.variables.getVariableCollectionByIdAsync(V.yellow.variableCollectionId);
    [base, mix(base, .45), mix(base, .72)].forEach((c, i) => {
      const k = 'theme/' + (i + 1); if (!V[k]) { V[k] = figma.variables.createVariable('deck/' + k, set, 'COLOR'); V[k].scopes = ['FRAME_FILL', 'SHAPE_FILL']; }
      V[k].setValueForMode(set.modes[0].modeId, { r: c[0], g: c[1], b: c[2], a: 1 });
    });
    theme = { glow: GLOW[near] };
  }
}
if (THEME && (theme || !want)) figma.root.setSharedPluginData(NS, 'theme', want);
if (theme || (THEME === 'none')) {
  const varName = Object.fromEntries(Object.entries(V).map(([k, v]) => [v.id, k])), styleName = Object.fromEntries(Object.entries(S).map(([k, id]) => [id, k]));
  // On each slide, the first bright color gets the first shade, the second the next one, so neighbors stay apart.
  for (const s of THEME ? slides() : made.filter(s => !s.removed)) {
    const seen = [];
    for (const n of [s, ...s.findAllWithCriteria({ types: ['FRAME', 'RECTANGLE', 'ELLIPSE'] })]) {
      // Each layer remembers its own color, so a new theme or 'none' starts from the original.
      let was = n.getSharedPluginData(NS, 'color');
      if (!was) {
        const f = Array.isArray(n.fills) && n.fills.length === 1 && n.fills[0], k = f && f.boundVariables && f.boundVariables.color && varName[f.boundVariables.color.id], g = typeof n.fillStyleId === 'string' && styleName[n.fillStyleId];
        was = BRIGHT.includes(k) ? 'color:' + k : g && g !== 'strip' ? 'style:' + g : ''; if (!was) continue;
        n.setSharedPluginData(NS, 'color', was);
      }
      const [kind, k] = was.split(':');
      if (kind === 'color' && !seen.includes(k)) seen.push(k);
      if (!theme) { await paint(n, k); n.setSharedPluginData(NS, 'color', ''); }
      else await paint(n, kind === 'color' ? 'theme/' + (seen.indexOf(k) % 3 + 1) : theme.glow);
    }
  }
}

const all = slides(); if (all[0]) deck.flowStartingPoints = [{ nodeId: all[0].id, name: 'Deck' }];
return { made: made.filter(s => !s.removed).map(s => ({ id: s.id, name: s.name })), uploads, warnings, total: all.length, ...(theme && { theme: want }) };
