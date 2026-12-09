// ================= 2.54 «مكتبة قوالب السوشيال»: محرك الرسم (Canvas)
// يرسم أي صفحة من طبقات عامة يولّدها tools/social/compile.js: box (خلفية، زوايا، حد، ظل، نقش)، text (أجزاء بأنماط، التفاف عربي، محاذاة، تمييز)، svg (رسمة بألوان الهوية)، img (صورة الأخصائي بقص).
// المكتبة تُحمَّل عند أول فتح فقط من /social/lib.json (فيها القوالب والرسومات والخطوط)، فلا تثقل البرنامج.
(function (root) {
  var SOC = { lib: null, ready: null, imgs: {}, onImg: null };
  var LIB_URL = function () { return location.protocol === 'file:' ? 'https://hessanu.ah6171317.workers.dev/social/lib.json' : '/social/lib.json'; };
  SOC.url = LIB_URL;
  function b64buf(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  SOC.load = function () {
    if (SOC.ready) return SOC.ready;
    SOC.ready = fetch(SOC.url()).then(function (r) { if (!r.ok) throw new Error('lib ' + r.status); return r.json(); }).then(function (lib) {
      var fs = (lib.fontFiles || []).map(function (f) { try { var ff = new FontFace(f.fam, b64buf(f.b64), { weight: f.wt, unicodeRange: f.ur || 'U+0-10FFFF', display: 'block' }); document.fonts.add(ff); return ff.load().catch(function () {}); } catch (e) { return null; } });
      lib.fontFiles = null; SOC.lib = lib; return Promise.all(fs).then(function () { return lib; });
    });
    SOC.ready.catch(function () { SOC.ready = null; });
    return SOC.ready;
  };
  // ---------- الألوان
  SOC.pal = function (k) { var P = SOC.lib && SOC.lib.pal; return (P && (P[k] || P.zenha)) || {}; };
  function tok(pal, t) { return t === 'ci' ? (pal.ci || pal.ink) : pal[t]; }
  SOC.col = function (c, pal) { if (c == null) return null; if (typeof c === 'string') return c[0] === '@' ? tok(pal, c.slice(1)) : c; if (c.t) return tok(pal, c.t); return null; };
  // تباين WCAG
  function rgb(c) { if (!c) return [0, 0, 0, 1]; if (c[0] === '#') { var h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; } var m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return [0, 0, 0, 1]; var p = m[1].split(',').map(function (x) { return parseFloat(x); }); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function lum(c) { var a = rgb(c).slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function over(fg, bg) { var f = rgb(fg), b = rgb(bg); if (f[3] >= 1) return fg; return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(f[i] * f[3] + b[i] * (1 - f[3])); }).join(',') + ')'; }
  SOC.contrast = function (a, b) { var x = lum(over(a, b)), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  SOC.hex = function (c) { var p = rgb(c); return '#' + p.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); };
  SOC.shade = function (c, k) { var p = rgb(c); return SOC.hex('rgb(' + p.slice(0, 3).map(function (v) { return k < 0 ? v * (1 + k) : v + (255 - v) * k; }).join(',') + ')'); };
  // أقرب درجة تحقق التباين المطلوب: تُغمّق اللون (أو تُفتّح) تدريجيًا
  SOC.fixContrast = function (fg, bg, min) { if (SOC.contrast(fg, bg) >= min) return fg; var dark = lum(bg) > 0.4; for (var k = 0.05; k <= 1; k += 0.05) { var c = SOC.shade(fg, dark ? -k : k); if (SOC.contrast(c, bg) >= min) return c; } return dark ? '#000000' : '#ffffff'; };
  // ---------- أشكال مساعدة
  function rr(g, x, y, w, h, r) { var R = Array.isArray(r) ? r : [r || 0, r || 0, r || 0, r || 0], m = Math.min(w, h) / 2, tr = Math.min(R[0], m), tl = Math.min(R[1], m), bl = Math.min(R[2], m), br = Math.min(R[3], m);
    g.beginPath(); g.moveTo(x + tl, y); g.lineTo(x + w - tr, y); tr ? g.arcTo(x + w, y, x + w, y + tr, tr) : g.lineTo(x + w, y); g.lineTo(x + w, y + h - br); br ? g.arcTo(x + w, y + h, x + w - br, y + h, br) : g.lineTo(x + w, y + h);
    g.lineTo(x + bl, y + h); bl ? g.arcTo(x, y + h, x, y + h - bl, bl) : g.lineTo(x, y + h); g.lineTo(x, y + tl); tl ? g.arcTo(x, y, x + tl, y, tl) : g.lineTo(x, y); g.closePath(); }
  SOC.rr = rr;
  var PT = {};
  function tile(k) { if (PT[k]) return PT[k]; var c = document.createElement('canvas'), g;
    if (k === 'linen') { c.width = 30; c.height = 30; g = c.getContext('2d'); for (var y = 0; y < 30; y += 5) { g.fillStyle = 'rgba(0,0,0,.025)'; g.fillRect(0, y, 30, 2); } for (var x = 0; x < 30; x += 6) { g.fillStyle = 'rgba(0,0,0,.02)'; g.fillRect(x, 0, 2, 30); } }
    if (k === 'grain') { c.width = 300; c.height = 300; g = c.getContext('2d'); var d = g.createImageData(300, 300), s = 7; for (var i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i + 3] = Math.round((s / 2147483647) * 0.09 * 255 * 0.9); } g.putImageData(d, 0, 0); }
    return (PT[k] = c);
  }
  function pattern(g, k, x, y, w, h, base) {
    if (k === 'linen' || k === 'grain') { var p = g.createPattern(tile(k), 'repeat'); g.save(); g.translate(x, y); g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore(); return; }
    if (k === 'wood') { var lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, '#b98352'); lg.addColorStop(1, '#a46d3f'); g.fillStyle = lg; g.fillRect(x, y, w, h);
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(3 * Math.PI / 180); var D = Math.hypot(w, h) / 2 + 60; for (var s = -D - (D % 60); s < D; s += 60) { g.fillStyle = 'rgba(80,40,10,.18)'; g.fillRect(s, -D, 3, 2 * D); g.fillStyle = 'rgba(255,220,180,.10)'; g.fillRect(s + 22, -D, 4, 2 * D); } g.restore(); return; }
    if (k === 'marble') { [[0.2, 0.3, 0.18, 0.4], [0.8, 0.7, 0.14, 0.45]].forEach(function (e) { var cx = x + e[0] * w, cy = y + e[1] * h, rx = Math.max(e[0], 1 - e[0]) * w * Math.SQRT2, ry = Math.max(e[1], 1 - e[1]) * h * Math.SQRT2; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); var rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, 'rgba(160,150,140,' + e[2] + ')'); rg.addColorStop(e[3], 'rgba(160,150,140,0)'); g.fillStyle = rg; g.fillRect(-cx + x, (-cy + y) * rx / ry, w, h * rx / ry); g.restore(); });
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(35 * Math.PI / 180); var D2 = Math.hypot(w, h) / 2 + 190; g.fillStyle = 'rgba(150,140,130,.10)'; for (var t = -D2; t < D2; t += 190) g.fillRect(-D2, t + 80, 2 * D2, 2); g.restore(); return; }
    if (k === 'tile') { g.fillStyle = 'rgba(255,255,255,.18)'; for (var ty = 0; ty < h; ty += 135) g.fillRect(x, y + ty, w, 2); for (var tx = 0; tx < w; tx += 135) g.fillRect(x + tx, y, 2, h); return; }
    if (k === 'lined') { g.fillStyle = 'rgba(0,0,0,.05)'; for (var ly = 75; ly < h; ly += 77) g.fillRect(x, y + ly, w, 2); }
  }
  // ---------- الصور: رسومات SVG بألوان الهوية، وصور الأخصائي
  SOC.svgSrc = function (i, pal) { var s = SOC.lib.svgs[i] || ''; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/\{([a-z0-9]+)\}/g, function (m, k) { return tok(pal, k) || '#000'; })); };
  SOC.image = function (src) { var im = SOC.imgs[src]; if (im) return im; im = new Image(); im.decoding = 'async'; im.onload = function () { im._ok = 1; if (SOC.onImg) SOC.onImg(); }; im.onerror = function () { im._bad = 1; }; im.src = src; SOC.imgs[src] = im; var ks = Object.keys(SOC.imgs); if (ks.length > 600) delete SOC.imgs[ks[0]]; return im; };
  // ---------- النص: أجزاء → كلمات → أسطر (التفاف عربي يطابق المتصفح)
  function font(L, r) { return (r.wt || L.wt || 400) + ' ' + (r.s || L.s) + 'px "' + (r.f || L.f || 'Plex') + '"'; }
  SOC.runs = function (L, ctx) { var b = ctx && ctx.brand || {}, rl = L.role;
    if (rl === 'name' && b.name) return [{ t: b.name }]; if (rl === 'clinic' && b.clinic != null) return [{ t: b.clinic }]; if (rl === 'handle' && b.handle != null) return [{ t: b.handle }];
    if (rl === 'logo' && L.k === 'text' && b.ini) return [{ t: b.ini }]; if (rl === 'pager' && ctx && ctx.n) return [{ t: ar(ctx.i + 1) + ' من ' + ar(ctx.n) }]; return L.runs || []; };
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  SOC.ar = ar;
  var MC = null; function mg() { return MC || (MC = document.createElement('canvas').getContext('2d')); }
  var MW = {}; function mw(g, f, t) { var k = f + '|' + t, v = MW[k]; if (v == null) { g.font = f; v = MW[k] = g.measureText(t).width; } return v; }
  var MT = {}; function metr(f) { var m = MT[f]; if (m) return m; var g = mg(); g.font = f; var q = g.measureText('مثال'); return (MT[f] = { A: q.fontBoundingBoxAscent || 0.8 * parseFloat(f.split(' ')[1]), D: q.fontBoundingBoxDescent || 0.3 * parseFloat(f.split(' ')[1]) }); }
  SOC.layout = function (L, ctx) {
    var g = mg(), runs = SOC.runs(L, ctx), pad = L.pad || [0, 0, 0, 0], maxW = Math.max(10, (L.hug ? (L.maxw || L.w) : L.w) - pad[1] - pad[3]) + 0.05, lines = [], cur = { segs: [], w: 0 }, words = [], word = null;
    runs.forEach(function (r) { if (r.t === '\n') { if (word) words.push(word); word = null; words.push({ br: 1 }); return; } String(r.t).split(/( )/).forEach(function (p) { if (!p) return; var f = font(L, r), w = mw(g, f, p), sg = { t: p, r: r, f: f, w: w };
      if (p === ' ') { if (word) words.push(word); word = null; words.push({ sp: 1, segs: [sg], w: w }); } else { if (!word) word = { segs: [], w: 0 }; word.segs.push(sg); word.w += w; } }); });
    if (word) words.push(word);
    var push = function () { while (cur.segs.length && cur.segs[cur.segs.length - 1].t === ' ') cur.w -= cur.segs.pop().w; lines.push(cur); cur = { segs: [], w: 0 }; };
    words.forEach(function (wd) { if (wd.br) { push(); return; } if (wd.sp) { if (cur.segs.length) { cur.segs = cur.segs.concat(wd.segs); cur.w += wd.w; } return; }
      if (!L.nw && cur.w + wd.w > maxW && cur.segs.some(function (s) { return s.t !== ' '; })) push(); cur.segs = cur.segs.concat(wd.segs); cur.w += wd.w; });
    push();
    if (L.ell && lines.length && lines[0].w > maxW) { var ln = lines[0], f0 = ln.segs.length ? ln.segs[0].f : font(L, {}), ellw = mw(g, f0, '…'); while (ln.segs.length && ln.w + ellw > maxW) { var sg = ln.segs[ln.segs.length - 1]; if (sg.t.length > 1) { var nt = sg.t.slice(0, -1); ln.w -= sg.w; sg.t = nt; sg.w = mw(g, sg.f, nt); ln.w += sg.w; } else ln.w -= ln.segs.pop().w; } ln.segs.push({ t: '…', r: {}, f: f0, w: ellw }); ln.w += ellw; lines = [ln]; }
    var tw = lines.reduce(function (a, l) { return Math.max(a, l.w); }, 0), lh = L.lh || L.s * 1.3, x = L.x, w = L.w, h = L.h, y = L.y, n = lines.length;
    if (L.hug) { var nw = Math.min(L.maxw || 1e9, Math.ceil(tw) + pad[1] + pad[3]); if (L.an === 'r') x = L.x + L.w - nw; else if (L.an === 'c') x = L.x + (L.w - nw) / 2; w = nw; }
    var need = pad[0] + pad[2] + n * lh + (L.va === 'm' ? 0 : Math.max(0, L.ly || 0)); if (need > h + 0.5 && (n > (L.lines || 1) || L.fill)) h = need;
    return { x: x, y: y, w: w, h: h, lines: lines, lh: lh, tw: tw, n: n, over: n > (L.lines || 1) };
  };
  // ترتيب العرض ثنائي الاتجاه لسطر عربي (جزء مبسّط من خوارزمية Unicode Bidi): الإنجليزي والأرقام اللاتينية وما بينهم بيتقروا شمال→يمين جوه السطر العربي، زي المتصفح
  function bidiType(t) { if (/[A-Za-z\u00C0-\u024F]/.test(t)) return 'L'; if (/[\u0600-\u065F\u066E-\u06EF\u06FA-\u06FF\u0750-\u077F\uFB50-\uFEFF]/.test(t)) return 'R'; if (/^[0-9][0-9.,:%+\-/]*$/.test(t) || /^[+\-][0-9]/.test(t)) return 'EN'; if (/[\u0660-\u0669\u06F0-\u06F9]/.test(t)) return 'AN'; return 'N'; }
  function bidiVisual(segs) { var ty = segs.map(function (s) { return bidiType(s.t); }), last = 'R', i, j;
    for (i = 0; i < ty.length; i++) { if (ty[i] === 'L' || ty[i] === 'R') last = ty[i]; else if (ty[i] === 'EN' && last === 'L') ty[i] = 'L'; }
    var st = function (x) { return x === 'L' ? 'L' : x === 'N' ? '' : 'R'; };
    for (i = 0; i < ty.length; i++) if (ty[i] === 'N') { var a = 'R', b = 'R'; for (j = i - 1; j >= 0; j--) if (st(ty[j])) { a = st(ty[j]); break; } for (j = i + 1; j < ty.length; j++) if (st(ty[j])) { b = st(ty[j]); break; } ty[i] = a === 'L' && b === 'L' ? 'L' : 'R'; }
    var lv = ty.map(function (x) { return x === 'R' ? 1 : 2; }), ord = segs.map(function (s, k) { return k; });
    for (var l = 2; l >= 1; l--) { i = 0; while (i < ord.length) { if (lv[ord[i]] >= l) { j = i; while (j < ord.length && lv[ord[j]] >= l) j++; var part = ord.slice(i, j).reverse(); Array.prototype.splice.apply(ord, [i, j - i].concat(part)); i = j; } else i++; } }
    return ord.map(function (k) { return segs[k]; }); }
  SOC.bidiVisual = bidiVisual;
  function drawText(g, L, ctx, P, lo) {
    var pad = L.pad || [0, 0, 0, 0], lh = lo.lh, n = lo.lines.length, x0 = lo.x + pad[3], x1 = lo.x + lo.w - pad[1], base = metr(font(L, {})), top;
    if (L.va === 'm') top = lo.y + pad[0] + (lo.h - pad[0] - pad[2] - n * lh) / 2; else top = lo.y + pad[0] + (L.ly || 0);
    var rtl = !L.ltr, al = L.al || 'right', col = SOC.col(L.c, P) || '#000', hl = tok(P, 'hl') || 'rgba(255,220,0,.5)';
    lo.lines.forEach(function (ln, i) {
      var bl = top + i * lh + (lh - (base.A + base.D)) / 2 + base.A, start;
      if (rtl) { start = al === 'center' ? x1 - (x1 - x0 - ln.w) / 2 : al === 'left' ? x0 + ln.w : x1; } else { start = al === 'center' ? x0 + (x1 - x0 - ln.w) / 2 : al === 'right' ? x1 - ln.w : x0; }
      var cx = rtl ? start - ln.w : start, vis = rtl ? bidiVisual(ln.segs) : ln.segs; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      vis.forEach(function (sg) { var sx = cx; var bt = bidiType(sg.t); g.direction = bt === 'L' || bt === 'EN' ? 'ltr' : 'rtl';
        if (sg.r.hl) { var m = metr(sg.f); g.fillStyle = hl; g.fillRect(sx - 0.5, bl - m.A + 0.58 * (m.A + m.D), sg.w + 1, 0.34 * (m.A + m.D)); }
        if (sg.t !== ' ') { g.font = sg.f; g.fillStyle = SOC.col(sg.r.c, P) || col; g.fillText(sg.t, sx, bl); }
        cx += sg.w; });
      if (L.st) { g.fillStyle = SOC.col(L.st.c, P) || col; g.fillRect(rtl ? start - ln.w : start, bl - 0.3 * L.s - L.st.w / 2, ln.w, L.st.w); }
    });
  }
  // ---------- رسم طبقة
  function shadowOf(g, sh, P, k) { g.shadowColor = SOC.col(sh.c, P) || 'rgba(0,0,0,.1)'; g.shadowBlur = sh.b * k; g.shadowOffsetX = sh.x * k; g.shadowOffsetY = sh.y * k; }
  function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
  function boxPaint(g, L, P, x, y, w, h, k) {
    var fill = SOC.col(L.fill, P);
    if (L.sh && L.sh.s && !L.sh.b) { g.fillStyle = SOC.col(L.sh.c, P) || '#fff'; rr(g, x - L.sh.s, y - L.sh.s, w + 2 * L.sh.s, h + 2 * L.sh.s, Array.isArray(L.rad) ? L.rad.map(function (r) { return r + L.sh.s; }) : (L.rad || 0) + L.sh.s); g.fill(); }
    else if (L.sh && (fill || L.pat)) { g.save(); shadowOf(g, L.sh, P, k); g.fillStyle = fill || '#fff'; rr(g, x, y, w, h, L.rad); g.fill(); g.restore(); }
    if (fill) { g.fillStyle = fill; rr(g, x, y, w, h, L.rad); g.fill(); }
    if (L.pat) { g.save(); rr(g, x, y, w, h, L.rad); g.clip(); if (L.blend) g.globalCompositeOperation = L.blend; pattern(g, L.pat, x, y, w, h, fill); g.restore(); }
    var bd = L.bd; if (bd && bd.w) { g.save(); g.strokeStyle = SOC.col(bd.c, P) || '#000'; g.lineWidth = bd.w; if (bd.d === 1) g.setLineDash([bd.w * 3, bd.w * 2]); else if (bd.d === 2) { g.setLineDash([0.1, bd.w * 2]); g.lineCap = 'round'; } rr(g, x + bd.w / 2, y + bd.w / 2, w - bd.w, h - bd.w, Array.isArray(L.rad) ? L.rad.map(function (r) { return Math.max(0, r - bd.w / 2); }) : Math.max(0, (L.rad || 0) - bd.w / 2)); g.stroke(); g.restore(); }
    else if (bd && bd.sides) { bd.sides.forEach(function (s, i) { if (!s) return; g.fillStyle = SOC.col(s[1], P) || '#000'; var t = s[0]; if (s[2]) { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = t; g.setLineDash([t * 3, t * 2]); g.beginPath(); if (i === 0 || i === 2) { var yy = i === 0 ? y + t / 2 : y + h - t / 2; g.moveTo(x, yy); g.lineTo(x + w, yy); } else { var xx = i === 1 ? x + w - t / 2 : x + t / 2; g.moveTo(xx, y); g.lineTo(xx, y + h); } g.stroke(); g.restore(); return; }
      if (i === 0) g.fillRect(x, y, w, t); if (i === 1) g.fillRect(x + w - t, y, t, h); if (i === 2) g.fillRect(x, y + h - t, w, t); if (i === 3) g.fillRect(x, y, t, h); }); }
  }
  SOC.drawLayer = function (g, L, ctx) {
    if (L.hide || (L.guide && !ctx.guides)) return; var P = ctx.pal, k = ctx.k || 1, lo = L.k === 'text' ? SOC.layout(L, ctx) : null, x = lo ? lo.x : L.x, y = lo ? lo.y : L.y, w = lo ? lo.w : L.w, h = lo ? lo.h : L.h;
    g.save(); if (L.o != null && L.o < 1) g.globalAlpha *= L.o;
    if (L.r) { var cx = x + w / 2, cy = y + h / 2; g.translate(cx, cy); g.rotate(L.r * Math.PI / 180); g.translate(-cx, -cy); }
    if (L.flip) { g.translate(x + w / 2, 0); g.scale(-1, 1); g.translate(-(x + w / 2), 0); }
    if (L.k === 'box') boxPaint(g, L, P, x, y, w, h, k);
    else if (L.k === 'svg') { var im = SOC.image(SOC.svgSrc(L.svg, P)); if (im._ok) g.drawImage(im, x, y, w, h); else ctx.pending = 1; }
    else if (L.k === 'img') { var pic = SOC.image(L.src); if (L.fill || L.bd) boxPaint(g, { fill: L.fill, rad: L.rad }, P, x, y, w, h, k);
      if (pic._ok) { g.save(); rr(g, x, y, w, h, L.rad || 0); g.clip(); var c = L.crop || { z: 1, ox: 0.5, oy: 0.5 }, iw = pic.naturalWidth, ih = pic.naturalHeight, s = (L.fit === 'contain' ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih)) * (c.z || 1), dw = iw * s, dh = ih * s;
        g.drawImage(pic, x + (w - dw) * (c.ox == null ? 0.5 : c.ox), y + (h - dh) * (c.oy == null ? 0.5 : c.oy), dw, dh); g.restore(); } else ctx.pending = 1;
      if (L.bd) boxPaint(g, { bd: L.bd, rad: L.rad }, P, x, y, w, h, k); }
    else if (L.k === 'text') {
      var logo = L.role === 'logo' && ctx.brand && ctx.brand.logo; if (L.fill || L.bd || L.sh || L.pat) boxPaint(g, L, P, x, y, w, h, k);
      if (logo) { var li = SOC.image(ctx.brand.logo); if (li._ok) { g.save(); rr(g, x, y, w, h, L.rad); g.clip(); g.fillStyle = '#fff'; g.fillRect(x, y, w, h); var s2 = Math.min(w / li.naturalWidth, h / li.naturalHeight) * 0.86; g.drawImage(li, x + (w - li.naturalWidth * s2) / 2, y + (h - li.naturalHeight * s2) / 2, li.naturalWidth * s2, li.naturalHeight * s2); g.restore(); } else { ctx.pending = 1; drawText(g, L, ctx, P, lo); } }
      else drawText(g, L, ctx, P, lo);
    }
    g.restore();
  };
  // صفحة كاملة على سياق مقياسه k (k=1 ⇒ 1080 بكسل)
  SOC.drawPage = function (g, page, ctx) {
    var k = ctx.k || 1; ctx.pending = 0; g.save(); g.setTransform(k, 0, 0, k, 0, 0); noShadow(g); g.globalAlpha = 1;
    g.fillStyle = SOC.col(page.bg, ctx.pal) || '#fff'; g.fillRect(0, 0, page.w, page.h);
    g.beginPath(); g.rect(0, 0, page.w, page.h); g.clip();
    (page.L || []).forEach(function (L) { if (ctx.skip && ctx.skip === L.id) return; SOC.drawLayer(g, L, ctx); });
    g.restore(); return !ctx.pending;
  };
  // يرسم الصفحة بعد اكتمال الخطوط والصور (للتصدير والمصغرات)
  SOC.renderPage = function (page, ctx, scale) {
    var c = document.createElement('canvas'); c.width = Math.round(page.w * scale); c.height = Math.round(page.h * scale); var g = c.getContext('2d'), tries = 0;
    var ctx2 = Object.assign({}, ctx, { k: scale });
    return document.fonts.ready.then(function () { return new Promise(function (res) {
      (function go() { var ok = SOC.drawPage(g, page, ctx2); if (ok || tries++ > 60) res(c); else setTimeout(go, 50); })();
    }); });
  };
  root.SOC = SOC;
})(typeof window !== 'undefined' ? window : this);
