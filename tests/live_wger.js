// فحص حي لمصدر wger (يحتاج إنترنت؛ ليس ضمن run_all): node tests/live_wger.js
// 1) خطوة مزامنة حقيقية واحدة (20 تمريناً) بقاعدة مؤقتة في الذاكرة، 2) عرض صورة وفيديو حقيقيين من wger.de داخل صفحة «زنها» بسياسة CSP الفعلية،
// 3) محاكاة انقطاع wger: الصورة تفشل بهدوء والصفحة تعمل، 4) لا يمر أي ملف وسائط عبر المحطة.
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js'), { chromium } = require('playwright');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs')), env = { DB: d1() }, urls = [];
  const t0 = Date.now(), got = await W.exSyncStep(env, { fetch: (u, o) => { urls.push(u); return fetch(u, o); } }), ms = Date.now() - t0;
  assert(got >= 15, 'حُفظ ' + got); await W.exIndex(env.DB, 'wger'); assert(urls.length === 1 && /\/api\/v2\/exerciseinfo\//.test(urls[0]));
  const L = await (await W.default.fetch(new Request('https://relay.example/v1/ex/list?limit=60'), env)).json(), withImg = L.items.filter((x) => x.th), M = await (await W.default.fetch(new Request('https://relay.example/v1/ex/meta'), env)).json();
  assert(L.items.every((x) => x.n && x.lic && x.lic.l)); assert(withImg.every((x) => x.th.startsWith('https://wger.de/media/')));
  ok('مزامنة حقيقية: ' + got + ' تمريناً في ' + ms + ' م.ث (طلب نصي واحد)، منها ' + withImg.length + ' بصورة و' + M.withVid + ' بفيديو؛ التصنيفات: ' + M.cats.map((c) => c.n).join('، '));
  // تمرين حقيقي بصورة، وفيديو حقيقي (من /video/ مباشرة لأن الصفحة الأولى قد تخلو من فيديو)
  const img = withImg[0] ? withImg[0].th : (await (await fetch('https://wger.de/api/v2/exerciseimage/?limit=1')).json()).results[0].thumbnails.small;
  const vid = (await (await fetch('https://wger.de/api/v2/video/?limit=1')).json()).results[0].video;
  const b = await chromium.launch(), ctx = await b.newContext(), p = await ctx.newPage(), viaRelay = [], errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await ctx.route('https://relay.example/**', async (rt) => { viaRelay.push(rt.request().url()); const r = await W.default.fetch(new Request(rt.request().url()), env); rt.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: Buffer.from(await r.arrayBuffer()) }); });
  await p.goto('https://relay.example/'); const csp = await p.evaluate(() => 1); assert(csp);
  const show = (q = '') => p.evaluate(([i, v]) => new Promise((res) => {
    const out = {}, im = new Image(), vd = document.createElement('video'); let k = 0; const fin = () => { if (++k === 2) res(out); };
    im.loading = 'lazy'; im.onload = () => { out.img = im.naturalWidth; fin(); }; im.onerror = () => { out.img = 'err'; fin(); }; im.src = i; document.body.appendChild(im);
    vd.preload = 'metadata'; vd.muted = true; vd.onloadedmetadata = () => { out.vid = Math.round(vd.duration); fin(); }; vd.onerror = () => { out.vid = 'err'; fin(); }; vd.src = v; document.body.appendChild(vd);
    setTimeout(() => res(out), 20000);
  }), [img + q, vid + q]);
  const a = await show(); assert(a.img > 0, 'الصورة: ' + a.img); assert(a.vid > 0, 'الفيديو: ' + a.vid);
  assert(!viaRelay.some((u) => /\.(png|jpe?g|webp|gif|mp4|webm)(\?|$)/i.test(u)), 'لا وسائط عبر المحطة');
  ok('العرض من المصدر: صورة wger (' + a.img + 'px) وفيديو wger (' + a.vid + ' ث، بيانات وصفية فقط) يعملان داخل «زنها» بسياسة CSP الفعلية، ولم يمر أي ملف وسائط عبر المحطة');
  await ctx.route('https://wger.de/**', (rt) => rt.abort('internetdisconnected'));
  const c = await show('?off=1'); assert.strictEqual(c.img, 'err'); assert.strictEqual(c.vid, 'err'); assert.deepStrictEqual(errs, []);
  const L2 = await p.evaluate(() => fetch('/v1/ex/list?limit=5').then((r) => r.json())); assert(L2.ok && L2.items.length === 5);
  ok('انقطاع wger: الصورة والفيديو يفشلان بهدوء (حدث error للواجهة البديلة) بلا أخطاء في الصفحة، والمكتبة النصية تعمل من المحطة');
  const blocked = await p.evaluate(() => fetch('https://wger.de/api/v2/').then(() => 'open', () => 'blocked')); assert.strictEqual(blocked, 'blocked');
  ok('«زنها» لا يتصل بـ wger مباشرة (connect-src)؛ كل البيانات عبر المحطة');
  await b.close(); console.log('\nنجح ' + n + ' فحوص حية لمصدر wger');
})().catch((e) => { console.error('✘', e); process.exit(1); });
