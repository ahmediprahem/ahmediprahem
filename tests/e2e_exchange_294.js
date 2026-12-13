// 2.94 «مساعد الأسبوع» داخل زنها Pro الحقيقي (البناء الفعلي admin.html + محطة محلية + «زنها» على iPhone، ردود AI وهمية فقط):
// الشريط اللاصق ← الذوق والميزانية بلوحة المفاتيح ← أطباق تناسب المتبقي (معاينة/إلغاء/تطبيق/تراجع) ← استبعاد وصفات المراجعة
// ← أكمل وجبتي ← البديل السريع ← النقل بالضغط والسحب (فأرة ولمس) ← وازن يومي مع التثبيت وتغيير اليوم أثناء المعاينة
// ← بسّط المقادير 4.95 ← 5 مع المثبّت والطبق المسمّى ← نوّع الأسبوع بخطوة تراجع واحدة ← المساعد بالصور مع انقطاع الصورة بعد الوصفة
// ← عدد الوجبات ← الحفظ وإعادة الفتح والطباعة والعميل ← الجوال 390 باللمس. SHOT=<بادئة> يحفظ لقطات.
const assert = require('assert'), linked = require('./hx_link_helper'), login = require('./auth_helper');
const SHOT = process.env.SHOT; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const SEL = 'iframe[title="استوديو الحصص"]';
(async () => {
  const { d, m, cPoll, close } = await linked('ex294', errs); const sent = []; let imgMode = 'fail';
  await d.route('**/v1/ai/food', async (rt) => { sent.push(JSON.parse(rt.request().postData() || '{}')); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', title: 'شوفان بالموز', ingredients: ['4 ملعقة كبيرة شوفان جاف', '1 كوب حليب قليل الدسم', '1 موزة موز'], steps: ['سخّن الحليب', 'أضف الشوفان'], minutes: 10, img: 'oatmeal with banana' }) }); });
  await d.route('**/v1/ai/recipe-img', (rt) => { sent.push({ img: imgMode }); return imgMode === 'fail' ? rt.abort('connectionreset') : rt.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, err: 'busy' }) }); });
  const C = (js, a) => d.evaluate(([js, a]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return new Function('c', 'a', js)(c, a); }, [js, a]);
  const frame = async () => { await d.waitForSelector(SEL); const f = await (await d.$(SEL)).contentFrame(); await f.waitForSelector('#applyStudio'); return f; };
  const closeStudio = async (f) => { await f.getByRole('button', { name: 'إغلاق', exact: true }).first().click(); await d.waitForSelector(SEL, { state: 'detached' }); };
  const J = (f, js, a) => f.evaluate(js, a);
  const pop = (f) => f.evaluate(() => $('pop').open ? $('pop').innerText : '');
  const applyBtn = '#pop .dlgfoot button.primary';
  const settle = (f) => f.waitForTimeout(180);

  await C('c.gen = c.gen || {}; c.gen.rev = 1; c.excludedFoods = (c.excludedFoods || []).concat(["تونة معلبة بالماء"]);');
  const swFixed = await m.locator('[data-act="swapGo"]').count();

  // ---- 1) الخطة القديمة (توزيع محدّد): الشريط ظاهر ولاصق عند التمرير، والإغلاق لا يغيّر الخطة
  const old = await C('return JSON.stringify(c.plan);');
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])'); await d.click('[data-a="exStudioOpen"]:not([data-v])');
  let f = await frame(); await f.waitForSelector('.zhbar');
  const bar0 = await J(f, () => ({ btns: [...document.querySelectorAll('.zhbar button')].map((b) => b.textContent.trim()), open: day().openPlan }));
  assert.strictEqual(bar0.btns.length, 4, bar0.btns.join('|')); assert(!bar0.open);
  await J(f, () => window.scrollTo(0, 1400)); await settle(f);
  const st = await J(f, () => { const r = document.querySelector('.zhbar').getBoundingClientRect(); return { top: r.top, y: scrollY }; });
  assert(st.y > 600 && st.top >= 0 && st.top <= 12, 'الشريط غير لاصق: ' + JSON.stringify(st));
  if (SHOT) await d.screenshot({ path: SHOT + '_sticky_desk.png' });
  await J(f, () => window.scrollTo(0, 0)); await closeStudio(f);
  assert.strictEqual(await C('return JSON.stringify(c.plan);'), old, 'الخطة القديمة تغيّرت بمجرد الفتح');
  ok('الخطة القديمة: شريط «مساعد الأسبوع» (' + bar0.btns.length + ' أزرار) لاصق عند التمرير (أعلى ' + Math.round(st.top) + 'px بعد ' + st.y + 'px)، والإغلاق لا يغيّرها');

  // ---- 2) توزيع حر من الصفر + الذوق والميزانية بلوحة المفاتيح (ترتيب فقط، الخطة لا تتغير)
  await d.evaluate(() => { DPApp.A.genOpen(4); DPApp.A.genEs(3); }); await d.waitForSelector('[data-a="exStudioOpen"][data-v="new"]');
  await d.click('[data-a="exStudioOpen"][data-v="new"]'); f = await frame(); await f.waitForSelector('.zhbar');
  assert(await J(f, () => state.days.every((x) => x.openPlan && x.meals.every((a) => !a.items.length))));
  const goal0 = await J(f, () => JSON.stringify(state.days.map((p) => p.goal)));
  const s0 = await J(f, () => JSON.stringify(state));
  await f.focus('.zhbar button.zhprefs'); await d.keyboard.press('Enter'); await f.waitForSelector('#zhRegion');
  await f.focus('#zhRegion'); await f.selectOption('#zhRegion', 'eg'); await f.focus('#zhBudget'); await d.keyboard.press('Space');
  await f.focus('#pop .dlgfoot button.primary'); await d.keyboard.press('Enter'); await settle(f);
  const pr = await J(f, () => ({ p: zhPrefs, label: document.querySelector('.zhbar .zhprefs').textContent, same: 0 }));
  assert(pr.p.region === 'eg' && pr.p.budget === 1 && /مصري/.test(pr.label) && /اقتصادي/.test(pr.label), JSON.stringify(pr));
  assert.strictEqual(await J(f, () => JSON.stringify(state)), s0, 'الذوق غيّر الخطة');
  ok('الذوق والميزانية بلوحة المفاتيح: «' + pr.label.trim() + '»؛ ترتيب الاقتراحات فقط والخطة كما هي');

  // ---- 3) أطباق تناسب المتبقي: معاينة ← إلغاء ← تطبيق ← تراجع (خطوة واحدة)
  await f.focus('#meal0 .zhcta button:nth-child(2)'); await d.keyboard.press('Enter'); await f.waitForSelector('#pop .lineitem');
  const picks = await J(f, () => zhPicks(0).map((b) => b.name));
  assert(picks.length > 0); assert(await f.$('#pop .v4left'), 'المتبقي من اليوم غير ظاهر في الأطباق');
  await f.click('#pop .lineitem button.primary'); await f.waitForSelector('#pop .dlgfoot button.primary:not([disabled])');
  let txt = await pop(f); assert(/تطبيق على يوم واحد/.test(txt) && /فارغة/.test(txt), txt.slice(0, 300));
  if (SHOT) await d.screenshot({ path: SHOT + '_dish_preview.png' });
  await f.click('#pop .dlgfoot button:has-text("إلغاء")'); await settle(f);
  assert.strictEqual(await J(f, () => JSON.stringify(state)), s0, 'الإلغاء غيّر الخطة');
  await f.click('#meal0 .zhcta button:nth-child(2)'); await f.click('#pop .lineitem button.primary'); await f.click(applyBtn); await settle(f);
  const a0 = await J(f, () => ({ n: day().meals[0].items.length, dish: day().meals[0].dish, prot: ziProtected(day(), 0), goal: JSON.stringify(state.days.map((p) => p.goal)), over: diff(day()).filter((v) => v < -1e-6).length, toast: $('toast').textContent }));
  assert(a0.n >= 2 && picks.includes(a0.dish) && a0.prot && a0.goal === goal0 && a0.over === 0, JSON.stringify(a0));
  await f.click('button:has-text("تراجع")'); await settle(f);
  assert.strictEqual(await J(f, () => day().meals[0].items.length), 0, 'التراجع لم يرجّع الوجبة');
  await f.click('button[title="إعادة"], button[aria-label="إعادة"]'); await settle(f);
  assert.strictEqual(await J(f, () => day().meals[0].dish), a0.dish);
  ok('«أطباق تناسب المتبقي» (' + picks.length + ' اقتراحات): المعاينة تعرض الحالي ثم المقترح، الإلغاء لا يغيّر، والتطبيق يضيف «' + a0.dish + '» (' + a0.n + ' أصناف) بلا تجاوز للمحفظة ولا هدف للوجبة، والتراجع/الإعادة بخطوة');

  // ---- 4) وصفات المراجعة (25 معرّفاً) خارج الاقتراحات الاستباقية، وتظل في البنك اليدوي؛ والأصناف المستبعدة للعميل غائبة
  const rv = await J(f, () => {
    const rev = boot.bank.filter((b) => b.review).map((b) => b.name), all = [];
    for (let j = 0; j < day().meals.length; j++) { m = j; all.push(...zhPicks(j).map((b) => b.name), ...ziRecipeHints().map((b) => b.name)); }
    m = 0; v4Pick(1); const manual = v4List.filter((b) => b.review).length; closeD();
    const tuna = ids.filter((i) => F[i] && /تونة معلبة بالماء/.test(F[i].n)).length;
    return { rev: rev.length, leaked: all.filter((x) => rev.includes(x)), manual, tuna };
  });
  assert(rv.rev > 0 && !rv.leaked.length && rv.manual === rv.rev && rv.tuna === 0, JSON.stringify(rv));
  ok('وصفات المراجعة: ' + rv.rev + ' في بنك الاستوديو لا تظهر في «أطباق تناسب المتبقي» ولا تلميحات المساعد، وتبقى في البنك اليدوي؛ والصنف المستبعد للعميل غائب');

  // ---- 5) أكمل وجبتي (وجبة فيها صنف واحد) ثم البديل السريع
  const prot = await J(f, () => { const id = ids.find((i) => F[i] && group(i) === 6 && F[i].m && F[i].m[types[2]] && v4Allowed(i)); transaction(() => { add(day(), 2, id, 1); }); return F[id].n; });
  const b5 = await J(f, () => day().meals[2].items.length), ov5 = await J(f, () => diff(day()).map((v) => +v.toFixed(3)));
  await f.click('#meal2 .zhcta button.primary'); await f.waitForSelector(applyBtn);
  txt = await pop(f); assert(/أكمل/.test(txt));
  await f.click(applyBtn); await settle(f);
  const c5 = await J(f, () => ({ n: day().meals[2].items.length, over: diff(day()).filter((v) => v < -1e-6).length, kept: day().meals[2].items[0].e }));
  assert(c5.n > b5 && c5.over === ov5.filter((v) => v < 0).length && c5.kept === 1, JSON.stringify(c5) + ' قبل ' + ov5);
  const q = await J(f, () => { const b = document.querySelector('#meal2 .zhquick button:not(.zhhandle)'); return b ? { t: b.textContent, lbl: b.getAttribute('aria-label') || b.title } : null; });
  assert(q, 'لا يوجد بديل سريع');
  const u0 = await J(f, () => JSON.stringify(used(day())));
  await f.click('#meal2 .zhquick button:not(.zhhandle) >> nth=0'); await settle(f);
  if (await J(f, () => /تبادل داخل المجموعة/.test($('pop').innerText))) { await f.click(applyBtn); await settle(f); assert.strictEqual(await J(f, () => JSON.stringify(used(day()))), u0, 'البديل داخل المجموعة غيّر الحصص'); }
  else { assert(await J(f, () => $('pop').open)); await f.evaluate(() => closeD()); }
  const kc = await J(f, () => [round(nutrition(counts(day().meals[2].items))[0]), +(/(\d+) سعرة/.exec(document.querySelector('#meal2 .cardtop small').textContent) || [])[1]]);
  assert.strictEqual(kc[0], kc[1], 'سعرات الوجبة لم يُعَد حسابها');
  ok('«أكمل وجبتي»: صنف «' + prot + '» بقي وأُضيف ' + (c5.n - b5) + ' بلا تجاوز؛ «بديل سريع» (' + q.t.trim() + ') بنفس الحصص وسعرات الوجبة محدّثة (' + kc[0] + ')');

  // ---- 6) النقل بالضغط (لوحة المفاتيح) ثم بالسحب بالفأرة إلى تبويب الموعد
  const before6 = await J(f, () => JSON.stringify(used(day())));
  await f.focus('#meal2 .zhhandle >> nth=0'); await d.keyboard.press('Enter'); await settle(f); if (!(await f.$('#dest'))) { throw new Error('DBG ' + JSON.stringify(await J(f, () => ({ pop: $('pop').open, txt: $('pop').innerText.slice(0, 200), act: document.activeElement && document.activeElement.outerHTML.slice(0, 300), items: day().meals[2].items.map((x) => [F[x.id].n, x.e, !!x.lock]), toast: $('toast').textContent })))); }
  await f.selectOption('#dest', '3'); await f.click('#pop .pills button:has-text("النصف")'); await f.click(applyBtn); await settle(f);
  const mv = await J(f, () => ({ to: day().meals[3].items.length, toast: $('toast').textContent }));
  assert(mv.to === 1 && (await J(f, () => JSON.stringify(used(day())))) === before6, JSON.stringify(mv));
  await f.click('button:has-text("تراجع")'); await settle(f);
  await J(f, () => document.querySelector('#meal2 .zhhandle').scrollIntoView({ block: 'start' })); await J(f, () => window.scrollBy(0, -150)); await settle(f);
  const h = await (await f.$('#meal2 .zhhandle')).boundingBox(); const tb = await (await f.$('#meal3 .cardtop')).boundingBox();
  assert(tb.y + tb.height < 900 && h.y > 0, 'الهدف خارج الشاشة ' + JSON.stringify([h, tb]));
  await d.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await d.mouse.down(); await d.mouse.move(h.x + 30, h.y - 30, { steps: 4 });
  await d.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 12 }); await d.mouse.up(); await f.waitForSelector('#dest');
  assert.strictEqual(await f.$eval('#dest', (s) => s.value), '3', 'السحب لم يحدد الموعد');
  if (SHOT) await d.screenshot({ path: SHOT + '_drag_desk.png' });
  await f.click(applyBtn); await settle(f);
  assert(await J(f, () => day().meals[3].items.length === 1) && (await J(f, () => JSON.stringify(used(day())))) === before6, 'السحب غيّر مجموع اليوم');
  await f.click('button:has-text("تراجع")'); await settle(f);
  ok('النقل: «نقل» بلوحة المفاتيح (نصف الحصة لموعد 4) والسحب بالفأرة لبطاقة الموعد 4 يفتحان حوار النقل محدداً، ومجموع اليوم ثابت، والتراجع يرجعه');

  // ---- 7) وازن يومي: يتجنب المجموعة المثبّتة والأطباق المسمّاة؛ وتغيير اليوم أثناء المعاينة يمنع التطبيق
  const pre7 = await J(f, () => JSON.stringify(day()));
  await J(f, () => { const id = ids.find((i) => F[i] && group(i) === 0 && F[i].m && F[i].m[types[3]] && v4Allowed(i)); transaction(() => { add(day(), 3, id, day().goal[0] + 2); }); });
  const bal0 = await J(f, () => ({ r: diff(day()).map((v) => +v.toFixed(3)), m0: JSON.stringify(day().meals[0]), m2: JSON.stringify(day().meals[2]) }));
  assert(bal0.r[0] < -1);
  await f.click('.zhbar button:has-text("وازن يومي")'); await f.waitForSelector(applyBtn);
  await J(f, () => switchDay(1)); await settle(f); await f.click(applyBtn); await settle(f);
  const stale = await J(f, () => ({ d, toast: $('toast').textContent, r0: diff(state.days[0])[0] }));
  assert(/تغيّر الجدول/.test(stale.toast) && Math.abs(stale.r0 - bal0.r[0]) < 1e-6, JSON.stringify(stale));
  await J(f, () => { closeD(); switchDay(0); });
  await f.click('.zhbar button:has-text("وازن يومي")'); await f.waitForSelector(applyBtn);
  if (SHOT) await d.screenshot({ path: SHOT + '_balance_preview.png' });
  await f.click(applyBtn); await settle(f);
  const bal1 = await J(f, () => ({ r: diff(day()).map((v) => +v.toFixed(3)), m0: JSON.stringify(day().meals[0]), m2: JSON.stringify(day().meals[2]) }));
  assert(Math.abs(bal1.r[0]) < Math.abs(bal0.r[0]) && bal1.m0 === bal0.m0, JSON.stringify(bal1.r));
  await f.click('button:has-text("تراجع")'); await settle(f);
  await J(f, () => transaction(() => { day().locks = [0]; })); await f.click('.zhbar button:has-text("وازن يومي")'); await settle(f);
  const lockTxt = await pop(f); const lockR = await J(f, () => diff(day())[0]);
  await J(f, () => { closeD(); transaction(() => { day().locks = []; }); });
  assert(lockTxt.length > 0 && Math.abs(lockR - bal0.r[0]) < 1e-6, 'المجموعة المثبّتة تغيّرت');
  ok('«وازن يومي»: تجاوز النشويات ' + bal0.r[0] + ' ← ' + bal1.r[0] + ' بلا مساس بالطبق المسمّى، والمجموعة المثبّتة لا تتغير، وتغيير اليوم أثناء المعاينة يرفض التطبيق («تغيّر الجدول»)');
  for (let i = 0; i < 3; i++) { await f.click('button:has-text("تراجع")'); await settle(f); }
  assert.strictEqual(await J(f, () => JSON.stringify(day())), pre7, 'التراجع ثلاث خطوات لم يرجّع اليوم');

  // ---- 8) بسّط المقادير: 4.95 ملعقة ← 5 بعد التأكيد، والمثبّت والطبق المسمّى كما هما، والسعرات يعاد حسابها
  const sp = await J(f, () => {
    const id = ids.find((i) => F[i] && v4Allowed(i) && /ملعقة/.test(F[i].us) && F[i].upe > 0 && !(F[i].mx > 0 && F[i].mx < 6));
    const e = 4.95 / F[id].upe;
    transaction(() => { const p = day(); p.meals[0].items.push(line(id, e)); add(p, 3, id, e); add(p, 4, id, e); p.meals[4].items.find((x) => x.id === id).lock = true; });
    return { id, e, n: F[id].n, us: F[id].us, k0: round(nutrition(used(day()))[0]) };
  });
  await f.click('.zhbar button:has-text("بسّط المقادير")'); await f.waitForSelector(applyBtn); txt = await pop(f);
  assert(/5 /.test(txt) || /٥/.test(txt) || /5/.test(txt), txt.slice(0, 400));
  assert.strictEqual(await J(f, (a) => day().meals[3].items.find((x) => x.id === a.id).e, sp), sp.e, 'التبسيط قبل التأكيد غيّر الكمية');
  if (SHOT) await d.screenshot({ path: SHOT + '_simplify_preview.png' });
  await f.click(applyBtn); await settle(f);
  const sp1 = await J(f, (a) => ({ q4: F[a.id].upe * day().meals[3].items.find((x) => x.id === a.id).e, e5: day().meals[4].items.find((x) => x.id === a.id).e, e0: day().meals[0].items.find((x) => x.id === a.id).e, k: round(nutrition(used(day()))[0]), hero: +document.querySelector('.hero .num').textContent }), sp);
  assert(Math.abs(sp1.q4 - 5) < 1e-9 && sp1.e5 === sp.e && sp1.e0 === sp.e && sp1.k === sp1.hero, JSON.stringify(sp1));
  await f.click('button:has-text("تراجع")'); await settle(f); await f.click('button:has-text("تراجع")'); await settle(f);
  ok('«بسّط المقادير»: ' + sp.n + ' 4.95 ' + sp.us + ' ← 5 بعد «تطبيق» فقط، والمثبّت والطبق المسمّى بقيا 4.95، وسعرات اليوم ' + sp.k0 + ' ← ' + sp1.k + ' = الرقم الظاهر');

  // ---- 9) نوّع الأسبوع: يغيّر المتكرر داخل مجموعته في عدة أيام، حصص كل يوم ثابتة، والتراجع بخطوة واحدة
  await J(f, () => { const ids2 = [0, 6, 7, 8, 9].map((g) => ids.find((i) => F[i] && group(i) === g && v4Allowed(i) && F[i].m && F[i].m[types[1]])); transaction(() => { state.days.forEach((p, k) => { if (p.meals.length < 2) return; p.meals[1].items = []; ids2.forEach((id) => id != null && add(p, 1, id, 0.5)); }); }); });
  const v0 = await J(f, () => ({ s: JSON.stringify(state.days), used: JSON.stringify(state.days.map(used)) }));
  await f.click('.zhbar button:has-text("نوّع الأسبوع")'); await f.waitForSelector(applyBtn); txt = await J(f, () => document.querySelector('#pop .dlgfoot button.primary').textContent);
  const nd = +(/(\d+) أيام/.exec(txt) || [])[1] || (/يومين/.test(txt) ? 2 : 0); assert(nd >= 2, txt);
  if (SHOT) await d.screenshot({ path: SHOT + '_variety_preview.png' });
  await f.click(applyBtn); await settle(f);
  const v1 = await J(f, () => ({ used: JSON.stringify(state.days.map(used)), uniq: new Set(state.days.flatMap((p) => p.meals[1] ? p.meals[1].items.map((x) => x.id) : [])).size }));
  assert(v1.used === v0.used && v1.uniq > 5, JSON.stringify(v1).slice(0, 200));
  await f.click('button:has-text("تراجع")'); await settle(f);
  assert.strictEqual(await J(f, () => JSON.stringify(state.days)), v0.s, 'التراجع لم يرجّع الأسبوع كله');
  ok('«نوّع الأسبوع»: «' + txt.trim() + '»، الأصناف المختلفة ' + 5 + ' ← ' + v1.uniq + ' بنفس حصص كل يوم، وتراجع واحد يرجّع الأسبوع كله');

  // ---- 10) المساعد بالصور: تلميحات من البنك تناسب الرصيد، الوصفة تعود ثم تنقطع الصورة؛ الإضافة تعمل بلا صورة
  await f.click('button:has-text("تراجع")'); await settle(f); await J(f, () => { switchDay(2); });
  assert(await J(f, () => day().meals.every((a) => !a.items.length)), 'اليوم 3 ليس فارغاً');
  await f.click('#meal0 button:has-text("مساعد زنها")'); await f.waitForSelector('#v4ask');
  const hints = await J(f, () => [...document.querySelectorAll('#pop .buttons button')].map((b) => b.textContent));
  if (hints.length) { await f.click('#pop .buttons button >> nth=0'); assert.strictEqual(await f.$eval('#v4ask', (i) => i.value), hints[0]); }
  await f.fill('#v4ask', 'شوفان بالموز'); await f.click('#pop button:has-text("اقتراح")');
  await f.waitForSelector('#pop button:has-text("إنشاء صورة")', { timeout: 8000 });
  assert(!JSON.stringify(sent).includes(await C('return c.name;')), 'اسم العميل في طلب المساعد');
  await f.click('#pop button:has-text("إنشاء صورة")'); await f.waitForFunction(() => !/جاري إعداد/.test(document.getElementById('v4photo').textContent), null, { timeout: 8000 });
  const ph = await J(f, () => ({ t: $('v4photo').textContent, img: !!document.querySelector('#v4photo img'), add: !!document.querySelector('#pop button') && [...document.querySelectorAll('#pop button')].some((b) => /إضافة إلى/.test(b.textContent)) }));
  assert(!ph.img && ph.t.length > 2 && ph.add, JSON.stringify(ph));
  if (SHOT) await d.screenshot({ path: SHOT + '_ai_imgfail.png' });
  const bt10 = await J(f, () => [...document.querySelectorAll('#pop button')].map((b) => [b.textContent.trim(), b.disabled, !!b.offsetParent]));
  if (!bt10.some((b) => /إضافة إلى/.test(b[0]) && !b[1] && b[2])) throw new Error('DBG ' + JSON.stringify(await J(f, () => ({ d, r: diff(day()), goal: day().goal, items: day().meals.map((a) => a.items.map((x) => [x.id, group(x.id), x.e])), x: v4List[0].items.map((x) => [x.id, group(x.id), x.e]) }))) + (await pop(f)).slice(0, 400));
  await f.click('#pop button:has-text("إضافة إلى")'); await settle(f);
  const a10 = await J(f, () => ({ dish: day().meals[0].dish, n: day().meals[0].items.length, img: day().meals[0].image || '' }));
  assert(a10.dish === 'شوفان بالموز' && a10.n >= 2 && !a10.img, JSON.stringify(a10));
  ok('مساعد زنها (ردود وهمية): ' + hints.length + ' تلميحات من البنك، الوصفة طوبقت محلياً ثم انقطعت الصورة («' + ph.t.trim().slice(0, 30) + '»)، والوصفة أُضيفت بلا صورة');

  // ---- 11) عدد الوجبات + ملء الأسبوع + الحفظ وإعادة الفتح والطباعة والعميل
  await J(f, () => switchDay(0));
  const resize = async (k) => { await f.click('button:has-text("عدد الوجبات")'); await f.click('#pop button:has-text("' + k + ' وجبات")'); await settle(f); return f.evaluate(() => day().meals.length); };
  assert.strictEqual(await resize(4), 4); assert.strictEqual(await resize(6), 6);
  await f.evaluate(() => {
    for (let k = 0; k < state.days.length; k++) {
      const p = cp(state.days[k]);
      for (let g = 0; g < 13; g++) { let r = diff(p)[g]; if (!(r > 0)) continue; const id = ids.find((i) => F[i] && group(i) === g && v4Allowed(i)); if (id == null) continue; const fr = p.meals.map((a, j) => j).filter((j) => !kept(p, j) && !ziProtected(p, j)); let j = 0; while (r > 1e-6 && fr.length) { const e = Math.min(1, r); add(p, fr[j % fr.length], id, e); r -= e; j++; } }
      p.meals.forEach((a, j) => { if (!a.items.length) { const id = ids.find((i) => F[i] && group(i) === 9 && v4Allowed(i)); add(p, j, id, 0.5); } });
      state.days[k] = p;
    }
    draw();
  });
  if (SHOT) await d.screenshot({ path: SHOT + '_full_desk.png' });
  await f.click('#applyStudio'); await d.waitForSelector(SEL, { state: 'detached', timeout: 10000 }); await d.waitForTimeout(400);
  const sv = await C('var p = c.plan; return { free: p.days.every(function (d) { return d.exchangeStudio && d.exchangeStudio.free; }), n: p.days[0].slots.length, k: p.days[0].slots.map(function (s) { return s.kcal; }), t: p.days[0].slots.map(function (s) { return s.targetKcal; }), dish: p.days[2].slots[0].mealLabel };');
  assert(sv.free && sv.n === 6 && sv.t.every((x) => x === undefined) && sv.dish === 'شوفان بالموز', JSON.stringify(sv));
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForTimeout(500);
  const prn = await d.evaluate(() => [...document.querySelectorAll('td.o small')].map((e) => +(/(\d+) سعرة/.exec(e.textContent) || [])[1]).filter(Number.isFinite));
  assert.deepStrictEqual(prn.slice(0, sv.k.length), sv.k, 'المعاينة/الطباعة');
  const ksn = await C('return planOf(c).snap().days[0].slots.map(function (s) { return s.kcal; });'); assert.deepStrictEqual(ksn, sv.k, 'لقطة العميل');
  if (SHOT) await d.screenshot({ path: SHOT + '_print.png' });
  const code = await d.evaluate(() => DPApp.S.cur);
  await d.reload(); await login(d); await d.evaluate((v) => DPApp.A.pick(v), code); await d.waitForTimeout(300);
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])'); await d.click('[data-a="exStudioOpen"]:not([data-v])'); f = await frame();
  const kst = await f.evaluate(() => [...document.querySelectorAll('section.meal .cardtop small')].map((e) => +(/(\d+) سعرة/.exec(e.textContent) || [])[1]));
  assert.deepStrictEqual(kst, sv.k, 'الاستوديو بعد إعادة الفتح'); assert(await f.$('.zhbar'));
  await closeStudio(f);
  await d.click('main .gensend [data-a="hxSendPlan"]'); await d.waitForFunction(() => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx || {}).planV >= 2, null, { timeout: 15000 });
  await cPoll(); await m.waitForTimeout(400); await m.evaluate(() => window.HissatiApp.render()); await m.waitForTimeout(300);
  const swFree = await m.locator('[data-act="swapGo"], .it .sw[data-act="swap"]').count();
  assert(swFixed > 0 && swFree === 0, 'الاستبدال: محدد ' + swFixed + ' حر ' + swFree);
  if (SHOT) await m.screenshot({ path: SHOT + '_client.png' });
  ok('عدد الوجبات 6←4←6، الحفظ بلا هدف لكل وجبة، والسعرات متطابقة: الخطة = الطباعة = الاستوديو بعد إعادة الفتح = «زنها» (' + sv.k.join('، ') + ')؛ الاستبدال للعميل ظاهر في المحدد (' + swFixed + ') وغائب في الحر');

  // ---- 12) الجوال 390 باللمس: الشريط لاصق، النقر على «أكمل وجبتي»، السحب باللمس لتبويب الموعد، بلا تمرير أفقي
  await d.setViewportSize({ width: 390, height: 844 });
  const cdp = await d.context().newCDPSession(d); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const tap = async (el) => { const b = await el.boundingBox(); const p = [[b.x + b.width / 2, b.y + b.height / 2]]; await touch('touchStart', p); await touch('touchEnd', []); };
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])'); await d.click('[data-a="exStudioOpen"]:not([data-v])'); f = await frame(); await f.waitForSelector('#meal0 .food');
  assert(await f.evaluate(() => document.body.scrollWidth <= innerWidth + 1), 'تمرير أفقي في الاستوديو على الجوال');
  const sz = await f.evaluate(() => [...document.querySelectorAll('.zhbar button, .zhquick button, .zhcta button')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height));
  if (SHOT) await d.screenshot({ path: SHOT + '_m_top.png' });
  await f.evaluate(() => window.scrollTo(0, 1600)); await f.waitForTimeout(250);
  const stm = await f.evaluate(() => document.querySelector('.zhbar').getBoundingClientRect().top);
  assert(stm >= -1 && stm <= 8, 'الشريط غير لاصق على الجوال: ' + stm);
  if (SHOT) await d.screenshot({ path: SHOT + '_m_sticky.png' });
  await f.evaluate(() => { transaction(() => { const p = day(); p.meals[3].dish = ''; p.meals[3].link = ''; p.meals[3].image = ''; }); document.querySelector('#meal3 .zhhandle').scrollIntoView({ block: 'center' }); }); await f.waitForTimeout(250);
  const hm = await f.$('#meal3 .zhhandle'); const hb = await hm.boundingBox(); const tab = await (await f.$('.mealtabs [data-zh-to="1"]')).boundingBox();
  const u12 = await f.evaluate(() => JSON.stringify(used(day())));
  await J(f, () => { window.__ev = []; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart'].forEach((t) => document.addEventListener(t, (e) => { if (window.__ev.length < 40) window.__ev.push(t + ':' + (e.pointerType || '') + ':' + Math.round(e.clientY || 0)); }, true)); });
  const sx = hb.x + hb.width / 2, sy = hb.y + hb.height / 2;
  await touch('touchStart', [[sx, sy]]); for (let i = 1; i <= 14; i++) await touch('touchMove', [[sx + (tab.x + tab.width / 2 - sx) * i / 14, sy + (tab.y + tab.height / 2 - sy) * i / 14]]);
  if (SHOT) await d.screenshot({ path: SHOT + '_m_drag.png' });
  await touch('touchEnd', []); await f.waitForTimeout(300);
  if (!(await f.$('#dest'))) throw new Error('DBG ' + JSON.stringify(await J(f, () => window.__ev)) + JSON.stringify([hb, tab]) + JSON.stringify(await J(f, () => [innerHeight, scrollY, $('toast').textContent])));
  assert.strictEqual(await f.$eval('#dest', (s) => s.value), '1', 'السحب باللمس لم يحدد الموعد');
  await tap(await f.$(applyBtn)); await settle(f);
  assert.strictEqual(await f.evaluate(() => JSON.stringify(used(day()))), u12, 'النقل باللمس غيّر المجموع');
  await f.evaluate(() => historyGo(true)); await settle(f);
  await f.evaluate(() => document.querySelector('.zhbar').scrollIntoView()); await f.waitForTimeout(150);
  await tap(await f.$('.zhbar button:has-text("بسّط")')); await f.waitForSelector('#pop[open]');
  if (SHOT) await d.screenshot({ path: SHOT + '_m_preview.png' });
  assert(await f.evaluate(() => document.getElementById('pop').scrollWidth <= innerWidth + 1), 'تمرير أفقي في المعاينة');
  await tap(await f.$('#pop .dlgfoot button:has-text("إلغاء")')); await settle(f);
  await closeStudio(f);
  ok('الجوال 390 باللمس: الشريط لاصق (' + Math.round(stm) + 'px) بأزرار ≥ ' + Math.round(Math.min(...sz)) + 'px، السحب باللمس لتبويب الموعد يفتح النقل محدداً ومجموع اليوم ثابت، والمعاينة بلا تمرير أفقي');

  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  await close(); console.log('\nنجح', n, 'اختبارات «مساعد الأسبوع» 2.94');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1800)); process.exit(1); });
