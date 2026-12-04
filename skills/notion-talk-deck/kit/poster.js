// Toolkit files only. Puts an official event poster on a slide made from the "event" layout.
const SLIDE = 'slide id', POSTER = { design: 'Luma: Design 1', color: 'Green', headline: 'COME PLANT WITH US', icon: 'plant' };

const slide = await figma.getNodeByIdAsync(SLIDE); let set, page = slide; while (page.type !== 'PAGE') page = page.parent;
await figma.setCurrentPageAsync(page);
for (const p of figma.root.children) { await p.loadAsync(); set = set || p.findAllWithCriteria({ types: ['COMPONENT_SET'] }).find(n => n.name === POSTER.design); }
if (!set) return { error: `No "${POSTER.design}" in this file. It comes with the Notion Community toolkit.` };
const kit = figma.root.children.find(p => p.name === 'Deck Kit').children.find(n => n.name === 'Icons').children.find(n => n.name === POSTER.icon);
const icon = kit && (kit.type === 'INSTANCE' ? await kit.getMainComponentAsync() : kit), size = POSTER.headline.length > 18 ? 'Smaller' : 'Default';
const all = set.children.filter(v => v.name.includes('Color=' + POSTER.color)), art = (all.find(v => v.name.includes('=' + size)) || all[0] || set.defaultVariant).createInstance();
for (const t of art.findAllWithCriteria({ types: ['TEXT'] })) for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName);
const props = {}; for (const [k, d] of Object.entries(set.componentPropertyDefinitions)) if (d.type === 'TEXT') props[k] = POSTER.headline; else if (d.type === 'INSTANCE_SWAP' && icon) props[k] = icon.id;
art.setProperties(props);
const spot = slide.findOne(n => n.name === 'fill'); for (const c of [...spot.children]) c.remove();
spot.appendChild(art); art.rescale(spot.width / art.width); art.name = 'poster';
return { poster: art.id, text: art.findAllWithCriteria({ types: ['TEXT'] }).map(t => t.characters) };
