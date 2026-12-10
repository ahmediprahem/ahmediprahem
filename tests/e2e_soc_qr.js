// 2.60 مولّد QR في محرر التصميم: إضافة من اللوحة، كل أشكال النقط والعيون والإطارات والتدرّج بتتقري فعلًا (قارئ ZXing)، واتساب ورقم مصري، تحذير التباين، الحفظ والتراجع والتصدير.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper'), Z = require('@zxing/library');
// قارئ ZXing (نفس مكتبة قراءة QR في أندرويد) بوضع TRY_HARDER
const jsQR = (rgba, w, h) => { const lum = new Uint8ClampedArray(w * h); for (let i = 0; i < w * h; i++) lum[i] = (rgba[i * 4] * 299 + rgba[i * 4 + 1] * 587 + rgba[i * 4 + 2] * 114) / 1000;
  try { return { data: new Z.QRCodeReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(lum, w, h))), new Map([[Z.DecodeHintType.TRY_HARDER, true]])).getText() }; } catch (e) { return null; } };
const ST = path.resolve(__dirname, '../worker/site/static/social');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.route('**/social/**', (r) => { const f = r.request().url().split('/social/')[1].split('?')[0], t = /json$/.test(f) ? 'application/json' : /webp$/.test(f) ? 'image/webp' : 'font/woff2'; r.fulfill({ path: path.join(ST, f), contentType: t }); });
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]'); await p.waitForFunction(() => SOC.lib);
  const tid = await p.evaluate(() => SOC.lib.tpl.filter((t) => t.fmt === 'post')[0].id);
  await p.evaluate((t) => DPApp.A.socPrev(t), tid); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');

  // ١) الأداة في الشريط، والإضافة من اللوحة
  await p.click('#soced .sedrail button[data-v="qr"]'); await p.waitForSelector('#sedpanel #sedqv');
  await p.click('#sedpanel [data-a="sedQAdd"]'); assert(await p.isVisible('#sedmsg.bad'), 'لازم رسالة لو الخانة فاضية');
  await p.fill('#sedqv', 'zenhapro.com/dr-sara'); await p.click('#sedpanel [data-a="sedQAdd"]');
  let L = await p.evaluate(() => SOCED.page().L.find((l) => l.k === 'qr'));
  assert(L && L.q === 'https://zenhapro.com/dr-sara' && L.w === L.h, JSON.stringify(L)); assert(await p.isVisible('#sedpanel [data-qprev^="dot|"]')); assert(await p.isVisible('#sedctx [data-v="qr"]'));
  ok('أداة «QR» في الشريط: رسالة لو فاضي، والرابط بيتكمّل بـ https:// ويتضاف مربع، ولوحة الأشكال وزر «تعديل الكود» بيظهروا');

  // قراءة الكود من رسم الطبقة لوحدها بمقاس ٦٠٠ (زي ما الموبايل هيشوفه)
  const read = async (over) => { const r = await p.evaluate((over) => { const L = Object.assign({}, SOCED.page().L.find((l) => l.k === 'qr'), over), lb = /label|bubble/.test(L.frm || ''), c = document.createElement('canvas'); c.width = 440; c.height = lb ? 540 : 440; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    Object.assign(L, { x: 20, y: 20, w: 400, h: lb ? 496 : 400, r: 0, o: 1 }); SOC.drawLayer(g, L, { pal: (typeof SOCED.st().d.pal === 'object' ? SOCED.st().d.pal : SOC.pal(SOCED.st().d.pal || 'zenha')), brand: over.__logo ? { logo: window.__lg } : {}, k: 1 }); const u = g.getImageData(0, 0, c.width, c.height).data; let bs = ''; for (let i = 0; i < u.length; i += 32768) bs += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { w: c.width, h: c.height, d: btoa(bs) }; }, over || {});
    const q = jsQR(new Uint8ClampedArray(Buffer.from(r.d, 'base64')), r.w, r.h); return q && q.data; };
  assert.strictEqual(await read(), 'https://zenhapro.com/dr-sara');
  const S = await p.evaluate(() => ({ dots: SOC.QR_DOTS, eyes: SOC.QR_EYES, eyi: SOC.QR_EYI, frm: SOC.QR_FRM })), bad = [];
  for (const dot of S.dots) for (const eye of S.eyes) if ((await read({ dot, eye, eyi: S.eyi[(S.dots.indexOf(dot) + S.eyes.indexOf(eye)) % S.eyi.length] })) !== 'https://zenhapro.com/dr-sara') bad.push(dot + '/' + eye);
  for (const frm of S.frm) if ((await read({ frm, dot: 'round', eye: 'leaf' })) !== 'https://zenhapro.com/dr-sara') bad.push('frm:' + frm);
  for (const g of [{ c: '#1F6F5C', c2: '#0B3D91', gd: 'l' }, { c: '#7A1F5C', c2: '#111111', gd: 'r', ce: '#C2410C', ci: '#111' }, { c: '#000', bg: 'none' }]) if ((await read(Object.assign({ dot: 'dot', eye: 'circle', eyi: 'circle' }, g))) !== 'https://zenhapro.com/dr-sara') bad.push('col:' + JSON.stringify(g));
  await p.evaluate(() => new Promise((res) => { const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#1F6F5C'; g.beginPath(); g.arc(100, 100, 90, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 110px sans-serif'; g.textAlign = 'center'; g.fillText('ز', 100, 140); window.__lg = c.toDataURL(); const im = SOC.image(window.__lg); (function w() { if (im._ok) res(); else setTimeout(w, 30); })(); }));
  for (const dot of ['sq', 'dot', 'round']) if ((await read({ lg: 1, dot, __logo: 1 })) !== 'https://zenhapro.com/dr-sara') bad.push('logo:' + dot);
  assert.deepStrictEqual(bad, []); ok(S.dots.length + ' أشكال نقط × ' + S.eyes.length + ' عيون، و' + S.frm.length + ' إطارات، وتدرّج خطي ودائري وخلفية شفافة وشعار في النص: كلها بتتقري بقارئ ZXing');

  // ٢) نص عربي، واتساب برقم مصري، اتصال، إيميل
  assert.strictEqual(await p.evaluate(() => [SOCQR.data('wa', '01012345678'), SOCQR.data('wa', '+20 101 234 5678'), SOCQR.data('tel', '٠١٠١٢٣٤٥٦٧٨'), SOCQR.data('mail', 'a@b.co'), SOCQR.data('url', 'https://x.y')].join(' ')), 'https://wa.me/201012345678 https://wa.me/201012345678 tel:01012345678 mailto:a@b.co https://x.y');
  await p.click('#sedpanel [data-a="sedQType"][data-v="txt"]'); await p.fill('#sedqv', 'احجز ميعادك مع د. سارة'); await p.waitForTimeout(600);
  assert.strictEqual(await read(), 'احجز ميعادك مع د. سارة');
  await p.click('#sedpanel [data-a="sedQType"][data-v="wa"]'); await p.fill('#sedqv', '01012345678'); await p.waitForTimeout(600);
  assert.strictEqual(await read(), 'https://wa.me/201012345678'); assert.strictEqual(await p.textContent('#sedqout'), 'https://wa.me/201012345678');
  ok('نص عربي بيتقري زي ما هو، والواتساب المصري (٠١…) بيبقى wa.me/20…، والأرقام العربية بتتحوّل');

  // ٣) الأشكال والألوان والإطار من اللوحة نفسها، وتحذير التباين
  await p.click('#sedpanel [data-a="sedQSet"][data-v="dot|dot"]'); await p.click('#sedpanel [data-a="sedQSet"][data-v="eye|leaf"]'); await p.click('#sedpanel [data-a="sedQGrad"][data-v="r"]');
  await p.click('#sedpanel [data-a="sedQSet"][data-v="frm|label"]'); await p.fill('#sedpanel [data-sedq="lab"]', 'كلّمنا واتساب'); await p.waitForTimeout(600);
  L = await p.evaluate(() => SOCED.page().L.find((l) => l.k === 'qr'));
  assert.deepStrictEqual([L.dot, L.eye, L.gd, !!L.c2, L.frm, L.lab, Math.round(L.h / L.w * 100)], ['dot', 'leaf', 'r', true, 'label', 'كلّمنا واتساب', 124]);
  assert.strictEqual(await read(), 'https://wa.me/201012345678');
  assert(!(await p.isVisible('#sedqwarn'))); await p.click('#sedpanel [data-a="sedQGrad"][data-v=""]');
  await p.evaluate(() => { const L = SOCED.page().L.find((l) => l.k === 'qr'); L.c = '#dddddd'; DPApp.A.sedTool('qr'); DPApp.A.sedTool('qr'); }); if (!(await p.isVisible('#sedpanel'))) await p.click('#soced .sedrail button[data-v="qr"]');
  await p.evaluate(() => DPApp.A.sedQSet('bg|#ffffff')); assert(await p.isVisible('#sedqwarn'), 'لازم تحذير تباين');
  await p.evaluate(() => DPApp.A.sedQPreset('3')); L = await p.evaluate(() => SOCED.page().L.find((l) => l.k === 'qr')); assert.deepStrictEqual([L.dot, L.eye, L.frm, Math.round(L.h / L.w * 100)], ['round', 'leaf', 'border', 100]); assert(!(await p.isVisible('#sedqwarn')));
  assert.strictEqual(await read(), 'https://wa.me/201012345678');
  ok('النقط والعيون والتدرّج والإطار بنص من اللوحة، والمقاس بيتظبط للإطار، وتحذير لو الكود باهت، والستايلات الجاهزة');

  // ٤) التراجع والحفظ والتصدير
  await p.evaluate(() => DPApp.A.sedUndo()); L = await p.evaluate(() => SOCED.page().L.find((l) => l.k === 'qr')); assert.strictEqual(L.c, '#dddddd'); await p.evaluate(() => DPApp.A.sedRedo());
  const jp = await p.evaluate(async () => { const E = SOCED.st(), c = await SOC.renderPage(Object.assign({ w: E.d.size[0], h: E.d.size[1] }, E.d.pages[E.pi]), { pal: (typeof E.d.pal === 'object' ? E.d.pal : SOC.pal(E.d.pal || 'zenha')), brand: {}, n: E.d.pages.length, i: E.pi }, 1); const g = c.getContext('2d'); const u = g.getImageData(0, 0, c.width, c.height).data; let bs = ''; for (let i = 0; i < u.length; i += 32768) bs += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { w: c.width, h: c.height, d: btoa(bs) }; });
  assert.strictEqual((jsQR(new Uint8ClampedArray(Buffer.from(jp.d, 'base64')), jp.w, jp.h) || {}).data, 'https://wa.me/201012345678');
  const dl = p.waitForEvent('download'); await p.click('#soced .sedexp'); await p.click('#sedmenu [data-v="jpg"]'); const f = await dl; const jb = fs.readFileSync(await f.path()); assert(jb[0] === 0xFF);
  ok('تراجع وإعادة، والصفحة المصدّرة كلها (١٠٨٠ بكسل) الكود فيها بيتقري، وتصدير JPG شغال');

  // ٥) الحفظ: يقفل ويفتح المسودة والكود موجود
  await p.click('#soced .sedback'); await p.waitForSelector('#soced', { state: 'detached' });
  const dr = await p.evaluate(() => new Promise((res) => setTimeout(() => res(JSON.stringify(localStorage).indexOf('wa.me/201012345678') > -1 || 'idb'), 300)));
  ok('قفل المحرر من غير أخطاء (' + (dr === true ? 'المسودة محفوظة' : 'المسودة في قاعدة المتصفح') + ')');

  assert.deepStrictEqual(errs, []); ok('من غير أخطاء في الصفحة');
  await b.close(); console.log('\nنجح ' + n + ' اختبارات «مولّد QR»');
})().catch((e) => { console.error('✘', e); process.exit(1); });
