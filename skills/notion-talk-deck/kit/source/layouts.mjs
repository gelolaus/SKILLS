// Every slide layout, as data. build.mjs packs this into ../deck-kit.svg and ../install.js draws it in Figma.
//
// Layer names carry the meaning:
//   "Window"        a fixed layer, never touched when a slide is filled
//   "#title"        a slot, filled from {title: ...}. No value given: the layer is removed
//   "#icon:icon"    a slot with a kind: icon, tag, photo, qr, bar or paint (paint keeps its default and its children)
// A slot that holds an array repeats its children, so one drawn row becomes as many rows as the data has.
//
// Node keys: x y from the left/top, bx by from the right/bottom (absolute), w h size, fw fh fill the parent,
// d layout v|h, p padding, g gap, a align across, j align along, bg fill, gs gradient, l line, lw line width,
// r radius, fx shadow, clip. Text: s string, z size, b semibold, q color, al align, lh, ls, m max lines, ff font.
const F = (n, o, ...c) => ({ t: 'f', n, ...o, c: c.flat().filter(Boolean) });
const R = (n, o) => ({ t: 'f', n, ...o });
const T = (n, s, z, o) => ({ t: 't', n, s, z, ...o });
// k is how much of the box the icon covers, rot turns it.
const I = (n, s, w, o) => ({ t: 'i', n: n + ':icon', s, w, h: w, ...o });
const col = (n, g, o, ...c) => F(n, { d: 'v', g, ...o }, ...c);
const row = (n, g, o, ...c) => F(n, { d: 'h', g, a: 'c', ...o }, ...c);
const mid = { al: 'c' };

const H = (s, z = 104, o = {}) => T('#headline', s, z, { b: 1, lh: 102, ls: -5, m: 2, fw: 1, ...o });
const SUB = (s, o = {}) => T('#sub', s, 34, { q: 'soft', lh: 140, ls: -1.5, m: 2, fw: 1, ...o });
const heading = (o, ...c) => col('Heading', 22, { fw: 1, ...o }, ...c);
const slide = (n, o, ...c) => F(n, { d: 'v', w: 1920, h: 1080, bg: 'canvas', clip: 1, p: [110, 160, 0, 160], g: 56, ...o }, ...c);

const line = () => R('Line', { fw: 1, h: 1.5, bg: 'line' });
const pills = (...a) => row('#pills', 14, {}, a.map(([s, i], k) => row('pill', 12, { p: [20, 38], r: 40, bg: k ? 'pill' : 'ink' }, I('#icon', i, 34), T('#text', s, 28, { b: 1, q: k ? 'ink' : 'canvas' }))));
const tag = (n, s, z = 19, c) => row(n + ':tag', 0, { p: [4, c ? 11 : 0], r: 7, bg: c && 'tag/' + c }, T('text', s, z, { q: c ? 'on/' + c : 'text' }));
const button = (n, s) => row(n, 0, { p: [12, 26], r: 24, bg: 'dark', j: 'c' }, T('#text', s, 20, { b: 1, q: 'canvas' }));
const disc = (n, s, w, color, rot, o) => I(n, s, w, { bg: color, r: w / 2, k: .76, rot, ...o });

// Notion-style screen parts.
const bar = s => row('Title bar', 8, { fw: 1, h: 42, p: [0, 18], bg: 'bar' },
  ...[0, 1, 2].map(() => R('Dot', { w: 12, h: 12, r: 6, bg: 'dot' })), R('Gap', { w: 8, h: 1 }), T('#tab', s, 17, { q: 'soft' }));
const nav = a => col('#nav', 4, { w: 270, fh: 1, bg: 'side', p: [20, 12], clip: 1 },
  a.map(([i, s], k) => row('item', 10, { fw: 1, h: 36, p: [0, 10], r: 7, bg: k ? undefined : 'hover' }, I('#icon', i, 22), T('#text', s, 17, { q: 'soft', b: k ? 0 : 1, fw: 1, m: 1 }))));
// A window that runs off the bottom of its stage, like a real screen being scrolled.
const win = (tab, o, ...c) => col('Window', 0, { fw: 1, fh: 1, bg: 'canvas', r: [16, 16, 0, 0], l: 'edge', lw: 1.5, fx: 'win', clip: 1, ...o },
  bar(tab), row('Body', 0, { fw: 1, fh: 1, a: 's' }, ...c));
// A page whose icon overlaps the bottom of its cover strip.
const page = (z, strip, icon, title, ...c) => col('Page', -z / 2, { fw: 1, fh: 1, clip: 1 },
  R('#cover:paint', { fw: 1, h: strip, gs: 'strip' }),
  col('Content', 16, { fw: 1, p: [0, 64] }, I('#icon', icon, z), T('#title', title, 44, { b: 1, ls: -2.5, lh: 115, fw: 1, m: 2 }), ...c));
const stage = (g, o, ...c) => F('#fill:paint', { d: 'v', a: 'c', w: 1500, fh: 1, gs: g, r: [32, 32, 0, 0], clip: 1, p: [52, 130, 0, 130], ...o }, ...c);
const dock = a => row('Dock row', 0, { x: 0, by: 36, w: 1500, j: 'c' },
  row('#dock', 14, { p: 15, r: 30, bg: 'glass', l: 'edge', lw: 1.5, fx: 'glass' }, a.map(i => I('icon', i, 76, { bg: 'canvas', r: 18, k: .74, fx: 'tile' }))));
const prop = (label, s, c, z = 20) => row('prop', 0, { fw: 1, p: [z / 4, 0] }, T('#label', label, z, { q: 'mute', w: z * 9 }), row('Value', 0, { fw: 1 }, tag('#text', s, z, c)));
const photo = o => R('#photo:photo', { fw: 1, r: 28, bg: 'card', ...o });

// The scan target is a plain frame, so the code is drawn as shapes and never blurs.
const qr = w => R('#url:qr', { w, h: w, r: 20, bg: 'canvas' });
const qrCard = (n, o) => col(n, 0, { r: 28, bg: 'card', p: [44, 40], a: 'c', j: 'b', fh: 1, ...o }, qr(330),
  col('Label', 8, { fw: 1 }, T('#text', 'Join the waitlist', 30, { b: 1, ls: -1.5, fw: 1, m: 2, ...mid }), T('#note', 'example.com/garden', 24, { q: 'soft', fw: 1, m: 1, ...mid })),
  button('#button', 'Scan me'));

const L = {};

L.cover = { use: 'Opening slide', is: slide('cover', { p: [46, 60, 0, 60], g: 38, a: 'c' },
  row('Top bar', 0, { fw: 1, h: 46 },
    row('Left', 0, { fw: 1 }, T('#event', 'Spring Student Summit', 24, { q: 'soft' })),
    row('#host', 12, {}, I('#icon', 'plant', 40), T('#text', 'Rooftop Garden Club', 26, { b: 1, ls: -1.5 })),
    row('Right', 0, { fw: 1, j: 'e' }, row('#date', 0, { p: [10, 22], r: 30, bg: 'pill' }, T('#text', 'March 14', 22, { q: 'soft' })))),
  heading({ a: 'c', w: 1500, fw: 0 }, H('We grew lunch for 200 people on a roof', 116, mid), SUB('What a student club learned in its first season', mid)),
  pills(['Start with one bed', 'plant'], ['Bring a friend', 'friends']),
  stage('forest', {}, win('Garden HQ', {},
    nav([['home', 'Home'], ['calendar-day', 'Watering'], ['checkbox', 'Jobs'], ['book', 'Guides'], ['friends', 'Members']]),
    page(84, 104, 'plant', 'Garden HQ')),
    dock(['plant', 'calendar-day', 'friends', 'coffee', 'trophy']))) };

L.intro = { use: 'Who is speaking, or what a thing is', is: slide('intro', { d: 'h', a: 'c', p: [0, 160], g: 100 },
  heading({ g: 32 }, H("Hi, I'm Sam", 124, { m: 3 }), SUB('I run a garden on top of a parking lot.', { m: 5 })),
  F('#fill:paint', { d: 'v', w: 860, h: 840, r: 32, gs: 'dusk', p: 60, clip: 1 }, win('About', { r: 16 },
    page(88, 150, 'user', 'Sam Rivera', col('#props', 12, { fw: 1 }, prop('Role', 'Garden lead', 'green', 27), prop('Since', '2024', 0, 27), prop('Grows', 'Tomatoes, mostly', 'red', 27), prop('Find me', 'example.com/sam', 0, 27)))))) };

L.section = { use: 'Break between parts', is: slide('section', { a: 'c', j: 'c', p: [0, 220] },
  disc('#icon1', 'plant', 480, 'green', -10, { x: -96, by: -96 }), disc('#icon2', 'megaphone', 480, 'yellow', 12, { bx: -96, y: -96 }),
  heading({ a: 'c', g: 28 }, T('#label', 'Part two', 30, { q: 'soft', fw: 1, ...mid }), H('Getting people to show up', 140, mid), SUB('The hard part was never the soil', mid))) };

L.agenda = { use: 'Plan for the session', is: slide('agenda', { d: 'h', p: [0, 160], g: 100, a: 'c' },
  heading({ g: 32 }, H("What we'll cover", 116, { m: 3 }), SUB('45 minutes, then questions.', { m: 4 })),
  F('#fill:paint', { d: 'v', w: 900, h: 840, r: 32, gs: 'sky', p: 60, j: 'c', clip: 1 },
    col('#items', 6, { fw: 1, bg: 'canvas', r: 20, p: 24, fx: 'win' }, [['Pick a spot', 'Sun, water and a landlord', '10:00', 'map-pin'], ['Build one bed', 'Wood, screws and soil', '10:15', 'package'], ['Keep it alive', 'A watering rota that works', '10:30', 'calendar-day'], ['Questions', 'Ask anything', '10:45', 'chat']].map(([a, b, c, i]) =>
      row('item', 20, { fw: 1, p: [16, 18], r: 12 }, I('#icon', i, 56), col('Text', 2, { fw: 1 }, T('#text', a, 29, { b: 1, ls: -1.5, fw: 1, m: 1 }), T('#note', b, 21, { q: 'soft', fw: 1, m: 1 })), T('#time', c, 21, { q: 'mute' })))))) };

L.hook = { use: 'A question or surprise near the start', is: slide('hook', { a: 'c', j: 'c', p: [60, 160], g: 80 },
  heading({ a: 'c' }, H('Where does lunch come from?', 140, mid), SUB('We searched. The answer was 1,400 miles away.', mid)),
  col('Search', 12, { w: 1100, r: 24, bg: 'canvas', l: 'edge', lw: 1.5, fx: 'win', p: [26, 20, 20, 20] },
    row('#query', 18, { fw: 1, p: [0, 16, 14, 16] }, I('Search', 'search', 38), T('#text', 'where is our lettuce grown', 30, { fw: 1, m: 1 })), line(),
    col('#results', 4, { fw: 1 }, [['globe', 'Salad bar supplier', 'Shipped over five days'], ['home', 'The roof upstairs', 'Empty since 2011'], ['plant', 'Seeds in the office drawer', 'Nobody knows why']].map(([i, a, b], k) =>
      row('result', 18, { fw: 1, p: [13, 16], r: 12, bg: k ? undefined : 'hover' }, I('#icon', i, 44), col('Text', 2, { fw: 1 }, T('#text', a, 25, { b: 1, ls: -1, fw: 1, m: 1 }), T('#note', b, 19, { q: 'soft', fw: 1, m: 1 }))))))) };

L.home = { use: 'Show everything in one place', is: slide('home', { a: 'c', g: 52 },
  heading({ a: 'c' }, H('One home for the whole club', 128, mid), SUB('Jobs, guides and people in the same place', mid)),
  stage('sky', {}, win('Home', {},
    nav([['home', 'Home'], ['calendar-day', 'Watering'], ['checkbox', 'Jobs'], ['book', 'Guides'], ['friends', 'Members'], ['gear', 'Settings']]),
    col('Page', 44, { fw: 1, fh: 1, a: 'c', p: [64, 44, 0, 44] }, T('#greeting', 'Good morning', 52, { b: 1, ls: -4 }),
      row('#cards', 18, { fw: 1, a: 's' }, [['calendar-day', 'Watering', 'Today', 'blue'], ['checkbox', 'Jobs', '6 open', 'green'], ['book', 'Guides', '14 pages', 'yellow'], ['friends', 'Members', '38 people', 'pink']].map(([i, a, b, c]) =>
        col('card', -28, { fw: 1, h: 236, r: 14, l: 'line', lw: 1.5, clip: 1, bg: 'canvas' }, R('#color:paint', { fw: 1, h: 76, bg: 'tag/' + c }),
          col('Text', 6, { fw: 1, p: [0, 18] }, I('#icon', i, 56), T('#text', a, 23, { b: 1, ls: -1, fw: 1, m: 2 }), T('#note', b, 18, { q: 'soft', fw: 1, m: 1 }))))))))) };

L.lesson = { use: 'One idea, explained in a sentence or two', is: slide('lesson', { a: 'c', j: 'c', p: [0, 200] },
  disc('#icon1', 'plant', 470, 'green', -10, { x: -100, by: -110 }), disc('#icon2', 'trophy', 470, 'yellow', 12, { bx: -100, y: -110 }),
  heading({ a: 'c', g: 34 }, T('#label', 'Lesson 1', 26, { q: 'soft', fw: 1, ...mid }), H('Start smaller than you want to', 104, mid),
    T('#text', 'Our first bed was two square meters. We could water it with one can, so nobody ever had a reason to skip a day.', 31, { ff: 'serif', q: 'text', lh: 155, w: 940, m: 5, ...mid }))) };

L.statement = { use: 'The one line people should remember', is: slide('statement', { a: 'c', p: [100, 160, 0, 160], g: 50 },
  heading({ a: 'c', g: 28 }, row('#label', 0, { p: [10, 24], r: 30, bg: 'pill' }, T('#text', 'Small beds, big lunches', 24, { q: 'soft' })), H('Grow food where people already walk', 128, mid)),
  stage('forest', {}, win('Ask the club', {}, nav([['home', 'Home'], ['chat', 'Ask'], ['book', 'Guides'], ['friends', 'Members']]),
    col('#chat', 26, { fw: 1, fh: 1, p: [44, 60] },
      row('question', 0, { fw: 1, j: 'e' }, row('Bubble', 0, { p: [14, 22], r: 18, bg: 'pill' }, T('#text', 'Can we grow tomatoes in the shade?', 25, {}))),
      row('answer', 18, { fw: 1, a: 's' }, I('#icon', 'plant', 48), T('#text', 'Not well. Give them six hours of sun, or plant lettuce there instead.', 25, { lh: 150, q: 'text', fw: 1 })))))) };

L.table = { use: 'A list with two to five columns', is: slide('table', { g: 52 },
  heading({}, H('Who waters what'), SUB('Every bed has one name next to it')),
  stage('dusk', { w: 1600, p: [56, 100, 0, 100] }, win('Watering rota', {}, col('Page', 26, { fw: 1, fh: 1, p: [40, 60, 0, 60] },
    row('Title', 16, { fw: 1 }, I('#icon', 'calendar-day', 58), T('#title', 'Watering rota', 44, { b: 1, ls: -2.5, fw: 1, m: 1 })),
    col('Table', 0, { fw: 1 },
      row('#columns', 20, { fw: 1, p: [12, 0] }, ['Bed', 'Who', 'Status'].map((s, k) => T('column', s, 22, { q: 'mute', ...(k ? { fw: 1 } : { w: 340 }) }))),
      col('#rows', 0, { fw: 1 }, [['Tomatoes', 'Priya and Leo', 'Done|green'], ['Lettuce', 'Sam', 'Today|yellow'], ['Herbs', 'Everyone', 'Skipped|red']].map(r =>
        row('row', 20, { fw: 1, h: 78, lt: 1 }, r.map((s, k) => {
          const [t, c] = s.split('|');
          return row('cell', 12, k ? { fw: 1 } : { w: 340 }, k ? 0 : I('#icon', 'plant', 34), tag('#text', t, 26, c));
        })))))))) ) };

L.board = { use: 'Work by stage', is: slide('board', { g: 52 },
  heading({}, H('The whole season on one board'), SUB('Move a card, and everyone knows')),
  stage('violet', { w: 1600, p: [56, 100, 0, 100] }, win('Season plan', {}, row('#columns', 22, { fw: 1, fh: 1, a: 's', p: [34, 34, 0, 34] }, [['Plan', 'gray', ['Order seeds', 'Ask for a key']], ['Doing', 'blue', ['Build bed 4', 'Fix the hose']], ['Done', 'green', ['Find a roof', 'Test the soil', 'Paint signs']]].map(([a, c, b]) =>
    col('column', 14, { fw: 1 }, tag('#title', a, 21, c), col('#cards', 12, { fw: 1 }, b.map(s =>
      row('card', 12, { fw: 1, p: [20, 18], r: 12, bg: 'canvas', l: 'line', lw: 1.5, fx: 'tile', a: 's' }, I('#icon', 'document', 30), col('Text', 10, { fw: 1 }, T('#text', s, 26, { b: 1, ls: -1, lh: 125, fw: 1, m: 3 }), tag('#tag', 'Team', 19, 'gray')))))))))) ) };

L.cards = { use: 'Two to four groups, each with a short list', is: slide('cards', { p: [110, 160, 90, 160], g: 60 },
  heading({}, H('A job for every kind of person'), SUB('Pick the one that sounds like you')),
  row('#cards', 24, { fw: 1, fh: 1, a: 's' }, [['Growers', 'sky', 'plant'], ['Builders', 'violet', 'package'], ['Cooks', 'ember', 'coffee'], ['Hosts', 'teal', 'friends']].map(([s, g, i]) =>
    F('card', { d: 'v', fw: 1, fh: 1 }, F('#fill:paint', { d: 'v', fw: 1, fh: 1, r: 28, gs: g, clip: 1, p: [30, 0, 0, 30], g: 30 }, T('#title', s, 38, { b: 1, ls: -2.5, q: 'canvas', fw: 1, m: 2 }),
      col('#items', 6, { fw: 1, fh: 1, bg: 'canvas', r: [16, 0, 0, 0], p: [22, 14], fx: 'win', clip: 1 }, ['First task', 'Second task', 'Third task'].map(t =>
        row('item', 14, { fw: 1, p: [11, 12], a: 's' }, I('#icon', i, 34), T('#text', t, 26, { q: 'text', fw: 1, lh: 130, m: 3 })))))))) ) };

L.photos = { use: 'One to three photos side by side', is: slide('photos', { p: [110, 160, 90, 160] },
  heading({}, H('The first Saturday'), SUB('Eleven people, four shovels')),
  row('#photos', 32, { fw: 1, fh: 1, a: 's' }, ['Moving soil', 'First bed', 'Lunch break'].map(s =>
    col('photo', 18, { fw: 1, fh: 1 }, photo({ fh: 1 }), col('Caption', 4, { fw: 1, h: 74 }, T('#text', s, 28, { b: 1, ls: -1.5, fw: 1, m: 1 }), T('#note', 'March 14', 22, { q: 'soft', fw: 1, m: 1 })))))) };

L.gallery = { use: 'Four to six photos', is: slide('gallery', { p: [90, 160, 60, 160], g: 46, a: 'c' },
  heading({ a: 'c' }, H('A season in six photos', 96, mid), SUB('March to August', mid)),
  F('#photos', { d: 'h', wrap: 1, w: 1600, g: 28, j: 'c' }, ['March', 'April', 'May', 'June', 'July', 'August'].map(s => col('photo', 12, { w: 508 }, photo({ h: 278, r: 24 }), T('#text', s, 22, { q: 'soft', fw: 1, m: 1 }))))) };

const stat = (n, z, a, b) => col(n, 8, { r: 32, bg: 'card', p: [40, 48], fw: 1, fh: 1, j: 'b' }, T('#number', a, z, { b: 1, ls: -6, lh: 95, fw: 1, m: 1 }),
  T('#text', b, z > 200 ? 42 : 28, { b: z > 200 ? 1 : 0, ls: -1.5, lh: 125, q: z > 200 ? 'ink' : 'soft', fw: 1, m: 3 }));
L.numbers = { use: 'One big number, up to two smaller ones', is: slide('numbers', { p: [110, 160, 56, 160], g: 48 },
  heading({}, H('The roof paid for itself')),
  row('Stats', 32, { fw: 1, fh: 1, a: 's' }, stat('#main', 300, '412', 'lunches served in one season'), col('#more', 32, { w: 580, fh: 1 }, stat('stat', 150, '38', 'regular volunteers'), stat('stat', 150, '$0', 'spent on lettuce since May'))),
  T('#source', 'Source: club records, March to August', 20, { q: 'mute', fw: 1, m: 1 })) };

L.chart = { use: 'Bars that compare up to eight values', is: slide('chart', { p: [110, 160, 56, 160], g: 40 },
  heading({}, H('More people came every month'), SUB('Volunteers at the Saturday session')),
  row('#bars', 28, { fw: 1, fh: 1, a: 'e', r: 32, bg: 'card', p: [40, 56, 36, 56] }, [['March', 11, 'blue'], ['April', 16, 'blue'], ['May', 24, 'blue'], ['June', 38, 'green']].map(([s, v, c]) =>
    col('bar', 14, { fw: 1, a: 'c' }, T('#text', String(v), 40, { b: 1, ls: -3 }), R('#value:bar', { fw: 1, h: Math.round(v / 38 * 340), maxH: 340, r: 16, bg: c }), T('#label', s, 24, { q: 'soft', fw: 1, m: 1, ...mid })))),
  T('#source', 'Source: sign-in sheet', 20, { q: 'mute', fw: 1, m: 1 })) };

L.compare = { use: 'Before and after, or two choices', is: slide('compare', { p: [110, 160, 90, 160] },
  heading({}, H('What changed in one season')),
  row('#sides', 32, { fw: 1, fh: 1, a: 's' }, [['Before', 'red', 'stone', 'An empty roof', 'lock-keyhole', ['Locked since 2011', 'Salad from far away', 'Nobody met the neighbors']], ['After', 'green', 'mint', 'A garden', 'plant', ['Open every Saturday', 'Lettuce from upstairs', 'A list of 38 regulars']]].map(([a, c, g, t, i, b]) =>
    F('side', { d: 'v', fw: 1, fh: 1 }, F('#fill:paint', { d: 'v', fw: 1, fh: 1, gs: g, r: 32, clip: 1, p: [48, 48, 0, 48] },
      col('Page', 22, { fw: 1, fh: 1, bg: 'canvas', r: [18, 18, 0, 0], fx: 'win', p: [40, 44] }, tag('#label', a, 22, c), T('#title', t, 56, { b: 1, ls: -3, lh: 110, fw: 1, m: 2 }),
        col('#items', 24, { fw: 1 }, b.map(s => row('item', 16, { fw: 1, a: 's' }, I('#icon', i, 42), T('#text', s, 32, { q: 'text', fw: 1, lh: 130, m: 2 })))))))) )) };

L.steps = { use: 'Two to four steps in order', is: slide('steps', { p: [110, 160, 90, 160] },
  heading({}, H('Your first bed in three steps'), SUB('One weekend, about $60')),
  row('#steps', 32, { fw: 1, fh: 1, a: 's' }, [['map-pin', 'blue', 'Find the sun', 'Visit at noon. Six hours of light is enough.'], ['package', 'yellow', 'Build the box', 'Four planks, eight screws, one afternoon.'], ['plant', 'green', 'Plant easy things', 'Lettuce, beans and herbs forgive everyone.']].map(([i, c, a, b], k) =>
    col('step', 0, { fw: 1, fh: 1, r: 32, bg: 'card', p: 44, j: 'b' }, disc('#icon', i, 190, c, 0, { k: .64 }), col('Text', 14, { fw: 1 }, T('#label', 'Step ' + (k + 1), 24, { q: 'mute' }), T('#title', a, 42, { b: 1, ls: -3, lh: 108, fw: 1, m: 2 }), T('#text', b, 26, { q: 'soft', lh: 140, fw: 1, m: 4 })))))) };

L.orbit = { use: 'One thing that connects to many', is: slide('orbit', { a: 'c', p: [96, 160, 70, 160], g: 30, j: 'b' },
  heading({ a: 'c' }, H('One page runs the garden', 104, mid)),
  F('Center', { w: 1100, h: 470 },
    col('Page card', 0, { x: 330, y: 0, w: 440, h: 470, r: 18, bg: 'canvas', l: 'edge', lw: 1.5, fx: 'win', clip: 1 }, page(76, 96, 'plant', 'Garden HQ', col('Lines', 14, { fw: 1 }, [312, 268, 292, 156].map(w => R('Line', { w, h: 12, r: 6, bg: 'pill' }))))),
    F('#orbs', { x: 0, y: 0, w: 1100, h: 470 }, [['calendar-day', 150, 14], ['chat', 24, 180], ['key', 150, 346], ['friends', 854, 14], ['camera', 980, 180], ['bell', 854, 346]].map(([i, x, y]) => I('icon', i, 100, { x, y, r: 50, bg: 'canvas', k: .62, l: 'edge', lw: 1.5, fx: 'float' })))),
  row('#columns', 60, { fw: 1, a: 's' }, [['Plans', 'Who waters, plants and cooks this week.'], ['Guides', 'How to do each job without asking.'], ['People', 'Who to call when the hose breaks.']].map(([a, b]) => col('column', 10, { fw: 1 }, T('#title', a, 28, { b: 1, ls: -1.5 }), T('#text', b, 26, { q: 'soft', lh: 140, fw: 1, m: 3 }))))) };

L.timeline = { use: 'Two to four dates in order', is: slide('timeline', { p: [110, 240, 60, 240], g: 50 },
  I('#icon', 'hourglass', 168, { bx: 240, y: 72 }),
  heading({ w: 1120, fw: 0 }, H('How it happened'), SUB('Six months from idea to lunch')),
  col('#events', 0, { fw: 1 }, [['January', 'We asked for the key', 'It took three emails and one cake.'], ['March', 'First bed', 'Eleven people came. Two stayed for dinner.'], ['June', 'First lunch', 'Forty salads, gone in ten minutes.']].map(([d, a, b]) =>
    row('event', 0, { fw: 1, a: 's', p: [40, 0], lt: 1 }, T('#date', d, 30, { q: 'mute', w: 460 }), col('Text', 8, { fw: 1 }, T('#title', a, 42, { b: 1, ls: -2.5, fw: 1, m: 1 }), T('#text', b, 29, { q: 'soft', lh: 140, fw: 1, m: 2 })))))) };

L.diagram = { use: 'Inputs, one hub, one result', is: slide('diagram', { p: [110, 160, 90, 160], g: 44 },
  R('Links', { x: 0, y: 0, w: 1920, h: 1080 }),
  heading({}, H('Everything lands in one place')),
  row('Flow', 110, { fw: 1, fh: 1 },
    col('#from', 22, { w: 480 }, [['mail', 'Emails', 'From the city'], ['chat', 'Messages', 'From volunteers'], ['camera', 'Photos', 'From Saturdays'], ['money-bag', 'Receipts', 'From the hardware store']].map(([i, a, b]) =>
      row('source', 20, { fw: 1, h: 126, p: [0, 28], r: 22, bg: 'card' }, I('#icon', i, 68), col('Text', 4, { fw: 1 }, T('#text', a, 31, { b: 1, ls: -1.5, fw: 1, m: 1 }), T('#note', b, 23, { q: 'soft', fw: 1, m: 1 }))))),
    I('#hub', 'plant', 170, { r: 85, bg: 'canvas', k: .64, l: 'ink', lw: 3 }),
    col('#to', 0, { fw: 1, r: 22, bg: 'canvas', l: 'edge', lw: 1.5, fx: 'win', clip: 1 }, bar('Garden HQ'), col('Result', 26, { fw: 1, p: [36, 40, 40, 40] },
      row('Title', 16, { fw: 1 }, I('#icon', 'plant', 68), T('#title', 'Garden HQ', 46, { b: 1, ls: -2.5, fw: 1, m: 1 })),
      col('#items', 14, { fw: 1 }, [['checkbox', 'Jobs for this week'], ['calendar-day', 'Dates everyone can see'], ['book', 'Answers to old questions']].map(([i, s]) => row('item', 16, { fw: 1, p: [18, 18], r: 12, bg: 'side' }, I('#icon', i, 42), T('#text', s, 29, { q: 'text', fw: 1, m: 1 })))))))) };

L.prompt = { use: 'A prompt people can copy, with a QR code', is: slide('prompt', { p: [110, 160, 90, 160] },
  heading({}, H('Steal this prompt'), SUB('Paste it into any AI chat')),
  row('Cards', 40, { fw: 1, fh: 1, a: 's' },
    col('Chat', 40, { fw: 1, fh: 1, r: 28, bg: 'canvas', l: 'line', lw: 2, fx: 'card', p: 44, j: 'c' }, T('#greeting', 'What are we growing?', 48, { b: 1, ls: -4, fw: 1, m: 1, ...mid }),
      col('Composer', 28, { fw: 1, r: 26, bg: 'canvas', l: 'line', lw: 2, fx: 'card', p: [32, 32, 24, 36] }, T('#prompt', 'I have a flat roof with six hours of sun and $60. Plan my first vegetable bed. Ask me three questions before you answer.', 32, { lh: 145, q: 'text', fw: 1, m: 8 }),
        row('Tools', 0, { fw: 1, j: 'b' }, T('#model', 'Any AI', 22, { q: 'mute' }), I('Send', 'paper-airplane', 56, { r: 28, bg: 'orange', k: .62 })))),
    qrCard('#code', { w: 420 }))) };

L.event = { use: 'Invite people to something', is: slide('event', { p: [110, 160, 90, 160] },
  heading({}, H('Come plant with us'), SUB('No experience, no tools, no problem')),
  row('Cards', 40, { fw: 1, fh: 1, a: 's' },
    row('Invite', 48, { fw: 1, fh: 1, r: 28, bg: 'canvas', l: 'line', lw: 2, fx: 'card', p: 44, a: 's' },
      col('Left', 28, { w: 330 }, F('#fill:paint', { d: 'v', w: 330, h: 330, r: 18, gs: 'mint', a: 'c', j: 'c', clip: 1 }, I('#icon', 'plant', 210)), col('#host', 4, { fw: 1 }, T('Hosted by', 'Hosted by', 20, { q: 'mute' }), T('#text', 'Rooftop Garden Club', 24, { b: 1, ls: -1, fw: 1, m: 2 }))),
      col('Right', 0, { fw: 1, fh: 1, j: 'b' }, T('#title', 'Planting Saturday', 60, { b: 1, ls: -4, lh: 105, fw: 1, m: 2 }),
        col('#facts', 22, { fw: 1 }, [['calendar-day', 'Saturday, March 14', '10:00 to 13:00'], ['map-pin', 'Library roof', 'Take the stairs on the left']].map(([i, a, b]) => row('fact', 20, { fw: 1 }, I('#icon', i, 68, { r: 14, bg: 'card', k: .66 }), col('Text', 2, { fw: 1 }, T('#text', a, 28, { b: 1, ls: -1, fw: 1, m: 1 }), T('#note', b, 22, { q: 'soft', fw: 1, m: 1 }))))),
        col('Join', 18, { fw: 1, r: 18, bg: 'bar', p: 24 }, T('#text', 'Free. Bring a water bottle.', 24, { q: 'text', fw: 1, m: 2 }), row('#button', 0, { fw: 1, p: [13, 24], r: 12, bg: 'dark', j: 'c' }, T('#text', 'Save my spot', 22, { b: 1, q: 'canvas' }))))),
    qrCard('#code', { w: 420 }))) };

L.links = { use: 'One to three QR codes', is: slide('links', { p: [110, 160, 90, 160], a: 'c' },
  heading({ a: 'c' }, H('Take it home', 116, mid), SUB('Scan now, read later', mid)),
  row('#codes', 32, { fh: 1, a: 's', j: 'c' }, [0, 1].map(() => qrCard('code', { w: 510 })))) };

L.offer = { use: 'What people get, and how', is: slide('offer', { a: 'c', p: [100, 160, 90, 160], g: 48 },
  disc('#art', 'gift', 400, 'pink', 12, { bx: -90, y: -90 }),
  heading({ a: 'c', w: 1300, fw: 0 }, H('Get the starter kit', 128, mid), SUB('Everything we wish we had in January', mid)),
  row('Card', 60, { w: 1400, fh: 1, r: 32, bg: 'card', p: [48, 64] },
    col('#items', 30, { fw: 1 }, ['The bed plan, with a cut list', 'A watering rota you can copy', 'The email that got us the key', 'A list of plants that forgive'].map(s => row('item', 20, { fw: 1 }, I('#icon', 'checkbox', 46), T('#text', s, 33, { ls: -1, lh: 125, fw: 1, m: 2 })))),
    col('#code', 22, { a: 'c', w: 380 }, qr(380), T('#note', 'example.com/kit', 24, { q: 'soft', fw: 1, m: 1, ...mid })))) };

L.quote = { use: 'Words from a real person', is: slide('quote', { a: 'c', j: 'c', p: [0, 240] },
  disc('#icon1', 'chat', 400, 'blue', -10, { x: -80, by: -80 }), disc('#icon2', 'heart', 400, 'pink', 12, { bx: -80, y: -80 }),
  heading({ a: 'c', g: 48 }, T('#quote', 'I came for the free lettuce. I stayed because somebody remembered my name.', 88, { b: 1, ls: -3.5, lh: 112, fw: 1, m: 5, ...mid }),
    row('Person', 18, {}, R('#photo:photo', { w: 72, h: 72, r: 36, bg: 'card' }), col('Text', 2, {}, T('#name', 'Priya', 28, { b: 1, ls: -1.5 }), T('#role', 'Volunteer since May', 23, { q: 'soft' }))))) };

L.screen = { use: 'A screenshot or video, shown large', is: slide('screen', { a: 'c', p: [84, 160, 0, 160], g: 44 },
  heading({ a: 'c' }, H('Here is the real thing', 104, mid), SUB('Filmed last Saturday', mid)),
  stage('stone', { w: 1600, p: [44, 60, 0, 60] }, col('Window', 0, { fw: 1, fh: 1, bg: 'canvas', r: [16, 16, 0, 0], l: 'edge', lw: 1.5, fx: 'win', clip: 1 }, bar('example.com'), photo({ fh: 1, r: 0 })))) };

L.thanks = { use: 'Closing slide', is: slide('thanks', { p: [200, 160, 80, 160], j: 'b' },
  disc('#art', 'heart', 600, 'yellow', 12, { bx: -90, y: -110 }),
  heading({ g: 40, w: 1250, fw: 0 }, H('Thank you', 190), SUB('Questions? I am here until lunch.'), pills(['Join on Saturday', 'plant'], ['Read the guide', 'book'])),
  col('Footer', 34, { fw: 1 }, line(), row('Row', 40, { fw: 1, a: 'e' }, T('#name', 'Sam Rivera', 44, { b: 1, ls: -3, w: 560 }),
    row('#contacts', 40, { fw: 1, a: 's' }, [['Email', 'sam@example.com'], ['Site', 'example.com/sam'], ['Club', 'Rooftop Garden']].map(([a, b]) => col('contact', 6, { fw: 1 }, T('#label', a, 20, { q: 'mute' }), T('#text', b, 26, { fw: 1, m: 1 }))))))) };

// Bold slides: full color and big stickers.
const bold = (n, o, ...c) => F(n, { d: 'v', w: 1920, h: 1080, clip: 1 }, F('#fill:paint', { d: 'v', w: 1920, h: 1080, clip: 1, ...o }, ...c));
const sticker = (n, s, w, rot, o) => I(n, s, w, { k: 1, rot, ...o });
const white = { q: 'canvas' };

L.wall = { use: 'Open or close with energy, inside a wall of stickers', is: bold('wall', { bg: 'yellow', a: 'c', j: 'c', p: [0, 340] },
  F('#icons', { x: 0, y: 0, w: 1920, h: 1080 }, [['plant', 60, 50, 240, -12], ['sun', 370, -50, 230, 8], ['chat', 660, 46, 170, -8], ['cat', 905, -46, 220, 6], ['gift', 1185, 44, 190, 10], ['coffee', 1435, -46, 240, -8], ['star', 1690, 70, 220, 12], ['camera', 1735, 385, 250, -10], ['pizza', 1650, 690, 230, 10], ['rocket', 1385, 850, 260, -14], ['heart', 1130, 890, 190, 8], ['duck', 850, 862, 200, -6], ['guitar', 560, 870, 240, 10], ['trophy', 285, 790, 240, -8], ['hand', 10, 840, 230, 12], ['rainbow', -50, 570, 240, -8], ['sparkle', 50, 320, 180, 8]].map(([s, x, y, w, r]) => sticker('icon', s, w, r, { x, y }))),
  heading({ a: 'c', g: 26 }, H('Welcome to the garden', 196, mid), SUB('Grab a seat. We start at ten.', { q: 'ink', z: 40, ...mid }))) };

L.night = { use: 'One big claim on black', is: bold('night', { bg: 'ink', d: 'h', a: 'c', p: [0, 120, 0, 150], g: 60 },
  heading({ g: 38 }, row('#label', 0, { p: [12, 28], r: 40, l: 'soft', lw: 2 }, T('#text', 'The big idea', 26, white)), H('Nobody waters a garden alone', 146, { ...white, m: 4 }), SUB('So we gave every bed two names.', { q: 'faint', m: 3 })),
  F('#glow:paint', { d: 'v', w: 800, h: 800, r: 400, gs: 'dusk', a: 'c', j: 'c' }, sticker('#icon', 'groups', 600, -6))) };

L.bento = { use: 'Many facts at a glance', is: slide('bento', { d: 'h', p: 56, g: 26, a: 's' },
  col('Left', 26, { w: 930, fh: 1 },
    F('#fill:paint', { d: 'v', fw: 1, fh: 1, r: 44, gs: 'violet', clip: 1, p: 60 }, sticker('#icon', 'rocket', 430, 10, { bx: -10, by: -50 }), H('Our first season on one slide', 96, { ...white, m: 5, fw: 0, w: 640 })),
    row('Row', 26, { fw: 1, h: 340, a: 's' },
      col('#number', 0, { fw: 1, fh: 1, r: 44, bg: 'yellow', p: [40, 44], j: 'b' }, T('#value', '412', 160, { b: 1, ls: -6, lh: 95, fw: 1, m: 1 }), T('#text', 'lunches served', 32, { b: 1, ls: -1.5, fw: 1, m: 2 })),
      col('#quote', 0, { fw: 1, fh: 1, r: 44, bg: 'card', p: [40, 44], j: 'b' }, T('#text', 'I stayed because somebody remembered my name.', 36, { ff: 'serif', lh: 135, fw: 1, m: 5 }), T('#name', 'Priya, volunteer', 25, { q: 'soft', fw: 1, m: 1 })))),
  col('Right', 26, { fw: 1, fh: 1 },
    row('Row', 26, { fw: 1, h: 420, a: 's' }, F('#color1:paint', { d: 'v', fw: 1, fh: 1, r: 44, bg: 'green', a: 'c', j: 'c', clip: 1 }, sticker('#art1', 'plant', 320, -8)), F('#color2:paint', { d: 'v', fw: 1, fh: 1, r: 44, bg: 'pink', a: 'c', j: 'c', clip: 1 }, sticker('#art2', 'cake', 320, 8))),
    col('#items', 10, { fw: 1, fh: 1, r: 44, bg: 'ink', p: [44, 52], j: 'c' }, [['home', 'One roof'], ['friends', '38 regulars'], ['calendar-day', 'Every Saturday'], ['money-bag', 'Zero debt']].map(([i, s]) => row('item', 26, { fw: 1, p: [11, 0] }, sticker('#icon', i, 72), T('#text', s, 42, { b: 1, ls: -2, ...white, fw: 1, m: 1 })))))) };

L.messages = { use: 'Tell the story as a chat', is: slide('messages', { d: 'h', a: 'c', p: [0, 80, 0, 160], g: 80 },
  heading({ g: 32 }, H('How it really started', 124, { m: 4 }), SUB('The actual group chat', { m: 3 })),
  F('#fill:paint', { d: 'v', w: 1060, h: 920, r: 44, gs: 'dusk', p: [0, 60], j: 'c', clip: 1 },
    col('#messages', 28, { fw: 1 }, [['friends', 'Tomatoes on the roof?'], ['', 'We have a roof?'], ['friends', 'Third floor. The door sticks.'], ['', 'I have a shovel and no plans.'], ['friends', 'Saturday, then.']].map(([i, s], k) => {
      const say = row('Bubble', 0, { p: [26, 38], r: [42, 42, k % 2 ? 8 : 42, k % 2 ? 42 : 8], bg: k % 2 ? 'ink' : 'canvas', fx: 'card' }, T('#text', s, 42, { lh: 125, ls: -1.5, q: k % 2 ? 'canvas' : 'ink', maxW: 660 }));
      return k % 2 ? row('message', 0, { fw: 1, j: 'e' }, say) : row('message', 20, { fw: 1, a: 'e' }, sticker('#icon', i, 100), say);
    })))) };

const wave = x => 625 - 115 * Math.cos((x - 220) / 370 * Math.PI);
const trail = () => { const a = []; let x = 4, y = wave(4), far = 0; for (let s = 5; s < 1920; s++) { const z = wave(s); far += Math.hypot(s - x, z - y); x = s; y = z; if (far > 26) { a.push([s, z]); far = 0; } } return a; };
L.path = { use: 'A journey with three to five stops', is: slide('path', { p: [90, 140, 0, 140] },
  F('Trail', { x: 0, y: 0, w: 1920, h: 1080 }, trail().map(([x, y]) => R('Dot', { x: x - 5, y: Math.round(y) - 5, w: 10, h: 10, r: 5, bg: 'ink' }))),
  heading({}, H('From a locked door to lunch'), SUB('Six months, five stops')),
  F('#stops', { x: 0, y: 0, w: 1920, h: 1080 }, [['key', 'yellow', 'January', 'We got the key'], ['package', 'blue', 'March', 'First bed built'], ['rain', 'purple', 'April', 'Everything flooded'], ['groups', 'green', 'May', 'Neighbors came'], ['fork-and-knife', 'pink', 'June', 'Lunch for forty']].map(([i, c, a, b], k) =>
    col('stop', 0, { x: 220 + k * 370 - 175, y: Math.round(wave(220 + k * 370)) - 135, w: 350, a: 'c' }, disc('#icon', i, 270, c, k % 2 ? 6 : -6, { k: .74 }), R('Gap', { w: 1, h: 20 }), T('#label', a, 27, { q: 'soft', fw: 1, m: 1, ...mid }), T('#text', b, 37, { b: 1, ls: -2, lh: 115, fw: 1, m: 2, ...mid }))))) };

L.poll = { use: 'Ask the room to vote', is: slide('poll', { p: [90, 100, 70, 100], g: 54, a: 'c' },
  heading({ a: 'c' }, H('What should we plant next?', 120, mid), SUB('Raise your hand for one', mid)),
  row('#options', 26, { fw: 1, fh: 1, a: 's' }, [['A', 'apple', 'red', 'Apples'], ['B', 'chili-pepper', 'yellow', 'Chilies'], ['C', 'flower', 'pink', 'Flowers'], ['D', 'cactus', 'green', 'A single cactus']].map(([l, i, c, s]) =>
    F('option', { d: 'v', fw: 1, fh: 1 }, F('#fill:paint', { d: 'v', fw: 1, fh: 1, r: 44, bg: c, p: [36, 40, 40, 40], a: 'c', j: 'b' },
      row('Key', 0, { fw: 1 }, row('#label', 0, { w: 72, h: 72, r: 36, bg: 'ink', j: 'c' }, T('#text', l, 34, { b: 1, ...white }))), sticker('#icon', i, 290, -5), T('#text', s, 46, { b: 1, ls: -3, lh: 105, fw: 1, m: 2, ...mid })))))) };

L.podium = { use: 'Winners, or a top three', is: bold('podium', { bg: 'card', p: [70, 130, 0, 130], g: 10, a: 'c' },
  heading({ a: 'c' }, H('The vegetable awards', 112, mid), SUB('Voted by people who ate them', mid)),
  row('#places', 0, { fw: 1, fh: 1, a: 'e', j: 'c' }, [['chili-pepper', 'Chili', '2', 'blue', 220, '31 votes', -8], ['apple', 'Apple', '1', 'yellow', 340, '54 votes', 0], ['leaf', 'Kale', '3', 'pink', 150, '2 votes', 8]].map(([i, s, n, c, h, v, r]) =>
    col('place', 8, { w: 520, a: 'c' }, sticker('#icon', i, 270, r), T('#text', s, 50, { b: 1, ls: -3, fw: 1, m: 1, ...mid }),
      F('#fill:paint', { d: 'h', fw: 1, h, r: [28, 28, 0, 0], bg: c, a: 'c', j: 'c', g: 26 }, T('#rank', n, 124, { b: 1, ls: -5, lh: 100 }), T('#note', v, 34, { b: 1, ls: -1 })))))) };

L.week = { use: 'A week, a schedule or a program', is: slide('week', { p: [84, 90, 0, 90], g: 44, a: 'c' },
  heading({ a: 'c' }, H('A normal week on the roof', 112, mid)),
  stage('sky', { w: 1740, p: [48, 48, 0, 48] }, win('Calendar', {}, row('#days', 0, { fw: 1, fh: 1, a: 's', p: [16, 14, 0, 14] }, [['Mon', '9', [['Water', '8:00', 'blue'], ['Weeds', '9:00', 'green']]], ['Tue', '10', [['Compost', '17:00', 'orange'], ['Pizza night', '19:00', 'pink']]], ['Wed', '11', [['Water', '8:00', 'blue'], ['Fix the hose, again', '12:00', 'purple']]], ['Thu', '12', [['Seeds arrive', '12:00', 'green']]], ['Fri', '13', [['Water', '8:00', 'blue'], ['Set up tables', '18:00', 'purple']]], ['Sat', '14', [['Planting day', '10:00', 'yellow'], ['Lunch', '13:00', 'red'], ['Nap', '14:00', 'gray']]]].map(([a, b, e]) =>
    col('day', 20, { fw: 1, fh: 1, p: [18, 8] }, row('Date', 12, { fw: 1, j: 'c' }, T('#label', a, 30, { q: 'mute' }), T('#date', b, 42, { b: 1, ls: -1 })),
      col('#events', 14, { fw: 1 }, e.map(([t, n, c]) => F('event', { d: 'v', fw: 1 }, F('#fill:paint', { d: 'v', fw: 1, bg: 'tag/' + c, r: 16, p: [28, 22, 44, 22], g: 8 }, T('#text', t, 34, { b: 1, ls: -1.5, lh: 112, fw: 1, m: 2 }), T('#time', n, 25, { q: 'soft', fw: 1, m: 1 }))))))))))) };

L.polaroids = { use: 'One to three photos with personality. Without a photo, a sticker shows instead', is: bold('polaroids', { gs: 'sky', a: 'c', p: [72, 160, 0, 160] },
  heading({ a: 'c' }, H('Proof that it happened', 124, mid)),
  F('#photos', { x: 0, y: 0, w: 1920, h: 1080 }, [['The first shovel', 'hammer-wrench', 'yellow', 130, 318, -7], ['Nobody could stop smiling', 'friends', 'pink', 700, 372, 2], ['Lunch, finally', 'pizza', 'green', 1270, 318, 7]].map(([s, i, c, x, y, rot]) =>
    col('photo', 24, { x, y, w: 530, r: 10, bg: 'canvas', p: [26, 26, 32, 26], fx: 'win', rot }, F('#fill:paint', { d: 'v', fw: 1, h: 480, r: 4, bg: c, a: 'c', j: 'c', clip: 1 }, sticker('#icon', i, 380, -rot), R('#photo:photo', { x: 0, y: 0, w: 478, h: 480 })), T('#text', s, 36, { b: 1, ls: -1.5, fw: 1, m: 1, ...mid }))))) };

const claim = (n, o, i, l, s, q) => F(n, { d: 'v', w: 850, h: 640, r: 52, p: [52, 60, 56, 60], j: 'b', fx: 'win', ...o }, row('Label', 22, { fw: 1 }, sticker('#icon', i, 110), T('#label', l, 44, { b: 1, ls: -2, q })), T('#text', s, 76, { b: 1, ls: -4, lh: 106, q, fw: 1, m: 5 }));
L.myth = { use: 'Break a myth', is: bold('myth', { bg: 'card', a: 'c', p: [76, 160, 0, 160] },
  heading({ a: 'c' }, H('You need a green thumb', 112, mid)),
  claim('#myth', { x: 130, y: 345, bg: 'ink', rot: -4 }, 'error', 'Myth', 'Some people just kill every plant they touch.', 'canvas'),
  claim('#fact', { x: 940, y: 325, bg: 'green', rot: 3 }, 'circle-checkmark', 'Fact', 'They forgot to water it. Set an alarm.', 'ink')) };

L.team = { use: 'Up to eight people', is: slide('team', { p: [80, 120, 0, 120], g: 60, a: 'c' },
  heading({ a: 'c' }, H('The people who water things', 112, mid)),
  F('#people', { d: 'h', wrap: 1, w: 1680, g: 40, j: 'c' }, [['Sam', 'Started it', 'user', 'yellow'], ['Priya', 'Runs Saturdays', 'cat', 'pink'], ['Leo', 'Fixes the hose', 'robot', 'blue'], ['Ana', 'Knows every bug', 'duck', 'green'], ['Kai', 'Cooks', 'coffee', 'orange'], ['Noor', 'Takes the photos', 'camera', 'purple'], ['Jo', 'Finds the money', 'money-bag', 'teal'], ['Biscuit', 'Guards the gate', 'dog', 'red']].map(([a, b, i, c], k) =>
    col('person', 4, { w: 390, a: 'c' }, disc('#icon', i, 256, c, k % 2 ? 5 : -5, { k: .76 }), R('Gap', { w: 1, h: 10 }), T('#text', a, 38, { b: 1, ls: -2, fw: 1, m: 1, ...mid }), T('#note', b, 27, { q: 'soft', fw: 1, m: 1, ...mid })))) ) };

L.notes = { use: 'Ideas, feedback or rules on sticky notes', is: bold('notes', { bg: 'card', d: 'h', a: 'c', p: [0, 0, 0, 130] },
  heading({ w: 560, fw: 0, g: 32 }, H('What people told us', 112, { m: 5 }), SUB('Sunday, after lunch', { m: 3 })),
  F('#notes', { x: 0, y: 0, w: 1920, h: 1080 }, [['More shade, please', 'Ana', 'yellow', 770, 105, -4], ['The soup was perfect', 'Leo', 'pink', 1140, 85, 3], ['Start at 11, not 10', 'Kai', 'blue', 1505, 115, -2], ['Can dogs come?', 'Biscuit', 'green', 750, 545, 3], ['I met my neighbor', 'Noor', 'orange', 1125, 570, -3], ['Louder music', 'Jo', 'purple', 1500, 540, 4]].map(([s, a, c, x, y, rot]) =>
    F('note', { x, y, w: 340, h: 370, rot }, F('#fill:paint', { x: 0, y: 0, d: 'v', w: 340, h: 370, r: [6, 6, 60, 6], bg: c, p: [36, 34], j: 'b', fx: 'float' }, T('#text', s, 48, { b: 1, ls: -3, lh: 108, fw: 1, m: 5 }), T('#name', a, 26, { fw: 1, m: 1 })))))) };

const half = (n, x, a, b) => col(n, 14, { x, y: 540, w: 350, a: 'c' }, T('#text', a, 54, { b: 1, ls: -3, lh: 105, fw: 1, m: 2, ...mid }), T('#note', b, 28, { lh: 135, fw: 1, m: 4, ...mid }));
L.venn = { use: 'Where two things meet', is: slide('venn', { a: 'c', p: [70, 160, 0, 160] },
  heading({ a: 'c' }, H('Why it works', 112, mid)),
  F('#color1:paint', { x: 330, y: 262, w: 770, h: 770, r: 385, bg: 'blue', op: .85 }), F('#color2:paint', { x: 820, y: 262, w: 770, h: 770, r: 385, bg: 'pink', op: .85 }),
  half('#left', 400, 'Free food', 'Everybody likes lunch'), half('#right', 1170, 'New friends', 'Nobody likes mixers'),
  col('#middle', 14, { x: 840, y: 480, w: 240, a: 'c' }, sticker('#icon', 'plant', 230, -6), T('#text', 'The garden', 40, { b: 1, ls: -2, lh: 105, fw: 1, m: 2, ...mid }))) };

const axis = (n, s, x, y, o) => row('Axis', 0, { x, y, w: 494, h: 44, j: 'c', ...o }, T(n, s, 30, { b: 1, ls: -1 }));
L.matrix = { use: 'Sort four things by two questions', is: slide('matrix', { d: 'h', p: [0, 80, 0, 130], g: 110, a: 'c' },
  heading({ g: 32 }, H('What to do first', 124, { m: 4 }), SUB('Start top left. Skip bottom right.', { m: 4 })),
  F('Grid', { w: 1080, h: 980 }, axis('#left', 'Easy', 70, 4), axis('#right', 'Hard', 586, 4), axis('#top', 'Worth a lot', -226, 260, { rot: -90 }), axis('#bottom', 'Worth a little', -226, 722, { rot: -90 }),
    F('#boxes', { x: 70, y: 60, d: 'h', wrap: 1, w: 1010, g: 22 }, [['flash', 'Do it now', 'Fix the hose', 'green'], ['calendar-day', 'Plan it', 'Build a shed', 'blue'], ['coffee', 'If there is time', 'Paint the signs', 'yellow'], ['trash', 'Forget it', 'A koi pond', 'card']].map(([i, a, b, c]) =>
      F('box', { w: 494, h: 440 }, F('#fill:paint', { x: 0, y: 0, d: 'v', w: 494, h: 440, r: 40, bg: c, p: 40, j: 'b', clip: 1 }, sticker('#icon', i, 250, 8, { bx: 16, y: 16 }), R('Gap', { w: 1, h: 1 }), col('Text', 4, { fw: 1 }, T('#text', a, 50, { b: 1, ls: -3, lh: 108, fw: 1, m: 2 }), T('#note', b, 31, { fw: 1, m: 2 }))))))) ) };

L.break = { use: 'A pause, with the time to be back', is: bold('break', { gs: 'teal', j: 'c', p: [0, 150] },
  sticker('#icon', 'coffee', 760, 8, { bx: 70, y: 170 }),
  heading({ w: 1150, fw: 0, g: 10 }, SUB('Short break. Be back at', { q: 'ink', z: 54, b: 1 }), H('10:45', 400, { m: 1, lh: 95, ls: -7 }))) };

L.keys = { use: 'A shortcut worth remembering', is: bold('keys', { gs: 'violet', a: 'c', j: 'c', p: [0, 160], g: 80 },
  heading({ a: 'c' }, H('The only shortcut you need', 116, mid)),
  row('#keys', 44, {}, ['Ctrl', 'K'].map(s => row('key', 0, { r: 72, bg: 'ink', p: [14, 14, 44, 14], fx: 'win' }, row('Cap', 0, { h: 340, p: [0, 110], r: 58, bg: 'canvas', j: 'c' }, T('#text', s, 180, { b: 1, ls: -5 }))))),
  SUB('Search everything. Works on every page.', { q: 'ink', z: 40, ...mid })) };

L.hero = { use: 'One photo that fills the slide. Without a photo, a sticker shows instead', is: bold('hero', { gs: 'mint', j: 'e', p: 64 },
  sticker('#icon', 'plant', 1000, 8, { x: 940, y: -20 }), R('#photo:photo', { x: 0, y: 0, w: 1920, h: 1080 }),
  col('Card', 18, { w: 1000, r: 44, bg: 'canvas', p: [48, 56], fx: 'win' }, H('This used to be a parking lot', 92, { m: 2 }), SUB('Third floor, behind the sticky door', { m: 2 }))) };

L.recap = { use: 'Two to four things to remember', is: F('recap', { d: 'v', w: 1920, h: 1080, bg: 'canvas', clip: 1 },
  row('#points', 0, { w: 1920, h: 1080, a: 's' }, [['Start small', 'One bed. Two people.', 'plant', 'yellow'], ['Feed people', 'They come back for lunch.', 'pizza', 'pink'], ['Write it down', 'So nobody asks you twice.', 'notepad', 'blue']].map(([a, b, i, c], k) =>
    F('point', { d: 'v', fw: 1, fh: 1 }, F('#fill:paint', { d: 'v', fw: 1, fh: 1, bg: c, p: [64, 56], g: 18, clip: 1 },
      sticker('#icon', i, 520, k % 2 ? 8 : -8, { x: 60, by: -60 }), T('#number', String(k + 1), 130, { b: 1, ls: -5, lh: 100 }), T('#text', a, 84, { b: 1, ls: -4.5, lh: 102, fw: 1, m: 3 }), T('#note', b, 34, { lh: 135, fw: 1, m: 3 })))))) };

L.ask = { use: 'Questions from the room', is: bold('ask', { bg: 'blue', a: 'c', j: 'c', p: [0, 180] },
  F('#questions', { x: 0, y: 0, w: 1920, h: 1080 }, [['Do tomatoes like music?', 110, 90, -5, 0], ['How do I get a roof?', 1230, 110, 4, 1], ['Is the dog in charge?', 150, 860, 4, 1], ['What did it cost?', 1290, 850, -4, 0]].map(([s, x, y, rot, k]) =>
    row('question', 0, { x, y, p: [32, 44], r: k ? [60, 60, 60, 10] : [60, 60, 10, 60], bg: k ? 'ink' : 'canvas', fx: 'float', rot }, T('#text', s, 42, { b: 1, ls: -2, q: k ? 'canvas' : 'ink' })))),
  heading({ a: 'c', g: 10 }, sticker('#icon', 'hand', 250, -8), H('Ask me anything', 180, mid), SUB('Easy ones first, please', { q: 'ink', ...mid }))) };

L.news = { use: 'The future, as a front page', is: bold('news', { bg: 'red', a: 'c' },
  col('Paper', 26, { x: 220, y: 60, w: 1480, h: 1240, bg: 'canvas', fx: 'win', p: [44, 76], a: 'c', rot: -2.5 },
    row('Top', 0, { fw: 1, j: 'b' }, T('#date', 'June 14, 2030', 24, { q: 'soft' }), T('#price', 'Free, like the lettuce', 24, { q: 'soft' })), T('#paper', 'The Rooftop Times', 96, { ff: 'serif', lh: 105, ls: -2, fw: 1, m: 1, ...mid }), R('Line', { fw: 1, h: 5, bg: 'ink' }),
    H('Every roof in town is now a garden', 112, mid),
    row('Story', 44, { fw: 1, a: 's' }, F('#color:paint', { d: 'v', w: 640, h: 470, bg: 'green', a: 'c', j: 'c', clip: 1 }, sticker('#icon', 'office', 400, 0)),
      col('Text', 20, { fw: 1 }, T('#sub', 'City hall planted the last one on Tuesday', 46, { b: 1, ls: -2.5, lh: 112, fw: 1, m: 3 }), T('#text', 'It began with one locked door and a borrowed shovel. Four years later, nobody here has bought lettuce. The mayor says the soup is excellent.', 34, { ff: 'serif', lh: 145, q: 'text', fw: 1, m: 7 }))))) };

L.receipt = { use: 'Costs, hours or effort, as a receipt', is: bold('receipt', { bg: 'purple', d: 'h', a: 'c', p: [0, 0, 0, 150] },
  heading({ w: 800, fw: 0, g: 32 }, H('What a garden really costs', 132, { m: 4 }), SUB('For the whole first season', { q: 'ink', m: 3 })),
  col('Paper', 26, { x: 1080, y: -20, w: 640, h: 960, bg: 'canvas', p: [76, 56, 30, 56], fx: 'win' },
    T('#paper', 'Rooftop Garden', 54, { b: 1, ls: -3, fw: 1, m: 1, ...mid }), T('#date', 'March to September', 27, { q: 'soft', fw: 1, m: 1, ...mid }), R('Line', { fw: 1, h: 3, bg: 'ink' }),
    col('#items', 26, { fw: 1, fh: 1 }, [['Wood', '$120'], ['Soil', '$85'], ['Seeds', '$14'], ['Replacing the seeds', '$14'], ['Pizza for volunteers', '$310']].map(([a, b]) => row('item', 16, { fw: 1, a: 's' }, T('#text', a, 42, { ls: -1.5, lh: 120, fw: 1, m: 2 }), T('#value', b, 42, { b: 1, ls: -1.5, lh: 120 })))),
    R('Line', { fw: 1, h: 3, bg: 'ink' }), row('Total', 0, { fw: 1 }, T('#label', 'Total', 62, { b: 1, ls: -3, fw: 1, m: 1 }), T('#total', '$543', 62, { b: 1, ls: -3 }))),
  F('Edge', { x: 1080, y: 938, w: 640, h: 24, clip: 1 }, Array.from({ length: 16 }, (_, i) => R('Tooth', { x: i * 40 + 5.86, y: -14.14, w: 28.28, h: 28.28, bg: 'canvas', rot: 45 })))) };

L.ticket = { use: 'An invitation, a prize or a next step, as a ticket', is: slide('ticket', { p: [78, 0, 0, 0], a: 'c', g: 64 },
  heading({ a: 'c' }, H('You have a seat', 124, mid)),
  row('Ticket', 0, { w: 1660, h: 700, a: 's' },
    F('#fill:paint', { d: 'v', fw: 1, fh: 1, r: [44, 0, 0, 44], bg: 'yellow', p: [64, 72], j: 'b', clip: 1 }, sticker('#icon', 'plant', 500, 10, { bx: 30, by: -70 }),
      T('#title', 'Planting day on the roof', 112, { b: 1, ls: -5, lh: 100, w: 900, m: 3 }),
      row('#facts', 64, {}, [['Date', 'June 14'], ['Time', '10:00'], ['Seat', 'Any crate']].map(([a, b]) => col('fact', 4, {}, T('#label', a, 27, {}), T('#text', b, 44, { b: 1, ls: -2 }))))),
    F('#color:paint', { d: 'v', w: 440, fh: 1, r: [0, 44, 44, 0], bg: 'ink', a: 'c', j: 'c', g: 30 }, qr(320), T('#note', 'Scan to say yes', 30, { b: 1, ls: -1, ...white })),
    F('Notches', { x: 1190, y: -30, w: 60, h: 760 }, R('Notch', { x: 0, y: 0, w: 60, h: 60, r: 30, bg: 'canvas' }), R('Notch', { x: 0, y: 700, w: 60, h: 60, r: 30, bg: 'canvas' }), Array.from({ length: 19 }, (_, i) => R('Dot', { x: 25, y: 85 + i * 32.5, w: 10, h: 10, r: 5, bg: 'canvas' }))))) };

L.search = { use: 'The question everybody types at night', is: bold('search', { bg: 'ink', a: 'c', p: [150, 0, 0, 0], g: 70 },
  heading({ a: 'c', w: 1600, fw: 0 }, H('Every gardener, at 2 a.m.', 124, { ...white, ...mid })),
  col('Box', 0, { w: 1280, r: 56, bg: 'canvas', fx: 'win', p: [0, 0, 34, 0], clip: 1 },
    row('Field', 30, { fw: 1, p: [38, 52] }, sticker('#icon', 'search', 84), T('#text', 'why is my tomato', 60, { b: 1, ls: -3, lh: 110 }), R('Cursor', { w: 5, h: 66, bg: 'link' })), R('Line', { fw: 1, h: 2, bg: 'line' }), R('Gap', { w: 1, h: 18 }),
    col('#results', 0, { fw: 1 }, [['why is my tomato ', 'purple'], ['why is my tomato ', 'angry'], ['why is my tomato ', 'a pepper'], ['why is my tomato ', 'gone']].map(([a, b]) => row('result', 13, { fw: 1, p: [15, 52, 15, 166] }, T('#start', a.trim(), 46, { q: 'mute', ls: -2 }), T('#text', b, 46, { b: 1, ls: -2, fw: 1, m: 1 }))))) ) };

L.phone = { use: 'What a day feels like, as notifications', is: bold('phone', { bg: 'orange', d: 'h', a: 'c', p: [0, 0, 0, 150] },
  heading({ w: 800, fw: 0, g: 32 }, H('Saturday, before anyone slept', 132, { m: 4 }), SUB('Nine people, one phone', { q: 'ink', m: 3 })),
  F('Phone', { x: 1060, y: 70, w: 690, h: 1300, r: 110, bg: 'ink', clip: 1, fx: 'win' }, F('#fill:paint', { x: 20, y: 20, d: 'v', w: 650, h: 1260, r: 92, gs: 'dusk', p: [96, 26], a: 'c', g: 4, clip: 1 }, R('Island', { x: 235, y: 24, w: 180, h: 50, r: 25, bg: 'ink' }),
    T('#date', 'Saturday, June 14', 34, { b: 1, ls: -1 }), T('#time', '6:02', 180, { b: 1, ls: -5, lh: 100 }), R('Gap', { w: 1, h: 22 }),
    col('#alerts', 16, { fw: 1 }, [['sun', 'Weather', 'It will rain. Sorry.'], ['dog', 'Biscuit', 'Ate the seed packets'], ['package', 'Delivery', 'Your soil is in the lobby'], ['groups', 'Group chat', '214 new messages']].map(([i, a, b]) => row('alert', 22, { fw: 1, p: [20, 26], r: 38, bg: 'canvas', fx: 'card' }, sticker('#icon', i, 92), col('Text', 2, { fw: 1 }, T('#title', a, 32, { b: 1, ls: -1, fw: 1, m: 1 }), T('#text', b, 32, { q: 'soft', ls: -1, lh: 120, fw: 1, m: 2 }))))))) ) };

export const LAYOUTS = L;
