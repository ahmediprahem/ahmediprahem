// 2.72 «وضع الجلسة»: حالة جلسة تعليم الخطة جوه غرفة زنها كوفي.
// الغرفة هي الحَكَم: بترقّم كل تعديل على «الحالة التدريبية»، وبتخبّي الخانات المخفية عن غير المحاضر، وبتسجّل الخطوات لإعادة التشغيل.
// مفيش أي ملف عميل حقيقي هنا: الحالة التدريبية بيكتبها المحاضر، والبرنامج بيرفض يبعت غيرها.
export const SES = { pv: 1, max: 400000, pcMax: 320000, logMax: 4000, undo: 20, snaps: 12, ideas: 200, qs: 120, ink: 40, fields: 24, agenda: 20, votes: 3, failMs: 20000 };
const now = () => Date.now();
const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
const one = (v, n) => txt(v, n).replace(/\n/g, ' ');
const KEY = /^[A-Za-z_][A-Za-z0-9_]{0,40}$/;
const BAN = new Set(['hx', 'phone', 'email', 'msgs', 'files', 'photos', 'vault', 'docs', 'nid', 'address', 'code']);     // حقول ملف العميل الحقيقي: ممنوع تدخل الجلسة
const SIG = (v) => one(v, 300);

function base() { return { on: 0, rev: 0, lead: '', follow: 1, view: null, kase: { title: '', story: '', fields: [], twist: [] }, ideas: [], cols: ['المشاكل', 'أسئلة ناقصة', 'أفكار للخطة', 'الأولويات'], anon: 0, timer: 0, hands: [], locks: {}, gauge: {}, qs: [], agenda: { items: [], i: -1, at: 0 }, spot: null, ink: [], ab: null, tryo: null, err: null, rec: 0, sum: null, started: 0 }; }

export const sesMixin = {
  sesGet() { return this.kv('ses') || base(); },
  sesPut(s) { this.kv('ses', s); },
  sesCan(a, s) { return this.isHost(a) || s.lead === a.id || (!a.guest && s.hands.includes(a.em)); },
  sesLead(a, s) { return this.isHost(a) || s.lead === a.id; },
  sesPub(a, s) {                                                      // نسخة الحالة اللي تتبعت لشخص معيّن: المخفي من غير قيمته، والغلطة المقصودة من غير مكانها
    s = s || this.sesGet(); const host = a && this.isHost(a), o = Object.assign({}, s);
    o.kase = Object.assign({}, s.kase, { fields: s.kase.fields.map((f) => (f.h && !f.s && !host ? Object.assign({}, f, { v: '' }) : f)) });
    o.ideas = s.ideas.map((i) => Object.assign({}, i, { em: undefined, by: s.anon && !host ? '' : i.by, mine: a && i.em === a.em ? 1 : 0, votes: Object.keys(i.votes || {}).length, voted: a && i.votes && i.votes[a.em || a.id] ? 1 : 0 }));
    o.qs = s.qs.map((q) => Object.assign({}, q, { em: undefined, votes: Object.keys(q.votes || {}).length, voted: a && q.votes && q.votes[a.em || a.id] ? 1 : 0 }));
    o.hands = s.hands.length; o.handMe = a ? (s.hands.includes(a.em) ? 1 : 0) : 0;
    o.gauge = { ok: Object.values(s.gauge).filter((v) => v === 1).length, no: Object.values(s.gauge).filter((v) => v === 0).length, me: a && a.id in s.gauge ? s.gauge[a.id] : -1 };
    if (s.err) o.err = { on: s.err.on, shown: s.err.shown, note: s.err.shown || host ? s.err.note : '', sel: s.err.shown || host ? s.err.sel : '', n: Object.keys(s.err.marks || {}).length, found: s.err.shown ? s.err.found || [] : [], mine: a && s.err.marks ? s.err.marks[a.id] || '' : '' };
    if (s.tryo) o.tryo = Object.assign({}, s.tryo, { subs: s.tryo.shown || host ? s.tryo.subs : {}, n: Object.keys(s.tryo.subs || {}).length });
    o.can = a ? (this.sesCan(a, s) ? 1 : 0) : 0; o.host = host ? 1 : 0; o.handsList = host ? this.peers().filter((p) => s.hands.includes(p.em)).map((p) => p.id) : undefined;
    return o;
  },
  sesCast(s, except) {                                                // كل واحد بياخد نسخته (المحاضر بيشوف المخفي)
    for (const w of this.s.getWebSockets()) { if (w === except) continue; const a = w.deserializeAttachment(); if (!a) continue; this.send(w, { t: 'ses', op: 'st', pv: SES.pv, s: this.sesPub(a, s) }); }
  },
  sesLog(o) {                                                         // سجل الخطوات لإعادة التشغيل (من غير صوت)
    const sq = this.seq(); this.sql.exec('INSERT INTO seslog (seq, v) VALUES (?, ?)', sq, JSON.stringify(Object.assign({ ts: now() }, o)));
    this.sql.exec('DELETE FROM seslog WHERE seq <= ?', sq - SES.logMax);
  },
  sesPc() { return this.kv('sespc') || null; },
  async ses(ws, a, x) {
    if ((x.pv | 0) !== SES.pv) return this.send(ws, { t: 'err', code: 'pv', error: 'حدّث البرنامج علشان تكمّل الجلسة (نسخة قديمة)' });
    const s = this.sesGet(), op = String(x.op || ''), host = this.isHost(a), lead = this.sesLead(a, s), can = this.sesCan(a, s);
    const no = (e) => this.send(ws, { t: 'err', code: 'ses', error: e || 'المحاضر بس يقدر يعمل كده' });
    const save = (log) => { this.sesPut(s); this.sesCast(s); if (log) this.sesLog(Object.assign({ op, by: a.name }, log)); };
    if (op !== 'start' && op !== 'full' && op !== 'log' && !s.on) return no('الجلسة مش شغالة');
    switch (op) {
      case 'start': {
        if (!host) return no(); const k = x.kase || {}; Object.assign(s, base(), { on: 1, lead: a.id, started: now(), rev: (s.rev | 0), rec: x.rec ? 1 : 0, kase: this.sesKase(k, { twist: [] }) });
        this.kv('sespc', null); this.kv('sesundo', []); return save({ kase: s.kase });
      }
      case 'end': { if (!host) return no(); this.sesFx = null; s.on = 0; s.locks = {}; s.spot = null; s.ink = []; return save({}); }
      case 'kase': { if (!host) return no(); s.kase = this.sesKase(x.kase || {}, s.kase); return save({ kase: s.kase }); }
      case 'ask': {                                                   // «اسأل علشان تعرف»: الخانة المخفية بتتكشف للكل وباسم اللي سأل
        const f = s.kase.fields.find((q) => q.k === one(x.k, 20)); if (!f || !f.h || f.s) return; f.s = 1; f.by = a.name; return save({ ask: f.k });
      }
      case 'twist': { if (!host) return no(); const t = txt(x.text, 600); if (!t) return; s.kase.twist.push({ t, at: now() }); s.kase.twist = s.kase.twist.slice(-10); save({ twist: t }); return this.cast({ t: 'ses', op: 'twist', pv: SES.pv, text: t }); }
      case 'lead': {                                                  // المحاضر يسلّم القيادة لحد (مساعد)
        if (!host) return no(); const p = this.peers().find((q) => q.id === one(x.id, 12)); if (!p || p.guest) return; s.lead = p.id; return save({ lead: p.name });
      }
      case 'fx': {                                                    // 3.09: اللي جوه «ورقة الجرامات» و«مسار الحصص» عند المحاضر: الكل بيشوفه (مابيتخزنش في الجلسة)
        if (!lead) return; const k = x.k === 'g3' || x.k === 'ex' ? x.k : ''; if (!k) return;
        this.sesFx = { k, st: x.st && typeof x.st === 'object' ? x.st : null, y: Math.max(0, Math.min(1, +x.y || 0)), by: a.id };
        return this.cast(Object.assign({ t: 'ses', op: 'fx', pv: SES.pv }, this.sesFx), ws);
      }
      case 'fxq': { if (this.sesFx) this.send(ws, Object.assign({ t: 'ses', op: 'fx', pv: SES.pv }, this.sesFx)); return; }
      case 'pt': {                                                    // 3.09: مكان المحاضر في الصفحة (السكرول) — الكل بيتحرك معاه
        if (!lead) return; return this.cast({ t: 'ses', op: 'pt', pv: SES.pv, sig: one(x.sig, 200), r: Math.max(0, Math.min(1, +x.r || 0)), by: a.id, color: a.color, name: a.name }, ws);
      }
      case 'follow': { if (!lead) return no(); s.follow = x.on ? 1 : 0; return save({}); }
      case 'view': {                                                  // مكان المحاضر في البرنامج: الكل بيتابعه
        if (!lead) return; const v = x.v || {}; s.view = { tab: one(v.tab, 20), es: v.es | 0, gs: v.gs | 0, page: one(v.page, 20), path: v.path === 'ath' ? 'ath' : 'eqv', ov: v.ov === 'g3' || v.ov === 'ex' ? v.ov : '', dlg: one(v.dlg, 20), at: now() };
        this.sesPut(s); this.cast({ t: 'ses', op: 'view', pv: SES.pv, v: s.view, by: a.id }, ws); return this.sesLog({ op, v: s.view });
      }
      case 'pc': {                                                    // تعديل على الحالة التدريبية: مفاتيح الكائن اللي اتغيرت بس
        if (!can) return no('محتاج «إيد» من المحاضر علشان تعدّل');
        let pc = this.sesPc(); const set = x.set && typeof x.set === 'object' ? x.set : {}, del = Array.isArray(x.del) ? x.del.slice(0, 60) : [];
        if (x.reset) { if (!lead) return no(); pc = {}; }
        if (!pc) { if (!x.reset) return this.send(ws, { t: 'ses', op: 'full', pv: SES.pv, pc: null, rev: s.rev }); pc = {}; }
        const keys = Object.keys(set); if (keys.length > 80 || keys.some((k) => !KEY.test(k) || BAN.has(k)) || del.some((k) => !KEY.test(String(k)))) return no('تعديل مش مسموح');
        const und = this.kv('sesundo') || []; und.push({ rev: s.rev, pc: JSON.stringify(pc) }); this.kv('sesundo', und.slice(-SES.undo));
        keys.forEach((k) => { pc[k] = set[k]; }); del.forEach((k) => { delete pc[k]; }); pc.practice = 1;
        const js = JSON.stringify(pc); if (js.length > SES.pcMax) { und.pop(); this.kv('sesundo', und); return no('الحالة كبرت أوي، امسح أيام أو وجبات زيادة'); }
        s.rev++; if (x.sum && typeof x.sum === 'object') s.sum = this.sesSum(x.sum); this.kv('sespc', pc); this.sesPut(s);
        this.cast({ t: 'ses', op: 'pc', pv: SES.pv, set, del, reset: x.reset ? 1 : 0, rev: s.rev, by: a.id, name: a.name, color: a.color, sum: s.sum }, ws);
        this.send(ws, { t: 'ses', op: 'ack', pv: SES.pv, rev: s.rev }); return this.sesLog({ op: 'pc', set, del, reset: x.reset ? 1 : 0, rev: s.rev, color: a.color });
      }
      case 'undo': {
        if (!lead) return no(); const und = this.kv('sesundo') || []; const last = und.pop(); if (!last) return no('مفيش حاجة ترجعلها'); this.kv('sesundo', und);
        const pc = JSON.parse(last.pc); this.kv('sespc', pc); s.rev++; this.sesPut(s); this.cast({ t: 'ses', op: 'full', pv: SES.pv, pc, rev: s.rev, why: 'undo', name: a.name }); return this.sesLog({ op: 'full', pc, rev: s.rev });
      }
      case 'full': return this.send(ws, { t: 'ses', op: 'full', pv: SES.pv, pc: this.sesPc(), rev: s.rev, s: this.sesPub(a, s) });
      case 'snap': {
        if (!lead) return no(); const L = this.kv('sessnaps') || [], pc = this.sesPc(); if (!pc) return no('ابدأ الخطة الأول');
        L.push({ id: rid(6), name: one(x.name, 60) || 'نقطة حفظ ' + (L.length + 1), at: now(), rev: s.rev, pc }); this.kv('sessnaps', L.slice(-SES.snaps));
        return this.cast({ t: 'ses', op: 'snaps', pv: SES.pv, L: this.kv('sessnaps').map((q) => ({ id: q.id, name: q.name, at: q.at })) });
      }
      case 'restore': {
        if (!lead) return no(); const q = (this.kv('sessnaps') || []).find((v) => v.id === one(x.id, 8)); if (!q) return;
        const und = this.kv('sesundo') || []; und.push({ rev: s.rev, pc: JSON.stringify(this.sesPc() || {}) }); this.kv('sesundo', und.slice(-SES.undo));
        this.kv('sespc', q.pc); s.rev++; this.sesPut(s); this.cast({ t: 'ses', op: 'full', pv: SES.pv, pc: q.pc, rev: s.rev, why: 'restore', name: q.name }); return this.sesLog({ op: 'full', pc: q.pc, rev: s.rev });
      }
      case 'snaps': return this.send(ws, { t: 'ses', op: 'snaps', pv: SES.pv, L: (this.kv('sessnaps') || []).map((q) => ({ id: q.id, name: q.name, at: q.at })) });
      case 'hand': {                                                  // المحاضر بيدي «إيد» (تعديل) لأخصائي، مش لضيف
        if (!host) return no(); const p = this.peers().find((q) => q.id === one(x.id, 12)); if (!p) return; if (p.guest) return no('الضيف يتفرج ويقترح بس');
        s.hands = s.hands.filter((e) => e !== p.em); if (x.on) s.hands.push(p.em); return save({ hand: p.name, on: x.on ? 1 : 0 });
      }
      case 'lock': {                                                  // «فلان بيكتب هنا»: الخانة تتقفل على الباقيين
        if (!can) return; const k = SIG(x.k); if (!k) return; Object.keys(s.locks).forEach((q) => { if (s.locks[q].id === a.id) delete s.locks[q]; });
        if (x.on) s.locks[k] = { id: a.id, name: a.name, color: a.color, at: now() }; this.sesPut(s); return this.cast({ t: 'ses', op: 'locks', pv: SES.pv, locks: s.locks });
      }
      case 'spot': { if (!can) return; s.spot = x.k ? { k: SIG(x.k), by: a.name, color: a.color, at: now() } : null; this.sesPut(s); this.cast({ t: 'ses', op: 'spot', pv: SES.pv, spot: s.spot }); return this.sesLog({ op: 'spot', spot: s.spot }); }
      case 'ink': {                                                   // قلم الشرح: نقط نسبية على البرنامج، بتختفي لوحدها إلا لو اتثبتت
        if (!can) return; const t = now(); s.ink = s.ink.filter((q) => q.keep || t - q.at < 15000);
        if (x.clear) s.ink = []; else if (x.del) s.ink = s.ink.filter((q) => q.id !== one(x.del, 10));
        else { const pts = (Array.isArray(x.pts) ? x.pts : []).slice(0, 400).map((p) => [Math.round(+p[0] * 1000) / 1000 || 0, Math.round(+p[1]) || 0]); if (pts.length < 2) return; s.ink.push({ id: rid(6), by: a.id, color: a.color, pts, keep: x.keep ? 1 : 0, at: t }); s.ink = s.ink.slice(-SES.ink); }
        this.sesPut(s); return this.cast({ t: 'ses', op: 'ink', pv: SES.pv, ink: s.ink });
      }
      case 'idea': {                                                  // سبورة الأفكار: أي حد يكتب كارت
        const t = txt(x.text, 240); if (!t) return; if (s.ideas.length >= SES.ideas) return no('السبورة اتملت');
        s.ideas.push({ id: rid(6), col: Math.max(0, Math.min(s.cols.length - 1, x.col | 0)), t, by: a.name, em: a.em || a.id, color: a.color, votes: {}, pin: 0, at: now() }); return save({ idea: t });
      }
      case 'ideadel': { const i = s.ideas.find((q) => q.id === one(x.id, 8)); if (!i || (i.em !== (a.em || a.id) && !host)) return; s.ideas = s.ideas.filter((q) => q !== i); return save({}); }
      case 'vote': {
        const i = s.ideas.find((q) => q.id === one(x.id, 8)); if (!i) return; const me = a.em || a.id; i.votes = i.votes || {};
        if (i.votes[me]) delete i.votes[me]; else { const used = s.ideas.filter((q) => q.votes && q.votes[me]).length; if (used >= SES.votes) return no('خلّصت أصواتك (' + SES.votes + ')'); i.votes[me] = 1; }
        return save();
      }
      case 'pin': { if (!host) return no(); const i = s.ideas.find((q) => q.id === one(x.id, 8)); if (!i) return; i.pin = x.on ? 1 : 0; return save({ pin: i.t, on: i.pin }); }
      case 'board': {                                                 // إعدادات السبورة: من غير أسماء، ومؤقت
        if (!host) return no(); if ('anon' in x) s.anon = x.anon ? 1 : 0; if ('min' in x) s.timer = +x.min > 0 ? now() + Math.min(60, +x.min) * 60000 : 0; return save();
      }
      case 'gauge': { s.gauge[a.id] = x.v === 1 ? 1 : x.v === 0 ? 0 : undefined; if (s.gauge[a.id] === undefined) delete s.gauge[a.id]; return save(); }
      case 'gaugeclr': { if (!host) return no(); s.gauge = {}; return save(); }
      case 'q': { const t = txt(x.text, 300); if (!t) return; if (s.qs.length >= SES.qs) s.qs.shift(); s.qs.push({ id: rid(6), t, by: a.name, em: a.em || a.id, votes: {}, done: 0, at: now() }); return save(); }
      case 'qv': { const q = s.qs.find((v) => v.id === one(x.id, 8)); if (!q) return; const me = a.em || a.id; if (q.votes[me]) delete q.votes[me]; else q.votes[me] = 1; return save(); }
      case 'qdone': { if (!host) return no(); const q = s.qs.find((v) => v.id === one(x.id, 8)); if (!q) return; q.done = x.on ? 1 : 0; return save(); }
      case 'agenda': {
        if (!host) return no(); s.agenda = { items: (Array.isArray(x.items) ? x.items : []).slice(0, SES.agenda).map((q) => ({ t: one(q.t, 80), min: Math.max(1, Math.min(180, q.min | 0 || 5)) })).filter((q) => q.t), i: -1, at: 0 }; return save();
      }
      case 'agnext': { if (!lead) return no(); const n = s.agenda.items.length; if (!n) return; s.agenda.i = Math.max(-1, Math.min(n - 1, s.agenda.i + (x.back ? -1 : 1))); s.agenda.at = now(); return save({ agenda: s.agenda.i }); }
      case 'ab': { if (!lead) return no(); s.ab = x.on && x.b && typeof x.b === 'object' ? { b: this.sesAb(x.b), at: now() } : null; return save({ ab: s.ab }); }
      case 'try': {                                                   // «كل واحد يجرّب»: كل واحد بيبني نسخته، والنتايج بتتكشف مع بعض
        if (!host) return no(); if (x.on) s.tryo = { on: 1, until: now() + Math.max(1, Math.min(60, +x.min || 10)) * 60000, subs: {}, shown: 0, rev: s.rev }; else if (s.tryo) { s.tryo.on = 0; s.tryo.shown = 1; } return save({ tryo: !!x.on });
      }
      case 'trysub': {
        if (!s.tryo || !s.tryo.on) return no('التمرين مش شغال'); if (a.guest) return no('الضيف يتفرج بس');
        s.tryo.subs[a.id] = { name: a.name, color: a.color, sum: this.sesSum(x.sum || {}), at: now() }; return save();
      }
      case 'err': {                                                   // «لاقي الغلطة»: المحاضر بيحدد مكان الغلطة المقصودة (مخفي) والباقيين يدوّروا
        if (!host) return no(); if (x.on) s.err = { on: 1, sel: SIG(x.sel), note: one(x.note, 200), marks: {}, shown: 0, found: [] };
        else if (s.err) { s.err.on = 0; s.err.shown = 1; s.err.found = this.peers().filter((p) => s.err.marks[p.id] && s.err.marks[p.id] === s.err.sel).map((p) => p.name); }
        else return; return save({ err: x.on ? 1 : 0 });
      }
      case 'mark': { if (!s.err || !s.err.on) return; s.err.marks[a.id] = SIG(x.sel); this.sesPut(s); return this.sesCast(s); }
      case 'rec': { if (!host) return no(); s.rec = x.on ? 1 : 0; return save(); }
      case 'log': {                                                   // إعادة التشغيل: صفحات من السجل
        const from = Math.max(0, x.from | 0), rows = this.sql.exec('SELECT seq, v FROM seslog WHERE seq > ? ORDER BY seq LIMIT 400', from).toArray();
        return this.send(ws, { t: 'ses', op: 'log', pv: SES.pv, rows: rows.map((r) => Object.assign({ seq: r.seq }, JSON.parse(r.v))), more: rows.length === 400 ? 1 : 0 });
      }
    }
  },
  sesKase(k, old) {
    const fields = (Array.isArray(k.fields) ? k.fields : []).slice(0, SES.fields).map((f, i) => ({ k: one(f.k, 20) || 'f' + i, l: one(f.l, 40), v: txt(f.v, 400), h: f.h ? 1 : 0, s: f.s ? 1 : 0, by: one(f.by, 40) })).filter((f) => f.l);
    return { title: one(k.title, 80), story: txt(k.story, 2000), fields, twist: (old && old.twist) || [], path: k.path === 'ath' ? 'ath' : 'eqv' };
  },
  sesSum(o) {                                                         // ملخص أرقام بس (للضيوف والمقارنة)
    const n = (v) => (isFinite(+v) ? Math.round(+v * 10) / 10 : 0);
    return { kcal: n(o.kcal), cho: n(o.cho), pro: n(o.pro), fat: n(o.fat), tk: n(o.tk), tc: n(o.tc), tp: n(o.tp), tf: n(o.tf), meals: (Array.isArray(o.meals) ? o.meals : []).slice(0, 8).map((m) => ({ n: one(m.n, 40), it: (Array.isArray(m.it) ? m.it : []).slice(0, 12).map((t) => one(t, 60)) })), step: one(o.step, 40), foods: o.foods | 0 };
  },
  sesAb(b) { const o = {}; ['activity', 'goal'].forEach((k) => { if (b[k] != null) o[k] = one(b[k], 60); }); ['choPct', 'proPct', 'fatPct', 'kcalManual', 'proGkg'].forEach((k) => { if (b[k] != null && isFinite(+b[k])) o[k] = +b[k]; }); return o; },
  sesGone(a) {                                                        // المحاضر قطع: القيادة لمساعد موجود، وأقفاله وأصواته بتتشال
    const s = this.kv('ses'); if (!s || !s.on) return; let ch = 0;
    Object.keys(s.locks).forEach((k) => { if (s.locks[k].id === a.id) { delete s.locks[k]; ch = 1; } }); if (a.id in s.gauge) { delete s.gauge[a.id]; ch = 1; }
    if (s.lead === a.id) { const P = this.peers().filter((p) => p.id !== a.id && !p.guest), nx = P.find((p) => this.isHost(p)) || P.find((p) => s.hands.includes(p.em)); s.lead = nx ? nx.id : ''; s.leadWas = a.em; ch = 1; if (nx) this.sesLog({ op: 'lead', by: nx.name, auto: 1 }); }
    if (ch) { this.sesPut(s); this.sesCast(s); }
  },
  sesJoin(a) {                                                        // المحاضر رجع: القيادة ترجعله
    const s = this.kv('ses'); if (!s || !s.on) return; const m = this.kv('meta') || {};
    if (a.em && (a.em === m.host || a.em === s.leadWas) && this.isHost(a)) { s.lead = a.id; s.leadWas = ''; this.sesPut(s); this.sesCast(s); }
    else if (!s.lead && this.isHost(a)) { s.lead = a.id; this.sesPut(s); this.sesCast(s); }
  }
};
