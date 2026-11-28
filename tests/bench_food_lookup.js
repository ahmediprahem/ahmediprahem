// 1.82 تجربة الاستيراد الخارجي على المصادر الحقيقية — المعاينة فقط (bench بسرّ AI_BENCH من متغير بيئة)
// الاستعمال: NODE_USE_ENV_PROXY=1 BENCH_KEY=… node tests/bench_food_lookup.js
'use strict';
const URL = process.env.RELAY || 'https://hissati-preview.ah6171317.workers.dev', KEY = process.env.BENCH_KEY; if (!KEY) { console.log('BENCH_KEY مطلوب'); process.exit(1); }
const Q = ['دقيق أبيض', 'دبس رمان', 'سماق', 'طحينة', 'برغل', 'فريكة', 'ملوخية', 'جبنة فيتا', 'دبس تمر', 'كينوا', 'بذور الشيا', 'زبدة الفول السوداني'];
(async () => { for (const q of Q) { const t0 = Date.now(), r = await fetch(URL + '/v1/food/lookup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ demo: 1, bench: KEY, nocache: 1, q }) }), j = await r.json().catch(() => ({}));
  console.log(JSON.stringify({ q, s: r.status, ms: Date.now() - t0, ok: j.ok, src: j.src, cat: j.cat, en: j.en, name: j.name, per100: j.per100, portions: j.portions, tbsp_g: j.tbsp_g, reason: j.reason || j.error })); await new Promise((s) => setTimeout(s, 4000)); } })();
