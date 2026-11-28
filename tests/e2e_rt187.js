// 1.87 عنوان لكل صفحة: الرابط يتبع الشاشة، وزر الرجوع والتقدّم، والتحديث يعيدك للمكان نفسه، وفتح رابط في تبويب جديد
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  const URL0 = fileUrl(path.resolve(__dirname, '../admin.html')); await p.goto(URL0); await login(p);
  const mk = async (nm) => { await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', nm); await p.press('[data-f="name"]', 'Tab'); await p.waitForFunction((nm) => DPApp.S.clients.some((x) => x.name === nm), nm); return p.evaluate((nm) => DPApp.S.clients.find((x) => x.name === nm).code, nm); };
  const c1 = await mk('سارة'), c2 = await mk('منى');
  const H = () => p.evaluate(() => location.hash), st = () => p.evaluate(() => ({ v: DPApp.S.view, cur: DPApp.S.cur, tab: DPApp.S.tab }));
  await p.evaluate(() => DPApp.A.home()); assert.strictEqual(await H(), '#/');
  await p.evaluate((c) => DPApp.A.pick(c), c1); await p.waitForFunction((c) => location.hash.indexOf('#/c/' + c + '/') === 0, c1);
  assert(/سارة — زنها Pro/.test(await p.title())); ok('فتح عميل: الرابط ' + (await H()) + ' وعنوان التبويب باسم العميل');
  await p.evaluate(() => DPApp.A.tab('med')); assert.strictEqual(await H(), '#/c/' + c1 + '/med');
  await p.evaluate(() => DPApp.A.tab('gen')); await p.waitForFunction(() => /^#\/c\/[^/]+\/gen\/\d$/.test(location.hash)); const hg = await H(); ok('كل تبويب له رابط (الطبي، التوليد مع رقم الخطوة): ' + hg);
  await p.evaluate(() => DPApp.A.zchat()); assert.strictEqual(await H(), '#/chat'); await p.evaluate((c) => DPApp.A.czOpen(c), c2); assert.strictEqual(await H(), '#/chat/' + c2);
  await p.evaluate(() => DPApp.A.bank && DPApp.A.bank()); const hb = await H(); ok('المحادثات ومحادثة عميل والصفحات العامة لها روابط: #/chat/' + c2 + ' و' + hb);
  // الرجوع والتقدّم
  await p.goBack(); await p.waitForFunction((c) => DPApp.S.view === 'chat' && location.hash === '#/chat/' + c, c2);
  await p.goBack(); await p.waitForFunction(() => DPApp.S.view === 'chat' && location.hash === '#/chat');
  await p.goBack(); await p.waitForFunction((h) => location.hash === h && DPApp.S.tab === 'gen', hg);
  await p.goBack(); await p.waitForFunction((c) => DPApp.S.cur === c && DPApp.S.tab === 'med', c1); assert(await p.$('main'));
  await p.goForward(); await p.waitForFunction(() => DPApp.S.tab === 'gen'); ok('زر الرجوع يعود خطوة خطوة داخل النظام (محادثة ← المحادثات ← التوليد ← الطبي)، وزر التقدّم يعمل');
  // التحديث يعيدك للمكان نفسه
  await p.evaluate(() => DPApp.A.tab('med')); await p.reload(); await login(p); await p.waitForFunction((c) => DPApp.S.cur === c && DPApp.S.tab === 'med', c1, { timeout: 15000 });
  assert.strictEqual(await H(), '#/c/' + c1 + '/med'); ok('التحديث (F5) بعد الدخول يعيدك لنفس العميل ونفس التبويب');
  // تبويب جديد برابط مباشر
  const p2 = await ctx.newPage(); p2.on('pageerror', (e) => errs.push(String(e))); await p2.goto(URL0 + '#/chat/' + c2); await login(p2);
  await p2.waitForFunction((c) => DPApp.S.view === 'chat' && DPApp.S.cur === null && location.hash === '#/chat/' + c, c2, { timeout: 15000 }); assert(await p2.$('#chBody, .thread, main'));
  ok('رابط في تبويب جديد يفتح الشاشة نفسها مباشرة (محادثة منى) والتبويب الأول باقٍ على سارة: ' + JSON.stringify(await st()));
  await p2.goto(URL0 + '#/c/zzz/plan'); await p2.waitForFunction(() => DPApp.S.cur === null && location.hash === '#/'); ok('رابط لعميل غير موجود يعود للرئيسية بلا خطأ');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await b.close(); console.log('\nنجح', n, 'اختبارات روابط الصفحات 1.87');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
