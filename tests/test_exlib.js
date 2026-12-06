// 2.05 (المحطة 1.44) مكتبة التمارين — المرحلة B: خدمة wger في المحطة (fetch وهمي؛ بلا شبكة)
// السجلات أدناه بيانات اختبار مصطنعة بشكل exerciseinfo الفعلي (كما فُحص 2026-12-04)، وليست بيانات wger حقيقية.
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const rec = (id, o = {}) => Object.assign({
  id, uuid: 'u-' + id, category: { id: 10, name: id % 2 ? 'Legs' : 'Chest' }, last_update_global: '2026-11-01T00:00:00+01:00',
  muscles: [{ id: id % 2 ? 10 : 4, name: id % 2 ? 'Quadriceps femoris' : 'Pectoralis major', name_en: id % 2 ? 'Quads' : 'Chest', is_front: true }], muscles_secondary: [{ id: 8, name: 'Gluteus maximus', name_en: 'Glutes', is_front: false }],
  equipment: [{ id: id % 3 ? 3 : 7, name: id % 3 ? 'Dumbbell' : 'none (bodyweight exercise)' }], license: { id: 2, short_name: 'CC-BY-SA 4' }, license_author: 'author' + id, variation_group: null,
  translations: [{ language: 2, name: 'Test Exercise ' + id, description: '<p>Step one</p><ol><li>Do <b>this</b></li><li>Then that &amp; more</li></ol>', license_author: 'tr' + id }].concat(id === 3 ? [{ language: 17, name: 'تمرين ٣' }] : []),
  images: id % 4 === 1 ? [{ image: 'https://wger.de/media/exercise-images/' + id + '/a.png', thumbnails: { small: 'https://wger.de/media/exercise-images/' + id + '/a.png.200x200_q85.png' }, is_main: true, license: 4, license_author: 'img' + id }, { image: 'https://evil.example/x.png', is_main: false, license: 2 }] : [],
  videos: id === 5 ? [{ video: 'https://wger.de/media/exercise-video/5/v.mp4', is_main: true, size: 5000000, duration: '8.4', width: 1920, height: 1080, license: 2, license_author: 'vid5' }] : []
}, o);
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  // 1) Retry-After والمحاولات
  assert.strictEqual(W.exRetryAfter('3'), 3000); assert.strictEqual(W.exRetryAfter(new Date(Date.now() + 10000).toUTCString(), Date.now()) > 8000, true); assert.strictEqual(W.exRetryAfter(''), 0);
  const res = (s, j, h) => ({ ok: s >= 200 && s < 300, status: s, headers: new Map(Object.entries(h || {})), json: async () => j });
  let sl = [], calls = 0; const sleep = async (ms) => { sl.push(ms); };
  let seq = [res(429, null, { 'retry-after': '2' }), res(200, { results: [] })]; calls = 0;
  let r = await W.exFetch('https://wger.de/api/v2/x', { fetch: async () => { calls++; return seq.shift(); }, sleep }); assert.deepStrictEqual(r.j, { results: [] }); assert.strictEqual(calls, 2); assert(sl[0] >= 2000, 'احترام Retry-After');
  sl = []; calls = 0; r = await W.exFetch('u', { fetch: async () => { calls++; return res(503); }, sleep }); assert.strictEqual(r.e, 'http503'); assert.strictEqual(calls, 3); assert(sl.length === 2 && sl[1] > sl[0], 'انتظار متزايد');
  calls = 0; r = await W.exFetch('u', { fetch: async () => { calls++; return res(404); }, sleep }); assert.strictEqual(r.e, 'http404'); assert.strictEqual(calls, 1, 'لا إعادة لـ 404');
  r = await W.exFetch('u', { fetch: async () => res(429, null, { 'retry-after': '600' }), sleep }); assert.strictEqual(r.e, 'http429'); assert.strictEqual(r.wait, 600000, 'انتظار طويل يؤجَّل ولا يُنتظر الآن');
  r = await W.exFetch('u', { timeout: 30, tries: 2, sleep, fetch: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(new Error('abort')))) }); assert.strictEqual(r.e, 'timeout');
  r = await W.exFetch('u', { fetch: async () => { throw new Error('dns'); }, sleep }); assert.strictEqual(r.e, 'net');
  ok('الاتصال: 429 يحترم Retry-After، و503/انقطاع/مهلة بإعادة تدريجية متزايدة، و404 بلا إعادة، والانتظار الطويل يؤجَّل');

  // 2) المزامنة: صفحات، حفظ النص والروابط فقط، إعادة التنفيذ بلا تكرار
  const env = { DB: d1() }; let src = Array.from({ length: 45 }, (_, i) => rec(i + 1)), urls = [];
  const fake = async (u) => { urls.push(u); const q = new URL(u), lim = +q.searchParams.get('limit'), off = +q.searchParams.get('offset'), pg = src.slice(off, off + lim); return res(200, { count: src.length, next: off + lim < src.length ? 'more' : null, results: pg }); };
  const step = (o) => W.exSyncStep(env, Object.assign({ fetch: fake, sleep }, o));
  assert.strictEqual(await step(), 20); assert.strictEqual(await step(), 0, 'فهرس أول بعد أول صفحة'); assert.strictEqual(await step(), 20); assert.strictEqual(await step(), 5);
  assert(urls.every((u) => u.startsWith('https://wger.de/api/v2/exerciseinfo/') && /limit=20/.test(u)), 'لا طلب إلا للنص، صفحة 20');
  const db = env.DB, cnt = async (w) => (await db.prepare('SELECT COUNT(*) AS n FROM ex_lib' + (w ? ' WHERE ' + w : '')).first()).n;
  assert.strictEqual(await cnt(), 45); assert.strictEqual(await step(), 0, 'الدورة الأسبوعية مكتملة: لا طلب جديد');
  const row = await db.prepare('SELECT * FROM ex_lib WHERE xid = 5').first(), imgs = JSON.parse(row.imgs);
  assert.strictEqual(imgs.length, 1, 'رابط خارج wger.de/media يُسقط'); assert.strictEqual(imgs[0].lic.l, 'CC-BY 4.0'); assert.strictEqual(imgs[0].lic.a, 'img5'); assert.strictEqual(JSON.parse(row.vids)[0].u, 'https://wger.de/media/exercise-video/5/v.mp4');
  assert.strictEqual(row.descr, 'Step one\n• Do this\n• Then that & more'); assert.strictEqual(JSON.parse(row.lic).l, 'CC-BY-SA 4.0');
  const cols = Object.keys(row); assert(!cols.some((c) => /blob|data|file/.test(c)), 'لا عمود لملف وسائط'); assert(!/base64|data:/.test(JSON.stringify(row)));
  ok('المزامنة: صفحة في كل دورة Cron حتى الاكتمال، النص والمعرفات وروابط wger الأصلية والترخيص والمؤلف فقط، ولا يُطلب أي ملف وسائط');
  src = src.filter((x) => x.id !== 7); src[0] = rec(1, { translations: [{ language: 2, name: 'Renamed One', description: '' }] }); urls = [];
  for (let i = 0; i < 3; i++) await step({ force: i === 0 });
  urls = []; assert.strictEqual(await step(), 0); assert.strictEqual(urls.length, 0, 'دورة بناء الفهرس بلا أي جلب'); assert.strictEqual(JSON.parse((await db.prepare("SELECT v FROM kv WHERE k = 'ex.idx.wger'").first()).v).items.length, 44);
  assert.strictEqual(await cnt(), 45, 'لا تكرار'); assert.strictEqual(await cnt("st = 'gone'"), 1); assert.strictEqual((await db.prepare('SELECT st FROM ex_lib WHERE xid = 7').first()).st, 'gone');
  assert.strictEqual((await db.prepare('SELECT name_en FROM ex_lib WHERE xid = 1').first()).name_en, 'Renamed One');
  ok('إعادة التنفيذ آمنة: تحديث في مكانه بلا تكرار، وما حُذف من المصدر يُعلَّم «gone» ولا يُحذف');
  // 3) أعطال المصدر
  W._test.reset(); const env2 = { DB: d1() }; let k = 0;
  assert.strictEqual(await W.exSyncStep(env2, { sleep, fetch: async () => { k++; return res(429, null, { 'retry-after': '3600' }); } }), -1);
  const st = JSON.parse((await env2.DB.prepare("SELECT v FROM kv WHERE k = 'ex.sync.wger'").first()).v); assert(st.until - Math.floor(Date.now() / 1000) >= 3590, 'تأجيل حسب Retry-After');
  assert.strictEqual(await W.exSyncStep(env2, { sleep, fetch: async () => { k++; return res(200, { results: [] }); } }), 0); assert.strictEqual(k, 1, 'لا طلب أثناء التأجيل');
  const lg = await env2.DB.prepare('SELECT * FROM ex_sync_log').all(); assert.strictEqual(lg.results.length, 1); assert(/http429 @0 wait 3600s/.test(lg.results[0].info));
  W._test.reset(); const env3 = { DB: d1() }; await W.exSyncStep(env3, { sleep, fetch: async () => res(503) }); const st3 = JSON.parse((await env3.DB.prepare("SELECT v FROM kv WHERE k = 'ex.sync.wger'").first()).v); assert.strictEqual(st3.fails, 1); assert(st3.until > Math.floor(Date.now() / 1000) + 800);
  ok('انقطاع المصدر: 429 بانتظار طويل يؤجّل المزامنة كلها، و503 المتكرر يؤجّل تدريجياً، وكل خطأ مسجَّل في ex_sync_log');

  W._test.reset();
  // 4) الواجهة /v1/ex/* (قراءة، ترقيم، فلاتر، بلا هوية)
  const get = async (p) => { const r0 = await W.default.fetch(new Request('https://relay.example' + p), env); return { s: r0.status, j: await r0.json(), cc: r0.headers.get('cache-control') }; };
  let L = await get('/v1/ex/list?limit=10'); assert.strictEqual(L.s, 200); assert.strictEqual(L.j.total, 44); assert.strictEqual(L.j.items.length, 10); assert(/public, max-age=3600/.test(L.cc));
  assert.strictEqual(L.j.items[0].xid, 5, 'ما له فيديو أولاً'); assert(L.j.items.slice(1, 4).every((x) => x.nimg > 0), 'ثم ما له صورة'); assert.strictEqual(L.j.items[0].th, 'https://wger.de/media/exercise-images/5/a.png.200x200_q85.png');
  const L2 = await get('/v1/ex/list?limit=10&off=40'); assert.strictEqual(L2.j.items.length, 4);
  assert.strictEqual((await get('/v1/ex/list?cat=Chest&limit=60')).j.total, 22); assert.strictEqual((await get('/v1/ex/list?eq=7&limit=60')).j.total, 15); assert.strictEqual((await get('/v1/ex/list?mu=4&limit=60')).j.total, 22);
  assert.strictEqual((await get('/v1/ex/list?media=vid')).j.total, 1); assert.strictEqual((await get('/v1/ex/list?media=img')).j.total, 12); assert.strictEqual((await get('/v1/ex/list?q=Renamed')).j.total, 1); assert.strictEqual((await get('/v1/ex/list?q=' + encodeURIComponent('تمرين'))).j.items[0].xid, 3);
  const G = await get('/v1/ex/get?id=5'); assert.strictEqual(G.j.ex.vids[0].lic.a, 'vid5'); assert.strictEqual(G.j.ex.page, 'https://wger.de/exercise/5/view-base'); assert.strictEqual(G.j.ex.mu2[0].n, 'Glutes');
  assert.strictEqual((await get('/v1/ex/get?id=999')).s, 404); assert.strictEqual((await get('/v1/ex/get?id=x')).s, 400); assert.strictEqual((await get('/v1/ex/list?src=other')).s, 400);
  const M = await get('/v1/ex/meta'); assert.strictEqual(M.cc, 'no-store', 'meta حية بلا كاش'); assert.strictEqual(M.j.count, 44); assert.strictEqual(M.j.withVid, 1); assert(M.j.equip.some((e) => e.n === 'Dumbbell')); assert(M.j.sync.done > 0);
  const wr = await W.default.fetch(new Request('https://relay.example/v1/ex/list', { method: 'POST', body: '{}' }), env); assert(wr.status >= 400, 'قراءة فقط: الكتابة مرفوضة');
  ok('/v1/ex/list وget وmeta: ترقيم، وبحث بالاسم (عربي وإنجليزي)، وفلاتر التصنيف والمعدة والعضلة والوسائط، وحالة المزامنة، وتخزين مؤقت للنص، وقراءة فقط');
  // 4ب) مراجعة ويليام: تكلفة القراءة، والحد، والنص الخارجي، والمعاملات
  let qn = 0; const prep = env.DB.prepare; env.DB.prepare = (q) => { qn++; return prep(q); };
  await get('/v1/ex/list?limit=5&z=' + Math.random()); await get('/v1/ex/list?q=Test&cat=Legs&zz=1'); const q1 = qn; assert(q1 <= 1, 'list بلا مسح للجدول: ' + q1);
  qn = 0; await get('/v1/ex/meta'); assert(qn <= 2, 'meta من الفهرس: ' + qn); env.DB.prepare = prep;
  assert.strictEqual((await get('/v1/ex/list?off=1.5&limit=2.7')).s, 200);
  const xs = W.EX_SRC.wger.map(rec(99, { translations: [{ language: 2, name: '<img src=x onerror=alert(1)>Bad', description: '&lt;script&gt;alert(1)&lt;/script&gt;<p>ok</p>' }], license_author: '<b>x</b>' }));
  assert(!/[<>]/.test(xs.name_en + xs.descr + xs.lic.a), JSON.stringify([xs.name_en, xs.descr, xs.lic.a]));
  let r429 = 0; for (let i = 0; i < 130; i++) { const r1 = await W.default.fetch(new Request('https://relay.example/v1/ex/meta', { headers: { 'cf-connecting-ip': '9.9.9.9' } }), env); if (r1.status === 429) r429++; }
  assert(r429 >= 9 && r429 <= 11, 'حد 120/دقيقة: ' + r429); assert.strictEqual((await W.default.fetch(new Request('https://relay.example/v1/ex/meta', { headers: { 'cf-connecting-ip': '8.8.8.8' } }), env)).status, 200);
  ok('مراجعة الأمان: list وmeta من فهرس مُعدّ مسبقاً (قراءة واحدة مهما كانت المعاملات)، وحد 120 طلباً/دقيقة لكل عنوان، والنص الخارجي بلا < >، والمعاملات الكسرية لا تكسر الطلب');
  // 4ج) تصنيفات زنها (تُدمج وقت القراءة، وليست من wger)
  W.exSetZen({ x: { 5: { g: ['quads'], e: ['dumbbells'], p: ['home', 'gym'], t: ['strength'], l: 'beg', f: [], pp: ['general', 'home'], ez: [9], hd: [13, 999], v: 0, ar: 'قرفصاء الكأس' }, 9: { g: ['quads'], e: ['noeq'], p: ['home'], t: ['strength'], l: 'beg', f: [], pp: ['general'], ez: [], hd: [5], v: 1 }, 13: { g: ['quads'], e: [], p: ['gym'], t: ['strength'], l: 'adv', f: ['بار حر'], pp: ['general'], ez: [5], hd: [], v: 0 } } });
  assert.strictEqual((await get('/v1/ex/list?g=quads&limit=60')).j.total, 3); assert.strictEqual((await get('/v1/ex/list?pl=home')).j.total, 2); assert.strictEqual((await get('/v1/ex/list?l=adv')).j.total, 1); assert.strictEqual((await get('/v1/ex/list?v=1')).j.total, 1); assert.strictEqual((await get('/v1/ex/list?ar=1')).j.items[0].ar, 'قرفصاء الكأس');
  assert.strictEqual((await get('/v1/ex/list?g=evil')).j.total, 44, 'قيمة غير مسموحة تُتجاهل'); assert.strictEqual((await get('/v1/ex/list?q=' + encodeURIComponent('الكأس'))).j.items[0].xid, 5);
  const G2 = (await get('/v1/ex/get?id=5')).j.ex; assert.strictEqual(G2.ar, 'قرفصاء الكأس'); assert.deepStrictEqual(G2.alts.ez.map((x) => x.xid), [9]); assert.deepStrictEqual(G2.alts.hd.map((x) => x.xid), [13], 'بديل غير موجود يُسقط'); assert.strictEqual(G2.alts.hd[0].l, 'adv'); assert.strictEqual(G2.z.v, 0);
  W.exSetZen({});
  ok('تصنيفات «زنها»: فلاتر المجموعة والمكان والمستوى والمعتمد والاسم العربي، والبدائل الأسهل والأصعب من المكتبة فقط، والقيم غير المسموحة تُتجاهل');
  // 5) CSP: صور wger وفيديوهاته فقط
  const h = (await W.default.fetch(new Request('https://relay.example/'), env)).headers.get('content-security-policy');
  assert(/img-src data: blob: 'self' https:\/\/wger\.de;/.test(h) && /media-src 'self' blob: https:\/\/wger\.de /.test(h) && /connect-src 'self'( https:\/\/hessanu\.ah6171317\.workers\.dev)?;/.test(h));
  const site = require('fs').readFileSync(path.join(__dirname, '../worker/site/static/_headers'), 'utf8'); assert(/img-src [^;]*https:\/\/wger\.de;/.test(site) && /media-src data: blob: https:\/\/wger\.de;/.test(site));
  ok('CSP في «زنها» و«زنها Pro»: يُسمح بصور wger.de وفيديوهاته فقط، والاتصال المباشر بـ wger يبقى محجوباً في «زنها» (عبر المحطة فقط)');
  console.log('\nنجح ' + n + ' اختبارات مكتبة التمارين (wger) 2.05');
})().catch((e) => { console.error('✘', e); process.exit(1); });
