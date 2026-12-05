// ================= 2.29 «زنها»: أدوات اللحظة الصعبة (طلب المالك 2026-12-05)
// 1) «اسأل عن وجبتك» بطبقات: بدائل الخطة المعتمدة (محلياً) ← ردود أخصائيك (بنك ردوده) ← المساعد الذكي (عدة نماذج على المحطة) ← سؤال أخصائيك مباشرة.
//    العميل لا يرى أي نموذج أجاب؛ يرى المصدر بلغة يفهمها: «من خطتك» أو «رد أخصائيك» أو «اقتراح المساعد».
// 2) «شبعك بعد الوجبة»: لمسة بعد كل وجبة (لسه جعان / مظبوط / تقيلة) تصل الأخصائي فيعرف أي وجبة حصتها مش مناسبة.
// 3) «موجة الاشتهاء»: الرغبة تعلو ثم تهدأ خلال دقائق — مؤقّت 10 دقائق بموجة ونصائح سلوكية بسيطة، والنتيجة تصل الأخصائي.
// 4) «الميزان الهادي»: الاتجاه الحقيقي (متوسط متحرك) بجانب رقم اليوم، ولو الرقم طلع: سبب مؤقت محتمل بلمسة يصل الأخصائي.
// 5) «أسئلتي للزيارة»: يجمع أسئلته طول الأسبوع على بطاقة الموعد فتصل أخصائيه قبل الزيارة.
// كله يُرسل مع «تسجيل اليوم» الموجود (L.hg وL.cr وL.qa وL.wr ← ex) أو برسالة vq؛ ولا بيانات شخصية للمحطة.
const Z9 = { mq: null };
const z9n = (s) => String(s || '').replace(/[ً-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
const z9w = (s) => z9n(s).split(/[^؀-ۿa-zA-Z0-9]+/).map((w) => w.replace(/^(وال|بال|كال|فال|لل|ال)/, '')).filter((w) => w.length >= 3);
function z9Alts(l) { const no = foodsOf('no'); return (l[3] || []).filter((a) => !no.includes(a[0])); }
function z9Slot(si) { try { return dayPlan(TODAY).slots[si]; } catch (e) { return null; } }
// ---- طبقة 0: ردود الأخصائي (بنك ردوده يصل برسالة faq)
function z9Faq(q) {
  const W = z9w(q); if (!W.length) return null; let best = null, sc = 0;
  (S.faq || []).forEach((f) => { const F = z9w(f.q), hit = W.filter((w) => F.some((x) => x.indexOf(w) >= 0 || w.indexOf(x) >= 0)).length, s = hit / Math.max(2, Math.min(W.length, F.length)); if (hit >= 2 && s > sc) { sc = s; best = f; } });
  return sc >= 0.6 ? best : null;
}
// ---- طبقة 1: بدائل الخطة (معتمدة من الأخصائي بنفس الحصة)
function z9Match(si, want) {
  const s = z9Slot(si); if (!s) return null; const W = z9w(want); if (!W.length) return null;
  for (let li = 0; li < s.lines.length; li++) { const l = s.lines[li]; for (const a of z9Alts(l)) { const A = z9w(a[0] + ' ' + a[1]); if (W.some((w) => A.some((x) => x.indexOf(w) >= 0))) return { li, l, a }; } }
  return null;
}
function z9Log(q, src, si) { const L = dl(TODAY), s = z9Slot(si); L.qa = (L.qa || []).concat([{ q: String(q).slice(0, 200), m: s ? s.name : '', src, at: now() }]).slice(-12); queueLog(dkey(new Date())); save(); }
function z9Ctx(si) {
  const s = z9Slot(si); return { meal: s ? s.name : '', lines: s ? s.lines.map((l) => ({ t: lineT(l), alts: z9Alts(l).map((a) => a[1]).slice(0, 8) })) : [], no: foodsOf('no').slice(0, 20), faq: (S.faq || []).slice(0, 8) };
}
async function z9Ask(q, kind) {
  const M = Z9.mq; if (!M) return; const si = M.si; q = String(q || '').trim(); if (q.length < 2) { toast('اكتب سؤالك الأول'); return; }
  M.q = q; M.res = null;
  if (kind === 'instead') {                                     // «ينفع آخد ده بدل ده؟»: البدائل المعتمدة أولاً
    const m = z9Match(si, M.want || q); if (m) { M.res = { src: 'plan', verdict: 'yes', answer: 'أيوه ينفع ✓ «' + m.a[1] + '» بديل معتمد في خطتك مكان «' + lineT(m.l) + '» وبنفس الحصة.', apply: [{ li: m.li, t: m.a[1] }] }; z9Log(q, 'plan', si); render(); return; }
  }
  const f = z9Faq(q); if (f) { M.res = { src: 'faq', answer: f.a, fq: f.q }; z9Log(q, 'faq', si); render(); return; }
  M.busy = 1; render();
  try {
    const r = typeof aiCall === 'function' ? await aiCall({ mode: 'mealqa', q, ctx: z9Ctx(si) }) : null; if (!r || !r.ok) throw new Error('x');
    const s = z9Slot(si), apply = [];
    (r.swaps || []).forEach((x) => { const m = z9Match(si, x.to); if (m && !apply.some((y) => y.li === m.li)) apply.push({ li: m.li, t: m.a[1] }); });
    M.res = { src: r.ask ? 'dr' : 'ai', verdict: r.verdict, answer: r.answer, swaps: r.swaps || [], apply, meal: s ? s.name : '' }; z9Log(q, r.ask ? 'dr' : 'ai', si);
  } catch (e) { M.res = { src: 'off' }; z9Log(q, 'off', si); }      // كل الطبقات تعذّرت: بدائل الخطة + «ابعتها لأخصائيك» (بلا رسالة عن نموذج أو عطل)
  M.busy = 0; if (sheet && sheet.t === 'z9q') render();
}
function z9AltsHtml(si) {
  const s = z9Slot(si); if (!s) return ''; const rows = s.lines.map((l, li) => { const a = z9Alts(l).slice(0, 4); return a.length ? '<div class="z9alt"><b>' + esc(lineT(l)) + '</b><div class="chips">' + a.map((x) => '<button class="chip" data-act="z9Apply" data-v="' + li + '" data-t="' + esc(x[1]) + '">' + I('swap') + ' ' + esc(x[1]) + '</button>').join('') + '</div></div>' : ''; }).join('');
  return rows ? '<div class="z9alts"><p class="z9src plan">✓ من خطتك — بدائل اعتمدها أخصائيك بنفس الحصة. المس أي بديل يطبّقه على النهارده.</p>' + rows + '</div>' : '<p class="dim">مفيش بدائل مكتوبة في خطتك للوجبة دي — اسأل تحت وهنساعدك.</p>';
}
function z9Same(si) {      // «بديل بنفس السعرات»: وجبة بديلة كاملة من البدائل المعتمدة (أول بديل لكل صنف)
  const s = z9Slot(si); if (!s) return ''; let ch = 0; const rows = s.lines.map((l) => { const a = z9Alts(l)[0]; if (a) ch++; return '<li>' + (a ? '<b>' + esc(a[1]) + '</b> <small class="dim">بدل ' + esc(lineT(l)) + '</small>' : esc(lineT(l))) + '</li>'; }).join('');
  return ch ? '<div class="z9ans"><p class="z9src plan">✓ من خطتك — نفس الحصص، فنفس السعرات تقريباً</p><ul class="plist">' + rows + '</ul><button class="btn sec full" data-act="z9ApplyAll">' + I('swap') + ' طبّق الوجبة البديلة النهارده</button></div>' : '<p class="dim">مفيش بدائل معتمدة كفاية لوجبة كاملة؛ اسأل المساعد تحت.</p>';
}
function z9Sheet() {
  const M = Z9.mq, s = z9Slot(M.si); if (!s) return ['اسأل عن وجبتك', ''];
  const comp = '<div class="z9comp"><small class="dim">مكوّنات ' + esc(s.name) + ' في خطتك</small><ul>' + s.lines.map((l) => '<li>' + esc(lineT(l)) + '</li>').join('') + '</ul></div>';
  const tabs = [['swap', 'أبدّل إيه بإيه؟'], ['same', 'بديل بنفس السعرات'], ['instead', 'ينفع آخد ده بدل ده؟'], ['free', 'سؤال تاني']];
  let body = '<div class="chips z9tabs" role="tablist">' + tabs.map((t) => '<button class="chip' + (M.k === t[0] ? ' on' : '') + '" role="tab" aria-selected="' + (M.k === t[0]) + '" data-act="z9K" data-v="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
  if (M.k === 'swap') body += z9AltsHtml(M.si);
  else if (M.k === 'same') body += z9Same(M.si);
  else if (M.k === 'instead') body += '<label class="dim" for="z9W">عايز تاخد إيه؟</label><input class="inp" id="z9W" maxlength="80" placeholder="مثال: بطاطس، عيش سن، تونة" value="' + esc(M.want || '') + '"><button class="btn full" data-act="z9Go" data-v="instead">شوف ينفع ولا لأ</button>';
  else body += ((S.faq || []).length ? '<div class="z9faq"><small class="dim">أسئلة جاوب عليها أخصائيك</small><div class="chips">' + S.faq.slice(0, 6).map((f, i) => '<button class="chip" data-act="z9Fq" data-v="' + i + '">' + esc(f.q) + '</button>').join('') + '</div></div>' : '')
    + '<label class="dim" for="z9Q">اسأل أي سؤال عن الوجبة دي</label><textarea class="inp" id="z9Q" rows="2" maxlength="300" placeholder="مثال: ينفع آكلها بعد التمرين؟ أو أقسمها على مرتين؟">' + esc(M.q || '') + '</textarea><button class="btn full" data-act="z9Go" data-v="free">اسأل</button>';
  if (M.busy) body += '<div class="aiload" role="status"><span class="aispin" aria-hidden="true"></span><b>بنفكّر في وجبتك…</b></div>';
  else if (M.res) body += z9Res(M);
  return ['💬 اسأل عن ' + esc(s.name), comp + body];
}
function z9Res(M) {
  const r = M.res, V2 = { yes: '✓ ينفع', no: '✕ مش أحسن اختيار', swap: '⇄ بديل مقترح', info: 'ℹ️' };
  if (r.src === 'off') return '<div class="z9ans" role="status"><p>خليني أوصّل سؤالك لأخصائيك يرد عليك بنفسه، ولحد ما يرد دي البدائل المعتمدة في خطتك:</p>' + z9AltsHtml(M.si) + '<button class="btn full" data-act="z9Dr">' + I('msg') + ' ابعت السؤال لأخصائيك</button></div>';
  const src = r.src === 'plan' ? '<p class="z9src plan">✓ من خطتك (معتمد من أخصائيك)</p>' : r.src === 'faq' ? '<p class="z9src faq">👩‍⚕️ رد أخصائيك' + (r.fq ? ' على «' + esc(r.fq) + '»' : '') + '</p>' : r.src === 'dr' ? '<p class="z9src faq">👩‍⚕️ السؤال ده أخصائيك هو الأنسب يرد عليه</p>' : '<p class="z9src ai">✨ اقتراح المساعد — مبني على خطتك</p>';
  return '<div class="z9ans" role="status" aria-live="polite">' + src + (r.verdict && r.src !== 'faq' && V2[r.verdict] ? '<b class="z9v ' + r.verdict + '">' + V2[r.verdict] + '</b>' : '') + '<p>' + esc(r.answer) + '</p>'
    + ((r.swaps || []).length ? '<ul class="plist">' + r.swaps.map((x) => '<li>' + (x.from ? esc(x.from) + ' ← ' : '') + '<b>' + esc(x.to) + '</b>' + (x.amount ? ' (' + esc(x.amount) + ')' : '') + '</li>').join('') + '</ul>' : '')
    + (r.apply || []).map((x) => '<button class="btn sec full" data-act="z9Apply" data-v="' + x.li + '" data-t="' + esc(x.t) + '">' + I('swap') + ' طبّق «' + esc(x.t) + '» النهارده</button>').join('')
    + (r.src === 'ai' ? '<p class="aiest">اقتراح عام مبني على خطتك؛ لو عندك حالة صحية خاصة اسأل أخصائيك.</p>' : '')
    + (r.src !== 'plan' ? '<button class="btn sec full" data-act="z9Dr">' + I('msg') + ' اسأل أخصائيك كمان</button>' : '') + '</div>';
}
// ---- 2) شبعك بعد الوجبة
const Z9HG = [['1', '😋', 'لسه جعان'], ['2', '🙂', 'مظبوط'], ['3', '😮‍💨', 'تقيلة عليا']];
function z9HgRow(si) {
  const L = dl(TODAY), v = (L.hg || {})[si];
  return '<div class="z9hg" role="group" aria-label="حسّيت بإيه بعد الوجبة؟"><small>حسّيت بإيه بعدها؟</small>' + Z9HG.map((h) => '<button class="chip' + (v === h[0] ? ' on' : '') + '" aria-pressed="' + (v === h[0]) + '" data-act="z9Hg" data-v="' + si + ':' + h[0] + '">' + h[1] + ' ' + h[2] + '</button>').join('') + '</div>';
}
mealCard = ((f) => function (d, si, s, live) {
  let h = f.apply(this, arguments); if (!live || d !== TODAY) return h;
  const L = dl(d), all = s.lines.length && s.lines.every((l, li) => L.ck[si + '_' + li]);
  h = h.replace(/<div class="macts( t2acts)?">/, (m) => m + '<button class="btn sm sec z9ask" data-act="z9Open" data-v="' + si + '">💬 اسأل عن الوجبة</button>');
  return h;
})(mealCard);
// بطاقة صغيرة فوق وجبات اليوم لآخر وجبة خلصت ولسه ماتقيّمتش (الوجبة المكتملة بتتطوي فمكانها هنا)
function z9HgCard(d) {
  if (d !== TODAY) return ''; const L = dl(d), sl = dayPlan(d).slots; let si = -1;
  sl.forEach((s, i) => { if (s.lines.length && !(L.skip || {})[i] && s.lines.every((l, li) => L.ck[i + '_' + li]) && !(L.hg || {})[i]) si = i; });
  if (si < 0 && V.z9hgLast != null && (L.hg || {})[V.z9hgLast]) si = V.z9hgLast;      // بعد الاختيار تفضل ظاهرة لحد إعادة الفتح
  return si < 0 ? '' : '<section class="card z9hgc"><b>خلّصت ' + esc(sl[si].name) + ' 👏</b>' + z9HgRow(si) + '</section>';
}
planMeals = ((f) => function (d) { return z9HgCard(d) + f.apply(this, arguments); })(planMeals);
// ---- 3) موجة الاشتهاء
const Z9CR = [['sweet', '🍫', 'حاجة حلوة'], ['salty', '🍟', 'مقرمش ومالح'], ['fast', '🍔', 'أكل سريع'], ['drink', '🥤', 'مشروب ساقع'], ['other', '🤍', 'حاجة تانية']];
const Z9TIPS = ['اشرب كوب مية كبير على مهلك', 'قوم اتحرك دقيقتين أو غيّر المكان', 'خد 5 أنفاس عميقة: شهيق 4، زفير 6', 'اغسل سنانك أو امضغ لبان من غير سكر', 'كلّم حد أو ابعت رسالة لصاحبك', 'اسأل نفسك: أنا جعان فعلاً ولا زهقان/متوتر؟'];
const Z9CW = 600000;
function z9Snack() { try { const s = dayPlan(TODAY).slots.find((x) => /سناك|snack|خفيف/i.test(x.name) && x.lines.length); return s ? s.lines.map(lineT).join(' + ') : ''; } catch (e) { return ''; } }
function z9CrSheet() {
  const c = V.z9c || {};
  if (!c.k) return ['🌊 موجة الاشتهاء', '<p class="dim">الرغبة في الأكل بتيجي زي الموجة: تعلى، وبعدين تهدى لوحدها خلال دقايق. نعدّيها سوا؟ نفسك في إيه؟</p><div class="z9cr">' + Z9CR.map((x) => '<button class="opt" data-act="z9Cr" data-v="' + x[0] + '"><span style="font-size:22px">' + x[1] + '</span><span>' + x[2] + '</span></button>').join('') + '</div>'];
  const left = Math.max(0, Z9CW - (now() - c.t0)), p = 1 - left / Z9CW, mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000), K = Z9CR.find((x) => x[0] === c.k) || Z9CR[4];
  if (left > 0) {
    const tip = Z9TIPS[Math.floor((now() - c.t0) / 100000) % Z9TIPS.length], amp = Math.sin(Math.PI * Math.min(1, p * 1.25)), y = 70 - amp * 46;
    const wave = '<svg class="z9wave" viewBox="0 0 300 90" role="img" aria-label="الموجة ' + (p < 0.4 ? 'بتعلى' : 'بتهدى') + '"><path d="M0 80 C60 80 90 ' + y.toFixed(0) + ' 150 ' + y.toFixed(0) + ' S240 80 300 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="' + (p * 300).toFixed(0) + '" cy="' + (80 - Math.sin(Math.PI * p) * (80 - y)).toFixed(0) + '" r="7" class="z9dot"/></svg>';
    return ['🌊 بنعدّي الموجة', '<div class="z9cw"><b class="z9t" aria-live="off">' + mm + ':' + String(ss).padStart(2, '0') + '</b><small>' + K[1] + ' ' + K[2] + ' — ' + (p < 0.4 ? 'الموجة بتعلى… ده طبيعي' : p < 0.75 ? 'إنت في القمة، وبعدها بتهدى' : 'خلاص بتهدى 👏') + '</small>' + wave + '<p class="z9tip">💡 ' + tip + '</p></div>'
      + '<button class="btn sec full" data-act="z9CrEnd" data-v="pass">عدّت خلاص ✓</button><button class="btn sec full" data-act="z9CrEnd" data-v="ate">أكلت</button>'];
  }
  const sn = z9Snack();
  return ['🌊 الموجة خلصت', '<div class="z9cw done"><b>👏 عدّت 10 دقايق</b><small>الرغبة دلوقتي عاملة إزاي؟</small></div>' + (sn ? '<p class="dim">لو جعان فعلاً، سناك خطتك النهارده: <b>' + esc(sn) + '</b></p>' : '')
    + '<button class="btn full" data-act="z9CrEnd" data-v="pass">هديت ✓</button><button class="btn sec full" data-act="z9CrEnd" data-v="small">أكلت حاجة صغيرة</button><button class="btn sec full" data-act="z9CrEnd" data-v="ate">أكلت اللي كان نفسي فيه</button>'];
}
setInterval(() => {      // العدّاد كل ثانية، والموجة والنصيحة كل 10 ثوانٍ (أو عند انتهاء الوقت)
  const c = V.z9c; if (!(sheet && sheet.t === 'z9c' && c && c.k)) return; const t = document.querySelector('.z9t'), left = Math.max(0, Z9CW - (now() - c.t0));
  if (!t || !left || Math.floor(left / 10000) !== Math.floor((left + 1000) / 10000)) { if (!document.hidden) render(); return; }
  t.textContent = Math.floor(left / 60000) + ':' + String(Math.floor(left % 60000 / 1000)).padStart(2, '0');
}, 1000);
// ---- 4) الميزان الهادي: متوسط متحرك أُسّي (α=0.25) يقلّل تذبذب المية والملح
function z9Trend() { const W = (S.weights || []).slice().sort((a, b) => a[0] - b[0]); let t = null; return W.map((w) => (t = t == null ? +w[1] : t + 0.25 * (w[1] - t), [w[0], +w[1], Math.round(t * 10) / 10])); }
function z9Calm() {
  const T = z9Trend(); if (T.length < 3) return '';
  const a = T[T.length - 1], b = T[T.length - 2], f0 = T[Math.max(0, T.length - 5)], dRaw = +(a[1] - b[1]).toFixed(1), dTr = +(a[2] - f0[2]).toFixed(1);
  const pts = T.slice(-10), mn = Math.min(...pts.map((x) => Math.min(x[1], x[2]))) - 0.3, mx = Math.max(...pts.map((x) => Math.max(x[1], x[2]))) + 0.3, X = (i) => 10 + i * 280 / Math.max(1, pts.length - 1), Y = (v) => 8 + (mx - v) / (mx - mn || 1) * 54;
  const svg = '<svg class="z9tr" viewBox="0 0 300 70" role="img" aria-label="الاتجاه الحقيقي للوزن"><polyline points="' + pts.map((p, i) => X(i) + ',' + Y(p[1])).join(' ') + '" class="raw"/><polyline points="' + pts.map((p, i) => X(i) + ',' + Y(p[2])).join(' ') + '" class="tr"/></svg>';
  const msg = dRaw > 0.1 && dTr <= 0 ? 'الرقم النهارده طلع ' + dRaw + ' كجم، بس اتجاهك الحقيقي ' + (dTr < 0 ? 'نازل ' + Math.abs(dTr) + ' كجم' : 'ثابت') + ' — الطلعة دي غالباً مية مش دهون 💙'
    : dTr < 0 ? 'اتجاهك الحقيقي نازل ' + Math.abs(dTr) + ' كجم في آخر القياسات. كمّل 👏' : dTr > 0 ? 'الاتجاه طالع ' + dTr + ' كجم في آخر القياسات — كلّم أخصائيك نراجع سوا.' : 'وزنك ثابت في آخر القياسات.';
  return '<section class="card z9calm"><h3>⚖ الميزان الهادي</h3><div class="z9kp"><div><b>' + a[1] + '</b><small>رقم آخر وزن</small></div><div><b>' + a[2] + '</b><small>اتجاهك الحقيقي</small></div></div>' + svg + '<p>' + msg + '</p><small class="dim">الخط الفاتح: الأرقام زي ما هي. الخط الغامق: المتوسط اللي بيشيل تذبذب المية والملح من يوم ليوم.</small></section>';
}
tabProgress = ((f) => function () { const h = f.apply(this, arguments); return z9Calm() + h; })(tabProgress);
const Z9WR = ['أكل فيه ملح كتير', 'شربت مية أقل', 'الدورة الشهرية', 'إمساك', 'تمرين جديد / عضلاتي واجعاني', 'نوم قليل أو توتر', 'وزنت في وقت مختلف'];
function z9WrSheet() { const L = dl(TODAY), on = L.wr || []; return ['الرقم طلع شوية؟ عادي 💙', '<p class="dim">الوزن بيتغيّر من يوم ليوم بالمية والملح والهضم، مش بالدهون. حاجة من دول حصلت؟ (اختياري — بتوصل أخصائيك)</p><div class="chips">' + Z9WR.map((x) => '<button class="chip' + (on.includes(x) ? ' on' : '') + '" aria-pressed="' + on.includes(x) + '" data-act="z9Wr" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><button class="btn full" data-act="z9Close">تمام</button>']; }
// ---- 5) أسئلتي للزيارة
function z9VqSend() { clearTimeout(z9VqSend.t); z9VqSend.t = setTimeout(() => send({ t: 'vq', list: (S.vq || []).slice(0, 15) }), 1500); }
apCard = ((f) => function () {
  const h = f.apply(this, arguments); if (!h) return h; const q = S.vq || [];
  const box = '<div class="z9vq"><b>📝 أسئلتي للزيارة</b>' + (q.length ? '<ul>' + q.map((x) => '<li><span>' + esc(x.q) + '</span><button class="aix" data-act="z9VqDel" data-v="' + esc(x.id) + '" aria-label="احذف السؤال">' + I('x') + '</button></li>').join('') + '</ul>' : '<small class="dim">افتكرت سؤال؟ اكتبه هنا بدل ما تنساه في الزيارة. بيوصل أخصائيك قبلها.</small>')
    + '<div class="z9vqi"><input class="inp" id="z9Vq" maxlength="160" placeholder="مثال: ينفع أبدأ جيم الأسبوع ده؟"><button class="btn sm" data-act="z9VqAdd">أضف</button></div></div>';
  return h.replace(/<\/section>\s*$/, box + '</section>');
})(apCard);
// ---- شريط «لحظة صعبة؟» في «اليوم»
function z9Belt() { if (!S.plan || !gateOpen()) return ''; return '<section class="card z9belt"><b>لحظة صعبة؟</b><div class="z9bb"><button class="opt" data-act="z9CrOpen"><span>🌊</span><span>نفسي في حاجة</span></button><button class="opt" data-act="z9Ai" data-v="fridge"><span>🧊</span><span>صوّر التلاجة</span></button><button class="opt" data-act="z9Ai" data-v="dine"><span>🍽️</span><span>هاكل برّه</span></button></div></section>'; }
tabToday = ((f) => function () { return f.apply(this, arguments).replace('<p class="sync">', z9Belt() + '<p class="sync">'); })(tabToday);
tabToday2 = ((f) => function () { return f.apply(this, arguments).replace('<p class="sync">', z9Belt() + '<p class="sync">'); })(tabToday2);
// ---- بنك ردود الأخصائي (رسالة faq)
handle = ((f) => function (p) {
  if (p && p.t === 'faq' && Array.isArray(p.list)) { S.faq = p.list.slice(0, 40).map((x) => ({ q: String(x && x.q || '').slice(0, 120), a: String(x && x.a || '').slice(0, 400) })).filter((x) => x.q && x.a); return true; }
  return f.apply(this, arguments);
})(handle);
// ما يُضاف لتسجيل اليوم (يقرؤه «زنها Pro»)
function z9Ex(L, dow) { const o = {}; let sl = []; try { sl = S.plan[(dow == null ? TODAY : dow) % S.plan.length].slots; } catch (e) { }
  const hg = Object.keys(L.hg || {}).filter((k) => sl[+k]).map((k) => ({ m: sl[+k].name, v: L.hg[k] })); if (hg.length) o.hg = hg; if ((L.cr || []).length) o.cr = L.cr; if ((L.qa || []).length) o.qa = L.qa; if ((L.wr || []).length) o.wr = L.wr; return o; }
// ---- الورقة
sheetHtml = ((f) => function () {
  if (!sheet || !/^z9/.test(sheet.t)) return f.apply(this, arguments);
  const r = sheet.t === 'z9q' ? z9Sheet() : sheet.t === 'z9c' ? z9CrSheet() : z9WrSheet();
  return '<div class="sheet-bg" data-act="z9Close"></div><div class="sheet z9sh" role="dialog" aria-label="' + r[0].replace(/<[^>]+>/g, '') + '"><div class="grab"></div><div class="sh"><h2>' + r[0] + '</h2><button class="back" data-act="z9Close" aria-label="إغلاق">' + I('x') + '</button></div><div class="sb">' + r[1] + '</div></div>';
})(sheetHtml);
function z9Act(a, v, el) {
  const M = Z9.mq;
  switch (a) {
    case 'z9Open': Z9.mq = { si: +v, k: 'swap' }; sheet = { t: 'z9q' }; return true;
    case 'z9K': if (M) { M.k = v; M.res = null; M.q = ''; } return true;
    case 'z9Go': { if (!M || M.busy) return false; if (v === 'instead') { const w = (($('#z9W') || {}).value || '').trim(); if (w.length < 2) { toast('اكتب الأكلة اللي عايز تاخدها'); return false; } M.want = w; z9Ask('ينفع آخد ' + w + ' بدل حاجة في ' + ((z9Slot(M.si) || {}).name || 'الوجبة') + '؟', 'instead'); }
      else z9Ask((($('#z9Q') || {}).value || ''), 'free'); return false; }
    case 'z9Fq': { const f = (S.faq || [])[+v]; if (!f || !M) return false; M.q = f.q; M.res = { src: 'faq', answer: f.a, fq: f.q }; z9Log(f.q, 'faq', M.si); return true; }
    case 'z9Apply': { const si = M ? M.si : -1, li = +v, t = el.dataset.t; if (si < 0 || !t) return false; const L = dl(TODAY); L.sw[si + '_' + li] = t; queueLog(dkey(new Date())); save(); toast('اتطبّق: «' + t + '» النهارده ✓ وأخصائيك هيشوفه'); return true; }
    case 'z9ApplyAll': { const s = z9Slot(M.si), L = dl(TODAY); let n = 0; s.lines.forEach((l, li) => { const a = z9Alts(l)[0]; if (a) { L.sw[M.si + '_' + li] = a[1]; n++; } }); queueLog(dkey(new Date())); save(); toast('اتبدّلت ' + n + (n === 1 ? ' حاجة' : ' حاجات') + ' في ' + s.name + ' ✓'); return true; }
    case 'z9Dr': { const s = z9Slot(M ? M.si : -1); S.ctx = (s ? s.name : 'وجبتي') + (M && M.q ? ' — ' + M.q : ''); sheet = null; Z9.mq = null; S.chat = true; focusChat = true; return true; }
    case 'z9Hg': { const [si, x] = String(v).split(':'), L = dl(TODAY); L.hg = L.hg || {}; V.z9hgLast = +si; L.hg[si] = L.hg[si] === x ? undefined : x; if (!L.hg[si]) delete L.hg[si]; queueLog(dkey(new Date())); save(); if (L.hg[si]) toast(x === '1' ? 'وصل أخصائيك إن الوجبة دي مش مشبّعاك 👍' : x === '3' ? 'وصل أخصائيك إنها تقيلة عليك 👍' : 'تمام 👍'); return true; }
    case 'z9CrOpen': V.z9c = V.z9c && V.z9c.k && now() - V.z9c.t0 < Z9CW + 3600000 ? V.z9c : {}; sheet = { t: 'z9c' }; return true;
    case 'z9Cr': V.z9c = { k: v, t0: now() }; return true;
    case 'z9CrEnd': { const c = V.z9c || {}; if (!c.k) return false; const L = dl(TODAY); L.cr = (L.cr || []).concat([{ k: c.k, at: c.t0, r: v, m: Math.round((now() - c.t0) / 60000) }]).slice(-10); queueLog(dkey(new Date())); save();
      V.z9c = null; sheet = null; toast(v === 'pass' ? 'برافو 🌊 عدّيت الموجة — وده بيتحسب لك' : v === 'small' ? 'تمام، حاجة صغيرة ومش مشكلة 💙' : 'ولا يهمك، الوجبة الجاية بداية جديدة 💙'); return true; }
    case 'z9Wr': { const L = dl(TODAY), w = L.wr || []; L.wr = w.includes(v) ? w.filter((x) => x !== v) : w.concat([v]); queueLog(dkey(new Date())); save(); return true; }
    case 'z9VqAdd': { const t = (($('#z9Vq') || {}).value || '').trim(); if (t.length < 3) { toast('اكتب سؤالك الأول'); return false; } S.vq = (S.vq || []).concat([{ id: 'q' + now().toString(36), q: t.slice(0, 160), at: now() }]).slice(-15); save(); z9VqSend(); toast('اتضاف ✓ وهيوصل أخصائيك قبل الزيارة'); return true; }
    case 'z9VqDel': S.vq = (S.vq || []).filter((x) => x.id !== v); save(); z9VqSend(); return true;
    case 'z9Ai': V.ai = { step: v }; sheet = { t: 'ai' }; return true;
    case 'z9Close': if (M && M.busy) return false; sheet = null; Z9.mq = null; return true;
  }
  return false;
}
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('[data-act^="z9"]'); if (!el || !S) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (z9Act(el.dataset.act, el.dataset.v, el)) render();
}, true);
document.addEventListener('input', (e) => { const t = e.target; if (!t || !Z9.mq) return; if (t.id === 'z9Q') Z9.mq.q = t.value; if (t.id === 'z9W') Z9.mq.want = t.value; }, true);
// بعد تسجيل وزن أعلى من السابق: ورقة «الرقم طلع شوية؟ عادي»
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('[data-act="weigh"]'); if (!el || !S) return;
  const W0 = (S.weights || []).slice().sort((a, b) => a[0] - b[0]), prev = W0.filter((x) => dkey(new Date(x[0])) !== dkey(new Date())).pop();
  setTimeout(() => { const W = (S.weights || []).slice().sort((a, b) => a[0] - b[0]), last = W[W.length - 1]; if (prev && last && last[1] - prev[1] >= 0.3 && dkey(new Date(last[0])) === dkey(new Date())) { sheet = { t: 'z9w' }; render(); } }, 60);
}, true);
