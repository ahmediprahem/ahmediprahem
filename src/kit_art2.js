// ================= 2.50 «الإبداع والسوشيال»: قوالب البوستات (تُضاف إلى KitArt من kit_art.js، ES5 بلا مكتبات)
// قبل وبعد، انتصارات بعيدة عن الميزان، وصفة (بوست + كاروسيل 3 شرائح)، كارت رأي عميل، حصاد الشهر، ستوري تصويت وخرافة.
// كل قالب 1080×1350 (بوست) أو 1080×1920 (ستوري)، وعليه تذييل ثابت: شعار العيادة واسم الأخصائي ورابط الحجز.
(function (K) {
  if (!K) return;
  var FONT = '"Hissa Plex", "Segoe UI", Tahoma, sans-serif', INK = '#0f1f3d', MUT = '#5b6680';
  function F(w, s) { return w + ' ' + s + 'px ' + FONT; }
  function hex(c, d) { return K.hex(c, d); }
  function rgb(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(c, a, to) { var x = rgb(c), t = to ? rgb(to) : [255, 255, 255]; return 'rgb(' + x.map(function (v, i) { return Math.round(v + (t[i] - v) * a); }).join(',') + ')'; }
  function alpha(c, a) { var x = rgb(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function cnv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; return [c, g]; }
  function wrap(g, t, mw) { var ws = String(t || '').split(/\s+/).filter(Boolean), L = [], cur = ''; ws.forEach(function (w) { var s = cur ? cur + ' ' + w : w; if (g.measureText(s).width > mw && cur) { L.push(cur); cur = w; } else cur = s; }); if (cur) L.push(cur); return L; }
  function fit(g, t, w, s, mw, mn) { g.font = F(w, s); while (s > (mn || 18) && g.measureText(t).width > mw) { s -= 2; g.font = F(w, s); } return s; }
  function ready() { try { return Promise.all([document.fonts.load(F(700, 40)), document.fonts.load(F(400, 30))]).catch(function () { }); } catch (e) { return Promise.resolve(); } }
  function img(src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im.naturalWidth ? im : null); }; im.onerror = function () { res(null); }; im.src = src; }); }
  function lum(c) { var x = rgb(c); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; }
  function leaf(g, x, y, r, col, rot) { g.save(); g.translate(x, y); g.rotate(rot || -0.6); g.fillStyle = col; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.95, 0, 0, r); g.quadraticCurveTo(-r * 0.95, 0, 0, -r); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = Math.max(1.5, r / 9); g.beginPath(); g.moveTo(0, -r * 0.7); g.lineTo(0, r * 0.75); g.stroke(); g.restore(); }
  // صورة داخل إطار مستدير بقصّ «cover» (يملأ الإطار بلا تشويه)، مع تمويه اختياري
  function photo(g, im, x, y, w, h, r, blur) {
    g.save(); rr(g, x, y, w, h, r); g.clip();
    if (im) { var k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; if (blur) g.filter = 'blur(' + blur + 'px)'; g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2 - (blur ? 0 : Math.min(0, (h - ih) / 4)), iw, ih); g.filter = 'none'; }
    else { g.fillStyle = '#e6ebf2'; g.fillRect(x, y, w, h); g.fillStyle = '#b6c0d3'; g.beginPath(); g.arc(x + w / 2, y + h * 0.38, w * 0.16, 0, 7); g.fill(); rr(g, x + w * 0.22, y + h * 0.58, w * 0.56, h * 0.5, w * 0.25); g.fill(); }
    g.restore();
  }
  function pill(g, t, x, y, bg, fg, size, align) {
    g.font = F(700, size || 24); var w = g.measureText(t).width + 36, h = (size || 24) + 22, x0 = align === 'left' ? x : align === 'center' ? x - w / 2 : x - w;
    g.fillStyle = bg; rr(g, x0, y, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.fillText(t, x0 + w / 2, y + h / 2 + (size || 24) * 0.36); g.textAlign = 'right'; return w;
  }
  // الخلفيات: brand (تدرّج بلون العيادة) | cream (فاتح دافئ) | dark (كحلي)
  function bg(g, W, H, kind, c1, c2) {
    if (kind === 'cream') { g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, W, H); g.fillStyle = alpha(c2, 0.10); g.beginPath(); g.arc(W - 60, 80, 220, 0, 7); g.fill(); return; }
    if (kind === 'dark') { var d = g.createLinearGradient(0, 0, W, H); d.addColorStop(0, '#0f1b3d'); d.addColorStop(1, '#1b2a5c'); g.fillStyle = d; g.fillRect(0, 0, W, H); g.fillStyle = alpha(c1, 0.25); g.beginPath(); g.arc(W - 40, 60, 300, 0, 7); g.fill(); return; }
    var gr = g.createLinearGradient(W, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, mix(c1, 0.28)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.arc(W - 40, 70, 280, 0, 7); g.fill(); g.beginPath(); g.arc(60, H - 120, 240, 0, 7); g.fill();
  }
  // التذييل: شعار دائري + اسم الأخصائي والعيادة يميناً، رابط الحجز يساراً، و«زنها» صغيرة في المنتصف
  function footer(g, W, H, d, im, dark, linkOnly) {
    var fy = H - 108, fg = dark ? '#ffffff' : INK, sub = dark ? 'rgba(255,255,255,.78)' : MUT, x = W - 70;
    if (linkOnly) { if (d.link) { g.textAlign = 'center'; g.direction = 'ltr'; g.fillStyle = dark ? '#ffffff' : INK; g.font = F(700, 30); g.fillText(d.link, W / 2, H - 80); g.direction = 'rtl'; } g.textAlign = 'center'; g.fillStyle = dark ? 'rgba(255,255,255,.5)' : '#9aa6c0'; g.font = F(400, 18); g.fillText('زنها', W / 2, H - 30); g.textAlign = 'right'; return; }
    if (im) { var s = 84, k = Math.min(s / im.naturalWidth, s / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; g.fillStyle = '#ffffff'; rr(g, x - s - 8, fy - 8, s + 16, s + 16, 22); g.fill(); g.drawImage(im, x - s + (s - iw) / 2, fy + (s - ih) / 2, iw, ih); x -= s + 34; }
    g.textAlign = 'right'; g.fillStyle = fg; fit(g, d.dname || 'أخصائي التغذية', 700, 34, 520, 20); g.fillText(d.dname || 'أخصائي التغذية', x, fy + 38);
    if (d.clinic) { g.fillStyle = sub; fit(g, d.clinic, 400, 25, 520, 16); g.fillText(d.clinic, x, fy + 76); }
    if (d.link) { g.textAlign = 'left'; g.direction = 'ltr'; g.fillStyle = fg; fit(g, d.link, 700, 26, 330, 16); g.fillText(d.link, 70, fy + 56); g.direction = 'rtl'; }
    g.textAlign = 'center'; g.fillStyle = dark ? 'rgba(255,255,255,.5)' : '#9aa6c0'; g.font = F(400, 18); g.fillText('زنها', W / 2, H - 22); g.textAlign = 'right';
  }
  function head(g, W, d, kick, title, sub, dark, y0) {
    var y = y0 || 76, x = W - 70; if (kick) { pill(g, kick, x, y, dark ? 'rgba(255,255,255,.16)' : alpha(d.c1, 0.12), dark ? '#ffffff' : d.c1, 24); y += 82; }
    g.fillStyle = dark ? '#ffffff' : INK; g.font = F(700, 64); var tl = wrap(g, title, W - 140).slice(0, 2); if (tl.length === 1) fit(g, tl[0], 700, 72, W - 140, 40);
    tl.forEach(function (l) { y += 76; g.fillText(l, x, y); });
    if (sub) { y += 48; g.fillStyle = dark ? 'rgba(255,255,255,.82)' : MUT; fit(g, sub, 400, 30, W - 140, 18); g.fillText(sub, x, y); }
    return y;
  }
  function base(d) { d = d || {}; d.c1 = hex(d.c1, '#1f5fae'); d.c2 = hex(d.c2, '#38bdf8'); return d; }
  function run(W, H, d, draw) { d = base(d); var a = cnv(W, H); return ready().then(function () { return Promise.all([img(d.logo)].concat((d.imgs || []).map(img))); }).then(function (ims) { return Promise.resolve(draw(a[1], ims[0], ims.slice(1), d, W, H)).then(function () { return a[0]; }); }); }
  var NB = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return NB[c]; }); }
  function fmtD(ts) { try { return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }

  // ---------- 01 قبل وبعد: d.imgs=[قبل، بعد]، d.dates=[ts,ts]، d.stats=[[قيمة، وصف]…≤3]، d.blur، d.who، d.weeks
  function beforeAfter(d) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'brand', d.c1, d.c2);
      var y = head(g, W, d, '', d.title || ('رحلة ' + (d.who || 'عميلنا') + (d.weeks ? ' في ' + ar(d.weeks) + ' أسبوع' : '')), d.sub || 'فرق في الصحة والطاقة، مش بس في الميزان', true, 40);
      var top = Math.max(y + 40, 250), pw = 440, ph = 560, gap = 40, xR = W - 70 - pw, xL = xR - gap - pw;
      [[ims[0], xR, 'قبل', d.dates && d.dates[0]], [ims[1], xL, 'بعد', d.dates && d.dates[1]]].forEach(function (p, i) {
        g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, p[1] - 10, top - 10, pw + 20, ph + 20, 40); g.fill();
        photo(g, p[0], p[1], top, pw, ph, 32, d.blur ? 22 : 0);
        pill(g, p[2], p[1] + pw - 18, top + 18, i ? d.c1 : '#ffffff', i ? '#ffffff' : INK, 24);
        if (p[3]) { var gr = g.createLinearGradient(0, top + ph - 120, 0, top + ph); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.save(); rr(g, p[1], top, pw, ph, 32); g.clip(); g.fillStyle = gr; g.fillRect(p[1], top + ph - 120, pw, 120); g.restore(); g.fillStyle = '#ffffff'; g.font = F(700, 26); g.textAlign = 'center'; g.fillText(fmtD(p[3]), p[1] + pw / 2, top + ph - 28); g.textAlign = 'right'; }
      });
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, top + ph / 2, 40, 0, 7); g.fill(); g.strokeStyle = d.c1; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2 + 14, top + ph / 2); g.lineTo(W / 2 - 14, top + ph / 2); g.moveTo(W / 2 - 2, top + ph / 2 - 12); g.lineTo(W / 2 - 14, top + ph / 2); g.lineTo(W / 2 - 2, top + ph / 2 + 12); g.stroke();
      var st = (d.stats || []).filter(function (s) { return s && s[0]; }).slice(0, 3), sy = top + ph + 36;
      if (st.length) {
        var bw = W - 140; g.fillStyle = '#ffffff'; rr(g, 70, sy, bw, 150, 30); g.fill(); var cw = bw / st.length;
        st.forEach(function (s, i) { var cx = W - 70 - cw * i - cw / 2; g.textAlign = 'center'; g.fillStyle = d.c1; fit(g, s[0], 700, 54, cw - 30, 26); g.fillText(s[0], cx, sy + 80); g.fillStyle = MUT; fit(g, s[1], 400, 24, cw - 30, 14); g.fillText(s[1], cx, sy + 120); if (i) { g.fillStyle = '#e3e8f0'; g.fillRect(W - 70 - cw * i, sy + 28, 2, 94); } });
        g.textAlign = 'right'; sy += 150;
      }
      g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(400, 21); g.textAlign = 'center'; g.fillText('✓ منشور بموافقة العميل • النتائج بتختلف من شخص للتاني', W / 2, Math.min(sy + 44, H - 140)); g.textAlign = 'right';
      footer(g, W, H, d, lg, true);
    });
  }
  // ---------- 02 انتصارات بعيدة عن الميزان: d.wins=[[أيقونة، عنوان، تفصيل]…≤4]، d.quote، d.who
  function nsv(d) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'brand', d.c1, d.c2);
      g.textAlign = 'center'; var y = 70; pill(g, 'انتصارات بعيد عن الميزان', W / 2, y, 'rgba(255,255,255,.18)', '#ffffff', 24, 'center'); y += 84;
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; fit(g, d.title || 'الميزان مش كل حاجة', 700, 76, W - 140, 40); g.fillText(d.title || 'الميزان مش كل حاجة', W / 2, y + 66); y += 116;
      g.fillStyle = 'rgba(255,255,255,.85)'; fit(g, d.sub || ('اللي اتغيّر في حياة ' + (d.who || 'عميلنا')), 400, 32, W - 140, 18); g.fillText(d.sub || ('اللي اتغيّر في حياة ' + (d.who || 'عميلنا')), W / 2, y); y += 50; g.textAlign = 'right';
      var ws = (d.wins || []).slice(0, 4), rh = 150, ch = ws.length * rh + 40; g.fillStyle = '#ffffff'; rr(g, 70, y, W - 140, ch, 40); g.fill();
      ws.forEach(function (w, i) {
        var ry = y + 20 + i * rh, x = W - 110;
        g.fillStyle = alpha(d.c1, 0.10); rr(g, x - 92, ry + 28, 92, 92, 24); g.fill(); g.textAlign = 'center'; g.font = F(400, 50); g.fillStyle = INK; g.fillText(w[0] || '✨', x - 46, ry + 92);
        g.textAlign = 'right'; g.fillStyle = INK; fit(g, w[1] || '', 700, 40, W - 400, 22); g.fillText(w[1] || '', x - 120, ry + 70); if (w[2]) { g.fillStyle = MUT; fit(g, w[2], 400, 27, W - 400, 16); g.fillText(w[2], x - 120, ry + 112); }
        g.fillStyle = '#22c55e'; g.beginPath(); g.arc(150, ry + 74, 26, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(138, ry + 75); g.lineTo(147, ry + 85); g.lineTo(163, ry + 64); g.stroke();
        if (i < ws.length - 1) { g.fillStyle = '#eef1f6'; g.fillRect(110, ry + rh + 8, W - 220, 2); }
      });
      y += ch + 50;
      if (d.quote) { g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = F(700, 34); wrap(g, '«' + d.quote + '»' + (d.who ? ' — ' + d.who : ''), W - 180).slice(0, 2).forEach(function (l) { g.fillText(l, W / 2, y); y += 48; }); g.textAlign = 'right'; }
      footer(g, W, H, d, lg, true);
    });
  }
  // ---------- 03 وصفة (بوست): d.name، d.kcal، d.mac=[بروتين، كارب، دهون]، d.min، d.ing=[سطر…]، d.note، d.imgs=[صورة الطبق اختياري]
  function plate(g, im, cx, cy, r, d) {
    g.fillStyle = 'rgba(15,31,61,.08)'; g.beginPath(); g.arc(cx + 10, cy + 16, r, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#e7eaf1'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r * 0.8, 0, 7); g.stroke();
    if (im) { g.save(); g.beginPath(); g.arc(cx, cy, r * 0.78, 0, 7); g.clip(); var k = Math.max(r * 1.56 / im.naturalWidth, r * 1.56 / im.naturalHeight); g.drawImage(im, cx - im.naturalWidth * k / 2, cy - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore(); return; }
    g.fillStyle = '#f4c06a'; g.beginPath(); g.ellipse(cx - r * 0.18, cy - r * 0.05, r * 0.36, r * 0.24, -0.3, 0, 7); g.fill(); g.fillStyle = '#e09a3e'; g.beginPath(); g.ellipse(cx - r * 0.2, cy - r * 0.02, r * 0.22, r * 0.12, -0.3, 0, 7); g.fill();
    leaf(g, cx + r * 0.25, cy - r * 0.25, r * 0.22, '#4caf50', -0.9); leaf(g, cx + r * 0.38, cy + r * 0.02, r * 0.18, '#66bb6a', 0.4);
    [[-0.05, 0.38], [0.14, 0.42], [-0.24, 0.34]].forEach(function (p) { g.fillStyle = '#e53935'; g.beginPath(); g.arc(cx + r * p[0], cy + r * p[1], r * 0.1, 0, 7); g.fill(); });
  }
  function macroBoxes(g, d, x, y, w, h) {
    var rows = [['سعرات', ar(Math.round(d.kcal || 0))], ['بروتين', ar(Math.round((d.mac || [])[0] || 0)) + ' جم'], ['كارب', ar(Math.round((d.mac || [])[1] || 0)) + ' جم'], ['دهون', ar(Math.round((d.mac || [])[2] || 0)) + ' جم']];
    var rh = (h - 3 * 18) / 4; rows.forEach(function (r, i) { var ry = y + i * (rh + 18); g.fillStyle = '#ffffff'; rr(g, x, ry, w, rh, 22); g.fill(); g.fillStyle = MUT; g.font = F(400, 24); g.textAlign = 'right'; g.fillText(r[0], x + w - 26, ry + rh / 2 + 9); g.textAlign = 'left'; g.fillStyle = i ? '#e2574c' : '#e07b39'; if (i === 1) g.fillStyle = '#2f9e44'; if (i === 2) g.fillStyle = '#d9480f'; if (i === 3) g.fillStyle = '#c2255c'; g.font = F(700, 40); g.fillText(r[1], x + 26, ry + rh / 2 + 14); }); g.textAlign = 'right';
  }
  function ingBox(g, d, x, y, w, h, title, list) {
    g.fillStyle = '#ffffff'; rr(g, x, y, w, h, 30); g.fill(); g.fillStyle = INK; g.font = F(700, 32); g.fillText(title, x + w - 30, y + 54);
    var L = (list || []).slice(0, 8), half = Math.ceil(L.length / 2), cw = (w - 60) / (L.length > 4 ? 2 : 1); g.font = F(400, 25); g.fillStyle = '#33415c';
    L.forEach(function (t, i) { var col = L.length > 4 && i >= half ? 1 : 0, row = col ? i - half : i, tx = x + w - 30 - col * cw, ty = y + 100 + row * 42; g.fillStyle = d.c1; g.beginPath(); g.arc(tx - 6, ty - 8, 5, 0, 7); g.fill(); g.fillStyle = '#33415c'; fit(g, t, 400, 25, cw - 30, 16); g.fillText(t, tx - 20, ty); });
  }
  function recipe(d) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'cream', d.c1, d.c2); var x = W - 70;
      pill(g, '📋 من نظام الأسبوع', x, 56, alpha(d.c2, 0.22), '#8a5a00', 22); if (d.min) pill(g, '⏱ ' + ar(d.min) + ' دقيقة', 70, 56, alpha(d.c2, 0.22), '#8a5a00', 22, 'left');
      g.fillStyle = INK; fit(g, d.name || 'وصفة صحية', 700, 64, W - 140, 34); g.fillText(d.name || 'وصفة صحية', x, 190); if (d.note) { g.fillStyle = MUT; fit(g, d.note, 400, 28, W - 140, 16); g.fillText(d.note, x, 238); }
      plate(g, ims[0], 330, 520, 230, d); macroBoxes(g, d, W - 70 - 330, 290, 330, 470);
      var nI = Math.min(8, (d.ing || []).length), rows = nI > 4 ? Math.ceil(nI / 2) : nI; ingBox(g, d, 70, 830, W - 140, Math.min(330, 110 + rows * 42), 'المكونات (لفرد واحد)', d.ing);
      footer(g, W, H, d, lg, false);
    });
  }
  // كاروسيل 3 شرائح: 1 غلاف، 2 الخطوات، 3 البدائل + زر حجز
  function recipeSlide(d, n) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'cream', d.c1, d.c2); var x = W - 70; g.fillStyle = '#b08850'; g.font = F(700, 24); g.textAlign = 'left'; g.fillText(ar(n) + '/' + ar(3), 70, 76); g.textAlign = 'right';
      if (n === 1) {
        pill(g, 'وصفة الأسبوع من نظامك', W / 2, 120, alpha(d.c2, 0.22), '#8a5a00', 24, 'center'); g.textAlign = 'center'; g.fillStyle = INK; fit(g, d.name || 'وصفة صحية', 700, 76, W - 140, 36); g.fillText(d.name || 'وصفة صحية', W / 2, 270);
        g.fillStyle = MUT; g.font = F(400, 30); g.fillText(ar(Math.round(d.kcal || 0)) + ' سعر • ' + ar(Math.round((d.mac || [])[0] || 0)) + ' جم بروتين' + (d.min ? ' • ' + ar(d.min) + ' دقيقة' : ''), W / 2, 324);
        plate(g, ims[0], W / 2, 720, 300, d); pill(g, 'اسحب للخطوات ←', 70, H - 250, alpha(d.c2, 0.22), '#8a5a00', 24, 'left'); g.textAlign = 'right';
      } else if (n === 2) {
        g.fillStyle = INK; g.font = F(700, 60); g.fillText('طريقة التحضير', x, 180); var st = (d.steps || []).slice(0, 6), y = 260;
        st.forEach(function (s, i) { g.fillStyle = d.c1; g.beginPath(); g.arc(x - 34, y + 14, 34, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = F(700, 32); g.fillText(ar(i + 1), x - 34, y + 26); g.textAlign = 'right'; g.fillStyle = '#26324f'; g.font = F(400, 32); var L = wrap(g, s, W - 240).slice(0, 2); L.forEach(function (l, j) { g.fillText(l, x - 96, y + 26 + j * 44); }); y += 60 + L.length * 44; });
      } else {
        g.fillStyle = INK; g.font = F(700, 60); g.fillText('بدائل من نفس النظام', x, 180); g.fillStyle = MUT; g.font = F(400, 28); g.fillText('بدّل بنفس الحصة من غير ما تكسر خطتك', x, 230); var y = 280;
        (d.subs || []).slice(0, 5).forEach(function (s) { g.fillStyle = '#ffffff'; rr(g, 70, y, W - 140, 110, 26); g.fill(); g.fillStyle = INK; g.font = F(700, 32); fit(g, s[0], 700, 32, 420, 18); g.fillText(s[0], x - 30, y + 66); g.fillStyle = d.c1; g.font = F(700, 36); g.textAlign = 'center'; g.fillText('⇄', W / 2, y + 68); g.textAlign = 'left'; g.fillStyle = '#26324f'; g.font = F(400, 30); fit(g, s[1], 400, 30, 400, 16); g.fillText(s[1], 100, y + 66); g.textAlign = 'right'; y += 130; });
        g.fillStyle = d.c1; rr(g, 140, H - 300, W - 280, 110, 55); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = F(700, 38); g.fillText('📅 احجز استشارتك', W / 2, H - 230); if (d.link) { g.direction = 'ltr'; g.font = F(400, 24); g.fillStyle = MUT; g.fillText(d.link, W / 2, H - 160); g.direction = 'rtl'; } g.textAlign = 'right';
      }
      footer(g, W, H, d, lg, false);
    });
  }
  // ---------- 05 كارت رأي: d.text، d.stars، d.who، d.city، d.tags=[…]، d.app (رأي من «زنها»)، d.imgs=[صورة العميل اختياري]
  function testimonial(d) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      var gr = g.createLinearGradient(W, 0, 0, H); gr.addColorStop(0, d.c1); gr.addColorStop(1, mix(d.c1, 0.35, '#7c3aed')); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.font = F(700, 300); g.textAlign = 'left'; g.fillText('”', 70, 330); g.textAlign = 'right';
      g.font = F(700, 44); var tl = wrap(g, '«' + (d.text || '') + '»', W - 260).slice(0, 7), ch = 170 + tl.length * 64 + ((d.tags || []).length ? 80 : 0) + 170, y = Math.max(250, (H - 140 - ch) / 2);
      g.fillStyle = '#ffffff'; rr(g, 70, y, W - 140, ch, 40); g.fill();
      var st = Math.max(0, Math.min(5, +d.stars || 5)), sx = W - 130; for (var i = 0; i < 5; i++) { g.fillStyle = i < st ? '#f5b301' : '#e3e7ef'; g.font = F(400, 52); g.fillText('★', sx - i * 58, y + 100); }
      g.fillStyle = INK; g.font = F(700, 44); var ty = y + 180; tl.forEach(function (l) { g.fillText(l, W - 130, ty); ty += 64; });
      var tags = (d.tags || []).filter(Boolean).slice(0, 3); if (tags.length) { var tx = W - 130; ty += 4; tags.forEach(function (t) { tx -= pill(g, t, tx, ty - 34, alpha(d.c1, 0.1), d.c1, 22) + 12; }); ty += 70; }
      g.fillStyle = '#eef1f6'; g.fillRect(130, ty - 20, W - 260, 2); ty += 30;
      var ax = W - 130; if (ims[0]) { photo(g, ims[0], ax - 96, ty, 96, 96, 48); ax -= 120; } else { g.fillStyle = alpha(d.c1, 0.12); g.beginPath(); g.arc(ax - 48, ty + 48, 48, 0, 7); g.fill(); g.fillStyle = d.c1; g.textAlign = 'center'; g.font = F(700, 30); g.fillText(K.initials(d.who || '') || '★', ax - 48, ty + 60); g.textAlign = 'right'; ax -= 120; }
      g.fillStyle = INK; g.font = F(700, 34); g.fillText((d.who || 'عميل') + (d.city ? ' — ' + d.city : ''), ax, ty + 44); g.fillStyle = MUT; g.font = F(400, 24); g.fillText(d.role || ('عميل في ' + (d.clinic || 'العيادة')), ax, ty + 82);
      g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(400, 21); g.fillText(d.app ? '✓ رأي حقيقي من تطبيق زنها • منشور بموافقة العميل' : '✓ منشور بموافقة العميل • النتائج بتختلف من شخص للتاني', W / 2, H - 150); g.textAlign = 'right';
      footer(g, W, H, d, lg, true);
    });
  }
  // ---------- 06 حصاد الشهر: d.month، d.nums=[[قيمة، وصف، أيقونة]…≤4]، d.bars=[[شهر، عدد]…≤6]
  function monthly(d) {
    return run(1080, 1350, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'brand', d.c1, d.c2); var x = W - 70;
      g.fillStyle = 'rgba(255,255,255,.8)'; g.font = F(700, 26); g.fillText('حصاد شهر ' + (d.month || ''), x, 86); g.fillStyle = '#ffffff'; fit(g, d.title || 'شكراً لكل اللي مشي معانا 💙', 700, 62, W - 140, 34); g.fillText(d.title || 'شكراً لكل اللي مشي معانا 💙', x, 170);
      var ns = (d.nums || []).slice(0, 4), cw = (W - 140 - 30) / 2, chh = 200;
      ns.forEach(function (n, i) { var col = i % 2, row = Math.floor(i / 2), cx = W - 70 - col * (cw + 30) - cw, cy = 220 + row * (chh + 30); g.fillStyle = i === 0 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.12)'; rr(g, cx, cy, cw, chh, 30); g.fill();
        g.fillStyle = i === 0 ? d.c1 : '#ffffff'; g.font = F(400, 40); g.fillText(n[2] || '', cx + cw - 30, cy + 62); fit(g, n[0], 700, 80, cw - 60, 30); g.fillText(n[0], cx + cw - 30, cy + 140); g.fillStyle = i === 0 ? MUT : 'rgba(255,255,255,.8)'; fit(g, n[1], 400, 24, cw - 60, 14); g.fillText(n[1], cx + cw - 30, cy + 178); });
      var by = 220 + Math.ceil(ns.length / 2) * (chh + 30) + 10, bh = H - 160 - by; var bars = (d.bars || []).slice(-6);
      if (bars.length && bh > 200) { g.fillStyle = '#ffffff'; rr(g, 70, by, W - 140, bh, 30); g.fill(); g.fillStyle = INK; g.font = F(700, 30); g.fillText(d.barTitle || 'العملاء الجداد آخر ٦ شهور', x - 30, by + 56);
        var mx = Math.max.apply(null, bars.map(function (b) { return +b[1] || 0; }).concat([1])), n = bars.length, bw = (W - 220) / n, base = by + bh - 60, top = by + 90;
        bars.forEach(function (b, i) { var bx = W - 110 - (i + 1) * bw + 10, hh = Math.max(6, (base - top) * (+b[1] || 0) / mx); g.fillStyle = i === n - 1 ? d.c1 : mix(d.c1, 0.78); rr(g, bx, base - hh, bw - 20, hh, 10); g.fill(); g.fillStyle = MUT; g.font = F(400, 20); g.textAlign = 'center'; g.fillText(b[0], bx + (bw - 20) / 2, base + 34); g.fillStyle = INK; g.font = F(700, 22); g.fillText(ar(b[1]), bx + (bw - 20) / 2, base - hh - 10); g.textAlign = 'right'; }); }
      footer(g, W, H, d, lg, true);
    });
  }
  // ---------- 08 ستوري تصويت: d.q، d.opts=[…3]، d.tip، d.kick  |  09 خرافة ولا حقيقة: d.myth، d.fact
  function storyPoll(d) {
    return run(1080, 1920, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'dark', d.c1, d.c2); g.textAlign = 'center';
      if (d.kick) { g.fillStyle = '#f5c542'; g.font = F(700, 34); g.fillText(d.kick, W / 2, 360); }
      g.fillStyle = '#ffffff'; g.font = F(700, 84); var L = wrap(g, d.q || 'سؤال اليوم؟', W - 200).slice(0, 3), y = 480; L.forEach(function (l) { g.fillText(l, W / 2, y); y += 100; });
      y += 40; var oh = 130, os = (d.opts || []).filter(Boolean).slice(0, 4); g.fillStyle = '#ffffff'; rr(g, 110, y, W - 220, 100 + os.length * (oh + 24), 40); g.fill();
      g.fillStyle = MUT; g.font = F(400, 30); g.fillText('صوّت واعرف رأي الأخصائية', W / 2, y + 66); os.forEach(function (o, i) { var oy = y + 100 + i * (oh + 24); g.strokeStyle = i === 0 ? d.c1 : '#dfe4ee'; g.lineWidth = 4; rr(g, 150, oy, W - 300, oh, 26); g.stroke(); g.fillStyle = INK; g.font = F(700, 40); g.textAlign = 'right'; fit(g, o, 700, 40, W - 400, 20); g.fillText(o, W - 190, oy + oh / 2 + 14); g.textAlign = 'center'; });
      y += 100 + os.length * (oh + 24) + 70; if (d.tip) { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(400, 32); wrap(g, '💡 ' + d.tip, W - 220).slice(0, 3).forEach(function (l) { g.fillText(l, W / 2, y); y += 48; }); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = F(400, 26); g.fillText('👆 نتيجة التصويت والنصيحة الكاملة بكرة', W / 2, H - 230); g.textAlign = 'right'; footerTop(g, W, d, lg, true); footer(g, W, H, d, lg, true, 1);
    });
  }
  function footerTop(g, W, d, im, dark) { g.textAlign = 'right'; var x = W - 80; if (im) { var k = Math.min(70 / im.naturalWidth, 70 / im.naturalHeight); g.drawImage(im, x - im.naturalWidth * k, 90, im.naturalWidth * k, im.naturalHeight * k); x -= 90; } g.fillStyle = dark ? '#ffffff' : INK; g.font = F(700, 28); g.fillText(d.dname || '', x, 124); g.fillStyle = dark ? 'rgba(255,255,255,.7)' : MUT; g.font = F(400, 20); g.fillText(d.clinic || '', x, 154); }
  function storyMyth(d) {
    return run(1080, 1920, d, function (g, lg, ims, d, W, H) {
      bg(g, W, H, 'cream', d.c1, d.c2); footerTop(g, W, d, lg, false); g.textAlign = 'center';
      g.fillStyle = INK; g.font = F(700, 84); g.fillText(d.title || 'خرافة ولا حقيقة؟', W / 2, 400);
      var y = 470; g.fillStyle = '#fde4e4'; rr(g, 100, y, W - 200, 360, 40); g.fill(); g.fillStyle = '#e03131'; g.font = F(700, 90); g.fillText('✕', W / 2, y + 120); pill(g, 'خرافة', W / 2, y + 150, '#e03131', '#ffffff', 30, 'center'); g.textAlign = 'center';
      g.fillStyle = '#9b1c1c'; g.font = F(700, 42); var ml = wrap(g, '«' + (d.myth || '') + '»', W - 300).slice(0, 2), my = y + 270; ml.forEach(function (l) { g.fillText(l, W / 2, my); var w = g.measureText(l).width; g.fillRect(W / 2 - w / 2, my - 16, w, 4); my += 54; });
      y += 400; g.fillStyle = '#e3f6ea'; rr(g, 100, y, W - 200, 560, 40); g.fill(); g.fillStyle = '#2f9e44'; g.font = F(400, 90); g.fillText('✅', W / 2, y + 120); pill(g, 'الحقيقة', W / 2, y + 150, '#2f9e44', '#ffffff', 30, 'center'); g.textAlign = 'center';
      g.fillStyle = '#1f3d2b'; g.font = F(400, 38); var fl = wrap(g, d.fact || '', W - 300).slice(0, 6), fy = y + 270; fl.forEach(function (l) { g.fillText(l, W / 2, fy); fy += 54; });
      y += 620; g.fillStyle = '#ffffff'; rr(g, 100, y, W - 200, 150, 32); g.fill(); g.fillStyle = INK; g.font = F(400, 30); wrap(g, d.cta || 'عندك خرافة سمعتها؟ ابعتها في سؤال وأرد عليها الأسبوع الجاي 👇', W - 280).slice(0, 2).forEach(function (l, i) { g.fillText(l, W / 2, y + 66 + i * 44); });
      g.textAlign = 'right'; footer(g, W, H, d, lg, false, 1);
    });
  }
  K.beforeAfter = beforeAfter; K.nsv = nsv; K.recipe = recipe; K.recipeSlide = recipeSlide; K.testimonial = testimonial; K.monthly = monthly; K.storyPoll = storyPoll; K.storyMyth = storyMyth; K.ar = ar;
})(typeof window !== 'undefined' ? window.KitArt : this.KitArt);
