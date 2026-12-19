// 3.16 «الحصة وحدة واحدة» + «مطبخ الورقة» في نظام الحصص:
// (1) الأصناف المعدودة حصتها عدد صحيح (تفاحة، بيضة، 8 لوز) والجرامات بنفس النسبة؛ (2) العرض في الاستوديو عدد صحيح، و+ يزوّد حصة كاملة (بيضتين ← 3 بيضات)؛
// (3) مطبخ الورقة بأطباق الجرامات محوّلة لحصص، بفلاتر وفيديو ما بيتحمّلش قبل الضغط، والإضافة بمعاينة؛ (4) حساسية البيض تخفي أطباق البيض. SHOT=<بادئة> يحفظ لقطات.
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), url = require('url'), fs = require('fs'), login = require('./auth_helper');
const E = require('../src/engine.js'), D = require('../src/data.json'), SHOT = process.env.SHOT;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  // ---- وحدات
  const by = {}; D.foods.forEach((f) => { by[f.n] = f; });
  assert.strictEqual(by['تفاح'].upe, 1); assert.strictEqual(by['بيضة كاملة'].upe, 1); assert.strictEqual(by['لوز'].upe, 8); assert.strictEqual(by['تفاح'].gpe, 101) /* 3.19 USDA 171688 */; assert.strictEqual(by['تفاح'].upe0, 0.8427);
  assert.strictEqual(by['موز'].upe, 0.5); /* 3.19 USDA 173944 نص موزة متوسطة */ assert(!by['دونات Doughnut سادة'].upe0, 'الدونات اتغيّرت قيمتها');
  ok('الحصة وحدة واحدة: تفاحة = 120 جم، بيضة، 8 حبات لوز (الأصلي محفوظ في upe0)، والكسر المنزلي (نص موزة) والفرق الكبير (دونات) زي ما هم');
  const before = fs.readFileSync(path.join(__dirname, '../src/data.json'), 'utf8'); require('child_process').execFileSync('node', [path.join(__dirname, '../tools/por316/unify.js')]);
  assert.strictEqual(fs.readFileSync(path.join(__dirname, '../src/data.json'), 'utf8'), before); ok('سكريبت التوحيد idempotent (تشغيله تاني ما بيغيّرش حاجة)');
  const MEAS = /^(جم|مل|كوب|ملعقة كبيرة|ملعقة صغيرة)$/; let bad = 0, tot = 0;
  for (const k of [0, 1, 2]) for (const c0 of require('./fixtures/zc_mock_clients.json').clients) { const c = JSON.parse(JSON.stringify(c0)); c.plan = null; c.kind = 'ex'; E.planWeek(c, D).days.forEach((d) => d.slots.forEach((s) => s.lines.forEach((l) => { const f = by[l.name]; if (!f || MEAS.test(f.us) || !(f.upe >= 0.75)) return; tot++; if (/[½¼¾⅓⅔]/.test(l.text)) bad++; }))); }
  assert(tot > 100); assert.strictEqual(bad, 0); ok('خطط المحرك: ' + tot + ' سطر لأصناف معدودة كلها أعداد صحيحة (من غير ½ ولا ¼)');
  assert.strictEqual(E.lineText(by['تفاح'], 2), '2 حبات صغيرة جدًا تفاح بقشره'); assert.strictEqual(E.lineText(by['بيض مسلوق'], 3), '3 بيضات بيض مسلوق كبير'); assert.strictEqual(E.lineText(by['بيضة كاملة'], 2).split(' ')[0], '2');
  ok('المضاعفات في المحرك: حصتين تفاح = تفاحتين، 3 حصص = 3 بيضات');
  const src = fs.readFileSync(path.join(__dirname, '../src/exchange/kitchen316_data.js'), 'utf8'); const PKZ = new Function(src + ';return PKZ')();
  assert(PKZ.k.length > 900); assert(PKZ.k.every((a) => a[7].length >= 4 && a[7].every((x) => Number.isInteger(x) && x >= 0)));
  assert(PKZ.k.every((a) => { for (let i = 0; i < a[7].length; i += 2) { const f = by[PKZ.n[a[7][i]]]; if (!f) return false; if (f.st === 1 && !MEAS.test(f.us) && f.upe === 1 && a[7][i + 1] % 2) return false; } return true; }));
  assert(PKZ.k.filter((a) => a[9]).every((a) => /^[-_A-Za-z0-9]{11}$/.test(a[9])));
  ok('بيانات المطبخ: ' + PKZ.k.length + ' طبق كل مكوّناتها أصناف من نظام الحصص، والبيضة/التفاحة بحصص كاملة، وروابط الفيديو معرّفات سليمة');
  // ---- الواجهة
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errs = [], ext = [];
  pg.on('pageerror', (e) => errs.push(String(e))); pg.on('dialog', (d) => d.accept()); pg.on('request', (r) => { if (/^https?:/.test(r.url())) ext.push(r.url()); }); await pg.route(/youtube-nocookie/, (r) => r.abort()); await pg.route(/i\.ytimg\.com/, (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#e9a23b"/><stop offset="1" stop-color="#7a3d12"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><circle cx="110" cy="95" r="44" fill="#f7e7c4"/><circle cx="110" cy="95" r="18" fill="#f2b632"/><circle cx="215" cy="85" r="34" fill="#d9c27a"/><text x="160" y="168" font-size="12" fill="#fff" text-anchor="middle" font-family="sans-serif">test thumbnail</text></svg>' }));      // من غير شبكة في الاختبار
  await pg.goto(url.pathToFileURL(path.resolve(__dirname, '../admin.html')).href); await login(pg);
  async function client(name, egg) {
    await pg.evaluate(() => DPApp.A.new('ex')); await pg.fill('[data-f="name"]', name); await pg.selectOption('[data-f="sex"]', 'أنثى');
    for (const [k, v] of [['age', '34'], ['weight', '78'], ['height', '163']]) await pg.fill(`[data-f="${k}"]`, v); await pg.press('[data-f="height"]', 'Tab');
    await pg.evaluate((egg) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); if (egg) c.allergens = ['حساسية البيض']; c.goal = DATA.settings.goals[1][0]; c.activity = DATA.settings.activity[1][0]; c.gen = { step: 4, rev: 1 }; c.bmrF = 'mifflin'; c.n48 = { bmrF: 1, goal: 1, activity: 1 }; c.need48 = 1; DPApp.A.tab('gen'); }, egg);
    await pg.waitForSelector('.geneqv'); await pg.evaluate(() => DPApp.A.f246Go(2)); await pg.waitForSelector('.eqtbl'); await pg.click('[data-a="genEqSug"]'); await pg.waitForSelector('.eqdist');
    await pg.click('[data-a="genEqDist"]'); await pg.evaluate(() => DPApp.A.f246Go(3)); await pg.waitForSelector('.geneqv select[data-gp]');
    await pg.click('.f246act [data-a="f246Go"][data-v="4"]'); await pg.waitForSelector('.f246pages');
    await pg.evaluate(() => DPApp.A.genOpen(5)); await pg.waitForSelector('[data-a="exStudioOpen"]'); await pg.click('[data-a="exStudioOpen"]');
    const SEL = 'iframe[title="استوديو الحصص"]'; await pg.waitForSelector(SEL); const f = await (await pg.$(SEL)).contentFrame(); await f.waitForSelector('#meal0 .food'); return f;
  }
  let f = await client('عميلة الحصص');
  const qty = await f.locator('.food .qty').allTextContents(); assert(qty.length > 5);
  assert(qty.every((t) => !/\d\.\d+\s*(حب|بيض|بياض|شريح)/.test(t)), qty.join(' | ')); assert(qty.every((t) => !/\d\.\d{2}\s*جم/.test(t)), 'جرامات بكسور عشرية');
  assert(await f.locator('#meal0 .pkopen').count() === 1, 'زر مطبخ الورقة مش ظاهر من أول فتح');
  ok('الاستوديو: الأعداد صحيحة والجرامات من غير كسور عشرية (' + qty.slice(0, 3).join(' / ') + ')');
  await f.evaluate(() => clearPlan()); if (await f.locator('#pop[open] .dlgfoot button.primary').count()) await f.locator('#pop[open] .dlgfoot button.primary').click();
  assert.strictEqual(await f.locator('#meal0 .food').count(), 0);
  await f.locator('#meal0 .pkopen').click(); await f.waitForSelector('.pkcard'); if (SHOT) await pg.screenshot({ path: SHOT + '_kitchen.png' });
  const tB = await f.locator('.pkcount b').textContent(); assert(/^\d+ طبق لـ/.test(tB)); assert.strictEqual(await f.locator('.pkcard').count(), 9);
  ok('«مطبخ الورقة» من بطاقة الوجبة: ' + tB + '، 9 في الصفحة');
  await f.locator('.pkchip', { hasText: 'بالفيديو' }).click(); await f.locator('.pkflags .pkchip', { hasText: 'مصر' }).click();
  const tV = await f.locator('.pkcount b').textContent(); assert(+tV.split(' ')[0] < +tB.split(' ')[0] && +tV.split(' ')[0] > 0);
  assert.strictEqual(await f.locator('.pkcard').filter({ hasNot: f.locator('.pkplay') }).count(), 0); if (SHOT) { await f.waitForTimeout(300); await pg.screenshot({ path: SHOT + '_cards.png' }); } ok('الفلاتر (بالفيديو + مصر): ' + tV + ' وكل كارت فيه زر فيديو');
  await f.fill('#pkq', 'بيض بالبطاطس'); await f.waitForFunction(() => document.querySelectorAll('.pkcard').length >= 1);
  await f.locator('.pkcard').first().locator('button.primary').click(); await f.waitForSelector('.pklines.big');
  assert.strictEqual(await f.locator('#pkvideo iframe').count(), 0); assert.strictEqual(ext.filter((u) => !/i\.ytimg\.com\/vi\//.test(u)).length, 0, ext.join()); assert(/i\.ytimg\.com\/vi\/[-_A-Za-z0-9]{11}\/hqdefault/.test(await f.locator('.pkposter img.pkthumb').getAttribute('src')));
  const lines = await f.locator('.pklines.big li').allTextContents(); assert(lines.some((t) => /^بيض مسلوق\d+ بيض/.test(t)), lines.join('|'));
  if (SHOT) { await f.waitForTimeout(300); await pg.screenshot({ path: SHOT + '_dish.png' }); } await f.locator('.pkposter').click(); await pg.waitForSelector('#zxvideo[open] iframe'); assert(/youtube-nocookie\.com\/embed\/[-_A-Za-z0-9]{11}/.test(await pg.locator('#zxvideo iframe').getAttribute('src'))); if (SHOT) await pg.screenshot({ path: SHOT + '_player.png' }); await pg.locator('#zxvideo button[aria-label="إغلاق"]').click(); await pg.waitForSelector('#zxvideo', { state: 'detached' });
  ok('الطبق: المكوّنات بالحصص (' + lines[0] + ')، وصورة الفيديو ظاهرة، والمشغل بيفتح في نافذة الصفحة بعد «شاهد الطريقة»');
  await f.locator('.dlgfoot button.primary').click(); await f.waitForSelector('#pop[open] .dlgfoot'); await f.locator('#pop[open] .dlgfoot button.primary').click();
  await f.waitForFunction(() => document.querySelectorAll('#meal0 .food').length >= 3);
  const egg = f.locator('#meal0 .food', { hasText: 'بيض مسلوق' }).first(), q0 = await egg.locator('.qty').textContent(), e0 = +(await egg.locator('.stepper .mid').textContent());
  await egg.locator('.stepper button').last().click();
  const egg2 = f.locator('#meal0 .food', { hasText: 'بيض مسلوق' }).first(), q1 = await egg2.locator('.qty').textContent(), e1 = +(await egg2.locator('.stepper .mid').textContent());
  assert.strictEqual(e1, e0 + 1); assert(new RegExp('^' + (e0 + 1) + ' ').test(q1), q1); if (SHOT) await pg.screenshot({ path: SHOT + '_eggs.png' });
  ok('الإضافة بمعاينة التعديل، والمضاعفات: + على البيض زوّد حصة كاملة (' + q0 + ' ← ' + q1 + ')');
  await f.evaluate(() => requestClose()); await pg.waitForTimeout(400);
  if (await pg.locator('iframe[title="استوديو الحصص"]').count()) { const btns = f.locator('#pop[open] .dlgfoot button'); for (let i = 0; i < await btns.count(); i++) { const t = await btns.nth(i).textContent(); if (/بدون|إغلاق|تجاهل|خروج/.test(t)) { await btns.nth(i).click(); break; } } }
  await pg.waitForSelector('iframe[title="استوديو الحصص"]', { state: 'detached', timeout: 10000 });
  f = await client('عميلة حساسية البيض', true);
  await f.locator('#meal0 .pkopen').click(); await f.waitForSelector('.pkcount'); await f.locator('.pkchip', { hasText: 'الوجبة دي بس' }).click(); await f.fill('#pkq', 'بيض'); await f.waitForTimeout(200);
  const eggCards = await f.locator('.pkcard .pklines', { hasText: 'بيض مسلوق' }).count(); assert.strictEqual(eggCards, 0); ok('حساسية البيض: مفيش طبق فيه بيض في المطبخ');
  assert.deepStrictEqual(errs, []); assert.strictEqual(ext.filter((u) => !/youtube-nocookie|i\.ytimg\.com\/vi\//.test(u)).length, 0, ext.join()); ok('بلا أخطاء ولا طلبات خارجية');
  await br.close(); console.log('\nنجح ' + n + ' فحوص (3.16 الحصة وحدة واحدة + مطبخ الورقة بالحصص)');
})().catch((e) => { console.error('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
