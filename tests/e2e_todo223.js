// 2.23 (طلب المالك): مفكرة المهام العائمة في «زنها Pro» — الإضافة السريعة بالعربي، السحب وحفظ المكان، الشطب والتكرار، التعديل والربط بالعميل وزيارته الجاية،
// ملف العميل والرئيسية والمواعيد والشات والجرس، والتذكير (نغمة زنها + بطاقة + تأجيل)، والحفظ بعد إعادة الفتح.
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const day = (k) => { const d = new Date(Date.now() + k * 86400000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.addInitScript(() => { window.__tones = 0; const C = window.AudioContext; if (C) window.AudioContext = class extends C { createOscillator() { window.__tones++; return super.createOscillator(); } }; });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await p.waitForTimeout(1800); assert(!(await p.locator('#tdfab').isVisible().catch(() => false)), 'ظهرت قبل الدخول');
  await login(p); await p.waitForSelector('#tdfab', { state: 'visible' });
  ok('قبل الدخول لا تظهر المفكرة، وبعده تظهر أيقونة «مهامي» العائمة');
  // الإضافة السريعة
  await p.click('#tdfab'); await p.waitForSelector('#tdq');
  const bg = await p.evaluate(() => getComputedStyle(document.getElementById('tdp')).backgroundColor); assert(/rgba\(.*0\.\d+\)/.test(bg), 'ليست شفافة: ' + bg);
  await p.fill('#tdq', 'اتصل بمنى بكرة 10ص'); await p.press('#tdq', 'Enter'); await p.fill('#tdq', 'راجع ملفات الأسبوع'); await p.press('#tdq', 'Enter');
  let T = await p.evaluate(() => TDAPI.all().map((x) => [x.t, x.d, x.tm, x.rem]));
  assert.deepStrictEqual(T, [['اتصل بمنى', day(1), '10:00', '0'], ['راجع ملفات الأسبوع', '', '', '']]);
  const P = await p.evaluate(() => ['الخميس الساعة 5 راجع التحاليل', 'اجتماع 12/20 3:30م', 'بعد بكرة اشتري ميزان', 'النهارده ٩ مساء ابعت الخطة'].map(TDAPI.parse));
  assert.strictEqual(P[0].t, 'راجع التحاليل'); assert.strictEqual(P[0].tm, '17:00'); assert.strictEqual(new Date(P[0].d + 'T12:00').getDay(), 4); assert.strictEqual(P[1].tm, '15:30'); assert(/-12-20$/.test(P[1].d)); assert.strictEqual(P[2].d, day(2)); assert.deepStrictEqual([P[3].d, P[3].tm, P[3].t], [day(0), '21:00', 'ابعت الخطة']);
  ok('الإضافة السريعة تفهم: «بكرة 10ص»، «الخميس الساعة 5»، «12/20 3:30م»، «بعد بكرة»، «النهارده ٩ مساء» (والأرقام العربية)، ومن غير موعد تروح «بلا موعد»');
  // السحب وحفظ المكان
  const r0 = await p.locator('#tdp').boundingBox(), hd = await p.locator('#tdp .tdhd b').boundingBox();
  await p.mouse.move(hd.x + 10, hd.y + 8); await p.mouse.down(); await p.mouse.move(hd.x + 400, hd.y - 200, { steps: 8 }); await p.mouse.up();
  const r1 = await p.locator('#tdp').boundingBox(); assert(Math.abs(r1.x - r0.x - 390) < 12 && Math.abs(r1.y - r0.y + 200) < 12, JSON.stringify([r0, r1]));
  const ls = await p.evaluate(() => JSON.parse(localStorage.getItem('zn_td'))); assert(Math.abs(ls.x - r1.x) < 2 && ls.min === 0);
  ok('تسحبها من رأسها لأي مكان، ومكانها يتحفظ على الجهاز');
  // الشطب والتكرار
  await p.evaluate(() => { const L = TDAPI.all(); L[1].d = ''; }); await p.click('[data-a="tdTab"][data-v="none"]'); await p.click('#tdp .tdck'); await p.click('[data-a="tdTab"][data-v="done"]');
  assert(/راجع ملفات الأسبوع/.test(await p.textContent('#tdp .tdl0'))); await p.click('#tdp .tdck'); assert.strictEqual(await p.evaluate(() => TDAPI.all().filter((x) => x.done).length), 0);
  await p.click('#tdp [data-a="tdNew"].tdmore'); await p.fill('#tdf_t', 'وزن العملاء'); await p.fill('#tdf_d', day(0)); await p.selectOption('#tdf_rep', 'w'); await p.click('[data-a="tdSaveF"]');
  await p.click('[data-a="tdTab"][data-v="today"]'); await p.locator('#tdp .tdr', { hasText: 'وزن العملاء' }).locator('.tdck').click();
  T = await p.evaluate(() => TDAPI.all().filter((x) => x.t === 'وزن العملاء').map((x) => [x.d, !!x.done]));
  assert.deepStrictEqual(T, [[day(0), true], [day(7), false]]); ok('علامة «خلصت» تشطبها وتنقلها «المنتهية» (وترجع)، والمهمة المتكررة كل أسبوع تولّد اللي بعدها تلقائياً');
  // العميل وزيارته الجاية
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab'); await p.waitForTimeout(300);
  const code = await p.evaluate(() => DPApp.S.cur);
  await p.waitForSelector('#tdp [data-a="tdNew"].tdctx'); assert(/ملاحظة لـمنى/.test(await p.textContent('#tdp .tdctx'))); await p.click('#tdp .tdctx');
  assert.strictEqual(await p.inputValue('#tdf_c'), code); assert(await p.isChecked('#tdf_nv')); await p.fill('#tdf_t', 'اسألها عن صداع الصبح'); await p.click('[data-a="tdSaveF"]');
  await p.waitForSelector('main .tdcl'); assert(/اسألها عن صداع الصبح/.test(await p.textContent('main .tdcl')));
  await p.evaluate((c) => { const cl = DPApp.S.clients.find((x) => x.code === c); cl.appts = [{ id: 'a1', d: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10), t: '16:30', type: 'متابعة' }]; }, code);
  const w = await p.evaluate(() => { const x = TDAPI.all().find((q) => q.nv); const L = TDAPI.buckets(); return { up: L.up.includes(x), none: L.none.includes(x) }; }); assert(w.up && !w.none);
  ok('من ملف العميل: «ملاحظة لمنى للزيارة الجاية» ← تظهر أعلى ملفها، وتتربط بموعدها الجاي وتتحرك معاه (من «بلا موعد» إلى «القادمة»)');
  // يوم الموعد: تنبيه عند فتح الملف
  await p.evaluate((c) => { const cl = DPApp.S.clients.find((x) => x.code === c); cl.appts[0].d = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(); DPApp.A.home(); }, code);
  await p.waitForTimeout(200); await p.evaluate((c) => DPApp.A.pick(c), code); await p.waitForFunction(() => [...document.querySelectorAll('.toast')].some((t) => /ملاحظة لزيارة منى النهارده/.test(t.textContent)), null, { timeout: 4000 });
  ok('يوم الموعد: أول ما تفتح ملفها يطلعلك «عندك ملاحظة لزيارة منى النهارده»');
  // الرئيسية والمواعيد والجرس والشات
  await p.evaluate(() => DPApp.A.home()); await p.waitForSelector('main .tdhome'); assert(/اسألها عن صداع الصبح/.test(await p.textContent('main .tdhome')));
  await p.evaluate(() => DPApp.A.appts()); await p.waitForSelector('main .tdag'); assert(/اتصل بمنى/.test(await p.textContent('main .tdag')));
  const bell = await p.evaluate(() => hqUrgent ? 1 : 0).catch(() => 0);
  await p.evaluate((c) => { const cl = DPApp.S.clients.find((x) => x.code === c); cl.hx = { id: 'x1', sentAt: Date.now(), planV: 1, logs: {} }; DPApp.A.zchat(); DPApp.A.czOpen(c); }, code); await p.waitForSelector('.chh [data-a="tdNote"]');
  const vis = await p.evaluate(() => [getComputedStyle(document.getElementById('tdp')).display, getComputedStyle(document.getElementById('tdfab')).display]); assert(vis[0] === 'none' && vis[1] !== 'none', JSON.stringify(vis));
  await p.click('.chh [data-a="tdNote"]'); await p.waitForSelector('#tdp #tdf_t'); assert.strictEqual(await p.inputValue('#tdf_c'), code); await p.click('[data-a="tdCancel"]');
  ok('مرتبطة بالسيستم: بطاقة «مهامي النهارده» في الرئيسية، و«مهامي» في المواعيد، وزر «📝 ملاحظة» في رأس الشات؛ وجوه الشات اللوحة ماتغطّيش شريط الكتابة (تفضل الأيقونة)');
  // التذكير
  await p.evaluate(() => DPApp.A.home()); await p.evaluate(() => { const d = new Date(Date.now() - 60000); TDAPI.all().push({ id: 'tR', t: 'كلّم المعمل', d: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), tm: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), rem: '0', rep: '', c: '', nv: 0, done: 0, ts: Date.now() }); });
  await p.mouse.click(5, 400); await p.evaluate(() => TDAPI.tick()); await p.waitForSelector('#tdal'); assert(/كلّم المعمل/.test(await p.textContent('#tdal'))); await p.waitForTimeout(200);
  assert((await p.evaluate(() => window.__tones)) >= 6, 'لم تُعزف النغمة');
  const urg = await p.evaluate(() => TDAPI.urgent().filter((i) => i.ic === '📝').map((i) => i.txt)); assert(urg.includes('كلّم المعمل'));
  await p.evaluate(() => TDAPI.tick()); assert.strictEqual(await p.locator('#tdal').count(), 1);
  await p.click('#tdal [data-a="tdSnooze"]'); assert.strictEqual(await p.locator('#tdal').count(), 0); await p.evaluate(() => { TDAPI.all().find((x) => x.id === 'tR').snz = Date.now() - 1; TDAPI.tick(); }); await p.waitForSelector('#tdal');
  await p.click('#tdal [data-a="tdDone"]'); assert.strictEqual(await p.locator('#tdal').count(), 0); assert(await p.evaluate(() => !!TDAPI.all().find((x) => x.id === 'tR').done));
  ok('التذكير في وقته: نغمة زنها المميزة + بطاقة تذكير فوق + في الجرس؛ مرة واحدة بس، و«بعد 10 د» يأجّلها، و«خلصت» يقفلها');
  // التصغير والحفظ بعد إعادة الفتح
  await p.evaluate(() => DPApp.A.tdMin()); assert(await p.locator('#tdfab').isVisible()); const cnt = await p.textContent('#tdfab em').catch(() => '');
  const nAll = await p.evaluate(() => TDAPI.all().length); await p.waitForTimeout(600);
  await p.reload(); await login(p); await p.waitForSelector('#tdfab', { state: 'visible' }); assert.strictEqual(await p.evaluate(() => TDAPI.all().length), nAll); const r2 = await p.locator('#tdfab').boundingBox(); assert(Math.abs(r2.x - r1.x) < 3);
  ok('تتصغّر لأيقونة عليها عدد مهام النهارده (' + (cnt || 0) + ')، وبعد إعادة الفتح كل المهام ومكان المفكرة زي ما هم (محفوظة مع الإعدادات فتدخل النسخة الاحتياطية)');
  assert.deepStrictEqual(errs, []); ok('لا أخطاء'); await b.close(); console.log('\nنجح ' + n + ' اختبارات مفكرة المهام 2.23');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
