// 2.15: أيقونات خطية احترافية في شريط الكتابة بـ«شات زنها» (طلب المالك) — دوائر بأيقونات SVG بدل الإيموجي، وإرسال نعناعي، في الوضعين
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx = { id: 'x1', sentAt: Date.now(), planV: 1, logs: {} }; DPApp.A.zchat(); DPApp.A.czOpen(c.code); });
  await p.waitForSelector('.chcomp .czsend');
  const fab = () => p.evaluate(() => ['#dtfab', '#navfab'].map((q) => { const e = document.querySelector(q); return e ? getComputedStyle(e).display !== 'none' : null; }));
  const cc = await p.evaluate(() => DPApp.S.clients.find((x) => x.hx).code); assert.deepStrictEqual(await fab(), [false, false]); await p.evaluate(() => DPApp.A.home()); await p.waitForSelector('.chwrap', { state: 'detached' }); const out = await fab(); assert(out.some(Boolean), JSON.stringify(out));
  await p.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, cc); await p.waitForSelector('.chcomp', { state: 'attached' }); await p.waitForTimeout(300); assert.deepStrictEqual(await fab(), [false, false]);
  ok('2.20: داخل الشات يختفي «المساعد» و«السابق/التالي» فلا يغطّيان شريط الكتابة، ويعودان خارجه');
  // 2.18: ترتيب صورة المالك الثانية — [دائرة خضراء] يميناً ثم الحقل، والملصقات داخل الحقل عند طرفه الأيمن
  const st = () => p.evaluate(() => { const v = (x) => !!x && getComputedStyle(x).display !== 'none', R = (x) => x.getBoundingClientRect(); const mic = document.querySelector('.chcomp [data-a="czRec"]'), snd = document.querySelector('.chcomp [data-a="czSend"]'), inn = document.querySelector('.chcomp .czin'), sk = document.querySelector('.chcomp [data-a="czSkp"]'), ta = document.querySelector('#chIn'); const g = v(mic) ? mic : snd, gs = getComputedStyle(g);
    return { mic: !!mic, micV: v(mic), sndV: v(snd), gw: R(g).width, gh: R(g).height, gr: gs.borderTopLeftRadius, bg: gs.backgroundImage, right: R(g).left >= R(inn).right - 1, ih: R(ta).height, svg: [...document.querySelectorAll('.chcomp button')].every((x) => x.querySelector('svg.czi') && !x.textContent.trim()), sk: sk ? { w: R(sk).width, inside: R(sk).left >= R(ta).left && R(sk).right <= R(ta).right, rightEnd: R(ta).right - R(sk).right < 12, icon: !!sk.querySelector('.czi-sticker') } : null, txt: document.querySelector('.chcomp').textContent }; });
  let s = await st(); assert(s.svg && !/[😊🎤➤✕📷]/u.test(s.txt)); assert(Math.abs(s.gw - 40) < 1 && Math.abs(s.gh - 40) < 1 && (s.gr === '50%' || parseFloat(s.gr) >= 20), JSON.stringify(s)); assert(/102, 222, 169.*38, 194, 164/.test(s.bg)); assert(s.right, 'الدائرة يمين الحقل'); assert(Math.abs(s.ih - 40) < 2, 'ارتفاع الحقل ' + s.ih);
  ok('كالصورة: دائرة خضراء 40px يمين حقل كبسولي بارتفاع 40px، وكل الأزرار أيقونات SVG بلا إيموجي');
  if (s.mic) { assert(s.micV && !s.sndV); ok('والحقل فارغ: الدائرة ميكروفون (والإرسال مخفي)'); }
  if (s.sk) { assert(s.sk.inside && s.sk.rightEnd && s.sk.icon && Math.abs(s.sk.w - 36) < 1, JSON.stringify(s.sk)); ok('أيقونة الملصقات (ملصق بطرف مطوي) داخل الحقل عند طرفه الأيمن كالصورة'); }
  await p.fill('#chIn', 'طبعاً، قول'); assert.strictEqual(await p.inputValue('#chIn'), 'طبعاً، قول'); s = await st(); assert(s.sndV && !s.micV && s.right); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.czsnd .czi-send')).fill), 'rgb(11, 26, 67)');
  ok('بمجرد الكتابة تصير الدائرة «إرسال» برأس سهم كحلي، والكتابة تعمل');
  await p.fill('#chIn', ''); s = await st(); if (s.mic) { assert(s.micV && !s.sndV); ok('ومسح النص يعيد الميكروفون'); }
  const lab = await p.evaluate(() => [...document.querySelectorAll('.chcomp button')].map((x) => x.getAttribute('aria-label'))); assert(lab.includes('إرسال') && lab.every(Boolean)); ok('لكل زر وصف صوتي (aria-label): ' + lab.join('، '));
  if (await p.locator('.chcomp [data-a="czSkp"]').count()) { await p.click('.chcomp [data-a="czSkp"]'); await p.waitForSelector('.chcomp [data-a="czSkp"][aria-pressed="true"]'); ok('زر الملصقات يبيّن حالته المفعّلة (aria-pressed)'); }
  await p.evaluate(() => DPApp.A.dwToggle()); await p.waitForFunction(() => document.documentElement.dataset.dw === 'dark'); await p.waitForSelector('.chcomp .czsend'); await p.waitForTimeout(400);
  s = await st(); assert(Math.abs(s.gw - 40) < 1 && s.right); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.chcomp textarea')).backgroundColor), 'rgb(20, 29, 77)'); ok('الوضع الداكن: الترتيب نفسه والحقل #141D4D');
  const html = require('fs').readFileSync(path.resolve(__dirname, '../admin.html'), 'utf8'); assert(/class="czsend czsnd" data-a="czSend"[^]{0,200}class="czcam" data-a="gpPhoto" aria-label="إرفاق صورة"[^]{0,200}class="czin"><textarea id="chIn" rows="1" maxlength="1500"/.test(html)); ok('المجموعات: [إرسال] ← [الكاميرا] ← [الحقل] كالصورة، بأيقونات SVG');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات شريط الكتابة 2.18');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
