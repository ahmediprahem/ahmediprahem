// 2.74 «زنها» — تقدّمي: «الالتزام آخر ٧ أيام» في النص وبعرض الكارت، ومؤشر الميزان ثابت مع التاريخ (القياسات بالتاريخ مش بترتيب الإدخال، و«ثابت» لما مفيش تغيير)
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { m, close } = await linked('zprog274', errs);
  await m.setViewportSize({ width: 390, height: 844 });
  await m.evaluate(() => { const A = window.HissatiApp, S = A.state(), D = 864e5, t = Date.now();
    // إدخال بترتيب ملخبط: قياس قديم اتسجّل متأخر
    S.checks = [{ ts: t - 14 * D, w: 80 }, { ts: t, w: 78 }, { ts: t - 7 * D, w: 79 }, { ts: t - 21 * D, w: 81 }, { ts: t - 28 * D, w: 81 }];
    S.tab = 'progress'; A.render(); });
  const rows = await m.$$eval('.hp .hpr', (r) => r.map((x) => x.textContent));
  assert.strictEqual(rows.length, 5); assert(/81/.test(rows[0]) && /= ثابت/.test(rows[1]) && /↓ 1/.test(rows[2]) && /80/.test(rows[2]) && /↓ 1/.test(rows[3]) && /78/.test(rows[4]) && /↓ 1/.test(rows[4]), rows.join(' | '));
  assert(!rows.some((r) => /↑/.test(r)), 'مفيش سهم طالع مع إن الوزن بينزل بالتاريخ'); ok('قياساتي الأسبوعية بالتاريخ: ٨١ → ثابت → ٨٠ ↓١ → ٧٩ ↓١ → ٧٨ ↓١ (حتى لو اتسجّلت ملخبطة)');
  const g = await m.evaluate(() => { const w = document.querySelector('.adhwk'), c = w.closest('.card'), a = w.getBoundingClientRect(), b = c.getBoundingClientRect(), cs = getComputedStyle(c);
    return { w: a.width, inner: b.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), l: a.left - b.left, r: b.right - a.right }; });
  assert(g.w > 200 && Math.abs(g.l - g.r) < 2, JSON.stringify(g)); ok('«الالتزام آخر ٧ أيام» بعرض الكارت وفي النص بالظبط (' + Math.round(g.w) + 'px)');
  await m.evaluate(() => document.querySelector('.adhwk').scrollIntoView({ block: 'center' })); await m.screenshot({ path: require('os').tmpdir() + '/zprog274.png' }).catch(() => { });
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختباراً');
})().catch((e) => { console.log('✘', String(e).slice(0, 1100)); process.exit(1); });
