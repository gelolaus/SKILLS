// Draws the layouts as one web page, so you can tune them without opening Figma.
// node preview.mjs out.html [layout ...]   Figma stays the source of truth: spacing can differ by a pixel or two.
import fs from 'fs';
import { LAYOUTS } from './layouts.mjs';
import { ICONS, ink } from './icons.mjs';
import { COLORS, GRADIENTS } from './tokens.mjs';

const [out, ...only] = process.argv.slice(2);
const FX = { win: '0 24px 60px #00000024', card: '0 12px 40px #0000000f', float: '0 16px 48px #0000001f', tile: '0 4px 10px #00000014', glass: '0 0 0 #0000' };
const ease = { c: 'center', e: 'flex-end', s: 'flex-start', b: 'space-between' };
const px = v => (Array.isArray(v) ? v : [v]).map(x => x + 'px').join(' ');
const paint = s => s.gs === 'strip' ? 'linear-gradient(90deg,#8fbadb,#edbdb2 55%,#fadbc7)' : s.gs ? `linear-gradient(115deg,${GRADIENTS[s.gs]})` : s.bg && COLORS[s.bg];
const icon = n => `<svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">${ink(ICONS[n])}</svg>`;

const draw = (s, dir) => {
  const c = [], set = (k, v) => v !== undefined && v !== false && c.push(k + ':' + v);
  const abs = ['x', 'y', 'bx', 'by'].some(k => s[k] !== undefined);
  if (abs) { set('position', 'absolute'); for (const [k, e] of [['x', 'left'], ['y', 'top'], ['bx', 'right'], ['by', 'bottom']]) if (s[k] !== undefined) set(e, s[k] + 'px'); }
  if (s.w) set('width', s.w + 'px'); if (s.h) set('height', s.h + 'px');
  if (!s.w && !s.fw && dir === 'v' && !abs) set('align-self', s.al === 'c' ? 'center' : undefined);
  if (s.fw) { if (dir === 'h') set('flex', '1 1 0'); else set('align-self', 'stretch'); set('min-width', 0); } else set('flex-shrink', 0);
  if (s.fh) { if (dir === 'v') set('flex', '1 1 0'); else set('align-self', 'stretch'); set('min-height', 0); }
  if (s.maxH) set('max-height', s.maxH + 'px'); set('opacity', s.op); if (s.rot && s.t === 'f') set('transform', `rotate(${s.rot}deg)`);
  set('background', paint(s)); if (s.r) set('border-radius', px(s.r));
  if (s.l) set('border', `${s.lw || 1}px solid ${COLORS[s.l]}`); if (s.lt) set('border-top', `1.5px solid ${COLORS.line}`);
  if (s.fx) set('box-shadow', FX[s.fx]); if (s.clip) set('overflow', 'hidden');
  if (s.t === 't') {
    set('font', `${s.b ? 600 : 400} ${s.z}px/${(s.lh || 130) / 100} ${s.ff === 'serif' ? 'Literata,Georgia,serif' : 'Inter,sans-serif'}`);
    set('letter-spacing', (s.ls || 0) / 100 + 'em'); set('color', COLORS[s.q || 'ink']); set('text-align', s.al === 'c' ? 'center' : undefined); if (s.z > 80) set('text-wrap', 'balance'); if (s.maxW) set('max-width', s.maxW + 'px'); else if (!s.fw && !s.w) set('white-space', 'nowrap');
    return `<div style="${c.join(';')}">${s.s}</div>`;
  }
  if (s.t === 'i') return `<div style="${c.join(';')};display:flex;align-items:center;justify-content:center"><div style="width:${(s.k || 1) * 100}%;height:${(s.k || 1) * 100}%;transform:rotate(${s.rot || 0}deg)">${icon(s.s)}</div></div>`;
  if (!abs) set('position', 'relative');
  if (s.d) { set('display', 'flex'); set('flex-direction', s.d === 'v' ? 'column' : 'row'); if (s.g > 0) set('gap', s.g + 'px'); set('align-items', ease[s.a] || 'flex-start'); set('justify-content', ease[s.j]); if (s.wrap) set('flex-wrap', 'wrap'); }
  if (s.p) set('padding', px(s.p));
  return `<div style="${c.join(';')}">${(s.c || []).map((k, i) => s.g < 0 && i ? `<div style="display:flex;flex-direction:column;position:relative;margin-top:${s.g}px;${k.fh ? 'flex:1 1 0;' : ''}align-self:stretch">${draw(k, 'v')}</div>` : draw(k, s.d)).join('')}</div>`;
};

const list = Object.entries(LAYOUTS).filter(([n]) => !only.length || only.includes(n));
fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>@import url(https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Literata&display=block);*{box-sizing:border-box}body{margin:0;background:#bbb;display:grid;grid-template-columns:repeat(${only.length === 1 ? 1 : 3},1920px);gap:60px;padding:${only.length === 1 ? 0 : 60}px;width:max-content}</style>${list.map(([, l]) => draw(l.is)).join('\n')}`);
