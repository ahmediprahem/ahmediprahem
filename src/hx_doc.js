// ================= 2.07 ملفات الفحوص في الشات (صورة أو PDF) — مشتركة بين «زنها» و«زنها Pro» (تُلحق بـ hx_crypto.js عند البناء)
// الملف يُشفَّر على الجهاز بمفتاح AES-GCM عشوائي ← يُرفع نصاً مشفّراً على أجزاء عبر مسار الرسائل الصوتية نفسه (/v1/vm) ← المفتاح يسافر داخل الرسالة المشفّرة طرفاً لطرف.
// المحطة لا ترى الملف وتحذفه بعد 14 يوماً (2.37؛ كان 7)، والأخصائي يحفظ ما يريده من القيم في الملف الطبي. لا جداول جديدة.
(function (root) {
  var CH = 600000, TTL = 14 * 86400000, MAX = 4 * 1024 * 1024, C = root.crypto, SB = C && C.subtle, urls = {}, reg = {};
  var MIME = /^(image\/(jpeg|png|webp)|application\/pdf)$/;
  var b64u = function (buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var unb64u = function (s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var nm = function (s) { return String(s || '').replace(/[<>"'`\\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); };
  function upload(blob, name, post, keep) {            // post(path, obj) → Promise(json) موقّع من التطبيق؛ keep (2.38) نسخة الأخصائي الدائمة
    if (!SB) return Promise.reject(new Error('متصفحك لا يدعم التشفير'));
    if (!blob || !MIME.test(blob.type)) return Promise.reject(new Error('أرسل صورة أو ملف PDF فقط'));
    if (blob.size > MAX) return Promise.reject(new Error('الملف أكبر من 4 ميجابايت'));
    var key, iv = C.getRandomValues(new Uint8Array(12));
    return SB.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']).then(function (k) { key = k; return blob.arrayBuffer(); })
      .then(function (buf) { return SB.encrypt({ name: 'AES-GCM', iv: iv }, key, buf); })
      .then(function (ct) {
        var s = b64u(ct), parts = []; for (var i = 0; i < s.length; i += CH) parts.push(s.slice(i, i + CH)); if (parts.length > 10) throw new Error('الملف أكبر من المسموح');
        return post('/v1/vm/put', { i: 0, d: keep ? 2 : 1, c: parts[0] }).then(function (j) { var k = j.k, ch = Promise.resolve(); parts.slice(1).forEach(function (p, i) { ch = ch.then(function () { return post('/v1/vm/put', { k: k, i: i + 1, c: p }); }); }); return ch.then(function () { return { k: k, n: parts.length }; }); });
      }).then(function (o) { return SB.exportKey('raw', key).then(function (raw) { var meta = { k: o.k, n: o.n, a: b64u(raw), iv: b64u(iv), m: blob.type, nm: nm(name), sz: blob.size, x: keep ? 8e15 : Date.now() + TTL }; if (keep) meta.keep = 1; urls[o.k] = blob; return meta; }); });
  }
  function clean(v) {                                  // تنقية بيانات الملف الوارد (من الطرف الآخر)
    if (!v || typeof v !== 'object' || !/^[A-Za-z0-9_-]{24}$/.test(String(v.k)) || !/^[A-Za-z0-9_-]{43}$/.test(String(v.a)) || !/^[A-Za-z0-9_-]{16}$/.test(String(v.iv)) || !MIME.test(String(v.m))) return null;
    return { k: String(v.k), n: Math.max(1, Math.min(10, v.n | 0)), a: String(v.a), iv: String(v.iv), m: String(v.m), nm: nm(v.nm), sz: Math.max(0, Math.min(MAX, +v.sz || 0)), x: Math.min(+v.x || 0, Date.now() + TTL) || Date.now() + TTL };
  }
  function gone(v) { return !v || Date.now() > v.x; }
  function blob(v, post) {                             // يُجلب ويُفك عند الحاجة فقط، ويبقى في الذاكرة لا في التخزين
    if (urls[v.k]) return Promise.resolve(urls[v.k]); if (gone(v)) return Promise.reject(new Error('انتهت صلاحية الملف (14 يوم)'));
    var parts = [], ch = Promise.resolve();
    for (var i = 0; i < v.n; i++) (function (i) { ch = ch.then(function () { return post('/v1/vm/get', { k: v.k, i: i }).then(function (j) { if (!j || !j.c) throw new Error('انتهت صلاحية الملف'); parts[i] = j.c; }); }); })(i);
    return ch.then(function () { return SB.importKey('raw', unb64u(v.a), 'AES-GCM', false, ['decrypt']); })
      .then(function (key) { return SB.decrypt({ name: 'AES-GCM', iv: unb64u(v.iv) }, key, unb64u(parts.join(''))); })
      .then(function (pt) { urls[v.k] = new Blob([pt], { type: v.m }); return urls[v.k]; });
  }
  function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(n / 1024)) + ' ك.ب'; }
  function html(v, extra) {                            // بطاقة الملف داخل فقاعة الرسالة؛ extra أزرار إضافية من التطبيق
    if (!v) return ''; reg[v.k] = v;
    var pdf = v.m === 'application/pdf', left = Math.max(0, Math.ceil((v.x - Date.now()) / 86400000));
    return '<span class="hxd"><span class="hxdi" aria-hidden="true">' + (pdf ? '📄' : '🖼️') + '</span><span class="hxdt"><b>🔬 فحص طبي</b><small>' + (pdf ? 'PDF' : 'صورة') + (v.sz ? ' · ' + kb(v.sz) : '') + (gone(v) ? ' · انتهت صلاحيته' : ' · يُحذف من الخادم بعد ' + left + ' يوم') + '</small></span>' + (extra || '') + '</span>';
  }
  function get(k) { return reg[k] || null; }
  root.HXD = { upload: upload, clean: clean, gone: gone, blob: blob, html: html, get: get, MAX: MAX, kb: kb };
})(typeof window !== 'undefined' ? window : globalThis);
