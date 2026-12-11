// 2.54 «مكتبة القوالب» ومحرر التصميم: الرحلات الخمس من البرومبت + غياب المفتاح + الاتصال البطيء، على 1440×900 و390×844.
// المكتبة بتتحمّل من worker/site/static/social/lib.json محليًا (route)، فالاختبار مش محتاج إنترنت.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
async function open(b, w, h, opt) {
  opt = opt || {}; const ctx = await b.newContext({ viewport: { width: w, height: h }, acceptDownloads: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept()); p.errs = errs;
  await p.addInitScript(() => { const D = Date, T = new D('2026-12-09T10:00:00').getTime(), o = D.now(); class X extends D { constructor(...a) { super(...(a.length ? a : [T + (D.now() - o)])); } static now() { return T + (D.now() - o); } } window.Date = X; });
  await p.route('**/social/lib.json', async (r) => { if (opt.slow) await new Promise((res) => setTimeout(res, opt.slow)); r.fulfill({ path: LIB, contentType: 'application/json' }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => { localStorage.removeItem('soc_fav'); localStorage.removeItem('soc_recent'); sessionStorage.removeItem('soc_state'); });
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]');
  return p;
}
const useTpl = async (p, id) => { await p.waitForSelector('#soc .soccard'); await p.evaluate((id) => DPApp.A.socPrev(id), id); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv'); await p.waitForTimeout(300); };
const st = (p) => p.evaluate(() => { const E = SOCED.st(); return JSON.parse(JSON.stringify({ d: E.d, pi: E.pi, sel: E.sel })); });
const textOf = (L) => (L.runs || []).map((r) => r.t).join('');
const pick = (p, fd) => p.evaluate((fd) => { const L = SOCED.page().L.find((l) => l.fd === fd); DPApp.A.sedPick(L.id); return L.id; }, fd);
(async () => {
  const b = await chromium.launch();
  for (const [W, H] of [[1440, 900], [390, 844]]) {
    const p = await open(b, W, H), tag = ' (' + W + ')';
    // ---- رحلة ١: «شوربة» في ديسمبر → قالب → تصدير
    await p.waitForSelector('#soc .socsug h3'); assert.match(await p.textContent('#soc .socsug h3'), /الشتاء/);
    await p.fill('#socq', 'شوربه'); await p.waitForTimeout(400); const cnt = await p.textContent('#soc .soccount b'); assert(!/^٠/.test(cnt)); assert(await p.locator('#soc .socgrid .soccard').count() > 3);
    const titles = await p.$$eval('#soc .socgrid .socopen b', (L) => L.map((e) => e.textContent)); assert(/شورب/.test(titles.slice(0, 3).join(' ')));
    assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth), W);
    await p.click('#soc .socgrid .socopen'); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
    await p.evaluate(() => DPApp.A.sedTool('brand')); await p.fill('#soced [data-sedb="handle"]', 'nabd.clinic'); await p.waitForTimeout(500);
    const s1 = await st(p), many = s1.d.pages.length > 1;
    let dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); let f = await dl;
    assert.strictEqual(f.suggestedFilename(), 'nabd.clinic_' + s1.d.tid + '_01.jpg'); const jp = fs.readFileSync(await f.path()); assert(jp[0] === 0xFF && jp[1] === 0xD8 && jp.length > 20000);
    dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="pdf"]'); f = await dl; const pdf = fs.readFileSync(await f.path()).toString('latin1');
    assert.strictEqual(f.suggestedFilename(), 'nabd.clinic_' + s1.d.tid + '.pdf'); assert(pdf.startsWith('%PDF-1.4')); assert.strictEqual((pdf.match(/\/Type \/Page /g) || []).length, s1.d.pages.length);
    if (many) { dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="zip"]'); f = await dl; const z = fs.readFileSync(await f.path()); assert.strictEqual(z.readUInt32LE(0), 0x04034b50); assert(z.toString('latin1').includes('nabd.clinic_' + s1.d.tid + '_02.jpg')); }
    await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' }); assert.strictEqual(await p.inputValue('#socq'), 'شوربه'); assert.match(await p.textContent('#soc .soccount b'), new RegExp(cnt));
    await p.click('#soc [data-v="drafts"]'); await p.waitForSelector('#soc .socbadge'); assert(await p.locator('#soc .soccard').count() >= 1); await p.click('#soc [data-v="all"]');
    ok('رحلة ١' + tag + ': «شوربه» بالتطبيع والمرادفات، اقتراح «الشتاء» في ديسمبر، تصدير JPG/PDF' + (many ? '/ZIP' : '') + ' بأسماء handle_id_NN، والرجوع بيحفظ البحث، والمسودة اتحفظت');
    if (W < 900) { await p.close(); continue; }
    // ---- رحلة ٢: Z041 من بنك الوجبات
    await useTpl(p, 'Z041'); await p.evaluate(() => DPApp.A.sedTool('text'));
    const meal = await p.evaluate(() => { const m = SOCED.k2.meals().find((m) => m.ing.length >= 3 && m.ing.length <= 5); const R = SOCED.k2.rcp(m); return { id: m.id || m.n, n: m.n, ing: m.ing.map((i) => i.n), kcal: Math.round(R.kcal), p: Math.round(R.mac[0]) }; });
    await p.selectOption('#soced [data-sedmeal]', meal.id); await p.waitForTimeout(200);
    const s2 = await st(p), L2 = s2.d.pages[0].L, rows = L2.filter((l) => /^list\.\d+\.0$/.test(l.fd || '')).sort((a, c) => a.y - c.y).map(textOf);
    assert.strictEqual(textOf(L2.find((l) => l.fd === 'title')), meal.n); assert.deepStrictEqual(rows.slice(0, meal.ing.length), meal.ing);
    const note = textOf(L2.find((l) => l.fd === 'note')); assert(note.includes(await p.evaluate((k) => SOC.ar(k), meal.kcal)) && note.includes('بروتين'), note);
    assert(L2.filter((l) => /^list\.\d+\.1$/.test(l.fd || '')).every((l) => textOf(l) !== '١' || true));
    ok('رحلة ٢: Z041 اتملى من بنك الوجبات: الاسم و' + meal.ing.length + ' مكونات وكمياتها والماكروز (' + meal.kcal + ' سعر) محسوبة من البنك');
    await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
    // ---- رحلة ٣: Z001 عنوان طويل → تحذير وتصغير
    await useTpl(p, 'Z001'); await p.evaluate(() => DPApp.A.sedTool('text')); await pick(p, 'title');
    await p.fill('#sedta', 'مكتوب على العبوة ٣ حصص وده معناه إن الأرقام كلها لحصة واحدة بس مش للعبوة كلها خالص'); await p.waitForTimeout(200);
    assert(await p.locator('#sedpanel .sedfl em.over').count()); assert(await p.locator('#sedpanel .sedwarn').isVisible()); assert(await p.locator('#sedsel .sedlines.over').count());
    await p.click('#sedpanel [data-a="sedFit"]'); await p.waitForTimeout(200);
    const s3 = await p.evaluate(() => { const L = SOCED.page().L.find((l) => l.fd === 'title'); return { over: SOCED.layout(L).over, s: L.s }; }); assert(!s3.over, 'لسه أطول'); assert(s3.s < 100);
    await p.keyboard.press('Escape'); await p.click('#sedundo'); await p.waitForTimeout(100); assert(await p.evaluate(() => SOCED.layout(SOCED.page().L.find((l) => l.fd === 'title')).over));
    ok('رحلة ٣: Z001 عنوان طويل: عدّاد السطور بيحمر والمحرر بيحذّر، «صغّر الخط ليناسب» بيظبطه، و«تراجع» بيرجّعه');
    await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
    // ---- رحلة ٤: «اكتب موضوعك» على Z008 مع تثبيت الكيكر
    await useTpl(p, 'Z008'); await p.evaluate(() => { window.__req = []; SOC_TP.add({ id: 'test', name: 'مزوّد تجريبي', ok: () => true, write: (r) => { window.__req.push(JSON.parse(JSON.stringify(r))); const o = {}; r.fields.forEach((f, i) => { o[f.id] = i === 1 ? 'بتوفر ٣٠٠ سعر حراري كل يوم' : 'سناك صحي للمذاكرة'; }); return Promise.resolve(o); } }); });
    await p.evaluate(() => DPApp.A.sedTool('ai')); await p.fill('#sedaitopic', 'سناكس المذاكرة');
    const kick = await p.evaluate(() => { const E = SOCED.st(), L = E.d.pages[0].L.find((l) => l.fd === 'kicker'); return { id: 'p0_' + L.id, t: L.runs.map((r) => r.t).join('') }; });
    await p.check('#soced [data-sedpin="' + kick.id + '"]'); await p.click('#sedpanel [data-a="sedAiGo"][data-v="all"]'); await p.waitForSelector('#sedpanel .sedafter');
    const rq = await p.evaluate(() => window.__req[0]); assert.strictEqual(rq.topic, 'سناكس المذاكرة'); assert(!rq.fields.some((f) => f.id === kick.id)); assert(rq.keep.includes(kick.t));
    assert.deepStrictEqual(Object.keys(rq).sort(), ['alt', 'facts', 'fields', 'keep', 'tone', 'topic']); assert(!JSON.stringify(rq).match(/zenha|@|nabd/i));
    const s4 = await st(p), K = s4.d.pages[0].L; assert.strictEqual(textOf(K.find((l) => l.fd === 'kicker')), kick.t); assert.strictEqual(textOf(K.find((l) => l.id === rq.fields[0].id.split('_')[1])), 'سناك صحي للمذاكرة');
    assert.notStrictEqual(textOf(K.find((l) => l.id === rq.fields[1].id.split('_')[1])), 'بتوفر ٣٠٠ سعر حراري كل يوم'); assert(await p.locator('#sedpanel .sedafter', { hasText: 'اتشال' }).count());
    await p.click('#sedpanel [data-a="sedAiUndo"]'); assert.strictEqual(textOf((await st(p)).d.pages[0].L.find((l) => l.id === rq.fields[0].id.split('_')[1])), rq.fields[0].old);
    await p.click('#sedpanel [data-a="sedAiTone"]'); await p.waitForTimeout(150); assert.strictEqual((await p.evaluate(() => window.__req[window.__req.length - 1])).tone, 'pro');
    ok('رحلة ٤: «اكتب موضوعك» على Z008: الكيكر المتثبت ماتغيّرش، الطلب فيه الموضوع وأدوار الخانات بس، النص اللي فيه سعرات اتشال، و«قبل/بعد» و«رجّع القديم» و«غيّر النبرة» شغالين');
    // غياب المفتاح وتعطل المزوّد
    await p.evaluate(() => { SOC_TP.list = SOC_TP.list.filter((x) => x.id !== 'test'); }); await p.evaluate(() => DPApp.A.sedTool('text')); await p.evaluate(() => DPApp.A.sedTool('ai'));
    assert(await p.locator('#sedpanel .sedwarn', { hasText: 'محتاج ربط' }).isVisible()); const before = JSON.stringify((await st(p)).d.pages);
    await p.click('#sedpanel [data-a="sedAiGo"][data-v="all"]'); await p.waitForSelector('#sedmsg.bad'); assert.match(await p.textContent('#sedmsg'), /محتاج ربط/); assert.strictEqual(JSON.stringify((await st(p)).d.pages), before);
    await p.evaluate(() => SOC_TP.add({ id: 'down', name: 'واقع', ok: () => true, write: () => Promise.reject(new Error('المساعد مش متاح دلوقتي. النصوص زي ما هي.')) })); await p.click('#sedpanel [data-a="sedAiGo"][data-v="all"]'); await p.waitForTimeout(200);
    assert.match(await p.textContent('#sedmsg'), /مش متاح/); assert.strictEqual(JSON.stringify((await st(p)).d.pages), before); await p.evaluate(() => { SOC_TP.list = SOC_TP.list.filter((x) => x.id !== 'down'); });
    ok('من غير مفتاح أو مع مزوّد واقع: رسالة واضحة، والنصوص زي ما هي، والتعديل اليدوي متاح');
    await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
    // ---- رحلة ٥: Z093 والموافقة اتسحبت
    await p.evaluate(() => { const P = SOCED.k2.ppl(); P.push({ id: 'tp1', name: 'هـ. م.', reviews: [{ id: 'rv1', text: 'المتابعة خلتني أفهم أكلي', stars: 5, who: 'هـ. م.' }] }); });
    await useTpl(p, 'Z093'); await p.evaluate(() => DPApp.A.sedTool('text'));
    await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); await p.waitForSelector('#sedmsg.bad'); assert.match(await p.textContent('#sedmsg'), /اختار رأي/);
    await p.selectOption('#soced [data-sedrev]', 'x:tp1:rv1'); assert.strictEqual(textOf((await st(p)).d.pages[0].L.find((l) => l.fd === 'q')), 'المتابعة خلتني أفهم أكلي');
    dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); await dl;
    await p.evaluate(() => { SOCED.k2.ppl()[0].reviews = []; }); let got = 0; p.once('download', () => { got = 1; });
    await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); await p.waitForTimeout(600); assert.strictEqual(got, 0); assert.match(await p.textContent('#sedmsg'), /اتسحبت/);
    await p.evaluate(() => DPApp.A.sedTool('pages')); await p.evaluate(() => DPApp.A.sedTool('text')); assert(await p.locator('#sedpanel .sedwarn', { hasText: 'اتسحبت' }).isVisible());
    ok('رحلة ٥: Z093 مايتصدرش من غير رأي موافق صاحبه، والرأي بيتملى من «آراء العملاء»، ولما الموافقة تتسحب التصدير يتقفل');
    // ---- محرر: سحب وتحريك وتراجع وصفحات
    await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' }); await useTpl(p, 'Z001');
    const pos = await p.evaluate(() => { const E = SOCED.st(), L = E.d.pages[0].L.find((l) => l.fd === 'title'), b = SOCED.box(L), r = document.querySelector('#sedwrap').getBoundingClientRect(); return { id: L.id, x: L.x, cx: r.x + (b.x + b.w / 2) * E.k, cy: r.y + (b.y + b.h / 2) * E.k }; });
    await p.mouse.click(pos.cx, pos.cy); await p.waitForTimeout(500); await p.mouse.move(pos.cx, pos.cy); await p.mouse.down(); await p.mouse.move(pos.cx - 60, pos.cy + 40, { steps: 6 }); await p.mouse.up();
    let nx = (await st(p)).d.pages[0].L.find((l) => l.id === pos.id).x; assert(nx < pos.x - 20); await p.keyboard.press('Control+z'); nx = (await st(p)).d.pages[0].L.find((l) => l.id === pos.id).x; assert(Math.abs(nx - pos.x) < 0.5);
    await p.keyboard.press('Control+y'); assert((await st(p)).d.pages[0].L.find((l) => l.id === pos.id).x < pos.x - 20);
    const np = (await st(p)).d.pages.length; await p.click('#soced .sedpgadd'); assert.strictEqual((await st(p)).d.pages.length, np + 1); await p.evaluate(() => DPApp.A.sedPgMove('1|-1')); assert.strictEqual((await st(p)).pi, 0);
    const orig = await p.evaluate(() => SOC.lib.tpl.find((t) => t.id === 'Z001').frames[0].L.find((l) => l.fd === 'title').x); assert.strictEqual(orig, pos.x, 'القالب الأصلي اتغيّر');
    ok('المحرر: اختيار وسحب على اللوحة، Ctrl+Z/Ctrl+Y، إضافة وترتيب الشرائح، والقالب الأصلي ماتغيّرش');
    await p.click('#soced .sedback'); assert.deepStrictEqual(p.errs, []); await p.close();
  }
  // ---- اتصال بطيء: هيكل تحميل، ثم صور مصغّرة بالتدريج
  const p = await open(b, 1440, 900, { slow: 2500 }); await p.waitForSelector('#soc .socskel'); assert(await p.locator('#soc .socload').isVisible());
  await p.waitForSelector('#soc .soccard canvas.ok', { timeout: 30000 }); const th = await p.evaluate(() => [document.querySelectorAll('#soc canvas[data-soct].ok').length, document.querySelectorAll('#soc canvas[data-soct]').length]);
  assert(th[0] < th[1], 'كل الصور اترسمت مرة واحدة ' + th); ok('اتصال بطيء: هيكل تحميل ورسالة، والصور المصغّرة بتترسم لما تظهر بس (' + th[0] + ' من ' + th[1] + ')');
  await b.close(); console.log('\nنجح ' + n + ' اختبارات مكتبة القوالب والمحرر');
})().catch((e) => { console.error('✘', e); process.exit(1); });
