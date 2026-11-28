// 1.84 (ر6) المخطِّط الذكي والمراجِع في معاينة الأسبوع: الوجبات المبهمة ← المحطة (mode: plan، مُحاكاة تختار من الخيارات المرسلة) ← بدائل بحدود الفحص، و«لماذا؟»، والمراجِع، و«↻»
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, C, close } = await linked('plan184', errs); const reqs = []; let mode = 'repeat', fail = 0;
  await d.route('**/v1/ai/food', async (rt) => {
    const b = JSON.parse(rt.request().postData() || '{}'); if (b.mode !== 'plan') return rt.fulfill({ status: 400, body: '{}' }); reqs.push(b);
    if (fail) return rt.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'المساعد مشغول الآن' }) });
    const meals = b.meals.map((m) => { const dd = +m.key.split('_')[0], groups = Object.keys(m.opts); const fb = (b.feedback || []).length, foods = groups.map((g, gi) => { const prot = /بروتين|ألبان/.test(g); if (mode === 'repeat' && prot && !fb) return m.opts[g][0];      // الجولة الأولى: النموذج «يتجاهل» لا تكرر في البروتين
      const L = m.opts[g].filter((x) => !(m.avoid_repeat || []).includes(x)); return L.length ? L[(dd + gi + fb) % L.length] : m.opts[g][0]; });
      return { key: m.key, foods, why: (b.feedback || []).length ? 'أصناف مختلفة بعد ملاحظة المراجِع' : 'تنوع متوازن يناسب ' + m.name }; });
    await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'goss', meals }) });
  });
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.clients[0]; DPApp.S.cur = c.code; c.allergens = ['حساسية البيض']; DPApp.A.genOpen(4); DPApp.A.ai176();
    c.ai176.parsed = { ok: 1, prov: 'gl', res: { meals: [{ key: 'g0m0', pattern: 'rotate', rotation: ['جبن', 'زبادي', 'فول'], always: ['خبز'], avoid: [], notTogether: [], tags: [], understood: '' }], avoid: [], prefer: [], understood: [] } }; DPApp.A.tab('gen'); });
  const c0 = await C(), plan0 = JSON.stringify(c0.plan.days);
  await d.click('[data-a="s179Go"]'); await d.waitForSelector('.s179 [data-a="p184Go"]'); ok('معاينة الأسبوع: زر «🧠 خطّط الوجبات المبهمة بذكاء» للوجبات بلا وصف');
  await d.click('[data-a="p184Go"]'); await d.waitForFunction(() => !document.querySelector('.p184busy') && document.querySelectorAll('.s179c.st-ai, .s179c.st-warn .p184why').length > 0, null, { timeout: 30000 });
  const first = reqs.filter((r) => !(r.feedback || []).length);
  assert(first.length >= 7, 'طلب لكل يوم: ' + first.length); const js = JSON.stringify(reqs); assert(!js.includes(c0.name) && !(c0.phone && js.includes(c0.phone)), 'بلا اسم ولا جوال'); assert(!/(^|[\s"])(ال)?(بيض|بيضة)([\s"]|$)/.test(JSON.stringify(first.map((r) => r.meals.map((m) => m.opts)))), 'لا بيض في الخيارات');
  assert(first.every((r) => r.meals.every((m) => !m.key.endsWith('_0'))), 'الفطور له وصف (تناوب) فلا يُرسل للمخطِّط');
  ok('طلب لكل يوم (' + first.length + ') بالوجبات المبهمة فقط، والخيارات بلا الحساسية (البيض)، وبلا اسم ولا جوال');
  const fbReq = reqs.filter((r) => (r.feedback || []).some((x) => /تكرر من أمس/.test(x))); assert(fbReq.length >= 1, 'المراجِع أعاد أياماً بملاحظة التكرار');
  const V = await d.evaluate(() => { const V = DPApp.S && window.S179 ? S179.prev : null; return V && { rep: V.rep.map((o) => ({ errK: o.errK, m: o.meals.map((r) => ({ n: r.name, st: r.st, foods: r.foods || [], why: r.why || '', planned: !!r.planned })) })) }; });
  V.rep.forEach((o) => assert(o.errK <= 5, 'حدود الفحص ' + o.errK));
  const names = V.rep[0].m.filter((r) => r.planned).map((r) => r.n); assert(names.length >= 2);
  names.forEach((nm) => { for (let k = 1; k < 7; k++) { const a = V.rep[k].m.find((r) => r.n === nm), b = V.rep[k - 1].m.find((r) => r.n === nm); if (a && b && a.foods[0] && b.foods[0]) assert.notStrictEqual(a.foods[0], b.foods[0], nm + ' تكرر يوم ' + k); } });
  ok('المراجِع: التكرار من أمس يُعاد للمخطِّط بملاحظة (' + fbReq.length + ' طلب)، والنتيجة بلا تكرار متتالٍ، وكل الأيام داخل ±5%');
  assert(V.rep.every((o) => o.m.filter((r) => r.planned).every((r) => /[؀-ۿ]/.test(r.why)))); assert(await d.$('.s179 .p184why')); assert(await d.$('.s179 .s179b.st-ai')); assert(V.rep[0].m[0].st === 'ok' && !V.rep[0].m[0].planned);
  ok('«💡 لماذا؟» تحت كل وجبة مخطَّطة وشارة «🧠 مخطَّطة»، والفطور بقي على تناوب الوصف');
  assert.strictEqual(JSON.stringify((await C()).plan.days), plan0); ok('المعاينة لا تغيّر الخطة الحالية');
  // ↻ وجبة واحدة
  const before = await d.evaluate(() => JSON.parse(JSON.stringify(S179.prev.rep.map((o) => o.meals.map((r) => r.foods || [])))));
  const tgt = await d.evaluate(() => { const r = S179.prev.rep[3].meals.findIndex((x) => x.planned); return r; }); await d.click('.s179 [data-a="p184Meal"][data-v="3|' + tgt + '"]'); await d.waitForFunction(() => !document.querySelector('.p184busy'), null, { timeout: 20000 }); await d.waitForTimeout(300);
  const after = await d.evaluate(() => JSON.parse(JSON.stringify(S179.prev.rep.map((o) => o.meals.map((r) => r.foods || [])))));
  assert.notDeepStrictEqual(after[3][tgt], before[3][tgt], 'تغيّرت الوجبة'); [0, 1, 2, 4, 5, 6].forEach((k) => assert.deepStrictEqual(after[k], before[k])); after[3].forEach((f, j) => { if (j !== tgt) assert.deepStrictEqual(f, before[3][j]); });
  assert(reqs[reqs.length - 1].meals.length === 1 && reqs[reqs.length - 1].meals[0].avoid_repeat.includes(before[3][tgt][0])); ok('«↻» لوجبة واحدة: أصناف جديدة مختلفة عن السابقة، وباقي اليوم والأسبوع كما هو');
  // ↻ يوم
  await d.click('.s179 [data-a="p184Day"][data-v="5"]'); await d.waitForFunction(() => !document.querySelector('.p184busy'), null, { timeout: 20000 }); await d.waitForTimeout(300);
  const after2 = await d.evaluate(() => JSON.parse(JSON.stringify(S179.prev.rep.map((o) => o.meals.map((r) => r.foods || []))))); [0, 1, 2, 3, 4, 6].forEach((k) => assert.deepStrictEqual(after2[k], after[k])); assert(await d.evaluate(() => S179.prev.rep[5].errK <= 5)); ok('«↻ اليوم»: يُعاد تخطيط ذلك اليوم فقط وبحدود الفحص');
  // تعطّل المخطِّط: يبقى ما كان
  const keep2 = await d.evaluate(() => JSON.stringify(S179.prev.rep[2].meals.map((r) => r.foods || []))); fail = 1; await d.click('.s179 [data-a="p184Day"][data-v="2"]'); await d.waitForFunction(() => !document.querySelector('.p184busy'), null, { timeout: 20000 }); await d.waitForTimeout(300);
  assert(await d.evaluate(() => S179.prev.rep[2].errK <= 5)); assert.strictEqual(await d.evaluate(() => JSON.stringify(S179.prev.rep[2].meals.map((r) => r.foods || []))), keep2); fail = 0; ok('تعطّل المخطِّط: رسالة واضحة، واليوم يبقى باختياره السابق داخل حدود الفحص');
  // اعتماد
  await d.click('[data-a="s179Ok"]'); await d.waitForFunction(() => !document.querySelector('.s179 table'), null, { timeout: 15000 }); await d.waitForTimeout(300);
  const c1 = await C(); assert.notStrictEqual(JSON.stringify(c1.plan.days), plan0); assert(c1.plan.days.every((dy) => dy.slots.some((s) => s.lines.some((l) => l.ai)))); ok('«✓ اعتمد الخطة»: الأسبوع المخطَّط يحل محل الخطة (الأرشيف أولاً)');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات المخطِّط الذكي والمراجِع 1.84');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
