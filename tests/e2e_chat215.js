// 2.15: أيقونات خطية احترافية في شريط الكتابة بـ«شات زنها» (طلب المالك) — دوائر بأيقونات SVG بدل الإيموجي، وإرسال نعناعي، في الوضعين
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx = { id: 'x1', sentAt: Date.now(), planV: 1, logs: {} }; DPApp.A.zchat(); DPApp.A.czOpen(c.code); });
  await p.waitForSelector('.chcomp .czsend');
  const info = () => p.evaluate(() => [...document.querySelectorAll('.chcomp > button')].map((x) => { const s = getComputedStyle(x); return { l: x.getAttribute('aria-label'), svg: !!x.querySelector('svg.czi'), txt: x.textContent.trim(), w: x.getBoundingClientRect().width, h: x.getBoundingClientRect().height, r: s.borderTopLeftRadius, bg: s.backgroundImage, col: s.color }; }));
  let B = await info(); assert(B.length >= 2); B.forEach((x) => { assert(x.svg, x.l); assert.strictEqual(x.txt, '', x.l); assert(Math.abs(x.w - 48) < 1 && Math.abs(x.h - 48) < 1, x.l + ' ' + x.w); assert(x.r === '50%' || parseFloat(x.r) >= 24, x.l + ' ' + x.r); });
  assert(!/[😊🎤➤✕]/u.test(await p.textContent('.chcomp'))); ok('كل أزرار شريط الكتابة أيقونات SVG خطية في دوائر 48px، بلا أي إيموجي');
  const ord = await p.evaluate(() => { const k = [...document.querySelector('.chcomp').children].map((x) => x.classList.contains('czin') ? 'in' : (x.dataset.a || '')); const R = (sel) => document.querySelector(sel).getBoundingClientRect(); const o = { k, sendL: R('.chcomp .czsend').right <= R('.chcomp .czin').left + 1 }; if (document.querySelector('[data-a="czRec"]')) o.micR = R('.chcomp [data-a="czRec"]').left >= R('.chcomp .czin').right - 1; const sk = document.querySelector('.chcomp [data-a="czSkp"]'); if (sk) { const a = sk.getBoundingClientRect(), b = R('.chcomp .czin textarea'); o.sk = { w: a.width, inside: a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom, inIn: !!sk.closest('.czin'), leftEnd: a.left - b.left < 50 }; } return o; });
  assert.strictEqual(ord.k[ord.k.length - 1], 'czSend'); assert(ord.sendL, 'send left'); if (ord.micR !== undefined) { assert.strictEqual(ord.k[0], 'czRec'); assert(ord.micR, 'mic right'); }
  if (ord.sk) { assert(ord.sk.inIn && ord.sk.inside && ord.sk.leftEnd && Math.abs(ord.sk.w - 36) < 1, JSON.stringify(ord.sk)); }
  ok('الترتيب كالصورة: الميكروفون يمين الحقل، والإرسال يساره، والملصقات أيقونة 36px داخل الحقل عند طرفه الأيسر');
  const snd = B.find((x) => x.l === 'إرسال'); assert(/linear-gradient/.test(snd.bg)); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.czi-send')).fill), 'rgb(11, 26, 67)'); assert(/102, 222, 169.*38, 194, 164/.test(snd.bg));
  ok('زر الإرسال طبق الأصل: تدرّج #66DEA9→#26C2A4 ورأس سهم مصمت كحلي #0B1A43');
  const lab = await p.evaluate(() => [...document.querySelectorAll('.chcomp button')].map((x) => x.getAttribute('aria-label'))); assert(lab.includes('إرسال') && lab.every(Boolean)); ok('لكل زر وصف صوتي (aria-label) لقارئات الشاشة: ' + lab.join('، '));
  if (await p.locator('.chcomp [data-a="czSkp"]').count()) { await p.click('.chcomp [data-a="czSkp"]'); await p.waitForSelector('.chcomp [data-a="czSkp"][aria-pressed="true"]'); ok('زر الملصقات يبيّن حالته المفعّلة (aria-pressed)'); }
  const light = snd.col; await p.evaluate(() => DPApp.A.dwToggle()); await p.waitForFunction(() => document.documentElement.dataset.dw === 'dark'); await p.waitForSelector('.chcomp .czsend'); await p.waitForTimeout(400);
  B = await info(); assert(B.every((x) => x.svg && Math.abs(x.w - 48) < 1)); const mic = B.find((x) => x.l === 'تسجيل رسالة صوتية'); assert.strictEqual(mic.col, 'rgb(133, 147, 195)'); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.chcomp [data-a="czRec"]')).backgroundColor), 'rgb(24, 38, 89)'); ok('الوضع الداكن طبق الأصل: دائرة الميكروفون #182659 وأيقونتها #8593C3');
  await p.fill('#chIn', 'طبعاً، قول'); assert.strictEqual(await p.inputValue('#chIn'), 'طبعاً، قول'); ok('الكتابة في الحقل تعمل كما هي');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات شريط الكتابة 2.15');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
