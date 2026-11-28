// 1.84 (ر6) تجربة المخطِّط على النماذج الحقيقية — المعاينة فقط (bench بسرّ AI_BENCH من متغير بيئة)
// الاستعمال: BENCH_KEY=… node tests/bench_plan.js [goss|gl|groq]  (المتصفح يصل المحطة مباشرة)
'use strict';
const { fileUrl } = require('./_tmp.js'), { chromium } = require('playwright'), path = require('path'), login = require('./auth_helper');
const URL = process.env.RELAY || 'https://hissati-preview.ah6171317.workers.dev', KEY = process.env.BENCH_KEY, PROV = process.argv[2] || 'goss'; if (!KEY) { console.log('BENCH_KEY مطلوب'); process.exit(1); }
const P = [[78, 162, 'أنثى', 1, 4, [], 'نوّع له وجبات عربية بسيطة'], [95, 180, 'ذكر', 0, 5, ['حساسية الحليب (بروتين الحليب)'], 'بروتين عالٍ ومتنوع'], [62, 158, 'أنثى', 1, 3, ['لا آكل اللحوم (نباتي)'], 'أي شيء خفيف وسهل']];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext()).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e))); await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const all = [];
  for (const [w, h, sex, gi, meals, al, notes] of P) {
    await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'تجربة'); await p.press('[data-f="name"]', 'Tab');
    const r = await p.evaluate(async ([w, h, sex, gi, meals, al, notes, URL, KEY, PROV]) => {
      const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex, age: 33, weight: w, height: h, goal: DATA.settings.goals[gi][0], activity: DATA.settings.activity[1][0], meals, allergens: al }); DPApp.A.gen(); DPApp.A.genOpen(4); DPApp.A.ai176(); c.ai176.notes = notes;
      const c2 = Object.assign({}, c, { ai176: Object.assign({}, c.ai176, { parsed: { ok: 1, res: { meals: [], avoid: [], prefer: [], understood: [] } } }) }), V = S179.apply(c2), X = P184.ctx(c); S179.prev = V; V.base = JSON.parse(JSON.stringify(V.plan.days)); const baseErr = Math.max(...V.rep.map((o) => o.errK));
      const T = [], ms = []; let prov = {};
      const run = async (d, fb) => { const list = []; V.rep[d].meals.forEach((r, i) => { if (r.st === 'none' || r.planned) list.push({ d, i, r, gi: V.rep[d].gi }); }); V.plan.days[d] = JSON.parse(JSON.stringify(V.base[d]));
        const req = P184.req(c, V, d, list, X, fb); const t0 = performance.now(); const res = await fetch(URL + '/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ demo: 1, bench: KEY, nocache: 1, mode: 'plan', meals: req, likes: [], feedback: fb || [] }, PROV === 'auto' ? {} : { prov: PROV })) }); const j = await res.json().catch(() => ({}));
        ms.push(Math.round(performance.now() - t0)); if (!j.ok) { T.push('day ' + d + ': ' + (j.error || j.reason || res.status)); return; } prov[j.prov] = (prov[j.prov] || 0) + 1; P184.apply(c, V, d, j, X); await new Promise((s) => setTimeout(s, 2500)); };
      for (let d = 0; d < 7; d++) await run(d);
      let rv = P184.review(c, V, X, [0, 1, 2, 3, 4, 5, 6]), rounds = 0; const rv0 = Object.keys(rv).length;
      while (Object.keys(rv).length && rounds < 2) { for (const d of Object.keys(rv).map(Number)) await run(d, rv[d]); rv = P184.review(c, V, X, Object.keys(rv).map(Number)); rounds++; }
      P184.fix(c, V, X, [0, 1, 2, 3, 4, 5, 6]); rv = P184.review(c, V, X, [0, 1, 2, 3, 4, 5, 6]);
      const names = [...new Set(V.rep.flatMap((o) => o.meals.filter((r) => r.planned).map((r) => r.name)))], vari = names.map((nm) => { const mains = V.rep.map((o) => { const r = o.meals.find((x) => x.name === nm); return r && P184.main(null, r.foods); }).filter(Boolean); let rep = 0; for (let i = 1; i < mains.length; i++) if (mains[i] === mains[i - 1]) rep++; return { nm, distinct: new Set(mains).size, n: mains.length, rep, ex: mains.slice(0, 7) }; });
      const allergenHit = V.plan.days.some((dy) => dy.slots.some((s) => s.lines.some((l) => { const f = DPEngine.byName(DATA)[l.name]; return f && !X.cx.ok(f); })));
      const why = V.rep.flatMap((o) => o.meals.filter((r) => r.planned).map((r) => r.why)).slice(0, 4);
      return { kcal: Math.round(V.T.kcal), baseErr, maxErr: Math.max(...V.rep.map((o) => o.errK)), firstReview: rv0, rounds, left: Object.keys(rv).length, allergenHit, prov, avgMs: Math.round(ms.reduce((a, x) => a + x, 0) / ms.length), fails: T, vari, why, warn: V.rep.reduce((a, o) => a + o.meals.filter((r) => r.st === 'warn').length, 0), warnWhy: [...new Set(V.rep.flatMap((o) => o.meals.filter((r) => r.st === 'warn').flatMap((r) => r.notes.filter((x) => x.charAt(0) !== 'ℹ').map((x) => x.replace(/«[^»]*»/g, '«…»')))))].slice(0, 6) };
    }, [w, h, sex, gi, meals, al, notes, URL, KEY, PROV]);
    console.log(JSON.stringify(Object.assign({ client: w + 'kg/' + meals + 'm/' + (al[0] || '-') }, r))); all.push(r);
  }
  console.log('errs', errs.length); await b.close();
})();
