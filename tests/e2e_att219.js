// 2.19 (طلب المالك): «＋» في شات «زنها» يفتح لوحة إرفاق (الصور، الكاميرا، صورة تحليل، دواء، InBody) بأيقونات ملوّنة في دوائر.
// كل خيار نوع رسالة موجود أصلاً (لا تغيير في المحطة): الصورة العادية ملف مشفّر (pic) يظهر في «زنها Pro» بـ«فتح الصورة» فقط، وInBody يُحفظ في ملف العميل.
const assert = require('assert'), path = require('path'), linked = require('./hx_link_helper'), { TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, C, close, b } = await linked('att219', errs);
  const rp = await b.newPage({ viewport: { width: 600, height: 400 } }); await rp.setContent('<body style="margin:0;background:linear-gradient(135deg,#7ad,#fc8)"><h1 style="font:60px sans-serif;padding:60px">InBody</h1></body>');
  const img = path.join(TMP, 'att219.jpg'); await rp.screenshot({ path: img, type: 'jpeg', quality: 85 }); await rp.close();
  const code = await d.evaluate(() => DPApp.S.clients[0].code);
  await m.click('.chatbtn'); await m.waitForSelector('.composer [data-act="attOpen"]');
  const cb = await m.evaluate(() => { const k = [...document.querySelector('.composer').children].map((x) => x.dataset.act || x.tagName); return { k, emoji: /[💊🔬]/u.test(document.querySelector('.composer').textContent), svg: !!document.querySelector('.composer [data-act="attOpen"] svg') }; });
  assert.strictEqual(cb.k[0], 'attOpen'); assert(!cb.emoji && cb.svg); ok('شريط الكتابة: «＋» أولاً (يميناً) بأيقونة خطية، وذهب زرّا 💊 و🔬 إلى داخل اللوحة');
  const mv = () => m.evaluate(() => { const v = (q) => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== 'none'; }; const g = document.querySelector('.composer .czsnd'); return { mic: v('.composer .czmic'), snd: v('.composer .czsnd'), hasMic: !!document.querySelector('.composer .czmic'), emoji: /🎤/u.test(document.querySelector('.composer').textContent), bg: getComputedStyle(g).backgroundImage, col: getComputedStyle(g).color, svg: !!g.querySelector('svg.czg-send') }; });
  let z = await mv(); assert(!z.emoji && z.svg && /102, 222, 169.*38, 194, 164/.test(z.bg) && z.col === 'rgb(11, 26, 67)', JSON.stringify(z)); if (z.hasMic) assert(z.mic && !z.snd, JSON.stringify(z));
  await m.fill('#chatIn', 'أهلاً'); z = await mv(); assert(z.snd && !z.mic); if (process.env.SHOTS) await m.locator('.composer').screenshot({ path: 'docs/shots/p219/v221_typed.png' }); await m.fill('#chatIn', ''); z = await mv(); if (z.hasMic) assert(z.mic && !z.snd);
  if (process.env.SHOTS) await m.locator('.composer').screenshot({ path: 'docs/shots/p219/v221_empty.png' });
  ok('2.21: الميكروفون والإرسال دائرة نعناعية واحدة بأيقونة كحلية (بلا 🎤): ميكروفون والحقل فارغ، وإرسال بمجرد الكتابة');
  await m.click('.composer [data-act="attOpen"]'); await m.waitForSelector('.attg');
  const T = await m.evaluate(() => [...document.querySelectorAll('.attg .atti')].map((x) => { const c = x.querySelector('.attc').getBoundingClientRect(); return { a: x.dataset.act, n: x.textContent.trim(), w: c.width, h: c.height, r: getComputedStyle(x.querySelector('.attc')).borderTopLeftRadius, col: getComputedStyle(x.querySelector('svg')).color }; }));
  assert.deepStrictEqual(T.map((x) => x.n), ['الصور', 'الكاميرا', 'صورة وجبة', 'صورة تحليل', 'دواء', 'مستند', 'InBody', 'قياسات', 'الوزن الأسبوعي']); assert(T.every((x) => Math.abs(x.w - 64) < 1 && Math.abs(x.h - 64) < 1 && x.r === '50%')); assert.strictEqual(new Set(T.map((x) => x.col)).size, 9);
  const cols = await m.evaluate(() => { const r = [...document.querySelectorAll('.attg .atti')].map((x) => Math.round(x.getBoundingClientRect().top)); return new Set(r.slice(0, 4)).size === 1 && r[4] > r[0]; }); assert(cols);
  if (process.env.SHOTS) { await m.screenshot({ path: 'docs/shots/p219/client_att_sheet.png' }); await m.locator('.sheet').screenshot({ path: 'docs/shots/p219/client_att_sheet_crop.png' }); }
  ok('اللوحة: 9 خيارات بأسمائها في دوائر 64px بأيقونات بألوان مختلفة، أربعة في الصف كالصورة');
  const [fc] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attg [data-act="attGal"]')]); await fc.setFiles(img); await m.waitForSelector('.attg', { state: 'detached', timeout: 3000 });
  await m.waitForFunction(() => [...document.querySelectorAll('.thread .bub.me')].some((x) => /📷 صورة/.test(x.textContent) && x.querySelector('.hxd')), null, { timeout: 15000 });
  ok('«الصور»: تُغلق اللوحة ويُفتح اختيار الصورة، ثم تُشفَّر وتظهر في الشات «📷 صورة»');
  await m.click('.composer [data-act="attOpen"]'); await m.waitForSelector('.attg'); const [fc2] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attg [data-act="attInb"]')]); await fc2.setFiles(img);
  await m.waitForFunction(() => /InBody/.test(document.querySelector('.thread').textContent), null, { timeout: 15000 });
  const cam = await m.evaluate(() => new Promise((res) => { const o = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { HTMLInputElement.prototype.click = o; res({ cap: this.getAttribute('capture'), acc: this.accept }); }; document.querySelector('.composer [data-act="attOpen"]').click(); setTimeout(() => document.querySelector('.attg [data-act="attCam"]').click(), 300); }));
  assert.strictEqual(cam.cap, 'environment'); assert.strictEqual(cam.acc, 'image/*'); ok('«الكاميرا» تفتح الكاميرا الخلفية مباشرة (capture)، و«InBody» يرسل الصورة');
  if (process.env.SHOTS) { await m.waitForTimeout(800); await m.screenshot({ path: 'docs/shots/p219/client_chat_after.png' }); }
  // 2.20: صورة وجبة ← اختيار الوجبة ← الكاميرا
  await m.click('.composer [data-act="attOpen"]'); await m.click('.attg [data-act="attMeal"]'); await m.waitForSelector('.attml [data-act="attMealGo"]');
  const nm = await m.evaluate(() => [...document.querySelectorAll('.attml [data-act="attMealGo"]')].map((x) => x.textContent)); assert(nm.length >= 3, nm);
  if (process.env.SHOTS) await m.locator('.sheet').screenshot({ path: 'docs/shots/p219/v220_meal_pick.png' });
  const [fc3] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attml [data-act="attMealGo"][data-v="1"]')]); await fc3.setFiles(img); await m.waitForSelector('.attg, .attml', { state: 'detached' });
  await m.waitForFunction(() => (window.HissatiApp && 1) && document.querySelector('.composer'), null, { timeout: 5000 });
  ok('«صورة وجبة»: تعرض وجبات اليوم (' + nm.length + ')، واختيار وجبة يفتح الكاميرا ويرسل الصورة لمكانها في الخطة');
  // مستند PDF
  const pdf = path.join(TMP, 'att220.pdf'); { const pg = await b.newPage(); await pg.setContent('<h1>تقرير طبيب</h1>'); await pg.pdf({ path: pdf }); await pg.close(); }
  await m.click('.composer [data-act="attOpen"]'); const [fc4] = await Promise.all([m.waitForEvent('filechooser'), m.click('.attg [data-act="attDoc"]')]); await fc4.setFiles(pdf);
  await m.waitForFunction(() => [...document.querySelectorAll('.thread .bub.me')].some((x) => /📄 مستند/.test(x.textContent) && x.querySelector('.hxd')), null, { timeout: 15000 });
  ok('«مستند»: صورة أو PDF (تقرير طبيب، روشتة) يُشفَّر ويظهر «📄 مستند»');
  // قياسات والوزن الأسبوعي يفتحان النماذج الموجودة ثم يعود الشات
  await m.click('.composer [data-act="attOpen"]'); await m.click('.attg [data-act="attMeas"]'); await m.waitForSelector('[data-act="hfSave"]'); assert(!(await m.locator('.composer').count()));
  await m.click('[data-act="hfX"]'); await m.waitForSelector('.composer [data-act="attOpen"]');
  await m.click('.composer [data-act="attOpen"]'); await m.click('.attg [data-act="wkGo"]'); await m.waitForSelector('#wkW'); await m.click('[data-act="wkX"]'); await m.waitForSelector('.composer [data-act="attOpen"]');
  ok('«قياسات» و«الوزن الأسبوعي» يفتحان نموذجيهما الموجودين، والإغلاق يرجع للشات');
  await m.evaluate(() => window.HissatiApp.flush());
  await d.evaluate(() => DPApp.A.hxCheck()); await d.waitForFunction(() => { const x = DPApp.S.clients[0].hx || {}; return (x.msgs || []).some((q) => q.doc && q.pic) && (x.msgs || []).some((q) => q.doc && q.fl) && (x.photos || []).some((q) => q.si === 1) && (x.wkimgs || []).some((q) => q.kind === 'inb'); }, null, { timeout: 20000 });
  await d.evaluate((c) => { DPApp.A.zchat(); DPApp.A.czOpen(c); }, code); await d.waitForSelector('[data-a="lb7Open"]', { timeout: 15000 });
  if (process.env.SHOTS) await d.screenshot({ path: 'docs/shots/p219/pro_chat.png' });
  const pro = await d.evaluate(() => ({ open: [...document.querySelectorAll('[data-a="lb7Open"]')].map((x) => x.textContent), read: document.querySelectorAll('[data-a="lb7Read"]').length, inb: /InBody/.test(document.querySelector('#chBody').textContent) }));
  assert(pro.open.some((t) => /فتح الصورة/.test(t)) && pro.open.some((t) => /فتح المستند/.test(t)) && pro.read === 0 && pro.inb); ok('«زنها Pro»: الصورة تصل مشفّرة بزر «فتح الصورة» وحده (بلا «اقرأ الفحص»)، وصورة InBody تُحفظ في ملف العميل مع رسالة تنبّه الأخصائي');
  assert.deepStrictEqual(errs, []); ok('لا أخطاء'); await close(); console.log('\nنجح ' + n + ' اختبارات لوحة الإرفاق 2.19–2.20');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
