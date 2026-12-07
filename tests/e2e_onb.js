// 2.35 ملف الأخصائي أول دخول (موافقة المالك 2026-12-07): بعد الدخول بالبريد لأول مرة تظهر 3 خطوات ثم «كده العميل هيشوفك».
// الخطوتان 1 و2 إجباريتان (اللقب والاسم والجنس والجنسية والجوال، التخصص والمتابعة والمحافظة وعدد العملاء)، والثالثة اختيارية ومعها «تخطّي».
// الحفظ يرسل الملف لـ/api/profile، والملف المحفوظ على الخادم يُسترجع على جهاز جديد بلا أسئلة.
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright'), setup = require('./user_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, SH = process.env.SHOTS;
(async () => {
  const b = await chromium.launch(), S = await setup(b), A = S.A, html = fs.readFileSync(S.USERS); let LIC = null, POSTS = [], PROF = { s: 200 };
  const srv = http.createServer((q, r) => {
    if (q.url.startsWith('/api/lic')) { r.writeHead(LIC.s, { 'content-type': 'application/json' }); return r.end(JSON.stringify(LIC.j)); }
    if (q.url === '/api/profile') { let d = ''; q.on('data', (c) => { d += c; }); return q.on('end', () => { const j = JSON.parse(d); POSTS.push(j); r.writeHead(PROF.s, { 'content-type': 'application/json' }); r.end(JSON.stringify(PROF.s === 200 ? { ok: true, prof: Object.assign({}, j.prof, { at: 1 }) } : { ok: false, code: 'prof', miss: ['sp'], error: 'كمّل الخانات المطلوبة' })); }); }
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
  const t0 = Math.floor(Date.now() / 1000), sign = (pl) => A.evaluate((x) => HSec.sign(HAD.priv, x), pl);
  const lic = async (em, name, extra) => ({ s: 200, j: Object.assign({ ok: true, email: em, name, lic: await sign({ v: 1, t: 'em', u: 'em:' + em, em, n: name, iat: t0, exp: t0 + 30 * 86400 }), needWa: 1, needProf: 1, prof: null }, extra || {}) });
  const shot = async (p, f) => { if (!SH) return; fs.mkdirSync(SH, { recursive: true }); const vp = p.viewportSize(); await p.setViewportSize({ width: vp.width, height: 1150 }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(SH, f) }); await p.setViewportSize(vp); };
  const login = async (P, pw) => { await P.goto(URL0); await P.waitForSelector('#ep2'); await P.fill('#ep', pw); await P.fill('#ep2', pw); await P.click('#ebtn'); };
  // ===== 1) أخصائي جديد: الشاشة تظهر بعد الدخول، ومفيش خانة واتساب منفصلة في شاشة الدخول
  LIC = await lic('dr@x.com', 'أحمد حامد'); const P = await S.mk('p', { viewport: { width: 390, height: 844 } }); await P.goto(URL0); await P.waitForSelector('#ep2');
  assert.strictEqual(await P.locator('#ewa').count(), 0, 'الجوال بيتطلب في شاشة الملف، مش في الدخول');
  await P.fill('#ep', 'MyDevice#2026'); await P.fill('#ep2', 'MyDevice#2026'); await P.click('#ebtn'); await P.waitForSelector('#onb .onbbox');
  assert(/الخطوة 1 من 3/.test(await P.textContent('#onb')) && await P.evaluate(() => document.activeElement && document.activeElement.id === 'onbh'), 'التركيز على عنوان الخطوة');
  assert.strictEqual(await P.inputValue('#onb_nm'), 'أحمد حامد', 'الاسم من الحساب');
  ok('أول دخول بالبريد: شاشة «أهلاً بيك» بالخطوة 1 من 3 والاسم من الحساب، ومفيش خانة واتساب مكررة في الدخول');
  // ===== 2) الخطوة 1: التحقق، و«لقب تاني…» والمعاينة الحية
  await P.fill('#onb_nm', ''); await P.click('[data-onb="next"]'); await P.waitForSelector('.onberr'); assert(/اكتب اسمك/.test(await P.textContent('.onberr'))); assert.strictEqual(await P.getAttribute('#onb_nm', 'aria-invalid'), 'true');
  await P.click('[data-onb="tk"][data-v="x"]'); await P.waitForSelector('#onb_tx'); await P.fill('#onb_tx', 'استشاري'); await P.fill('#onb_nm', 'أحمد حامد');
  assert(/هيظهر للعملاء كده: استشاري أحمد حامد/.test(await P.textContent('#onb_pv')));
  await P.click('[data-onb="next"]'); assert(/اختار الجنس/.test(await P.textContent('.onberr'))); await P.click('[data-onb="sx"][data-v="m"]');
  await P.selectOption('#onb_nat', 'مصري'); await P.fill('#onb_ph', '0100'); await P.click('[data-onb="next"]'); assert(/رقم الجوال/.test(await P.textContent('.onberr')));
  await P.fill('#onb_ph', '٠١٠٠١٢٣٤٥٦٧'); await P.check('#onb_phs'); await shot(P, 'onb1.png'); await P.click('[data-onb="next"]'); await P.waitForSelector('#onb_sp');
  ok('الخطوة 1: كل خانة ناقصة برسالتها والتركيز عليها، «لقب تاني…» بخانة تكتبه، والمعاينة «استشاري أحمد حامد» بتتحدّث وأنت بتكتب، والأرقام العربية مقبولة');
  // ===== 3) الخطوة 2
  await P.click('[data-onb="next"]'); assert(/اكتب تخصصك/.test(await P.textContent('.onberr')));
  await P.fill('#onb_sp', 'تغذية علاجية — سكر وسمنة'); await P.click('[data-onb="md"][data-v="mx"]'); await P.fill('#onb_gov', 'القاهرة'); await P.fill('#onb_cln', 'عيادة النور'); await P.click('[data-onb="ncl"][data-v="1"]');
  assert.strictEqual(await P.getAttribute('[data-onb="md"][data-v="mx"]', 'aria-checked'), 'true'); await shot(P, 'onb2.png');
  await P.click('[data-onb="back"]'); assert.strictEqual(await P.inputValue('#onb_tx'), 'استشاري', 'الرجوع بيحفظ اللي اتكتب'); await P.click('[data-onb="next"]'); assert.strictEqual(await P.inputValue('#onb_sp'), 'تغذية علاجية — سكر وسمنة');
  await P.click('[data-onb="next"]'); await P.waitForSelector('#onb_bio');
  ok('الخطوة 2: التخصص يدوي، المتابعة والعدد اختيارات، والرجوع والتالي بيحفظوا كل اللي اتكتب');
  // ===== 4) الخطوة 3 الاختيارية: رابط غلط يتنبّه له، والشهادة تفضل على الجهاز
  await P.fill('#onb_bio', 'أخصائي تغذية علاجية، 8 سنين خبرة.'); await P.fill('#onb_so_ig', 'instagram.com/dr.ahmed'); await P.fill('#onb_so_fb', 'https://evil.com/x');
  await P.click('[data-onb="next"]'); assert(/رابط Facebook مش صحيح/.test(await P.textContent('.onberr'))); await P.fill('#onb_so_fb', '');
  await P.setInputFiles('.onblic', { name: 'license.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') });
  await P.waitForFunction(() => /مرفوعة: license\.png/.test(document.querySelector('.onbup').textContent)); assert(/أخصائي تغذية/.test(await P.inputValue('#onb_bio')), 'رفع الشهادة ما مسحش النبذة');
  await shot(P, 'onb3.png'); await P.click('[data-onb="next"]'); await P.waitForSelector('.onbcard');
  const card = await P.textContent('.onbcard'); assert(/استشاري أحمد حامد/.test(card) && /تغذية علاجية — سكر وسمنة/.test(card) && /القاهرة — عيادة النور/.test(card) && /أونلاين \+ عيادة/.test(card) && /\+201001234567/.test(card) && /Instagram/.test(card) && !/Facebook/.test(card), card);
  assert(/الجنس، الجنسية، عدد العملاء، شهادة المزاولة/.test(await P.textContent('.onbhid')) && !/رقم الجوال/.test(await P.textContent('.onbhid'))); await shot(P, 'onb4.png');
  ok('الخطوة 3 اختيارية: رابط من موقع غير المعروف يترفض، والشهادة تتحفظ على الجهاز، و«كده العميل هيشوفك» فيها البطاقة وقائمة اللي مش بيظهر');
  // ===== 5) الحفظ: خطأ من الخادم يرجّع للخطوة الصح، وبعدين يتحفظ ويختفي
  PROF.s = 400; await P.click('[data-onb="save"]'); await P.waitForSelector('.onberr'); assert(/كمّل الخانات/.test(await P.textContent('.onberr')) && /الخطوة 2 من 3/.test(await P.textContent('.onbtp')));
  PROF.s = 200; POSTS = []; await P.click('[data-onb="next"]'); await P.click('[data-onb="skip"]'); await P.click('[data-onb="save"]'); await P.waitForSelector('#onb', { state: 'detached' });
  const sent = POSTS[0].prof; assert.deepStrictEqual([sent.tt, sent.nm, sent.sx, sent.nat, sent.ph, sent.phs, sent.sp, sent.md, sent.gov, sent.cln, sent.ncl, sent.lic], ['استشاري', 'أحمد حامد', 'm', 'مصري', '+201001234567', 1, 'تغذية علاجية — سكر وسمنة', 'mx', 'القاهرة', 'عيادة النور', '1', 1]);
  assert.deepStrictEqual(sent.so, { ig: 'https://instagram.com/dr.ahmed' }); assert(!JSON.stringify(POSTS[0]).includes('data:'), 'الشهادة نفسها مش بتتبعت');
  const me = await P.evaluate(() => { const m = DPApp.S.settings.me; return { pf: m.pf, role: m.role, bio: m.bio, lic: !!m.licDoc, pub: DPApp.ONB.pub(), dn: DPApp.ONB.dn() }; });
  assert(me.pf.sync === 1 && me.pf.at > 0 && me.role === 'تغذية علاجية — سكر وسمنة' && /8 سنين/.test(me.bio) && me.lic && me.dn === 'استشاري أحمد حامد', JSON.stringify(me));
  assert.deepStrictEqual(Object.keys(me.pub).sort(), ['bio', 'cln', 'gov', 'md', 'so', 'sp', 'tt', 'wa']); assert.strictEqual(me.pub.wa, '+201001234567');
  ok('الحفظ: خطأ الخادم يرجّعك للخطوة الناقصة، وبعدها الملف يتبعت (من غير الشهادة نفسها) ويتحفظ، والتخصص والنبذة في «ملفي»، واللي بيوصل العميل من غير الجنس والجنسية والعدد');
  // ===== 6) إعادة التحميل: مش بتظهر تاني، و«بيانات ملفي» بتفتحها متعبّية
  await P.reload(); await P.waitForSelector('#ep'); await P.fill('#ep', 'MyDevice#2026'); await P.click('#ebtn'); await P.waitForSelector('aside .sidebtn', { state: 'attached' }); await P.waitForTimeout(400);
  assert.strictEqual(await P.locator('#onb').count(), 0, 'مرة واحدة بس');
  await P.evaluate(() => DPApp.A.meOpen()); await P.click('[data-a="onbEdit"]'); await P.waitForSelector('#onb'); assert.strictEqual(await P.inputValue('#onb_tx'), 'استشاري'); assert.strictEqual(await P.inputValue('#onb_ph'), '1001234567');
  ok('بتظهر مرة واحدة بس، ومن «ملفي» ← «بيانات ملفي» بتتفتح بكل البيانات للتعديل');
  // ===== 7) جهاز جديد والملف محفوظ على الخادم: مفيش أسئلة، والملف بيتسترجع
  LIC = await lic('dr@x.com', 'أحمد حامد', { needWa: 0, needProf: 0, prof: Object.assign({}, sent, { at: t0 }) }); const Q = await S.mk('q'); await login(Q, 'Other#Device1');
  await Q.waitForSelector('aside .sidebtn', { state: 'attached' }); await Q.waitForTimeout(400); assert.strictEqual(await Q.locator('#onb').count(), 0);
  assert.strictEqual(await Q.evaluate(() => DPApp.ONB.dn()), 'استشاري أحمد حامد');
  ok('جهاز جديد: الملف المحفوظ على الخادم بيتسترجع من غير ما يسأله تاني');
  // ===== 8) الحسابات القديمة (اسم المستخدم والكود) مش بتتأثر
  const U = await S.activated('legacy'); await U.waitForTimeout(400); assert.strictEqual(await U.locator('#onb').count(), 0); ok('الدخول القديم (بلا بريد) كما هو من غير شاشة الملف');
  assert.deepStrictEqual(S.errs, [], S.errs.join('\n'));
  console.log('\nنجح', n, 'اختبارات ملف الأخصائي'); srv.close(); await b.close();
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
