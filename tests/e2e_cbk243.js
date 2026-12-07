// 2.43 نسخة العميل الاحتياطية (أ): «زنها» ترفع نسخة مشفّرة تلقائياً، والمفتاح ورمز الاسترجاع يصلان الأخصائي وحده طرفاً لطرف، والمحطة لا ترى إلا نصاً مشفّراً وبصمة الرمز
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, m, env, close, hxCheck } = await linked('cbk243', errs);
  const kv = (k) => env.DB._raw.prepare('SELECT v FROM kv WHERE k = ?').get(k), cid = env.DB._raw.prepare('SELECT id FROM clients').get().id;
  await m.evaluate(() => window.HissatiApp.bk(true)); for (let i = 0; i < 40 && !kv('cbk.' + cid); i++) await m.waitForTimeout(250); assert(kv('cbk.' + cid), 'لم تُرفع نسخة');
  const meta = JSON.parse(kv('cbk.' + cid).v), blob = JSON.parse(kv('cbd.' + cid + '.' + meta.s).v);
  assert.strictEqual(meta.st, 'd1'); assert(blob.c.length > 200 && meta.z === blob.c.length);
  const raw = Buffer.from(blob.c.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1'); assert(!/ident|"plan"|dname|outbox/.test(raw), 'النسخة مشفّرة');
  ok('«زنها» ترفع نسخة مشفّرة (المحطة تحفظ نصاً مشفّراً وبصمة رمز الاسترجاع فقط)');
  assert.strictEqual(await m.evaluate(() => window.HissatiApp.bk(false)), 0, 'خلال 10 دقائق لا رفع');
  assert.strictEqual(await m.evaluate(() => window.HissatiApp.bk(true)), 0, 'بلا تغيير لا رفع (أو المحطة تمنع خلال 5 دقائق)');
  ok('لا رفع قبل 10 دقائق أو بلا تغيير، والمحطة نفسها تمنع أكثر من نسخة كل 5 دقائق');
  await m.evaluate(() => window.HissatiApp.flush()); await hxCheck(); await d.waitForFunction(() => DPApp.S.clients.some((c) => c.hx && c.hx.bk), null, { timeout: 15000 });
  const r = await d.evaluate(async (b) => {
    const c = DPApp.S.clients.find((x) => x.hx && x.hx.bk), u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), (ch) => ch.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', u(c.hx.bk.k), 'AES-GCM', false, ['decrypt']), st = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u(b.iv) }, key, u(b.c))));
    const rh = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cbk.' + c.hx.bk.r))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { cid: st.cid, hasIdent: !!st.ident, rh, noPush: st.pushEp === undefined, bk: st.bk && st.bk.k === c.hx.bk.k };
  }, blob);
  assert.deepStrictEqual([r.cid, r.hasIdent, r.rh, r.noPush, r.bk], [cid, true, meta.rh, true, true]);
  ok('المفتاح ورمز الاسترجاع يوصلوا «زنها Pro» في رسالة مشفّرة ويتحفظوا في ملف العميل، والمفتاح بيفك النسخة (الهوية والبيانات) وبصمة الرمز مطابقة');
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::|40[13]/.test(e)), []); await close(); console.log('\nنجح ' + n + ' اختبارات نسخة العميل 2.43');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
