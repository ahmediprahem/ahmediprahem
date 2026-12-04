// 2.03 «الإصدارات» (البند 7): الخطط المرسلة إلى «زنها» بشارتها والتزام العميل أثناء كل منها (مع «فتح»)،
// و«الالتزام أسبوعاً بأسبوع» (السبت–الجمعة) بـ«التفاصيل» من تسجيل «زنها» فقط، والأسبوع بلا تسجيل «لا بيانات»
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'سارة'); await p.press('[data-f="name"]', 'Tab');
  const W = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), t = new Date(); t.setHours(12, 0, 0, 0);
    const ws = new Date(t.getTime() - ((t.getDay() + 1) % 7) * 864e5), K = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), at = (i) => new Date(ws.getTime() + i * 864e5);
    Object.assign(c, { sex: 'أنثى', age: 30, weight: 70, height: 165 });
    const L = {}; L[K(t)] = { n: 10, done: 7 }; L[K(at(-7))] = { n: 5, done: 5, water: 8, h: { sleep: 7, sugar: 1 }, off: { sweets: 1 } }; L[K(at(-6))] = { n: 5, done: 5, water: 8, h: { sleep: 7 } }; L[K(at(-5))] = { n: 5, done: 5, water: 8, h: { sleep: 7 } }; L[K(at(-21))] = { n: 4, done: 2 };
    c.hx = { id: 'x', logs: L, weights: [] };
    DPApp.S.versions = [{ id: 3, code: c.code, kind: 'arch', at: at(-3).getTime(), why: ['manual'], kcal: 1600, days: 1 }, { id: 2, code: c.code, kind: 'arch', at: at(-6).getTime() - 3600e3, why: ['send', 'print'], kcal: 1500, days: 1 }, { id: 1, code: c.code, kind: 'arch', at: at(-21).getTime() - 3600e3, why: ['send'], kcal: 1700, days: 1 }];
    DPApp.A.tab('ver'); return { s1: at(-21).getTime() - 3600e3, s2: at(-6).getTime() - 3600e3 }; });
  await p.waitForTimeout(250);
  const tags = await p.$$eval('main .ar170r', (x) => x.map((e) => (e.querySelector('.v203tag') || {}).textContent || ''));
  assert.strictEqual(tags.length, 3); assert.strictEqual(tags[0], ''); assert(/أُرسلت إلى «زنها»/.test(tags[1]) && /الالتزام أثناءها 85%/.test(tags[1]), tags[1]); assert(/الالتزام أثناءها 78%/.test(tags[2]), tags[2]);
  assert.strictEqual(await p.locator('main .ar170r [data-a="arOpen"]').count(), 3); ok('الخطط المرسلة إلى «زنها»: تاريخها و«فتح» وشارة «أُرسلت» والتزام العميل أثناء كل خطة (حتى الإرسال التالي)');
  const ws = await p.$$eval('main .v203w', (x) => x.map((e) => e.querySelector('summary').textContent.replace(/\s+/g, ' ')));
  assert.strictEqual(ws.length, 4, ws.join(' | ')); assert(/هذا الأسبوع/.test(ws[0]) && /70%/.test(ws[0]) && /↓ 30 نقطة/.test(ws[0]), ws[0]); assert(/100%/.test(ws[1])); assert(/لا بيانات/.test(ws[2]) && !/%/.test(ws[2]), ws[2]); assert(/50%/.test(ws[3]));
  ok('«الالتزام أسبوعاً بأسبوع»: أسبوع لكل صف بنسبته وفرقه عن الأسبوع السابق، والأسبوع بلا تسجيل «لا بيانات»');
  const w1 = p.locator('main .v203w').nth(1); await w1.locator('summary').click(); const t1 = (await w1.locator('.v203b').textContent()).replace(/\s+/g, ' ');
  assert(/15 من 15 وجبة/.test(t1) && /3 من 7/.test(t1) && /2 ل\/يوم/.test(t1) && /7 س\/ليلة/.test(t1) && /حلويات 1/.test(t1) && /بلا سكر 1\/1/.test(t1), t1);
  assert.strictEqual(+(await w1.locator('[data-a="arOpen"]').getAttribute('data-v')), W.s2); ok('«التفاصيل»: الوجبات والأيام المسجّلة والماء والنوم وخارج النظام والعادات، والخطة المرسلة السارية مع «فتح»');
  assert(/لم يسجّل العميل/.test(await p.locator('main .v203w').nth(2).textContent())); ok('أسبوع بلا تسجيل لا يُقدَّر');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات «الإصدارات» 2.03'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
