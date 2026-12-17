// 3.16 «مطبخ الورقة» في نظام الحصص: يستخرج أطباق مطبخ الجرامات (src/grams3/kitchen.js) ويحوّل كل مكوّن من جرامات
// إلى حصص من أصناف نظام الحصص (tools/por316/map.js) بالسعرات المكافئة، مقرّبة لنص حصة، والأصناف المعدودة (بيضة، تفاحة) لحصة كاملة.
// الناتج: src/exchange/kitchen316_data.js (const PK). تشغيل: node tools/por316/dishes.js
const fs = require('fs'), vm = require('vm'), path = require('path'), Z = path.join(__dirname, '../..');
const src = (p) => fs.readFileSync(path.join(Z, 'src', p), 'utf8'), MAP = require('./map.js');
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(src('athlete.js').replace("typeof window !== 'undefined' ? window : globalThis", 'globalThis'), ctx);
ctx.D = JSON.parse(src('athlete.json')); ctx.boot = undefined; ctx.S = { stars: [], custom: {} };
vm.runInContext("const norm=s=>String(s).toLowerCase().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْ]/g,'').trim();", ctx);
vm.runInContext(src('grams3/kitchen.js') + '\n;globalThis.__k={K:createKitchen(Ath,D,ZK_MENU),film:zkFilm};', ctx);
const K = ctx.__k.K, AF = {}; ctx.D.foods.forEach((f) => { AF[f.id] = f; });
const PD = JSON.parse(src('data.json')), PF = {}; PD.foods.forEach((f) => { if (!f.deleted) PF[f.n] = f; });
const MEAS = /^(جم|مل|كوب|ملعقة كبيرة|ملعقة صغيرة)$/, whole = (f) => !MEAS.test(f.us) && f.st === 1 && f.upe > 0 && Math.abs(f.upe * 0.5 - Math.round(f.upe * 0.5)) > 1e-6;
const TY = { 'فطور': 'B', 'غداء': 'L', 'عشاء': 'D', 'سناك': 'S', 'تحلية': 'S', 'مشروب': 'S', 'سلطة': 'LD', 'شوربة': 'LD' };
const out = [], skip = {}; let seen = new Set();
K.db.filter((r) => !r.variant).forEach((r) => {
  const rows = [], free = []; let bad = '';
  r.rows.forEach((x) => {
    const a = AF[x.id]; if (!a) { bad = x.id; return; }
    if (!(x.id in MAP)) { bad = x.id; return; }
    const pn = MAP[x.id]; if (pn === null) { free.push(a.n.replace(/ (طازج|طازجة|نيء|أخضر)$/, '')); return; }
    const pf = PF[pn]; if (!pf) { bad = pn; return; }
    const kc = x.g * a.k / 100, per = PD.EX[pf.g][3]; let e = kc / per;
    e = whole(pf) ? Math.max(1, Math.round(e)) : Math.max(0.5, Math.round(e * 2) / 2);
    const same = rows.find((y) => y[0] === pn); if (same) same[1] += e; else rows.push([pn, e]);
  });
  if (bad) { skip[bad] = (skip[bad] || 0) + 1; return; }
  if (rows.length < 2) return;
  const key = r.title + '|' + rows.map((y) => y.join(':')).sort().join(); if (seen.has(key)) return; seen.add(key);
  const fl = ctx.__k.film(r), o = { t: r.title, c: r.country, y: TY[r.type] || 'S', k: r.type, m: r.time, p: r.price, d: r.method, r: rows };
  if (free.length) o.f = Array.from(new Set(free));      // التتبيلة والخضرة الحرة بأسماء كتالوج الجرامات
  if (fl && /^[-_A-Za-z0-9]{11}$/.test(fl.id)) { o.v = fl.id; o.vc = String(fl.channel || '').slice(0, 60); }
  out.push(o);
});
// مضغوط: جدول أسماء الأصناف مرة واحدة، والمكوّنات أرقام [ترتيب الاسم، الحصص×2]؛ kitchen316.js بيفكّه وقت الفتح
const names = [], ni = {}, id = (n) => (ni[n] != null ? ni[n] : (ni[n] = names.push(n) - 1));
const packed = out.map((o) => [o.t, o.c, o.y, o.k, o.m, o.p, o.d, o.r.flatMap((r) => [id(r[0]), Math.round(r[1] * 2)]), (o.f || []).map(id), o.v || '', o.vc || '']);
const js = '// مولّد آليًا من tools/por316/dishes.js — لا تعدّله يدويًا. أطباق «مطبخ الورقة» محوّلة لحصص (' + out.length + ' طبق)\nconst PKZ=' + JSON.stringify({ n: names, k: packed }).replace(/</g, '\\u003c') + ';\n';
fs.writeFileSync(path.join(Z, 'src/exchange/kitchen316_data.js'), js);
console.log('dishes', out.length, 'with video', out.filter((o) => o.v).length, 'bytes', js.length, 'skipped by', JSON.stringify(skip));
const ty = {}; out.forEach((o) => { ty[o.k] = (ty[o.k] || 0) + 1; }); console.log(ty);
