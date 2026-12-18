// دخول المدير في الاختبارات (يُنشئ الحساب أول مرة ثم يسجّل الدخول)
module.exports = async function adminLogin(p, user = 'hamed', pw = 'Admin#2026pass') {
  await p.waitForSelector('#sBtn, #aBtn');
  if (await p.locator('#sBtn').count()) { await p.fill('#su', user); await p.fill('#sp', pw); await p.fill('#sp2', pw); await p.click('#sBtn'); await p.waitForSelector('#aBtn'); }
  await p.fill('#au', user); await p.fill('#ap', pw); await p.click('#aBtn'); await p.waitForSelector('aside .sidebtn', { state: 'attached' });
  await p.evaluate(() => document.documentElement.classList.remove('dtoff'));
  if (process.env.ZP_F297 !== '1') await p.evaluate(() => { localStorage.setItem('zp_f297', '0'); });      // 2.97: «توليد الخطة» لعميل الحصص يبدأ بمسار الحصص الكامل؛ اختبارات الخطوات السابقة تختارها صراحة (اختبار المسار الجديد يضبط ZP_F297=1)
  if (process.env.ZP_G301 !== '1') await p.evaluate(() => { localStorage.setItem('zp_g301', '0'); });      // 3.02: عميل الجرامات يبدأ باستوديو الجرامات الجديد؛ اختبارات الخطوات السابقة تختارها صراحة (اختبار المدخل الجديد يضبط ZP_G301=1)
  if (process.env.ZP_TWO318 !== '1') await p.evaluate(() => { localStorage.setItem('zp_two318', '0'); if (window.DPApp && DPApp.A.home) DPApp.A.home(); });      // 3.18: نظامان فقط لعمل الخطة؛ الاختبارات القديمة تشتغل على الواجهة السابقة، وtests/e2e_two318.js على الجديدة
  if (process.env.ZP_GS_LEGACY === '1') await p.evaluate(() => { localStorage.setItem('zp_gs', '0'); });      // 2.87: اختبارات مكوّنات الجرامات القديمة تشتغل على التخطيط القديم الداخلي (الاستوديو له اختباره e2e_gstudio)      // المساعد مخفي مؤقتاً للمستخدمين (1.48)، وتبقى اختباراته تعمل
};
