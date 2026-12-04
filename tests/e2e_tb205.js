// 2.05 نظام التدريب — المرحلتان C وE في «زنها Pro»: مكتبة التمارين (من المحطة: wger + تصنيفات زنها) ومحرر برنامج التمرين والاعتماد والإصدارات.
// المحطة محلية في الذاكرة ببيانات اختبار مصطنعة بشكل wger (ليست بيانات حقيقية)، وطلبات wger.de للصور تُقطع عمداً لاختبار الواجهة البديلة.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const rec = (id, name, cat, mus, eq, o = {}) => Object.assign({ id, uuid: 'u' + id, category: { name: cat }, muscles: mus.map((m) => ({ id: m, name: 'M' + m, name_en: { 10: 'Quads', 4: 'Chest', 8: 'Glutes', 12: 'Lats' }[m] || 'M' + m, is_front: true })), muscles_secondary: [],
  equipment: eq.map((e) => ({ id: e, name: { 3: 'Dumbbell', 7: 'none (bodyweight exercise)', 1: 'Barbell', 12: 'Cable machine' }[e] })), license: { id: 2 }, license_author: 'author' + id, variation_group: o.vg || null, last_update_global: '2026-11-01',
  translations: [{ language: 2, name, description: '<p>Stand tall.</p><ol><li>Lower slowly</li><li>Drive up</li></ol>' }], images: o.img ? [{ image: 'https://wger.de/media/exercise-images/' + id + '/a.png', thumbnails: { small: 'https://wger.de/media/exercise-images/' + id + '/a.png.200x200_q85.png' }, is_main: true, license: 2, license_author: 'img@example.org' }] : [],
  videos: o.vid ? [{ video: 'https://wger.de/media/exercise-video/' + id + '/v.mp4', is_main: true, duration: '8', size: 1, width: 1, height: 1, license: 2, license_author: 'vid' }] : [] });
const SRC = [rec(203, 'Dumbbell Goblet Squat', 'Legs', [10, 8], [3], { img: 1, vid: 1, vg: 'sq' }), rec(371, 'Leg Press', 'Legs', [10], [12], { img: 1, vg: 'sq' }), rec(1801, 'Barbell Full Squat', 'Legs', [10], [1], { img: 1, vg: 'sq' }),
  rec(1551, 'Push-Up', 'Chest', [4], [7], { img: 1 }), rec(73, 'Bench Press', 'Chest', [4], [1], { img: 1 }), rec(475, 'Pull-ups', 'Back', [12], [7]), rec(984, 'Lunges', 'Legs', [10, 8], [7], { img: 1 })];
const ZEN = { x: { 203: { g: ['quads', 'glutes'], e: ['dumbbells'], p: ['home', 'gym'], t: ['strength'], l: 'beg', f: [], pp: ['general'], ez: [371], hd: [1801], v: 0, ar: 'قرفصاء الكأس بالدمبل' }, 371: { g: ['quads'], e: ['machines'], p: ['gym'], t: ['strength'], l: 'beg', f: ['جهاز يوجّه المسار'], pp: ['general'], ez: [], hd: [203], v: 0, ar: 'ضغط الأرجل' },
  1801: { g: ['quads'], e: [], p: ['gym'], t: ['strength'], l: 'adv', f: ['بار حر يحتاج تقنية'], pp: ['general'], ez: [203], hd: [], v: 0, ar: 'القرفصاء الكاملة بالبار' }, 1551: { g: ['chest'], e: ['noeq'], p: ['home'], t: ['strength'], l: 'beg', f: [], pp: ['general', 'home'], ez: [], hd: [], v: 1, ar: 'الضغط' },
  73: { g: ['chest'], e: [], p: ['gym'], t: ['strength'], l: 'int', f: [], pp: ['general'], ez: [1551], hd: [], v: 0, ar: 'ضغط البنش بالبار' }, 475: { g: ['back'], e: ['noeq'], p: ['gym'], t: ['strength'], l: 'int', f: [], pp: ['general'], ez: [], hd: [], v: 0 }, 984: { g: ['quads', 'glutes'], e: ['noeq'], p: ['home'], t: ['strength'], l: 'beg', f: [], pp: ['general'], ez: [], hd: [], v: 0, ar: 'الطعنات' } } };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs')), env = { DB: d1() };
  const fake = async (u) => { const q = new URL(u), off = +q.searchParams.get('offset'); return { ok: true, status: 200, headers: new Map(), json: async () => ({ count: SRC.length, next: null, results: off ? [] : SRC }) }; };
  await W.exSyncStep(env, { fetch: fake, page: 100 }); await W.exIndex(env.DB, 'wger'); W.exSetZen(ZEN);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  let wgerHits = 0; await ctx.route('https://wger.de/**', (r) => { wgerHits++; r.abort('internetdisconnected'); });
  await ctx.route('https://relay.test/**', async (rt) => { const r = await W.default.fetch(new Request(rt.request().url(), { method: rt.request().method() }), env); rt.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: Buffer.from(await r.arrayBuffer()) }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => { DPApp.S.settings.hx = Object.assign({}, DPApp.S.settings.hx, { relay: 'https://relay.test' }); DPApp.A.new('ex'); }); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.wdays = [0, 2]; DPApp.A.tab('wk'); }); await p.waitForSelector('main .tb205');
  assert(/لا برنامج تمرين بعد/.test(await p.textContent('main .tb205'))); assert.strictEqual(await p.locator('main .gym').count(), 1, 'بطاقة البرنامج القديمة (تحميل ملف) باقية');
  await p.click('main [data-a="tbStart"]'); const days = await p.$$eval('main .tbday .tbdh b', (x) => x.map((e) => e.textContent)); assert.deepStrictEqual(days, ['الأحد', 'الثلاثاء'], 'أيام التمرين من ملف العميل');
  assert(/مسودة — لا تصل العميل قبل الاعتماد/.test(await p.textContent('main .tb205'))); assert(await p.isDisabled('main [data-a="tbOk"]'), 'لا اعتماد ويوم بلا تمارين');
  ok('«خطة التمرين»: بطاقة «برنامج التمرين» فوق البطاقة القديمة، و«برنامج جديد» يفتح مسودة بأيام العميل، ولا اعتماد قبل إضافة تمارين');
  // المكتبة
  await p.click('main .tbday:nth-of-type(1) [data-a="tbLib"]'); await p.waitForSelector('.tblib .tbc');
  let names = await p.$$eval('.tblib .tbc b', (x) => x.map((e) => e.textContent)); assert(names.includes('قرفصاء الكأس بالدمبل') && !names.includes('Pull-ups'), 'فلتر «بصورة» افتراضي: ' + names);
  assert(/6 تمريناً/.test(await p.textContent('.tblib .tbcount')));
  await p.selectOption('.tblib [data-tbf="g"]', 'quads'); await p.waitForFunction(() => /^4 /.test(document.querySelector('.tblib .tbcount').textContent));
  await p.selectOption('.tblib [data-tbf="pl"]', 'home'); await p.waitForFunction(() => /^2 /.test(document.querySelector('.tblib .tbcount').textContent));
  await p.fill('#tbq', 'كأس'); await p.waitForFunction(() => /^1 /.test(document.querySelector('.tblib .tbcount').textContent)); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'tbq', 'البحث لا يفقد التركيز');
  assert(await p.locator('.tblib .tbc .tbb.un').count() >= 1, 'وسم «غير معتمد»'); await p.waitForTimeout(300); assert(await p.locator('.tblib .tbc .tbth.nf').count() >= 1, 'صورة لا تُحمَّل ← واجهة بديلة');
  ok('المكتبة من المحطة: بحث بالعربية (يبقى التركيز)، وفلاتر المجموعة والمكان، ووسم «غير معتمد»، وصورة wger غير متاحة ← شكل بديل بلا خطأ');
  await p.click('.tblib [data-a="tbDet"][data-v="203"]'); await p.waitForSelector('.tbdet h4'); const det = await p.textContent('.tbdet');
  assert(/قرفصاء الكأس بالدمبل/.test(det) && /Dumbbell Goblet Squat/.test(det) && /بدائل أسهل:.*ضغط الأرجل/.test(det) && /بدائل أصعب:.*القرفصاء الكاملة بالبار/.test(det), det);
  assert(/img — CC-BY-SA 4.0/.test(det) && !/@example/.test(det), 'المؤلف بلا البريد'); assert(/wger\.de/.test(det) && /ليست من wger/.test(det) && /غير معتمدة/.test(det)); assert.strictEqual(await p.getAttribute('.tbdet video', 'preload'), 'none');
  assert.strictEqual(await p.getAttribute('.tbdet .tbsrc a', 'rel'), 'noopener noreferrer');
  ok('تفاصيل التمرين: الاسمان، والعضلات والمعدات، ولماذا هذا المستوى، والبدائل الأسهل والأصعب، والفيديو لا يُحمَّل إلا عند التشغيل، والإسناد والترخيص (بلا بريد المؤلف) وأن التصنيف من «زنها» لا wger');
  await p.click('.tbdet [data-a="tbAdd"]'); await p.waitForSelector('main .tbex'); await p.waitForSelector('.tblib .tbc'); assert(/✓ مضاف/.test(await p.textContent('.tblib .tbc')), 'المكتبة تبقى مفتوحة للإضافة التالية وتعلّم المضاف'); await p.click('.tblib [data-a="tbClose"]'); assert.strictEqual(await p.locator('.tblib').count(), 0);
  // يوم ثانٍ + جرعات
  await p.fill('main [data-tbe="0|0|sets"]', '3'); await p.fill('main [data-tbe="0|0|reps"]', '10-12'); await p.fill('main [data-tbe="0|0|restS"]', '90'); await p.fill('main [data-tbe="0|0|int"]', '8 كجم'); await p.fill('main [data-tbe="0|0|note"]', 'انزل ببطء');
  await p.click('main .tbday:nth-of-type(1) [data-a="tbLib"]'); await p.waitForSelector('.tblib [data-a="tbAdd"][data-v="1551"]'); assert.strictEqual(await p.inputValue('#tbq'), '', 'كل فتح يبدأ نظيفاً'); await p.click('.tblib [data-a="tbAdd"][data-v="1551"]'); await p.waitForSelector('main .tbex:nth-child(2)'); await p.click('.tblib [data-a="tbClose"]');
  const ex2 = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).workDraft.days[0].ex[1]); assert.strictEqual(ex2.sets, 3); assert.strictEqual(ex2.reps, '10-12', 'يأخذ جرعة التمرين السابق لا رقماً مفترضاً');
  await p.click('main [data-a="tbUp"][data-v="0|1"]'); let order = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).workDraft.days[0].ex.map((e) => e.src)); assert.deepStrictEqual(order, ['wger:1551', 'wger:203']);
  await p.click('main [data-a="tbRep"][data-v="0|1"]'); await p.waitForSelector('.tbdet h4'); await p.click('.tbdet [data-a="tbDet"][data-v="371"]'); await p.waitForFunction(() => /ضغط الأرجل/.test((document.querySelector('.tbdet h4') || {}).textContent || '')); await p.click('.tbdet [data-a="tbAdd"]');
  const rep = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).workDraft.days[0].ex[1]); assert.strictEqual(rep.src, 'wger:371'); assert.strictEqual(rep.restS, 90); assert.strictEqual(rep.note, 'انزل ببطء', 'الاستبدال يحفظ الجرعة والملاحظة');
  ok('المحرر: إضافة، وجرعة (مجموعات، تكرارات، راحة، شدة، ملاحظة)، وترتيب، واستبدال من البدائل مع حفظ الجرعة، والتمرين الجديد يأخذ جرعة السابق بلا أرقام مفترضة');
  // اليوم الثاني فارغ ← خطأ واضح؛ حذفه يسمح بالاعتماد
  assert(/«الثلاثاء» بلا تمارين/.test(await p.textContent('main .tbfoot'))); await p.click('main [data-a="tbDay"][data-v="2"]'); await p.waitForFunction(() => !document.querySelector('main [data-a="tbOk"]').disabled);
  await p.selectOption('main [data-tbw="goal"]', 'fit'); await p.click('main [data-a="tbOk"]'); await p.waitForSelector('main [data-a="tbStart"]');
  let c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  assert(!c.workDraft && c.work.okAt && c.work.goal === 'fit'); const e0 = c.work.days[0].ex[0]; assert.strictEqual(e0.sr, '3×10-12'); assert(/ث|د/.test(c.work.days[1 - 1].ex[1].rest)); assert.deepStrictEqual(c.work.days[0].ex[1].cues, ['الشدة: 8 كجم', 'انزل ببطء']); assert.strictEqual(e0.src, 'wger:1551');
  assert(/اعتُمد/.test(await p.textContent('main .tb205')));
  ok('الاعتماد: البرنامج ينتقل من المسودة إلى c.work بالحقول التي يعرضها «زنها» الحالي (sr، rest، cues) مع مصدر كل تمرين، ولا يُرسَل تلقائياً');
  await p.click('main [data-a="tbStart"]'); await p.fill('main [data-tbw="title"]', 'برنامج الشهر الثاني'); await p.waitForTimeout(400); await p.click('main [data-a="tbOk"]'); await p.waitForSelector('main .tbvers');
  c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur)))); assert.strictEqual(c.workVers.length, 1); assert.strictEqual(c.work.title, 'برنامج الشهر الثاني'); assert.strictEqual(c.workVers[0].w.title, 'برنامج التمرين');
  await p.click('main .tbvers summary'); await p.click('main [data-a="tbVer"][data-v="0"]'); assert.strictEqual(await p.inputValue('main [data-tbw="title"]'), 'برنامج التمرين'); await p.click('main [data-a="tbDrop"]');
  c = await p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur)))); assert.strictEqual(c.work.title, 'برنامج الشهر الثاني', 'إلغاء المسودة لا يمس المعتمد');
  ok('الإصدارات: كل اعتماد يحفظ السابق، و«ابدأ منه كمسودة» يعيده للتحرير، و«إلغاء المسودة» لا يمس البرنامج المعتمد');
  // برنامج قديم محمَّل من ملف يبقى قابلاً للتحرير
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.work = { title: 'ملف قديم', days: [{ d: 1, kind: 'train', name: 'A', ex: [{ n: 'سكوات', sr: '4×8', rest: '2 د' }] }, { d: 3, kind: 'rest', ex: [] }] }; c.workVers = []; DPApp.A.tab('wk'); });
  await p.click('main [data-a="tbStart"]'); const lg = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).workDraft.days); assert.strictEqual(lg.length, 1); assert.strictEqual(lg[0].ex[0].sets, 4); assert.strictEqual(lg[0].ex[0].reps, '8'); assert.strictEqual(lg[0].ex[0].restS, 120);
  assert(!(await p.isDisabled('main [data-a="tbOk"]')), 'تمرين بلا مصدر wger مقبول'); await p.click('main [data-a="tbDrop"]');
  ok('التوافق: برنامج قديم (من ملف) يُفتح في المحرر بجرعته مقروءة من «4×8» و«2 د»، وبطاقة التحميل من ملف باقية');
  // الجوال
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('main [data-a="tbStart"]'); await p.click('main .tbday [data-a="tbLib"]'); await p.waitForSelector('.tblib .tbc');
  const ov = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.querySelector('.tblib .stcard').scrollWidth <= document.querySelector('.tblib .stcard').clientWidth + 1]); assert(ov[0] <= ov[1] + 1 && ov[2], JSON.stringify(ov));
  await p.keyboard.press('Escape'); assert.strictEqual(await p.locator('.tblib').count(), 0);
  ok('الجوال 390: المكتبة والمحرر بلا تمرير جانبي، وEsc يغلق المكتبة');
  assert(wgerHits > 0, 'الصور تُطلب من wger مباشرة'); assert.deepStrictEqual(errs, []); ok('لا أخطاء في الصفحة');
  await b.close(); console.log('\nنجح ' + n + ' اختبارات برنامج التمرين ومكتبة التمارين 2.05');
})().catch((e) => { console.error('✘', e); console.error(errs.join('\n')); process.exit(1); });
