// 2.56 «مكتبة زنها» في محرر التصميم: صور وأيقونات وأشكال المالك، بحث عربي (مية، لانش بوكس، رمضان)، تلوين شكل، إدراج أيقونة وصورة، إعادة فتح المسودة، وتصدير JPG.
// الصور بتتجاب محليًا من worker/site/static/social/media (route)، فالاختبار مش محتاج إنترنت.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json'), MD = path.resolve(__dirname, '../worker/site/static/social/media');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], hits = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.route('**/social/lib.json', (r) => r.fulfill({ path: LIB, contentType: 'application/json' }));
  await p.route('**/social/media/**', (r) => { const f = r.request().url().split('/social/media/')[1]; hits.push(f); r.fulfill({ path: path.join(MD, f), contentType: 'image/webp' }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  // كل الصور في القائمة موجودة
  const Z = await p.evaluate(() => SOCZM); Z.zp.forEach((e) => assert(fs.existsSync(path.join(MD, e[4])), e[4]));
  assert.deepStrictEqual([Z.zp.length, Z.zi.length, Z.zs.length], [58, 130, 40]); assert(Z.zi.concat(Z.zs).every((e) => e[4].includes('{a1}') && !/#20856B|#155E4E/.test(e[4])));
  ok('المكتبة: ٥٨ صورة موجودة ملفاتها، ١٣٠ أيقونة و٤٠ شكل بلون قابل للتغيير');

  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForSelector('#soc .soccard');
  await p.evaluate(() => DPApp.A.socPrev('Z003')); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  await p.click('#soced .sedrail [data-v="zlib"]'); await p.waitForSelector('#sedpanel #sedzq');
  assert.strictEqual(await p.textContent('#sedpanel .sedph h3'), 'مكتبة زنها'); await p.waitForSelector('#sedzgrid button img[src^="blob:"]');
  assert.strictEqual(await p.locator('#sedzgrid button').count(), 58); assert.strictEqual(await p.locator('#sedzgrid button.cov').count(), 4);
  const names = async () => p.$$eval('#sedzgrid button', (B) => B.map((x) => x.getAttribute('aria-label')));
  for (const [q, want] of [['مية', /مياه|زجاجة/], ['لانش بوكس', /لانش بوكس/], ['رمضان', /رمضان|تمر/]]) { await p.fill('#sedzq', q); await p.waitForTimeout(300); const r = await names(); assert(r.length >= 2 && r.every((x) => want.test(x)), q + ' ' + r); }
  await p.fill('#sedzq', 'كلمة مش موجودة'); await p.waitForTimeout(300); assert(await p.locator('#sedzempty').isVisible()); await p.fill('#sedzq', ''); await p.waitForTimeout(300);
  ok('لوحة «مكتبة زنها»: ٥٨ صورة منها ٤ أغلفة مميّزة، والبحث «مية» و«لانش بوكس» و«رمضان» بيلاقي الصح، ورسالة لما مفيش نتايج');

  // أيقونة وشكل بلون
  await p.click('#sedpanel [data-a="sedZTab"][data-v="zi"]'); await p.fill('#sedzq', 'تفاح'); await p.waitForTimeout(300); await p.click('#sedzgrid button >> nth=0');
  let L = await p.evaluate(() => JSON.parse(JSON.stringify(SOCED.page().L.find((l) => l.id === SOCED.st().sel)))); assert.strictEqual(L.k, 'svg'); assert(/^x:z-/.test(L.svg));
  await p.fill('#sedzq', ''); await p.click('#sedpanel [data-a="sedZTab"][data-v="zs"]'); await p.click('#sedpanel [data-a="sedZGrp"][data-v="شارات"]'); assert.strictEqual(await p.locator('#sedzgrid button').count(), 14);
  await p.click('#sedzgrid button >> nth=2'); const shape = await p.evaluate(() => SOCED.st().sel);
  await p.evaluate(() => DPApp.A.sedTool('col')); await p.evaluate(() => DPApp.A.sedSet('c|#C2413B'));
  L = await p.evaluate((id) => JSON.parse(JSON.stringify(SOCED.page().L.find((l) => l.id === id))), shape); assert.strictEqual(L.c, '#C2413B'); assert(L.asset);
  const col = await p.evaluate((id) => { const x = SOCED.page().L.find((l) => l.id === id), d = SOCED.st().d, P = typeof d.pal === 'object' ? d.pal : SOC.pal(d.pal); return decodeURIComponent(SOC.svgSrc(x.svg, Object.assign({}, P, { a1: x.c }))); }, shape); assert(col.includes('#C2413B'));
  ok('أيقونة «تفاح» اتضافت كطبقة SVG، وشكل من «شارات» (١٤) اتلوّن بالأحمر');

  // صورة
  await p.evaluate(() => DPApp.A.sedTool('zlib')); await p.click('#sedpanel [data-a="sedZTab"][data-v="zp"]'); await p.fill('#sedzq', 'لانش بوكس'); await p.waitForTimeout(300); await p.click('#sedzgrid button >> nth=0');
  await p.waitForFunction(() => { const x = SOCED.page().L.find((l) => l.id === SOCED.st().sel); return x && x.k === 'img' && x.src; });
  L = await p.evaluate(() => JSON.parse(JSON.stringify(SOCED.page().L.find((l) => l.id === SOCED.st().sel)))); assert(/^data:image\/jpeg/.test(L.src)); assert(/^photo-/.test(L.asset));
  ok('صورة «لانش بوكس» دخلت التصميم كنسخة جواه بمعرّفها (' + L.asset + ')');

  // إعادة فتح المسودة
  const did = await p.evaluate(() => SOCED.st().d.id); const before = await p.evaluate(() => SOCED.page().L.length);
  await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
  await p.evaluate((id) => DPApp.A.socEdit(id), did); await p.waitForSelector('#soced #sedcv'); await p.waitForTimeout(400);
  const re = await p.evaluate(() => { const Lx = SOCED.page().L; return { n: Lx.length, svg: Lx.filter((l) => /^x:z-/.test(l.svg || '')).length, red: Lx.some((l) => l.c === '#C2413B'), img: Lx.some((l) => /^photo-/.test(l.asset || '') && l.src) }; });
  assert.strictEqual(re.n, before); assert(re.svg >= 2 && re.red && re.img, JSON.stringify(re)); ok('إعادة فتح المسودة: الأيقونة والشكل الأحمر والصورة زي ما هم');

  // التصدير من غير شبكة
  await p.route('**/social/media/**', (r) => r.abort());
  const dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); const f = await dl; const jp = fs.readFileSync(await f.path()); assert(jp[0] === 0xFF && jp[1] === 0xD8 && jp.length > 20000);
  ok('تصدير JPG بالعناصر كلها شغال حتى من غير اتصال بملفات المكتبة');

  assert.deepStrictEqual(errs, []);
  await b.close(); console.log('\nنجح ' + n + ' اختبارات «مكتبة زنها»');
})().catch((e) => { console.error('✘', e); process.exit(1); });
