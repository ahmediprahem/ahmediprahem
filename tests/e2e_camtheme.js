// 2.07: زر الكاميرا (مساعد الطعام) في شريط «زنها» يتبع لون كل ثيم؛ «الحالي» يبقى بصورته كما كان
const assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http'); const { chromium, devices } = require('playwright');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../hissati_demo.html')); const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); }); await new Promise((x) => srv.listen(0, '127.0.0.1', x));
  const b = await chromium.launch(), ctx = await b.newContext({ ...devices['iPhone 13'] }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForTimeout(1200); for (let i = 0; i < 4; i++) { const s = p.getByText('تخطّي'); if (await s.count()) { await s.first().click().catch(() => { }); await p.waitForTimeout(400); } }
  await p.waitForSelector('.tabbar .aifab');
  const st = () => p.evaluate(() => { const f = document.querySelector('.tabbar .aifab'), cs = getComputedStyle(f), ac = getComputedStyle(document.documentElement).getPropertyValue('--hx-accent').trim(); return { img: getComputedStyle(f.querySelector('img')).display, svg: getComputedStyle(f.querySelector('.aiic')).display, bg: cs.backgroundImage, color: cs.color, r: cs.borderRadius, ac }; });
  let s = await st(); assert.strictEqual(s.img, 'block'); assert.strictEqual(s.svg, 'none'); ok('«الحالي»: الزر بصورته كما كان');
  const hex = (h) => { h = h.replace('#', ''); return 'rgb(' + [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)).join(', ') + ')'; };
  for (const th of ['sun', 'rose', 'pulse', 'firoz', 'sadu']) {
    await p.evaluate((t) => window.HxTheme.set(t), th); await p.waitForTimeout(150); s = await st();
    assert.strictEqual(s.img, 'none', th); assert.strictEqual(s.svg, 'block', th); assert(s.bg.includes(hex(s.ac)), th + ' ' + s.bg + ' ' + s.ac); assert.strictEqual(s.r, '50%', th);
  }
  ok('«إشراق» و«وردة» و«نبض» و«فيروز» و«سدو»: الزر بلون الفعل في كل ثيم (خلفية --hx-accent وأيقونة بلون نصه)، دائري');
  assert.deepStrictEqual(errs, []); ok('لا أخطاء'); await b.close(); srv.close(); console.log('\nنجح', n, 'اختبارات زر الكاميرا بألوان الثيمات');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
