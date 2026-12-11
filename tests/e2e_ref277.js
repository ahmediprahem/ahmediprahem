// 2.77 كود الدعوة في تسجيل العميل يدوياً: كل عميل له كود، الكود في عميل جديد بيربطه تلقائياً بصاحبه، عدد الدعوات والمكافأة (نص الأخصائي) و«اتسلّمت المكافأة»، والتغيير يفك الربط القديم
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1400, height: 1000 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const mk = async (name) => { await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', name); await p.press('[data-f="name"]', 'Tab'); await p.fill('[data-f="age"]', '30'); await p.fill('[data-f="weight"]', '80'); await p.fill('[data-f="height"]', '165'); };
  const get = (code) => p.evaluate((k) => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === k))), code);
  await mk('أمل حسن'); await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('.refcard');
  const code = (await p.textContent('.refcard .refc')).trim(), amal = await p.evaluate(() => DPApp.S.cur); assert(/^[A-Z0-9]{5,12}$/.test(code), code); assert.strictEqual((await get(amal)).ref, code);
  assert(/دعا ٠|دعا 0/.test(await p.textContent('.refcard'))); ok('كل عميل له كود دعوة في «البيانات» (حتى لو مش مربوط بزنها)، ودعا ٠');
  await mk('دينا سمير'); await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('#cf_ref'); const dina = await p.evaluate(() => DPApp.S.cur);
  await p.fill('#cf_ref', code.toLowerCase()); await p.press('#cf_ref', 'Tab'); await p.waitForSelector('.toast:has-text("اتربط")');
  assert(/مربوط بـ/.test(await p.textContent('.refcard')) && /أمل/.test(await p.textContent('.refcard'))); let a = await get(amal); assert.strictEqual(a.refs.length, 1); assert.strictEqual(a.refs[0].code, dina); assert.strictEqual((await get(dina)).refBy, code);
  ok('كتابة الكود (حتى بحروف صغيرة) في عميل جديد بتربطه بصاحبه تلقائياً، وبيتسجّل عند صاحبه');
  await p.press('#cf_ref', 'Tab'); await p.dispatchEvent('#cf_ref', 'change'); a = await get(amal); assert.strictEqual(a.refs.length, 1, 'مفيش تكرار');
  await p.click('.refcard [data-a="pick"]'); await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('.refcard .reflist');
  assert(/دعا ١|دعا 1/.test(await p.textContent('.refcard')) && /دينا/.test(await p.textContent('.reflist')) && /حدد مكافأة الدعوة/.test(await p.textContent('.refcard')));
  await p.check('[data-refpaid="0"]'); a = await get(amal); assert(a.refs[0].paid > 0); ok('عند صاحب الكود: دعا ١ (دينا) من غير تكرار، ولينك لتحديد المكافأة، و«اتسلّمت المكافأة» بتتحفظ');
  await p.click('.refcard [data-a="setGo"][data-v="hx"]'); await p.waitForSelector('[data-pt="refTxt"]'); await p.fill('[data-pt="refTxt"]', 'جلسة متابعة مجانية'); await p.press('[data-pt="refTxt"]', 'Tab'); await p.waitForSelector('.toast:has-text("حُفظت إعدادات النقاط")');
  await p.evaluate((k) => DPApp.A.pick(k), amal); await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('.refcard'); assert(/المكافأة: جلسة متابعة مجانية/.test(await p.textContent('.refcard')));
  ok('المكافأة بتظهر بالنص اللي الأخصائي حدده');
  await p.evaluate((k) => DPApp.A.pick(k), dina); await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('#cf_ref'); await p.fill('#cf_ref', 'ZZZ999'); await p.press('#cf_ref', 'Tab'); await p.waitForSelector('.toast:has-text("مش لأي عميل")');
  a = await get(amal); assert.strictEqual(a.refs.length, 0, 'الربط القديم اتفك'); assert(/مش لأي عميل عندك/.test(await p.textContent('.refcard'))); ok('تغيير الكود لكود مش موجود: بيفك الربط القديم ويقول إن الكود مش لعميل عندك');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختباراً');
})().catch((e) => { console.log('✘', String(e).slice(0, 1100)); process.exit(1); });
