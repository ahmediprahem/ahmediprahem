// 2.29 (طلب المالك): «زنها» أدوات اللحظة الصعبة + «زنها Pro» ما قبل الزيارة — عميل وأخصائي حقيقيان عبر محطة محلية.
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, hxCheck, cPoll, C, RELAY, close } = await linked('z229', errs);
  const tmrDow = new Date(Date.now() + 864e5).getDay();
  await d.evaluate(() => DPApp.A.tab('appt')); await d.waitForSelector('.wkweekly'); await d.selectOption('#ww_d', String(tmrDow)); await d.fill('#ww_t', '18:30'); await d.click('[data-a="wkWeekly"]');
  await d.waitForSelector('.toast:has-text("مواعيد المتابعة الأسبوعية")'); await d.waitForTimeout(400); await cPoll();
  const plan = async () => { await m.click('[data-act="tab"][data-v="today"]'); await m.click('[data-act="tab"][data-v="plan"]'); await m.waitForSelector('.z9ask'); };
  const L = () => m.evaluate(() => { const S = window.HissatiApp.state(), k = Object.keys(S.log).sort().pop(); return JSON.parse(JSON.stringify(S.log[k])); });
  // ===== 1) اسأل عن وجبتك
  await plan(); const si = +(await m.getAttribute('.z9ask', 'data-v')); await m.click('.z9ask'); await m.waitForSelector('.z9sh .z9alt');
  assert(/مكوّنات/.test(await m.textContent('.z9comp'))); assert(/من خطتك/.test(await m.textContent('.z9alts')));
  const alt = await m.getAttribute('.z9alt [data-act="z9Apply"]', 'data-t'); await m.click('.z9alt [data-act="z9Apply"]'); await m.waitForSelector('.toast:has-text("اتطبّق")');
  assert(Object.values((await L()).sw).includes(alt), 'البديل ما اتطبّقش');
  ok('«اسأل عن الوجبة» على كارت الوجبة: مكوّناتها + «أبدّل إيه بإيه؟» من بدائل الخطة المعتمدة، ولمسة تطبّق البديل النهارده (يوصل الأخصائي «بدّل إلى»)');
  await m.click('[data-act="z9K"][data-v="same"]'); assert(/نفس الحصص/.test(await m.textContent('.z9ans'))); await m.click('[data-act="z9ApplyAll"]'); await m.waitForSelector('.toast:has-text("اتبدّلت")');
  ok('«بديل بنفس السعرات»: وجبة بديلة كاملة من البدائل المعتمدة بنفس الحصص، وتتطبّق بلمسة');
  const altFood = await m.evaluate((si) => { const S = window.HissatiApp.state(), l = S.plan[new Date().getDay() % S.plan.length].slots[si].lines[0]; return l[3][2][0]; }, si);
  await m.click('[data-act="z9K"][data-v="instead"]'); await m.fill('#z9W', altFood); await m.click('[data-act="z9Go"][data-v="instead"]'); await m.waitForSelector('.z9ans .z9src.plan');
  assert(/أيوه ينفع/.test(await m.textContent('.z9ans')), await m.textContent('.z9ans'));
  ok('«ينفع آخد ده بدل ده؟»: لو البديل معتمد في خطته يرد فوراً من غير ذكاء اصطناعي «أيوه ينفع ✓ … وبنفس الحصة»');
  // كل الطبقات واقعة (المحطة المحلية بلا مفاتيح): لا كلمة عن نموذج — بدائل الخطة + «ابعت لأخصائيك»
  let aiCalls = []; await m.click('[data-act="z9K"][data-v="free"]'); await m.fill('#z9Q', 'ينفع آكلها بعد التمرين؟'); await m.click('[data-act="z9Go"][data-v="free"]'); await m.waitForSelector('.z9ans [data-act="z9Dr"]');
  const offTxt = await m.textContent('.z9sh'); assert(!/نموذج|مشغول|احتياطي|Gemini|Groq|خطأ|تعذّر/.test(offTxt), offTxt.slice(0, 300)); assert(/أخصائيك/.test(offTxt));
  ok('لو كل طبقات الذكاء الاصطناعي وقعت: العميل مايشوفش أي رسالة عن نموذج أو عطل — يشوف بدائل خطته و«ابعت السؤال لأخصائيك»');
  await m.route('**/v1/ai/food', async (r) => { const j = JSON.parse(r.request().postData()); aiCalls.push(j); await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, mode: 'mealqa', est: true, verdict: 'swap', answer: 'ينفع تاخدها بعد التمرين، وبدّل النشويات بالبديل اللي في خطتك.', swaps: [{ from: 'x', to: altFood, amount: 'نفس الكمية' }], ask: false, backup: 1, prov: 'groq' }) }); });
  await m.click('[data-act="z9Go"][data-v="free"]'); await m.waitForSelector('.z9ans .z9src.ai'); const aiTxt = await m.textContent('.z9ans');
  assert(/اقتراح المساعد/.test(aiTxt) && /بعد التمرين/.test(aiTxt) && !/groq|احتياطي|بديل مشغول/i.test(aiTxt)); assert(await m.locator('.z9ans [data-act="z9Apply"]').count() === 1, 'زر تطبيق البديل المعتمد');
  const cx = aiCalls[0]; assert.strictEqual(cx.mode, 'mealqa'); assert(cx.ctx.lines.length >= 2 && cx.ctx.lines[0].alts.length >= 2 && Array.isArray(cx.ctx.no)); assert(!JSON.stringify(cx).includes('01001234567'));
  ok('طبقة المساعد: يبعت الوجبة وبدائلها المعتمدة والسؤال بس، والرد يظهر «اقتراح المساعد» من غير اسم النموذج (حتى لو رد البديل)، والبديل لو معتمد يتطبّق بلمسة');
  await m.click('[data-act="z9Dr"]'); await m.waitForTimeout(300); assert(await m.evaluate(() => window.HissatiApp.state().chat === true));
  await m.evaluate(() => { const S = window.HissatiApp.state(); S.chat = false; window.HissatiApp.render(); });
  ok('«اسأل أخصائيك كمان» يفتح المحادثة ومعاها اسم الوجبة والسؤال');
  // ===== 2) بنك ردودي ← مساعد الوجبة يرد بكلام الأخصائي
  await m.waitForTimeout(2800); await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.waitForTimeout(400);
  await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]'); await d.waitForSelector('#zfb'); assert(/ينفع آكلها بعد التمرين/.test(await d.textContent('#zfb')), 'أسئلة عملائك مش ظاهرة');
  ok('«أسئلة عملائك» في إعدادات «زنها»: السؤال اللي العميل سأله للمساعد وصل الأخصائي');
  await d.fill('#zf_q', 'ينفع اشرب قهوة بعد الغدا؟'); await d.fill('#zf_a', 'فنجان من غير سكر بعد الأكل بساعة مفيش مشكلة.'); await d.click('[data-a="zfAdd"]'); await d.waitForSelector('.toast:has-text("اتضاف للبنك")'); await d.waitForTimeout(600);
  await cPoll(); assert.strictEqual((await m.evaluate(() => window.HissatiApp.state().faq || []))[0].a, 'فنجان من غير سكر بعد الأكل بساعة مفيش مشكلة.');
  aiCalls = []; await plan(); await m.click('.z9ask'); await m.click('[data-act="z9K"][data-v="free"]'); await m.fill('#z9Q', 'اقدر اشرب القهوة بعد الغداء؟'); await m.click('[data-act="z9Go"][data-v="free"]'); await m.waitForSelector('.z9ans .z9src.faq');
  assert(/فنجان من غير سكر/.test(await m.textContent('.z9ans')) && aiCalls.length === 0);
  ok('«بنك ردودي»: الأخصائي يكتب الرد مرة فيوصل كل عملائه، ومساعد الوجبة يرد بكلامه هو («رد أخصائيك») من غير ما يسأل الذكاء الاصطناعي');
  await m.click('.z9sh .sh [data-act="z9Close"]'); await m.unroute('**/v1/ai/food');
  // ===== 3) الشبع بعد الوجبة
  await m.click('[data-act="whole"][data-v="' + si + '"]'); await m.waitForSelector('.z9hg'); await m.click('.z9hg [data-act="z9Hg"][data-v="' + si + ':1"]'); await m.waitForSelector('.toast:has-text("مش مشبّعاك")');
  assert.strictEqual((await L()).hg[si], '1');
  ok('بعد ما يخلّص الوجبة: «حسّيت بإيه بعدها؟» (لسه جعان / مظبوط / تقيلة) بلمسة');
  // ===== 4) موجة الاشتهاء
  await m.click('[data-act="tab"][data-v="today"]'); await m.evaluate(() => { const A = window.HissatiApp; A.state().hw = ['habits', 'z9']; A.render(); }); await m.click('.wtile[data-w="z9"]'); await m.click('.z9belt [data-act="z9CrOpen"]'); await m.click('[data-act="z9Cr"][data-v="sweet"]'); await m.waitForSelector('.z9wave');
  const t1 = await m.textContent('.z9t'); assert(/^(10:00|9:5\d)$/.test(t1.trim()), t1); await m.waitForTimeout(3200); assert.notStrictEqual((await m.textContent('.z9t')).trim(), t1.trim(), 'العداد واقف');
  assert(/الموجة بتعلى/.test(await m.textContent('.z9cw'))); await m.click('[data-act="z9CrEnd"][data-v="pass"]'); await m.waitForSelector('.toast:has-text("عدّيت الموجة")');
  const cr = (await L()).cr; assert(cr.length === 1 && cr[0].k === 'sweet' && cr[0].r === 'pass');
  ok('«لحظة صعبة؟ ← نفسي في حاجة»: موجة 10 دقايق بعدّاد ونصيحة سلوكية، و«عدّت خلاص» يتسجّل');
  // ===== 5) الميزان الهادي
  await m.evaluate(() => { const S = window.HissatiApp.state(), D = 864e5, t = Date.now(); S.weights = [[t - 12 * D, 90], [t - 9 * D, 89.6], [t - 6 * D, 89.1], [t - 3 * D, 88.6]]; });
  await m.click('[data-act="tab"][data-v="progress"]').catch(() => m.evaluate(() => { const S = window.HissatiApp.state(); S.tab = 'progress'; window.HissatiApp.render(); }));
  await m.waitForSelector('.z9calm'); assert(/اتجاهك الحقيقي نازل/.test(await m.textContent('.z9calm')));
  await m.evaluate(() => { const S = window.HissatiApp.state(); S.weights.push([Date.now() - 1 * 864e5, 88.3]); S.weights.push([Date.now(), 89.4]); window.HissatiApp.render(); });
  const calm = await m.textContent('.z9calm'); assert(/الرقم النهارده طلع 1\.1 كجم، بس اتجاهك الحقيقي نازل/.test(calm), calm);
  ok('«الميزان الهادي»: الاتجاه الحقيقي جنب رقم اليوم — «الرقم طلع 1.1 بس اتجاهك نازل… غالباً مية مش دهون»');
  await m.evaluate(() => { const S = window.HissatiApp.state(); S.weights = S.weights.filter((w) => w[0] < Date.now() - 3600000); window.HissatiApp.render(); });
  await m.fill('#wIn', '89.5'); await m.click('[data-act="weigh"]'); await m.waitForSelector('.z9sh [data-act="z9Wr"]'); await m.click('[data-act="z9Wr"][data-v="أكل فيه ملح كتير"]'); await m.click('.z9sh .sb [data-act="z9Close"]');
  assert.deepStrictEqual((await L()).wr, ['أكل فيه ملح كتير']);
  ok('لو سجّل وزن أعلى: «الرقم طلع شوية؟ عادي 💙» وسبب مؤقت بلمسة (ملح، مية، دورة…) يوصل الأخصائي');
  // ===== 6) أسئلتي للزيارة
  await m.click('[data-act="tab"][data-v="plan"]'); await m.click('[data-act="tab"][data-v="today"]'); await m.click('.hmwait [data-act="waitAll"]').catch(() => { }); if (!(await m.locator('.sheet .apc').count())) await m.click('.hmwl'); await m.waitForSelector('.apc .z9vq');
  await m.fill('#z9Vq', 'ينفع أبدأ جيم الأسبوع ده؟'); await m.click('[data-act="z9VqAdd"]'); await m.waitForSelector('.apc .z9vq li'); await m.waitForTimeout(2800);
  ok('«أسئلتي للزيارة» على كارت الموعد: يكتب السؤال وقت ما يفتكره');
  // ===== Pro: كل ده يوصل
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.waitForTimeout(500); const c = await C(), lg = c.hx.logs[Object.keys(c.hx.logs).sort().pop()];
  assert(lg.ex && lg.ex.hg[0].v === '1' && lg.ex.cr[0].r === 'pass' && lg.ex.qa.length >= 4 && lg.ex.wr[0] === 'أكل فيه ملح كتير', JSON.stringify(lg.ex)); assert.strictEqual(c.hx.vq[0].q, 'ينفع أبدأ جيم الأسبوع ده؟');
  await d.evaluate(() => DPApp.A.pick(DPApp.S.clients[0].code)); await d.evaluate(() => DPApp.A.tab('appt')); await d.waitForSelector('.zsbr'); const br = await d.textContent('.zsbr');
  assert(/ملخص قبل الزيارة/.test(br) && /الالتزام/.test(br) && /الاشتهاء: 1 موجة، عدّى منها 1/.test(br) && /حاجة حلوة/.test(br) && /ملح/.test(br) && /ينفع أبدأ جيم/.test(br) && /سأل مساعد الوجبة/.test(br), br.slice(0, 600));
  ok('«زنها Pro» — ملخص قبل الزيارة: الالتزام، موجات الاشتهاء، أسباب طلعة الوزن، أسئلته للزيارة، وأسئلته للمساعد ومصدر كل رد');
  const u = await d.evaluate(() => TDAPI.urgent().filter((i) => i.ic === '📝').map((i) => i.txt)); assert(u.length === 1 && /جهّز 1 سؤال/.test(u[0]), JSON.stringify(u));
  ok('في الجرس قبل الموعد بيومين: «📝 جهّز 1 سؤال كتبه للزيارة»');
  // جوع متكرر ← بند في الجرس + رسالة بلمسة
  const meal = lg.ex.hg[0].m; await d.evaluate((meal) => { const c = DPApp.S.clients[0], L = c.hx.logs; for (let i = 1; i <= 2; i++) { const x = new Date(Date.now() - i * 864e5), k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); L[k] = Object.assign({ n: 5, done: 5, ck: {}, sw: {}, note: {}, skip: {} }, L[k] || {}, { ex: { hg: [{ m: meal, v: '1' }] } }); } }, meal);
  const hu = await d.evaluate(() => TDAPI.urgent().filter((i) => i.ic === '🍽').map((i) => i.txt)); assert(hu.length === 1 && new RegExp('بيحس بجوع بعد ' + meal + ' 3 مرات').test(hu[0]), JSON.stringify(hu));
  await d.evaluate(() => { DPApp.S.cur = null; DPApp.S.view = 'home'; }); await d.click('.rail [data-a="home"]').catch(() => { }); await d.waitForSelector('.wktodo');
  const mb = d.locator('.wktodo [data-a="zsMsg"][data-v$=":hg:' + meal + '"]'); assert.strictEqual(await mb.count(), 1, 'زر الرسالة الجاهزة'); await mb.click(); await d.waitForSelector('#chIn'); await d.waitForTimeout(400);
  assert(new RegExp('بتحس بجوع بعد ' + meal).test(await d.inputValue('#chIn')));
  ok('جوع بعد نفس الوجبة 3 مرات في أسبوع ← «🍽 راجع حصتها» في «من يحتاج اهتمامك»، و✉️ يفتح محادثته برسالة جاهزة بالمصري');
  // رادار المواسم
  const ss = await d.evaluate(() => ZS229.seasons(new Date(2027, 0, 20)).map((s) => [s.n, s.days])); assert(ss[0][0] === 'رمضان' && ss[0][1] >= 15 && ss[0][1] <= 25, JSON.stringify(ss));
  ok('«رادار المواسم» بالتقويم الهجري: من 20 يناير 2027 رمضان بعد ' + ss[0][1] + ' يوم — ويطلع في الجرس قبلها بشهر');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختبارات 2.29');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
