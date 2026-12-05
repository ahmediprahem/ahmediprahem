// 2.15: أيقونات خطية احترافية في شريط الكتابة بـ«شات زنها» (طلب المالك) — دوائر بأيقونات SVG بدل الإيموجي، وإرسال نعناعي، في الوضعين
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx = { id: 'x1', sentAt: Date.now(), planV: 1, logs: {} }; DPApp.A.zchat(); DPApp.A.czOpen(c.code); });
  await p.waitForSelector('.chcomp .czsend');
  const info = () => p.evaluate(() => [...document.querySelectorAll('.chcomp button')].map((x) => { const s = getComputedStyle(x); return { l: x.getAttribute('aria-label'), svg: !!x.querySelector('svg.czi'), txt: x.textContent.trim(), w: x.getBoundingClientRect().width, h: x.getBoundingClientRect().height, r: s.borderTopLeftRadius, bg: s.backgroundImage, col: s.color }; }));
  let B = await info(); assert(B.length >= 2); B.forEach((x) => { assert(x.svg, x.l); assert.strictEqual(x.txt, '', x.l); assert(Math.abs(x.w - 46) < 1 && Math.abs(x.h - 46) < 1, x.l + ' ' + x.w); assert(x.r === '50%' || parseFloat(x.r) >= 23, x.l + ' ' + x.r); });
  assert(!/[😊🎤➤✕]/u.test(await p.textContent('.chcomp'))); ok('كل أزرار شريط الكتابة أيقونات SVG خطية في دوائر 46px، بلا أي إيموجي');
  const snd = B.find((x) => x.l === 'إرسال'); assert(/linear-gradient/.test(snd.bg)); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.czi-send')).transform), 'matrix(-1, 0, 0, 1, 0, 0)');
  ok('زر الإرسال دائرة بتدرّج نعناعي، وسهمه منعكس ليشير لليسار في الواجهة العربية');
  const lab = await p.evaluate(() => [...document.querySelectorAll('.chcomp button')].map((x) => x.getAttribute('aria-label'))); assert(lab.includes('إرسال') && lab.every(Boolean)); ok('لكل زر وصف صوتي (aria-label) لقارئات الشاشة: ' + lab.join('، '));
  if (await p.locator('.chcomp [data-a="czSkp"]').count()) { await p.click('.chcomp [data-a="czSkp"]'); await p.waitForSelector('.chcomp [data-a="czSkp"][aria-pressed="true"]'); ok('زر الملصقات يبيّن حالته المفعّلة (aria-pressed)'); }
  const light = snd.col; await p.evaluate(() => DPApp.A.dwToggle()); await p.waitForFunction(() => document.documentElement.dataset.dw === 'dark'); await p.waitForSelector('.chcomp .czsend');
  B = await info(); assert(B.every((x) => x.svg && Math.abs(x.w - 46) < 1)); const mic = B.find((x) => x.l !== 'إرسال'); assert.notStrictEqual(mic.col, 'rgb(94, 113, 131)'); ok('الوضع الداكن: الدوائر والأيقونات نفسها بألوان فاتحة مناسبة');
  await p.fill('#chIn', 'طبعاً، قول'); assert.strictEqual(await p.inputValue('#chIn'), 'طبعاً، قول'); ok('الكتابة في الحقل تعمل كما هي');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات شريط الكتابة 2.15');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
