// 1.82 تجربة الاستيراد الخارجي على المصادر الحقيقية — المعاينة فقط (bench بسرّ AI_BENCH من متغير بيئة)
// الاستعمال: NODE_USE_ENV_PROXY=1 BENCH_KEY=… node tests/bench_food_lookup.js
'use strict';
const URL = process.env.RELAY || 'https://hissati-preview.ah6171317.workers.dev', KEY = process.env.BENCH_KEY; if (!KEY) { console.log('BENCH_KEY مطلوب'); process.exit(1); }
const Q = ['دقيق أبيض فاخر', 'طماطم طازجة مقطعة', 'زيت زيتون بكر ممتاز', 'كزبرة خضراء', 'دبس رمان', 'فريكة', 'ملوخية', 'جبنة حلوم', 'زيت بذور العنب', 'لبنة', 'حليب جوز الهند', 'طحين القمح الكامل'];
(async () => { for (const q of Q) { const t0 = Date.now(), r = await fetch(URL + '/v1/food/lookup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ demo: 1, bench: KEY, nocache: 1, q }) }), j = await r.json().catch(() => ({}));
  console.log(JSON.stringify({ q, s: r.status, ms: Date.now() - t0, ok: j.ok, src: j.src, cat: j.cat, en: j.en, ar: j.ar, syn: j.syn, name: j.name, per100: j.per100 && [j.per100.k, j.per100.c, j.per100.p, j.per100.f].join('/'), reason: j.reason || j.error })); await new Promise((s) => setTimeout(s, 4000)); } })();
