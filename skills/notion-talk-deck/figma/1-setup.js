// Run once per Figma file. Creates the "Deck Kit" page, color variables and gradient styles,
// then looks for the Notion Community toolkit and adopts its icons. Safe to run again.
const COLORS = {
  canvas:'#ffffff', ink:'#000000', text:'#37352f', soft:'#5f5e5b', mute:'#8f8d89', faint:'#a8a6a2', dark:'#191918',
  line:'#e9e9e7', edge:'#00000014', card:'#f6f5f4', pill:'#f1f1ef', hover:'#efeeec', side:'#f9f8f7', bar:'#f7f6f3', dot:'#dcdbd8',
  link:'#2563eb', check:'#2eaa5c', accent:'#d97757', glass:'#ffffff99',
  yellow:'#ffc95e', green:'#79eb92', pink:'#ff83dd', blue:'#75bfff', orange:'#ff9c52', red:'#ff7d6c', purple:'#c78eff', teal:'#3ec2be',
  'tag/gray':'#e5e4e3', 'tag/red':'#ffd8d3', 'tag/orange':'#ffe1cb', 'tag/yellow':'#ffefcf', 'tag/green':'#d7f9de', 'tag/teal':'#c5edeb', 'tag/blue':'#d6ecff', 'tag/purple':'#eeddff', 'tag/pink':'#ffdaf5',
  'on/gray':'#4c4b49', 'on/red':'#733831', 'on/orange':'#734625', 'on/yellow':'#6b5320', 'on/green':'#366a42', 'on/teal':'#1f5f5c', 'on/blue':'#355673', 'on/purple':'#553a73', 'on/pink':'#73345f',
};
const GRADIENTS = {
  forest:['#1f8a5a','#3ec2be','#79eb92','#ff6a48'], dusk:['#ff9c52','#ff83bb','#d08bea','#75b4ff'], sky:['#2e70d6','#75bfff','#93b4ff','#c78fff'],
  violet:['#7a4fd6','#c78eff','#ff8fd9'], ember:['#e8562f','#ff9c52','#ffc95e'], teal:['#137a74','#3ec2be','#79eb92'], mint:['#1f8f4e','#4ccb6e','#93e89a'], stone:['#8f8c86','#c9c6bf','#e6e2da'],
};
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255);
const C = a => ({ r:a[0], g:a[1], b:a[2] });
let page = figma.root.children.find(p => p.name === 'Deck Kit');
if (!page) { page = figma.createPage(); page.name = 'Deck Kit'; }
await figma.setCurrentPageAsync(page);

// Colors: one variable each, so a whole deck can be restyled from one panel.
let set = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === 'Deck Kit');
if (!set) set = figma.variables.createVariableCollection('Deck Kit');
const have = new Set((await figma.variables.getLocalVariablesAsync('COLOR')).map(v => v.name));
for (const [k, h] of Object.entries(COLORS)) if (!have.has('deck/'+k)) {
  const v = figma.variables.createVariable('deck/'+k, set, 'COLOR');
  v.scopes = ['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR'];
  v.setValueForMode(set.modes[0].modeId, { ...C(rgb(h)), a: h.length > 7 ? parseInt(h.slice(7),16)/255 : 1 });
}

// Gradients: soft blobs along a color sweep, baked to one image per palette so slides stay light.
const styles = new Set((await figma.getLocalPaintStylesAsync()).map(s => s.name));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const at = (s, u) => { u = Math.max(0, Math.min(1, u)) * (s.length-1); const i = Math.min(s.length-2, Math.floor(u)); return mix(s[i], s[i+1], u-i); };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (const [name, hex] of Object.entries(GRADIENTS)) if (!styles.has('Deck/'+name)) {
  const s = hex.map(rgb).map(c => mix(c, Array(3).fill(.3*c[0]+.59*c[1]+.11*c[2]), .14)), W = 1500, H = 800;
  const f = figma.createFrame(); f.resize(W, H); f.clipsContent = true; f.fills = [{ type:'SOLID', color:C(at(s,.45)) }];
  for (let i = 0; i < 20; i++) {
    const x = (i%5+.5)/5 + (rnd()-.5)*.16, y = (Math.floor(i/5)+.5)/4 + (rnd()-.5)*.2, d = (rnd()-.42)*.5;
    const c = at(s, x*.74 + y*.34 - .04), e = figma.createEllipse(), w = W*(.26+rnd()*.24), h = H*(.3+rnd()*.3);
    f.appendChild(e); e.resize(w, h); e.x = x*W - w/2; e.y = y*H - h/2;
    e.fills = [{ type:'SOLID', color:C(d > 0 ? mix(c,[1,1,1],d*.75) : mix(c,[0,0,0],-d*.6)) }];
    e.effects = [{ type:'LAYER_BLUR', blurType:'NORMAL', radius:160, visible:true }];
  }
  const image = figma.createImage(await f.exportAsync({ format:'JPG', constraint:{ type:'SCALE', value:.6 } })); f.remove();
  const st = figma.createPaintStyle(); st.name = 'Deck/'+name; st.paints = [{ type:'IMAGE', scaleMode:'FILL', imageHash:image.hash }];
}
if (!styles.has('Deck/strip')) {
  const st = figma.createPaintStyle(); st.name = 'Deck/strip';
  st.paints = [{ type:'GRADIENT_LINEAR', gradientTransform:[[1,0,0],[0,1,0]], gradientStops:['#8fbadb','#edbdb2','#fadbc7'].map((h,i) => ({ position:[0,.55,1][i], color:{ ...C(rgb(h)), a:1 } })) }];
}

// Notion Community toolkit: its icons are components whose names end in "darkmode".
const clean = n => n.toLowerCase().replace(/[ _]darkmode$/, '').replace(/_/g, '-');
let found = [];
for (const p of figma.root.children) if (p !== page && found.length < 20) {
  await p.loadAsync();
  found = p.findAllWithCriteria({ types:['COMPONENT'] }).filter(n => /[ _]darkmode$/i.test(n.name) || n.name === 'Community Logo');
}
let icons = page.findChild(n => n.name === 'Icons');
if (found.length >= 20 && !icons) {
  icons = figma.createFrame(); icons.name = 'Icons'; icons.x = 0; icons.y = -1400; icons.fills = [];
  icons.layoutMode = 'HORIZONTAL'; icons.layoutWrap = 'WRAP'; icons.itemSpacing = icons.counterAxisSpacing = 24; icons.resize(3960, 100); icons.counterAxisSizingMode = 'AUTO';
  for (const c of found) { const i = c.createInstance(); i.rescale(64/i.width); i.name = clean(c.name); icons.appendChild(i); }
}
return { toolkit: found.length >= 20, icons: icons ? icons.children.map(i => i.name).join(' ') : 'none yet: run 2-icons.js', pages: figma.root.children.map(p => p.name) };
