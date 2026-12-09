// يظبط مقاس النصوص بقياس محرك زنها نفسه (admin.html)، ويكتب zq.json، ويرسم معاينة كل صفحة بالمحرك الحقيقي.
// 2.58 التشغيل: node tools/social/zq/build_zq.js  ← يكتب worker/site/static/social/zq.json
// ومعاينة الصفحات (اختياري): node tools/social/zq/build_zq.js --frames /tmp/zq 0.5
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../../..'), FR = process.argv[2] === '--frames' ? path.resolve(process.argv[3]) : null, SC = +(process.argv[4] || 0.5), OUT = FR || path.join(R, 'worker/site/static/social');
const { PAL, tpl, svgs } = require('./build.js');
const ST = path.join(R, 'worker/site/static/social'), FZ = ST + '/fonts';
const XF = { Playpen: { v: [100, 800], f: [['playpen-sans-arabic-arabic-wght-normal.woff2', '100 800', 'a'], ['playpen-sans-arabic-latin-wght-normal.woff2', '100 800', 'l']] },
  Blaka: { w: [400], f: [['blaka-arabic-400-normal.woff2', '400', 'a'], ['blaka-latin-400-normal.woff2', '400', 'l']] } };
(async () => {
  if (FR) fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', (e) => console.error('pageerror', String(e)));
  await p.route('**/social/**', (r) => { const f = r.request().url().split('/social/')[1].split('?')[0]; let fp = path.join(ST, f); if (!fs.existsSync(fp) && /^fonts\//.test(f)) fp = path.join(FZ, f.slice(6));
    if (f === 'zq.json') return r.fulfill({ body: '{}', contentType: 'application/json' }); if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ path: fp, contentType: /json$/.test(f) ? 'application/json' : /webp$/.test(f) ? 'image/webp' : 'font/woff2' }); });
  await p.goto(require('url').pathToFileURL(path.join(R, 'admin.html')).href);
  await p.evaluate(async ({ XF, svgs }) => { Object.assign(SOC.XF, XF); Object.keys(svgs).forEach((k) => { SOC.XEL[k] = svgs[k]; }); await SOC.load(); for (const f of ['Playpen', 'Blaka', 'Aref Ruqaa']) await SOC.useFont(f); await document.fonts.ready; }, { XF, svgs });
  const out = await p.evaluate(({ tpl }) => {
    const warn = [];
    tpl.forEach((t) => t.frames.forEach((f, fi) => f.L.forEach((L) => { if (L.k !== 'text') return; const k = L.lhk || 1.5;
      if (L.nofit || !L.fit) { L.lh = Math.round(L.s * k * 10) / 10; L.lines = Math.max(1, Math.floor(L.h / L.lh)); if (L.nofit) L.ell = 1; }
      else { let s = L.s; const n0 = L.runs.filter((r) => r.t === '\n').length + 1, minS = Math.round(L.s * 0.6); for (; s >= 20; s--) { L.s = s; L.lh = Math.round(s * k * 10) / 10; L.lines = Math.max(1, Math.floor(L.h / L.lh)); const lo = SOC.layout(L, { brand: {}, pal: {}, k: 1 }); if (!lo.over && (lo.n <= n0 || s <= minS)) break; }
        if (s < 20) warn.push(t.id + ':' + fi + ':' + L.fd); }
      delete L.fit; delete L.lhk; delete L.nofit; })));
    return { tpl, warn };
  }, { tpl });
  if (out.warn.length) console.log('نصوص ما دخلتش:', out.warn.join(' '));
  const pack = { v: 1, pal: PAL, svgs, fam: { quo: 'اقتباسات ونُكت تغذية' }, tpl: out.tpl };
  fs.writeFileSync(path.join(OUT, 'zq.json'), JSON.stringify(pack));
  if (!FR) { await b.close(); console.log('قوالب', out.tpl.length, 'حجم', Math.round(fs.statSync(path.join(OUT, 'zq.json')).size / 1024) + 'KB'); return; }
  const brand = { name: 'د. سارة أحمد', clinic: 'عيادة نبض للتغذية', handle: '@nabd.clinic', ini: 'س' };
  const files = [];
  for (const t of out.tpl) {
    const sz = t.fmt === 'story' ? [1080, 1920] : [1080, 1350];
    for (let i = 0; i < t.frames.length; i++) {
      const data = await p.evaluate(({ t, i, sz, pal, brand, SC }) => SOC.renderPage({ w: sz[0], h: sz[1], bg: t.frames[i].bg, L: t.frames[i].L }, { pal, brand, i, n: t.fmt === 'carousel' ? t.frames.length : 0 }, SC).then((c) => c.toDataURL('image/jpeg', 0.88)), { t, i, sz, pal: PAL[t.pal], brand, SC });
      const fn = t.id + (t.frames.length > 1 ? '_' + (i + 1) : '') + '.jpg'; fs.writeFileSync(path.join(OUT, 'frames', fn), Buffer.from(data.split(',')[1], 'base64')); files.push([fn, t.title, t.style || t.tags[t.tags.length - 1]]);
    }
  }
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(files));
  await b.close();
  console.log('قوالب', out.tpl.length, 'صفحات', files.length, 'حجم الحزمة', Math.round(fs.statSync(path.join(OUT, 'zq.json')).size / 1024) + 'KB');
})().catch((e) => { console.error(e); process.exit(1); });
