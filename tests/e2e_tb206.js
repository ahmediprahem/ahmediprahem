// 2.06 نظام التدريب — المرحلة D في «زنها Pro»: محرك القواعد (معدات، مكان، مستوى، توازن، أيام متتالية، وقت، حالات صحية، جرعات مسودة) والمخطِّط الذكي (tplan مُحاكى) والإكمال بالقواعد.
// المحطة محلية في الذاكرة ببيانات اختبار مصطنعة بشكل wger (ليست بيانات حقيقية)؛ طلب المساعد الذكي مُحاكى، وصور wger.de تُقطع.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const rec = (id, name, cat, mus, eq) => ({ id, uuid: 'u' + id, category: { name: cat }, muscles: mus.map((m) => ({ id: m, name: 'M' + m, name_en: 'M' + m, is_front: true })), muscles_secondary: [], equipment: eq.map((e) => ({ id: e, name: 'E' + e })), license: { id: 2 }, license_author: 'a' + id, variation_group: null, last_update_global: '2026-11-01',
  translations: [{ language: 2, name, description: '<p>x</p>' }], images: [{ image: 'https://wger.de/media/exercise-images/' + id + '/a.png', thumbnails: { small: 'https://wger.de/media/exercise-images/' + id + '/s.png' }, is_main: true, license: 2, license_author: 'i' }], videos: [] });
const SRC = [rec(203, 'Dumbbell Goblet Squat', 'Legs', [10, 8], [3]), rec(984, 'Lunges', 'Legs', [10, 8], [7]), rec(1801, 'Barbell Full Squat', 'Legs', [10], [1]), rec(1551, 'Push-Up', 'Chest', [4], [7]), rec(810, 'Dumbbell Row', 'Back', [12], [3]), rec(91, 'Crunches', 'Abs', [6], [7]), rec(371, 'Leg Press', 'Legs', [10], [12])];
const Z = (g, e, p, l, o) => Object.assign({ g, e, p, t: ['strength'], l, f: [], pp: ['general'], ez: [], hd: [], v: 0 }, o || {});
const ZEN = { x: { 203: Z(['quads', 'glutes'], ['dumbbells'], ['home', 'gym'], 'beg', { ar: 'قرفصاء الكأس بالدمبل', ez: [984] }), 984: Z(['quads', 'glutes'], ['noeq'], ['home'], 'beg', { ar: 'الطعنات', hd: [203] }), 1801: Z(['quads'], [], ['gym'], 'adv', { ar: 'القرفصاء الكاملة بالبار' }),
  1551: Z(['chest'], ['noeq'], ['home'], 'beg', { ar: 'الضغط', v: 1 }), 810: Z(['back'], ['dumbbells'], ['home', 'gym'], 'beg', { ar: 'التجديف بالدمبل' }), 91: Z(['core'], ['noeq'], ['home'], 'beg', { ar: 'الطحن' }), 371: Z(['quads'], ['machines'], ['gym'], 'beg', { ar: 'ضغط الأرجل' }) } };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs')), env = { DB: d1() };
  const fake = async () => ({ ok: true, status: 200, headers: new Map(), json: async () => ({ count: SRC.length, next: null, results: SRC }) });
  await W.exSyncStep(env, { fetch: fake, page: 100 }); await W.exIndex(env.DB, 'wger'); W.exSetZen(ZEN);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await ctx.route('https://wger.de/**', (r) => r.abort('internetdisconnected'));
  const aiReqs = []; let aiMode = 'ok';
  await ctx.route('https://relay.test/**', async (rt) => {
    const q = rt.request(); if (q.method() === 'POST' && /\/v1\/ai\/food$/.test(q.url())) {
      const body = JSON.parse(q.postData() || '{}'); aiReqs.push({ body, auth: q.headers().authorization || '' });
      if (aiMode === 'down') return rt.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'المساعد الذكي غير مفعّل بعد' }) });
      const days = body.days.map((d) => ({ d: d.d, name: 'حصة المساعد', picks: d.slots.map((s, i) => ({ key: s.key, id: i === 0 ? 'wger:99999' : s.opts[s.opts.length - 1].id, why: 'اختيار مناسب للمبتدئ في البيت' })) }));
      return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', days }) });
    }
    const r = await W.default.fetch(new Request(q.url(), { method: q.method() }), env); rt.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: Buffer.from(await r.arrayBuffer()) });
  });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(async () => { DPApp.S.settings.hx = Object.assign({}, DPApp.S.settings.hx, { relay: 'https://relay.test' }); const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); DPApp.HXA.st().st.ident = { id: 'TestIdent0123456789abc', sig: await crypto.subtle.exportKey('jwk', k.privateKey) }; DPApp.A.new('ex'); });
  await p.fill('[data-f="name"]', 'منى الاختبار'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.wdays = [0, 2]; c.conditions = ['ضغط مرتفع']; DPApp.A.tab('wk'); }); await p.waitForSelector('main .tb205');
  await p.click('main [data-a="tbStart"]'); await p.waitForSelector('main #tbgen');
  // 1) المخطِّط يحتاج الهدف والمستوى والمكان
  await p.click('main [data-a="tbGen"]'); await p.waitForSelector('.toast'); assert(/اختر الهدف والمستوى والمكان أولاً/.test(await p.textContent('body'))); assert.strictEqual(aiReqs.length, 0);
  await p.selectOption('main [data-tbw="goal"]', 'fit'); await p.selectOption('main [data-tbw="lvl"]', 'beg'); await p.selectOption('main [data-tbw="place"]', 'home'); await p.check('main [data-tbeq="dumbbells"]'); await p.check('main [data-tbeq="noeq"]');
  await p.fill('main [data-tbw="min"]', '40'); await p.waitForTimeout(500);
  // 2) المسار الذكي: مرشّحون حقيقيون، ومعرّف مخترع يُستبدل بالقواعد، ولا جرعات، ومُجهّل
  await p.click('main [data-a="tbGen"]'); await p.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.workDraft && c.workDraft.days.every((d) => d.ex.length); }, null, { timeout: 15000 });
  let c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  assert.strictEqual(aiReqs.length, 1); const rq = aiReqs[0], js = JSON.stringify(rq.body); assert.strictEqual(rq.body.mode, 'tplan'); assert(/^Hissa id=/.test(rq.auth), 'طلب موقَّع من الأخصائي');
  assert(!/منى|ضغط مرتفع/.test(js), 'بلا اسم ولا حالة صحية: ' + js.slice(0, 200)); assert.deepStrictEqual(rq.body.prof, { goal: 'fit', lvl: 'beg', place: 'home', eqp: ['dumbbells', 'noeq'] });
  const ids = rq.body.days.flatMap((d) => d.slots.flatMap((s) => s.opts.map((o) => o.id))); assert(ids.length && !ids.includes('wger:1801') && !ids.includes('wger:371'), 'المرشّحون بلا متقدم ولا جيم: ' + ids);
  const all = c.workDraft.days.flatMap((d) => d.ex); assert(all.every((e) => /^wger:\d+$/.test(e.src) && e.src !== 'wger:99999'), 'لا معرّف مخترع'); assert(all.some((e) => e.by === 'ai') && all.some((e) => e.by === 'rules'), 'مزيج المساعد والقواعد');
  assert(all.every((e) => e.sets == null && !e.reps && e.restS == null), 'لا جرعات تلقائية'); assert(c.workDraft.days.every((d) => d.name === 'حصة المساعد')); assert(!c.work, 'لا اعتماد تلقائي');
  assert(all.every((e) => Array.isArray(e.ze) && Array.isArray(e.zp))); const t1 = await p.textContent('main .tb205'); assert(/اقتراح المساعد/.test(t1) && /اقتراح القواعد/.test(t1) && /لماذا؟/.test(t1));
  ok('«✨ اقترح برنامجاً»: طلب tplan موقَّع ومُجهّل (بلا اسم ولا حالة صحية) بمرشّحين حقيقيين مفلترين بالمستوى والمكان والمعدات؛ المعرّف المخترع يُستبدل بالقواعد؛ «لماذا؟» تحت كل تمرين؛ بلا جرعات ولا اعتماد تلقائي');
  // 3) محرك القواعد: الحالة الصحية تمنع الاعتماد حتى تأكيد المراجعة؛ والجرعات خارج المسودة معلومة فقط
  let rk = await p.textContent('main #tbrk'); assert(/حالات صحية مسجّلة \(ضغط مرتفع\)/.test(rk)); assert(/دفع \d+ • سحب \d+ • أرجل \d+ • جذع \d+/.test(rk)); assert(/مسودة من ACSM/.test(rk));
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.workDraft.days.forEach((d) => d.ex.forEach((e) => { e.sets = 3; e.reps = '10-12'; e.restS = 60; })); DPApp.A.tab('wk'); });
  assert(await p.isDisabled('main [data-a="tbOk"]'), 'الحالة الصحية تمنع الاعتماد');
  await p.fill('main [data-tbe="0|0|reps"]', '30'); await p.waitForTimeout(700); rk = await p.textContent('main #tbrk'); assert(/التكرارات 30، والنطاق 8–15 \(نطاق مسودة ACSM غير معتمد\)/.test(rk), rk); assert(await p.locator('main #tbrk li.in').count() >= 1);
  await p.check('main [data-tbha]'); await p.waitForFunction(() => !document.querySelector('main [data-a="tbOk"]').disabled); ok('محرك القواعد: حالة صحية مسجّلة تمنع الاعتماد حتى «راجعت البرنامج مع حالات العميل»؛ والجرعة خارج نطاق ACSM تظهر معلومة موسومة «مسودة غير معتمدة» ولا تمنع');
  // 4) قواعد المعدات والمكان والمستوى والتوازن والأيام المتتالية والوقت
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), w = c.workDraft, mk = (src, g, zl, ze, zp) => ({ n: src, src, g, zl, ze, zp, za: 1, sets: 6, reps: '10', restS: 120 });
    w.days = [{ d: 0, kind: 'train', name: 'A', ex: [mk('wger:1801', 'quads', 'adv', [], ['gym']), mk('wger:371', 'quads', 'beg', ['machines'], ['gym']), mk('wger:203', 'quads', 'beg', ['dumbbells'], ['home', 'gym']), mk('wger:984', 'quads', 'beg', ['noeq'], ['home'])] },
      { d: 1, kind: 'train', name: 'B', ex: [mk('wger:203', 'quads', 'beg', ['dumbbells'], ['home']), mk('wger:984', 'quads', 'beg', ['noeq'], ['home'])] }]; w.min = '20'; DPApp.A.tab('wk'); });
  rk = await p.textContent('main #tbrk');
  [/«wger:1801» \(الأحد\): مستواه «متقدم» أعلى من مستوى البرنامج/, /«wger:1801» \(الأحد\): لا يناسب مكان التمرين \(البيت\)/, /«wger:371» \(الأحد\): يحتاج أجهزة، وليست ضمن المعدات المتاحة/, /الأسبوع بلا تمارين الدفع .* ولا السحب/, /«الأمامية» بتمرينين أو أكثر في يومين متتاليين \(الأحد والإثنين\)/, /«الأحد»: الحصة تحتاج نحو \d+ دقيقة \(تقدير تقريبي\) وتتجاوز 20 دقيقة/]
    .forEach((re) => assert(re.test(rk), re + '\n' + rk));
  assert(!(await p.isDisabled('main [data-a="tbOk"]')), 'التنبيهات لا تمنع الاعتماد'); ok('القواعد: معدات غير متاحة، ومكان غير مناسب، ومستوى أعلى، وأسبوع بلا دفع ولا سحب، ونفس العضلة في يومين متتاليين، وحصة أطول من مدتها — تنبيهات لا تمنع');
  // 5) المساعد غير متاح ← اقتراح بالقواعد؛ و«أعد توليد هذه الحصة» يغيّر يوماً واحداً
  aiMode = 'down'; await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.workDraft.days = [{ d: 0, kind: 'train', name: '', ex: [] }, { d: 2, kind: 'train', name: 'ثابت', ex: [{ n: 'سكوات', sets: 3, reps: '8' }] }]; DPApp.A.tab('wk'); });
  await p.click('main [data-a="tbGenD"][data-v="0"]'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).workDraft.days[0].ex.length > 0, null, { timeout: 15000 });
  c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  assert(c.workDraft.days[0].ex.every((e) => e.by === 'rules' && /^قواعد: /.test(e.why))); assert.strictEqual(c.workDraft.days[0].name, 'الجسم كاملاً'); assert.deepStrictEqual(c.workDraft.days[1].ex.map((e) => e.n), ['سكوات'], 'اليوم الآخر لم يتغير');
  assert(new Set(c.workDraft.days[0].ex.map((e) => e.src)).size === c.workDraft.days[0].ex.length, 'بلا تكرار في الحصة'); assert(/المساعد الذكي غير متاح/.test(await p.textContent('body')));
  ok('المساعد غير متاح ← اقتراح كامل بالقواعد (بلا تكرار في الحصة)، و«↻ أعد توليد هذه الحصة» لا يمس الأيام الأخرى');
  // 6) الاعتماد يبقى يدوياً ويمر بالفحص
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.workDraft.days.forEach((d) => d.ex.forEach((e) => { e.sets = 3; e.reps = '10'; })); c.workDraft.hAck = true; DPApp.A.tab('wk'); });
  await p.click('main [data-a="tbOk"]'); await p.waitForSelector('main [data-a="tbStart"]'); c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  assert(c.work && c.work.okAt && c.work.days[0].ex[0].sr === '3×10' && c.work.days[0].ex[0].why); ok('الاعتماد يدوي ويحفظ «لماذا؟» ومصدر الاقتراح مع الحقول التي يعرضها «زنها»');
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('main [data-a="tbStart"]'); const ov = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); assert(ov[0] <= ov[1] + 1, JSON.stringify(ov)); ok('الجوال 390: لوحة القواعد والمخطِّط بلا تمرير جانبي');
  assert.deepStrictEqual(errs, []); ok('لا أخطاء في الصفحة');
  await b.close(); console.log('\nنجح ' + n + ' اختبارات محرك القواعد ومخطِّط التمرين 2.06');
})().catch((e) => { console.error('✘', e); console.error(errs.join('\n')); process.exit(1); });
