// 2.55 الخطوط العربية الإضافية في محرر التصميم: القائمة بمجموعات، التحميل عند الاختيار بس، الرسم بالخط الصح، التصدير بعد التحميل، ورسالة لو التحميل فشل.
// الخطوط بتتحمّل من worker/site/static/social/fonts محليًا (route)، فالاختبار مش محتاج إنترنت.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json'), FD = path.resolve(__dirname, '../worker/site/static/social/fonts');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], hits = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.route('**/social/lib.json', (r) => r.fulfill({ path: LIB, contentType: 'application/json' }));
  await p.route('**/social/fonts/*', (r) => { const fn = r.request().url().split('/').pop(); hits.push(fn); if (/^kufam/.test(fn)) return r.abort(); r.fulfill({ path: path.join(FD, fn), contentType: 'font/woff2' }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  // كل ملف في القائمة موجود، والرخصة جنبه
  const XF = await p.evaluate(() => SOC.XF); const files = [].concat(...Object.values(XF).map((x) => x.f.map((f) => f[0])));
  files.forEach((f) => assert(fs.existsSync(path.join(FD, f)), f)); assert(/SIL Open Font License/.test(fs.readFileSync(path.join(FD, 'OFL.txt'), 'utf8')));
  assert(Object.keys(XF).length >= 20); ok(Object.keys(XF).length + ' عائلة إضافية و' + files.length + ' ملف موجودين، والرخصة OFL.txt جنبهم');

  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForSelector('#soc .soccard');
  await p.evaluate(() => DPApp.A.socPrev('Z001')); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  await p.evaluate(() => DPApp.A.sedTool('text')); await p.evaluate(() => { const L = SOCED.page().L.find((l) => l.fd === 'title'); DPApp.A.sedPick(L.id); });
  const sel = '#sedpanel select[data-sedt="f"]';
  const groups = await p.$$eval(sel + ' optgroup', (G) => G.map((g) => [g.label, g.children.length])), opts = await p.$$eval(sel + ' option', (O) => O.map((o) => o.value));
  assert.strictEqual(groups.length, 5); assert(opts.length >= 30, opts.length); ['Alexandria', 'Cairo', 'Tajawal', 'Almarai', 'Amiri', 'Aref Ruqaa', 'Lalezar'].forEach((f) => assert(opts.includes(f), f));
  assert.strictEqual(hits.length, 0, 'مفيش خط اتحمّل قبل الاختيار');
  ok('قائمة الخط فيها ' + opts.length + ' خط في ' + groups.length + ' مجموعات (' + groups.map((g) => g[0]).join('، ') + ')، ومفيش تحميل قبل الاختيار');

  // اختيار Cairo: بيتحمّل ملفيه بس، والرسم والقياس بيتغيّروا
  const w0 = await p.evaluate(() => SOCED.layout(SOCED.page().L.find((l) => l.fd === 'title')).w);
  await p.selectOption(sel, 'Cairo'); await p.waitForFunction(() => SOC.xf.Cairo === 2, null, { timeout: 15000 }); await p.waitForTimeout(200);
  assert.deepStrictEqual(hits.slice().sort(), ['cairo-arabic-wght-normal.woff2', 'cairo-latin-wght-normal.woff2']);
  const st = await p.evaluate(() => { const L = SOCED.page().L.find((l) => l.fd === 'title'); return { f: L.f, ok: document.fonts.check(L.wt + ' 40px "Cairo"', 'نص عربي'), w: (() => { const g = document.createElement('canvas').getContext('2d'); g.font = '700 60px "Cairo"'; const a = g.measureText('مكتوب على العبوة').width; g.font = '700 60px "NoSuchFontX"'; return [a, g.measureText('مكتوب على العبوة').width]; })() }; });
  assert.strictEqual(st.f, 'Cairo'); assert(st.ok); assert(Math.abs(st.w[0] - st.w[1]) > 2, 'العرض زي الخط الاحتياطي ' + st.w);
  assert.strictEqual(await p.inputValue(sel), 'Cairo'); ok('Cairo اتحمّل لوحده (ملفين) أول ما اتختار، والقياس بالخط الحقيقي مش الاحتياطي');

  // رقّاص وزن واحد: الوزن بيتظبط على ٤٠٠ بدل التخين المزيف
  await p.selectOption(sel, 'Rakkas'); await p.waitForFunction(() => SOC.xf.Rakkas === 2, null, { timeout: 15000 });
  assert.strictEqual(await p.evaluate(() => SOCED.page().L.find((l) => l.fd === 'title').wt), 400); ok('خط بوزن واحد (رقّاص): الوزن بيتظبط على ٤٠٠ تلقائيًا');

  // التصدير: تصميم فيه خط لسه ماتحمّلش بيستنى تحميله قبل الرسم
  await p.evaluate(() => { const L = SOCED.page().L.find((l) => l.fd === 'title'); L.f = 'Lemonada'; L.wt = 700; });
  assert.strictEqual(await p.evaluate(() => SOC.xf.Lemonada), undefined);
  let dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); const f = await dl; const jp = fs.readFileSync(await f.path());
  assert(jp[0] === 0xFF && jp[1] === 0xD8 && jp.length > 20000); assert.strictEqual(await p.evaluate(() => SOC.xf.Lemonada), 2);
  dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="pdf"]'); const pf = await dl; assert(fs.readFileSync(await pf.path()).toString('latin1').startsWith('%PDF'));
  ok('التصدير JPG وPDF بيستنى تحميل الخط (Lemonada) قبل الرسم');

  // فشل التحميل: رسالة واضحة، والرسم مايعلقش
  await p.selectOption(sel, 'Kufam'); await p.waitForSelector('#sedmsg.bad', { timeout: 15000 }); assert.match(await p.textContent('#sedmsg'), /تعذّر تحميل الخط/);
  assert.strictEqual(await p.evaluate(() => SOC.xf.Kufam), 3); ok('لو الخط ماتحمّلش: رسالة «تعذّر تحميل الخط» والتصميم بيترسم بالاحتياطي من غير تعليق');

  assert.deepStrictEqual(errs, []);
  await b.close(); console.log('\nنجح ' + n + ' اختبارات خطوط المحرر');
})().catch((e) => { console.error('✘', e); process.exit(1); });
