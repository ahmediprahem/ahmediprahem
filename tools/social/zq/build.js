// يبني قوالب «اقتباسات زنها» كطبقات عامة لمحرك التصميم (box/text/svg/line)، والنص بيتظبط مقاسه بعدين في المتصفح بنفس قياس المحرك.
const { ILL } = require('./ill.js'); const C = require('./content.js');
const PAL = {
  zq_cream: { bg: '#FBF5E9', ink: '#1E1C1A', a1: '#F26B4F', a2: '#F4A7B9', soft: '#9DC7DE', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(242,107,79,.25)', name: 'كريمي حبر' },
  zq_sand: { bg: '#F3EBDD', ink: '#2B2724', a1: '#E07A5F', a2: '#F2CC8F', soft: '#81B29A', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(224,122,95,.25)', name: 'رملي' },
  zq_mint: { bg: '#EEF4EC', ink: '#1F2A24', a1: '#EF6F6C', a2: '#F7C59F', soft: '#7FB7BE', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(239,111,108,.25)', name: 'نعناعي' },
  zq_note: { bg: '#D6E4EE', ink: '#C8102E', a1: '#C8102E', a2: '#F4A7B9', soft: '#9DC7DE', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(200,16,46,.2)', name: 'كشكول أحمر' },
  zq_noteb: { bg: '#DCE6F0', ink: '#1C2F8C', a1: '#D21F3C', a2: '#F4A7B9', soft: '#9DC7DE', on1: '#FFFFFF', card: '#F7F9FC', hl: 'rgba(210,31,60,.2)', name: 'كشكول أزرق' },
  zq_desk: { bg: '#3E6FD8', ink: '#1B1A18', a1: '#3E6FD8', a2: '#F4A7B9', soft: '#9DC7DE', on1: '#FFFFFF', card: '#EFEADF', hl: 'rgba(62,111,216,.2)', name: 'مكتب أزرق' },
  zq_kraft: { bg: '#BBD7EE', ink: '#2A1D12', a1: '#C69A6B', a2: '#F4A7B9', soft: '#9DC7DE', on1: '#FFFFFF', card: '#C69A6B', hl: 'rgba(0,0,0,.1)', name: 'كرتون' },
  zq_green: { bg: '#4E9A6B', ink: '#1E1C1A', a1: '#F49B8B', a2: '#F7D46A', soft: '#93B8EC', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'ورد على أخضر' },
  zq_teal: { bg: '#2F7F86', ink: '#1E1C1A', a1: '#F49B8B', a2: '#F7D46A', soft: '#93B8EC', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'ورد على فيروزي' },
  zq_quote: { bg: '#4C7A5A', ink: '#FFFFFF', a1: '#E9E4CF', a2: '#F7D46A', soft: '#9DC7DE', on1: '#1E1C1A', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'اقتباس أخضر' },
  zq_quote2: { bg: '#2E3A59', ink: '#FFFFFF', a1: '#F2B880', a2: '#F7D46A', soft: '#9DC7DE', on1: '#1E1C1A', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'اقتباس كحلي' },
  zq_pink: { bg: '#E23E8C', ink: '#FFFFFF', a1: '#F7C26B', a2: '#FFFFFF', soft: '#F7C26B', on1: '#1E1C1A', card: '#FFFFFF', hl: 'rgba(0,0,0,.15)', name: 'بوستر فوشيا' },
  zq_yellow: { bg: '#FFE33B', ink: '#111111', a1: '#111111', a2: '#E23E3E', soft: '#111111', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(0,0,0,.12)', name: 'بوستر أصفر' },
  zq_blue: { bg: '#1E3FE0', ink: '#FFFFFF', a1: '#FFFFFF', a2: '#FFD43B', soft: '#FFD43B', on1: '#1E1C1A', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'بوستر أزرق' },
  zq_wood: { bg: '#4A3022', ink: '#FFFFFF', a1: '#F3E3C3', a2: '#F7D46A', soft: '#9DC7DE', on1: '#1E1C1A', card: '#FFFFFF', hl: 'rgba(255,255,255,.2)', name: 'ترابيزة خشب' },
  zq_soft: { bg: '#F4ECDF', ink: '#5A4632', a1: '#A07A45', a2: '#E7D2B0', soft: '#E7D2B0', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(196,160,104,.35)', name: 'ورقي ذهبي' },
  zq_soft2: { bg: '#EDF1EA', ink: '#33473B', a1: '#5E8B6E', a2: '#CFE0D2', soft: '#CFE0D2', on1: '#FFFFFF', card: '#FFFFFF', hl: 'rgba(94,139,110,.3)', name: 'ورقي أخضر' },
};
const vb = (id) => { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(ILL[id]); return [+m[1], +m[2]]; };
const runs = (t) => { const o = []; t.split('\n').forEach((l, i) => { if (i) o.push({ t: '\n' }); o.push({ t: l }); }); return o; };
// نص: الحجم s هو الحد الأقصى، والمتصفح بينزل بيه لحد ما يدخل
const T = (fd, t, x, y, w, h, f, s, o = {}) => Object.assign({ k: 'text', x, y, w, h, runs: runs(t), f, wt: o.wt || 400, s, lhk: o.lhk || 1.5, c: o.c || '@ink', al: o.al || 'center', va: o.va || 'm', fd, fit: 1 }, o.x2 || {});
const S = (id, x, y, w, o = {}) => { const [vw, vh] = vb(id); const h = o.h || Math.round(w * vh / vw); return Object.assign({ k: 'svg', svg: 'x:q-' + id, x: Math.round(x), y: Math.round(y), w: Math.round(w), h }, o.x2 || {}); };
const SB = (id, x, y, maxW, maxH, o = {}) => { const [vw, vh] = vb(id); const k = Math.min(maxW / vw, maxH / vh), w = vw * k, h = vh * k; return S(id, x + (maxW - w) / 2, y + (maxH - h) / 2, w, Object.assign({}, o, { h: Math.round(h) })); };
const B = (x, y, w, h, o = {}) => Object.assign({ k: 'box', x, y, w, h }, o);
const GRAIN = (w, h) => B(0, 0, w, h, { pat: 'grain', fd: 'texture' });
const BRAND = (y, W, o = {}) => T('brand', 'د. اسم الأخصائي', 190, y > 1242 && y < 1400 ? 1242 : y, W - 380, 52, 'Playpen', 28, Object.assign({ x2: { role: 'name', o: 0.6, nofit: 1 } }, o));
const tpl = []; let n = 0;
const add = (o) => { n++; tpl.push(Object.assign({ id: 'ZQ-' + String(n).padStart(3, '0'), ver: 1, fam: 'quo', goal: 'توعية', seasons: o.sea || ['طوال السنة'], sq: false, pack: 'zq', font: 'alex' }, o, { tags: (o.tags || []).concat(['اقتباسات', o.style]) })); };
const research = (c) => c.ref || '';

// ---------- ١) رسم حبر على كريمي + خط يد (المرجع: البنت بالقهوة، الدبدوب، القطة)
function inkFrame(c, i, H) {
  const W = 1080, L = [GRAIN(W, H)], tall = /^girl_|cat_fridge|fork_broc|water_glass/.test(c.il), v = H > 1400 ? 0 : tall ? (i % 2 ? 2 : 0) : (i % 3 === 1 ? 1 : 0);
  if (v === 2) { L.push(SB(c.il, 30, 250, 580, 840)); L.push(T('p', c.t, 590, 330, 450, 700, 'Playpen', 58, { al: 'right', wt: 400, lhk: 1.55 })); }
  else if (H > 1400) { L.push(SB(c.il, 160, 330, 760, 760)); L.push(T('p', c.t, 120, 1160, 840, 440, 'Playpen', 66, { lhk: 1.55 })); }
  else if (v === 1) { L.push(SB(c.il, 150, 110, 780, 720)); L.push(T('p', c.t, 260, 880, 700, 330, 'Playpen', 56, { al: 'right', lhk: 1.55 })); }
  else { L.push(SB(c.il, 170, 110, 740, 720)); L.push(T('p', c.t, 130, 880, 820, 330, 'Playpen', 56, { lhk: 1.55 })); }
  L.push(BRAND(H - (H > 1400 ? 250 : 92), W));
  return { bg: '@bg', L };
}
const INKPAL = ['zq_cream', 'zq_cream', 'zq_sand', 'zq_cream', 'zq_mint'];
C.INK.forEach((c, i) => add({ title: c.title, fmt: 'post', pal: INKPAL[i % INKPAL.length], style: 'رسم حبر', tags: c.tags, sea: c.sea, research: research(c), frames: [inkFrame(c, i, 1350)] }));
C.STORY.forEach((c, i) => add({ title: c.title, fmt: 'story', pal: INKPAL[(i + 2) % INKPAL.length], style: 'رسم حبر', tags: c.tags, research: research(c), frames: [inkFrame(c, i, 1920)] }));
// كاروسيل: الرسمة، وبعدين نفس الرسمة في برواز على حيطة (زي ٢/٢ في المرجع)
C.CAR.forEach((c, i) => {
  const f1 = inkFrame(c, 0, 1350); f1.L.push(T('pg', '', 900, 40, 140, 50, 'Playpen', 26, { x2: { role: 'pager', nofit: 1, fill: 'rgba(0,0,0,.45)', rad: 25, c: '#FFFFFF' } }));
  const W = 1080, H = 1350, L = [B(0, 0, W, H, { fill: '#F3F2EF' }), B(0, 0, W, H, { pat: 'linen' }),
    B(200, 150, 680, 880, { fill: '#FFFFFF', bd: { w: 26, c: '#8E9096' }, sh: { b: 46, x: 0, y: 24, c: 'rgba(0,0,0,.28)' }, fd: 'frame' }), B(226, 176, 628, 828, { fill: 'rgba(0,0,0,0)', bd: { w: 3, c: '#C8CACF' } }),
    B(262, 212, 556, 756, { fill: '@bg' }), SB(c.il, 300, 240, 480, 470), T('p', c.t, 290, 730, 500, 210, 'Playpen', 34, { lhk: 1.5 }),
    T('cta', 'اطبعها وعلّقها في المطبخ', 160, 1110, 760, 70, 'Playpen', 40, { wt: 500 }), BRAND(1258, W),
    T('pg', '', 900, 40, 140, 50, 'Playpen', 26, { x2: { role: 'pager', nofit: 1, fill: 'rgba(0,0,0,.45)', rad: 25, c: '#FFFFFF' } })];
  add({ title: c.title, fmt: 'carousel', pal: INKPAL[i % INKPAL.length], style: 'رسم حبر', tags: c.tags.concat(['برواز']), research: research(c), frames: [f1, { bg: '#F3F2EF', L }] });
});
// ---------- ٢) كشكول سلك + قلم ماركر، خط رقعة (المرجع: «لعل معروفًا» و«مقولة اليوم»)
C.NOTE.forEach((c, i) => {
  const W = 1080, H = 1350, L = [GRAIN(W, H), B(150, 80, 800, 1190, { fill: '@card', sh: { b: 30, x: 8, y: 14, c: 'rgba(0,0,0,.22)' }, pat: 'lined', fd: 'paper' }), B(230, 80, 3, 1190, { fill: 'rgba(200,16,46,.28)' }),
    S('spiral', 112, 96, 78, { h: 1160 }), S('marker', 968, 330, 70, { x2: { r: 6 } })];
  if (c.h) { L.push(T('h', c.h, 260, 150, 640, 110, 'Aref Ruqaa', 84, { wt: 700, c: '@a1' })); L.push(T('p', c.t, 260, 290, 640, 880, 'Aref Ruqaa', 84, { wt: 400, c: '@ink', lhk: 1.62 })); }
  else L.push(T('p', c.t, 250, 170, 660, 1010, 'Aref Ruqaa', 150, { wt: 700, c: '@a1', lhk: 1.62 }));
  L.push(T('brand', 'خط: د. اسم الأخصائي', 300, 1186, 560, 50, 'Aref Ruqaa', 30, { c: '@a1', x2: { role: 'name', o: 0.8, nofit: 1 } }));
  add({ title: c.title, fmt: 'post', pal: c.blue ? 'zq_noteb' : 'zq_note', style: 'كشكول وخط رقعة', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٣) جواب بخط اليد على مكتب (المرجع: الورقة على المكتب الأزرق)
C.LETTER.forEach((c, i) => {
  const W = 1080, H = 1350, L = [S('keyboard', 520, -90, 700, { x2: { r: 4 } }), B(110, 150, 820, 1110, { fill: '@card', sh: { b: 36, x: 10, y: 18, c: 'rgba(0,0,0,.3)' }, pat: 'linen', r: -1.5, fd: 'paper' }),
    T('note', c.d, 170, 210, 400, 70, 'Aref Ruqaa', 44, { al: 'left', x2: { r: -1.5, nofit: 1 } }), T('p', c.t, 170, 320, 700, 840, 'Aref Ruqaa', 72, { al: 'right', lhk: 1.7, x2: { r: -1.5 } }),
    S('pen', 600, 1240, 470, { x2: { r: -22 } }), BRAND(1290, W, { c: '#FFFFFF' })];
  add({ title: c.title, fmt: 'post', pal: 'zq_desk', style: 'جواب بخط اليد', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٤) يافطة كرتون (المرجع: الكرتونة في الصحرا)
C.CARD.forEach((c, i) => {
  const W = 1080, H = 1350, L = [S('sky', 0, 0, 1080, { h: 1350 }), B(170, 940, 740, 420, { fill: '#F6F5F1', rad: [260, 260, 0, 0], sh: { b: 30, x: 0, y: 6, c: 'rgba(0,0,0,.18)' } }),
    B(80, 270, 920, 700, { fill: '@a1', sh: { b: 34, x: 0, y: 18, c: 'rgba(0,0,0,.3)' }, pat: 'grain', r: -2, fd: 'card' }), B(80, 270, 920, 700, { fill: 'rgba(0,0,0,0)', bd: { w: 4, c: 'rgba(90,60,30,.35)' }, r: -2 }),
    T('p', c.t, 140, 320, 800, 600, 'Aref Ruqaa', 140, { wt: 700, lhk: 1.6, x2: { r: -2 } }), S('hands', 90, 840, 900, { x2: { r: -2 } }), BRAND(1290, W, { c: '#5A4632' })];
  add({ title: c.title, fmt: 'post', pal: 'zq_kraft', style: 'يافطة كرتون', tags: c.tags, sea: c.sea, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٥) إطار ورد ورق مقصوص على أخضر (المرجع: الحجر وسط الورد)
const FL = [['fl_daisy', 40, 330, 190, -10], ['fl_bell', 10, 40, 220, 0], ['fl_lilac', 230, 60, 150, 15], ['fl_hydra', 700, 30, 190, 0], ['fl_coral', 860, 140, 200, 10], ['fl_tulip', 900, 340, 140, 8], ['fl_yellow', 880, 560, 150, 0],
  ['fl_coral', 870, 720, 170, -12], ['fl_hydra', 820, 900, 210, 20], ['fl_daisy', 860, 1120, 170, 5], ['fl_tulip', 600, 1110, 150, -6], ['fl_yellow', 400, 1170, 140, 10], ['fl_tulip', 230, 1100, 150, 4], ['fl_lilac', 40, 1150, 170, -8],
  ['fl_bell', 20, 820, 200, 0], ['fl_leaf', 40, 580, 120, -10], ['fl_yellow', 120, 500, 110, 0], ['fl_leaf', 950, 990, 100, 12], ['fl_daisy', 520, 60, 120, 0]];
C.FLOW.forEach((c, i) => {
  const W = 1080, H = 1350, L = [GRAIN(W, H)].concat(FL.map(([id, x, y, w, r], j) => S(id, x + ((i * 13 + j * 7) % 3 - 1) * 8, y, w, { x2: { r: r + (i % 2 ? -4 : 4), fd: 'decor' } })));
  L.push(SB(c.ob, 340, 250, 400, 330)); L.push(T('p', c.t, 230, 640, 620, 420, 'Lalezar', 96, { c: '@on1', lhk: 1.3 })); L.push(BRAND(1290, W, { c: '#FFFFFF' }));
  add({ title: c.title, fmt: 'post', pal: i % 2 ? 'zq_teal' : 'zq_green', style: 'ورد ورق', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٦) كارت اقتباس بالاسم والصورة (المرجع: كارت «النجاح»)
C.QUOTE.forEach((c, i) => {
  const W = 1080, H = 1350, L = [GRAIN(W, H), S('quote_marks', 780, 80, 220), T('clinic', 'عيادة التغذية', 80, 90, 560, 60, 'Marhey', 34, { wt: 700, al: 'right', c: '@ink', x2: { role: 'clinic', nofit: 1 } }),
    T('p', c.t, 120, 380, 840, 420, 'Marhey', 72, { wt: 600, al: 'right', lhk: 1.55 }), T('who', '- د. اسم الأخصائي', 120, 820, 840, 60, 'Marhey', 36, { wt: 400, al: 'right', x2: { role: 'name', o: 0.85, nofit: 1 } }),
    T('logo', 'ز', 760, 1000, 200, 200, 'Marhey', 96, { wt: 700, c: '@on1', x2: { role: 'logo', fill: '@a1', rad: 100, bd: { w: 8, c: '#FFFFFF' }, nofit: 1 } }),
    T('tag', '#كلام_تغذية', 80, 1230, 400, 56, 'Marhey', 34, { wt: 700, al: 'left', x2: { nofit: 1 } }), T('handle', '', 80, 1170, 500, 50, 'Playpen', 26, { al: 'left', x2: { role: 'handle', o: 0.8, nofit: 1 } })];
  add({ title: c.title, fmt: 'post', pal: i % 2 ? 'zq_quote2' : 'zq_quote', style: 'كارت اقتباس', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٧) بوستر حروف عريضة على ورق محبّب (المرجع: بوسترات «لو مش عارف…»)
C.POSTER.forEach((c, i) => {
  const W = 1080, H = 1350, L = [T('k1', 'بوستر تغذية', 70, 50, 300, 40, 'Playpen', 24, { al: 'right', c: '@a1', x2: { nofit: 1 } }), T('k2', '٢٠٢٦', 390, 50, 300, 40, 'Playpen', 24, { c: '@a1', x2: { nofit: 1 } }), T('k3', 'زنها', 710, 50, 300, 40, 'Playpen', 24, { al: 'left', c: '@a1', x2: { nofit: 1 } }),
    T('big', c.t, 70, 130, 940, 880, c.f, 330, { c: '@a1', lhk: c.f === 'Blaka' ? 1.05 : 1.12 }), T('side', 'كُل براحة • اشرب مية • نام كويس', -380, 600, 860, 40, 'Playpen', 22, { c: '@a1', x2: { r: 90, nofit: 1, o: 0.8 } }),
    T('p', c.p, 70, 1060, 940, 150, 'Playpen', 34, { al: 'right', c: '@a1', wt: 500, lhk: 1.5 }), T('brand', 'د. اسم الأخصائي', 70, 1248, 500, 46, 'Playpen', 26, { al: 'right', c: '@a1', x2: { role: 'name', nofit: 1 } }), GRAIN(W, H), GRAIN(W, H)];
  add({ title: c.title, fmt: 'post', pal: c.pal, style: 'بوستر حروف', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٨) ترابيزة خشب وفنجان وكارت بوستال (المرجع: القهوة والكارت)
C.WOOD.forEach((c, i) => {
  const W = 1080, H = 1350, L = [B(0, 0, W, H, { pat: 'wood', fill: '#8A5A36' }), B(0, 0, W, H, { fill: 'rgba(30,15,5,.38)' }),
    S('oldphoto', 70, 720, 430, { x2: { r: -12 } }), S('postcard', 210, 900, 500, { x2: { r: 7 } }), S('cup_top', 630, 760, 420), T('p', c.t, 150, 140, 780, 520, 'Aref Ruqaa', 104, { wt: 700, lhk: 1.66 }), BRAND(1280, W, { c: '#FFFFFF' })];
  add({ title: c.title, fmt: 'post', pal: 'zq_wood', style: 'ترابيزة وفنجان', tags: c.tags, research: research(c), frames: [{ bg: '@bg', L }] });
});
// ---------- ٩) كارت رقعة هادي بعنوان ملوّن (المرجع: كارت الحديث)
C.SOFT.forEach((c, i) => {
  const W = 1080, H = 1350, L = [B(0, 0, W, H, { pat: 'linen' }), GRAIN(W, H), B(-200, -200, 700, 700, { fill: '@a2', rad: 350, o: 0.35 }), B(700, 1000, 700, 700, { fill: '@a2', rad: 350, o: 0.35 }),
    T('h', c.h, 120, 330, 840, 110, 'Aref Ruqaa', 70, { wt: 700, al: 'right', c: '@a1', x2: { nofit: 1 } }), { k: 'line', x: 600, y: 440, w: 360, h: 20, ln: 'fade', lw: 4, c: '@a1' },
    T('p', c.t, 120, 470, 840, 560, 'Aref Ruqaa', 76, { al: 'right', lhk: 1.6 }), BRAND(1240, W, { c: '@a1' })];
  add({ title: c.title, fmt: 'post', pal: i % 2 ? 'zq_soft2' : 'zq_soft', style: 'كارت رقعة', tags: c.tags, sea: c.sea, research: research(c), frames: [{ bg: '@bg', L }] });
});
const svgs = {}; Object.keys(ILL).forEach((k) => { svgs['q-' + k] = ILL[k]; });
module.exports = { PAL, tpl, svgs };
if (require.main === module) console.log('قوالب', tpl.length, 'صفحات', tpl.reduce((a, t) => a + t.frames.length, 0), 'رسومات', Object.keys(svgs).length);
