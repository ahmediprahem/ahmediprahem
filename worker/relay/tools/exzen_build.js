// تصنيفات «زنها» الداخلية لمكتبة التمارين (2.05، المرحلة C) — تُولَّد بقواعد ثابتة مكتوبة هنا، وكلها «غير معتمدة» (v:0) حتى يراجعها المالك.
// لا تُنسب إلى wger. المدخل: صفوف ex_lib (من D1 الإنتاج أو ملف). المخرج: worker/relay/exzen.json (يُضمَّن في المحطة عند البناء).
// الاستعمال: CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… node worker/relay/tools/exzen_build.js   أو   node worker/relay/tools/exzen_build.js rows.json
// المراجعة: ملف worker/relay/exzen_review.json (اختياري) { "<xid>": { "v":1, "lvl":"…", "ar":"…", … } } يطغى على المولَّد ويُعلّم «معتمد».
'use strict';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'exzen.json'), AR = require('../exzen_ar.json');
let REV = {}; try { REV = require('../exzen_review.json'); } catch (e) { }
let FX = {}; try { FX = require('../exfacts.json').x || {}; } catch (e) { }      // 2.06: حقائق free-exercise-db للتمارين المطابقة (tools/exfacts_fedb.js)
const FX_GYM = new Set(['barbell', 'cable', 'machine', 'e-z curl bar']), LVN = { beg: 1, int: 2, adv: 3 }, LVA = { beg: 'مبتدئ', int: 'متوسط', adv: 'متقدم' };
function applyFacts(c, fx) {      // الحقائق تطغى على التقدير بالقواعد حيث وُجدت، وتُذكر في «لماذا هذا المستوى؟»
  if (fx.l && fx.l !== c.lvl) { c.f = c.f.concat(['free-exercise-db يصنّفه «' + LVA[fx.l] + '» (تقدير القواعد كان «' + LVA[c.lvl] + '»)']); c.lvl = fx.l; c.sc = LVN[fx.l]; } else if (fx.l) c.f = c.f.concat(['يوافقه free-exercise-db']);
  if (FX_GYM.has(fx.eq)) { c.place = c.place.filter((p) => p !== 'home'); if (!c.place.includes('gym')) c.place.push('gym'); c.eq = c.eq.filter((e) => e !== 'noeq'); if ((fx.eq === 'cable' || fx.eq === 'machine') && !c.eq.includes('machines')) c.eq.push('machines'); }
  if ((fx.eq === 'dumbbell' || fx.eq === 'kettlebells') && !c.eq.includes('dumbbells')) c.eq.push('dumbbells'); if (fx.eq === 'bands' && !c.eq.includes('bands')) c.eq.push('bands');
  c.fo = fx.fo; c.mc = fx.mc; c.fx = 1; c.pop = ['general'].concat(c.place.includes('home') ? ['home'] : [], c.lvl === 'beg' ? ['beginners'] : []);
}
// عضلات wger (المعرّفات كما في /api/v2/muscle/ في 2026-12-04) ← مجموعات زنها العشر
const MG = { 4: 'chest', 3: 'chest', 12: 'back', 9: 'back', 2: 'shoulders', 1: 'biceps', 13: 'biceps', 5: 'triceps', 10: 'quads', 11: 'hamstrings', 8: 'glutes', 7: 'calves', 15: 'calves', 6: 'core', 14: 'core' };
const CATG = { Abs: 'core', Chest: 'chest', Back: 'back', Shoulders: 'shoulders', Calves: 'calves' };
// المعدات (/api/v2/equipment/): 1 بار، 2 بار متعرّج، 3 دمبل، 4 حصيرة، 5 كرة سويسرية، 6 عقلة، 7 بلا أدوات، 8 بنش، 9 بنش مائل، 10 كيتل بيل، 11 شريط مقاومة، 12 كابل
const HOME_EQ = new Set([3, 4, 5, 7, 10, 11]), GYM_EQ = new Set([1, 2, 6, 8, 9, 12]);
const has = (re, s) => re.test(s);
// نمط الحركة (للبدائل): البديل من نفس النمط فقط، ثم نفس المجموعة العضلية إن لم يكن للتمرين نمط معروف
const FAM = [['stretch', /stretch|pose|pigeon/], ['roll', /foam|roller|blackroll/], ['wrist', /wrist|forearm|grip|muñeca/], ['squat', /squat|leg press|hack|wall sit/], ['lunge', /lunge|split squat|step-?up|bulgarian/], ['hinge', /deadlift|good morning|romanian|rdl|swing|hip hinge/], ['bridge', /bridge|hip thrust|glute (kick|press|extension)|donkey|kickback/],
  ['pushup', /push-?ups?|press-?ups?|pushup|dips?\b/], ['hpress', /bench press|chest press|floor press|benchpress|hex press|incline (bench )?press|decline.*press|smith press|slight incline/], ['vpress', /shoulder press|military|overhead (barbell )?press|push press|pike|handstand|arnold/],
  ['row', /\brow|rowing|remo|face pull/], ['vpull', /pull-?ups?|chin|pulldown|pull down|lat pull/], ['fly', /fly|crossover|cross-over|butterfly|pec deck|crossess/], ['raise', /lateral raise|front raise|rear delt|y raise|shoulder raise/],
  ['curl', /curl(?!.*leg)|hammer/], ['ext', /tricep|skull|pushdown|kickbacks? *$|tate/], ['legcurl', /leg curl|nordic|hamstring curl/], ['legext', /leg extension|terminal knee/], ['calf', /calf/],
  ['plank', /plank|hollow|bird dog|dead bug|pallof/], ['crunch', /crunch|sit.?up|leg raise|knee raise|knee tuck|ab wheel|rollout|twist|side bend|v-up/], ['cardio', /cardio|jumping jack|high knee|step jack|marching|jumps|burpee/]];
const famOf = (s) => { const m = FAM.find((x) => x[1].test(s)); return m ? m[0] : ''; };
function classify(r) {
  const n = String(r.name_en || ''), s = n.toLowerCase(), eq = JSON.parse(r.equip || '[]').map((e) => e.id), mu = JSON.parse(r.muscles || '[]'), mu2 = JSON.parse(r.muscles2 || '[]'), f = [];
  const machine = eq.includes(12) || has(/machine|smith|leg press|hackenschmidt|hammerstrength|multi press|maquina|pulldown|pull down|cable|pulley|captain'?s chair/, s);
  const trx = has(/trx|rings|suspended/, s), roller = has(/foam roll|blackroll/, s);
  // المجموعة العضلية: العضلات الأساسية أولاً، ثم التصنيف
  let grp = [...new Set(mu.map((m) => MG[m.id]).filter(Boolean))]; if (!grp.length && CATG[r.cat]) grp = [CATG[r.cat]]; if (!grp.length && r.cat === 'Legs') grp = ['quads']; if (!grp.length && r.cat === 'Arms') grp = has(/tricep|dip|pushdown|skull/, s) ? ['triceps'] : has(/curl|bicep/, s) ? ['biceps'] : [];
  // المعدات بلغة زنها
  const tags = []; if (!eq.length || eq.every((e) => e === 7 || e === 4)) { if (!machine && !trx && !roller) tags.push('noeq'); }
  if (eq.includes(11) || has(/band|rubber/, s)) tags.push('bands'); if (eq.includes(3) || eq.includes(10)) tags.push('dumbbells'); if (machine) tags.push('machines');
  // المكان
  const place = []; const gymOnly = machine || trx || eq.some((e) => GYM_EQ.has(e)) || has(/barbell|t-bar|treadmill|stationary bike|box squat|wall ball|medicine ball/, s);
  if (!gymOnly) place.push('home'); if (gymOnly || eq.some((e) => e === 3 || e === 10)) place.push('gym');
  if (!eq.some((e) => e !== 7) && has(/jog|run|sprint|walk|hike|high knee|jumping jack|step jack|lunges walking|stair/, s)) place.push('outdoor');
  // نوع الحركة
  const type = []; if (r.cat === 'Cardio' || has(/cardio|jumping jack|high knee|jumps|treadmill|bike|step jack|marching|burpee/, s)) type.push('cardio');
  if (has(/stretch|child'?s pose|pigeon/, s)) type.push('flex'); if (has(/mobility|circles|rotation|rocks|roll\b|crossover|head turn|head tilt|ankle|wrist rock|foam roll|blackroll/, s)) type.push('mobility');
  if (has(/single[- ]leg|one[- ]leg|pistol|arabesque|bird dog|balance|bulgarian|step-up|holds?\b.*single|soft-landing/, s)) type.push('balance');
  if (has(/kettlebell swing|swing|clean|snatch|thruster|devil|wall ball|carry|farmer|burpee|turkish|step-up|lunge|squat to|medicine ball|push press/, s)) type.push('func');
  if (!type.length || (!type.includes('flex') && !type.includes('mobility') && !type.includes('cardio'))) type.unshift('strength');
  // المستوى: مجموع عوامل ظاهرة (التعقيد، التوازن، القوة، التنسيق، المعدات، قابلية التعديل، التحكم)
  let sc = 1;
  if (has(/snatch|clean|jerk|devil|push press|explosive|clap/, s)) { sc += 2; f.push('حركة انفجارية/أولمبية تتطلب تنسيقاً'); }
  if (has(/pistol|handstand|planche|muscle.?up|dragon|l-sit|front lever|one[- ]arm push|finger pushup|nordic|tuck planche|russian push/, s)) { sc += 2; f.push('قوة نسبية عالية وتحكم'); }
  if (eq.includes(1) || eq.includes(2)) { sc += 1; f.push('بار حر يحتاج تقنية'); }
  if (/deadlift|squat|good morning|rack/.test(s) && (eq.includes(1) || eq.includes(2))) { sc += 1; f.push('رفعة مركّبة بحمل على العمود الفقري'); }
  if (type.includes('balance')) { sc += 1; f.push('متطلبات توازن'); }
  if (has(/pull-?ups?|chin up|dips|hanging|leg raises pull|toes to bar|sloper|axe hold/, s) && !has(/assisted|floor dips|band/, s)) { sc += 1; f.push('يرفع وزن الجسم كاملاً'); }
  if (machine) { sc -= 1; f.push('جهاز يوجّه المسار'); }
  if (has(/assisted|wall|knee|kneeling|incline push|chair|seated|stretch|foam|roll|circles|tilt|turn|march|step jack|slow squat|box squat|bridge/, s)) { sc -= 1; f.push('سهل التعديل/مدعوم'); }
  const lvl = sc <= 1 ? 'beg' : sc === 2 ? 'int' : 'adv';
  // الفئات: لا تصنيفات طبية أو تأهيلية؛ فقط ما يُستنتج من المكان والمستوى
  const pop = ['general']; if (place.includes('home')) pop.push('home'); if (lvl === 'beg') pop.push('beginners');
  return { grp, eq: tags, place, type: [...new Set(type)], lvl, sc, f, pop };
}
function build(rows) {
  const Z = {}, byG = {}, by = {};
  rows.forEach((r) => { const c = classify(r); if (FX[r.xid]) applyFacts(c, FX[r.xid]); c.img = r.nimg > 0 ? 1 : 0; c.vg = r.vgroup || ''; c.fam = famOf(String(r.name_en || '').toLowerCase()); Z[r.xid] = c; by[r.xid] = r; (c.grp[0] ? [c.grp[0]] : []).forEach((g) => { (byG[g] = byG[g] || []).push(r.xid); }); });
  // البدائل: نفس المجموعة الأساسية ومكان مشترك؛ الأسهل بمستوى أقل والأصعب بأعلى؛ الأولوية لنفس variation_group ثم ما له صورة
  Object.keys(Z).forEach((id) => {
    const c = Z[id], cand = (c.fam ? Object.keys(Z).map(Number).filter((x) => Z[x].fam === c.fam) : (byG[c.grp[0]] || [])).filter((x) => String(x) !== id && Z[x].place.some((p) => c.place.includes(p)) && (!c.fam || Z[x].grp.some((g) => c.grp.includes(g)) || !c.grp.length));
    const rank = (x) => (Z[x].vg && Z[x].vg === c.vg ? 0 : 2) + (Z[x].img ? 0 : 1);
    const pick = (fn) => cand.filter(fn).sort((a, b) => rank(a) - rank(b) || Math.abs(Z[a].sc - c.sc) - Math.abs(Z[b].sc - c.sc) || a - b).slice(0, 3).map(Number);
    c.easy = pick((x) => Z[x].sc < c.sc); c.hard = pick((x) => Z[x].sc > c.sc);
  });
  const out = { _v: 1, _note: 'تصنيفات زنها الداخلية (ليست من wger). v:0 = غير معتمد (مولّد بقواعد exzen_build.js)، v:1 = راجعه المالك.', at: new Date().toISOString().slice(0, 10), x: {} };
  Object.keys(Z).forEach((id) => { const c = Z[id], o = { g: c.grp, e: c.eq, p: c.place, t: c.type, l: c.lvl, f: c.f, pp: c.pop, ez: c.easy, hd: c.hard, v: 0 }; if (c.fx) { o.fx = 1; if (c.fo) o.fo = c.fo; if (c.mc) o.mc = c.mc; } if (AR[id]) o.ar = AR[id]; if (REV[id]) Object.assign(o, REV[id], { v: 1 }); out.x[id] = o; });
  return out;
}
module.exports = { classify, build };
if (require.main === module) (async () => {
  let rows;
  if (process.argv[2]) rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  else { const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/d1/database/4c13ab05-c7bc-4301-923e-fbce2a7ef477/query`, { method: 'POST', headers: { authorization: 'Bearer ' + process.env.CLOUDFLARE_API_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ sql: "SELECT xid, name_en, cat, muscles, muscles2, equip, vgroup, nimg, nvid FROM ex_lib WHERE src = 'wger' AND st = 'ok' ORDER BY xid" }) }); rows = (await r.json()).result[0].results; }
  if (rows.result) rows = rows.result[0].results;
  const out = build(rows); fs.writeFileSync(OUT, JSON.stringify(out)); const L = { beg: 0, int: 0, adv: 0 }; Object.values(out.x).forEach((o) => L[o.l]++);
  console.log('exzen.json:', Object.keys(out.x).length, 'تمريناً | بالعربية', Object.values(out.x).filter((o) => o.ar).length, '| المستويات', JSON.stringify(L), '| الحجم', Math.round(fs.statSync(OUT).size / 1024), 'ك.ب');
})();
