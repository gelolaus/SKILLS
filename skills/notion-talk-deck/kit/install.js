// Run in Figma (use_figma) after deck-kit.svg is in the file. Draws the "Deck Kit" page: colors, gradients,
// icons and one master per layout. Safe to run again: it skips what exists and continues where it stopped.
// Missing an icon? Draw it here and run this again. references/icons.md shows how. Example: { kite: 'p 32 6 50 26 32 48 14 26;c 32 48 26 54 34 60' }
const ICONS = {};

// Turns a short list of shapes into a hand-inked icon.
const ink = src => {
  let seed = [...src].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  const rnd = a => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * 2 * a, num = v => +v.toFixed(1), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const spin = (p, deg, c) => { const a = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const shapes = src.split(';').map(s => s.trim()).filter(Boolean).map(s => {
    const [cmd, ...t] = s.split(/\s+/), k = cmd[0], size = +cmd.slice(1) || 0, flag = t.filter(x => /^[!~^-]$/.test(x)).join(''), turn = +(t.find(x => x[0] === '@') || '@0').slice(1);
    const raw = t.filter(x => /^-?[\d.]+\*?$/.test(x)), v = raw.map(parseFloat), shut = 'opbr'.includes(k);
    let P = [], round = k === 't' ? 0 : size;
    if (k === 'o') { const [x, y, a, b = a] = v, o = rnd(.4); for (let i = 0; i < 8; i++) { const u = i * Math.PI / 4 + o, w = 1 + rnd(a > 5 ? .012 : 0); P.push([x + Math.cos(u) * a * w, y + Math.sin(u) * b * w]); } }
    else if (k === 'r') { const [x, y, w, h, q = 0] = v; round = q; P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
    else for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]);
    const hard = P.map((_, i) => 'plr'.includes(k) || (k !== 'o' && raw[i * 2 + 1].endsWith('*')));
    const box = P => [0, 1].flatMap(i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))]), [a, b, c, d] = box(P), mid = [(a + b) / 2, (c + d) / 2];
    // A slight lean and shake, so nothing looks ruled.
    const lean = P.length > 2 && !flag.includes('^') ? rnd(.8) : 0, shake = k !== 'o' && b - a + d - c > 14 ? .25 : 0;
    P = P.map(p => spin([p[0] + rnd(shake), p[1] + rnd(shake)], turn + lean, mid));
    const N = P.length, last = shut ? N : N - 1, seg = []; let from = P[0];
    if (round) {
      const cut = i => { const p = P[i % N], a = P[(i + N - 1) % N], b = P[(i + 1) % N], at = q => mix(p, q, Math.min(.5, round / Math.hypot(q[0] - p[0], q[1] - p[1]))); return [at(a), p, at(b)]; };
      let cur = from = shut ? cut(0)[2] : P[0]; const go = q => { seg.push([mix(cur, q, 1 / 3), mix(cur, q, 2 / 3), q]); cur = q; };
      for (let i = 1; i <= last; i++) { if (!shut && i === N - 1) { go(P[i]); break; } const [a, p, b] = cut(i); go(a); seg.push([mix(a, p, .56), mix(b, p, .56), b]); cur = b; }
    } else for (let i = 0; i < last; i++) {
      const j = (i + 1) % N, a = P[i], b = P[j], p = hard[i] || (!shut && !i) ? a : P[(i + N - 1) % N], q = hard[j] || (!shut && i === N - 2) ? b : P[(i + 2) % N], len = Math.hypot(b[0] - a[0], b[1] - a[1]) * .35;
      const reach = (o, u, w) => { const l = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1; return [o[0] + (w[0] - u[0]) / l * len, o[1] + (w[1] - u[1]) / l * len]; };
      let c1 = reach(a, p, b), c2 = reach(b, q, a);
      if (p === a && q === b) { const w = rnd(.018), bow = t => { const m = mix(a, b, t); return [m[0] + (b[1] - a[1]) * w, m[1] + (a[0] - b[0]) * w]; }; c1 = bow(1 / 3); c2 = bow(2 / 3); }
      else if (p === a) c1 = mix(a, c2, .5); else if (q === b) c2 = mix(b, c1, .5);
      seg.push([c1, c2, b]);
    }
    // A second pass of the pen, drifting to the lower right, makes the line swell like ink.
    const [x0, x1, y0, y1] = box(P), w = x1 - x0, h = y1 - y0, swell = k === 't' || /[!^~]/.test(flag) ? 0 : Math.min(.95, (w + h) / 45);
    const path = g => { const m = p => `${num(p[0] + (p[0] - x0) / (w || 1) * g * Math.min(1, w / 8))} ${num(p[1] + (p[1] - y0) / (h || 1) * g * Math.min(1, h / 8))}`; return `M${m(from)}C${seg.map(s => s.map(m).join(' ')).join(' ')}${shut ? 'Z' : ''}`; };
    return { d: path(0) + (swell > .25 ? path(swell) : ''), shut, flag, tube: k === 't' && size };
  });
  const out = [], add = (d, look, join) => { const p = out[out.length - 1]; if (join && p && p.look === look) p.d += d; else out.push({ d, look }); };
  const has = (p, f) => p.flag.includes(f), edge = shapes.filter(p => !has(p, '^')), open = p => !p.shut && has(p, '-');
  for (const p of edge) if (!p.tube) add(p.d, `${open(p) ? '' : 'fill="#fff" '}stroke="#fff" stroke-width="8"`, true); else add(p.d, `stroke="#fff" stroke-width="${num(p.tube + 6)}"`, true);
  for (const p of shapes) {
    if (p.tube) { add(p.d, `stroke="#000" stroke-width="${p.tube}"`); if (!has(p, '!')) add(p.d, `stroke="#fff" stroke-width="${num(p.tube - 4.6)}"`); continue; }
    const white = has(p, '^'), fill = p.shut && !has(p, '-') ? has(p, '!') ? '#000' : '#fff' : '';
    add(p.d, `${fill && `fill="${fill}" `}stroke="${white ? '#fff' : '#000'}" stroke-width="${has(p, '~') ? 1.6 : white ? 2.2 : 2.1}"`, white || fill !== '#fff');
  }
  return out.map(p => `<path d="${p.d}" ${p.look}/>`).join('');
};

const t0 = Date.now(), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), C = a => ({ r: a[0], g: a[1], b: a[2] });
let page = figma.root.children.find(p => p.name === 'Deck Kit'), sheet;
const drawIcon = (box, name, src) => { const c = figma.createComponentFromNode(figma.createNodeFromSvg(`<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${ink(src)}</svg>`)); c.name = name; c.clipsContent = false; box.appendChild(c); };
if (page && Object.keys(ICONS).length) {
  await page.loadAsync(); const box = page.children.find(n => n.name === 'Icons'), taken = new Set(box.children.map(n => n.name)), skipped = Object.keys(ICONS).filter(n => taken.has(n));
  for (const [n, src] of Object.entries(ICONS)) if (!taken.has(n)) drawIcon(box, n, src);
  return { added: Object.keys(ICONS).filter(n => !taken.has(n)), skipped, iconsFrame: box.id };
}
for (const p of figma.root.children) { await p.loadAsync(); sheet = sheet || p.children.find(n => 'findOne' in n && n.findOne(x => x.name === 'spec-0')); }
if (!sheet) return { error: 'deck-kit.svg is not in this file yet. Upload it, or drag it onto the canvas, then run this again.' };
const spec = JSON.parse(sheet.findAll(n => /^spec-\d+$/.test(n.name)).sort((a, b) => a.name.slice(5) - b.name.slice(5)).map(n => n.characters).join(''));
if (!page) { page = figma.createPage(); page.name = 'Deck Kit'; }
await figma.setCurrentPageAsync(page);

// Colors, as variables, so one panel restyles the whole deck.
const V = {}, all = await figma.variables.getLocalVariablesAsync('COLOR');
const set = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === 'Deck Kit') || figma.variables.createVariableCollection('Deck Kit');
for (const [k, h] of Object.entries(spec.colors)) {
  V[k] = all.find(v => v.name === 'deck/' + k);
  if (!V[k]) { V[k] = figma.variables.createVariable('deck/' + k, set, 'COLOR'); V[k].setValueForMode(set.modes[0].modeId, { ...C(rgb(h)), a: h[7] ? parseInt(h.slice(7), 16) / 255 : 1 }); }
}
const solid = k => [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: C(rgb(spec.colors[k])) }, 'color', V[k])];

const frame = (n, y) => page.children.find(f => f.name === n) || (() => { const f = figma.createFrame(); f.name = n; f.y = y; f.fills = []; f.layoutMode = 'HORIZONTAL'; f.layoutWrap = 'WRAP'; f.itemSpacing = f.counterAxisSpacing = 24; f.resize(3960, 100); f.counterAxisSizingMode = 'AUTO'; return f; })();

// Gradients: soft blobs along a color sweep, baked to one image each. Figma only keeps an image that sits on a layer, so each gets a swatch.
const S = Object.fromEntries((await figma.getLocalPaintStylesAsync()).map(s => [s.name.slice(5), s.id]));
const style = (n, p) => { const s = figma.createPaintStyle(); s.name = 'Deck/' + n; s.paints = [p]; S[n] = s.id; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (const [name, hex] of Object.entries(spec.gradients)) if (!S[name]) {
  const s = hex.map(rgb), at = u => { u = Math.max(0, Math.min(1, u)) * (s.length - 1); const i = Math.min(s.length - 2, Math.floor(u)); return mix(s[i], s[i + 1], u - i); };
  const f = figma.createFrame(); f.resize(1500, 800); f.clipsContent = true; f.fills = [{ type: 'SOLID', color: C(at(.45)) }];
  for (let i = 0; i < 20; i++) {
    const x = (i % 5 + .5) / 5 + (rnd() - .5) * .16, y = (Math.floor(i / 5) + .5) / 4 + (rnd() - .5) * .2, d = (rnd() - .42) * .4, c = at(x * .74 + y * .34 - .04), e = figma.createEllipse();
    f.appendChild(e); e.resize(390 + rnd() * 360, 240 + rnd() * 240); e.x = x * 1500 - e.width / 2; e.y = y * 800 - e.height / 2;
    e.fills = [{ type: 'SOLID', color: C(mix(c, d > 0 ? [1, 1, 1] : [0, 0, 0], Math.abs(d) * .6)) }]; e.effects = [{ type: 'LAYER_BLUR', blurType: 'NORMAL', radius: 160, visible: true }];
  }
  const img = figma.createImage(await f.exportAsync({ format: 'JPG', constraint: { type: 'SCALE', value: .6 } })), w = figma.createRectangle(); f.remove();
  frame('Gradients', -420).appendChild(w); w.name = name; w.resize(300, 160); w.cornerRadius = 16; w.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }]; style(name, w.fills[0]);
}
if (!S.strip) style('strip', { type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ['#8fbadb', '#edbdb2', '#fadbc7'].map((h, i) => ({ position: [0, .55, 1][i], color: { ...C(rgb(h)), a: 1 } })) });

// Icons: the Notion Community toolkit if this file has it, the kit's own drawings for the rest.
const box = frame('Icons', -1600); let kit = [];
if (!box.children.length) {
  for (const p of figma.root.children) if (p !== page) kit.push(...p.findAllWithCriteria({ types: ['COMPONENT'] }).filter(n => /[ _]darkmode$/i.test(n.name) || n.name === 'Community Logo'));
  if (kit.length < 20) kit = [];
  for (const c of kit) { const i = c.createInstance(); box.appendChild(i); i.rescale(64 / Math.max(i.width, i.height)); i.name = c.name.replace(/[ _]darkmode$/i, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase().replace(/[ _]/g, '-').replace(/-(alternate|outline)$/, '').replace('exclaimation-mark', 'exclamation'); }
  const have = new Set(box.children.map(n => n.name));
  for (const [n, src] of Object.entries({ ...spec.icons, ...ICONS })) if (!have.has(n)) drawIcon(box, n, src);
}
const icons = {}; for (const n of box.children) icons[n.name] = n.type === 'INSTANCE' ? await n.getMainComponentAsync() : n;

// Fonts: Notion's own if installed, close free ones if not.
const fonts = await figma.listAvailableFontsAsync(), font = (fams, want) => { for (const f of fams) for (const s of want) { const m = fonts.find(x => x.fontName.family === f && x.fontName.style === s); if (m) return m.fontName; } };
const FF = { body: font(['NotionInter', 'Inter'], ['Regular']), bold: font(['NotionInter', 'Inter'], ['Semi Bold', 'SemiBold', 'Bold']), serif: font(['Literata', 'Source Serif 4', 'Lora', 'Inter'], ['Regular']) };
for (const f of Object.values(FF)) await figma.loadFontAsync(f);

const drop = (y, b, a) => [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a }, offset: { x: 0, y }, radius: b, spread: 0, visible: true, blendMode: 'NORMAL' }];
const FX = { win: drop(24, 60, .14), card: drop(12, 40, .06), float: drop(16, 48, .12), tile: drop(4, 10, .08), glass: [{ type: 'BACKGROUND_BLUR', blurType: 'NORMAL', radius: 24, visible: true }] };
const main = { c: 'CENTER', e: 'MAX', b: 'SPACE_BETWEEN' };
const draw = async (s, parent) => {
  const n = s.t === 't' ? figma.createText() : figma.createFrame(), auto = parent.layoutMode && parent.layoutMode !== 'NONE', wide = s.fw || s.w;
  parent.appendChild(n); n.name = s.n;
  if (s.t === 't') {
    n.fontName = FF[s.ff || (s.b ? 'bold' : 'body')]; n.fontSize = s.z; n.lineHeight = { unit: 'PERCENT', value: s.lh || 130 }; n.letterSpacing = { unit: 'PERCENT', value: s.ls || 0 };
    n.characters = s.s; n.fills = solid(s.q || 'ink'); if (s.al) n.textAlignHorizontal = 'CENTER';
    if (wide) { n.textAutoResize = 'HEIGHT'; if (s.m) { n.textTruncation = 'ENDING'; n.maxLines = s.m; } }
  } else {
    n.fills = s.bg ? solid(s.bg) : []; if (s.gs) await n.setFillStyleIdAsync(S[s.gs]); n.clipsContent = !!s.clip;
    if (s.d) {
      n.layoutMode = s.d === 'v' ? 'VERTICAL' : 'HORIZONTAL'; n.itemSpacing = s.g || 0; n.counterAxisAlignItems = main[s.a] || 'MIN'; n.primaryAxisAlignItems = main[s.j] || 'MIN'; if (s.wrap) { n.layoutWrap = 'WRAP'; n.counterAxisSpacing = s.g; }
      const p = [].concat(s.p || 0); n.paddingTop = p[0]; n.paddingRight = p[1] ?? p[0]; n.paddingBottom = p[2] ?? p[0]; n.paddingLeft = p[3] ?? p[1] ?? p[0];
    }
    if (Array.isArray(s.r)) [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius] = s.r; else if (s.r) n.cornerRadius = s.r;
    if (s.l || s.lt) { n.strokes = solid(s.l || 'line'); n.strokeAlign = 'INSIDE'; n.strokeWeight = s.lw || 1.5; if (s.lt) n.strokeBottomWeight = n.strokeLeftWeight = n.strokeRightWeight = 0; }
    if (s.fx) n.effects = FX[s.fx];
  }
  if (wide || s.h) n.resize(s.w || n.width, s.h || n.height);
  const abs = ['x', 'y', 'bx', 'by'].some(k => s[k] !== undefined);
  if (abs && auto) n.layoutPositioning = 'ABSOLUTE';
  if ((auto && !abs) || s.d) { const fit = s.d || s.t === 't' ? 'HUG' : 'FIXED'; n.layoutSizingHorizontal = s.fw ? 'FILL' : s.w ? 'FIXED' : fit; n.layoutSizingVertical = s.fh ? 'FILL' : s.h ? 'FIXED' : fit; }
  if (s.maxH) n.maxHeight = s.maxH; if (s.maxW) n.maxWidth = s.maxW; if (s.op) n.opacity = s.op;
  if (s.t === 'i') {
    const i = icons[s.s].createInstance(), a = -(s.rot || 0) * Math.PI / 180, c = Math.cos(a), d = Math.sin(a); n.appendChild(i); i.name = 'art'; i.rescale(s.w * (s.k || 1) / Math.max(i.width, i.height));
    i.relativeTransform = [[c, d, s.w / 2 - c * i.width / 2 - d * i.height / 2], [-d, c, s.h / 2 + d * i.width / 2 - c * i.height / 2]];
  }
  for (const k of s.c || []) await draw(k, n);
  if (abs) { n.x = s.bx === undefined ? s.x : parent.width - n.width - s.bx; n.y = s.by === undefined ? s.y : parent.height - n.height - s.by; n.constraints = { horizontal: s.bx === undefined ? 'MIN' : 'MAX', vertical: s.by === undefined ? 'MIN' : 'MAX' }; }
  if (s.rot && s.t === 'f') { const a = s.rot * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), w = n.width / 2, h = n.height / 2; n.relativeTransform = [[c, -d, n.x + w - c * w + d * h], [d, c, n.y + h - d * w - c * h]]; }
  return n;
};
const names = Object.keys(spec.layouts), made = new Set(page.children.map(n => n.name));
for (const [i, k] of names.entries()) if (!made.has('kit/' + k)) {
  if (Date.now() - t0 > 20000) return { again: 'Run this script again to finish.', done: page.children.length - 1, of: names.length };
  const n = await draw(spec.layouts[k], page); n.name = 'kit/' + k; n.x = i % 3 * 2040; n.y = Math.floor(i / 3) * 1200;
}
figma.root.setSharedPluginData('notion_talk_deck', 'engine', spec.engine);
sheet.remove();
return { ready: true, layouts: names.length, toolkit: kit.length > 0, fonts: FF.body.family, icons: Object.keys(icons).length, ...(kit.length && { official: kit.length }) };
