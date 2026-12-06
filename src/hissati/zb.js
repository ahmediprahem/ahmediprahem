// ---- 2.30 «زنها بودي» في «زنها»: ما يرسله أخصائيك من تحليل InBody (موافقة المالك 2026-12-06)
// رسالة مشفّرة {t:'zbody'} فيها نسخة العميل فقط: متجه المجسم (الآن والمستهدف)، 4 مؤشرات، الحشوية الآن والمستهدف، رسايل أخصائيك، والقياس الجاي.
// المجسم ثلاثي الأبعاد يُبنى هنا من المتجه (ZB من zb_core.js)، والأعضاء ثابتة الحجم والدهون فقط تتغير. لا تفسير طبي ولا أرقام للأخصائي فقط.
const ZBU = { fm: 'pair', sel: null, vA: 1 };
function zbStr(x, n) { return String(x == null ? '' : x).slice(0, n); }
function zbNum(x, a, b) { const n = +x; return isFinite(n) && n >= a && n <= b ? Math.round(n * 10) / 10 : null; }
function zbClean(p) {
  if (!p || !p.fig || typeof ZB === 'undefined') return null;
  const k = p.k || {}, tg = p.tg || {}, v = p.v || {}, seg = {}, tx = p.tx || {};
  ZB.SEGS.forEach((s) => { seg[s] = zbStr((tx.seg || {})[s], 300); });
  const d = /^\d{4}-\d\d-\d\d$/.test(p.d || '') ? p.d : new Date().toISOString().slice(0, 10), nx = /^\d{4}-\d\d-\d\d$/.test(p.next || '') ? p.next : '';
  return { id: zbStr(p.id || 'b' + Date.now().toString(36), 24), d, at: Date.now(), fig: ZB.cleanFig(p.fig),
    k: { w: zbNum(k.w, 20, 400), pbf: zbNum(k.pbf, 2, 75), smm: zbNum(k.smm, 5, 120), vfl: zbNum(k.vfl, 1, 30), bfm: zbNum(k.bfm, 1, 250) },
    tg: { w: zbNum(tg.w, 20, 400), pbf: zbNum(tg.pbf, 2, 75), smm: zbNum(tg.smm, 5, 120), vfl: zbNum(tg.vfl, 1, 30) },
    ch: (Array.isArray(p.ch) ? p.ch : []).slice(0, 5).filter((c) => ['w', 'bfm', 'smm', 'pbf', 'vfl'].includes(c && c.k)).map((c) => ({ k: c.k, d: zbNum(c.d, -60, 60) })).filter((c) => c.d),
    v: v && zbNum(v.lv0, 1, 30) ? { lv0: zbNum(v.lv0, 1, 30), aft: zbNum(v.aft, 1, 30) || zbNum(v.lv0, 1, 30), s0: zbNum(v.s0, 1, 30) || 8, s1: zbNum(v.s1, 1, 30) || 8 } : null,
    tx: { seg, sum: zbStr(tx.sum, 400) }, goal: zbStr(p.goal, 10), wk: zbNum(p.wk, 1, 60), next: nx };
}
handle = ((f) => function (p) {
  if (p && p.t === 'zbody') { const z = zbClean(p); if (z) { S.zbody = (S.zbody || []).filter((x) => x.id !== z.id).concat([z]).slice(-12); S.zbNew = 1; notify('وصلك «زنها بودي» من ' + (S.dname || 'أخصائيك'), 'شوف شكل جسمك الآن والمستهدف'); } return true; }
  return f.apply(this, arguments);
})(handle);
function zbLast() { const L = S.zbody || []; return L[L.length - 1] || null; }
function zbD(iso) { try { return new Date(iso + 'T12:00').toLocaleDateString('ar', { day: 'numeric', month: 'long' }); } catch (e) { return iso; } }
function zbF(x) { return x == null ? '—' : String(Math.round(x * 10) / 10); }
const ZB_CH = { w: ['الوزن', 'كجم', -1], bfm: ['الدهون', 'كجم', -1], smm: ['العضل', 'كجم', 1], pbf: ['نسبة الدهون', '%', -1], vfl: ['الحشوية', 'مستوى', -1] };
function zbCard() {
  const z = zbLast(); if (!z) return '';
  return '<section class="card zbc' + (S.zbNew ? ' new' : '') + '"><div class="zbch"><div><b>🧍 زنها بودي</b><small>من أخصائيك • ' + zbD(z.d) + '</small></div><button class="btn sm" data-act="zbOpen">' + (S.zbNew ? 'شوف الجديد' : 'افتح') + '</button></div>'
    + '<button class="zbcm" data-act="zbOpen" aria-label="افتح زنها بودي">' + ZB.fig2d(z.fig, { mode: 'pair' }) + '</button>'
    + '<div class="zbk4">' + [['w', 'الوزن', 'كجم'], ['pbf', 'الدهون', '%'], ['smm', 'العضل', 'كجم'], ['vfl', 'الحشوية', '']].filter((q) => z.k[q[0]] != null).map((q) => '<div><b>' + zbF(z.k[q[0]]) + '<small>' + q[2] + '</small></b><small>' + q[1] + (z.tg[q[0]] != null && z.tg[q[0]] !== z.k[q[0]] ? ' ← ' + zbF(z.tg[q[0]]) : '') + '</small></div>').join('') + '</div></section>';
}
function zbSheet() {
  const z = zbLast(); if (!z) return ['زنها بودي', '<p class="dim">لسه مفيش تحليل من أخصائيك.</p>'];
  ZB.cfg['cli-body'] = { kind: 'body', cfg: { fig: z.fig, mode: ZBU.fm, layer: 'b', pal: 'state', sel: ZBU.sel, onPick: zbPick } };
  const b = (v, l) => '<button data-act="zbFm" data-v="' + v + '" aria-pressed="' + (ZBU.fm === v) + '">' + l + '</button>';
  const ch = z.ch.map((c) => { const m = ZB_CH[c.k], good = c.d * m[2] > 0; return '<li class="' + (good ? 'g' : '') + '">' + m[0] + ' ' + (c.d > 0 ? 'زاد' : 'نزل') + ' <b>' + zbF(Math.abs(c.d)) + ' ' + m[1] + '</b>' + (good ? ' 👏' : '') + '</li>'; }).join('');
  let vh = '';
  if (z.v) {
    ZB.cfg['cli-visc'] = { kind: 'visc', cfg: { sex: (z.fig || {}).sex, lv: ZBU.vA ? z.v.aft : z.v.lv0, sat: ZBU.vA ? z.v.s1 : z.v.s0 } };
    const xc = (on, t, lv, s, l) => '<button class="zbxc' + (on ? ' on' : '') + '" data-act="zbVA" data-v="' + (t === 'now' ? 0 : 1) + '" aria-pressed="' + on + '">' + ZB.xs(lv, s, false, 'c' + t) + '<b>' + l + ': مستوى ' + zbF(lv) + '</b></button>';
    vh = '<h3 class="zbh3">الدهون اللي حوالين أعضائك</h3><p class="dim">دي الدهون الحشوية. الأعضاء نفسها ثابتة، والدهون هي اللي بتقل مع الخطة.</p><div class="zbv3">' + ZB.slot('cli-visc', 'visc', ZB.cfg['cli-visc'].cfg) + '</div>'
      + '<div class="zbxcs">' + xc(!ZBU.vA, 'now', z.v.lv0, z.v.s0, 'الآن') + xc(!!ZBU.vA, 'aft', z.v.aft, z.v.s1, 'هدفنا') + '</div>';
  }
  const kp = [['w', 'الوزن', 'كجم'], ['pbf', 'نسبة الدهون', '%'], ['smm', 'العضل', 'كجم'], ['vfl', 'الحشوية', '']].filter((q) => z.k[q[0]] != null).map((q) => '<div><small>' + q[1] + '</small><b>' + zbF(z.k[q[0]]) + '<small>' + q[2] + '</small></b>' + (z.tg[q[0]] != null ? '<i>هدفنا ' + zbF(z.tg[q[0]]) + '</i>' : '') + '</div>').join('');
  const body = '<div class="zbseg" role="group" aria-label="الشكل">' + b('pair', 'الآن والمستهدف') + b('now', 'الآن') + b('ideal', 'المستهدف') + '</div>'
    + '<div class="zbcv">' + ZB.slot('cli-body', 'body', ZB.cfg['cli-body'].cfg) + (ZBU.fm === 'pair' ? '<span class="zbtl r">الآن</span><span class="zbtl l">المستهدف</span>' : '') + '</div><small class="zbcr" dir="auto">' + ZB.CREDIT + '</small>'
    + '<div class="zbleg"><span style="--c:' + ZB.COL.lo + '">محتاج تقوية</span><span style="--c:' + ZB.COL.ok + '">كويس</span><span style="--c:' + ZB.COL.hi + '">أعلى من المعدل</span></div>'
    + '<div class="zbnote" aria-live="polite">' + zbNoteH(z) + '</div>'
    + (z.tx.sum ? '<p class="zbsum">' + esc(z.tx.sum) + '</p>' : '') + '<div class="zbk4 big">' + kp + '</div>' + (ch ? '<ul class="zbchl">' + ch + '</ul>' : '') + vh
    + (z.next ? '<div class="zbnx"><b>📅 القياس الجاي: ' + zbD(z.next) + '</b><p>صايم 3–4 ساعات، وادخل الحمام قبل القياس، ومن غير تمرين أو ساونا في نفس اليوم، وفي نفس التوقيت كل مرة.</p></div>' : '')
    + '<button class="btn" data-act="attInb">' + I('upload') + ' ابعت ورقة InBody لأخصائيك</button>';
  return ['زنها بودي <small class="dim">' + zbD(z.d) + '</small>', body];
}
function zbNoteH(z) { const s = ZBU.sel; return s && z.tx.seg[s] ? '<b>' + ZB.SEGN[s] + '</b><br>' + esc(z.tx.seg[s]) : '<b>اضغط على أي جزء</b> في جسمك عشان تشوف رسالة أخصائيك عنه.'; }
function zbPick(s) { ZBU.sel = s; const n = document.querySelector('.zbsh .zbnote'), z = zbLast(); if (n && z) n.innerHTML = zbNoteH(z); }
sheetHtml = ((f) => function () {
  if (!sheet || sheet.t !== 'zbody') return f.apply(this, arguments);
  const r = zbSheet();
  return '<div class="sheet-bg" data-act="zbClose"></div><div class="sheet zbsh" role="dialog" aria-label="زنها بودي"><div class="grab"></div><div class="sh"><h2>' + r[0] + '</h2><button class="back" data-act="zbClose" aria-label="إغلاق">' + I('x') + '</button></div><div class="sb">' + r[1] + '</div></div>';
})(sheetHtml);
tabFile = ((f) => function () { return f.apply(this, arguments).replace('<h2>ملفي الصحي</h2></div>', '<h2>ملفي الصحي</h2></div>' + zbCard()); })(tabFile);
const zbBan = () => S && S.zbNew && zbLast() ? '<section class="card zbban"><b>🧍 وصلك «زنها بودي» من أخصائيك</b><span class="dim">شكل جسمك الآن، وشكله لما نوصل للهدف.</span><button class="btn sm" data-act="zbOpen">شوفه</button></section>' : '';
tabToday = ((f) => function () { return f.apply(this, arguments).replace('<p class="sync">', zbBan() + '<p class="sync">'); })(tabToday);
tabToday2 = ((f) => function () { return f.apply(this, arguments).replace('<p class="sync">', zbBan() + '<p class="sync">'); })(tabToday2);
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('[data-act^="zb"]'); if (!el || !S) return;
  e.stopImmediatePropagation(); e.preventDefault(); const a = el.dataset.act, v = el.dataset.v;
  if (a === 'zbOpen') { S.zbNew = 0; save(); ZBU.sel = null; sheet = { t: 'zbody' }; }
  else if (a === 'zbClose') sheet = null;
  else if (a === 'zbFm') ZBU.fm = v;
  else if (a === 'zbVA') ZBU.vA = +v;
  else return;
  render();
}, true);
window.ZBCLI = { last: zbLast, clean: zbClean };
