/* بوابة الدخول (مدير / مستخدم) — بلا أي خادم: أكواد تفعيل موقَّعة، وكلمات سر مشتقة، وبيانات مشفّرة محلياً.
   هذا الملف: الأدوات المشتركة (البوابة، التخزين، «البقاء مسجلاً/حفظ كلمة السر»، الخلفية والفيديو القابلان للتخصيص) + بوابة المستخدم. */
(function () {
  'use strict';
  var H = window.HSec, MODE = window.APP_MODE, $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  document.title = 'زنها Pro'; var ic = document.createElement('link'); ic.rel = 'icon'; ic.href = window.ASSETS.icon; document.head.appendChild(ic);
  var reduced = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  // ---------- لا شاشة بيضاء: أي خطأ قبل بدء التطبيق يظهر بوضوح داخل البوابة
  function showFatal(msg) {
    var g = $('#gate'); if (!g || window.__appStarted) return; document.body.classList.add('gating'); g.style.display = 'flex'; $('#app').style.display = 'none';
    g.innerHTML = '<div class="gcard"><h2>تعذّر التشغيل</h2><div class="gerr">' + esc(msg) + '</div><p class="small">افتح الملف في Chrome أو Edge أو Safari حديث. التشفير يحتاج رابطاً آمناً (https) أو فتح الملف من القرص. وإن كنت تفتحه من تطبيق مراسلة فانسخ الرابط إلى المتصفح.</p><p><button onclick="location.reload()">إعادة المحاولة</button></p></div>';
  }
  window.addEventListener('error', function (e) { showFatal((e.message || 'خطأ غير معروف') + (e.filename ? ' — ' + String(e.filename).split('/').pop() + ':' + e.lineno : '')); });
  window.addEventListener('unhandledrejection', function (e) { showFatal(String(e.reason && e.reason.message || e.reason || 'خطأ غير معروف')); });
  // ---------- إعدادات واجهة الدخول: خلفية (افتراضي/لون/صورة) + فيديو أو شعار (افتراضي/مخصص/ثابت/بلا)
  var GATE_DEF = { bgType: 'default', bgColor: '#152257', bgImage: '', splash: 'video', video: '' };
  function gateCfg() { return Object.assign({}, GATE_DEF, window.HGateCfg || (window.BASE_SETTINGS && window.BASE_SETTINGS.gate) || {}); }
  function bgCss(cfg) { cfg = cfg || gateCfg(); if (cfg.bgType === 'image' && cfg.bgImage) return 'url(' + cfg.bgImage + ') center/cover no-repeat ' + (cfg.bgColor || GATE_DEF.bgColor); if (cfg.bgType === 'color' && cfg.bgColor) return cfg.bgColor; return window.ASSETS.splashBg; }
  function splashHtml(cfg, cls) {                              // 'video' (الافتراضي) = الشعار المتجهي المتحرك؛ 'custom' = فيديو المدير؛ 'logo' = ثابت على لوحة بيضاء
    cfg = cfg || gateCfg(); var m = cfg.splash || 'video'; if (m === 'none') return '';
    if (m === 'logo') return '<div class="logoplate ' + cls + '"><img src="' + window.ASSETS.light + '" alt="زنها Pro"></div>';
    if (m === 'custom' && cfg.video) return '<video class="' + cls + '" src="' + cfg.video + '" ' + (reduced() ? '' : 'autoplay ') + 'muted playsinline preload="auto"></video>';
    return '<div class="hxlogo ' + (reduced() ? '' : 'hxanim ') + cls + '">' + window.ASSETS.logoSvg + '</div>';
  }
  function bindVideo(root) {                                   // إن تعذّر تشغيل الفيديو (ترميز غير مدعوم) يظهر الشعار الثابت بدل فراغ
    [].forEach.call(root.querySelectorAll('video'), function (v) {
      var swap = function () { if (!v.parentNode) return; var d = document.createElement('div'); d.className = 'logoplate ' + v.className; d.innerHTML = '<img src="' + window.ASSETS.light + '" alt="زنها Pro">'; v.parentNode.replaceChild(d, v); };
      v.addEventListener('error', swap);
    });
  }
  // 2.49 زر «إظهار كلمة السر» لكل خانة كلمة سر (شاشة الدخول والإعدادات)
  function pwEyes(root) { [].forEach.call((root || document).querySelectorAll('input[type="password"]:not([data-eye])'), function (i) { i.dataset.eye = 1; var w = document.createElement('span'); w.className = 'pwwrap'; i.parentNode.insertBefore(w, i); w.appendChild(i); var b = document.createElement('button'); b.type = 'button'; b.className = 'pweye'; b.setAttribute('aria-label', 'إظهار كلمة السر'); b.title = 'إظهار كلمة السر'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'; b.onclick = function () { var sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; b.innerHTML = sh ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'; b.title = sh ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', sh); i.focus(); }; w.appendChild(b); }); }
  if (window.MutationObserver) { var pwMo = new MutationObserver(function () { pwEyes(); }); var pwGo = function () { pwEyes(); pwMo.observe(document.body, { childList: true, subtree: true }); }; if (document.body) pwGo(); else document.addEventListener('DOMContentLoaded', pwGo); }
  function gate(inner, wide, back) {
    var g = $('#gate'), cfg = gateCfg(), sig = JSON.stringify([cfg.splash, cfg.video.length]); document.body.classList.add('gating'); g.style.display = 'flex'; g.style.background = bgCss(cfg);
    if (!g.querySelector('#gsp') || g.dataset.sig !== sig) { g.dataset.sig = sig; g.innerHTML = '<div id="gsp">' + splashHtml(cfg, 'gvid') + '</div><div class="gcard" id="gcard"></div>'; bindVideo(g); }
    var card = g.querySelector('#gcard'); card.style.maxWidth = (wide ? 580 : 410) + 'px'; card.innerHTML = inner;
    var bk = typeof back === 'function' ? back : window.__gBackDefault; if (bk && !card.querySelector('#sem')) { card.insertAdjacentHTML('afterbegin', '<button type="button" class="gback" id="gback" aria-label="رجوع للخطوة السابقة">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' + '<span>رجوع</span></button>'); card.querySelector('#gback').onclick = bk; }   /* 1.94 زر رجوع أعلى كل خطوة */ $('#app').style.display = 'none'; $('#hd').innerHTML = ''; if (window.G161) window.G161(g, cfg);      // 1.62 تصميم شاشة الدخول
  }
  // 1.98 كل خطوة دخول لها رابط (#/login/signin|account|forgot): زرّا الرجوع والتقدّم في المتصفح يتنقلان بين الخطوات، ورابط الصفحة المطلوب يُستعاد بعد الدخول
  var GSTEP = { fn: {}, cur: '' }; if (!/^#\/login\//.test(location.hash)) window.__afterLogin = location.hash;
  function gstep(k, fn) { GSTEP.fn[k] = fn; GSTEP.cur = k; var h = '#/login/' + k; if (location.hash === h) return; try { history[/^#\/login\//.test(location.hash) ? 'pushState' : 'replaceState'](null, '', h); } catch (e) { } }
  window.addEventListener('popstate', function () {
    if (!document.body.classList.contains('gating')) return; var m = /^#\/login\/(\w+)/.exec(location.hash); if (!m || m[1] === GSTEP.cur) return;
    if (m[1] === 'signin' && window.__gBackDefault) { GSTEP.fn = { signin: GSTEP.fn.signin }; return void window.__gBackDefault(); }      /* الرجوع للبداية = نفس زر «رجوع»: يخرج من الجلسة */
    var f = GSTEP.fn[m[1]]; if (f) f(); else try { history.replaceState(null, '', '#/login/' + GSTEP.cur); } catch (e) { }
  });
  function openGate() { $('#gate').style.display = 'none'; document.body.classList.remove('gating'); $('#app').style.display = '';
    if (/^#\/login\//.test(location.hash)) { try { history.replaceState(null, '', window.__afterLogin || location.pathname + location.search); } catch (e) { } } GSTEP.fn = {}; GSTEP.cur = ''; }
  function copy(txt, ok) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { ok && ok(); }, function () { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok && ok(); } catch (e) { } ta.remove(); }); }
  // ---------- تخزين صغير (مفتاح/قيمة) منفصل عن بيانات التطبيق
  function openKV(name, users) { return new Promise(function (res, rej) { var r = indexedDB.open(name, 1); r.onupgradeneeded = function () { var d = r.result; d.createObjectStore('kv', { keyPath: 'key' }); if (users) d.createObjectStore('users', { keyPath: 'username' }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; r.onblocked = function () { rej(new Error('التخزين المحلي محجوب')); }; }); }
  function kvGet(db, st, k) { return new Promise(function (res) { var q = db.transaction(st).objectStore(st).get(k); q.onsuccess = function () { res(q.result); }; }); }
  function kvAll(db, st) { return new Promise(function (res) { var q = db.transaction(st).objectStore(st).getAll(); q.onsuccess = function () { res(q.result); }; }); }
  function kvPut(db, st, v) { return new Promise(function (res, rej) { var t = db.transaction(st, 'readwrite'); t.objectStore(st).put(v); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }
  function kvDel(db, st, k) { return new Promise(function (res) { var t = db.transaction(st, 'readwrite'); t.objectStore(st).delete(k); t.oncomplete = res; }); }
  var fails = 0, until = 0;
  function throttleLeft() { return Math.ceil((until - Date.now()) / 1000); }
  function failed() { fails++; until = Date.now() + Math.min(60, Math.pow(2, fails)) * 1000; }
  function resetFails() { fails = 0; }
  // ---------- «البقاء مسجلاً» و«حفظ كلمة السر»: كلمة السر تُشفَّر بمفتاح جهاز AES-GCM غير قابل للتصدير مخزَّن في IndexedDB (لا نص صريح أبداً)
  var DAYS = 30;
  function makeRem(db) {
    var enc = new TextEncoder(), dec = new TextDecoder();
    async function devKey() { var r = await kvGet(db, 'kv', 'devkey'); if (r && r.k) return r.k; var k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await kvPut(db, 'kv', { key: 'devkey', k: k }); return k; }
    return {
      save: async function (u, pw, o) { var k = await devKey(), iv = H.rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(pw))); await kvPut(db, 'kv', { key: 'rem:' + u.toLowerCase(), u: u, iv: H.b64(iv), ct: H.b64(ct), stay: !!o.stay, fill: !!o.fill, exp: Date.now() + DAYS * 864e5, last: Date.now() }); await kvPut(db, 'kv', { key: 'prefs', stay: !!o.stay, fill: !!o.fill }); },
      get: function (u) { return kvGet(db, 'kv', 'rem:' + String(u || '').toLowerCase()); },
      pw: async function (r) { try { return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: H.ub64(r.iv) }, await devKey(), H.ub64(r.ct))); } catch (e) { return null; } },
      clear: async function (u) { await kvDel(db, 'kv', 'rem:' + String(u || '').toLowerCase()); },
      // 2.49 ثقة Google: بعد أول دخول بكلمة السر على هذا الجهاز تُحفظ مشفّرة بمفتاح الجهاز، فيكفي دخول Google بعدها (لا تُستعمل بلا اتصال، ويلغيها «قفل/خروج»)
      gsave: async function (u, pw) { var k = await devKey(), iv = H.rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(pw))); await kvPut(db, 'kv', { key: 'gtrust:' + u.toLowerCase(), u: u, iv: H.b64(iv), ct: H.b64(ct), exp: Date.now() + 90 * 864e5 }); },
      gget: async function (u) { var r = await kvGet(db, 'kv', 'gtrust:' + String(u || '').toLowerCase()); return r && r.exp > Date.now() ? r : null; },
      gclear: function (u) { return kvDel(db, 'kv', 'gtrust:' + String(u || '').toLowerCase()); },
      signOut: async function (u) { await kvDel(db, 'kv', 'gtrust:' + String(u || '').toLowerCase()); var r = await kvGet(db, 'kv', 'rem:' + String(u || '').toLowerCase()); if (!r) return; if (r.fill) { r.stay = false; await kvPut(db, 'kv', r); } else await kvDel(db, 'kv', 'rem:' + String(u).toLowerCase()); },
      prefs: async function () { return (await kvGet(db, 'kv', 'prefs')) || { stay: false, fill: false }; },
      setPrefs: function (stay, fill) { return kvPut(db, 'kv', { key: 'prefs', stay: !!stay, fill: !!fill }); },
      staying: async function () { var all = (await kvAll(db, 'kv')).filter(function (r) { return r.key.indexOf('rem:') === 0 && r.stay && r.exp > Date.now(); }); all.sort(function (a, b) { return b.last - a.last; }); return all[0] || null; }
    };
  }
  function remBox(p, hasSaved) { return '<div class="rembox"><label class="chk"><input type="checkbox" id="rmStay" ' + (p.stay ? 'checked' : '') + '> البقاء مسجلاً (لا يُطلب الدخول عند تحديث الصفحة أو إعادة فتح التطبيق)</label><label class="chk"><input type="checkbox" id="rmFill" ' + (p.fill ? 'checked' : '') + '> حفظ كلمة السر وتعبئتها تلقائياً</label><small class="small">لا تفعّل الخيارين على جهاز مشترك. تُحفظ كلمة السر مشفّرة بمفتاح الجهاز، ويلغي «قفل/خروج» البقاء مسجلاً.</small>' + (hasSaved ? '<br><a href="#" id="rmForget" class="small">نسيان كلمة السر المحفوظة على هذا الجهاز</a>' : '') + '</div>'; }
  window.HK = { gate: gate, openGate: openGate, copy: copy, openKV: openKV, kvGet: kvGet, kvAll: kvAll, kvPut: kvPut, kvDel: kvDel, throttleLeft: throttleLeft, failed: failed, resetFails: resetFails, esc: esc, $: $, makeRem: makeRem, remBox: remBox, gateCfg: gateCfg, bgCss: bgCss, splashHtml: splashHtml, bindVideo: bindVideo, showFatal: showFatal, GATE_DEF: GATE_DEF };
  // ======================================================= بوابة المستخدم
  async function userGate() {
    if (!window.ADMIN_PUB) { gate('<h2>هذه النسخة غير مرتبطة بمدير</h2><p class="small">استخدم ملف المستخدمين الذي يصدّره لك المدير من لوحة الإدارة (زر «تصدير نسخة المستخدمين»).</p>'); return; }
    if (!(window.crypto && window.crypto.subtle)) { showFatal('هذا المتصفح أو هذا السياق لا يوفّر التشفير (WebCrypto).'); return; }
    var db = await openKV('hissa_device'), nid = window.HNative ? await window.HNative.deviceId() : null, dev = await kvGet(db, 'kv', 'device'); if (!dev) { dev = { key: 'device', id: nid || H.newDeviceId(), maxSeen: 0 }; await kvPut(db, 'kv', dev); } else if (nid && dev.id !== nid) { dev.id = nid; await kvPut(db, 'kv', dev); }   // داخل التطبيق: معرّف الجهاز الأصلي (يبقى عند مسح بيانات التطبيق في أندرويد)
    var ctx = function () { return { deviceId: dev.id, now: Date.now(), maxSeen: dev.maxSeen }; }, REM = makeRem(db);
    async function attempt(name, pw) {                          // يتحقق من الكود المحفوظ والجهاز وكلمة السر
      name = String(name || '').trim(); var rec = name && await kvGet(db, 'kv', 'token:' + name.toLowerCase()), bad = 'اسم المستخدم أو كلمة السر غير صحيحة، أو لم يُفعَّل هذا الجهاز لهذا المستخدم';
      if (!rec) return { err: bad }; var p; try { p = await H.verify(window.ADMIN_PUB, rec.token); } catch (e) { return { err: 'الكود المحفوظ غير صالح — فعّل الجهاز من جديد' }; }
      var v = H.validate(p, ctx()); if (!v.ok) return { reason: v.reason, err: H.REASONS[v.reason] }; if (!(await H.checkPw(pw, p))) return { err: bad }; return { ok: true, p: p };
    }
    // 1.89 مزامنة الحساب بين الأجهزة: مفتاح الخزنة يُشتق في الجهاز من (البريد + كلمة سر الحساب) بنفس اشتقاق «☁ النسخ والمزامنة»؛ كلمة السر لا تغادر الجهاز
    async function vaultCred(u, pw) { var m = /^em_(.+?)(_r\d+)?$/.exec(String(u || '')), id = m ? m[1] : String(u || ''); if (!id || !pw) return null; var k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('hissa-vault-v1:' + id.trim().toLowerCase()), iterations: 310000 }, k, 512)); return { id: id, vid: H.b64u(b.slice(0, 16)), auth: H.b64u(b.slice(16, 32)), enc: H.b64u(b.slice(32, 64)) }; }
    window.HK.vaultCred = vaultCred;
    async function enter(p, pw, stay) { resetFails(); dev.maxSeen = Math.max(dev.maxSeen || 0, Date.now()); await kvPut(db, 'kv', dev); var key = await H.dataKey(pw, p.sd, p.it), vcred = await vaultCred(p.u, pw).catch(function () { return null; }); openGate(); window.HApp.start({ mode: 'user', dbName: 'hissa_u_' + p.u.toLowerCase(), key: key, vcred: vcred, base: window.BASE_SETTINGS, userLabel: p.n, exp: p.exp, lockMin: 30, stay: !!stay, signOut: function () { return REM.signOut(p.u); },
      aiToken: async function () { var r = await kvGet(db, 'kv', 'token:' + p.u.toLowerCase()); return r && r.token; },     // الوسيط يتحقق من توقيع كود التفعيل؛ لا مفتاح سري في التطبيق
      legacyKeys: async function (pw, tokenText) {            // مفاتيح قديمة لهذا المستخدم: من الأكواد السابقة المحفوظة أو من كود قديم يلصقه المستخدم
        var toks = tokenText ? [tokenText] : (await kvAll(db, 'kv')).filter(function (r) { return r.key.indexOf('prev:' + p.u.toLowerCase() + ':') === 0; }).map(function (r) { return r.token; }), keys = [];
        for (var i = 0; i < toks.length; i++) { try { var po = await H.verify(window.ADMIN_PUB, toks[i]); if (po.u && po.u.toLowerCase() === p.u.toLowerCase() && await H.checkPw(pw, po)) keys.push(await H.dataKey(pw, po.sd, po.it)); } catch (e) { } } return keys;
      } }); }
    function activate(msg) {
      gate('<h2>تفعيل هذا الجهاز</h2>' + (msg ? '<div class="gerr" id="amsg">' + esc(msg) + '</div>' : '') + '<p class="small">أرسل «رمز الجهاز» للمدير ليعطيك كود التفعيل (حدّ أقصى جهازان لكل مستخدم)، ثم الصقه هنا.</p><label>رمز هذا الجهاز</label><div class="gdev"><code id="devId">' + dev.id + '</code> <button class="sec sm" id="cpDev">نسخ</button></div><label>كود التفعيل</label><textarea id="actCode" rows="4" placeholder="الصق الكود هنا"></textarea><p><button id="actBtn">تفعيل</button> <button class="sec" id="toLogin">لدي تفعيل — الدخول</button></p>');
      $('#cpDev').onclick = function () { copy(dev.id, function () { $('#cpDev').textContent = 'تم النسخ'; }); }; $('#toLogin').onclick = function () { login(); };
      $('#actBtn').onclick = async function () { var code = $('#actCode').value.replace(/\s+/g, ''); try { var p = await H.verify(window.ADMIN_PUB, code), v = H.validate(p, ctx()); if (!v.ok) { activate(H.REASONS[v.reason]); return; } var oldT = await kvGet(db, 'kv', 'token:' + p.u.toLowerCase()); if (oldT && oldT.token !== code) { try { var po = await H.verify(window.ADMIN_PUB, oldT.token); if (po.sd !== p.sd) await kvPut(db, 'kv', { key: 'prev:' + p.u.toLowerCase() + ':' + String(po.sd).slice(0, 12), token: oldT.token, u: p.u, at: Date.now() }); } catch (e) { } }   // يُحفظ الكود السابق ليمكن فكّ بيانات المفتاح القديم لاحقاً
        await kvPut(db, 'kv', { key: 'token:' + p.u.toLowerCase(), token: code, u: p.u }); login(p.u, 'تم تفعيل الجهاز للمستخدم «' + p.n + '». أدخل كلمة السر.'); } catch (e) { activate(e.message); } };
    }
    async function login(prefill, note) {
      var pr = await REM.prefs(), sr = prefill ? await REM.get(prefill) : null;
      gate('<h2>تسجيل الدخول</h2>' + (note ? '<div class="gok">' + esc(note) + '</div>' : '') + '<label>اسم المستخدم</label><input id="lu" autocomplete="username" value="' + esc(prefill || '') + '"><label>كلمة السر</label><input id="lp" type="password" autocomplete="current-password"><label class="chk"><input type="checkbox" id="showpw"> إظهار كلمة السر (للتأكد مما كتبته ولغة لوحة المفاتيح)</label><div id="lerr"></div>' + remBox(pr, !!(sr && sr.fill)) + '<p><button id="lbtn">دخول</button> <button class="sec" id="toAct">تفعيل / تجديد الكود</button></p>');
      $('#showpw').onchange = function () { $('#lp').type = this.checked ? 'text' : 'password'; };
      $('#toAct').onclick = function () { activate(); };
      var forgot = false, fill = async function () { var r = await REM.get($('#lu').value.trim()); if (r && r.fill && !$('#lp').value && !forgot) { var pw = await REM.pw(r); if (pw && !forgot) $('#lp').value = pw; } }; fill(); $('#lu').addEventListener('change', fill);
      var fg = $('#rmForget'); if (fg) fg.onclick = async function (e) { e.preventDefault(); forgot = true; await REM.clear($('#lu').value); await REM.setPrefs(false, false); $('#lp').value = ''; $('#rmFill').checked = false; $('#rmStay').checked = false; fg.remove(); };
      function fail(m) { failed(); $('#lerr').innerHTML = '<div class="gerr">' + esc(m) + '</div>'; }
      var go = async function () {
        var left = throttleLeft(); if (left > 0) { $('#lerr').innerHTML = '<div class="gerr">انتظر ' + left + ' ثانية قبل المحاولة</div>'; return; }
        var name = $('#lu').value.trim(), pw = $('#lp').value, r = await attempt(name, pw);
        if (!r.ok) { if (r.reason === 'expired' || r.reason === 'device') activate(r.err); else fail(r.err); return; }
        var stay = $('#rmStay').checked, fl = $('#rmFill').checked; if (stay || fl) await REM.save(r.p.u, pw, { stay: stay, fill: fl }); else { await REM.clear(r.p.u); await REM.setPrefs(false, false); } await enter(r.p, pw, stay);
      };
      $('#lbtn').onclick = go; $('#lp').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    }
    // ---------- 0.96: الدخول بالبريد — موقع الأخصائيين خلف Cloudflare Access يعطي رخصة بريد الأخصائي من /api/lic (موقّعة بمفتاح المدير)،
    // وكلمة سر محلية يختارها الأخصائي مرة واحدة تشفّر بياناته على هذا الجهاز (لا يفتحها من يصل لبريده فقط). إن رُبط بحساب قديم (lu)
    // يكتب كلمة سره القديمة مرة واحدة فيُستعمل نفس مفتاح البيانات، فتظهر عملاؤه كما هي.
    async function emLic() {
      if (location.protocol === 'file:' || !window.fetch) return null;
      var ua = navigator.userAgent || '', lab = (/Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'جهاز') + ' • ' + (/Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'متصفح');
      try { var r = await fetch('/api/lic?d=' + encodeURIComponent(dev.id) + '&l=' + encodeURIComponent(lab), { cache: 'no-store', credentials: 'same-origin' }), j = await r.json().catch(function () { return {}; }); if (r.ok && j.lic) return j; if (r.status === 403 && j.code) return j; if (r.status === 401 && j.google && window.GOOGLE_CID) return { signin: 1 }; return null; }
      catch (e) { var acc = (await kvAll(db, 'kv')).filter(function (x) { return x.key.indexOf('emacct:') === 0; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); })[0]; if (!acc) return null; var t = await kvGet(db, 'kv', 'token:' + acc.u.toLowerCase()); return t ? { lic: t.token, email: acc.em, offline: true } : null; }
    }
    function emNo(j) { gate('<h2>لم يُفعَّل حسابك بعد</h2><div class="gerr">' + esc(j.error || 'هذا البريد غير مسجّل') + '</div><p class="small">دخلت بالبريد <b dir="ltr">' + esc(j.email || '') + '</b>. اطلب من إدارة «زنها» إضافة بريدك أو تفعيله، ثم أعد تحميل الصفحة.</p><p><button class="sec" id="emOld">الدخول بالطريقة القديمة (اسم المستخدم وكلمة السر)</button></p>' + (window.GOOGLE_CID ? '<p><button class="link" id="emOut" type="button">تسجيل الخروج والدخول بحساب آخر</button></p>' : '')); $('#emOld').onclick = function () { oldFlow(); }; if ($('#emOut')) $('#emOut').onclick = async function () { await apost('/api/auth/logout', {}); location.reload(); }; }
    async function emailFlow(x) {
      gstep('account', function () { emailFlow(x); });
      var p; try { p = await H.verify(window.ADMIN_PUB, x.lic); } catch (e) { try { p = window.TRIAL_PUB ? await H.verify(window.TRIAL_PUB, x.lic) : null; if (!p || p.trial !== 1 || !p.exp || p.exp - (p.iat || 0) > 15 * 86400) p = null; } catch (e2) { p = null; } if (!p) return emNo({ error: 'رخصة حسابك غير صالحة. تواصل مع الإدارة.', email: x.email }); }      // 1.65 رخصة التجربة المجانية: مفتاح التجارب فقط، trial:1 ومدتها ≤ 15 يوماً
      var em = String(x.email || '').toLowerCase(); if (p.t !== 'em' || String(p.em || '').toLowerCase() !== em) return emNo({ error: 'الرخصة لا تخص هذا البريد.', email: em });
      if (p.exp && p.exp * 1000 < Date.now()) return emNo({ error: 'انتهى اشتراكك في «زنها Pro». تواصل مع الإدارة للتجديد.', email: em });
      x.pl = typeof p.pl === 'string' ? p.pl : ''; x.lim = p.lim && typeof p.lim === 'object' ? p.lim : null; x.ltrial = p.trial === 1 ? 1 : 0;      // 2.82 الباقة وحدودها من الرخصة الموقّعة نفسها (مش من رد الخادم)
      var acct = await kvGet(db, 'kv', 'emacct:' + em), rs = acct ? null : await kvGet(db, 'kv', 'emreset:' + em), u = acct ? acct.u : rs ? rs.u : (p.lu ? String(p.lu) : 'em_' + em);      // 1.64 rs: بدء جديد بعد «نسيت كلمة السر» (قاعدة بيانات جديدة، والقديمة تبقى)
      var P = function (a) { return { u: a.u, n: p.n, exp: p.exp, sd: a.sd, it: a.it }; };
      var keep = async function (a) { EMCUR = { a: a, em: em, x: x }; a.at = Date.now(); await kvPut(db, 'kv', a); await kvPut(db, 'kv', { key: 'token:' + a.u.toLowerCase(), token: x.lic, u: a.u, em: 1 }); };
      var st = await REM.staying(); if (x.needProf) x.needWa = 0;      // 2.35: شاشة «ملفك» بعد الدخول بتطلب الجوال، فمفيش خانة واتساب منفصلة
      if (acct && st && !x.needWa && st.u.toLowerCase() === acct.u.toLowerCase()) { var pw0 = await REM.pw(st); if (pw0 && await H.checkPw(pw0, acct)) { await keep(acct); await REM.save(acct.u, pw0, { stay: true, fill: st.fill }); if (!x.offline) await REM.gsave(acct.u, pw0); return enter(P(acct), pw0, true); } await REM.clear(st.u); }
      if (acct && !x.offline && !x.needWa) { var gt = await REM.gget(acct.u), pwg = gt ? await REM.pw(gt) : null; if (pwg && await H.checkPw(pwg, acct)) { await keep(acct); await REM.gsave(acct.u, pwg); if (x.needPw) apost('/api/auth/setpw', { h: await acctHash(em, pwg) }).catch(function () { }); return enter(P(acct), pwg, false); } if (gt) await REM.gclear(acct.u); }      // 2.49 دخول Google موثَّق: لا تُطلب كلمة سر الجهاز مرة أخرى
      var pr = await REM.prefs(), hello = '<h2>' + (x.needPw && !acct ? 'أكمل حسابك يا ' : 'مرحباً ') + esc(p.n || '') + '</h2><p class="small">دخلت بالبريد <b dir="ltr">' + esc(em) + '</b>' + (x.offline ? ' (بلا اتصال — تُستعمل آخر رخصة محفوظة)' : '') + '.</p>' + (p.trial ? '<div class="gok">🎁 تجربتك المجانية: باقٍ <b>' + Math.max(0, Math.ceil((p.exp * 1000 - Date.now()) / 864e5)) + '</b> يوماً</div>' : '');
      var old = !acct && !rs && p.lu ? await kvGet(db, 'kv', 'token:' + String(p.lu).toLowerCase()) : null, po = null; if (old && !old.em) { try { po = await H.verify(window.ADMIN_PUB, old.token); } catch (e) { po = null; } }
      if (x.pw && !x.needWa && (acct ? await H.checkPw(x.pw, acct) : !old)) { var a0 = acct || Object.assign({ key: 'emacct:' + em, em: em, u: u }, await H.makeVerifier(x.pw)); await keep(a0); if (rs) await kvDel(db, 'kv', 'emreset:' + em); var pr0 = await REM.prefs(); if (pr0.stay || pr0.fill) await REM.save(a0.u, x.pw, { stay: pr0.stay, fill: pr0.fill }); if (!x.offline) await REM.gsave(a0.u, x.pw); return enter(P(a0), x.pw, pr0.stay); }      // 1.65 كلمة سر الحساب = كلمة سر الجهاز
      if (acct) gate(hello + '<label for="ep">كلمة سر هذا الجهاز</label><input id="ep" type="password" autocomplete="current-password"><div id="eerr"></div>' + remBox(pr, false) + '<p><button id="ebtn">دخول</button></p><p class="small">كلمة السر هذه تفتح بياناتك المحفوظة على هذا الجهاز، وتُطلب مرة واحدة فقط: بعدها يكفي دخولك بحساب Google على هذا الجهاز. <button class="link" id="eforgot" type="button">نسيت كلمة السر؟</button></p>');
      else if (po) gate(hello + '<div class="gok">رُبط بريدك بحسابك السابق «' + esc(po.n || p.lu) + '». اكتب كلمة سرك المعتادة مرة واحدة لتبقى بياناتك كما هي، وبعدها تدخل ببريدك.</div><label for="ep">كلمة سرك الحالية في «زنها Pro»</label><input id="ep" type="password" autocomplete="current-password"><div id="eerr"></div>' + remBox(pr, false) + '<p><button id="ebtn">متابعة</button></p>');
      // 1.93 جهاز جديد بـ Google وللحساب كلمة سر على الخادم: تُطلب «كلمة سر حسابك» ويتحقق منها الخادم (كلمة سر واحدة على كل الأجهزة)، لا كلمة جديدة للجهاز
      var acctPw = !acct && !po && !x.needPw && !x.pw && !x.offline && !!window.GOOGLE_CID, M = { reset: 0 };
      var acctForm = function () { return '<label for="ep">' + (M.reset ? 'كلمة سر جديدة لحسابك' : 'كلمة سر حسابك') + '</label><input id="ep" type="password" autocomplete="' + (M.reset ? 'new-password' : 'current-password') + '">' + (M.reset ? '<label for="ep2">تأكيدها</label><input id="ep2" type="password" autocomplete="new-password">' : ''); };
      if (acctPw) gate(hello + '<p class="small" id="eacctTip">اكتب كلمة سر حسابك في «زنها Pro»، وهي نفسها على كل أجهزتك.</p><div id="eacct">' + acctForm() + '</div><div id="eerr"></div>' + remBox(pr, false) + '<p><button id="ebtn">دخول</button></p><p class="small"><button class="link" id="eacctfg" type="button">نسيت كلمة سر حسابك؟</button></p>');
      else if (!acct && !po) gate(hello + '<p class="small">اختر كلمة سر لهذا الجهاز (8 أحرف على الأقل). تشفّر بيانات عملائك على هذا الجهاز، فلا يفتحها من يصل إلى بريدك وحده.</p><label for="ep">كلمة سر الجهاز</label><input id="ep" type="password" autocomplete="new-password"><label for="ep2">تأكيدها</label><input id="ep2" type="password" autocomplete="new-password"><div id="eerr"></div>' + remBox(pr, false) + '<p><button id="ebtn">ابدأ</button></p>');
      if (x.needWa && !x.offline) { var eb = $('#eerr'); if (eb) eb.insertAdjacentHTML('beforebegin', '<div class="wabox">' + waBox() + '</div>'); if (x.pw && $('#ep')) { $('#ep').value = x.pw; if ($('#ep2')) $('#ep2').value = x.pw; } }
      var bad = function (m, form) { if (!form) failed(); $('#eerr').innerHTML = '<div class="gerr">' + esc(m) + '</div>'; };
      var go = async function () {
        var left = throttleLeft(); if (left > 0) return bad('انتظر ' + left + ' ثانية قبل المحاولة', 1); var pw = $('#ep').value, a = acct;
        if (acct) { if (!(await H.checkPw(pw, acct))) return bad('كلمة السر غير صحيحة'); }
        else if (po) { if (!(await H.checkPw(pw, po))) return bad('كلمة السر غير صحيحة'); a = { key: 'emacct:' + em, em: em, u: po.u, sv: po.sv, sd: po.sd, it: po.it, vf: po.vf }; }
        else if (acctPw && !M.reset) { if (!pw) return bad('اكتب كلمة سر حسابك', 1); var ck = await apost('/api/auth/password', { email: em, h: await acctHash(em, pw) }); if (!ck.ok) return bad(ck.code === 'wrong' ? 'كلمة سر حسابك غير صحيحة. إن نسيتها اضغط «نسيت كلمة سر حسابك؟» بالأسفل.' : (ck.error || 'تعذّر التحقق من كلمة السر'), ck.code !== 'wrong'); a = Object.assign({ key: 'emacct:' + em, em: em, u: u }, await H.makeVerifier(pw)); }
        else if (acctPw && M.reset) { if (pw.length < 8) return bad('كلمة السر 8 أحرف على الأقل', 1); if (pw !== $('#ep2').value) return bad('كلمتا السر غير متطابقتين', 1); var rs2 = await apost('/api/auth/setpw', { h: await acctHash(em, pw) }); if (!rs2.ok) return bad(rs2.error || 'تعذّر حفظ كلمة السر الجديدة', 1); a = Object.assign({ key: 'emacct:' + em, em: em, u: u }, await H.makeVerifier(pw)); }
        else { if (pw.length < 8) return bad('كلمة السر 8 أحرف على الأقل', 1); if (pw !== $('#ep2').value) return bad('كلمتا السر غير متطابقتين', 1); a = Object.assign({ key: 'emacct:' + em, em: em, u: u }, await H.makeVerifier(pw)); }
        if (x.needWa && $('#ewa')) { var wa = waVal(); if (!wa) return bad('اكتب رقم واتساب صحيحاً (مثل 1001234567 بعد اختيار الدولة)', 1); var pf = await apost('/api/profile', { wa: wa }); if (!pf.ok && pf.code !== 'access') return bad(pf.error || 'تعذّر حفظ رقم الواتساب', 1); x.needWa = 0; }      // 1.88
        if (x.needPw) { var sp = await apost('/api/auth/setpw', { h: await acctHash(em, pw) }); if (!sp.ok) console.warn('setpw', sp.error); }      // 1.65
        await keep(a); if (rs) await kvDel(db, 'kv', 'emreset:' + em); var stay = $('#rmStay').checked, fl = $('#rmFill').checked; if (stay || fl) await REM.save(a.u, pw, { stay: stay, fill: fl }); else { await REM.clear(a.u); await REM.setPrefs(false, false); }
        if (!x.offline) await REM.gsave(a.u, pw);
        await enter(P(a), pw, stay);
      };
      var afg = $('#eacctfg'); if (afg) afg.onclick = function () {      // 1.93 نسيت كلمة سر الحساب: دخولك بـ Google يكفي لتعيين كلمة جديدة لحسابك
        M.reset = 1; if ($('#gback')) $('#gback').onclick = function () { emailFlow(x); }; $('#eacct').innerHTML = acctForm(); $('#eacctTip').textContent = 'دخلت بحساب Google، فيمكنك تعيين كلمة سر جديدة لحسابك الآن. استعملها بعد ذلك على كل أجهزتك.'; afg.parentNode.remove(); $('#eerr').innerHTML = ''; $('#ebtn').textContent = 'احفظ وادخل'; $('#ep').focus();
        $('#ep').onkeydown = function (e) { if (e.key === 'Enter' && !$('#ep2')) go(); }; if ($('#ep2')) $('#ep2').onkeydown = function (e) { if (e.key === 'Enter') go(); };
      };
      var fgt = $('#eforgot'); if (fgt) fgt.onclick = function () {      // 1.64 «نسيت كلمة السر؟»: لا يمكن فك تشفير بيانات هذا الجهاز بدونها؛ نبدأ دخولاً جديداً ونسترجع العملاء من النسخة الاحتياطية بكود الاسترداد
        gstep('forgot', function () { fgt.onclick(); }); gate('<h2>نسيت كلمة السر؟</h2><p class="small">كلمة سر الجهاز هي مفتاح تشفير بيانات عملائك عليه، ولا يملك أحد نسخة منها، حتى «زنها».</p><div class="gok"><b>إن كنت فعّلت «حماية البيانات»</b> فبياناتك محفوظة مشفّرة على المحطة: ابدأ دخولاً جديداً على هذا الجهاز، ثم اختر «استرجاع عملائي» واكتب <b>كود الاسترداد</b> الذي حفظته.</div><p class="small">بيانات هذا الجهاز القديمة لا تُحذف، وتبقى مقفلة إن تذكّرت كلمة السر لاحقاً (تواصل مع الإدارة لفتحها).</p><p><button id="fgNew">ابدأ من جديد واسترجع عملائي</button></p><p><button class="sec" id="fgBack">تذكّرتها — رجوع</button></p>');
        $('#fgBack').onclick = function () { emailFlow(x); }; if ($('#gback')) $('#gback').onclick = function () { emailFlow(x); };
        $('#fgNew').onclick = async function () { x.needPw = !!window.GOOGLE_CID; if (!confirm('سيُنشأ دخول جديد على هذا الجهاز بكلمة سر جديدة، وتبقى بياناتك القديمة مقفلة كما هي. متابعة؟')) return; var t = Date.now(); await kvPut(db, 'kv', Object.assign({}, acct, { key: 'emacct_old:' + em + ':' + t })); await kvPut(db, 'kv', { key: 'emreset:' + em, u: 'em_' + em + '_r' + t, at: t }); await kvDel(db, 'kv', 'emacct:' + em); await REM.clear(acct.u); emailFlow(x); };
      };
      $('#ebtn').onclick = go; $('#ep').onkeydown = function (e) { if (e.key === 'Enter' && !$('#ep2')) go(); }; if ($('#ep2')) $('#ep2').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    }
    // ---------- 1.66 تغيير كلمة السر من الإعدادات: يعيد تشفير بيانات الجهاز بالمفتاح الجديد، ويحدّث كلمة سر الحساب على الخادم
    var EMCUR = null;
    window.HK.acct = function () { return EMCUR ? { email: EMCUR.em, google: !!window.GOOGLE_CID } : null; };
    window.HK.emx = function () { return EMCUR ? EMCUR.x : null; };      // 2.35 ملف الأخصائي (needProf/prof من /api/lic)
    window.HK.changePw = async function (oldPw, newPw) {
      if (!EMCUR) throw new Error('تغيير كلمة السر متاح لحسابات البريد فقط'); if (String(newPw).length < 8) throw new Error('كلمة السر الجديدة 8 أحرف على الأقل');
      if (!(await H.checkPw(oldPw, EMCUR.a))) throw new Error('كلمة السر الحالية غير صحيحة');
      var em = EMCUR.em, srv = window.GOOGLE_CID ? await apost('/api/auth/setpw', { h: await acctHash(em, newPw), old: await acctHash(em, oldPw) }) : { ok: true };
      if (!srv.ok && srv.code !== 'auth') throw new Error(srv.error || 'تعذّر تحديث كلمة السر على الخادم');
      var nv = await H.makeVerifier(newPw), key = await H.dataKey(newPw, nv.sd, nv.it); await window.HApp.reencrypt(key);
      var a2 = Object.assign({}, EMCUR.a, nv); await kvPut(db, 'kv', a2); EMCUR.a = a2;
      try { var vc2 = await vaultCred(a2.u, newPw); if (vc2 && window.HApp.vaultRekey) await window.HApp.vaultRekey(vc2); } catch (e) { console.warn('vault rekey', e); }      // 1.89: الخزنة تنتقل للمفتاح الجديد
      var st = await REM.staying(), pr = await REM.prefs(); if ((st && st.u.toLowerCase() === a2.u.toLowerCase()) || pr.fill) await REM.save(a2.u, newPw, { stay: !!(st && st.u.toLowerCase() === a2.u.toLowerCase()), fill: pr.fill }); else await REM.clear(a2.u); if (await REM.gget(a2.u)) await REM.gsave(a2.u, newPw);      // 2.49
      return { server: srv.ok };
    };
    // ---------- 1.65 الدخول بحساب Google أو بالبريد وكلمة السر (خطة «زنها السحابي» المرحلة 1). أول دخول بـ Google = تجربة مجانية 14 يوماً.
    // 1.88 رقم واتساب الأخصائي (مرة واحدة عند التسجيل أو أول دخول بعد التحديث): مفتاح الدولة + الرقم، يُحفظ في حسابه لدى «زنها» للتواصل
    var WA_CC = [['20', 'مصر'], ['966', 'السعودية'], ['971', 'الإمارات'], ['965', 'الكويت'], ['974', 'قطر'], ['973', 'البحرين'], ['968', 'عُمان'], ['962', 'الأردن'], ['964', 'العراق'], ['970', 'فلسطين'], ['961', 'لبنان'], ['963', 'سوريا'], ['967', 'اليمن'], ['249', 'السودان'], ['218', 'ليبيا'], ['216', 'تونس'], ['213', 'الجزائر'], ['212', 'المغرب']];
    function waGuess() { var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { } var m = { 'Asia/Riyadh': '966', 'Asia/Dubai': '971', 'Asia/Kuwait': '965', 'Asia/Qatar': '974', 'Asia/Bahrain': '973', 'Asia/Muscat': '968', 'Asia/Amman': '962', 'Asia/Baghdad': '964', 'Asia/Gaza': '970', 'Asia/Hebron': '970', 'Asia/Beirut': '961', 'Asia/Damascus': '963', 'Asia/Aden': '967', 'Africa/Khartoum': '249', 'Africa/Tripoli': '218', 'Africa/Tunis': '216', 'Africa/Algiers': '213', 'Africa/Casablanca': '212' }; return m[z] || '20'; }
    function waBox() { var g = waGuess(); return '<label for="ewa">رقم واتساب للتواصل معك</label><div class="warow"><select id="ewacc" aria-label="مفتاح الدولة">' + WA_CC.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === g ? ' selected' : '') + '>' + c[1] + ' ‎+' + c[0] + '</option>'; }).join('') + '<option value="">دولة أخرى</option></select><input id="ewa" type="tel" inputmode="tel" dir="ltr" autocomplete="tel-national" placeholder="1001234567"></div><p class="small">لنتواصل معك بخصوص حسابك وتجربتك فقط. لا يظهر لعملائك.</p>'; }
    function waVal() { var cc = $('#ewacc').value, n = String($('#ewa').value || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d+]/g, ''); if (!cc) return n.charAt(0) === '+' ? n : (n.slice(0, 2) === '00' ? '+' + n.slice(2) : ''); n = n.replace(/^\+/, '').replace(new RegExp('^(00)?' + cc), '').replace(/^0+/, ''); return /^\d{6,13}$/.test(n) ? '+' + cc + n : ''; }
    async function apost(path, body) { try { var r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body || {}) }), j = await r.json().catch(function () { return {}; }); j.ok = r.ok && j.ok !== false; return j; } catch (e) { return { ok: false, error: 'لا اتصال بالإنترنت' }; } }
    async function acctHash(em, pw) { var k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('zenha-acct-v1:' + String(em).trim().toLowerCase()), iterations: 310000 }, k, 256)); return H.b64u(b); }      // كلمة السر لا تغادر الجهاز؛ يصل الخادمَ ناتج الاشتقاق فقط
    window.__gBackDefault = async function () { try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch (e) { } signin(); };      // 1.94 الرجوع العام: شاشة الدخول الأولى
    function signin(msg) {
      gstep('signin', function () { signin(); });
      gate('<h2>أهلاً بك في «زنها Pro»</h2><p class="small">ادخل بحساب Google، أو ببريدك وكلمة سرك.</p><div id="gbtn" class="gbtn" aria-live="polite"></div><div class="gor"><span>أو</span></div>'
        + '<label for="sem">البريد الإلكتروني</label><input id="sem" type="email" dir="ltr" autocomplete="username"><label for="spw">كلمة السر</label><input id="spw" type="password" autocomplete="current-password"><div id="serr">' + (msg ? '<div class="gerr">' + esc(msg) + '</div>' : '') + '</div>'
        + '<p><button id="sgo">دخول</button></p><p class="small"><button class="link" id="sforgot" type="button">نسيت كلمة السر؟</button></p><p class="small">أول مرة؟ <b>الدخول بحساب Google</b> يبدأ تجربتك المجانية <b>14 يوماً</b> فوراً.</p><p class="small"><button class="link" id="sold" type="button">الدخول القديم (اسم المستخدم وكود التفعيل)</button></p>', false);
      var bad = function (m) { $('#serr').innerHTML = '<div class="gerr">' + esc(m) + '</div>'; }, busy = function (b) { $('#sgo').disabled = b; $('#sgo').textContent = b ? 'جارٍ الدخول…' : 'دخول'; };
      var after = async function (extra) { var x = await emLic(); if (x && x.lic) return emailFlow(Object.assign(x, extra || {})); if (x && !x.signin) return emNo(x); busy(false); bad('تعذّر الدخول. حاول مرة أخرى.'); };
      $('#sold').onclick = function () { oldFlow(); };
      $('#sforgot').onclick = function () { $('#serr').innerHTML = '<div class="gok"><b>نسيت كلمة السر؟</b> اضغط «المتابعة باستخدام Google» بالأعلى بنفس بريدك. بعد الدخول:<br>• إن تذكّرت كلمة سر هذا الجهاز تدخل كالمعتاد، ومن «الإعدادات ← الحساب وكلمة السر» تغيّرها.<br>• وإن لم تتذكرها اختر «نسيت كلمة السر؟» هناك: تبدأ بكلمة سر جديدة وتسترجع عملاءك بكود الاسترداد.</div>'; var g = $('#gbtn'); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'center' }); };
      $('#sgo').onclick = async function () { var em = $('#sem').value.trim().toLowerCase(), pw = $('#spw').value; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return bad('اكتب بريدك الإلكتروني'); if (pw.length < 8) return bad('كلمة السر 8 أحرف على الأقل'); busy(true); var r = await apost('/api/auth/password', { email: em, h: await acctHash(em, pw) }); if (!r.ok) { busy(false); return bad((r.error || 'البريد أو كلمة السر غير صحيحة') + (r.code === 'wrong' ? '. إن نسيتها: ادخل بزر Google بالأعلى ثم «نسيت كلمة سر حسابك؟».' : '')); } after({ pw: pw }); };
      $('#spw').onkeydown = function (e) { if (e.key === 'Enter') $('#sgo').click(); };
      var onCred = async function (resp) { $('#gbtn').classList.add('wait'); var r = await apost('/api/auth/google', { cred: resp && resp.credential }); $('#gbtn').classList.remove('wait'); if (!r.ok) return bad(r.error || 'تعذّر الدخول بحساب Google'); after({ needPw: !r.hasPw, isTrial: r.trial }); };
      window.__zgCred = onCred;      // للاختبار فقط: محاكاة رد Google
      var init = function () { try { google.accounts.id.initialize({ client_id: window.GOOGLE_CID, callback: onCred, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, context: 'signin', itp_support: true }); google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', locale: 'ar', width: Math.max(220, Math.min(380, ($('#gbtn').clientWidth || 340))) }); } catch (e) { $('#gbtn').innerHTML = '<p class="small">تعذّر تشغيل زر Google.</p>'; } };
      if (window.google && google.accounts && google.accounts.id) init(); else { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = init; sc.onerror = function () { $('#gbtn').innerHTML = '<p class="small">تعذّر تحميل زر Google. تحقق من الاتصال، أو ادخل بالبريد وكلمة السر.</p>'; }; document.head.appendChild(sc); }
    }
    var emx = await emLic(); if (emx) { if (emx.lic) return emailFlow(emx); if (emx.signin) return signin(); return emNo(emx); }
    return oldFlow();
    async function oldFlow() {
    // دخول تلقائي لمن اختار «البقاء مسجلاً»
    var st = await REM.staying();
    if (st) { var pw0 = await REM.pw(st), r0 = pw0 ? await attempt(st.u, pw0) : { err: 'تعذّر قراءة كلمة السر المحفوظة' }; if (r0.ok) { await REM.save(r0.p.u, pw0, { stay: true, fill: st.fill }); await enter(r0.p, pw0, true); return; } await REM.clear(st.u); login(st.u, 'انتهت جلسة «البقاء مسجلاً»: ' + (r0.err || '') + '. أدخل كلمة السر.'); return; }
    var ts = (await kvAll(db, 'kv')).filter(function (r) { return r.key.indexOf('token:') === 0 && !r.em; }); if (ts.length) login(ts.length === 1 ? ts[0].u : ''); else activate();
    }
  }
  var fl = function (e) { showFatal(e && e.message || e); };
  if (MODE === 'user') window.HAuth = { ready: userGate().catch(fl) };
})();
