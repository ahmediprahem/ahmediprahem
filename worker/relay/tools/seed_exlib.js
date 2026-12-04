// الاستعمال: CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… node worker/relay/tools/seed_exlib.js
// تعبئة أولى لمكتبة التمارين في D1 الإنتاج بكود المزامنة نفسه (exSyncStep) عبر واجهة D1 HTTP — بيانات عامة فقط
const path = require('path');
const ACC = process.env.CLOUDFLARE_ACCOUNT_ID, TOK = process.env.CLOUDFLARE_API_TOKEN, DBID = '4c13ab05-c7bc-4301-923e-fbce2a7ef477';
const q = async (sql, params) => {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/d1/database/${DBID}/query`, { method: 'POST', headers: { authorization: 'Bearer ' + TOK, 'content-type': 'application/json' }, body: JSON.stringify({ sql, params }) });
    const j = await r.json(); if (j.success) return j.result[0]; if (i === 3) throw new Error(JSON.stringify(j.errors)); await new Promise((x) => setTimeout(x, 1000 * (i + 1)));
  }
};
const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), first: async () => ((await q(sql, args)).results || [])[0] || null, all: async () => ({ results: (await q(sql, args)).results || [] }), run: async () => { const r = await q(sql, args); return { success: true, meta: r.meta || {} }; }, _sql: sql, _args: args });
const DB = { prepare: (s) => stmt(s), batch: async (list) => { const out = []; for (const s of list) out.push(await q(s._sql, s._args)); return out; } };
(async () => {
  const W = await import(path.resolve(__dirname, '../index.mjs')), env = { DB };
  let total = 0;
  for (let i = 0; i < 80; i++) {
    const n = await W.exSyncStep(env, { page: 100 }); const st = JSON.parse((await DB.prepare("SELECT v FROM kv WHERE k = 'ex.sync.wger'").first()).v);
    if (n > 0) total += n; console.log('step', i, 'n', n, 'off', st.off, 'done', st.done ? 1 : 0, 'dirty', st.dirty);
    if (n < 0) { console.log('error — stop', JSON.stringify(st)); break; }
    if (st.done && !st.dirty) break;
  }
  const m = await DB.prepare("SELECT COUNT(*) AS n, SUM(nimg > 0) AS i, SUM(nvid > 0) AS v FROM ex_lib WHERE st = 'ok'").first(); console.log('saved', total, 'table', JSON.stringify(m));
})().catch((e) => { console.error('ERR', e); process.exit(1); });
