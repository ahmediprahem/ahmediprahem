// 2.22 (طلب المالك): تسجيل الصوت مثل واتساب في «زنها Pro» و«زنها» — اضغط مطوّلاً فيسجّل، ارفع إصبعك فيُرسل؛ السحب بعيداً يلغي؛ الضغط القصير يلغي مع تلميح؛ لوحة المفاتيح بالطريقة القديمة.
// التسجيل نفسه (HXV) مُحاكى هنا: نتحقق من منطق الضغط فقط (start / stop(cancel) / إرسال).
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const stub = () => { window.__log = []; HXV.start = () => { window.__log.push('start'); return Promise.resolve(); }; HXV.stop = (c) => { window.__log.push(c ? 'cancel' : 'send'); return Promise.resolve(null); }; };
async function hold(p, sel, ms, dx) { const r = await p.locator(sel).boundingBox(); const x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(ms); if (dx) await p.mouse.move(x + dx, y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(250); return p.evaluate(() => window.__log.splice(0)); }
async function suite(p, who, mic, bar, recSel) {
  await p.evaluate(stub);
  const r1 = await p.locator(mic).boundingBox(); await p.mouse.move(r1.x + r1.width / 2, r1.y + r1.height / 2); await p.mouse.down(); await p.waitForSelector(bar); const hint = await p.textContent(bar); assert(/ارفع إصبعك للإرسال/.test(hint), hint); if (process.env.SHOTS) await p.locator(bar).screenshot({ path: 'docs/shots/p219/v222_hold_' + (who.includes('Pro') ? 'pro' : 'client') + '.png' });
  await p.waitForTimeout(800); await p.mouse.up(); await p.waitForTimeout(250); assert.deepStrictEqual(await p.evaluate(() => window.__log.splice(0)), ['start', 'send']); await p.waitForSelector(mic);
  ok(who + ': الضغط المطوّل يسجّل (والشريط يقول «ارفع إصبعك للإرسال • اسحب بعيداً للإلغاء») ورفع الإصبع يُرسل');
  assert.deepStrictEqual(await hold(p, mic, 150), ['start', 'cancel']); await p.waitForSelector(mic); ok(who + ': الضغط القصير لا يرسل شيئاً (يُلغى مع تلميح)');
  assert.deepStrictEqual(await hold(p, mic, 400, -150), ['start', 'cancel']); await p.waitForSelector(mic); ok(who + ': السحب بعيداً عن الميكروفون يلغي التسجيل');
  await p.focus(mic); await p.keyboard.press('Enter'); await p.waitForSelector(recSel); assert.deepStrictEqual(await p.evaluate(() => window.__log.splice(0)), ['start']); ok(who + ': لوحة المفاتيح بالطريقة القديمة (Enter يبدأ، وزر الإرسال في الشريط)');
}
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: false })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx = { id: 'x1', sentAt: Date.now(), planV: 1, logs: {} }; DPApp.A.zchat(); DPApp.A.czOpen(c.code); });
  await p.waitForSelector('.chcomp [data-a="czRec"]'); await suite(p, '«زنها Pro»', '.chcomp [data-a="czRec"]', '.chcomp.chrec', '.chcomp.chrec [data-a="czRecSend"]'); await b.close();
  const { m, close } = await linked('ptt222', errs); await m.click('.chatbtn'); await m.waitForSelector('.composer [data-act="vrec"]');
  await suite(m, '«زنها»', '.composer [data-act="vrec"]', '.composer.vrec', '.composer.vrec [data-act="vsend"]');
  assert.deepStrictEqual(errs, []); ok('لا أخطاء'); await close(); console.log('\nنجح ' + n + ' اختبارات التسجيل بالضغط المطوّل 2.22');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
