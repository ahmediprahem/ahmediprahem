// 2.57 يحوّل «مكتبة زنها ١٦٠ قالب» (tools/social/zn160/src/templates.json، من المالك) لطبقات محرك التصميم العامة، ويكتب worker/site/static/social/zn160.json.
// النص بيتظبط مقاسه بنفس قاعدة الحزمة الأصلية (من الحجم الأقصى لتحت لحد ما يدخل، وسطر = ١٫٥٧ من الحجم) لكن بقياس محرك زنها نفسه وخط Noto Kufi.
// الصور هي صور «مكتبة زنها» نفسها (social/media/photos). التشغيل: node tools/social/zn160/build_zn160.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../../..'), SRC = path.join(__dirname, 'src', 'templates.json'), OUT = path.join(R, 'worker/site/static/social/zn160.json'), FD = path.join(R, 'worker/site/static/social/fonts');
const FAM = { 'ميزانية البيت': 'edu', 'التسوق وتقليل الهدر': 'edu', 'قراءة الملصق': 'edu', 'فطار مصري': 'rec', 'وجبات الشغل': 'rec', 'وصفات وبقول': 'rec', 'أهل ومدرسة': 'edu', 'شتاء': 'edu', 'صيف': 'edu', 'رمضان والعيد': 'edu',
  'بدائل ومقارنات': 'alt', 'سلوك ومتابعة': 'hab', 'أسئلة للعيادة': 'faq', 'دليل المطبخ': 'gui', 'خارج البيت والسفر': 'gui', 'محتوى تفاعلي': 'int' };
const SEA = { 'طوال السنة': ['طوال السنة'], 'الدراسة': ['العودة للدراسة'], 'الشتاء': ['الشتاء'], 'الصيف': ['الصيف'], 'رمضان والعيد': ['رمضان', 'العيد'] };
const FMT = { 'بوست': 'post', 'كاروسيل': 'carousel', 'ستوري': 'story' }, TOK = { dark: '@ink', paper: '@bg', accent: '@a1' };
(async () => {
  const T = JSON.parse(fs.readFileSync(SRC, 'utf8')), pal = {}, palKey = {};
  T.forEach((t) => { const k = t.colors.join(); if (!palKey[k]) { const id = 'zn' + (Object.keys(palKey).length + 1); palKey[k] = id; const [ink, paper, acc] = t.colors; pal[id] = { bg: paper, ink: ink, a1: acc, a2: acc, on1: ink, soft: paper, hl: acc + '99', card: paper, name: 'زنها ' + Object.keys(palKey).length }; } });
  const b = await chromium.launch(), p = await b.newPage();
  const ST = path.join(R, 'worker/site/static/social');
  await p.route('**/social/**', (r) => { const f = r.request().url().split('/social/')[1]; if (f === 'zn160.json') return r.fulfill({ body: '{}', contentType: 'application/json' }); r.fulfill({ path: path.join(ST, f), contentType: /json$/.test(f) ? 'application/json' : 'font/woff2' }); });
  await p.goto(require('url').pathToFileURL(path.join(R, 'admin.html')).href);
  const ok = await p.evaluate(() => SOC.useFont('Noto Kufi')); if (!ok) throw new Error('خط Noto Kufi ما اتحمّلش');
  const tpl = await p.evaluate(({ T, FAM, SEA, FMT, TOK, palKey }) => {
    const fit = (L) => { for (let s = L.s; s >= 18; s--) { L.s = s; L.lh = Math.round(s * 1.57 * 10) / 10; L.lines = Math.max(1, Math.floor(L.h / L.lh)); if (!SOC.layout(L, { brand: {}, pal: {}, k: 1 }).over) return L; } return L; };
    return T.map((t) => {
      const frames = t.pages.map((pg) => { const f = pg.fields, first = pg.layers[0], L = [];
        pg.layers.forEach((l, j) => { const [op, x, y, w, h] = l;
          if (op === 'r') { if (j === 0 && x === 0 && y === 0 && w >= t.width && h >= t.height) return; L.push({ k: 'box', x, y, w, h, fill: TOK[l[5]] }); }
          else if (op === 'i') L.push({ k: 'img', x, y, w, h, media: 'photos/photo-' + String(f.photo).padStart(3, '0') + '.webp', asset: 'photo-' + String(f.photo).padStart(3, '0'), crop: { z: 1, ox: 0.5, oy: 0.5 }, fd: 'photo', rights: 'zenha' });
          else { const key = l[8]; if (key === 'pg' && !f.pg) return; const X = { k: 'text', x, y, w, h, runs: [{ t: key === 'pg' ? '' : String(f[key] || '').trim() }], f: 'Noto Kufi', wt: l[7] ? 700 : 400, s: l[5], c: TOK[l[6]], al: 'right', va: 'm', fd: key };
            if (key === 'brand') X.role = 'clinic'; if (key === 'pg') X.role = 'pager'; L.push(fit(X)); } });
        return { a: t.composition, bg: first[0] === 'r' && first[1] === 0 && first[2] === 0 ? TOK[first[5]] : '@bg', L }; });
      return { id: t.id, ver: 1, title: t.title, fam: FAM[t.group] || 'edu', fmt: FMT[t.format], goal: /تفاعلي|أسئلة/.test(t.group) ? 'تفاعل' : 'توعية', seasons: SEA[t.season] || ['طوال السنة'],
        tags: [t.group, t.need, t.composition, 'قوالب زنها'], pal: palKey[t.colors.join()], font: 'alex', sq: false, pack: 'zn160', research: t.research, frames };
    });
  }, { T, FAM, SEA, FMT, TOK, palKey });
  await b.close();
  const over = tpl.reduce((a, t) => a + t.frames.reduce((c, f) => c + f.L.filter((l) => l.k === 'text' && l.s <= 18).length, 0), 0);
  fs.writeFileSync(OUT, JSON.stringify({ v: 1, pal, tpl }));
  console.log('قوالب', tpl.length, 'صفحات', tpl.reduce((a, t) => a + t.frames.length, 0), 'لوحات', Object.keys(pal).length, 'نصوص على الحد الأدنى', over, 'حجم', Math.round(fs.statSync(OUT).size / 1024) + 'KB');
})().catch((e) => { console.error(e); process.exit(1); });
