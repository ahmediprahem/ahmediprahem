// 2.54 فحص آلي على كل إطارات «مكتبة القوالب» (١٠٠ قالب، ١٩٨ إطار) بمحرك الرسم نفسه (soc_engine.js) في Chromium:
// التوزيع والمقاسات، اختلاف كل قالب عن أقرب قالب له في بعدين على الأقل، النص جوه مساحته، المساحة الآمنة ٧٦، منطقة الستوري، قص غلاف الريلز ١:١،
// اسم عيادة طويل، أرقام عربية/لاتينية مختلطة، دليل ملصق التصويت مايتصدّرش، والتباين ٤٫٥:١ في لوحات الألوان وألوان العيادة.
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json'), ENG = path.resolve(__dirname, '../src/soc_engine.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.route('https://lib.test/**', (r) => (/\/(zn160|zq)\.json$/.test(r.request().url()) ? r.fulfill({ status: 404, body: '' }) : r.request().url().endsWith('/x') ? r.fulfill({ body: '<!doctype html><html><body></body></html>', contentType: 'text/html' }) : r.fulfill({ path: LIB, contentType: 'application/json' })));
  await p.goto('https://lib.test/x'); await p.addScriptTag({ content: fs.readFileSync(ENG, 'utf8') });
  await p.evaluate(() => { SOC.url = () => 'https://lib.test/lib.json'; return SOC.load(); });
  const brand = { name: 'د. سارة أحمد', clinic: 'عيادة نبض للتغذية', handle: 'zenha.pro/nabd', ini: 'س' };
  // ---- التوزيع والمقاسات
  const T = await p.evaluate(() => SOC.lib.tpl.map((t) => ({ id: t.id, fam: t.fam, fmt: t.fmt, pal: t.pal, font: t.font, n: t.frames.length, a: t.frames.map((f) => f.a).join('/'), bg: t.frames[0].bg, sq: !!t.sqf })));
  const cnt = (k) => T.filter((t) => t.fmt === k).length; assert.strictEqual(T.length, 100); assert.deepStrictEqual([cnt('post'), cnt('carousel'), cnt('story'), cnt('reel')], [40, 30, 20, 10]);
  assert.strictEqual(T.reduce((a, t) => a + t.n, 0), 198); assert.strictEqual(new Set(T.map((t) => t.id)).size, 100);
  ok('التوزيع: ١٠٠ قالب = ٤٠ بوست + ٣٠ كاروسيل + ٢٠ ستوري + ١٠ ريلز، و١٩٨ إطار');
  // ---- كل قالب يختلف عن أقرب قالب في بعدين على الأقل: تسلسل الشرائح (بنية القراءة)، توزيع المساحات، علاقة الصورة بالنص، طريقة الشرح (العائلة)، اللوحة، خط العنوان
  const S = await p.evaluate(() => SOC.lib.tpl.map((t) => { const f = t.frames[0], H = t.fmt === 'story' || t.fmt === 'reel' ? 1920 : 1350, big = f.L.filter((l) => l.k === 'svg' || l.k === 'img').sort((a, b) => b.w * b.h - a.w * a.h)[0]; let rel = 'none';
    if (big && big.w * big.h > 0.05 * 1080 * H) { const ar = big.w * big.h / (1080 * H); if (ar > 0.5) rel = 'full'; else { const cy = (big.y + big.h / 2) / H, cx = (big.x + big.w / 2) / 1080; rel = (cy < 0.4 ? 't' : cy > 0.62 ? 'b' : 'm') + (cx < 0.4 ? 'l' : cx > 0.6 ? 'r' : 'c'); } }
    const tx = f.L.filter((l) => l.k === 'text' && !l.role), ty = tx.length ? tx.reduce((a, l) => a + l.y + l.h / 2, 0) / tx.length / H : 0.5;
    return { id: t.id, seq: t.frames.map((x) => x.a).join('/'), space: t.fmt + ':' + (ty < 0.42 ? 'top' : ty > 0.58 ? 'bot' : 'mid'), img: rel, method: t.fam, pal: t.pal, font: t.font }; }));
  const D = ['seq', 'space', 'img', 'method', 'pal', 'font'], dd = (a, c) => D.filter((k) => a[k] !== c[k]).length;
  const bad = S.filter((t) => Math.min.apply(null, S.filter((x) => x !== t).map((x) => dd(t, x))) < 2).map((t) => t.id); assert.deepStrictEqual(bad, [], 'قوالب شبه بعض: ' + bad);
  const strict = S.filter((t) => Math.min.apply(null, S.filter((x) => x !== t).map((x) => dd(Object.assign({}, t, { pal: 0, font: 0 }), Object.assign({}, x, { pal: 0, font: 0 })))) < 2).length;
  ok('كل قالب بيختلف عن أقرب قالب ليه في بعدين على الأقل (تسلسل، مساحات، صورة/نص، طريقة الشرح، لوحة، خط). بالأبعاد البنائية وحدها: ' + strict + ' قالب ليهم قالب قريب في بُعد واحد');
  // ---- فحص كل إطار
  const R = await p.evaluate((brand) => { const out = { over: [], safe: [], story: [], reel: [], draw: [], frames: 0, size: [] };
    SOC.lib.tpl.forEach((t) => { const H = t.fmt === 'story' || t.fmt === 'reel' ? 1920 : 1350; t.frames.forEach((f, i) => { out.frames++; const ctx = { pal: SOC.pal(t.pal), brand: brand, i: i, n: t.fmt === 'carousel' ? t.frames.length : 0 };
      f.L.forEach((L) => { if (L.k !== 'text' || L.guide) return; const lo = SOC.layout(L, ctx), nm = t.id + ':' + i + ':' + (L.fd || L.role || '-');
        if (lo.over) out.over.push(nm); if (lo.x < 76 - 0.5 || lo.x + lo.w > 1004 + 0.5) out.safe.push(nm + ' ' + Math.round(lo.x) + '..' + Math.round(lo.x + lo.w));
        if (t.fmt === 'story' && (lo.y < 220 || lo.y + lo.h > H - 300)) out.story.push(nm);
        if (t.fmt === 'reel' && L.fd === 'title' && (lo.y < 420 || lo.y + lo.h > 1500)) out.reel.push(nm); });
      const c = document.createElement('canvas'); c.width = 108; c.height = H / 10; try { SOC.drawPage(c.getContext('2d'), { w: 1080, h: H, bg: f.bg, L: f.L }, Object.assign({ k: 0.1 }, ctx)); } catch (e) { out.draw.push(t.id + ':' + i + ' ' + e.message); } }); });
    return out; }, brand);
  assert.strictEqual(R.frames, 198); assert.deepStrictEqual(R.draw, []); assert.deepStrictEqual(R.over, [], 'نص أطول من مساحته'); assert.deepStrictEqual(R.safe, [], 'نص برّه المساحة الآمنة');
  ok('الـ١٩٨ إطار اترسموا بالمحرك من غير أخطاء، وكل نص جوه عدد سطوره وجوه المساحة الآمنة ٧٦ بكسل يمين وشمال');
  assert.deepStrictEqual(R.story, [], 'نص في منطقة واجهة الستوري'); assert.deepStrictEqual(R.reel, [], 'عنوان الريلز برّه قص ١:١');
  ok('الستوري: مفيش نص في أعلى ٢٢٠ ولا أسفل ٣٠٠ بكسل، وعنوان غلاف الريلز جوه قص ١:١ في النص');
  // ---- اسم عيادة طويل جدًا ما يكسرش أي قالب
  const long = await p.evaluate((brand) => { const b2 = Object.assign({}, brand, { name: 'د. عبد الرحمن مصطفى الشناوي', clinic: 'مركز الشفاء للتغذية العلاجية وعلاج السمنة والنحافة' }), bad = [];
    SOC.lib.tpl.forEach((t) => t.frames.forEach((f, i) => f.L.forEach((L) => { if (L.k !== 'text' || (L.role !== 'clinic' && L.role !== 'name')) return; const lo = SOC.layout(L, { pal: SOC.pal(t.pal), brand: b2, i: i, n: 0 });
      if (lo.n > (L.lines || 1) || lo.x < 70 || lo.x + lo.w > 1010) bad.push(t.id + ':' + i + ':' + L.role + ' ' + lo.n + ' ' + Math.round(lo.x) + '..' + Math.round(lo.x + lo.w)); }))); return bad; }, brand);
  assert.deepStrictEqual(long, [], 'اسم طويل كسر قالب');
  ok('اسم عيادة واسم أخصائي طوال جدًا: بيتقصّوا بـ«…» جوه مكانهم في كل القوالب');
  // ---- أرقام ووحدات مختلطة في RTL: رسم المحرك لازم يطابق ترتيب المتصفح نفسه (خوارزمية bidi) لنفس السطر
  const mix = await p.evaluate(async () => { const out = []; await document.fonts.ready;
    for (const s of ['٣٠ جم', '١٥٠ × ٣ = ٤٥٠ سعر حراري', '٢–٨ م في التلاجة', '٧٨٪ من العملاء', 'كل حصة 30 g = 150 kcal']) {
      const L = { k: 'text', x: 76, y: 40, w: 928, h: 90, runs: [{ t: s }], f: 'Plex', wt: 600, s: 56, c: '#000', lh: 80, al: 'right', ly: 0, lines: 1 }, lo = SOC.layout(L, { pal: SOC.pal('zenha') });
      const a = document.createElement('canvas'); a.width = 1080; a.height = 170; const g = a.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 170); SOC.drawLayer(g, L, { pal: SOC.pal('zenha'), k: 1 });
      const b = document.createElement('canvas'); b.width = 1080; b.height = 170; const h = b.getContext('2d'); h.fillStyle = '#fff'; h.fillRect(0, 0, 1080, 170); h.direction = 'rtl'; h.textAlign = 'right'; h.font = '600 56px "Plex"'; h.fillStyle = '#000'; h.fillText(s, 1004, 100);
      const col = (c) => { const d = c.getContext('2d').getImageData(0, 0, 1080, 170).data, x = []; for (let i = 0; i < 1080; i++) { let k = 0; for (let y = 0; y < 170; y++) if (d[(y * 1080 + i) * 4] < 128) k++; x.push(k); } return x; };
      const A = col(a), B = col(b); let diff = 0, ink = 0; for (let i = 0; i < 1080; i++) { diff += Math.abs(A[i] - B[i]); ink += B[i]; } out.push({ s: s, n: lo.n, over: lo.over, r: diff / Math.max(1, ink) }); }
    return out; });
  assert(mix.every((m) => m.n === 1 && !m.over && m.r < 0.12), JSON.stringify(mix));
  ok('أرقام ووحدات مختلطة (٣٠ جم، ١٥٠ × ٣، ٢–٨ م، ٧٨٪، 30 g) بتترسم بنفس ترتيب المتصفح في RTL، في سطر واحد جوه مساحتها');
  // ---- دليل ملصق التصويت: في المحرر بس، مش في التصدير
  const g = await p.evaluate(async () => { const L = SOC.lib.tpl.filter((t) => t.frames.some((f) => f.L.some((l) => l.guide))), res = [];
    for (const t of L) { const f = t.frames.find((f) => f.L.some((l) => l.guide)), pg = { w: 1080, h: 1920, bg: f.bg, L: f.L }, a = await SOC.renderPage(pg, { pal: SOC.pal(t.pal), guides: 0 }, 0.25), b = await SOC.renderPage(pg, { pal: SOC.pal(t.pal), guides: 1 }, 0.25);
      res.push([t.id, a.toDataURL() !== b.toDataURL()]); } return res; });
  assert(g.length >= 1); assert(g.every((x) => x[1]), JSON.stringify(g));
  ok('دليل ملصق التصويت في ' + g.length + ' قوالب بيظهر في المحرر بس، والتصدير من غيره');
  // ---- التباين
  const C = await p.evaluate(() => { const P = SOC.lib.pal, low = []; Object.keys(P).forEach((k) => { const x = P[k]; if (SOC.contrast(x.ink, x.bg) < 4.5) low.push(k + ' ink/bg'); });
    const fx = [['#9FD8CB', '#FFFFFF'], ['#F2B05E', '#FFFFFF'], ['#57C9B3', '#EEF3F6'], ['#777777', '#666666']].map((r) => { const f = SOC.fixContrast(r[0], r[1], 4.5); return [r[0], f, SOC.contrast(f, r[1])]; }); return { low: low, fx: fx, n: Object.keys(P).length }; });
  assert.strictEqual(C.n, 12); assert.deepStrictEqual(C.low, []); assert(C.fx.every((x) => x[2] >= 4.5), JSON.stringify(C.fx));
  ok('الـ١٢ لوحة نصها على خلفيتها ٤٫٥:١ أو أكتر، وألوان العيادة الضعيفة بتتعدّل لأقرب درجة مقروءة (' + C.fx.map((x) => x[0] + '→' + x[1]).join('، ') + ')');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات فحص القوالب');
})().catch((e) => { console.error('✘', e); process.exit(1); });
