// 2.07 «🔬 قراءة الفحوص»: العميل يرسل صورة الفحص أو PDF من شات «زنها» (مشفّرة) ← «زنها Pro» يفك التشفير ويقرأ النص على الجهاز (OCR / pdf.js)
// ← يجهّل النص ← بموافقة العميل: المساعد يرتّب (mode lab، مُحاكى) وبدونها قراءة محلية بلا اتصال ← مراجعة ← حفظ في الملف الطبي.
// المحطة والتشفير والرفع والقراءة على الجهاز حقيقية؛ رد المساعد فقط مُحاكى. أدوات القراءة تُخدم من worker/site/static/vendor.
const assert = require('assert'), fs = require('fs'), path = require('path'), linked = require('./hx_link_helper'), { TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const VEN = path.resolve(__dirname, '../worker/site/static/vendor');
(async () => {
  const { d, m, C, close, b } = await linked('lab207', errs);
  // التقرير الاصطناعي: صورة (لقطة) وPDF رقمي
  const rp = await b.newPage({ viewport: { width: 860, height: 760 } }); await rp.goto('file://' + path.resolve(__dirname, 'fixtures/lab_report.html'));
  const img = path.join(TMP, 'lab207.jpg'), pdf = path.join(TMP, 'lab207.pdf'); await rp.screenshot({ path: img, type: 'jpeg', quality: 92, fullPage: true }); await rp.pdf({ path: pdf, format: 'A4' }); await rp.close();
  await d.route('**/vendor/**', (rt) => { const f = path.join(VEN, path.basename(new URL(rt.request().url()).pathname)); if (!fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); });
  const seen = []; await d.route('**/v1/ai/food', async (rt) => { const q = JSON.parse(rt.request().postData() || '{}'); seen.push(q); if (q.mode !== 'lab') return rt.fulfill({ status: 400, body: '{}' });
    await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'goss', date: '2026-11-12', items: [{ key: 'fbg', name: 'Fasting Blood Glucose', value: 112, unit: 'mg/dL', ref: '70 - 100' }, { key: 'hba1c', name: 'HbA1c', value: 6.1, unit: '%', ref: '4.0 - 5.6' }, { key: 'ldl', name: 'LDL Cholesterol', value: 156, unit: 'mg/dL', ref: '< 130' }, { key: 'vitd', name: 'Vitamin D (25-OH)', value: 17.5, unit: 'ng/mL', ref: '30 - 100' }, { key: 'tsh', name: 'TSH', value: 2.31, unit: 'uIU/mL', ref: '0.4 - 4.0' }] }) }); });
  const code = await d.evaluate(() => DPApp.S.clients[0].code), cname = (await C()).name;
  // «زنها»: 🔬 في الشات ← موافقة لمرة واحدة ← اختيار الصورة
  await m.click('.chatbtn'); await m.waitForSelector('.composer [data-act="labAtt"]'); await m.click('.composer [data-act="labAtt"]');
  await m.waitForSelector('[data-act="labOk"][data-v="1"]'); if (process.env.SHOTS) await m.screenshot({ path: 'docs/shots/p207/client_consent.png' }); const sh = await m.textContent('.sheet, .sh, body'); assert(/بدون قراءة ذكية/.test(sh));
  const [fc] = await Promise.all([m.waitForEvent('filechooser'), m.click('[data-act="labOk"][data-v="1"]')]); await fc.setFiles(img);
  await m.waitForFunction(() => document.querySelector('.thread .hxd'), null, { timeout: 15000 }); assert.strictEqual(await m.evaluate(() => window.HissatiApp.state().labAI), 1);
  await m.evaluate(() => window.HissatiApp.flush()); ok('«زنها»: 🔬 في الشات ← موافقة صريحة لمرة واحدة ← الصورة تُشفَّر وتُرسل وتظهر بطاقة «فحص طبي» (يُحذف من الخادم بعد 7 أيام)');
  // «زنها Pro»: الاستلام ← «✨ اقرأ الفحص» ← OCR على الجهاز ← المساعد بنص مُجهّل
  await d.evaluate(() => DPApp.A.hxCheck()); await d.waitForFunction(() => ((DPApp.S.clients[0].hx || {}).msgs || []).some((x) => x.doc), null, { timeout: 15000 }); await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code);
  await d.waitForSelector('[data-a="lb7Read"]', { timeout: 15000 }); assert(/✨ اقرأ الفحص/.test(await d.textContent('[data-a="lb7Read"]')));
  const t0 = Date.now(); await d.click('[data-a="lb7Read"]'); await d.waitForSelector('#lb7 .lb7t', { timeout: 90000 }); const dt = Date.now() - t0;
  const q = seen.find((x) => x.mode === 'lab'); assert(q && q.text, 'لم يُستدعَ المساعد'); assert(!q.img, 'أُرسلت صورة');
  assert(/156/.test(q.text) && /6\.1/.test(q.text), 'النص المقروء ناقص: ' + q.text.slice(0, 300)); assert(!/Mohamed|23051987|01012345678|Hassan/.test(q.text), 'تسرّب: ' + q.text); assert(!q.text.includes(cname));
  ok('«زنها Pro»: «✨ اقرأ الفحص» يفك التشفير ويقرأ الصورة على الجهاز (OCR، ' + (dt / 1000).toFixed(1) + ' ث) ويرسل للمساعد نص الأرقام فقط — بلا صورة ولا اسم ولا هوية ولا هاتف ولا طبيب');
  const L = await d.evaluate(() => LB7API.st().rows.map((r) => [r.key, +r.value, r.u === true, r.on])); assert.deepStrictEqual(L.map((r) => r[0]), ['fbg', 'hba1c', 'ldl', 'vitd', 'tsh']); assert(L.every((r) => r[2] && r[3]));
  if (process.env.SHOTS) { await d.screenshot({ path: 'docs/shots/p207/pro_lab_ai.png' }); await m.screenshot({ path: 'docs/shots/p207/client_chat_lab.png' }); }
  const mt = await d.textContent('#lb7'); assert(/رتّبها المساعد/.test(mt) && /راجع كل قيمة/.test(mt)); assert.strictEqual(await d.inputValue('#lb7date'), '2026-11-12');
  ok('النافذة: جدول قابل للتعديل (التحليل والقيمة والوحدة والتقييم من جدول الملف الطبي) وتاريخ الفحص، مع «راجع كل قيمة قبل الحفظ»');
  // تعديل: إلغاء TSH ثم الحفظ
  await d.click('#lb7 [data-lb7on="4"]'); await d.waitForFunction(() => /احفظ 4 قيمة/.test(document.querySelector('[data-a="lb7Save"]').textContent));
  await d.click('[data-a="lb7Save"]'); await d.waitForFunction(() => !document.getElementById('lb7'));
  let c1 = await C(); const lab = c1.med.labs.find((x) => x.src === 'lab207'); assert(lab); assert.deepStrictEqual(lab.v, { fbg: 112, hba1c: 6.1, ldl: 156, vitd: 17.5 }); assert.strictEqual(lab.d, '2026-11-12');
  assert(c1.hx.msgs.find((x) => x.doc).lb7.saved === lab.id); await d.waitForSelector('.lb7b .ok'); ok('الحفظ: القيم المحددة فقط تُحفظ في الملف الطبي ← التحاليل بتاريخ الفحص، والرسالة تُعلَّم «✓ حُفظ»');
  // بلا موافقة: PDF ← قراءة محلية بلا أي اتصال بالمساعد
  await m.evaluate(() => { const S = window.HissatiApp.state(); S.labAI = 0; }); const [fc2] = await Promise.all([m.waitForEvent('filechooser'), m.click('.composer [data-act="labAtt"]')]); await fc2.setFiles(pdf);
  await m.waitForFunction(() => document.querySelectorAll('.thread .hxd').length >= 2, null, { timeout: 15000 }); await m.evaluate(() => window.HissatiApp.flush());
  await d.evaluate(() => DPApp.A.hxCheck()); await d.waitForFunction(() => DPApp.S.clients[0].hx.msgs.filter((x) => x.doc).length >= 2, null, { timeout: 15000 }); await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code);
  await d.waitForFunction(() => [...document.querySelectorAll('[data-a="lb7Read"]')].some((x) => /محلياً/.test(x.textContent)), null, { timeout: 15000 });
  const nAi = seen.length; const btn = d.locator('[data-a="lb7Read"]', { hasText: 'محلياً' }); await btn.click(); await d.waitForSelector('#lb7 .lb7t', { timeout: 60000 });
  assert.strictEqual(seen.length, nAi, 'استُدعي المساعد بلا موافقة');
  const L2 = await d.evaluate(() => Object.fromEntries(LB7API.st().rows.filter((r) => r.key).map((r) => [r.key, +r.value])));
  for (const [k, v] of Object.entries({ fbg: 112, hba1c: 6.1, tc: 232, tg: 188, hdl: 38, ldl: 156, alt: 54, vitd: 17.5, tsh: 2.31, hb: 14.8 })) assert.strictEqual(L2[k], v, k + ' ' + JSON.stringify(L2));
  if (process.env.SHOTS) await d.screenshot({ path: 'docs/shots/p207/pro_lab_local_pdf.png' });
  assert(/قراءة محلية على جهازك/.test(await d.textContent('#lb7'))); ok('بلا موافقة العميل: PDF يُقرأ نصه على الجهاز بالقواعد المحلية (العشرة تحاليل صحيحة) ولا يُستدعى المساعد إطلاقاً');
  await d.click('#lb7 [data-a="lb7X"]');
  // الحماية: ملف غير مسموح، وبيانات ملف واردة مشوّهة
  const bad = await m.evaluate(() => window.HXD.upload(new Blob(['x'], { type: 'text/html' }), 'a.html', () => Promise.resolve({})).then(() => 'ok', (e) => e.message)); assert(/صورة أو ملف PDF/.test(bad));
  assert.strictEqual(await d.evaluate(() => HXD.clean({ k: '../../etc', a: 'x', iv: 'y', m: 'text/html' })), null); const dd = await d.evaluate(() => LB7API.deid('Ahmed Ali   Age: 45Y\nSigned: Dr. Hassan\nLDL 156 mg/dL')); assert.strictEqual(dd, 'LDL 156 mg/dL');
  await d.evaluate(() => { const c = DPApp.S.clients[0], m0 = c.hx.msgs.find((x) => x.doc); c.hx.msgs.push(Object.assign({}, m0, { ts: '1" onmouseover="window.__x=1" x="' })); });
  await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code); assert(!(await d.$('[onmouseover]'))); await d.evaluate(() => DPApp.S.clients[0].hx.msgs.pop());
  ok('الحماية: لا يُرفع إلا صورة أو PDF، وبيانات الملف الواردة تُنقّى (مفتاح ومسار ونوع)');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات قراءة الفحوص 2.07');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1600)); process.exit(1); });
