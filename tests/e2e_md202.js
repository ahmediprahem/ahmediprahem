// 2.02 «الوسائط» (البند 6): «صور الوجبات» صار «الوسائط» بأربعة تبويبات (قبل وبعد، الوجبات، InBody، التحاليل) من صور «زنها» نفسها،
// وصور القياس الأسبوعي وقبل وبعد خرجت من «الحضور» إلى رابط، وتنبيه «صورة تقدم جديدة» يفتح «قبل وبعد»
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'سارة'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate((IMG) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), t = Date.parse('2026-11-01T12:00');
    Object.assign(c, { sex: 'أنثى', age: 30, weight: 80, height: 165 });
    c.hx = { id: 'x', logs: {}, weights: [], checks: [{ ts: t, w: 80, waist: 90 }], photos: [{ id: 'p1', slot: 'الغداء', img: IMG, ts: t }], wkimgs: [{ id: 'i1', kind: 'inb', img: IMG, ts: t }, { id: 'i2', kind: 'lab', img: IMG, ts: t }, { id: 'i3', kind: 'lab', img: IMG, ts: t + 864e5 }], bodies: [{ id: 'b1', ts: t, img: IMG }, { id: 'b2', ts: t + 30 * 864e5, img: IMG, pub: true }], bdNew: 1 }; }, IMG);
  await p.evaluate(() => DPApp.A.tab('ph')); await p.waitForTimeout(250);
  const nav = (await p.$$eval('main .cftabs, main .cfseg:not(.mdseg)', (x) => x.map((e) => e.textContent).join('|'))); assert(/الوسائط/.test(nav) && !/صور الوجبات/.test(nav), nav);
  const seg = await p.$$eval('main .mdseg > button', (x) => x.map((e) => [e.dataset.v, e.textContent.trim()])); assert.deepStrictEqual(seg.map((s) => s[0]), ['body', 'meal', 'inb', 'lab']); assert(/التحاليل\s*2/.test(seg[3][1]), seg[3][1]);
  ok('«الوسائط» بدل «صور الوجبات»: أربعة تبويبات بعدد صور كل منها');
  assert.strictEqual(await p.getAttribute('main .mdseg [data-v="body"]', 'aria-selected'), 'true'); assert.strictEqual(await p.locator('main .mdba figure').count(), 2); assert(/يوافق على نشر/.test(await p.textContent('main .mdcard')));
  assert.strictEqual(await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx.bdNew), 0); ok('صورة تقدّم جديدة تفتح «قبل وبعد» (البداية والآن وحالة الموافقة) ويُصفَّر عدّادها');
  await p.click('main .mdseg [data-v="meal"]'); assert(await p.$('main .phcard figure img')); await p.click('main .mdseg [data-v="inb"]'); assert.strictEqual(await p.locator('main .mdgrid figure').count(), 1);
  await p.click('main .mdseg [data-v="lab"]'); assert.strictEqual(await p.locator('main .mdgrid figure').count(), 2); await p.click('main .mdgrid img >> nth=0'); await p.waitForSelector('.cizoom img'); await p.click('.cizoom');
  ok('الوجبات (مع التعليق كما كان) وInBody والتحاليل: كل نوع في تبويبه، والصورة تُكبَّر');
  await p.evaluate(() => DPApp.A.tab('ci')); await p.waitForTimeout(250); assert.strictEqual(await p.locator('main .ciimgs, main .cibd').count(), 0); assert(/في «الوسائط»/.test(await p.textContent('main .cfbody')));
  await p.click('main [data-a="mdOpen"][data-v="body"]'); await p.waitForTimeout(200); assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'ph'); assert.strictEqual(await p.getAttribute('main .mdseg [data-v="body"]', 'aria-selected'), 'true');
  ok('«الحضور» بلا صور (رابط إلى «الوسائط» يفتح التبويب المناسب)');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات «الوسائط» 2.02'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
