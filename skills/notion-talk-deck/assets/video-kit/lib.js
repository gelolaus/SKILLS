// notion-talk-deck video kit runtime. A scene sets window.CFG before loading this file:
//   window.CFG = { person:'Your name', workspace:'Your Notion', teamspace:'Team', avatar:'logos/me.png', logos:['claude'], sidebar:[...] }
// Everything is a pure function of time, so renders are exact and repeatable.
const CFG=Object.assign({person:'You',workspace:'Your Notion',teamspace:'Team space',avatar:'',logos:[],sidebar:null},window.CFG||{});
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eio=x=>{x=clamp(x);return x<.5?16*x**5:1-Math.pow(-2*x+2,5)/2;}; // quint in-out (smooth camera)
const eoc=x=>{x=clamp(x);return 1-Math.pow(1-x,3);};
const ess=x=>{x=clamp(x);return x*x*(3-2*x);};
const at=(t,a,b,f=ess)=>f((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
function track(t,keys,f=eio){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const[a,va]=keys[i],[b,vb]=keys[i+1];if(t<=b){const k=f((t-a)/(b-a));return Array.isArray(va)?va.map((v,j)=>lerp(v,vb[j],k)):lerp(va,vb,k);}}return keys[keys.length-1][1];}
// camera: keys [t,[x,y,w,h]] stage rect to frame
function camera(t,keys){const [x,y,w,h]=track(t,keys);const s=Math.min(1920/w,1080/h);const cx=x+w/2,cy=y+h/2;$('stage').style.transform=`translate(${960-cx*s}px,${540-cy*s}px) scale(${s})`;return s;}
// cursor with arc + click press. keys [t,[x,y]]
function cursor(t,keys,clicks,hideBefore=0,hideAfter=1e9){
 let p=keys[0][1];
 for(let i=0;i<keys.length-1;i++){const[a,va]=keys[i],[b,vb]=keys[i+1];if(t>=a&&t<=b){const k=eio((t-a)/(b-a));const dx=vb[0]-va[0],dy=vb[1]-va[1];const d=Math.hypot(dx,dy);const arc=Math.sin(Math.PI*k)*Math.min(90,d*.12);p=[lerp(va[0],vb[0],k)+(-dy/(d||1))*arc,lerp(va[1],vb[1],k)+(dx/(d||1))*arc];break;}if(t>b)p=vb;}
 let sc=1,ro=0,rs=.5;for(const c of clicks){const d=t-c;if(d>-.08&&d<.12)sc=.82;if(d>=0&&d<.5){ro=.9*(1-d/.5);rs=.4+d*1.6;}}
 const c=$('cursor');c.style.transform=`translate(${p[0]}px,${p[1]}px) scale(${sc})`;c.style.opacity=(t<hideBefore||t>hideAfter)?0:1;
 const r=$('ring');r.style.opacity=ro;r.style.transform=`translate(${p[0]-20}px,${p[1]-20}px) scale(${rs})`;
}
// natural typing: deterministic variable delays
function typer(s,seed=7,base=0.055){let x=seed;const r=()=>{x=(x*16807)%2147483647;return x/2147483647;};const ts=[];let acc=0;for(const ch of s){acc+=base*(0.55+r()*0.9)+(ch===' '?0.025:0)+(/[.,]/.test(ch)?0.12:0);ts.push(acc);}return ts;}
function typed(s,ts,t,a){let n=0;while(n<ts.length&&t-a>=ts[n])n++;return s.slice(0,n);}
function typeEnd(ts,a){return a+ts[ts.length-1];}
const caret=(t)=>(Math.floor(t*1.9)%2===0)?'<span class="caret"></span>':'<span class="caret" style="opacity:0"></span>';
// streaming words with fade on newest word; html allowed with <mark> segments marked by [[ ]]
function stream(text,t,a,wps=14){const ws=text.split(' ');const n=(t-a)*wps;if(n<=0)return '';let out=[];for(let i=0;i<ws.length;i++){if(i>=n)break;const o=clamp(n-i,0,1);out.push(o<1?`<span style="opacity:${o.toFixed(2)}">${ws[i]}</span>`:ws[i]);}return out.join(' ');}
const vis=(el,on)=>{el.style.display=on?'':'none';};
function pop(el,t,a,dur=.35){const k=at(t,a,a+dur,eoc);el.style.opacity=k;el.style.transform=`translateY(${(1-k)*10}px)`;el.style.display=t<a?'none':'';}
const SPIN=(t)=>`<svg class="ic" width="14" height="14" viewBox="0 0 14 14" style="transform:rotate(${(t*540)%360}deg)"><circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/><path d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const CHECK=`<svg class="ic" width="14" height="14" viewBox="0 0 14 14"><path d="M3 7.4l2.6 2.6L11 4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BRAIN=(sz,c='#4dab6f')=>`<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M9 3.5a3 3 0 0 0-3 3 3 3 0 0 0-2.5 4.6A3.2 3.2 0 0 0 5 17a3 3 0 0 0 4 3V3.5Zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 2.5 4.6A3.2 3.2 0 0 1 19 17a3 3 0 0 1-4 3V3.5Z" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4v16" stroke="${c}" stroke-width="1.8"/></svg>`;
const CHIP=(sz,c='#e03e3e')=>`<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="none" stroke="${c}" stroke-width="1.8"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="${c}"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const I={
 search:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
 home:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M2.5 7L8 2.5 13.5 7v6.5h-3.5v-4h-4v4H2.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
 inbox:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M2 9l2-6h8l2 6v4H2zM2 9h3.5l1 2h3l1-2H14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
 ai:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M8 2l1.4 3.6L13 7l-3.6 1.4L8 12 6.6 8.4 3 7l3.6-1.4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
 table:`<svg class="ic" width="15" height="15" viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M6 6.5V13" stroke="currentColor" stroke-width="1.3"/></svg>`,
 filter:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M2.5 4h11M4.5 8h7M6.5 12h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 sort:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M5 3v10M2.5 10.5L5 13l2.5-2.5M11 13V3M8.5 5.5L11 3l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 more:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><circle cx="3.5" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="12.5" cy="8" r="1.3" fill="currentColor"/></svg>`,
 plus:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 mic:`<svg class="ic" width="18" height="18" viewBox="0 0 18 18"><rect x="6.5" y="2.5" width="5" height="9" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 9a5 5 0 0 0 10 0M9 14v2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
 up:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 star:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M8 2.2l1.8 3.7 4 .6-2.9 2.8.7 4L8 11.4l-3.6 1.9.7-4L2.2 6.5l4-.6z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
 doc:`<svg class="ic" width="15" height="15" viewBox="0 0 16 16"><path d="M4 2h5.5L12.5 5v9H4z M9.5 2v3h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
 text:`<svg class="ic" width="14" height="14" viewBox="0 0 16 16"><path d="M3 4h10M3 8h10M3 12h6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 sel:`<svg class="ic" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.8 7.2L8 9.4l2.2-2.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 person:`<svg class="ic" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="5.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 13.5c.8-2.6 2.8-3.8 5-3.8s4.2 1.2 5 3.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 cal:`<svg class="ic" width="14" height="14" viewBox="0 0 16 16"><rect x="2.5" y="3.5" width="11" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 share:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M8 10V2.5M5 5.5l3-3 3 3M3 9v4.5h10V9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 expand:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 term:`<svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M3 4.5l3.5 3.5L3 11.5M8 12h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 files:`<svg class="ic" width="18" height="18" viewBox="0 0 18 18"><path d="M5 2.5h5.5L14 6v9.5H5z M10.5 2.5V6H14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
 git:`<svg class="ic" width="18" height="18" viewBox="0 0 18 18"><circle cx="5" cy="4.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5" cy="13.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="13" cy="7" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 6.3v5.4M13 8.8c0 2.5-3 2.7-6.3 3.9" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,
};
const CURSOR_SVG='<svg id="cursor" viewBox="0 0 26 32"><path d="M3 2v23.5l6.2-6 4.3 10.2 4.1-1.8-4.2-9.9H22z" fill="#000" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
// Brand marks: use a real logo only when the scene lists it in CFG.logos (a file in logos/<name>.svg that you supplied).
// Otherwise draw a neutral rounded badge with the first letter, so no trademarked mark is ever redrawn from memory.
const BADGE_COLORS=['#d9730d','#0f7b6c','#0b6e99','#6940a5','#ad1a72','#e03e3e'];
const LOGO=(n,sz,extra='')=>CFG.logos.includes(n)
 ?`<img class="ic" src="logos/${n}.svg" style="width:${sz}px;height:${sz}px;object-fit:contain;${extra}">`
 :`<span class="ic" style="width:${sz}px;height:${sz}px;border-radius:${Math.round(sz*.28)}px;background:${BADGE_COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%BADGE_COLORS.length]};color:#fff;font:600 ${Math.round(sz*.58)}px/${sz}px Inter,system-ui,sans-serif;text-align:center">${n[0].toUpperCase()}</span>`;
const NOTION=(sz)=>`<span class="ic" style="width:${sz}px;height:${sz}px;border-radius:${Math.round(sz*.2)}px;background:#fff;border:1.5px solid #191918;color:#191918;font:700 ${Math.round(sz*.62)}px/${sz-3}px Inter,system-ui,sans-serif;text-align:center">N</span>`;
// ---------- Notion desktop chrome
const FACE=(sz)=>CFG.avatar
 ?`<img src="${CFG.avatar}" style="width:${sz}px;height:${sz}px;border-radius:50%;border:1px solid #e3e2e0;background:#fff;object-fit:cover;flex:none;vertical-align:middle">`
 :`<span style="display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:#e3e2e0;color:#5f5e5b;font:600 ${Math.round(sz*.5)}px/${sz}px Inter,system-ui,sans-serif;text-align:center;flex:none;vertical-align:middle">${CFG.person[0].toUpperCase()}</span>`;
const NI=(d,c='#91918e',sz=17,fill=false)=>`<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 20 20">${fill?`<path d="${d}" fill="${c}"/>`:`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
const NP={
 home:'M3 9.5L10 3.5l7 6V17h-4.5v-4.5h-5V17H3z',chat:'M4 4.5h12v8.5H9l-4 3v-3H4z',meet:'M3.5 5h13v11h-13zM3.5 8.5h13M7 3v3M13 3v3',
 cam:'M2.5 6h10v8h-10zM12.5 9l5-3v8l-5-3z',cal:'M3.5 5h13v11h-13zM3.5 8.5h13',lock:'M6 9V7a4 4 0 0 1 8 0v2M5 9h10v8H5z',
 doc:'M5 2.5h6.5L15.5 6.5V17.5H5zM11.5 2.5v4h4',couch:'M3 10a2 2 0 0 1 4 0v2h6v-2a2 2 0 0 1 4 0v5H3zM5 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2',
 pack:'M6 7a4 4 0 0 1 8 0v10H6zM8 7V5a2 2 0 0 1 4 0v2M6 11h8',cap:'M2 8l8-4 8 4-8 4zM5 9.5v4c2.5 2 7.5 2 10 0v-4',
 slides:'M3 4h14v9H3zM10 13v4M7 17h6',brief:'M3 7h14v9H3zM7 7V5h6v2M3 11h14',target:'M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15zM10 6a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM10 9a1 1 0 1 0 0 2 1 1 0 1 0 0-2z',
 ring:'M10 5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11zM8 2.5h4',agent:'M7 3h6M10 3v3M5 6h10v9H5zM8 10h.01M12 10h.01M8 13h4',
 inbox:'M3 11l2-6h10l2 6v5H3zM3 11h4l1 2h4l1-2h4',edit:'M4 16h3l9-9-3-3-9 9zM12 5l3 3',side:'M3 4h14v12H3zM8 4v12',
 back:'M12 4l-6 6 6 6',fwd:'M8 4l6 6-6 6',search:'M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11zM13 13l4 4',
 table:'M3 4h14v12H3zM3 8h14M8 8v8',book:'M5 3h10v14l-5-3-5 3z',board:'M3 4h14v12H3zM8 4v12M13 4v12',
 filter:'M3 6h14M6 10h8M8.5 14h3',sort:'M6 4v12M3.5 13.5L6 16l2.5-2.5M14 16V4M11.5 6.5L14 4l2.5 2.5',bolt:'M11 2L4 11h5l-1 7 7-9h-5z',
 spark:'M10 3l1.5 4.5L16 9l-4.5 1.5L10 15l-1.5-4.5L4 9l4.5-1.5z',set:'M4 6h12M4 10h12M4 14h12M7 4.5v3M13 8.5v3M9 12.5v3',
 link:'M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1',
 star:'M10 3l2.1 4.3 4.7.7-3.4 3.3.8 4.7L10 13.8 5.8 16l.8-4.7L3.2 8l4.7-.7z',people:'M7.5 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5zM2.5 16c.5-3 2.5-4.5 5-4.5s4.5 1.5 5 4.5M13 4a2.5 2.5 0 0 1 0 5M15 11.8c1.4.6 2.3 2 2.5 4.2',
 check:'M4 4h12v12H4z',sel:'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM7.5 9l2.5 2.5L12.5 9',list:'M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01',
 info:'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM10 9v4M10 6.5h.01',more:'M5 10h.01M10 10h.01M15 10h.01',help:'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM8 8a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.6M10 13.5h.01',grid:'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
 brain:'M8 3.5a2.5 2.5 0 0 0-2.5 2.5 2.5 2.5 0 0 0-2 3.8A2.7 2.7 0 0 0 5 14.5a2.5 2.5 0 0 0 3 2.3V3.5zm4 0a2.5 2.5 0 0 1 2.5 2.5 2.5 2.5 0 0 1 2 3.8 2.7 2.7 0 0 1-1.5 4.7 2.5 2.5 0 0 1-3 2.3V3.5z',
};
const NG='#448361',NR='#d44c47',NGR='#91918e';
function notionSide(sel){
 // Sidebar rows: CFG.sidebar = [{icon:'doc',color:'#448361',text:'Notes',indent:1,on:1,lock:1}]; headings: {h:'Teamspaces'}.
 const it=(ic,c,t,o={})=>`<div class="ns-i${o.on?' on':''}" style="padding-left:${o.ind?30:8}px">${ic?NI(NP[ic],c,17,o.fill):''}<span>${t}</span>${o.lock?NI(NP.lock,'#b4b4b0',13):''}${o.badge||''}</div>`;
 const rows=CFG.sidebar||[
  {h:'Private'},{icon:'doc',color:NGR,text:'Meeting notes'},{icon:'table',color:NGR,text:'Tasks'},
  {h:'Teamspaces'},{icon:'couch',color:'#37352f',text:CFG.teamspace},{icon:'pack',color:NG,text:'Projects',ind:1,fill:1},
  {icon:'brain',color:NG,text:'Knowledge base',ind:1,fill:1,on:sel==='kb'},
  {h:'Shared'},{icon:'doc',color:NGR,text:'Onboarding guide'}];
 return `<div class="ns">
 <div class="ns-search">${NI(NP.search,'#91918e',15)}<span>Search or ask</span><kbd>⌘K</kbd></div>
 <div class="ns-nav"><span class="on">${NI(NP.home,'#37352f',16,true)}Home</span><span>${NI(NP.chat,'#91918e',16)}Chat</span><span>${NI(NP.meet,'#91918e',16)}Meetings</span></div>
 ${rows.map(r=>r.h?`<div class="ns-h">${r.h}</div>`:it(r.icon,r.color||NGR,r.text,{on:r.on,ind:r.ind,lock:r.lock,fill:r.fill})).join('')}
 <div class="ns-foot">${NOTION(18)}<span style="font-weight:500">${CFG.workspace}</span><span style="color:#91918e">▾</span><span style="margin-left:auto;display:flex;gap:12px">${NI(NP.help,'#91918e',17)}${NI(NP.grid,'#91918e',17)}</span></div>
 </div>`;}
function notionTabs(t1,ic1,t2){return `<div class="nt">${NI(NP.side,'#91918e',17)}<span style="flex:1"></span>
 <span class="nt-inbox">${NI(NP.inbox,'#91918e',17)}<b>66</b></span>${NI(NP.edit,'#91918e',17)}
 <span class="nt-sep"></span>${NI(NP.back,'#91918e',16)}${NI(NP.fwd,'#c3c2c0',16)}
 <span class="nt-tab on">${ic1}<span>${t1}</span></span><span class="nt-tab"><span>${t2}</span></span>${NI('M10 5v10M5 10h10','#91918e',15)}</div>`;}
function notionCrumbs(html){return `<div class="nc">${html}<span class="r"><span style="color:#91918e">Edited just now</span><span style="display:flex;gap:6px;align-items:center">${NI(NP.people,'#37352f',16)}Share</span>${NI(NP.link,'#37352f',16)}${NI(NP.star,'#37352f',16)}${NI(NP.more,'#37352f',16)}</span></div>`;}
