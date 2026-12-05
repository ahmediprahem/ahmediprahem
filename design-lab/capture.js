// يشغّل المختبر محلياً ويلتقط لقطات النتيجة الفعلية من المتصفح إلى design-lab/previews/
// ويحفظ قياسات الخطوط من المتصفح في design-lab/typography/font-measurements.json
// التشغيل: node design-lab/capture.js   (يحتاج اتصالاً بـ Google Fonts لتحميل الخطوط الستة)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'previews');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };
const serve = () => new Promise((ok) => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(path.join(ROOT, 'dev')) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}/dev/color-foundation/`;
  const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {};
  const b = await chromium.launch(proxy), errs = [], shots = [];
  const open = async (qs, vp = { width: 1440, height: 1000 }) => { const p = await (await b.newContext({ viewport: vp, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(base + '?' + qs, { waitUntil: 'networkidle' }); await p.waitForSelector('body[data-ready="1"]'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); return p; };
  const shot = async (p, name, sel) => { const f = path.join(OUT, name + '.png'); if (sel) await p.locator(sel).first().screenshot({ path: f }); else await p.screenshot({ path: f, fullPage: true }); shots.push(name); };
  const D = { a: 'a-natural', b: 'b-energetic', c: 'c-warm' };
  for (const d of ['a', 'b', 'c']) for (const m of ['light', 'dark']) {
    let p = await open(`view=preview&dir=${d}&mode=${m}`); await shot(p, `preview-${D[d]}-${m}`); await shot(p, `meals-table-${D[d]}-${m}`, '.tbl-wrap'); await p.context().close();
  }
  for (const d of ['a', 'b', 'c']) { const p = await open(`view=colors&dir=${d}&mode=light`); await shot(p, `palette-${D[d]}`); await p.context().close(); }
  let p = await open('view=grid'); await shot(p, 'all-six-directions'); await p.context().close();
  p = await open('view=fonts&dir=a&mode=light'); await shot(p, 'fonts-comparison-light');
  const loaded = await p.evaluate(() => window.LAB.FONTS.map((x) => [x.f, document.fonts.check(`400 16px '${x.f}'`, 'بروتين 123')]));
  fs.writeFileSync(path.join(__dirname, 'typography/font-measurements.json'), JSON.stringify({ measuredAt: new Date().toISOString(), browser: 'Chromium ' + b.version(), units: 'alef/yehDesc/xh بـ px عند 100px؛ width16 بـ px؛ sp* = تفاوت عرض الأرقام بـ px عند 40px', loaded, fonts: await p.evaluate(() => window.LAB_MEASURE) }, null, 1));
  await p.context().close();
  p = await open('view=fonts&dir=a&mode=dark&digits=arab'); await shot(p, 'fonts-comparison-dark-arabic-digits'); await p.context().close();
  for (const f of ['plex', 'noto', 'readex', 'alexandria', 'tajawal', 'cairo']) { p = await open(`view=preview&dir=a&mode=light&font=${f}`); await shot(p, `font-on-product-${f}`, '.page'); await p.context().close(); }
  p = await open('view=preview&dir=b&mode=light&digits=arab'); await shot(p, 'preview-arabic-digits-b-light'); await p.context().close();
  for (const m of ['light', 'dark']) { p = await open(`view=preview&dir=a&mode=${m}`, { width: 390, height: 844 }); await shot(p, `mobile-preview-a-${m}`); await p.context().close(); }
  await b.close(); srv.close();
  console.log(`${shots.length} لقطة في design-lab/previews/`); console.log('الخطوط المحمّلة:', loaded.map((x) => x[0] + (x[1] ? ' ✓' : ' ✗')).join('، '));
  if (errs.length) { console.error('أخطاء الصفحة:', errs); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
