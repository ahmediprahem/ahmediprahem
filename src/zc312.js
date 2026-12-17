// 3.12 «🩺 زنها كلينك» + المرجع الموسع V3 (cr300 · 60 حالة)
// يربط cr300 بصفحة زنها كلينك: تبويب «المرجع الموسع» وزرار من كل ملخص للبطاقة الموسعة.
// المحتوى مقفول (CR300_REF_OK = false) لحد اعتماد المالك ومراجعة إكلينيكية موثّقة — لا تغيّر البوابة هنا.
var ZC_V3 = { dm2: 't2', ir: 'ir', thy: 'thy', htn: 'bp', lip: 'ldl', cvd: 'cad', ckd: 'ckd', gout: 'gout', masld: 'liver', ibs: 'ibs', celiac: 'cel', ida: 'iron', pcos: 'pcos' };
function zcV3On() { return typeof cr300Ready === 'function' && cr300Ready(); }
function zcV3Ctx() { return zcClient() || { code: '', conditions: [], allergens: [] }; }
function zcV3Tabs() {
  var t = S.zcTab === 'v3';
  return '<div class="zctabs" role="tablist" aria-label="أقسام زنها كلينك">'
    + '<button type="button" role="tab" class="zctab' + (t ? '' : ' on') + '" aria-selected="' + !t + '" data-a="zcTab" data-v="">الملخص السريع <small>' + ZC_REF.length + '</small></button>'
    + '<button type="button" role="tab" class="zctab' + (t ? ' on' : '') + '" aria-selected="' + t + '" data-a="zcTab" data-v="v3">المرجع الموسع <small>' + (typeof cr300DB !== 'undefined' ? cr300DB.length : 0) + '</small>' + (zcV3On() ? '' : '<em>مسودة</em>') + '</button></div>';
}
function zcV3Locked() {
  var n = typeof cr300DB !== 'undefined' ? cr300DB.length : 0, p = typeof cr300Pairs !== 'undefined' ? cr300Pairs.length : 0, r = typeof cr300Refs !== 'undefined' ? Object.keys(cr300Refs).length : 0;
  return '<div class="zcv3lock"><span class="zclogo" aria-hidden="true">🔒</span><div><h3>المرجع الموسع · مسودة للمراجعة الإكلينيكية</h3>'
    + '<p>' + n + ' حالة للبالغين، ' + p + ' تداخل موثّق بين الحالات، و' + r + ' مرجع علمي. لكل حالة: التعريف والأسباب، قرار البداية، أسئلة الكشف، مثال محسوب لتوزيع الماكروز، سيناريوهات «لو حصل كده أعمل إيه»، والمتابعة.</p>'
    + '<p class="small">بيتفعّل بعد اعتماد المالك ومراجعة إكلينيكية موثّقة لكل البطاقات. لحد كده استخدم «الملخص السريع».</p></div></div>';
}
function zcV3View() {
  if (!zcV3On()) return zcV3Locked();
  var c = zcV3Ctx();
  if (cr300State.client !== c) cr300State = { client: c, id: S.zcV3 || '', q: '' };
  return '<div id="cr300mount" class="zcv3">' + cr300View(c, cr300State) + '</div>';
}
function zcV3Btn(e) {
  var id = e && ZC_V3[e.id];
  return id && zcV3On() && cr300Get(id) ? '<button type="button" class="zcv3go" data-a="zcV3" data-v="' + id + '">البطاقة الموسعة: حسابات وحالة محلولة ومراجع ‹</button>' : '';
}
function zcV3Act(id, pin) {
  var root = document.getElementById('cr300mount'), c = cr300State.client;
  if (!root || !zcV3On() || (id && !cr300Get(id))) return;
  cr300State.id = id; S.zcV3 = id;
  if (pin && id) {
    var k = zcClient(); if (!k) { toast('افتح زنها كلينك من ملف عميل علشان تضيف للمراجعة'); return; }
    k.cref = k.cref || { v: 1, pins: [] }; var p = k.cref.pins || []; k.cref.pins = p.indexOf(id) < 0 ? p.concat(id) : p.filter(function (i) { return i !== id; }); persist(k);
  }
  root.innerHTML = cr300View(c, cr300State);
  var b = root.querySelector('.cr300body'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
}
if (typeof A !== 'undefined' && A.cr300Open) {
  A.cr300Open = (function (f) { return function (id) { if (S.view === 'zc') return zcV3Act(id || '', false); return f.apply(this, arguments); }; })(A.cr300Open);
  A.cr300Pin = (function (f) { return function (id) { if (S.view === 'zc') return zcV3Act(id, true); return f.apply(this, arguments); }; })(A.cr300Pin);
}
A.zcOpen = (function (f) { return function (v) { if (v) S.zcTab = ''; return f.apply(this, arguments); }; })(A.zcOpen);
A.zcTab = function (v) { S.zcTab = v === 'v3' ? 'v3' : ''; render(); window.scrollTo(0, 0); };
A.zcV3 = function (id) { if (S.view !== 'zc') { S.zcC = S.cur || ''; S.view = 'zc'; S.cur = null; } S.zcTab = 'v3'; S.zcV3 = id || ''; cr300State = {}; render(); window.scrollTo(0, 0); };
zcPage = (function (f) { return function () {
  var h = f.apply(this, arguments);
  h = h.replace('<div class="zclay', zcV3Tabs() + '<div class="zclay');
  if (S.zcTab === 'v3') h = h.replace('<div class="zcpage">', '<div class="zcpage v3">').replace(/<div class="zclay[\s\S]*$/, '<div class="zcv3wrap">' + zcV3View() + '</div></div>');
  return h;
}; })(zcPage);
zcFull = (function (f) { return function (e) { var b = zcV3Btn(e); return b ? f.apply(this, arguments).replace('<div class="zcsec zcgoal">', '<div class="zcv3row">' + b + '</div><div class="zcsec zcgoal">') : f.apply(this, arguments); }; })(zcFull);
if (window.DPApp) window.DPApp.ZC.v3 = { map: ZC_V3, ready: zcV3On };
