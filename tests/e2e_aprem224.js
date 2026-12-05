// 2.24 (طلب المالك): تذكير العملاء بموعد المتابعة — إعداد عام في «زنها Pro» (الافتراضي قبلها بيوم 8 مساءً، أو ميعاد آخر، أو مقفول)،
// وتخصيص أو قفل لعميل بعينه من تبويب «المواعيد»؛ يصل «زنها» مع المواعيد فيضبط التذكير، ومنبّه ذهبي بنغمة زنها و«أكّد حضوري» يصل الأخصائي.
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, env, hxCheck, cPoll, C, close } = await linked('aprem224', errs);
  const patchTones = () => m.evaluate(() => { window.__tones = []; const P = (window.AudioContext || window.webkitAudioContext).prototype, o = P.createOscillator; if (!P.__p) { P.__p = 1; P.createOscillator = function () { const x = o.call(this); setTimeout(() => window.__tones.push(x.frequency.value), 0); return x; }; } });
  const tmrDow = new Date(Date.now() + 864e5).getDay(), tk = await m.evaluate(() => { const x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); });
  await d.evaluate(() => DPApp.A.tab('appt')); await d.waitForSelector('.wkweekly'); await d.selectOption('#ww_d', String(tmrDow)); await d.fill('#ww_t', '18:30'); await d.click('[data-a="wkWeekly"]');
  await d.waitForSelector('.toast:has-text("مواعيد المتابعة الأسبوعية")'); await d.waitForTimeout(500); await cPoll();
  const ap = async () => (await m.evaluate(() => window.HissatiApp.remItems())).filter((x) => x.t === 'appt').map((x) => [x.d, x.m]);
  let A = await ap(); assert.deepStrictEqual(A.filter((x) => x[0] === tk), [[tk, 1200]], JSON.stringify(A));
  assert(/الافتراضي \(قبلها بيوم الساعة 8:00 م\)/.test(await d.textContent('.aprem')));
  await m.waitForTimeout(800); const row = env.DB._raw.prepare('SELECT mins, ats FROM remind').get(), ats = JSON.parse(row.ats || '[]'), want = await m.evaluate((k) => Math.round(new Date(k + 'T20:00').getTime() / 1000), tk);
  assert(ats.includes(want * 1000 > Date.now() ? want : want + 7 * 86400) && ats.every((x) => x * 1000 > Date.now() - 60000), 'التذكير المؤرَّخ لم يصل المحطة بوقته: ' + row.ats); assert(!JSON.parse(row.mins).length, 'الموعد لسه بيصحّي الجوال كل يوم: ' + row.mins);
  ok('المحطة تعرف وقت تذكير الموعد بتاريخه (مش ساعة كل يوم)، فالجوال يتصحّى في يوم التذكير بس — مهم للآيفون');
  ok('الافتراضي من غير ما الأخصائي يعمل حاجة: «زنها» يذكّر العميل قبل الموعد بيوم الساعة 8 مساءً، وتبويب المواعيد يقول كده');
  // الإعداد العام
  await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]'); await d.waitForSelector('#aprg_t');
  await d.fill('#aprg_t', '21:00'); await d.press('#aprg_t', 'Tab'); await d.waitForSelector('.toast:has-text("قبلها بيوم الساعة 9:00 م")'); await d.waitForTimeout(600); await cPoll();
  A = await ap(); assert(A.some((x) => x[0] === tk && x[1] === 1260), JSON.stringify(A));
  await d.selectOption('#aprg_on', '0'); await d.waitForSelector('.toast:has-text("بدون تذكير")'); await d.waitForTimeout(600); await cPoll(); assert.deepStrictEqual(await ap(), []);
  ok('الإعداد العام لكل العملاء: تغيير الساعة (9 م) يوصل العميل فوراً، و«مقفول لكل العملاء» يلغي التذكير عندهم');
  await d.selectOption('#aprg_on', '1'); await d.waitForSelector('#aprg_d'); await d.waitForTimeout(600);
  // عميل بعينه
  await d.evaluate(() => DPApp.A.pick(DPApp.S.clients[0].code)); await d.evaluate(() => DPApp.A.tab('appt')); await d.waitForSelector('#apr_m');
  await d.selectOption('#apr_m', 'cus'); await d.waitForSelector('#apr_t'); await d.fill('#apr_t', '19:00'); await d.press('#apr_t', 'Tab'); await d.waitForSelector('.toast:has-text("الساعة 7:00 م")'); await d.waitForTimeout(600); await cPoll();
  A = await ap(); assert(A.some((x) => x[0] === tk && x[1] === 1140), JSON.stringify(A)); let c = await C(); assert.strictEqual(c.apRem.m, 'cus');
  await d.selectOption('#apr_m', 'off'); await d.waitForSelector('.toast:has-text("بدون تذكير")'); await d.waitForTimeout(600); await cPoll(); assert.deepStrictEqual(await ap(), []);
  await d.selectOption('#apr_m', 'def'); await d.waitForTimeout(900); await cPoll(); A = await ap(); assert(A.some((x) => x[0] === tk && x[1] === 1260), JSON.stringify(A));
  ok('لعميل معيّن: «ميعاد مخصّص له» (7 م) أو «بدون تذكير» — والرجوع لـ«الافتراضي» ياخد الإعداد العام تاني');
  // المنبّه الذهبي
  const it = (await m.evaluate(() => window.HissatiApp.remItems())).find((x) => x.t === 'appt' && x.d === tk);
  await patchTones(); await m.evaluate((x) => window.HissatiApp.alarm([x]), it); await m.waitForSelector('#alm.alm-appt');
  const g = await m.evaluate(() => { const c = document.querySelector('#alm .alm-card'); return { bg: getComputedStyle(c).backgroundImage, t: c.textContent }; });
  assert(/linear-gradient/.test(g.bg) && /255, 196, 77|245, 158, 11/.test(g.bg), g.bg); assert(/بكرة/.test(g.t) && /6:30 م/.test(g.t) && /أكّد حضوري/.test(g.t) && /تذكير موعد/.test(g.t), g.t);
  await m.waitForTimeout(400); const tones = await m.evaluate(() => window.__tones); assert(tones.includes(2093) || tones.some((f) => f > 2000), JSON.stringify(tones));
  ok('المنبّه بشكل ولون مختلف: بطاقة ذهبية «⏰ تذكير موعد — بكرة 6:30 م» بنغمة زنها الصاعدة (مش الرنّة العادية)');
  const plain = await m.evaluate(() => { window.HissatiApp.alarm([{ t: 'water', m: 600 }]); const e = document.getElementById('alm'); const r = [e.className, getComputedStyle(e.querySelector('.alm-card')).backgroundImage]; e.remove(); return r; });
  assert(!/alm-appt/.test(plain[0]) && !/245, 158, 11/.test(plain[1]), JSON.stringify(plain));
  await m.evaluate((x) => window.HissatiApp.alarm([x]), it); await m.click('#alm [data-act="apOk"]'); await m.waitForSelector('#alm', { state: 'detached' });
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.evaluate(() => DPApp.A.tab('appt')); assert(/أكّد العميل/.test(await d.textContent('.wktab')));
  ok('التذكيرات العادية (الماء…) فضلت بشكلها؛ و«أكّد حضوري» من المنبّه يقفله ويوصل الأخصائي «✓ أكّد العميل»');
  // التطبيق مفتوح: المنبّه يرن في يومه بس
  const tick = await m.evaluate(() => { const S = window.HissatiApp.state(); const items = window.HissatiApp.remItems().filter((x) => x.t === 'appt'); return items.every((x) => x.d) && items.length; });
  assert(tick >= 1); ok('بنود المواعيد مربوطة بتاريخها، فالمنبّه وهو مفتوح يرن يوم التذكير بس (مش كل يوم 8 م)');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختبارات تذكير العملاء بالمواعيد 2.24');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
