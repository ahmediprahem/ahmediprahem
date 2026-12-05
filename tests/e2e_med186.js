// 1.86 «💊 صورة الأدوية»: العميل يصوّر العلب في «زنها» ← تصل مشفّرة ← «زنها Pro» يحلّلها تلقائياً في الشات ← تُحفظ في الملف الطبي ← تغذّي تنبيهات الأدوية
// المحطة والتشفير والرفع حقيقية (hx_link_helper)؛ ردود الذكاء الاصطناعي والنشرة مُحاكاة
const assert = require('assert'), fs = require('fs'), path = require('path'), linked = require('./hx_link_helper'), { TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC', 'base64');
(async () => {
  const img = path.join(TMP, 'meds186.png'); fs.writeFileSync(img, PNG);
  const { d, m, C, cPoll, hxCheck, close, env: renv } = await linked('med186', errs); const seen = [], info = [];
  await d.route('**/v1/ai/food', async (rt) => { const b = JSON.parse(rt.request().postData() || '{}'); seen.push(b); if (b.mode !== 'meds') return rt.fulfill({ status: 400, body: '{}' });
    await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', items: [{ name: 'Glucophage 500', generic: 'metformin', strength: '500 mg', form: 'أقراص', kind: 'drug', conf: 'high' }, { name: 'Euthyrox', generic: 'levothyroxine', strength: '50 mcg', form: 'أقراص', kind: 'drug', conf: 'high' }, { name: '???', generic: '', strength: '', form: '', kind: 'drug', conf: 'low' }] }) }); });
  await d.route('**/v1/meds/info', async (rt) => { const b = JSON.parse(rt.request().postData() || '{}'); info.push(b); const g = String(b.generic).toLowerCase();
    const R = /metformin|glucophage/.test(g) ? { ok: true, src: 'label', link: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=abc', ing: 'metformin', class: 'خافض لسكر الدم', how: 'يقلل إنتاج الكبد للسكر', take: 'مع الوجبات', food: [{ x: 'الكحول', do: 'avoid', why: 'يزيد خطر الحماض اللبني' }], weight: { dir: 'down', note: 'محايد أو نزول بسيط' }, glucose: 'يخفض السكر', nutrients: ['قد ينقص B12'], plan: ['تابع B12'] }
      : /levothyroxine/.test(g) ? { ok: true, src: 'label', link: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=lev', ing: 'levothyroxine', class: 'هرمون الغدة الدرقية', how: 'يعوّض هرمون الغدة', take: 'على معدة فارغة قبل الفطور بنصف ساعة', food: [{ x: 'القهوة', do: 'space', why: 'تقلل امتصاصه' }, { x: 'الكالسيوم والحديد', do: 'space', why: 'يفصل عنهما 4 ساعات' }], weight: { dir: 'neutral', note: 'يضبط الأيض' }, glucose: '', nutrients: [], plan: ['الفطور بعده بنصف ساعة'] }
      : { ok: true, src: 'ai', link: '', ing: '', class: 'مكمّل', how: 'يدعم', take: 'مع الأكل', food: [], weight: { dir: 'neutral', note: '' }, glucose: '', nutrients: [], plan: [] };
    await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(R) }); });
  // «زنها»: زر «💊» في الشات ← صورة واحدة
  await m.click('.chatbtn'); await m.waitForSelector('.composer [data-act="attOpen"]');
  await m.click('.composer [data-act="attOpen"]'); await m.waitForSelector('.attg'); const [fc] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attg [data-act="medph"]')]); await fc.setFiles(img); await m.waitForFunction(() => [...document.querySelectorAll('.thread *')].some((x) => /أرسلتُ صورة أدويتي/.test(x.textContent)));
  const mt = await m.textContent('.thread'); assert(!/تحليل|ميتفورمين|metformin/.test(mt)); ok('«زنها»: «💊» في الشات يرسل صورة العلب لأخصائيك، والعميل لا يرى أي تحليل');
  await m.evaluate(() => window.HissatiApp.flush());
  // «زنها Pro»: الاستلام والتحليل التلقائي في الشات
  const code = await d.evaluate(() => DPApp.S.clients[0].code); await d.evaluate(() => DPApp.A.hxCheck()); await d.waitForFunction(() => (DPApp.S.clients[0].med || {}).medph && DPApp.S.clients[0].med.medph.length, null, { timeout: 15000 }); await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code);
  await d.waitForSelector('.md186 .md186i', { timeout: 20000 }); await d.waitForFunction(() => document.querySelectorAll('.md186 .md186s.ok').length >= 2, null, { timeout: 20000 });
  const rd = seen.find((b) => b.mode === 'meds'); assert(rd && rd.img && rd.img.length > 20);
  const c0 = await C(); assert(!JSON.stringify(seen).includes(c0.name) && !JSON.stringify(info).includes(c0.name)); assert.deepStrictEqual(info.map((b) => b.generic).sort(), ['levothyroxine', 'metformin']);
  ok('«زنها Pro»: الصورة تصل في الشات وتُحلَّل تلقائياً بلا ضغطة (قراءة العلب ثم معلومات كل دواء)، وما يُرسل الصورة وأسماء الأدوية فقط');
  const t = await d.textContent('.md186'); assert(/Glucophage 500/.test(t) && /Euthyrox/.test(t) && /خافض لسكر الدم/.test(t));
  await d.click('.md186 details.md186i >> nth=1'); const t2 = await d.textContent('.md186'); assert(/على معدة فارغة/.test(t2) && /القهوة/.test(t2) && /تقلل امتصاصه/.test(t2) && /الفطور بعده/.test(t2)); assert(await d.$('.md186 a.md186s.ok[href*="setid=lev"]'));
  assert(/مرجع معتمد — ليفوثيروكسين/.test(t2)); ok('البطاقة: «✓ مرجع معتمد» من جدول التنبيهات المعتمد، والاسم والمادة الفعالة والفئة، وكيف يعمل، ومع الطعام، والتداخلات الغذائية (⏱ يُفصل عنه)، و«💡 لخطتك»، ومصدرها «✓ من النشرة الرسمية» برابطها');
  assert(/لم أتعرّف عليه بثقة/.test(t)); ok('علبة غير واضحة: «لم أتعرّف عليه بثقة» مع خانة لكتابة اسمه، بلا تخمين');
  await d.fill('.md186 [id^="md186fx_"]', 'vitamin d3'); await d.click('.md186 [data-a="md186Fix"]'); await d.waitForFunction(() => [...document.querySelectorAll('.md186 .md186i')].some((x) => /vitamin d3/i.test(x.textContent) && !/جارٍ/.test(x.textContent)), null, { timeout: 15000 });
  assert(await d.$('.md186 .md186s.ai')); ok('بعد كتابة الاسم: تُجلب معلوماته، وما ليس من نشرة رسمية يُعلَّم «ذكاء اصطناعي — راجعه»');
  // الملف الطبي
  const c1 = await C(); assert.strictEqual(c1.med.meds.length, 3); assert(c1.med.meds.some((e) => e.generic === 'metformin' && e.src === 'label' && e.info.food[0].do === 'avoid')); assert.strictEqual(c1.med.medph.length, 1);
  await d.evaluate((code) => { try { DPApp.A.czBack(); } catch (e) { } if (DPApp.A.home) DPApp.A.home(); DPApp.S.cur = code; DPApp.A.tab('med'); }, code); await d.waitForSelector('.md186sec'); assert.strictEqual(await d.locator('.md186sec .md186row').count(), 3); ok('حُفظت في الملف الطبي «💊 الأدوية والمكملات» (3) مع الصورة والمعلومات');
  await d.fill('#md186add', 'warfarin'); await d.click('.md186sec [data-a="md186Add"]'); await d.waitForFunction(() => document.querySelectorAll('.md186sec .md186row').length === 4, null, { timeout: 15000 }); ok('إضافة دواء باسمه من الملف الطبي (تُجلب معلوماته تلقائياً)');
  await d.click('.md186sec .md186row >> nth=0 >> [data-a="md186Del"]'); await d.waitForFunction(() => document.querySelectorAll('.md186sec .md186row').length === 3); ok('حذف دواء من الملف');
  const [fc2] = await Promise.all([d.waitForEvent('filechooser'), d.click('.md186sec [data-a="md186Cam"]')]); await fc2.setFiles(img); await d.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.med.medph.length === 2 && c.med.medph[1].from === 'pro'; }, null, { timeout: 15000 });
  await d.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).med.meds.filter((e) => e.from === 'pro' && e.ph).length >= 2, null, { timeout: 15000 }); ok('«📷 صوّر الأدوية» من الملف الطبي: صورة الأخصائي نفسه تُحلَّل وتُحفظ بالطريقة نفسها');
  const dr = await d.evaluate(() => MD186.drugs(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))); assert(dr.includes('ميتفورمين') && dr.includes('ليفوثيروكسين'), JSON.stringify(dr)); ok('تنبيهات الأدوية في التوليد تلتقط الأدوية المحفوظة تلقائياً (ميتفورمين، ليفوثيروكسين)');
  const ls = await renv.DB.prepare('SELECT last FROM clients').first(); assert(ls.last > Date.now() / 1000 - 600, '1.92 آخر ظهور'); ok('1.92: فتح العميل تطبيق «زنها» يسجّل آخر ظهوره في المحطة (وقت فقط)');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات صورة الأدوية 1.86');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
