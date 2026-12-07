// 2.35 ملف الأخصائي يوصل للعميل في «زنها»: رسالة prof مشفّرة فيها اللقب والاسم والتخصص والمتابعة والمكان والنبذة والصفحات،
// والجوال بس لو الأخصائي اختار؛ ومن غير الجنس والجنسية وعدد العملاء. العميل يدوس على اسم أخصائيه في المحادثة فتظهر بطاقته.
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [], SH = process.env.SHOTS;
(async () => {
  const { d, m, cPoll, close } = await linked('onblink', errs);
  const send = (pf) => d.evaluate((p) => { DPApp.ONB.adopt(p, true); return DPApp.ONB.pub(); }, pf);
  const P = { tt: 'استشاري', nm: 'أحمد حامد', sx: 'm', nat: 'مصري', ph: '+201001234567', phs: 0, sp: 'تغذية علاجية — سكر وسمنة', md: 'mx', gov: 'القاهرة', cln: 'عيادة النور', ncl: '2', bio: 'أخصائي تغذية علاجية، 8 سنين خبرة.', so: { ig: 'https://instagram.com/dr.ahmed', fb: 'javascript:alert(1)' }, lic: 1, at: 1 };
  const pub = await send(P); assert(!('sx' in pub) && !('nat' in pub) && !('ncl' in pub) && pub.wa === '' && pub.tt === 'استشاري', JSON.stringify(pub));
  assert.strictEqual(await d.evaluate(() => DPApp.HXA.st().st.name), 'استشاري أحمد حامد', 'الاسم اللي العملاء بيشوفوه بقى باللقب');
  await m.waitForTimeout(300); await cPoll(); await m.waitForTimeout(500);
  await m.click('[data-act="chat"]').catch(() => m.evaluate(() => document.querySelector('[data-act="chat"]').click())); await m.waitForSelector('.drwho');
  assert(/استشاري أحمد حامد/.test(await m.textContent('.drwho')) && /تغذية علاجية — سكر وسمنة/.test(await m.textContent('.drwho')), await m.textContent('.drwho'));
  assert.strictEqual((await m.textContent('.drwho .av')).trim(), 'أ', 'الحرف الأول من الاسم مش من اللقب');
  await m.click('.drwho'); await m.waitForSelector('.sheet .drp');
  const sh = await m.textContent('.sheet'); assert(/القاهرة — عيادة النور/.test(sh) && /أونلاين \+ عيادة/.test(sh) && /8 سنين خبرة/.test(sh) && /Instagram/.test(sh) && !/Facebook/.test(sh) && !/واتساب/.test(sh) && !/مصري|ذكر/.test(sh), sh);
  assert.strictEqual(await m.getAttribute('.drso a', 'href'), 'https://instagram.com/dr.ahmed'); assert.strictEqual(await m.getAttribute('.drso a', 'rel'), 'noopener noreferrer');
  if (SH) { require('fs').mkdirSync(SH, { recursive: true }); await m.waitForTimeout(300); await m.screenshot({ path: SH + '/client_card.png' }); }
  ok('«زنها»: اسم أخصائيك باللقب وتخصصه في المحادثة، وبطاقته فيها المكان والمتابعة والنبذة وصفحاته (الرابط الغلط بيتشال)، ومن غير جوال ولا جنس ولا جنسية');
  // الجوال يظهر لما الأخصائي يختار
  await send(Object.assign({}, P, { phs: 1 })); await m.click('.sheet .sh [data-act="close"]'); await m.waitForSelector('.sheet', { state: 'detached' }); await cPoll(); await m.waitForTimeout(500);
  await m.click('.drwho'); await m.waitForSelector('.sheet .drwa'); assert.strictEqual(await m.getAttribute('.drwa', 'href'), 'https://wa.me/201001234567');
  ok('لو الأخصائي اختار «اظهر رقمي»: زرار واتساب برقمه في بطاقته');
  assert.deepStrictEqual(errs, [], errs.join('\n'));
  console.log('\nنجح', n, 'اختبارات ملف الأخصائي عند العميل'); await close();
})().catch((e) => { console.log('✘', e && e.stack || e); console.log(errs.join('\n')); process.exit(1); });
