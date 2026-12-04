// 1.98 القياسات لكل عميل (طلب المالك): تبدأ بالأربعة المهمة، ＋ يضيف في الأعلى، − يخفي (والبيانات باقية)، القراءة الجديدة تعيد البطاقة، و«قياس جديد» بمدى يعتمده الأخصائي
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 950 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const mk = async (nm) => { await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', nm); await p.press('[data-f="name"]', 'Tab');
    await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 35, weight: 80, height: 160, goal: DATA.settings.goals[1][0], activity: DATA.settings.activity[1][0] }); DPApp.A.tab('ov'); }); await p.waitForSelector('main .mxgrid'); };
  const cards = () => p.evaluate(() => [...document.querySelectorAll('main .mxgrid .mxc')].map((e) => e.dataset.v));
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  const rec = async (k, v) => { await p.evaluate((k) => DPApp.A.mxOpen(k), k); await p.waitForSelector('#mx_v', { state: 'attached' }); if (!(await p.isVisible('#mx_v'))) await p.click('[data-a="mxAdd"]'); await p.fill('#mx_v', String(v)); await p.click('[data-a="mxSave"]'); await p.evaluate(() => DPApp.A.mxBack()); await p.waitForSelector('main .mxgrid'); };
  await mk('ليلى');
  assert.deepStrictEqual(await cards(), ['w', 'bmi', 'bf', 'mm']); assert.strictEqual(await p.locator('main .mxadd').count(), 0, 'لا بطاقة «أضف قياساً» مكررة');
  ok('البداية: الوزن ومؤشر الكتلة ونسبة الدهون والكتلة العضلية فقط، وزرّا ＋ و− في رأس القسم');
  await p.click('main .mxpm[data-v="add"]'); await p.waitForSelector('.mxmenu #mx_q'); await p.fill('#mx_q', 'ldl'); assert.strictEqual(await p.locator('.mxmenu .mxopt:not([hidden]) [data-v="ldl"]').count(), 1);
  assert.strictEqual(await p.locator('.mxmenu [data-a="mxPin"][data-v="w"]').count(), 0, 'المعروض لا يُعرض للإضافة'); await p.click('.mxmenu [data-v="ldl"]'); await p.waitForTimeout(100);
  assert.strictEqual((await cards())[0], 'ldl'); assert.strictEqual(await p.locator('.mxmenu').count(), 0); ok('＋ قائمة منسدلة ببحث، والمختار يظهر في الأعلى');
  await p.click('main .mxpm[data-v="rm"]'); await p.click('.mxmenu [data-a="mxHide"][data-v="bf"]'); await p.waitForTimeout(100); assert(!(await cards()).includes('bf'));
  await rec('bf', 31); assert.strictEqual((await cards())[0], 'bf', 'قراءة جديدة تعيد البطاقة في الأعلى'); ok('− يخفي البطاقة، والقراءة الجديدة تعيدها في الأعلى (البيانات لا تُحذف)');
  await rec('hba1c', 6.8); assert.strictEqual((await cards())[0], 'hba1c'); ok('تحليل يُسجَّل للعميل يُضاف تلقائياً في الأعلى (القائمة تتعدل مع بيانات العميل)');
  await p.click('main .mxpm[data-v="add"]'); await p.click('.mxmenu .mxnewb'); await p.waitForSelector('#mxn_q'); assert.strictEqual(await p.locator('[data-a="mxRef"]').count(), 0, 'بلا ربط بالمحطة: لا بحث بالذكاء الاصطناعي، والكتابة اليدوية متاحة');
  await p.fill('#mxn_q', 'الأميليز'); await p.fill('#mxn_u', 'وحدة/لتر'); await p.fill('#mxn_lo', '900'); await p.fill('#mxn_hi', '200'); await p.click('[data-a="mxNewOk"]'); assert(await p.isVisible('#mxn_q'), 'مدى مقلوب يُرفض');
  await p.fill('#mxn_lo', '200'); await p.fill('#mxn_hi', '900'); await p.click('[data-a="mxNewOk"]'); await p.waitForTimeout(150);
  let c = await C(), k = Object.keys(c.mxDefs || {})[0]; assert(/^x_/.test(k)); assert.deepStrictEqual([c.mxDefs[k].n, c.mxDefs[k].lo, c.mxDefs[k].hi, c.mxDefs[k].src], ['الأميليز', 200, 900, 'manual']); assert.strictEqual((await cards())[0], k);
  await rec(k, 150); assert(/أقل من الطبيعي/.test(await p.textContent('main .mxgrid .mxc[data-v="' + k + '"]'))); ok('«قياس جديد»: اسم ووحدة ومدى يعتمده الأخصائي (المقلوب يُرفض)، يظهر في الأعلى ويُقيَّم (150 ← أقل من الطبيعي)');
  await p.evaluate(() => DPApp.A.tab('med')); await p.waitForTimeout(150); assert(/الأميليز/.test(await p.textContent('main')), 'القياس المضاف في «القياسات والتحاليل»');
  await p.evaluate(() => DPApp.A.tab('ov')); await p.click('main .mxpm[data-v="add"]'); await p.click('.mxmenu .mxnewb'); await p.fill('#mxn_q', 'فيتامين B12'); await p.click('[data-a="mxNewOk"]'); await p.waitForTimeout(150);
  c = await C(); assert.strictEqual(Object.keys(c.mxDefs).length, 1, 'لا تكرار لتحليل موجود'); assert.strictEqual((await cards())[0], 'b12'); ok('اسم موجود في القائمة («فيتامين B12») لا يُكرَّر: تُضاف بطاقته الأصلية');
  await mk('هند'); assert.deepStrictEqual(await cards(), ['w', 'bmi', 'bf', 'mm'], 'كل عميل بقائمته'); await p.click('main .mxpm[data-v="add"]'); assert.strictEqual(await p.locator('.mxmenu [data-g="custom"] [data-v="' + k + '"]').count(), 1);
  await p.click('.mxmenu [data-v="' + k + '"]'); c = await C(); assert(c.mxDefs && c.mxDefs[k], 'التعريف يُنسخ لملف العميل الثاني'); ok('كل عميل بقائمته، والقياس المضاف متاح لبقية العملاء ويُنسخ تعريفه لملفهم');
  await p.click('main .mxpm[data-v="add"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(100); assert.strictEqual(await p.locator('.mxmenu').count(), 0); ok('Esc يغلق القائمة');
  // عمود المعلومات: مطوي افتراضياً بنفس الشكل في كل التبويبات، ويُفتح عند الحاجة ويبقى كما تركه
  for (const t of ['ov', 'client', 'plan', 'med']) { await p.evaluate((t) => DPApp.A.tab(t), t); await p.waitForTimeout(120); assert.deepStrictEqual(await p.evaluate(() => [!!document.querySelector('main .cfrail'), !!document.querySelector('main .cfwb > .cfside')]), [true, false], t); }
  await p.click('main .cfrailb'); for (const t of ['client', 'plan', 'ov']) { await p.evaluate((t) => DPApp.A.tab(t), t); await p.waitForTimeout(120); assert(await p.$('main .cfwb > .cfside .cfname'), 'مفتوح في ' + t); }
  assert.strictEqual(await p.locator('main .mxov .mxfs').count(), 0, 'الحالة العامة في العمود حين يُفتح'); await p.click('main .cfsidex'); await p.waitForSelector('main .cfrail'); assert.strictEqual(await p.locator('main .mxov .mxfs').count(), 1, 'وفي «نظرة عامة» حين يُطوى');
  ok('عمود المعلومات: شريط مطوي ثابت في كل التبويبات (لا يظهر ويختفي)، يُفتح بزر ويبقى مفتوحاً عند التنقّل، و«اطوِ» يعيده');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await b.close(); console.log('\nنجح', n, 'اختبارات القياسات لكل عميل 1.98');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
