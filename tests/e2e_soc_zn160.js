// 2.57 «قوالب زنها ١٦٠» جوه مكتبة القوالب: بتتحمّل مع المكتبة، بحث وفلاتر، فتح كاروسيل بترقيم وصورة واسم العيادة، النصوص داخلة في أماكنها، وتصدير JPG/ZIP.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const ST = path.resolve(__dirname, '../worker/site/static/social');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.route('**/social/**', (r) => { const f = r.request().url().split('/social/')[1], t = /json$/.test(f) ? 'application/json' : /webp$/.test(f) ? 'image/webp' : 'font/woff2'; r.fulfill({ path: path.join(ST, f), contentType: t }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => { localStorage.removeItem('soc_recent'); sessionStorage.removeItem('soc_state'); });
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForSelector('#soc .soccard');
  const c = await p.evaluate(() => [SOC.lib.tpl.length, SOC.lib.tpl.filter((t) => t.pack === 'zn160').length, Object.keys(SOC.lib.pal).filter((k) => /^zn/.test(k)).length]);
  assert.deepStrictEqual(c, [332, 160, 6]); ok('المكتبة فيها ٣٣٢ قالب: الـ١٠٠ القديمة + ١٦٠ من «قوالب زنها» (و٦ لوحات ألوان) + ٧٢ «اقتباسات زنها»');

  // كل الصفحات: النص داخل مكانه بخط Noto Kufi، والصور موجودة
  await p.evaluate(() => SOC.useFont('Noto Kufi'));
  const chk = await p.evaluate(() => { let over = [], med = new Set(); SOC.lib.tpl.filter((t) => t.pack === 'zn160').forEach((t) => t.frames.forEach((f, i) => f.L.forEach((L) => { if (L.k === 'text' && L.role !== 'pager' && SOC.layout(L, { brand: {}, pal: {}, k: 1 }).over) over.push(t.id + ':' + i + ':' + L.fd); if (L.media) med.add(L.media); }))); return { over, med: [...med] }; });
  assert.deepStrictEqual(chk.over, []); chk.med.forEach((m) => assert(fs.existsSync(path.join(ST, 'media', m)), m)); ok('الـ٢٤٠ صفحة: ولا نص طالع برّه مكانه، و' + chk.med.length + ' صورة كلها موجودة');

  await p.fill('#socq', 'العبوة الكبيرة'); await p.waitForTimeout(400); const t1 = await p.$$eval('#soc .socgrid .socopen b', (L) => L.map((e) => e.textContent)); assert(t1.some((x) => /العبوة الكبيرة أوفر/.test(x)), t1.join('|'));
  await p.fill('#socq', 'لانش بوكس'); await p.waitForTimeout(400); assert(await p.locator('#soc .socgrid .soccard').count() >= 3); await p.fill('#socq', '');
  ok('البحث بيلاقي قوالب زنها («العبوة الكبيرة»، «لانش بوكس»)');

  await p.evaluate(() => DPApp.A.socPrev('ZN-002')); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  await p.waitForFunction(() => SOC.xf['Noto Kufi'] === 2); await p.waitForTimeout(800);
  const d = await p.evaluate(() => { const E = SOCED.st(); return { n: E.d.pages.length, fmt: E.d.fmt, size: E.d.size, pal: E.d.pal, pager: SOC.runs(E.d.pages[1].L.find((l) => l.role === 'pager'), socCtx0(E.d, 1)).map((r) => r.t).join('') }; }).catch(async () => p.evaluate(() => { const E = SOCED.st(); return { n: E.d.pages.length, fmt: E.d.fmt, size: E.d.size, pal: E.d.pal, pager: SOC.runs(E.d.pages[1].L.find((l) => l.role === 'pager'), { n: E.d.pages.length, i: 1, brand: {} }).map((r) => r.t).join('') }; }));
  assert.strictEqual(d.n, 3); assert.strictEqual(d.fmt, 'carousel'); assert.deepStrictEqual(d.size, [1080, 1350]); assert(/^zn/.test(d.pal)); assert.strictEqual(d.pager, '٢ من ٣');
  const px = await p.evaluate(() => { const c = document.querySelector('#sedcv'), g = c.getContext('2d'), im = g.getImageData(c.width / 2, c.height * 0.2, 1, 1).data; return [...im]; }); assert(px[3] === 255);
  await p.evaluate(() => DPApp.A.sedTool('brand')); await p.fill('#soced [data-sedb="clinic"]', 'عيادة نبض'); await p.waitForTimeout(500);
  assert.strictEqual(await p.evaluate(() => SOC.runs(SOCED.page().L.find((l) => l.role === 'clinic'), { brand: SOCED.st().d.brand }).map((r) => r.t).join('')), 'عيادة نبض');
  ok('ZN-002 كاروسيل ٣ شرائح ١٠٨٠×١٣٥٠ بلوحته، الترقيم «٢ من ٣»، الصورة اترسمت، واسم العيادة بيتغيّر من «الهوية»');

  let dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="zip"]'); let f = await dl; const z = fs.readFileSync(await f.path()); assert.strictEqual(z.readUInt32LE(0), 0x04034b50);
  dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); f = await dl; const jp = fs.readFileSync(await f.path()); assert(jp[0] === 0xFF && jp.length > 30000);
  ok('تصدير ZIP للكاروسيل وJPG للشريحة');

  await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
  await p.evaluate(() => DPApp.A.socPrev('ZN-' + String(SOC.lib.tpl.filter((t) => t.pack === 'zn160' && t.fmt === 'story')[0].id.slice(3)))); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  assert.deepStrictEqual(await p.evaluate(() => SOCED.st().d.size), [1080, 1920]); ok('قالب ستوري بيفتح ١٠٨٠×١٩٢٠');
  assert.deepStrictEqual(errs, []);
  await b.close(); console.log('\nنجح ' + n + ' اختبارات «قوالب زنها ١٦٠»');
})().catch((e) => { console.error('✘', e); process.exit(1); });
