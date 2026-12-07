// 2.40 سؤال المحطة بإيقاع متكيّف في «زنها»: المحادثة 5 ث ← لحد 20 ث بلا جديد، ويرجع مع رسالة أو لمسة؛ برّه المحادثة 30 ← 60 ث، و90 ث مع الإشعارات
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, close } = await linked('poll240', errs);
  const G = () => m.evaluate(() => window.HissatiApp.pollx.gaps()), run = () => m.evaluate(() => window.HissatiApp.pollx.run());
  await m.evaluate(() => window.HissatiApp.pollx.idle(0)); let g = await G(); assert.deepStrictEqual([g.chat, g.main], [5000, 30000]);
  for (let i = 0; i < 4; i++) await run(); g = await G(); assert.strictEqual(g.idle, 4); assert.strictEqual(g.chat, 20000);
  for (let i = 0; i < 6; i++) await run(); g = await G(); assert.strictEqual(g.main, 60000);
  ok('بلا جديد: المحادثة 5 ← 20 ث، وبرّه المحادثة 30 ← 60 ث بعد 10 مرات');
  await m.click('.chatbtn'); await m.waitForSelector('.composer'); await m.evaluate(() => window.HissatiApp.pollx.idle(6)); await m.click('.composer textarea, .composer input'); g = await G(); assert.strictEqual(g.chat, 5000, 'لمسة في المحادثة ترجّع الإيقاع');
  ok('لمسة أو كتابة في المحادثة ترجّع السؤال لكل 5 ث');
  await m.evaluate(() => window.HissatiApp.pollx.idle(7));
  const code = await d.evaluate(() => DPApp.S.clients[0].code); await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code); await d.fill('#chIn', 'إزيك النهارده؟'); await d.click('[data-a="czSend"]').catch(() => d.press('#chIn', 'Enter'));
  await d.waitForTimeout(800); await run(); g = await G(); assert.strictEqual(g.idle, 0, 'رسالة جديدة ترجّع العدّاد'); assert.strictEqual(g.chat, 5000);
  ok('رسالة جديدة من الأخصائي ترجّع الإيقاع السريع فوراً');
  // الحلقة نفسها: في المحادثة مع idle=4 مفيش سؤال قبل 20 ث
  const reqs = []; m.on('request', (r) => { if (/\/v1\/inbox/.test(r.url())) reqs.push(Date.now()); });
  await m.evaluate(() => { window.HissatiApp.pollx.idle(4); }); await run(); reqs.length = 0; await m.waitForTimeout(9000); assert.strictEqual(reqs.length, 0, 'لا سؤال قبل 20 ث: ' + reqs.length);
  ok('الحلقة الفعلية تحترم الإيقاع (لا طلبات خلال 9 ث وهو على 20 ث)');
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::/.test(e)), []); await close(); console.log('\nنجح ' + n + ' اختبارات إيقاع السؤال 2.40');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
