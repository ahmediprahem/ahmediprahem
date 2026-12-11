// يرسم من محرك soc_engine.js نفسه: صفحة مصغّرات الـ١٠٠ قالب (delivery/contact-sheet-100.jpg) والعينات الـ١٢ (delivery/samples-12/).
// التشغيل: node tools/social/sheet.js (بعد node tools/social/compile.js)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const LIB = path.resolve(__dirname, '../../worker/site/static/social/lib.json'), OUT = path.join(__dirname, 'delivery'), IDX = require('./index.json');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
  await p.route('https://lib.test/**', (r) => (r.request().url().endsWith('/x') ? r.fulfill({ body: '<!doctype html><html><body style="margin:0"></body></html>', contentType: 'text/html' }) : r.fulfill({ path: LIB, contentType: 'application/json' })));
  await p.goto('https://lib.test/x'); await p.addScriptTag({ content: fs.readFileSync(path.resolve(__dirname, '../../src/soc_engine.js'), 'utf8') });
  await p.evaluate(() => { SOC.url = () => 'https://lib.test/lib.json'; return SOC.load(); });
  const brand = { name: 'د. سارة أحمد', clinic: 'عيادة نبض للتغذية', handle: 'zenha.pro/nabd', ini: 'س' };
  // صفحة المصغّرات: ١٠ × ١٠، أول شريحة من كل قالب، ورقم القالب تحتها
  const sheet = await p.evaluate(async (brand) => { const C = 10, W = 216, H = 384, G = 14, T = 30, c = document.createElement('canvas'); c.width = C * (W + G) + G; c.height = 10 * (H + T + G) + G; const g = c.getContext('2d'); g.fillStyle = '#EEF3F6'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < SOC.lib.tpl.length; i++) { const t = SOC.lib.tpl[i], f = t.frames[0], h = t.fmt === 'story' || t.fmt === 'reel' ? 1920 : 1350, k = Math.min(W / 1080, H / h), cv = await SOC.renderPage({ w: 1080, h: h, bg: f.bg, L: f.L }, { pal: SOC.pal(t.pal), brand: brand, i: 0, n: t.fmt === 'carousel' ? t.frames.length : 0 }, k);
      const x = G + (C - 1 - i % C) * (W + G), y = G + Math.floor(i / C) * (H + T + G); g.drawImage(cv, x + (W - cv.width) / 2, y + (H - cv.height) / 2); g.fillStyle = '#172D43'; g.font = '700 18px "Plex"'; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText(t.id + ' · ' + t.fmt + (t.frames.length > 1 ? ' ×' + t.frames.length : ''), x + W / 2, y + H + 22); }
    return c.toDataURL('image/jpeg', 0.86); }, brand);
  fs.writeFileSync(path.join(OUT, 'contact-sheet-100.jpg'), Buffer.from(sheet.split(',')[1], 'base64'));
  const S = IDX.filter((t) => t.sample12).map((t) => t.id); let nf = 0;
  for (const id of S) { const L = await p.evaluate(async ({ id, brand }) => { const t = SOC.lib.tpl.find((x) => x.id === id), h = t.fmt === 'story' || t.fmt === 'reel' ? 1920 : 1350, o = [];
      for (let i = 0; i < t.frames.length; i++) { const f = t.frames[i], cv = await SOC.renderPage({ w: 1080, h: h, bg: f.bg, L: f.L }, { pal: SOC.pal(t.pal), brand: brand, i: i, n: t.fmt === 'carousel' ? t.frames.length : 0 }, 0.5); o.push(cv.toDataURL('image/jpeg', 0.88)); } return o; }, { id, brand });
    L.forEach((u, i) => { fs.writeFileSync(path.join(OUT, 'samples-12', id + (L.length > 1 ? '_' + (i + 1) : '') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); nf++; }); }
  console.log('صفحة المصغّرات + ' + S.length + ' عينة (' + nf + ' صورة)'); await b.close();
})();
