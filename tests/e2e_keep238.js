// 2.38 «📌 احفظ عندي»: الأخصائي يحفظ نسخة مشفّرة دائمة من فحص العميل (doc/keep) ومفتاحها في ملف العميل، وتنبيه قبل مسح الفحص بيوم
const assert = require('assert'), path = require('path'), linked = require('./hx_link_helper'), { TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, env, C, close, b } = await linked('keep238', errs);
  const rp = await b.newPage({ viewport: { width: 600, height: 400 } }); await rp.goto('file://' + path.resolve(__dirname, 'fixtures/lab_report.html'));
  const img = path.join(TMP, 'keep238.jpg'); await rp.screenshot({ path: img, type: 'jpeg', quality: 80 }); await rp.close();
  const code = await d.evaluate(() => DPApp.S.clients[0].code);
  await m.click('.chatbtn'); await m.waitForSelector('.composer [data-act="attOpen"]'); await m.click('.composer [data-act="attOpen"]'); await m.waitForSelector('.attg');
  const [fc] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attg [data-act="labAtt"]')]); await fc.setFiles(img);
  await m.waitForFunction(() => document.querySelector('.thread .hxd'), null, { timeout: 15000 }); await m.evaluate(() => window.HissatiApp.flush());
  assert(/بعد 14 يوم/.test(await m.textContent('.thread .hxd')), 'الفحص 14 يوماً');
  const ty = env.DB._raw.prepare("SELECT DISTINCT type FROM media WHERE key LIKE 'v.%'").all().map((r) => r.type); assert.deepStrictEqual(ty, ['doc/enc']);
  ok('الفحص من «زنها» يُرفع كفحص (doc/enc) ويظهر «يُحذف من الخادم بعد 14 يوم»');

  await d.evaluate(() => DPApp.A.hxCheck()); await d.waitForFunction(() => ((DPApp.S.clients[0].hx || {}).msgs || []).some((x) => x.doc), null, { timeout: 15000 });
  // يوم واحد متبقٍ: علامة في البطاقة وتنبيه مرة في اليوم
  await d.evaluate(() => { const x = DPApp.S.clients[0].hx.msgs.find((y) => y.doc); x.doc.x = Date.now() + 20 * 3600000; try { localStorage.removeItem('lb7_remind'); } catch (e) { } });
  assert.strictEqual(await d.evaluate(() => LB7API.expiring()), 1);
  await d.evaluate(() => LB7API.remind()); await d.waitForFunction(() => /فحص هيتمسح خلال يوم/.test(document.body.textContent), null, { timeout: 5000 });
  await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code); await d.waitForSelector('[data-a="lb7Keep"]', { timeout: 15000 });
  assert(/هيتمسح خلال يوم/.test(await d.textContent('.lb7b')));
  if (process.env.SHOTS) { await d.waitForTimeout(600); await (await d.$('.lb7b')).evaluate((e) => e.closest('.chb, .hxb, div').scrollIntoView({ block: 'center' })); await d.screenshot({ path: process.env.SHOTS + '/keep_before.png' }); }
  ok('تنبيه: فحص باقي له يوم ولسه ما اتحفظش ← رسالة مرة في اليوم، وعلامة «⏳ هيتمسح خلال يوم» جنب «📌 احفظ عندي»');

  await d.click('[data-a="lb7Keep"]'); await d.waitForFunction(() => DPApp.S.clients[0].hx.msgs.some((x) => x.keep), null, { timeout: 15000 }); await d.waitForSelector('.lb7b .ok:has-text("محفوظ عندك")');
  if (process.env.SHOTS) { await d.waitForTimeout(3500); await d.screenshot({ path: process.env.SHOTS + '/keep_after.png' }); }
  const c1 = await C(), km = c1.hx.msgs.find((x) => x.keep); assert(km.keep.keep && km.keep.k !== km.doc.k); assert.strictEqual(c1.med.docs.length, 1); assert.strictEqual(c1.med.docs[0].keep.k, km.keep.k);
  const kt = env.DB._raw.prepare('SELECT type, did FROM media WHERE key = ?').get('v.' + km.keep.k + '.0'); assert.strictEqual(kt.type, 'doc/keep');
  assert(!(await d.isVisible('[data-a="lb7Keep"]'))); assert.strictEqual(await d.evaluate(() => LB7API.expiring()), 0);
  ok('«📌 احفظ عندي»: نسخة مشفّرة جديدة بمفتاح آخر (doc/keep على المحطة)، ومفتاحها في ملف العميل (الرسالة + الملف الطبي)، والتنبيه يختفي');

  // الأصل انتهى والمحطة مسحته: النسخة المحفوظة تفتح بعد إعادة التحميل
  env.DB._raw.prepare("UPDATE media SET created = created - ? WHERE type = 'doc/enc'").run(20 * 86400);
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs')); await W.default.scheduled({ scheduledTime: Date.now() }, env, null);
  assert.strictEqual(env.DB._raw.prepare("SELECT COUNT(*) AS n FROM media WHERE type = 'doc/enc'").get().n, 0, 'الأصل اتمسح'); assert(env.DB._raw.prepare("SELECT COUNT(*) AS n FROM media WHERE type = 'doc/keep'").get().n >= 1, 'المحفوظة باقية');
  const size = await d.evaluate(async () => {         // بلا ذاكرة التطبيق: نجلب الأجزاء من المحطة ونفكها بالمفتاح المحفوظ في ملف العميل
    const k = DPApp.S.clients[0].hx.msgs.find((y) => y.keep).keep, u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)); };
    try { let c = ''; for (let i = 0; i < k.n; i++) c += (await LB7API.post('/v1/vm/get', { k: k.k, i })).c;
      const key = await crypto.subtle.importKey('raw', u(k.a), 'AES-GCM', false, ['decrypt']); return (await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u(k.iv) }, key, u(c))).byteLength; } catch (e) { return 'ERR ' + e.message; }
  });
  assert(typeof size === 'number' && size > 1000, 'فتح النسخة المحفوظة: ' + size);
  ok('بعد انتهاء الأصل ومسحه من المحطة، النسخة المحفوظة تُجلب من المحطة وتُفك بالمفتاح المحفوظ في ملف العميل');
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::/.test(e)), []);
  await close(); console.log('\nنجح ' + n + ' اختبارات «احفظ عندي» 2.38');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
