// 2.25 (طلب المالك): العميل يبلّغ أخصائيه بالموعد — «هحضر» أو «عايز أأجّل» (سبب جاهز أو مكتوب + ميعاد مقترح) أو «مش هقدر أحضر» (اعتذار بسبب)،
// ويوصل «زنها Pro»: شارة على الموعد بالسبب، وفي الجرس و«من يحتاج اهتمامك»، ونغمة زنها، وإشعار المتصفح لو الصفحة في الخلفية.
const W = require('./wdg_helper'), assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, hxCheck, cPoll, C, close } = await linked('apresp225', errs);
  const tmrDow = new Date(Date.now() + 864e5).getDay(), in3 = await m.evaluate(() => { const x = new Date(Date.now() + 3 * 864e5); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); });
  await d.evaluate(() => DPApp.A.tab('appt')); await d.waitForSelector('.wkweekly'); await d.selectOption('#ww_d', String(tmrDow)); await d.fill('#ww_t', '18:30'); await d.click('[data-a="wkWeekly"]');
  await d.waitForSelector('.toast:has-text("مواعيد المتابعة الأسبوعية")'); await d.waitForTimeout(500); await cPoll();
  const home = async () => { await W.closeSheet(m); await m.click('[data-act="tab"][data-v="plan"]'); await W.waitAll(m); await m.waitForSelector('.apc'); };
  await home(); const btns = await m.$$eval('.apc .aprow .btn', (b) => b.map((x) => x.textContent.trim())); assert.deepStrictEqual(btns.map((t) => t.replace(/^[⏳✕]\s*/, '').trim()), ['هحضر', 'عايز أأجّل', 'مش هقدر أحضر'], JSON.stringify(btns));
  const hint = await m.evaluate(() => { const e = document.querySelector('.apc .apnot'); return e ? e.parentElement.querySelector('.notif').textContent : ''; });
  if (await m.evaluate(() => Notification.permission !== 'granted')) assert(/عشان يوصلك تذكير الموعد/.test(await m.textContent('.apc')) && /تفعيل الإشعارات|آيفون|محظورة/.test(hint), 'مفيش تنبيه إن الإشعارات مقفولة: ' + hint);
  ok('بطاقة الموعد في «زنها» فيها 3 اختيارات (ولو الإشعارات مقفولة: «عشان يوصلك تذكير الموعد…» + تفعيل الإشعارات)،: «هحضر» و«⏳ عايز أأجّل» و«✕ مش هقدر أحضر»');
  // Pro: نغمة وإشعار المتصفح والصفحة في الخلفية
  await d.evaluate(() => { window.__tones = 0; const P = (window.AudioContext || window.webkitAudioContext).prototype, o = P.createOscillator; P.createOscillator = function () { window.__tones++; return o.call(this); }; window.__notes = []; window.Notification = function (t, o) { window.__notes.push([t, o.body]); }; window.Notification.permission = 'granted'; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); });
  // التأجيل
  await m.click('.apc [data-act="apAsk"][data-k="chg"]'); await m.waitForSelector('.apwhy'); await m.click('[data-act="apSend"]'); await m.waitForSelector('.toast:has-text("اختار سبب")');
  await m.click('[data-act="apWhy"][data-v="ظرف صحي"]'); await m.fill('#aprN', 'عندي دور برد'); await m.click('[data-act="apWhy"][data-v="ظرف صحي"]'); await m.click('[data-act="apWhy"][data-v="ظرف صحي"]');
  assert.strictEqual(await m.inputValue('#aprN'), 'عندي دور برد', 'النص اتمسح مع اختيار السبب');
  await m.fill('#aprD', in3); await m.fill('#aprT', '17:00'); assert.strictEqual(await m.inputValue('#aprN'), 'عندي دور برد', 'النص اتمسح مع الوقت'); await m.click('[data-act="apSend"]'); await W.waitAll(m); await m.waitForSelector('.apc .banner.warn');
  const cb = await m.textContent('.apc .apst'); assert(/طلبت تأجيل الموعد: ظرف صحي — عندي دور برد/.test(cb) && /5:00 م/.test(cb), cb);
  ok('«عايز أأجّل»: لازم سبب (جاهز بلمسة أو مكتوب)، وميعاد مقترح اختياري؛ والبطاقة تقول «طلبت تأجيل الموعد: ظرف صحي — عندي دور برد • اقترحت …»');
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.waitForTimeout(400); let c = await C(); let a = c.appts.find((x) => x.conf);
  assert.deepStrictEqual([a.conf, a.confWhy, a.confNote, a.confPd, a.confPt], ['chg', 'ظرف صحي', 'عندي دور برد', in3, '17:00']);
  const st = await d.evaluate(() => [window.__tones, window.__notes, TDAPI.urgent().filter((i) => i.ic === '⏳').map((i) => i.txt)]);
  assert(st[0] >= 4, 'مفيش نغمة: ' + st[0]); assert(st[1].length === 1 && /يطلب تأجيل موعد/.test(st[1][0][1]) && /ظرف صحي/.test(st[1][0][1]), JSON.stringify(st[1])); assert(st[2].length === 1 && /ظرف صحي — عندي دور برد • يقترح/.test(st[2][0]), JSON.stringify(st[2]));
  await d.evaluate(() => DPApp.A.tab('appt')); assert(/⏳ يطلب تأجيل: ظرف صحي — عندي دور برد • يقترح/.test(await d.textContent('.wktab')));
  ok('«زنها Pro»: نغمة زنها + إشعار المتصفح (الصفحة في الخلفية) + في الجرس «يطلب تأجيل موعد … : ظرف صحي — عندي دور برد • يقترح …» + شارة على الموعد');
  // غيّرت رأيي ← اعتذار بسبب مكتوب
  await home(); await m.click('.apc [data-act="apUndo"]'); await m.waitForSelector('.apc .aprow'); await m.click('.apc [data-act="apAsk"][data-k="no"]'); await m.waitForSelector('#aprN');
  assert.strictEqual(await m.$('#aprD'), null, 'الاعتذار مالوش ميعاد مقترح'); await m.fill('#aprN', 'مسافر الأسبوع ده'); await m.click('[data-act="apSend"]'); await W.waitAll(m); await m.waitForSelector('.apc .banner.err');
  assert(/اعتذرت عن الموعد: مسافر الأسبوع ده/.test(await m.textContent('.apc .apst')));
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.waitForTimeout(400); c = await C(); a = c.appts.find((x) => x.conf); assert.deepStrictEqual([a.conf, a.confWhy, a.confNote, a.confPd], ['no', '', 'مسافر الأسبوع ده', '']);
  assert(/اعتذر عن موعد .*: مسافر الأسبوع ده/.test((await d.evaluate(() => TDAPI.urgent().filter((i) => i.ic === '✕').map((i) => i.txt)))[0] || ''));
  await d.evaluate(() => DPApp.A.tab('appt')); assert(/✕ اعتذر: مسافر الأسبوع ده/.test(await d.textContent('.wktab')));
  ok('«غيّرت رأيي» يرجّع الاختيارات؛ و«مش هقدر أحضر» بسبب مكتوب يوصل «✕ اعتذر: مسافر الأسبوع ده» في الجرس وعلى الموعد');
  // هحضر
  await home(); await m.click('.apc [data-act="apUndo"]'); await m.click('.apc [data-act="apOk"]'); await m.waitForSelector('.apc .banner.ok'); assert(/إنك هتحضر/.test(await m.textContent('.apc .apst')));
  await cPoll(); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.waitForTimeout(400); c = await C(); assert.strictEqual(c.appts.find((x) => x.conf).conf, 'ok');
  const u = await d.evaluate(() => TDAPI.urgent().filter((i) => i.ic === '✓').map((i) => [i.pri, i.txt])); assert(u.length === 1 && u[0][0] === 2 && /أكّد حضور موعد/.test(u[0][1]), JSON.stringify(u));
  await d.evaluate(() => DPApp.A.tab('appt')); assert(/✓ أكّد العميل حضوره/.test(await d.textContent('.wktab')));
  ok('«هحضر» يوصل «✓ أكّد حضور موعد …» في الجرس (أقل أولوية من التأجيل والاعتذار) وعلى الموعد');
  // من المنبّه الذهبي
  const it = (await m.evaluate(() => window.HissatiApp.remItems())).find((x) => x.t === 'appt'); await m.evaluate(() => { const S = window.HissatiApp.state(); S.apConf = {}; });
  await m.evaluate((x) => window.HissatiApp.alarm([x]), it); await m.click('#alm [data-act="apAsk"]'); await m.waitForSelector('.apwhy'); assert(/تأجيل الموعد/.test(await m.textContent('.sheet, [role="dialog"]').catch(() => m.textContent('body'))));
  ok('من المنبّه الذهبي: «أأجّل / أعتذر» يفتح نفس الورقة');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختبارات ردّ العميل على الموعد 2.25');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
