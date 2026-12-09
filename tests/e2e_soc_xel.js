// 2.55 عناصر المحرر الإضافية: خطوط أفقية ورأسية وفواصل، أشكال وأيقونات Tabler، إطارات صور، و«صور مجانية» CC0.
// صور ويكيميديا بتتجاب محليًا (route) فالاختبار مش محتاج إنترنت.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json'), PIC = path.resolve(__dirname, '../worker/site/static/icon-512.png');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], wm = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.route('**/social/lib.json', (r) => r.fulfill({ path: LIB, contentType: 'application/json' }));
  await p.route('https://upload.wikimedia.org/**', (r) => { wm.push(r.request().url()); r.fulfill({ path: PIC, contentType: 'image/png' }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForSelector('#soc .soccard');
  await p.evaluate(() => DPApp.A.socPrev('Z003')); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  const L = () => p.evaluate(() => JSON.parse(JSON.stringify(SOCED.page().L.find((l) => l.id === SOCED.st().sel))));

  // اللوحة
  await p.evaluate(() => DPApp.A.sedTool('el')); await p.waitForSelector('#sedpanel [data-a="sedAddLine"]');
  const c = await p.evaluate(() => ['sedAddLine', 'sedAddFrame', 'sedAddX'].map((a) => document.querySelectorAll('#sedpanel [data-a="' + a + '"]').length));
  assert(c[0] >= 19 && c[1] >= 20 && c[2] >= 115, c); const drawn = await p.evaluate(() => [].some.call(document.querySelectorAll('#sedpanel canvas[data-xprev]'), (cv) => cv.getContext('2d').getImageData(0, 0, 120, 120).data.some((v, i) => i % 4 === 3 && v > 0)));
  assert(drawn); await p.fill('#sedpanel [data-sedels]', 'قلب'); const vis = await p.$$eval('#sedpanel .sedgridel button:not([hidden])', (B) => B.map((x) => x.getAttribute('aria-label')));
  assert(vis.length >= 2 && vis.every((v) => v.includes('قلب')), vis); await p.fill('#sedpanel [data-sedels]', '');
  ok('لوحة العناصر: ' + c[0] + ' خط/فاصل، ' + c[1] + ' إطار، ' + c[2] + ' شكل وأيقونة وزخرفة بمعاينات مرسومة، والبحث «قلب» بيصفّي');

  // خطوط
  await p.click('#sedpanel [data-a="sedAddLine"][data-v="wave|h"]'); let l = await L(); assert.strictEqual(l.k, 'line'); assert.strictEqual(l.ln, 'wave'); assert(l.w > l.h);
  await p.evaluate(() => DPApp.A.sedTool('col')); await p.waitForSelector('#sedpanel [data-sedr="lw"]'); await p.click('#sedpanel [data-a="sedSet"][data-v="ln|dot"]'); await p.click('#sedpanel [data-a="sedSet"][data-v="c|@a2"]');
  l = await L(); assert.strictEqual(l.ln, 'dot'); assert.strictEqual(l.c, '@a2');
  await p.evaluate(() => DPApp.A.sedTool('el')); await p.click('#sedpanel [data-a="sedAddLine"][data-v="dash|v"]'); l = await L(); assert(l.h > l.w && l.ln === 'dash');
  const px = await p.evaluate((id) => { const d = SOCED.st().d, pg = d.pages[0], Ln = pg.L.find((x) => x.id === id); const cv = document.createElement('canvas'); cv.width = d.size[0]; cv.height = d.size[1]; const g = cv.getContext('2d'); SOC.drawLayer(g, Ln, { pal: typeof d.pal === 'object' ? d.pal : SOC.pal(d.pal), k: 1 }); const im = g.getImageData(Ln.x, Ln.y, Ln.w, Ln.h).data; let k = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 0) k++; return k; }, l.id);
  assert(px > 500, px); ok('خط أفقي موجة اتحوّل نقط بلون تاني من «الألوان»، وخط رأسي متقطع بيترسم (' + px + ' بكسل)');

  // أشكال وأيقونات
  await p.click('#sedpanel [data-a="sedAddX"][data-v="tb-heart"]'); l = await L(); assert.strictEqual(l.svg, 'x:tb-heart');
  await p.click('#sedpanel [data-a="sedAddX"][data-v="orn-star"]'); l = await L(); assert(l.w > l.h * 3, 'الزخرفة بنسبتها');
  await p.evaluate(() => DPApp.A.sedTool('col')); await p.click('#sedpanel [data-a="sedSet"][data-v="c|#C2413B"]').catch(async () => { await p.evaluate(() => DPApp.A.sedSet('c|#C2413B')); });
  l = await L(); assert.strictEqual(l.c, '#C2413B'); ok('قلب Tabler وفاصل زخرفي بنسبته اتضافوا، ولون العنصر بيتغيّر لوحده');

  // إطار + صورة مجانية
  await p.evaluate(() => DPApp.A.sedTool('el')); await p.click('#sedpanel [data-a="sedAddFrame"][data-v="frm|polaroid"]'); l = await L(); assert.strictEqual(l.k, 'img'); assert.strictEqual(l.frm, 'polaroid'); assert(!l.src);
  await p.waitForSelector('#sedpanel [data-a="sedAddPhoto"]'); await p.waitForSelector('#sedpanel .sedgridel.ph button.ok'); const nph = await p.locator('#sedpanel [data-a="sedAddPhoto"]').count(); assert(nph >= 40, nph);
  assert(wm.every((u) => /\/thumb\/.+\/330px-|\/thumb\/.+\/\d+px-/.test(u)));
  await p.click('#sedpanel [data-a="sedPhCat"][data-v="soup"]'); assert.strictEqual(await p.locator('#sedpanel [data-a="sedAddPhoto"]').count(), 4);
  await p.click('#sedpanel [data-a="sedAddPhoto"] >> nth=0'); await p.waitForFunction(() => { const x = SOCED.page().L.find((l) => l.id === SOCED.st().sel); return x && x.src; });
  l = await L(); assert(/^data:image\/jpeg/.test(l.src)); assert.strictEqual(l.frm, 'polaroid'); assert.strictEqual(l.rights, 'cc0'); assert(/commons\.wikimedia\.org/.test(l.credit.url) && l.credit.by);
  assert(await p.locator('#sedpanel a[href*="commons.wikimedia.org"]').count());
  await p.click('#sedpanel [data-a="sedSetFrame"][data-v="mask|heart"]'); l = await L(); assert.strictEqual(l.mask, 'heart'); assert(!l.frm);
  ok(nph + ' صورة CC0 بمصغّرات، قسم «شوربة» فيه ٤، الصورة دخلت إطار البولارويد كنسخة جوه التصميم ومعاها المصوّر والرابط، والإطار اتغيّر لقلب');

  // التصدير
  await p.route('https://upload.wikimedia.org/**', (r) => r.abort());
  let dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); const f = await dl; const jp = fs.readFileSync(await f.path()); assert(jp[0] === 0xFF && jp.length > 20000);
  dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="pdf"]'); assert(fs.readFileSync(await (await dl).path()).toString('latin1').startsWith('%PDF'));
  ok('التصدير JPG وPDF بالخطوط والإطار والصورة شغال حتى والإنترنت مقطوع عن ويكيميديا');

  // صورة مش متاحة: رسالة واضحة
  await p.click('#sedpanel [data-a="sedPhCat"][data-v="drink"]'); await p.click('#sedpanel [data-a="sedAddPhoto"] >> nth=0'); await p.waitForSelector('#sedmsg.bad'); assert.match(await p.textContent('#sedmsg'), /تعذّر تحميل الصورة/);
  ok('لو الصورة ماتحمّلتش: رسالة «تعذّر تحميل الصورة» والتصميم زي ما هو');

  assert.deepStrictEqual(errs, []);
  await b.close(); console.log('\nنجح ' + n + ' اختبارات عناصر وصور المحرر');
})().catch((e) => { console.error('✘', e); process.exit(1); });
