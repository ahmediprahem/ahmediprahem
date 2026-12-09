// 2.58 «اقتباسات زنها» جوه مكتبة القوالب: ٧٢ قالب برسومات حبر أصلية وخط يد، بتتحمّل مع المكتبة، النصوص داخلة في أماكنها، الرسومات موجودة، والخطين الجداد في المحرر.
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
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForSelector('#soc .soccard'); await p.waitForFunction(() => SOC.lib && SOC.lib.tpl.length >= 332);
  const c = await p.evaluate(() => [SOC.lib.tpl.length, SOC.lib.tpl.filter((t) => t.pack === 'zq').length, Object.keys(SOC.lib.pal).filter((k) => /^zq_/.test(k)).length, SOC.lib.fam.quo, document.querySelector('#soc').textContent.indexOf('اقتباسات ونُكت تغذية') > -1]);
  assert.deepStrictEqual(c, [332, 72, 17, 'اقتباسات ونُكت تغذية', true]); ok('المكتبة فيها ٣٣٢ قالب: ٧٢ منهم «اقتباسات زنها» بـ١٧ لوحة ألوان ومجموعة «اقتباسات ونُكت تغذية»');

  for (const f of ['Playpen', 'Blaka', 'Aref Ruqaa']) await p.evaluate((f) => SOC.useFont(f), f);
  const chk = await p.evaluate(() => { const over = [], miss = [], fams = new Set(); let pages = 0;
    SOC.lib.tpl.filter((t) => t.pack === 'zq').forEach((t) => t.frames.forEach((f, i) => { pages++; f.L.forEach((L) => {
      if (L.k === 'text') { fams.add(L.f); if (!L.role && SOC.layout(L, { brand: {}, pal: {}, k: 1 }).over) over.push(t.id + ':' + i + ':' + L.fd); }
      if (L.k === 'svg' && !SOC.XEL[L.svg.slice(2)]) miss.push(t.id + ':' + L.svg); }); }));
    return { over, miss, pages, fams: [...fams].sort(), menu: SOCFONTS.map((x) => x[0]) }; });
  assert.deepStrictEqual(chk.over, []); assert.deepStrictEqual(chk.miss, []); assert.strictEqual(chk.pages, 76);
  chk.fams.forEach((f) => assert(chk.menu.indexOf(f) > -1, 'خط مش في المحرر: ' + f));
  ok('الـ٧٦ صفحة: ولا نص طالع برّه مكانه، وكل الرسومات موجودة، والخطوط كلها (' + chk.fams.join('، ') + ') في المحرر');

  assert(await p.evaluate(() => SOCFONTS.some((x) => x[0] === 'Playpen') && SOCFONTS.some((x) => x[0] === 'Blaka') && SOC.XF.Playpen && SOC.XF.Blaka));
  ['playpen-sans-arabic-arabic-wght-normal.woff2', 'blaka-arabic-400-normal.woff2'].forEach((f) => assert(fs.existsSync(path.join(ST, 'fonts', f)), f));
  ok('الخطين الجداد Playpen وBlaka في قائمة خطوط المحرر وملفاتهم موجودة');

  await p.fill('#socq', 'الكشري'); await p.waitForTimeout(400); const t1 = await p.$$eval('#soc .socgrid .socopen b', (L) => L.map((e) => e.textContent)); assert(t1.some((x) => /الكشري مش وجبة خفيفة/.test(x)), t1.join('|'));
  await p.fill('#socq', 'التلاجة'); await p.waitForTimeout(400); assert(await p.locator('#soc .socgrid .soccard').count() >= 2); await p.fill('#socq', '');
  ok('البحث بيلاقي الاقتباسات («الكشري»، «التلاجة»)');

  await p.evaluate(() => DPApp.A.socPrev('ZQ-031')); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  await p.waitForFunction(() => SOC.xf['Playpen'] === 2); await p.waitForTimeout(900);
  const d = await p.evaluate(() => { const E = SOCED.st(); return { n: E.d.pages.length, fmt: E.d.fmt, size: E.d.size, pal: E.d.pal, pager: SOC.runs(E.d.pages[1].L.find((l) => l.role === 'pager'), { n: E.d.pages.length, i: 1, brand: {} }).map((r) => r.t).join('') }; });
  assert.strictEqual(d.n, 2); assert.strictEqual(d.fmt, 'carousel'); assert.deepStrictEqual(d.size, [1080, 1350]); assert(/^zq_/.test(d.pal)); assert.strictEqual(d.pager, '٢ من ٢');
  // الرسمة (الدبدوب) اترسمت: فيه بكسلات حبر غامقة في مكانها
  const dark = await p.evaluate(() => { const c = document.querySelector('#sedcv'), g = c.getContext('2d'), k = c.width / 1080, im = g.getImageData(Math.round(300 * k), Math.round(250 * k), Math.round(480 * k), Math.round(400 * k)).data; let n = 0; for (let i = 0; i < im.length; i += 4) if (im[i] + im[i + 1] + im[i + 2] < 200) n++; return n; });
  assert(dark > 50, 'الرسمة ماترسمتش: ' + dark);
  await p.evaluate(() => DPApp.A.sedTool('brand')); await p.fill('#soced [data-sedb="name"]', 'د. منى علي'); await p.waitForTimeout(500);
  assert.strictEqual(await p.evaluate(() => SOC.runs(SOCED.page().L.find((l) => l.role === 'name'), { brand: SOCED.st().d.brand }).map((r) => r.t).join('')), 'د. منى علي');
  ok('ZQ-031 كاروسيل شريحتين ١٠٨٠×١٣٥٠، الترقيم «٢ من ٢»، الرسمة اترسمت، واسم الأخصائي بيتغيّر من «الهوية»');

  const dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); const f = await dl; const jp = fs.readFileSync(await f.path()); assert(jp[0] === 0xFF && jp.length > 30000);
  ok('تصدير JPG للشريحة');

  await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
  await p.evaluate(() => DPApp.A.socPrev(SOC.lib.tpl.filter((t) => t.pack === 'zq' && t.fmt === 'story')[0].id)); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  assert.deepStrictEqual(await p.evaluate(() => SOCED.st().d.size), [1080, 1920]); ok('قالب ستوري بيفتح ١٠٨٠×١٩٢٠');
  assert.deepStrictEqual(errs, []);
  await b.close(); console.log('\nنجح ' + n + ' اختبارات «اقتباسات زنها»');
})().catch((e) => { console.error('✘', e); process.exit(1); });
