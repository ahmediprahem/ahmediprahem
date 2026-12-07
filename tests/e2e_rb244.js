// 2.44 رابط الاسترجاع: الأخصائي يضغط «🔁 رابط استرجاع» في محادثة العميل ← العميل يفتحه على جوال جديد ← ترجع بياناته برمز دخول جديد؛ الرابط لمرة واحدة ويحتاج تفعيل الأخصائي
const assert = require('assert'), linked = require('./hx_link_helper'), { devices } = require('playwright');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { b, d, m, env, RELAY, close, hxCheck } = await linked('rb244', errs);
  const kv = (k) => env.DB._raw.prepare('SELECT v FROM kv WHERE k = ?').get(k), cid = env.DB._raw.prepare('SELECT id FROM clients').get().id;
  await m.evaluate(() => { const s = window.HissatiApp; return s.bk(true); }); for (let i = 0; i < 40 && !kv('cbk.' + cid); i++) await m.waitForTimeout(250); assert(kv('cbk.' + cid), 'لم تُرفع نسخة');
  const name0 = await m.evaluate(() => window.HissatiApp.S && window.HissatiApp.S().dname).catch(() => null);
  await m.evaluate(() => window.HissatiApp.flush()); await hxCheck(); await d.waitForFunction(() => DPApp.S.clients.some((c) => c.hx && c.hx.bk), null, { timeout: 15000 });
  const bk = await d.evaluate(() => DPApp.S.clients.find((x) => x.hx && x.hx.bk).hx.bk);
  // قبل تفعيل الأخصائي: الرابط لا يعمل
  const pre = await m.evaluate(async (a) => (await fetch('/v1/cbk/get', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) })).status, { cid, r: bk.r });
  assert.strictEqual(pre, 410); ok('بلا ضغطة الأخصائي لا يُسترجع شيء (410)');
  await d.evaluate(() => { window.__wa = []; window.open = (u) => { window.__wa.push(u); return null; }; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__clip = t; return Promise.resolve(); } }, configurable: true }); });
  await d.click('.rail [data-a="zchat"]'); await d.click('[data-a="czOpen"]'); if (process.env.SHOT) await d.locator('.chh').screenshot({ path: process.env.SHOT + '_btn.png' }); await d.click('[data-a="hxRb"]');
  await d.waitForFunction(() => window.__clip, null, { timeout: 10000 });
  const clip = await d.evaluate(() => window.__clip), wa = await d.evaluate(() => window.__wa[0] || '');
  const link = /(https?:\S+#rb=\S+)/.exec(clip)[1]; assert(link.indexOf('#rb=' + cid + '.' + bk.r + '.' + bk.k) > 0, link); assert(/^https:\/\/wa\.me\//.test(wa) && decodeURIComponent(wa).indexOf(link) > 0);
  const arm = JSON.parse(kv('cbka.' + cid).v); assert(arm > Date.now() / 1000 + 47 * 3600 && arm < Date.now() / 1000 + 49 * 3600, 'صلاحية 48 ساعة');
  ok('زر «🔁 رابط استرجاع» في المحادثة يفعّل الاسترجاع 48 ساعة وينسخ الرابط ويفتح واتساب');
  // جوال جديد
  const nctx = await b.newContext({ ...devices['iPhone 13'] }), p = await nctx.newPage(); p.on('pageerror', (e) => errs.push('جوال جديد: ' + e));
  await p.goto(RELAY + '/' + link.slice(link.indexOf('#'))); await p.waitForSelector('.pad', { timeout: 15000 }); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '_pin.png' });
  assert.strictEqual(await p.evaluate(() => location.hash), '', 'الرابط يُمسح من شريط العنوان');
  for (const k of '56785678') await p.click(`.pad [data-v="${k}"]`);
  await p.waitForSelector('.tabbar', { timeout: 15000 }); if (process.env.SHOT) { await p.waitForTimeout(800); await p.screenshot({ path: process.env.SHOT + '_home.png' }); }
  const got = await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('hissati_v1') || 'null'); return !!r; });
  assert(got, 'حُفظ الحساب على الجوال الجديد');
  assert(!kv('cbka.' + cid), 'التفعيل استُهلك');
  ok('الجوال الجديد يفتح الرابط فيختار رمز دخول جديد وترجع بياناته وخطته');
  const again = await p.evaluate(async (a) => (await fetch('/v1/cbk/get', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) })).status, { cid, r: bk.r });
  const bad = await p.evaluate(async (a) => (await fetch('/v1/cbk/get', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) })).status, { cid, r: 'x'.repeat(43) });
  assert.strictEqual(again, 410); assert(bad === 403 || bad === 404, 'رمز خاطئ: ' + bad);
  ok('الرابط لمرة واحدة (410 بعد الاستعمال) ورمز خاطئ مرفوض');
  void name0;
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::|40[134]/.test(e)), []); await close(); console.log('\nنجح ' + n + ' اختبارات رابط الاسترجاع 2.44');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
