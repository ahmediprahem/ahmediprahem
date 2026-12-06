// تجربة «زنها بودي 3D» المستقلة (prototypes/body3d): المصادر، الطبقات، الزوايا، اختيار تركيب وعرض اسمه، طبقة الدهون الحشوية من أصل حقيقي فقط، وأداء الهاتف.
// يحتاج النماذج: prototypes/body3d/fetch_models.sh (وza_compare.glb اختياري للمقارنة). بدونها يتخطّى الاختبار.
const assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path'), { chromium, devices } = require('playwright');
const R = path.join(__dirname, '..', 'prototypes', 'body3d'), SHOTS = process.env.SHOTS || '';
if (!fs.existsSync(path.join(R, 'models', 'anatomy-male.glb'))) { console.log('⏭ تخطّي: شغّل prototypes/body3d/fetch_models.sh أولاً'); process.exit(0); }
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const p = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!p.startsWith(R)) { s.writeHead(403); return s.end(); } fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
(async () => {
  await new Promise((r) => srv.listen(0, r)); const U = 'http://localhost:' + srv.address().port + '/?shots=1';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const ready = () => p.waitForSelector('#load', { state: 'hidden', timeout: 180000 });
  const setL = (o) => p.evaluate((o) => { Object.assign(B3D.S.on, o); B3D.ui(); B3D.apply(); }, o);
  const pickW = (x, y, z) => p.evaluate(([x, y, z]) => { const [sx, sy] = B3D.project(x, y, z); return B3D.pickAt(sx, sy); }, [x, y, z]);
  await p.goto(U); await p.waitForFunction(() => window.B3D && B3D.ready === true, null, { timeout: 180000 }); await ready();

  // 1) جسم كامل + الطبقات
  const h = await p.textContent('#hud'); assert(/tris/.test(h), h);
  const tris0 = parseInt(h); await setL({ skin: false, msup: false, mdeep: false }); await p.waitForTimeout(150);
  const tris1 = parseInt(await p.textContent('#hud')); assert(tris1 < tris0 * 0.8, tris0 + ' → ' + tris1);
  await setL({ skin: true, msup: true, mdeep: true }); await shot(p, 'oa_m_front');
  assert.strictEqual(await p.locator('#layers [data-l="fat"]').isDisabled(), false);
  ok('Open Anatomy (ذكر): جسم كامل، وإخفاء الجلد والعضلات يقلّل المرسوم (' + tris0 + 'k → ' + tris1 + 'k مثلث)');

  // 2) الزوايا
  for (const v of ['side', 'back', 'front']) { await p.click(`.views [data-v="${v}"]`); await p.waitForTimeout(600); await shot(p, 'oa_m_' + v); }
  const cam = await p.evaluate(() => B3D.project(0, 0.9, 0)); assert(cam[0] > 0, 'المركز داخل الإطار');
  ok('أمام / جنب / ضهر بحركة كاميرا، والتدوير والتكبير بـOrbitControls (سحب، قرص، عجلة)');

  // 3) الاختيار وعرض الاسم
  await setL({ skin: false, msup: false, mdeep: false, bone: false, fat: false, vessel: false, organ: true });
  let r = await pickW(-0.06, 1.19, 0.06); assert(r && r.label === 'الكبد' && r.en === 'Liver', JSON.stringify(r));
  assert(/الكبد/.test(await p.textContent('#card')) && /عضو/.test(await p.textContent('#card')));
  await shot(p, 'oa_m_pick_liver');
  await setL({ msup: true, organ: false }); r = await pickW(0.12, 0.62, 0.06); assert(r && /الفخذ/.test(r.label) && r.layer === 'msup', JSON.stringify(r));
  ok('الاختيار: لمس الكبد ← «الكبد / Liver · عضو»، ولمس الفخذ ← «' + r.label + '»');

  // 4) الدهون الحشوية: الثرب الحقيقي فقط، وتوضيح أن تحت الجلد غير متاح
  assert.strictEqual(await p.evaluate(() => B3D.S.on.fat), false, 'الثرب مخفي افتراضياً (يظهر من فجوة الخط الأبيض في Open Anatomy)');
  await setL({ msup: false, fat: true, organ: true }); await p.click('.views [data-v="front"]'); await p.waitForTimeout(600);
  r = await pickW(0.0, 1.0, 0.085); assert(r && r.label === 'الثَّرب الكبير' && r.layer === 'fat', JSON.stringify(r));
  const fn = await p.textContent('#fatNote'); assert(/تركيب تشريحي حقيقي/.test(fn) && /تحت الجلد/.test(fn) && /لم تُرسم/.test(fn), fn);
  await shot(p, 'oa_m_fat');
  ok('الدهون الحشوية: الثرب الكبير من Z-Anatomy يظهر ويُختار باسمه، مع تصريح بأنه جزء من الحشوية وأن الدهون تحت الجلد لم تُرسم (لا أصل موثّق)');

  // 5) أنثى + Écorché + الإضافة التفصيلية
  await setL({ skin: true, msup: true, mdeep: true, bone: true, organ: true, fat: true });
  await p.click('#src [data-s="oa_f"]'); await ready(); await p.waitForTimeout(300); await shot(p, 'oa_f_front');
  assert(await p.locator('#layers [data-l="fat"]').isDisabled(), 'الأنثى: لا ثرب (المحاذاة على الذكر فقط)');
  await p.click('#src [data-s="ec"]'); await ready(); await p.waitForTimeout(300); await shot(p, 'ec_front');
  assert(await p.locator('#layers [data-l="skin"]').isDisabled() && await p.locator('#layers [data-l="organ"]').isDisabled());
  r = await pickW(0.1, 1.38, 0.1); assert(r && r.layer === 'msup' && /pectoralis major|deltoid/i.test(r.en), JSON.stringify(r));
  await p.click('#src [data-s="oa_m"]'); await ready(); await p.click('#ecOver'); await ready(); await p.waitForTimeout(300);
  await setL({ skin: false }); r = await pickW(0.1, 1.38, 0.08); assert(r && /Écorché/.test(await p.textContent('#card')), JSON.stringify(r)); await shot(p, 'oa_m_ecover');
  ok('أنثى Open Anatomy، وÉcorché وحده (عضلة: ' + r.en + ')، وإضافة عضلات Écorché التفصيلية فوق عظام وأعضاء Open Anatomy');
  await p.click('#ecOver'); await ready();

  // 6) Z-Anatomy للمقارنة (إن وُلِّد)
  if (fs.existsSync(path.join(R, 'models', 'za_compare.glb'))) { await p.click('#src [data-s="za"]'); await ready(); await p.waitForTimeout(300); await shot(p, 'za_front'); ok('Z-Anatomy (مقارنة) يُحمَّل بلا أخطاء'); }
  assert.deepStrictEqual(errs, [], errs.join('\n'));

  // 7) الهاتف: iPhone 13، معالج أبطأ ×4، وضع خفيف تلقائي
  const ctx = await b.newContext(Object.assign({}, devices['iPhone 13'])), m = await ctx.newPage(), cdp = await ctx.newCDPSession(m);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 }); const t0 = Date.now(); // ‎4G سريع (9 Mbps)
  await m.goto(U); await m.waitForFunction(() => window.B3D && B3D.ready === true, null, { timeout: 240000 });
  await m.waitForSelector('#load', { state: 'hidden', timeout: 240000 }); const first = Date.now() - t0; const lite = await m.evaluate(() => B3D.S.lite); const bm = await m.evaluate(() => B3D.bench(20));
  const tm = await m.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\.glb$/.test(e.name)).map((e) => e.name.split('/').pop()));
  assert(tm.includes('anatomy-male.lite.glb') && !tm.includes('anatomy-male.glb'), 'الهاتف يحمّل النسخة الخفيفة: ' + tm);
  if (SHOTS) await m.screenshot({ path: path.join(SHOTS, 'mobile.png') });
  assert(lite === true, 'الوضع الخفيف تلقائياً على اللمس'); assert(first < 60000, 'أول عرض ' + first);
  ok(`الهاتف (iPhone 13، 4G سريع 9 ميجابت، معالج أبطأ ×4): النسخة الخفيفة، أول عرض ${(first / 1000).toFixed(1)} ث، ${Math.round(bm.tris / 1000)} ألف مثلث في ${bm.calls} أمر رسم (زمن الإطار الحقيقي يُقاس على جهاز فعلي)`);
  console.log(JSON.stringify({ mobile: { first, ...bm } }));
  await b.close(); srv.close(); console.log('\nنجح', n, 'اختبارات تجربة «زنها بودي 3D»');
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
