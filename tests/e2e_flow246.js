// 2.47: مسار «ولّد خطة» بلا تكرار — خمس خطوات بشريط واحد، الاحتياج في ① وحدها، شريط أهداف واحد، الحصص والتوزيع معاً، زر توليد واحد، والطريق السريع
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.genNew()); await p.fill('[data-f="name"]', 'سارة'); await p.selectOption('[data-f="sex"]', 'أنثى'); await p.fill('[data-f="age"]', '32'); await p.fill('[data-f="weight"]', '82'); await p.fill('[data-f="height"]', '163'); await p.press('[data-f="height"]', 'Tab');
  await p.selectOption('[data-f="goal"]', { index: 2 }); await p.selectOption('[data-f="activity"]', { index: 1 });
  const C = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; return { mm: c.macroMode, step: c.gen.step, es: c.gen.es, plan: !!(c.plan && c.plan.days), eta: !!c.eta }; });
  await p.evaluate(() => DPApp.A.genStep(1)); await p.waitForSelector('.g171need');
  const steps = await p.$$eval('.f246steps li', (x) => x.map((li) => li.textContent.replace(/[①-⑤✓]/g, '').trim()));
  assert.deepStrictEqual(steps, ['الاحتياج', 'النظام والشكل', 'الحصص', 'الوجبات', 'المراجعة والإرسال']); ok('شريط خطوات واحد بخمس خطوات: ' + steps.join(' ← '));
  assert(await p.$('.f246need select[data-f="bmrF"] + .eqwhen')); assert(await p.$('.f246need input[data-bf="eta"]')); assert(await p.$('.f246need .eqbig')); assert(!(await p.$('.f246need #tg .t, .f246need .t'))); assert(!(await p.$('.f246bar'))); ok('① الاحتياج: المعادلة و«متى تُستعمل» و«تأثير الهضم» والسعرات الكبيرة، بلا شبكة الأرقام القديمة ولا شريط أهداف');
  const tg = await p.$$eval('.g171need .tgx', (x) => x.map((e) => e.textContent.trim())); assert.strictEqual(new Set(tg).size, tg.length); ok('سطر شرح الحساب لا يتكرر في ①');
  const mx = await p.evaluate(() => { const q = (k) => +document.querySelector('.f246need input.n[data-gm="' + k + '"]').value, c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; return { ring: !!document.querySelector('.f246need .gring-d'), sl: document.querySelectorAll('.f246need input.gsl[data-gm]').length, sum: q('choPct') + q('proPct') + q('fatPct'), pp: q('proPct'), kc: +document.querySelector('.f246need .eqbig b').dataset.to, diet: !!document.querySelector('.f246need .f246diet select[data-gdsel]'), mm: c.macroMode }; });
  assert(mx.ring && mx.sl === 3 && mx.sum === 100 && mx.diet && mx.mm === 'auto_pf'); ok('① فيها «نوع النظام» و«توزيع الماكروز» (حلقة + 3 منزلقات، المجموع 100%) والطريقة تبقى تلقائية عند الفتح');
  await p.evaluate(() => DPApp.A.f246Go(1)); await p.waitForSelector('.gensetup');
  assert(!(await p.$('.gensetup select[data-gdsel]'))); assert(!(await p.$('.gensetup [data-a="dxFor"]'))); ok('② «النظام والشكل» بلا تكرار لاختيار نوع النظام (صار في ①)');
  assert((await p.textContent('.gensetup .genfoot')).includes('فحص السلامة')); assert(await p.$('.f246bar')); ok('زر «التالي» يحمل اسم الخطوة الفعلية، وشريط الأهداف ظاهر');
  await p.evaluate(() => DPApp.A.genStep(3)); await p.waitForSelector('[data-a="f246Fast"]'); ok('فحص السلامة فيه «الطريق السريع» بجانب «ابنِ خطوة بخطوة»');
  await p.evaluate(() => DPApp.A.genRevOk()); await p.evaluate(() => DPApp.A.f246Go(2)); await p.waitForSelector('.geneqv.f246q');
  const q = await p.evaluate(() => ({ cnt: !!document.querySelector('.geneqv [data-gc]'), dist: !!document.querySelector('.geneqv .eqdist, .geneqv [data-gd], .geneqv .eqdc'), sub: !!document.querySelector('.eqsteps'), gauges: !!document.querySelector('.geneqv .ggs'), qual: !!document.querySelector('.genqual'), add: document.querySelectorAll('.f246add').length }));
  assert(q.cnt && q.dist && !q.sub && !q.gauges && !q.qual); assert(q.add >= 3); ok('③ الحصص: الجدول التركيبي والتوزيع في شاشة واحدة، بلا شريط فرعي ولا مؤشرات مكررة ولا «ملخص جودة» فارغ، و«＋ وجبة جاهزة» واحد لكل وجبة (' + q.add + ')');
  const bar = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); const v = DPEngine.countsVals(c.baseCounts && c.baseCounts.length ? c.baseCounts : DPEngine.baseSuggestion(c, DATA).counts, DATA); return [Math.round(v.k), document.querySelector('.f246bar .f246c b').firstChild.textContent.trim()]; });
  assert.strictEqual(String(bar[0]), bar[1]); ok('شريط الأهداف = مجموع الجدول التركيبي (' + bar[1] + ' سعرة)');
  await p.click('.geneqv [data-gc] ~ button, .geneqv .gstp button[data-v$="|1"]').catch(() => { }); await p.waitForTimeout(200);
  const st = await C(); assert.strictEqual(st.mm, 'auto_pf'); ok('طريقة الماكروز تبقى كما هي (لم تعد زيارة خطوة تحوّلها إلى «يدوي»)');
  await p.evaluate(() => DPApp.A.f246Go(4)); await p.waitForSelector('.gensend.gen-st-none'); assert(!(await p.textContent('.gensend h3')).includes('مطابق')); ok('المراجعة بلا خطة: «لم تُولَّد الخطة بعد» لا «مطابق»');
  await p.evaluate(() => DPApp.A.f246Go(3)); await p.waitForSelector('.f246act');
  const m = await p.evaluate(() => ({ build: document.querySelectorAll('[data-a="genEqBuild"]').length, act: !!document.querySelector('.f246act [data-a="genEqBuild"]'), en: !!document.querySelector('.g5side .g5en'), sub: !!document.querySelector('.eqsteps'), ai: !!document.querySelector('.ai176bar, .ai176') }));
  assert.strictEqual(m.build, 1); assert(m.act && !m.en && !m.sub && m.ai); ok('④ الوجبات: زر توليد رئيسي واحد أعلى الشاشة، بلا «تحليل اليوم» المكرر، و«المساعد الذكي» هنا');
  await p.click('.f246act [data-a="genEqBuild"]'); await p.waitForSelector('.f246act .f246ok'); assert((await C()).plan); ok('«ولّد خطة الأسبوع» يولّد الخطة ويظهر «التالي: المراجعة والإرسال»');
  await p.evaluate(() => DPApp.A.f246Go(4)); await p.waitForSelector('.gensend'); assert(await p.$('.genqual')); assert(await p.$('.f246alt')); assert((await p.textContent('.f246bar .f246l')).includes('متوسط الخطة')); ok('المراجعة: «ملخص الجودة» و«جدول البدائل» هنا، والشريط يعرض متوسط الخطة');
  // الطريق السريع على عميل جديد
  await p.evaluate(() => DPApp.A.genNew()); await p.fill('[data-f="name"]', 'أحمد'); await p.selectOption('[data-f="sex"]', 'ذكر'); await p.fill('[data-f="age"]', '40'); await p.fill('[data-f="weight"]', '95'); await p.fill('[data-f="height"]', '178'); await p.press('[data-f="height"]', 'Tab');
  await p.selectOption('[data-f="goal"]', { index: 2 }); await p.selectOption('[data-f="activity"]', { index: 1 });
  await p.evaluate(() => { DPApp.A.f246Go(1); DPApp.A.genStep(3); }); await p.waitForSelector('[data-a="f246Fast"]'); await p.click('[data-a="f246Fast"]'); await p.waitForSelector('.gensend:not(.gen-st-none)');
  const f = await C(); assert(f.plan && f.step === 5); ok('الطريق السريع: نقرة واحدة بعد الفحص ← حصص وتوزيع وأسبوع كامل ثم المراجعة');
  await p.evaluate(() => DPApp.A.genStep(1)); await p.waitForSelector('.f246need'); const kc0 = await p.$eval('.f246need .eqbig b', (b) => +b.dataset.to), pr0 = await p.$eval('.f246need input.n[data-gm="proPct"]', (x) => +x.value), ch0 = await p.$eval('.f246need input.n[data-gm="choPct"]', (x) => +x.value);
  await p.fill('.f246need input.n[data-gm="proPct"]', String(pr0 + 5)); await p.press('.f246need input.n[data-gm="proPct"]', 'Tab'); await p.waitForTimeout(300);
  const ed = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; return { mm: c.macroMode, ch: Math.round(c.choPct * 100), pr: Math.round(c.proPct * 100), kc: +document.querySelector('.f246need .eqbig b').dataset.to }; });
  assert.strictEqual(ed.mm, 'manual'); assert.strictEqual(ed.pr, pr0 + 5); assert.strictEqual(ed.ch, ch0); assert.strictEqual(ed.kc, kc0); ok('تعديل نسبة في ① يحوّلها «يدوي» ويثبّت الباقي على المعروض، والسعرات لا تتغير');
  // الجرامات كما هي
  await p.evaluate(() => DPApp.A.new('ath')); const ath = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; if (!c || c.kind !== 'athlete') return 'skip'; Object.assign(c, { name: 'ر', sex: 'ذكر', age: 28, weight: 80, height: 180 }); DPApp.S.tab = 'gen'; DPApp.A.genStep(2); return 'go'; });
  if (ath !== 'skip') { await p.waitForSelector('.gensteps li'); assert.strictEqual(await p.$$eval('.gensteps li', (x) => x.length), 4); assert(!(await p.$('.f246steps'))); ok('نظام الجرامات لم يتغير (أربع خطوات)'); } else console.log('   (تخطّي فحص الجرامات)');
  await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => DPApp.A.genNew && 0); assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات 2.47'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
