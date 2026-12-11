// 0.64 «عُدّة الأخصائي»: هوية العيادة (اسم + شعار متولد + ألوان)، شهادة تقدير (PDF + إرسال لـ«زنها»)، وكارت إنجاز
// يقيّمه العميل على «زنها» ويختار ظهور اسمه بالحروف ويوافق على النشر، فيصل رأيه للأخصائي في «آراء العملاء».
const assert = require('assert'), fs = require('fs'), path = require('path'), linked = require('./hx_link_helper');
const SHOTS = process.env.KIT_SHOTS || '';
let n = 0; let kzOpen; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const L = await linked('kit', errs), d = L.d, m = L.m;
  kzOpen = async () => { await m.waitForFunction(() => document.querySelector('[data-w="kz"] [data-act="kzOpen"], [data-act="waitAll"]')); if (!(await m.locator('[data-w="kz"] [data-act="kzOpen"]').count())) await m.click('[data-act="waitAll"]'); await m.locator('[data-act="kzOpen"]').first().click(); };      // 2.51: «ينتظرك» يُظهر بندين ثم «+N أخرى»
  const shot = async (p, f) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, f), fullPage: false }); };
  // ---- 1) هوية العيادة
  await d.click('.rail [data-a="kit"]'); await d.click('#kx [data-a="kxOpen"][data-v="id"]'); await d.waitForSelector('.kit .kithd');
  await d.fill('#kit_clinic', 'عيادة نبض للتغذية'); await d.fill('#kit_dname', 'د. سارة أحمد'); await d.fill('#kit_tag', 'تغذية علاجية ورياضية'); await d.fill('#kit_link', 'wa.me/201001234567');
  await d.press('#kit_link', 'Tab'); await d.click('[data-a="kitPal"][data-v="ocean"]');
  await d.waitForFunction(() => document.querySelectorAll('img[data-kitlogo]').length === 4 && [...document.querySelectorAll('img[data-kitlogo]')].every((i) => /^data:image\/png/.test(i.src) && i.naturalWidth > 0));
  const b = await d.evaluate(() => JSON.parse(localStorage.getItem('dpw_brand')));
  assert.strictEqual(b.clinic, 'عيادة نبض للتغذية'); assert.strictEqual(b.specialist, 'د. سارة أحمد');
  await shot(d, 'kit_identity.png');
  await d.click('[data-a="kitUseLogo"][data-v="wide"]'); await d.waitForSelector('.kitlogo.on');
  let st = await d.evaluate(() => ({ logo: (DPApp.S.settings.logo || '').slice(0, 22), kl: DPApp.S.settings.kitLogo, kit: DPApp.S.settings.kit }));
  assert.strictEqual(st.logo, 'data:image/png;base64,'); assert.strictEqual(st.kl, 'wide'); assert.strictEqual(st.kit.c1, '#1f5fae');
  ok('هوية العيادة: الاسم والأخصائي يُحفظان، 4 شعارات متولدة بألوان العيادة، واعتماد «أفقي بالاسم» يجعله شعار النظام');
  // ---- 2) شهادة تقدير
  await d.click('[data-a="kitTab"][data-v="cert"]'); const code = await d.evaluate(() => DPApp.S.clients.find((c) => c.hx).code);
  await d.selectOption('[data-kitc="cert|code"]', code); await d.waitForTimeout(200);
  assert.strictEqual(await d.inputValue('[data-kitf="cert|name"]'), 'منى علي');
  await d.click('[data-a="kitPick"][data-v="cert|title|1"]'); assert.strictEqual(await d.inputValue('[data-kitf="cert|title"]'), 'شهادة إنجاز');
  await d.waitForFunction(() => { const i = document.querySelector('img[data-kitprev="cert"]'); return i && /^data:image\/jpeg/.test(i.src) && i.naturalWidth === 1600; });
  await shot(d, 'kit_cert.png');
  const [dl] = await Promise.all([d.waitForEvent('download'), d.click('[data-a="kitOut"][data-v="cert|pdf"]')]);
  const pdf = fs.readFileSync(await dl.path()); assert.strictEqual(pdf.slice(0, 5).toString(), '%PDF-'); assert(/\.pdf$/.test(dl.suggestedFilename()));
  ok('شهادة التقدير: اختيار العميل يملأ اسمه، العناوين الجاهزة تعمل، المعاينة 1600×1131، وPDF يُنزَّل (' + Math.round(pdf.length / 1024) + ' ك.ب)');
  await d.click('[data-a="kitSend"][data-v="cert"]'); await d.waitForFunction(() => (DPApp.S.clients.find((c) => c.hx).hx.kit || []).length === 1, null, { timeout: 10000 });
  await L.cPoll(); await m.waitForFunction(() => (window.HissatiApp.state().kit || []).length === 1, null, { timeout: 10000 });
  const k1 = await m.evaluate(() => window.HissatiApp.state().kit[0]); assert.strictEqual(k1.k, 'cert'); assert.strictEqual(k1.d.name, 'منى علي'); assert.strictEqual(k1.d.dname, 'د. سارة أحمد');
  assert(await m.evaluate(() => /^data:image\/png/.test(window.HissatiApp.state().kitLogo)), 'لم يصل الشعار');
  await kzOpen(); await m.waitForFunction(() => { const i = document.querySelector('img[data-kz]'); return i && i.naturalWidth === 1600; });
  await shot(m, 'zenha_cert.png');
  const [dl2] = await Promise.all([m.waitForEvent('download'), m.click('[data-act="kzDl"][data-v="pdf"]')]); assert.strictEqual(fs.readFileSync(await dl2.path()).slice(0, 5).toString(), '%PDF-');
  ok('الشهادة تصل «زنها» بالشعار والاسم، تظهر في «اليوم» وتُفتح بنفس التصميم، والعميل ينزّلها PDF');
  // ---- 3) كارت إنجاز ورأي العميل
  await d.click('[data-a="kitTab"][data-v="card"]'); await d.selectOption('[data-kitc="card|code"]', code); await d.click('[data-a="kitWin"][data-v="1"]');
  assert.strictEqual(await d.inputValue('[data-kitf="card|title"]'), 'بطل شرب الماء');
  await d.waitForFunction(() => { const i = document.querySelector('img[data-kitprev="card"]'); return i && i.naturalWidth === 1080; }); await shot(d, 'kit_card.png');
  await d.click('[data-a="kitSend"][data-v="card"]'); await d.waitForFunction(() => (DPApp.S.clients.find((c) => c.hx).hx.kit || []).length === 2, null, { timeout: 10000 });
  await m.keyboard.press('Escape'); await m.evaluate(() => { window.HissatiApp.render(); });
  await L.cPoll(); await m.waitForFunction(() => (window.HissatiApp.state().kit || []).length === 2, null, { timeout: 10000 });
  const cid = await m.evaluate(() => window.HissatiApp.state().kit[1].id);
  await m.evaluate((id) => { const b = document.createElement('button'); b.dataset.act = 'kzOpen'; b.dataset.v = id; document.body.appendChild(b); b.click(); }, cid);
  await m.waitForSelector('.kzstars'); await m.click('[data-act="kzSend"]'); assert.strictEqual(await m.evaluate(() => !window.HissatiApp.state().kit[1].rev), true, 'أُرسل بلا نجوم');
  await m.click('[data-act="kzStar"][data-v="4"]'); await m.fill('#kzRev', 'رحلة جميلة ومتابعة ممتازة'); await m.click('[data-act="kzNm"][data-v="ini"]'); await m.check('#kzOk');
  assert.strictEqual(await m.inputValue('#kzRev'), 'رحلة جميلة ومتابعة ممتازة', 'ضاع الرأي بعد إعادة الرسم');
  await m.waitForFunction(() => { const i = document.querySelector('img[data-kz]'); return i && i.naturalWidth === 1080; }); await m.waitForTimeout(400); await shot(m, 'zenha_card.png');
  await m.click('[data-act="kzSend"]'); const rv = await m.evaluate(() => window.HissatiApp.state().kit[1].rev); assert.deepStrictEqual([rv.stars, rv.nm, rv.ok], [4, 'ini', true]);
  const [dl3] = await Promise.all([m.waitForEvent('download'), m.click('[data-act="kzDl"][data-v="share"]')]); assert(/\.jpg$/.test(dl3.suggestedFilename()));
  ok('كارت الإنجاز: يصل «زنها»، لا يُرسل الرأي بلا نجوم، 4 نجوم + رأي + «الحروف فقط» + موافقة النشر، والكارت يُشارك صورة 1080×1350');
  await L.cPoll(); await d.evaluate((c) => DPApp.A.pick(c), code); await d.waitForTimeout(200); await d.click('[data-a="tab"][data-v="link"]'); await L.hxCheck();
  await d.waitForFunction(() => ((DPApp.S.clients.find((c) => c.hx).hx.kit || [])[1] || {}).rev, null, { timeout: 10000 });
  const r = await d.evaluate(() => DPApp.S.clients.find((c) => c.hx).hx.kit[1].rev); assert.strictEqual(r.stars, 4); assert.strictEqual(r.who, 'م. ع.'); assert.strictEqual(r.ok, true); assert.strictEqual(r.text, 'رحلة جميلة ومتابعة ممتازة');
  await d.evaluate(() => DPApp.A.kit()); await d.click('#kx [data-a="kxOpen"][data-v="rev"]'); await d.waitForSelector('.kitrev'); assert(/م\. ع\./.test(await d.textContent('.kitrev')));
  await shot(d, 'kit_reviews.png');
  const [dl4] = await Promise.all([d.waitForEvent('download'), d.click('[data-a="kitRevImg"]')]); assert(/\.jpg$/.test(dl4.suggestedFilename()));
  ok('الرأي يصل الأخصائي باسم «م. ع.» و4 نجوم، يظهر في «آراء العملاء»، وصورة الرأي للنشر تُنزَّل لأن العميل وافق');
  // ---- 4) الاختصار من ملف العميل
  await d.evaluate((c) => DPApp.A.pick(c), code); await d.waitForTimeout(200); await d.click('[data-a="tab"][data-v="link"]'); await d.click('.kitq [data-a="kitFor"][data-v^="cert"]');
  await d.waitForSelector('[data-kitc="cert|code"]'); assert.strictEqual(await d.inputValue('[data-kitc="cert|code"]'), code);
  ok('من تبويب «زنها» في ملف العميل: «📜 شهادة تقدير» يفتح العُدّة على العميل نفسه');
  assert.deepStrictEqual(errs, []); await L.close(); console.log('\nنجح ' + n + ' اختبارات «عُدّة الأخصائي»');
})().catch((e) => { console.error('✘', e, errs); process.exit(1); });
