// قياس الأسبوع وصور التقدم و«صفحتي الصحية» (0.53): بعد 7 أيام بطاقة «⚖ قياس الأسبوع» (تعليمات ثابتة، الوزن والخصر بأرقام عربية، صورة إنبودي/تحاليل)،
// وقبله بيوم «غداً موعد قياسك»؛ كل أسبوعين «📸 صورة التقدم» بموافقة منفصلة للنشر؛ «صفحتي الصحية» في «تقدّمي»؛ وكلها تصل «حصة» مشفّرة وتظهر في «الحضور» (قبل وبعد) والفرز.
const W = require('./wdg_helper'), assert = require('assert'), path = require('path'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, hxCheck, cPoll, C, close } = await linked('weekly', errs);
  await W.waitAll(m); assert.strictEqual(await m.locator('.wkc').count(), 1, 'في البداية: صورة البداية فقط'); assert(/صورة البداية/.test(await m.textContent('.wkc'))); await m.click('[data-act="postOpen"][data-v="b"]'); await m.click('[data-act="postWhy"][data-v="1"]'); await m.click('[data-act="postGo"]'); await W.closeSheet(m); await W.waitAll(m); assert.strictEqual(await m.locator('.wkc').count(), 0, '«تأجيل» بسبب يؤجلها'); await W.closeSheet(m);
  await m.evaluate(() => { window.HissatiApp.state().planAt = Date.now() - 6.2 * 864e5; }); await m.click('[data-act="tab"][data-v="plan"]'); await W.waitAll(m);
  assert(/غداً موعد قياسك الأسبوعي/.test(await m.textContent('.wkc'))); await W.closeSheet(m); await m.evaluate(() => { delete window.HissatiApp.state().bdSnooze; delete window.HissatiApp.state().mqSn; });
  await m.evaluate(() => { window.HissatiApp.state().planAt = Date.now() - 15 * 864e5; }); await m.click('[data-act="tab"][data-v="plan"]'); await W.waitAll(m);
  assert.strictEqual(await m.locator('.wkc').count(), 2, 'القياس + صورة التقدم');
  ok('«زنها»: «📸 صورة البداية» من أول يوم (و«تأجيل» بسبب يؤجلها)، وقبل الموعد بيوم «⏰ غداً موعد قياسك»، وبعد 7 أيام «⚖ قياس الأسبوع»، وكل شهر «📸 صورة التقدم»');
  await m.click('[data-act="wkGo"]'); await m.waitForSelector('#wkW'); assert(/على الريق بعد دخول الحمام/.test(await m.textContent('.scr')));
  await m.click('[data-act="wkSend"]'); await m.waitForSelector('.toast:has-text("اكتب وزنك")');
  await m.fill('#wkW', '٨٤٫٥'); await m.fill('#wkWs', '93');
  assert(!(await m.$('[data-act="wkPic"]')) && /بقت في «ملفي الصحي»/.test(await m.textContent('.scr')), '2.74: صور InBody والتحاليل مش في قياس الوزن');
  assert.strictEqual(await m.inputValue('#wkW'), '84.5'); await m.click('[data-act="wkSend"]'); await m.waitForSelector('.toast:has-text("وصل قياس الأسبوع")');
  ok('قياس الأسبوع: تعليمات ثابتة للقياس، الوزن إجباري (أرقام عربية ٨٤٫٥)، الخصر اختياري، ويُرسل (صور InBody والتحاليل اتنقلت لأقسامها في «ملفي الصحي»)');
  await W.waitAll(m); await m.click('[data-act="bdGo"]'); assert(await m.isDisabled('[data-act="bdSend"]'));
  const [fc2] = await Promise.all([m.waitForEvent('filechooser'), m.click('[data-act="bdPic"]')]); await fc2.setFiles(path.join(__dirname, 'fixtures/body.jpg')); await m.waitForSelector('.bdpv');
  assert(/بعد إخفاء الوجه/.test(await m.textContent('.consent'))); assert(!(await m.isChecked('#bdPub')), 'الموافقة على النشر غير مفعّلة افتراضياً'); await m.check('#bdPub'); await m.click('[data-act="bdSend"]'); await m.waitForSelector('.toast:has-text("صورة التقدم")');
  await W.waitAll(m); assert.strictEqual(await m.locator('.wkc').count(), 0, 'البطاقتان تختفيان'); await W.closeSheet(m);
  ok('صورة التقدم: تعليمات ثابتة، موافقة النشر منفصلة وغير مفعّلة افتراضياً وتذكر إخفاء الوجه، والبطاقتان تختفيان بعد الإرسال');
  // 2.74: صورة InBody بقت من «ملفي الصحي ← InBody»
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="progress"]').catch(() => { }); await m.click('[data-act="sub"][data-v="file"]'); await m.waitForSelector('.hfs [data-act="attInb"]');
  const [fc] = await Promise.all([m.waitForEvent('filechooser'), m.click('.hfs [data-act="attInb"]')]); await fc.setFiles(path.join(__dirname, 'fixtures/inbody.jpg')); await m.waitForSelector('.toast:has-text("وصلت صورة InBody")');
  // 0.60: «صفحتي الصحية» انتقلت من «تقدّمي» إلى «أنا»
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="progress"]'); const hp = await m.textContent('.hp'); assert(/صفحتي الصحية/.test(hp) && /84.5 كجم/.test(hp) && /خصر 93/.test(hp) && /موعد القياس القادم/.test(hp), hp); assert(await m.locator('.hpb img').count() === 1);
  ok('«صفحتي الصحية» في «أنا»: بياناتي، القياسات الأسبوعية بالأسهم، موعد القياس القادم، وصور التقدم');
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); let c = await C();
  assert.strictEqual(c.weight, 84.5); assert.strictEqual(c.hx.checks[0].waist, 93); assert(c.hx.bodies[0].pub); assert(c.med.visits.some((v) => v.w === 84.5 && v.waist === 93));
  await d.click('.rail [data-a="home"]'); const td = await d.textContent('.wktodo'); assert(/قياس أسبوعي جديد/.test(td) && /صورة تقدم جديدة/.test(td), td);
  await d.click('.wktodo .wkgo:has-text("قياس أسبوعي جديد")'); await d.waitForSelector('.ci'); const ci = await d.textContent('.ci'); assert(/قياسات «زنها» الأسبوعية/.test(ci) && /في «الوسائط»/.test(ci), ci);      // 2.02: الصور في «الوسائط»
  await d.click('.rail [data-a="home"]'); await d.click('.wktodo .wkgo:has-text("صورة تقدم جديدة")'); await d.waitForSelector('main .mdba img'); assert(/يوافق على نشر/.test(await d.textContent('main .mdcard')));
  await d.click('main .mdseg [data-v="inb"]'); await d.click('main .mdgrid img'); await d.waitForSelector('.cizoom img'); await d.click('.cizoom');
  ok('«حصة»: القياس يحدّث الوزن ويُضاف زيارة في الملف الطبي، والصور تظهر في «الوسائط» (قبل وبعد وحالة الموافقة، InBody) مع تكبير، والفرز ينبّه للجديد');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختبارات القياس الأسبوعي');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
