// 2.79 (طلب المالك، الدفعة هـ): حالة اشتراك العميل بتوصل «زنها» — تواريخ وحالة بس (من غير مبالغ ولا طريقة دفع)
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, cPoll, close } = await linked('subsync', errs, { today2: true });
  d.on('dialog', (x) => x.accept('خلص البرنامج').catch(() => { }));
  const until = async (f) => { for (let i = 0; i < 8; i++) { await cPoll(); if (await m.evaluate(f)) return true; await m.waitForTimeout(400); } return false; };
  const day = (k) => d.evaluate((k) => window.SBX.add(window.SBX.day(), k), k);
  // 1) بدء اشتراك
  const p1 = await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); SBX.renew(c, 30, 750, 'نقداً', 'شهري', ''); return SBX.hxPay(c); });
  assert(p1.on === 1 && p1.end && !('amount' in p1) && !JSON.stringify(p1).includes('750') && !JSON.stringify(p1).includes('نقداً'), JSON.stringify(p1));
  await d.evaluate(() => SBX.hxSync(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))); await d.waitForTimeout(400); await cPoll();
  assert.strictEqual(await m.evaluate(() => HissatiApp.state().sub.end), p1.end);
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="progress"]'); await m.click('[data-act="sub"][data-v="file"]'); await m.waitForSelector('.subc');
  assert(/اشتراكك ساري حتى/.test(await m.textContent('.subc')), await m.textContent('.subc'));
  if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '/sub_file.png' });
  ok('بدء الاشتراك وصل «زنها»: «اشتراكك ساري حتى…» في ملفي الصحي، ومن غير المبلغ ولا طريقة الدفع');
  // 2) قرب ينتهي: كارت في الرئيسية فيه «راسل أخصائيك»
  const e5 = await day(5); await d.evaluate((e) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.sub.end = e; return SBX.hxSync(c); }, e5); await d.waitForTimeout(400); await cPoll();
  await m.click('[data-act="tab"][data-v="today"]'); await m.waitForTimeout(300);
  assert(await m.evaluate(() => /ينتهي اشتراكك بعد 5 أيام/.test(document.body.innerText)), 'كارت قرب الانتهاء في الرئيسية');
  if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '/sub_home.png' });
  ok('قبل الانتهاء بـ٥ أيام: كارت في الرئيسية «ينتهي اشتراكك بعد 5 أيام» و«راسل أخصائيك»');
  // 3) تجميد ثم فكّه من زرار الأخصائي (بيتبعت لوحده)
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); SBX.freeze(c, SBX.day(), SBX.add(SBX.day(), 3), ''); return SBX.hxSync(c); }); await d.waitForTimeout(400); await cPoll();
  assert(await m.evaluate(() => /اشتراكك مجمّد حتى/.test(document.body.innerText)), 'كارت التجميد');
  await d.evaluate(() => DPApp.A.tab('sub')); await d.evaluate(() => DPApp.A.sbUnfrz()); await d.waitForTimeout(500); await cPoll();
  const dbg = await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return [DPApp.S.cur, DPApp.S.view, DPApp.S.tab, !!c.sub.frz, c.hx.sbSig]; });
  assert(await until(() => !HissatiApp.state().sub.frz && !/اشتراكك مجمّد/.test(document.body.innerText)), JSON.stringify(dbg) + JSON.stringify(await m.evaluate(() => HissatiApp.state().sub)) + (await m.evaluate(() => { const w = document.createTreeWalker(document.body, 4); let n, o = []; while ((n = w.nextNode())) if (/مجمّد/.test(n.nodeValue)) o.push(n.parentElement.outerHTML.slice(0, 200)); return o.join(" || "); })));
  ok('التجميد بيظهر للعميل، وفكّه من «زنها Pro» بيوصل لوحده');
  // 4) الأرشفة = مفيش اشتراك عند العميل؛ ومن غير تغيير مابيتبعتش تاني
  await d.evaluate(() => DPApp.A.sbArch()); await d.waitForTimeout(500); await cPoll();
  assert(await until(() => HissatiApp.state().sub === null));
  const again = await d.evaluate(async () => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), s = c.hx.sbSig; await SBX.hxSync(c); return s === c.hx.sbSig; });
  assert(again); ok('الأرشفة بتشيل الكارت من «زنها»، ومفيش إرسال مكرر من غير تغيير');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختباراً');
})().catch((e) => { console.log('✘', String(e).slice(0, 1100)); process.exit(1); });
