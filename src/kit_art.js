// ================= «أدوات الإبداع والسوشيال ميديا»: رسّام مشترك بين «زنها Pro» و«زنها» (ES5، بلا مكتبات)
// شعار متولد من اسم العيادة، وشهادة تقدير (3 تصميمات)، وكارت إنجاز للمشاركة (1080×1350)، وPDF بصفحة واحدة من صورة JPEG.
// الملف نفسه يُضمَّن في الجهتين (build_web.py يضمّنه في الجهتين) فتطابق الشهادة على جوال العميل ما رآه الأخصائي في المعاينة.
(function (root) {
  var FONT = '"Hissa Plex", "Segoe UI", Tahoma, sans-serif';
  var PALETTES = [
    ['emerald', 'زمردي', '#1f8a5b', '#d4a72c'], ['ocean', 'أزرق', '#1f5fae', '#38bdf8'], ['teal', 'نعناعي', '#0f766e', '#84cc16'],
    ['rose', 'وردي', '#be185d', '#f59e0b'], ['violet', 'بنفسجي', '#6d28d9', '#f59e0b'], ['sunset', 'برتقالي', '#c2410c', '#0f766e'], ['night', 'كحلي', '#12305e', '#d4a72c']
  ];
  var STYLES = [['mark', 'دائرة'], ['tile', 'مربع'], ['wide', 'أفقي بالاسم'], ['text', 'كتابي']];
  var CERT_TPL = [['classic', 'كلاسيكي ذهبي'], ['modern', 'عصري بشريط ملوّن'], ['soft', 'هادئ بسيط']];
  function F(w, s) { return w + ' ' + s + 'px ' + FONT; }
  function hex(c, d) { return /^#[0-9a-f]{6}$/i.test(String(c || '')) ? c : d; }
  function mix(c, a) {                                              // تفتيح اللون نحو الأبيض (a من 0 إلى 1)
    var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 'rgb(' + Math.round(r + (255 - r) * a) + ',' + Math.round(g + (255 - g) * a) + ',' + Math.round(b + (255 - b) * a) + ')';
  }
  // الحرف الأول من الاسم المميِّز (يتجاوز «عيادة/مركز/د.» وأداة التعريف)
  var SKIP = /^(عيادة|عيادات|مركز|مراكز|د\.?|دكتور|دكتورة|الدكتور|الدكتورة|أخصائي|أخصائية|اخصائي|اخصائية|كلينك|clinic|dr\.?)$/i;
  function initial(name) {
    var w = String(name || '').trim().split(/\s+/).filter(function (x) { return x && !SKIP.test(x); });
    var s = (w[0] || String(name || '').trim() || 'ز').replace(/^ال(?=..)/, '');
    return s.charAt(0).toUpperCase();
  }
  // حروف الاسم: «منى علي حسن» ← «م. ع.» (أول حرفين من أول اسمين)
  function initials(name) {
    var w = String(name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    return w.length ? w.map(function (x) { return x.replace(/^ال(?=..)/, '').charAt(0) + '.'; }).join(' ') : '';
  }
  function wrap(g, text, maxW) {
    var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function fit(g, text, w0, size, maxW, min) { var s = size; g.font = F(w0, s); while (s > (min || 20) && g.measureText(text).width > maxW) { s -= 2; g.font = F(w0, s); } return s; }
  function leaf(g, x, y, r, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || -0.6); g.fillStyle = col; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.95, 0, 0, r); g.quadraticCurveTo(-r * 0.95, 0, 0, -r); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = Math.max(1.5, r / 9); g.beginPath(); g.moveTo(0, -r * 0.7); g.lineTo(0, r * 0.75); g.stroke(); g.restore();
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  function canvas(w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; return [cv, g]; }
  function fontsReady() { try { return Promise.all([document.fonts.load(F(700, 40)), document.fonts.load(F(400, 30))]).catch(function () { }); } catch (e) { return Promise.resolve(); } }
  function loadImg(src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im.naturalWidth ? im : null); }; im.onerror = function () { res(null); }; im.src = src; }); }
  // ---------- الشعار المتولد
  function iconAt(g, cx, cy, R, o, shape) {
    var c1 = hex(o.c1, '#1f8a5b'), c2 = hex(o.c2, '#d4a72c'), gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, c1); gr.addColorStop(1, mix(c1, 0.25));
    g.fillStyle = gr; if (shape === 'tile') { rrect(g, cx - R, cy - R, 2 * R, 2 * R, R * 0.32); g.fill(); } else { g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); g.strokeStyle = c2; g.lineWidth = R * 0.06; g.beginPath(); g.arc(cx, cy, R * 0.9, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#fff'; g.font = F(700, Math.round(R * 1.05)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(initial(o.clinic || o.name), cx - R * 0.04, cy + R * 0.02); g.textBaseline = 'alphabetic';
    leaf(g, cx + R * 0.56, cy - R * 0.56, R * 0.24, c2, -0.7);
  }
  function logo(o) {
    o = o || {}; var st = o.style || 'mark', c1 = hex(o.c1, '#1f8a5b'), c2 = hex(o.c2, '#d4a72c'), name = String(o.clinic || o.name || 'عيادتي').trim(), sub = String(o.tagline || '').trim();
    if (st === 'mark' || st === 'tile') { var a = canvas(512, 512); iconAt(a[1], 256, 256, 236, o, st); return a[0]; }
    if (st === 'wide') {
      var b = canvas(1200, 360), g = b[1]; iconAt(g, 1200 - 180, 180, 140, o, 'mark'); g.textAlign = 'right'; g.fillStyle = c1;
      fit(g, name, 700, 104, 820, 40); g.fillText(name, 1200 - 360, sub ? 172 : 212);
      if (sub) { g.fillStyle = '#5b6680'; fit(g, sub, 400, 48, 820, 22); g.fillText(sub, 1200 - 360, 252); }
      g.fillStyle = c2; g.fillRect(1200 - 360 - Math.min(820, 300), sub ? 282 : 240, Math.min(820, 300), 8); return b[0];
    }
    var t = canvas(1200, 360), h = t[1]; h.fillStyle = c1; fit(h, name, 700, 128, 1080, 40); h.fillText(name, 600, sub ? 190 : 220);
    var w = Math.min(1080, h.measureText(name).width); h.fillStyle = c2; h.fillRect(600 - w / 2, sub ? 218 : 248, w, 10); leaf(h, 600 + w / 2 + 26, sub ? 120 : 150, 26, c2, -0.7);
    if (sub) { h.fillStyle = '#5b6680'; fit(h, sub, 400, 50, 1080, 22); h.fillText(sub, 600, 300); }
    return t[0];
  }
  // ---------- شهادة التقدير (1600×1131، A4 أفقي)
  // d: { tpl, title, name, reason, phrase, date(ms), dname, clinic, logo(dataURL), c1, c2 }
  function cert(d) {
    d = d || {}; var c1 = hex(d.c1, '#1f8a5b'), c2 = hex(d.c2, '#d4a72c'), tpl = d.tpl || 'classic', W = 1600, H = 1131, a = canvas(W, H), cv = a[0], g = a[1];
    return fontsReady().then(function () { return loadImg(d.logo); }).then(function (im) {
      var top = 110, cx = W / 2;
      if (tpl === 'modern') {
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
        var gr = g.createLinearGradient(W, 0, W - 260, H); gr.addColorStop(0, c1); gr.addColorStop(1, mix(c1, 0.2)); g.fillStyle = gr; g.fillRect(W - 230, 0, 230, H);
        g.fillStyle = c2; g.fillRect(W - 250, 0, 20, H); leaf(g, W - 115, H - 160, 60, 'rgba(255,255,255,.85)', -0.6); leaf(g, W - 150, H - 250, 36, c2, -1.1);
        g.fillStyle = mix(c1, 0.92); g.beginPath(); g.arc(120, H - 60, 260, 0, Math.PI * 2); g.fill(); cx = (W - 250) / 2 + 20; top = 100;
      } else if (tpl === 'soft') {
        g.fillStyle = mix(c1, 0.95); g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; rrect(g, 60, 60, W - 120, H - 120, 36); g.fill();
        g.strokeStyle = mix(c1, 0.6); g.lineWidth = 3; rrect(g, 84, 84, W - 168, H - 168, 26); g.stroke();
        [[110, 110, 0.8], [W - 110, 110, -0.8], [110, H - 110, -2.4], [W - 110, H - 110, 2.4]].forEach(function (p) { leaf(g, p[0], p[1], 30, c2, p[2]); });
      } else {
        g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
        var gb = g.createLinearGradient(0, 0, W, H); gb.addColorStop(0, c1); gb.addColorStop(0.5, c2); gb.addColorStop(1, c1); g.strokeStyle = gb; g.lineWidth = 26; g.strokeRect(30, 30, W - 60, H - 60);
        g.lineWidth = 3; g.strokeStyle = c2; g.strokeRect(62, 62, W - 124, H - 124);
        [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 18, 0, 7); g.fillStyle = c2; g.fill(); g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); });
      }
      var maxW = tpl === 'modern' ? W - 420 : W - 320, lk = im ? Math.min(440 / im.naturalWidth, 150 / im.naturalHeight) : 0, lh = im ? im.naturalHeight * lk : d.clinic ? 50 : 0;
      g.font = F(400, 36); var rl = wrap(g, d.reason, maxW).slice(0, 3); g.font = F(700, 36); var pl = d.phrase ? wrap(g, '“ ' + d.phrase + ' ”', maxW).slice(0, 2) : [];
      var total = lh + 20 + 76 + 92 + 132 + 70 + rl.length * 52 + (pl.length ? 30 + pl.length * 50 : 0), y = Math.max(top, top + (H - 215 - top - total) / 2);
      if (im) { g.drawImage(im, cx - im.naturalWidth * lk / 2, y, im.naturalWidth * lk, lh); } else if (d.clinic) { g.fillStyle = c1; g.font = F(700, 34); g.fillText(d.clinic, cx, y + 40); }
      y += lh + 20; g.textAlign = 'center'; g.fillStyle = tpl === 'classic' ? '#12305e' : c1; fit(g, d.title || 'شهادة تقدير', 700, 84, maxW, 40); g.fillText(d.title || 'شهادة تقدير', cx, y + 70); y += 76;
      g.strokeStyle = c2; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 160, y + 20); g.lineTo(cx + 160, y + 20); g.stroke();
      g.fillStyle = '#44506b'; g.font = F(400, 34); g.fillText('تُمنح هذه الشهادة إلى', cx, y + 84); y += 92;
      g.fillStyle = tpl === 'classic' ? c1 : '#12305e'; fit(g, d.name || 'اسم العميل', 700, 96, maxW, 44); g.fillText(d.name || 'اسم العميل', cx, y + 96); y += 132;
      var yy = y + 52; g.fillStyle = '#12305e'; g.font = F(400, 36); rl.forEach(function (ln) { g.fillText(ln, cx, yy); yy += 52; });
      if (pl.length) { yy += 30; g.fillStyle = tpl === 'classic' ? '#b8860b' : c1; g.font = F(700, 36); pl.forEach(function (ln) { g.fillText(ln, cx, yy); yy += 50; }); }
      var by = H - 165, sx = tpl === 'modern' ? cx + 300 : cx + 440, dx = tpl === 'modern' ? cx - 300 : cx - 440;
      g.fillStyle = '#12305e'; fit(g, d.dname || 'أخصائي التغذية', 700, 32, 380, 20); g.fillText(d.dname || 'أخصائي التغذية', sx, by);
      g.strokeStyle = '#9aa6c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 180, by + 22); g.lineTo(sx + 180, by + 22); g.stroke();
      g.fillStyle = '#5b6680'; fit(g, 'أخصائي التغذية' + (d.clinic ? ' — ' + d.clinic : ''), 400, 24, 420, 16); g.fillText('أخصائي التغذية' + (d.clinic ? ' — ' + d.clinic : ''), sx, by + 60);
      var dt = new Date(d.date || Date.now()).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' });
      g.fillStyle = '#12305e'; g.font = F(700, 30); g.fillText(dt, dx, by); g.beginPath(); g.moveTo(dx - 180, by + 22); g.lineTo(dx + 180, by + 22); g.stroke(); g.fillStyle = '#5b6680'; g.font = F(400, 24); g.fillText('التاريخ', dx, by + 60);
      g.fillStyle = '#9aa6c0'; g.font = F(400, 20); g.fillText('زنها • أدوات الإبداع', cx, H - (tpl === 'classic' ? 88 : 96));
      return cv;
    });
  }
  // ---------- كارت الإنجاز (1080×1350 لمواقع التواصل)
  // d: { title, text, icon, who (الاسم كما اختاره العميل)، stars (0–5)، review، dname، clinic، link، logo، c1، c2 }
  function card(d) {
    d = d || {}; var c1 = hex(d.c1, '#1f8a5b'), c2 = hex(d.c2, '#d4a72c'), W = 1080, H = 1350, a = canvas(W, H), cv = a[0], g = a[1];
    return fontsReady().then(function () { return loadImg(d.logo); }).then(function (im) {
      var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, c1); bg.addColorStop(1, mix(c1, 0.35)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(W - 80, 120, 260, 0, 7); g.fill(); g.beginPath(); g.arc(90, H - 140, 220, 0, 7); g.fill();
      leaf(g, 120, 150, 46, c2, -0.7); leaf(g, 180, 100, 28, 'rgba(255,255,255,.5)', -1.2);
      var cw = W - 140, st = Math.max(0, Math.min(5, +d.stars || 0));
      g.font = F(700, 62); var tl = wrap(g, d.title || 'إنجاز جديد', W - 260).slice(0, 2); g.font = F(400, 36); var xl = d.text ? wrap(g, d.text, W - 280).slice(0, 3) : [];
      g.font = F(400, 34); var rl = d.review ? wrap(g, '“ ' + d.review + ' ”', W - 300).slice(0, 4) : [];
      var ch = 130 + 60 + tl.length * 74 + (xl.length ? 20 + xl.length * 50 : 0) + (st || rl.length ? 60 + (st ? 70 : 0) + rl.length * 48 + (rl.length && d.who ? 46 : 0) : 0) + 70;
      ch = Math.max(560, Math.min(H - 400, ch)); var py = 220 + (H - 420 - ch) / 2;
      g.fillStyle = '#ffffff'; rrect(g, 70, py, cw, ch, 44); g.fill();
      var cx = W / 2, y = py + 60; g.textAlign = 'center';
      g.font = F(400, 110); g.fillText(d.icon || '🏅', cx, y + 90); y += 130;
      g.fillStyle = '#5b6680'; g.font = F(400, 34); g.fillText(d.who ? 'إنجاز ' + d.who : 'إنجاز جديد', cx, y + 20); y += 40;
      g.fillStyle = c1; g.font = F(700, 62); tl.forEach(function (ln) { y += 74; g.fillText(ln, cx, y); });
      if (xl.length) { g.fillStyle = '#44506b'; g.font = F(400, 36); y += 20; xl.forEach(function (ln) { y += 50; g.fillText(ln, cx, y); }); }
      if (st || rl.length) {
        y += 40; g.strokeStyle = mix(c1, 0.75); g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 300, y); g.lineTo(cx + 300, y); g.stroke(); y += 20;
        if (st) { g.font = F(400, 56); var s = ''; for (var i = 0; i < 5; i++) s += i < st ? '★' : '☆'; g.fillStyle = c2; g.fillText(s, cx, y + 60); y += 70; }
        if (rl.length) { g.fillStyle = '#12305e'; g.font = F(400, 34); rl.forEach(function (ln) { y += 48; g.fillText(ln, cx, y); }); if (d.who) { y += 46; g.fillStyle = '#5b6680'; g.font = F(700, 30); g.fillText('— ' + d.who, cx, y); } }
      }
      var fy = H - 150; if (im) { var k = Math.min(110 / im.naturalWidth, 90 / im.naturalHeight); g.drawImage(im, W - 110 - im.naturalWidth * k, fy - 60, im.naturalWidth * k, im.naturalHeight * k); }
      g.textAlign = 'right'; g.fillStyle = '#ffffff'; fit(g, d.dname || 'أخصائي التغذية', 700, 38, 640, 22); g.fillText(d.dname || 'أخصائي التغذية', im ? W - 250 : W - 110, fy);
      g.fillStyle = 'rgba(255,255,255,.85)'; fit(g, d.clinic || 'أخصائي التغذية', 400, 28, 640, 18); g.fillText(d.clinic || 'أخصائي التغذية', im ? W - 250 : W - 110, fy + 44);
      if (d.link) { g.textAlign = 'left'; g.direction = 'ltr'; g.fillStyle = '#ffffff'; fit(g, d.link, 700, 28, 380, 16); g.fillText(d.link, 110, fy + 20); g.direction = 'rtl'; }
      g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = F(400, 22); g.fillText('زنها', cx, H - 40);
      return cv;
    });
  }
  // ---------- PDF بصفحة واحدة فيها صورة JPEG (land: أفقي A4)
  function pdf(bytes, w, h, land) {
    var PW = land ? 842 : 595, PH = land ? 595 : 842, k = Math.min(PW / w, PH / h), iw = Math.round(w * k), ih = Math.round(h * k), ox = Math.round((PW - iw) / 2), oy = Math.round((PH - ih) / 2);
    var te = new TextEncoder(), parts = [], offs = [], len = 0, add = function (x) { var b = typeof x === 'string' ? te.encode(x) : x; parts.push(b); len += b.length; }, obj = function (n, s) { offs[n] = len; add(n + ' 0 obj\n' + s + '\nendobj\n'); };
    add('%PDF-1.4\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offs[4] = len; add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n'); add(bytes); add('\nendstream\nendobj\n');
    var cs = 'q ' + iw + ' 0 0 ' + ih + ' ' + ox + ' ' + oy + ' cm /Im0 Do Q'; obj(5, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    var xo = len, x = 'xref\n0 6\n0000000000 65535 f \n'; [1, 2, 3, 4, 5].forEach(function (n) { x += String(offs[n]).padStart(10, '0') + ' 00000 n \n'; });
    add(x + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF'); return new Blob(parts, { type: 'application/pdf' });
  }
  function jpegBytes(cv, q) { var u = cv.toDataURL('image/jpeg', q || 0.9), bin = atob(u.split(',')[1]), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  function download(blob, name) { var l = document.createElement('a'), u = URL.createObjectURL(blob); l.href = u; l.download = name; l.style.display = 'none'; document.body.appendChild(l); l.click(); setTimeout(function () { l.remove(); URL.revokeObjectURL(u); }, 4000); }
  // تصدير: png | jpg | pdf | share — يرجع وعداً
  function save(cv, kind, base, land) {
    if (kind === 'pdf') { download(pdf(jpegBytes(cv, 0.92), cv.width, cv.height, land), base + '.pdf'); return Promise.resolve('pdf'); }
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/jpeg', 0.92); }).then(function (b) {
      if (kind === 'share') { var f = typeof File === 'function' ? new File([b], base + '.jpg', { type: 'image/jpeg' }) : null; if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).then(function () { return 'shared'; }, function () { return 'cancel'; }); }
      download(b, base + '.jpg'); return 'jpg';
    });
  }
  function print(cv, land) {                                        // نافذة طباعة بالصورة وحدها على صفحة A4
    var u = cv.toDataURL('image/jpeg', 0.92), w = window.open('', '_blank'); if (!w) return false;
    w.document.write('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>طباعة</title><style>@page{size:A4 ' + (land ? 'landscape' : 'portrait') + ';margin:0}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100vh}</style></head><body><img src="' + u + '" onload="setTimeout(function(){print()},150)"></body></html>');
    w.document.close(); return true;
  }
  root.KitArt = { PALETTES: PALETTES, STYLES: STYLES, CERT_TPL: CERT_TPL, initial: initial, initials: initials, logo: logo, cert: cert, card: card, pdf: pdf, save: save, print: print, hex: hex };
})(typeof window !== 'undefined' ? window : this);
