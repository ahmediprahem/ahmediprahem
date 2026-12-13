// ================= 2.61 Nutrition Coffee — السبورة اللانهائية الجماعية (Canvas)
// كل عنصر سجل مستقل {id,k,x,y,w,h,...} يُرسل للخادم الذي يرتّبه ويبثه؛ فالتعديل على عناصر مختلفة لا يتعارض أبداً، وآخر كتابة على نفس العنصر هي المعتمدة.
// الأدوات: تحديد/تحريك/تحجيم، يد، قلم حر (يظهر للآخرين أثناء الرسم)، ورقة لاصقة بالتصويت، مستطيل، بيضاوي، سهم يلتصق بالعناصر، نص، خريطة ذهنية (Tab فرع/Enter أخ)،
// ممحاة، صور بالسحب. تكبير/تحريك بالعجلة واللمس بإصبعين، مؤشرات وتحديدات الزملاء، «اتبع المقدّم»، تراجع/إعادة لعملياتك.
var NBD = null;
var NBD_INK = ['#172D43', '#287E91', '#E0533D', '#2F9E6E', '#D9A13B', '#7B6CD9'];
var NBD_PAPER = ['#FFE59A', '#C8EBDD', '#FFD1C2', '#D7D0FA', '#CFE3F7', '#F3E7D6'];
var NBD_TOOLS = [['sel', 'sel', 'تحديد (V)', 'v'], ['pan', 'pan', 'تحريك اللوحة (H)', 'h'], 0, ['pen', 'pen', 'قلم (P)', 'p'], ['sticky', 'sticky', 'ورقة لاصقة (S)', 's'], ['rect', 'rect', 'مستطيل (R)', 'r'], ['ell', 'ellipse', 'بيضاوي (O)', 'o'], ['arrow', 'arrow', 'سهم يربط (A)', 'a'], ['text', 'text', 'نص (T)', 't'], ['mind', 'mind', 'خريطة ذهنية (N)', 'n'], 0, ['eraser', 'eraser', 'ممحاة (E)', 'e'], ['img', 'image', 'صورة', '']];
function ncBoardMount(view) {
  var r = NR; if (!r) return; if (NBD && NBD.view === view && view.querySelector('.nboard')) { ncBoardSize(); return; }
  NBD = { view: view, vp: { x: -200, y: -150, z: 1 }, tool: 'sel', ink: NBD_INK[0], paper: NBD_PAPER[0], sel: [], hist: [], redo: [], imgs: {}, curs: {}, rsel: {}, ptr: {}, dirty: 1, raf: 0 };
  var can = r.room.perms.draw === 'all' || r.me.host;
  view.innerHTML = '<div class="nboard" id="ncbd"><canvas class="bc"></canvas><div class="ncurs" style="position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden"></div>'
    + (can ? '<div class="ntools" role="toolbar" aria-label="أدوات السبورة">' + NBD_TOOLS.map(function (t) { return t ? '<button type="button" class="nic" data-nc="bdTool" data-v="' + t[0] + '" title="' + t[2] + '" aria-label="' + t[2] + '">' + nci(t[1]) + '</button>' : '<span class="div"></span>'; }).join('') + '</div>' : '')
    + '<div class="nbprops" id="ncbp" hidden></div><div class="nzoom"><button type="button" class="nic" data-nc="bdZoom" data-v="-1" aria-label="تصغير"><b style="font-size:20px;line-height:1">−</b></button><span id="nczm">١٠٠٪</span><button type="button" class="nic" data-nc="bdZoom" data-v="1" aria-label="تكبير">' + nci('zin') + '</button><button type="button" class="nic" data-nc="bdFit" aria-label="ملاءمة المحتوى">' + nci('fit') + '</button>'
    + (can ? '<button type="button" class="nic" data-nc="bdUndo" aria-label="تراجع">' + nci('undo') + '</button><button type="button" class="nic" data-nc="bdRedo" aria-label="إعادة">' + nci('redo') + '</button>' : '') + '</div><div class="nbtpl" id="nctpl" hidden></div></div>';
  NBD.el = view.querySelector('#ncbd'); NBD.cv = NBD.el.querySelector('canvas'); NBD.x = NBD.cv.getContext('2d'); NBD.can = can;
  if (r.state.vp && r.follow && r.state.follow) NBD.vp = Object.assign({}, r.state.vp); else ncBoardFit(1);
  ncBoardSize(); ncBoardBind(); ncBoardToolUi(); ncBoardTpl(); ncBoardLoop();
}
function ncBoardSize() { if (!NBD) return; var b = NBD.el.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); NBD.W = b.width; NBD.H = b.height; NBD.dpr = d; NBD.cv.width = b.width * d; NBD.cv.height = b.height * d; NBD.dirty = 1; }
function ncBoardDestroy() { if (NBD) { cancelAnimationFrame(NBD.raf); NBD = null; } }
function ncBoardLoop() { if (!NBD) return; if (NBD.dirty && NR && NR.mode === 'board') { NBD.dirty = 0; ncBoardDraw(); } NBD.raf = requestAnimationFrame(ncBoardLoop); }
function ncEls() { return Object.keys(NR.els).map(function (k) { return NR.els[k]; }).sort(function (a, b) { return (a.z || 0) - (b.z || 0); }); }
function ncW2S(x, y) { var v = NBD.vp; return { x: (x - v.x) * v.z, y: (y - v.y) * v.z }; }
function ncS2W(x, y) { var v = NBD.vp; return { x: x / v.z + v.x, y: y / v.z + v.y }; }
function ncBid() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
// ---------- الإرسال والتاريخ
function ncBoardSend(ops, undo) {                                       // ops: [{op:'put',v}|{op:'del',id}] ؛ undo: العمليات العكسية
  if (!ops.length) return; ops.forEach(function (o) { if (o.op === 'del') delete NR.els[o.id]; else { o.id = o.v.id; NR.els[o.v.id] = o.v; } });
  ncSend({ t: 'el', ops: ops.map(function (o) { return o.op === 'del' ? { op: 'del', id: o.id } : { op: 'put', id: o.v.id, v: o.v }; }) });
  if (undo) { NBD.hist.push(undo); if (NBD.hist.length > 80) NBD.hist.shift(); NBD.redo = []; } NBD.dirty = 1; ncBoardTpl();
}
function ncInv(ids) { return ids.map(function (id) { var o = NR.els[id]; return o ? { op: 'put', v: JSON.parse(JSON.stringify(o)) } : { op: 'del', id: id }; }); }
function ncBoardOps(ops, from) {
  ops.forEach(function (o) { if (from === NR.me.id && NBD && NBD.drag && NBD.drag.ids && NBD.drag.ids.indexOf(o.id) >= 0) return; if (o.op === 'del') { delete NR.els[o.id]; if (NBD) NBD.sel = NBD.sel.filter(function (s) { return s !== o.id; }); } else NR.els[o.id] = o.v; });
  if (NBD) { NBD.dirty = 1; ncBoardTpl(); ncBoardProps(); }
}
function ncBoardSync() { if (NBD) { NBD.dirty = 1; ncBoardTpl(); } }
// ---------- الرسم
function ncBoardDraw() {
  var x = NBD.x, v = NBD.vp, W = NBD.W, H = NBD.H; x.setTransform(NBD.dpr, 0, 0, NBD.dpr, 0, 0); x.clearRect(0, 0, W, H);
  if (v.z > 0.35) { var g = 18 * (v.z < 0.7 ? 2 : 1), x0 = Math.floor(v.x / g) * g, y0 = Math.floor(v.y / g) * g; x.fillStyle = '#D5D9EC';      // 2.69 نقط الكيت: 1.2px كل 18px
  for (var gx = x0; gx < v.x + W / v.z; gx += g) for (var gy = y0; gy < v.y + H / v.z; gy += g) { var p = ncW2S(gx, gy); x.beginPath(); x.arc(p.x, p.y, 1.2, 0, 7); x.fill(); } }
  x.save(); x.translate(-v.x * v.z, -v.y * v.z); x.scale(v.z, v.z);
  ncEls().forEach(function (e) { ncDrawEl(x, e); });
  if (NBD.ghost) ncDrawEl(x, NBD.ghost);
  var mine = NBD.sel; Object.keys(NBD.rsel).forEach(function (pid) { var p = NR.peers[pid]; if (!p) return; NBD.rsel[pid].forEach(function (id) { var e = NR.els[id]; if (e) ncSelBox(x, e, p.color, p.name); }); });
  mine.forEach(function (id) { var e = NR.els[id]; if (e) ncSelBox(x, e, '#3E7CC9', '', mine.length === 1); });
  if (NBD.marq) { var m = NBD.marq; x.fillStyle = 'rgba(62,124,201,.08)'; x.strokeStyle = '#3E7CC9'; x.lineWidth = 1 / v.z; x.fillRect(m.x, m.y, m.w, m.h); x.strokeRect(m.x, m.y, m.w, m.h); }
  x.restore(); var zm = NBD.el.querySelector('#nczm'); if (zm) zm.textContent = ncAr(Math.round(v.z * 100)) + '٪'; ncBoardCursPos();
}
function ncBox(e) { if (e.k === 'arrow') { var a = ncArrPts(e); return { x: Math.min(a[0], a[2]), y: Math.min(a[1], a[3]), w: Math.abs(a[2] - a[0]), h: Math.abs(a[3] - a[1]) }; } return { x: Math.min(e.x, e.x + e.w), y: Math.min(e.y, e.y + e.h), w: Math.abs(e.w), h: Math.abs(e.h) }; }
function ncIsAr(t) { return /[؀-ۿ]/.test(t || ''); }
function ncWrap(x, t, mw) { var out = []; String(t || '').split('\n').forEach(function (para) { var w = para.split(' '), line = ''; w.forEach(function (word) { var tt = line ? line + ' ' + word : word; if (x.measureText(tt).width > mw && line) { out.push(line); line = word; } else line = tt; }); out.push(line); }); return out; }
function ncText(x, e, b, col, fs, valign) {
  if (!e.txt) return; x.save(); x.fillStyle = col; x.font = (e.k === 'text' ? '600 ' : e.k === 'mind' ? '700 ' : '500 ') + fs + 'px "NC Alexandria","Hissa Plex","Zenha Head",system-ui,sans-serif'; x.direction = ncIsAr(e.txt) ? 'rtl' : 'ltr'; x.textAlign = e.k === 'text' ? (x.direction === 'rtl' ? 'right' : 'left') : 'center'; x.textBaseline = 'middle';
  var pad = e.k === 'text' ? 2 : 14, L = ncWrap(x, e.txt, Math.max(20, b.w - pad * 2)), lh = fs * 1.35, h = L.length * lh, y0 = valign === 'top' ? b.y + pad + lh / 2 : b.y + b.h / 2 - h / 2 + lh / 2, tx = e.k === 'text' ? (x.direction === 'rtl' ? b.x + b.w - pad : b.x + pad) : b.x + b.w / 2;
  x.beginPath(); x.rect(b.x, b.y, b.w, b.h + (e.k === 'text' ? fs : 0)); x.clip(); L.forEach(function (l, i) { x.fillText(l, tx, y0 + i * lh); }); x.restore();
}
function ncRR(x, X, Y, W, H, r) { r = Math.min(r, Math.abs(W) / 2, Math.abs(H) / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
function ncDrawEl(x, e) {
  var b = ncBox(e); x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  switch (e.k) {
    case 'pen': { var p = e.pts || []; if (p.length < 4) { x.fillStyle = e.col; x.beginPath(); x.arc(e.x + (p[0] || 0), e.y + (p[1] || 0), (e.sw || 3) / 2, 0, 7); x.fill(); break; } x.strokeStyle = e.col; x.lineWidth = e.sw || 3; x.beginPath(); x.moveTo(e.x + p[0], e.y + p[1]); for (var i = 2; i < p.length - 2; i += 2) { var mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; x.quadraticCurveTo(e.x + p[i], e.y + p[i + 1], e.x + mx, e.y + my); } x.lineTo(e.x + p[p.length - 2], e.y + p[p.length - 1]); x.stroke(); break; }
    case 'sticky': x.shadowColor = 'rgba(42,31,26,.18)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = e.fill || NBD_PAPER[0]; ncRR(x, b.x, b.y, b.w, b.h, 6); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(b.x, b.y, b.w, 18);
      ncText(x, e, { x: b.x, y: b.y + 10, w: b.w, h: b.h - 34 }, '#2A1F1A', e.fs || 20); x.font = '600 12px "Hissa Plex",system-ui'; x.fillStyle = 'rgba(42,31,26,.55)'; x.textAlign = 'right'; x.direction = 'rtl'; x.fillText(e.by || '', b.x + b.w - 10, b.y + b.h - 12);
      if (e.votes && e.votes.length) { x.fillStyle = '#172D43'; ncRR(x, b.x + 8, b.y + b.h - 30, 46, 22, 11); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('▲ ' + e.votes.length, b.x + 31, b.y + b.h - 15); } break;
    case 'rect': case 'ell': x.fillStyle = e.fill || 'rgba(255,255,255,.9)'; x.strokeStyle = e.col; x.lineWidth = e.sw || 2.5; if (e.k === 'rect') ncRR(x, b.x, b.y, b.w, b.h, 10); else { x.beginPath(); x.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, 7); } x.fill(); x.stroke(); ncText(x, e, b, '#172D43', e.fs || 18); break;
    case 'mind': x.fillStyle = e.fill || '#287E91'; x.shadowColor = 'rgba(23,45,67,.2)'; x.shadowBlur = 10; x.shadowOffsetY = 4; ncRR(x, b.x, b.y, b.w, b.h, b.h / 2); x.fill(); x.shadowColor = 'transparent'; ncText(x, e, b, '#fff', e.fs || 18); break;
    case 'text': ncText(x, e, b, e.col || '#172D43', e.fs || 22, 'top'); break;
    case 'img': { var im = NBD.imgs[e.id]; if (!im || im._src !== e.src) { im = new Image(); im._src = e.src; im.onload = function () { NBD.dirty = 1; }; im.src = e.src; NBD.imgs[e.id] = im; } x.shadowColor = 'rgba(0,0,0,.15)'; x.shadowBlur = 12; x.fillStyle = '#fff'; x.fillRect(b.x, b.y, b.w, b.h); x.shadowColor = 'transparent'; if (im.complete && im.naturalWidth) x.drawImage(im, b.x, b.y, b.w, b.h); break; }
    case 'arrow': { var a = ncArrPts(e), link = e.st === 'link'; x.strokeStyle = e.col || '#172D43'; x.lineWidth = e.sw || 2.5; x.beginPath(); x.moveTo(a[0], a[1]);
      if (link) { var mx2 = (a[0] + a[2]) / 2; x.bezierCurveTo(mx2, a[1], mx2, a[3], a[2], a[3]); } else x.lineTo(a[2], a[3]); x.stroke();
      if (!link) { var an = Math.atan2(a[3] - a[1], a[2] - a[0]), hl = 12 + (e.sw || 2.5) * 2; x.fillStyle = x.strokeStyle; x.beginPath(); x.moveTo(a[2], a[3]); x.lineTo(a[2] - hl * Math.cos(an - 0.42), a[3] - hl * Math.sin(an - 0.42)); x.lineTo(a[2] - hl * Math.cos(an + 0.42), a[3] - hl * Math.sin(an + 0.42)); x.closePath(); x.fill(); }
      if (e.txt) { x.font = '600 14px "Hissa Plex",system-ui'; var tw = x.measureText(e.txt).width + 14, cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2; x.fillStyle = '#fff'; ncRR(x, cx - tw / 2, cy - 12, tw, 24, 12); x.fill(); x.fillStyle = '#172D43'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = ncIsAr(e.txt) ? 'rtl' : 'ltr'; x.fillText(e.txt, cx, cy + 1); } break; }
  }
  x.restore();
}
function ncArrPts(e) {                                                // طرفا السهم: يلتصقان بحافة العنصر المرتبط إن وجد
  var A = e.a && NR.els[e.a], B = e.b && NR.els[e.b], p1 = A ? ncCenter(A) : { x: e.x1, y: e.y1 }, p2 = B ? ncCenter(B) : { x: e.x2, y: e.y2 };
  if (A) p1 = ncEdge(A, p2); if (B) p2 = ncEdge(B, p1); return [p1.x, p1.y, p2.x, p2.y];
}
function ncCenter(e) { var b = ncBox(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
function ncEdge(e, to) { var b = ncBox(e), c = { x: b.x + b.w / 2, y: b.y + b.h / 2 }, dx = to.x - c.x, dy = to.y - c.y; if (!dx && !dy) return c; var s = Math.min(dx ? (b.w / 2 + 6) / Math.abs(dx) : 1e9, dy ? (b.h / 2 + 6) / Math.abs(dy) : 1e9); return { x: c.x + dx * s, y: c.y + dy * s }; }
function ncSelBox(x, e, col, name, handle) {
  var b = ncBox(e), z = NBD.vp.z, p = 6 / z; x.save(); x.strokeStyle = col; x.lineWidth = 2 / z; x.setLineDash(name ? [] : [6 / z, 4 / z]); x.strokeRect(b.x - p, b.y - p, b.w + p * 2, b.h + p * 2); x.setLineDash([]);
  if (handle && e.k !== 'arrow' && e.k !== 'pen') { x.fillStyle = '#fff'; x.lineWidth = 2 / z; var hs = 10 / z; x.fillRect(b.x + b.w + p - hs / 2, b.y + b.h + p - hs / 2, hs, hs); x.strokeRect(b.x + b.w + p - hs / 2, b.y + b.h + p - hs / 2, hs, hs); }
  if (name) { x.font = '600 ' + 11 / z + 'px "Hissa Plex",system-ui'; var tw = x.measureText(name).width + 12 / z; x.fillStyle = col; x.fillRect(b.x - p, b.y - p - 18 / z, tw, 18 / z); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(name, b.x - p + 6 / z, b.y - p - 9 / z); }
  x.restore();
}
// ---------- الاصطدام
function ncSegD(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0, X = ax + t * dx - px, Y = ay + t * dy - py; return Math.sqrt(X * X + Y * Y); }
function ncHit(w) {
  var L = ncEls(), tol = 8 / NBD.vp.z; for (var i = L.length - 1; i >= 0; i--) { var e = L[i], b = ncBox(e);
    if (e.k === 'pen') { if (w.x < b.x - tol || w.x > b.x + b.w + tol || w.y < b.y - tol || w.y > b.y + b.h + tol) continue; var p = e.pts; for (var j = 0; j < p.length - 2; j += 2) if (ncSegD(w.x, w.y, e.x + p[j], e.y + p[j + 1], e.x + p[j + 2], e.y + p[j + 3]) < tol + (e.sw || 3) / 2) return e; if (p.length === 2 && ncSegD(w.x, w.y, e.x + p[0], e.y + p[1], e.x + p[0], e.y + p[1]) < tol) return e; continue; }
    if (e.k === 'arrow') { var a = ncArrPts(e); if (ncSegD(w.x, w.y, a[0], a[1], a[2], a[3]) < tol + 4) return e; continue; }
    if (w.x >= b.x - 2 && w.x <= b.x + b.w + 2 && w.y >= b.y - 2 && w.y <= b.y + b.h + 2) return e; } return null;
}
function ncPenBox(pts) { var mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9; for (var i = 0; i < pts.length; i += 2) { mx = Math.min(mx, pts[i]); my = Math.min(my, pts[i + 1]); Mx = Math.max(Mx, pts[i]); My = Math.max(My, pts[i + 1]); } return { x: mx, y: my, w: Mx - mx, h: My - my }; }
// ---------- الإدخال
function ncBoardBind() {
  var el = NBD.el, cv = NBD.cv;
  el.addEventListener('wheel', function (e) { e.preventDefault(); var b = el.getBoundingClientRect(); if (e.ctrlKey || e.metaKey) ncZoomAt(e.clientX - b.left, e.clientY - b.top, Math.exp(-e.deltaY * 0.0022)); else { NBD.vp.x += e.deltaX / NBD.vp.z; NBD.vp.y += e.deltaY / NBD.vp.z; ncVpMoved(); } }, { passive: false });
  cv.addEventListener('pointerdown', ncBdDown); cv.addEventListener('pointermove', ncBdMove); cv.addEventListener('pointerup', ncBdUp); cv.addEventListener('pointercancel', ncBdUp);
  cv.addEventListener('dblclick', function (e) { var b = el.getBoundingClientRect(), w = ncS2W(e.clientX - b.left, e.clientY - b.top), h = ncHit(w); if (h && /sticky|rect|ell|mind|text|arrow/.test(h.k) && NBD.can) ncBoardEdit(h); else if (!h && NBD.can) { var s = ncNewEl('sticky', w); ncBoardSend([{ op: 'put', v: s }], [{ op: 'del', id: s.id }]); ncBoardEdit(s); } });
  el.addEventListener('dragover', function (e) { e.preventDefault(); });
}
function ncPt(e) { var b = NBD.el.getBoundingClientRect(); return { sx: e.clientX - b.left, sy: e.clientY - b.top }; }
function ncNewEl(k, w) {
  var z = Date.now(), id = ncBid(), base = { id: id, k: k, z: z };
  if (k === 'sticky') return Object.assign(base, { x: w.x - 100, y: w.y - 100, w: 200, h: 200, fill: NBD.paper, txt: '', votes: [] });
  if (k === 'text') return Object.assign(base, { x: w.x, y: w.y - 14, w: 260, h: 40, col: NBD.ink, txt: '', fs: 22 });
  if (k === 'mind') return Object.assign(base, { x: w.x - 90, y: w.y - 26, w: 180, h: 52, fill: NBD.ink === '#172D43' ? '#287E91' : NBD.ink, txt: '' });
  return Object.assign(base, { x: w.x, y: w.y, w: 1, h: 1, col: NBD.ink, fill: 'rgba(255,255,255,.92)', sw: 2.5, txt: '' });
}
function ncBdDown(e) {
  var p = ncPt(e), w = ncS2W(p.sx, p.sy); NBD.ptr[e.pointerId] = p; NBD.cv.setPointerCapture(e.pointerId); ncBoardEditEnd();
  var ids = Object.keys(NBD.ptr); if (ids.length === 2) { var a = NBD.ptr[ids[0]], b = NBD.ptr[ids[1]]; NBD.pinch = { d: Math.hypot(a.sx - b.sx, a.sy - b.sy), z: NBD.vp.z, cx: (a.sx + b.sx) / 2, cy: (a.sy + b.sy) / 2, vp: Object.assign({}, NBD.vp) }; NBD.drag = null; NBD.ghost = null; return; }
  var t = NBD.tool; if (e.button === 1 || t === 'pan' || NBD.space || (!NBD.can && t !== 'pan')) { NBD.drag = { k: 'pan', sx: p.sx, sy: p.sy, vp: Object.assign({}, NBD.vp) }; NBD.el.classList.add('panning'); return; }
  if (e.pointerType === 'touch' && t === 'sel' && !ncHit(w)) { NBD.drag = { k: 'pan', sx: p.sx, sy: p.sy, vp: Object.assign({}, NBD.vp) }; return; }
  if (t === 'sel') {
    var hs = NBD.sel.length === 1 && NR.els[NBD.sel[0]], hb = hs && ncBox(hs), hz = 12 / NBD.vp.z;
    if (hs && hs.k !== 'arrow' && hs.k !== 'pen' && Math.abs(w.x - (hb.x + hb.w + 6 / NBD.vp.z)) < hz && Math.abs(w.y - (hb.y + hb.h + 6 / NBD.vp.z)) < hz) { NBD.drag = { k: 'size', ids: [hs.id], w0: w, o: JSON.parse(JSON.stringify(hs)), undo: ncInv([hs.id]) }; return; }
    var h = ncHit(w); if (h) { if (e.shiftKey) { var i = NBD.sel.indexOf(h.id); if (i >= 0) NBD.sel.splice(i, 1); else NBD.sel.push(h.id); } else if (NBD.sel.indexOf(h.id) < 0) NBD.sel = [h.id];
      var mv = NBD.sel.slice();
      NBD.drag = { k: 'move', ids: mv, w0: w, o: mv.map(function (id) { return JSON.parse(JSON.stringify(NR.els[id])); }), undo: ncInv(mv), t: 0 }; }
    else { if (!e.shiftKey) NBD.sel = []; NBD.drag = { k: 'marq', w0: w }; }
    ncSelSent(); ncBoardProps(); NBD.dirty = 1; return;
  }
  if (t === 'pen') { NBD.drag = { k: 'pen', v: { id: ncBid(), k: 'pen', z: Date.now(), x: Math.round(w.x), y: Math.round(w.y), pts: [0, 0], col: NBD.ink, sw: 3 }, t: 0 }; NBD.ghost = NBD.drag.v; return; }
  if (t === 'eraser') { NBD.drag = { k: 'erase', gone: [] }; ncErase(w); return; }
  if (t === 'sticky' || t === 'text' || t === 'mind') { var s = ncNewEl(t, w); ncBoardSend([{ op: 'put', v: s }], [{ op: 'del', id: s.id }]); NBD.sel = [s.id]; ncBoardEdit(s); if (t !== 'mind') ncBoardTool('sel'); return; }
  if (t === 'rect' || t === 'ell') { var r0 = ncNewEl(t, w); NBD.drag = { k: 'shape', v: r0, w0: w }; NBD.ghost = r0; return; }
  if (t === 'arrow') { var src = ncHit(w); NBD.drag = { k: 'arrow', v: { id: ncBid(), k: 'arrow', z: Date.now(), a: src && src.k !== 'arrow' ? src.id : '', x1: w.x, y1: w.y, x2: w.x, y2: w.y, col: NBD.ink, sw: 2.5, txt: '' } }; NBD.ghost = NBD.drag.v; return; }
  if (t === 'img') ncBoardTool('sel');
}
function ncBdMove(e) {
  var p = ncPt(e); if (NBD.ptr[e.pointerId]) NBD.ptr[e.pointerId] = p; var w = ncS2W(p.sx, p.sy), now = Date.now();
  if (now - (NBD.ct || 0) > 60) { NBD.ct = now; ncSend({ t: 'cur', c: 'board', x: Math.round(w.x), y: Math.round(w.y) }); }
  if (NBD.pinch) { var ids = Object.keys(NBD.ptr); if (ids.length < 2) return; var a = NBD.ptr[ids[0]], b = NBD.ptr[ids[1]], d = Math.hypot(a.sx - b.sx, a.sy - b.sy), P = NBD.pinch, z = Math.max(0.1, Math.min(6, P.z * d / P.d)), cx = (a.sx + b.sx) / 2, cy = (a.sy + b.sy) / 2, wc = { x: P.cx / P.vp.z + P.vp.x, y: P.cy / P.vp.z + P.vp.y };
    NBD.vp = { z: z, x: wc.x - cx / z, y: wc.y - cy / z }; return ncVpMoved(); }
  var D = NBD.drag; if (!D) { if (NBD.tool === 'sel') NBD.el.classList.toggle('mv', !!ncHit(w)); return; }
  if (D.k === 'pan') { NBD.vp.x = D.vp.x - (p.sx - D.sx) / NBD.vp.z; NBD.vp.y = D.vp.y - (p.sy - D.sy) / NBD.vp.z; return ncVpMoved(); }
  if (D.k === 'move') { var dx = w.x - D.w0.x, dy = w.y - D.w0.y; D.o.forEach(function (o) { var n = NR.els[o.id]; if (!n) return; if (n.k === 'arrow') { if (!n.a) { n.x1 = o.x1 + dx; n.y1 = o.y1 + dy; } if (!n.b) { n.x2 = o.x2 + dx; n.y2 = o.y2 + dy; } } else { n.x = o.x + dx; n.y = o.y + dy; } }); D.moved = 1; ncDragSend(D); }
  else if (D.k === 'size') { var n2 = NR.els[D.ids[0]], o2 = D.o; n2.w = Math.max(30, o2.w + (w.x - D.w0.x)); n2.h = Math.max(n2.k === 'text' ? 24 : 30, o2.h + (w.y - D.w0.y)); if (n2.k === 'img' && o2.w) n2.h = n2.w * o2.h / o2.w; D.moved = 1; ncDragSend(D); }
  else if (D.k === 'marq') { NBD.marq = { x: Math.min(D.w0.x, w.x), y: Math.min(D.w0.y, w.y), w: Math.abs(w.x - D.w0.x), h: Math.abs(w.y - D.w0.y) }; }
  else if (D.k === 'pen') { var v = D.v, lx = v.pts[v.pts.length - 2], ly = v.pts[v.pts.length - 1], nx = Math.round(w.x - v.x), ny = Math.round(w.y - v.y); if (Math.abs(nx - lx) + Math.abs(ny - ly) >= 2 / NBD.vp.z && v.pts.length < 4000) v.pts.push(nx, ny); if (now - D.t > 120) { D.t = now; ncSend({ t: 'el', ops: [{ op: 'put', id: v.id, v: v }] }); } }
  else if (D.k === 'shape') { var s = D.v; s.x = Math.min(D.w0.x, w.x); s.y = Math.min(D.w0.y, w.y); s.w = Math.abs(w.x - D.w0.x); s.h = Math.abs(w.y - D.w0.y); if (e.shiftKey) s.w = s.h = Math.max(s.w, s.h); }
  else if (D.k === 'arrow') { D.v.x2 = w.x; D.v.y2 = w.y; var tg = ncHit(w); D.v.b = tg && tg.k !== 'arrow' && tg.id !== D.v.a ? tg.id : ''; }
  else if (D.k === 'erase') ncErase(w);
  NBD.dirty = 1;
}
function ncDragSend(D) { var t = Date.now(); if (t - (D.t || 0) < 50) { NBD.dirty = 1; return; } D.t = t; ncSend({ t: 'el', ops: D.ids.map(function (id) { return { op: 'put', id: id, v: NR.els[id] }; }) }); NBD.dirty = 1; }
function ncBdUp(e) {
  delete NBD.ptr[e.pointerId]; if (NBD.pinch) { if (Object.keys(NBD.ptr).length < 2) NBD.pinch = null; return; }
  var D = NBD.drag; NBD.drag = null; NBD.el.classList.remove('panning'); if (!D) return;
  if ((D.k === 'move' || D.k === 'size') && D.moved) { var ops = D.ids.filter(function (id) { return NR.els[id]; }).map(function (id) { return { op: 'put', v: NR.els[id] }; }); ncBoardSend(ops, D.undo); }
  else if (D.k === 'marq' && NBD.marq) { var m = NBD.marq; ncEls().forEach(function (x) { var b = ncBox(x); if (b.x >= m.x && b.y >= m.y && b.x + b.w <= m.x + m.w && b.y + b.h <= m.y + m.h && NBD.sel.indexOf(x.id) < 0) NBD.sel.push(x.id); }); NBD.marq = null; ncSelSent(); ncBoardProps(); }
  else if (D.k === 'pen') { var v = D.v, bb = ncPenBox(v.pts); v.pts = v.pts.map(function (q, i) { return i % 2 ? q - bb.y : q - bb.x; }); v.x += bb.x; v.y += bb.y; v.w = bb.w; v.h = bb.h; NBD.ghost = null; ncBoardSend([{ op: 'put', v: v }], [{ op: 'del', id: v.id }]); }
  else if (D.k === 'shape') { NBD.ghost = null; var s = D.v; if (s.w < 8 && s.h < 8) { s.w = s.k === 'ell' ? 160 : 200; s.h = s.k === 'ell' ? 120 : 120; s.x -= s.w / 2; s.y -= s.h / 2; } ncBoardSend([{ op: 'put', v: s }], [{ op: 'del', id: s.id }]); NBD.sel = [s.id]; ncBoardTool('sel'); ncBoardProps(); }
  else if (D.k === 'arrow') { NBD.ghost = null; var a = D.v; if (Math.hypot(a.x2 - a.x1, a.y2 - a.y1) > 12 || a.b) { ncBoardSend([{ op: 'put', v: a }], [{ op: 'del', id: a.id }]); NBD.sel = [a.id]; ncBoardProps(); } }
  else if (D.k === 'erase' && D.gone.length) { NBD.hist.push(D.gone.map(function (o) { return { op: 'put', v: o }; })); NBD.redo = []; }
  NBD.dirty = 1;
}
function ncErase(w) { var h = ncHit(w); if (!h) return; var D = NBD.drag; D.gone.push(JSON.parse(JSON.stringify(h))); var ops = [{ op: 'del', id: h.id }]; Object.keys(NR.els).forEach(function (k) { var a = NR.els[k]; if (a.k === 'arrow' && (a.a === h.id || a.b === h.id)) { D.gone.push(JSON.parse(JSON.stringify(a))); ops.push({ op: 'del', id: a.id }); } }); ncBoardSend(ops, null); }
function ncZoomAt(sx, sy, f) { var v = NBD.vp, w = ncS2W(sx, sy), z = Math.max(0.1, Math.min(6, v.z * f)); NBD.vp = { z: z, x: w.x - sx / z, y: w.y - sy / z }; ncVpMoved(); }
function ncVpMoved() { NBD.dirty = 1; var r = NR; if ((r.me.host || r.state.presenter === r.me.id) && r.state.follow) { clearTimeout(NBD.vpt); NBD.vpt = setTimeout(function () { ncSend({ t: 'st', vp: NBD.vp }); }, 250); } else if (r.state.follow && r.follow && NBD.drag && NBD.drag.k === 'pan') { r.follow = false; ncTopUi(); ncFollowUi(); } }
function ncBoardVp() { return NBD ? NBD.vp : null; }
function ncBoardFit(quiet) {
  var L = ncEls(); if (!L.length) { NBD.vp = { x: -(NBD.W || 800) / 2, y: -(NBD.H || 600) / 2, z: 1 }; if (!quiet) ncVpMoved(); return; }
  var mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9; L.forEach(function (e) { var b = ncBox(e); mx = Math.min(mx, b.x); my = Math.min(my, b.y); Mx = Math.max(Mx, b.x + b.w); My = Math.max(My, b.y + b.h); });
  var W = NBD.W || NBD.el.clientWidth, H = NBD.H || NBD.el.clientHeight, z = Math.max(0.1, Math.min(1.5, Math.min((W - 160) / (Mx - mx || 1), (H - 200) / (My - my || 1)))); NBD.vp = { z: z, x: (mx + Mx) / 2 - W / 2 / z, y: (my + My) / 2 - H / 2 / z }; if (!quiet) ncVpMoved();
}
function ncBoardFollow() { var r = NR; if (!NBD) return; ncFollowUi(); if (!r.follow || !r.state.follow || !r.state.vp || r.me.host || r.state.presenter === r.me.id) return; var to = r.state.vp, fr = Object.assign({}, NBD.vp), t0 = performance.now();
  if (ncReduced()) { NBD.vp = Object.assign({}, to); NBD.dirty = 1; return; } var st = function (t) { var u = Math.min(1, (t - t0) / 350), q = 1 - Math.pow(1 - u, 3); NBD.vp = { x: fr.x + (to.x - fr.x) * q, y: fr.y + (to.y - fr.y) * q, z: fr.z + (to.z - fr.z) * q }; NBD.dirty = 1; if (u < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
function ncFollowUi() { var r = NR, old = NBD.el.querySelector('.nfollow'), who = r.peers[r.state.presenter] || r.peers[r.state.by]; var on = r.state.follow && r.follow && !r.me.host && r.state.presenter !== r.me.id && who;
  if (!on) { if (old) old.remove(); return; } if (!old) { old = document.createElement('div'); old.className = 'nfollow'; NBD.el.appendChild(old); } old.style.setProperty('--fc', who.color); old.innerHTML = '<span>بتتابع ' + ncEsc(who.name) + '</span>'; }
// ---------- تحرير النص فوق العنصر
function ncBoardEdit(e) {
  ncBoardEditEnd(); var b = ncBox(e), s = ncW2S(b.x, b.y), z = NBD.vp.z, t = document.createElement('textarea'); t.className = 'nbedit'; t.value = e.txt || ''; t.setAttribute('aria-label', 'نص العنصر'); t.dir = 'auto';
  var fs = (e.fs || (e.k === 'text' ? 22 : e.k === 'arrow' ? 14 : e.k === 'sticky' ? 20 : 18)) * z;
  if (e.k === 'arrow') { var a = ncArrPts(e), c = ncW2S((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); Object.assign(t.style, { left: c.x - 90 + 'px', top: c.y - 18 + 'px', width: '180px', height: '36px', background: '#fff', borderRadius: '18px', fontSize: '14px', boxShadow: '0 0 0 2px #3E7CC9' }); }
  else Object.assign(t.style, { left: s.x + 'px', top: s.y + (e.k === 'sticky' ? 10 * z : 0) + 'px', width: b.w * z + 'px', height: (b.h - (e.k === 'sticky' ? 34 : 0)) * z + 'px', fontSize: fs + 'px', color: e.k === 'mind' ? '#fff' : '#172D43', fontWeight: e.k === 'mind' ? 700 : 500, textAlign: e.k === 'text' ? 'start' : 'center', paddingTop: e.k === 'text' ? '2px' : Math.max(4, (b.h * z - fs * 1.4) / 2 - (e.k === 'sticky' ? 10 * z : 0)) + 'px' });
  NBD.el.appendChild(t); NBD.edit = { t: t, id: e.id, was: e.txt || '' }; e._edit = 1; var hid = e.txt; e.txt = ''; NBD.dirty = 1; e._hid = hid; t.focus(); t.select();
  t.addEventListener('input', function () { if (e.k === 'text') { var n = NR.els[e.id]; if (n) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } } });
  t.addEventListener('keydown', function (k) { if (k.key === 'Escape' || (k.key === 'Enter' && (k.ctrlKey || k.metaKey))) { k.preventDefault(); ncBoardEditEnd(); }
    if (e.k === 'mind' && (k.key === 'Tab' || (k.key === 'Enter' && !k.shiftKey))) { k.preventDefault(); ncBoardEditEnd(); ncMindAdd(e.id, k.key === 'Tab'); } });
  t.addEventListener('blur', function () { setTimeout(ncBoardEditEnd, 0); });
}
function ncBoardEditEnd() {
  var E = NBD && NBD.edit; if (!E) return; NBD.edit = null; var n = NR.els[E.id], v = E.t.value.replace(/\s+$/, ''); E.t.remove(); if (!n) return; delete n._edit; delete n._hid;
  if (n.k === 'text' && !v) { ncBoardSend([{ op: 'del', id: n.id }], [{ op: 'put', v: Object.assign({}, n, { txt: E.was }) }]); return; }
  var old = Object.assign({}, n, { txt: E.was }); n.txt = v.slice(0, 1200); if (n.k === 'text') { NBD.x.font = '600 ' + (n.fs || 22) + 'px "Hissa Plex",system-ui'; n.h = Math.max(30, ncWrap(NBD.x, n.txt, n.w - 4).length * (n.fs || 22) * 1.35 + 6); }
  if (n.k === 'mind') { NBD.x.font = '700 18px "Hissa Plex",system-ui'; n.w = Math.max(120, Math.min(340, NBD.x.measureText(n.txt).width + 48)); }
  ncBoardSend([{ op: 'put', v: n }], v === E.was ? null : [{ op: 'put', v: old }]);
}
function ncMindAdd(pid, child) {                                       // Tab = فرع جديد، Enter = أخ جديد (مرتبط بنفس الأب)
  var P = NR.els[pid]; if (!P) return; var par = child ? P : (function () { var k; for (k in NR.els) { var a = NR.els[k]; if (a.k === 'arrow' && a.st === 'link' && a.b === pid) return NR.els[a.a]; } return null; })(); if (!par) par = P;
  var kids = Object.keys(NR.els).filter(function (k) { var a = NR.els[k]; return a.k === 'arrow' && a.a === par.id && a.st === 'link'; }).length;
  var n = { id: ncBid(), k: 'mind', z: Date.now(), x: par.x - 270, y: par.y + (kids % 2 ? 1 : -1) * Math.ceil(kids / 2) * 74, w: 180, h: 52, fill: ['#287E91', '#2F9E6E', '#D9A13B', '#7B6CD9', '#E0533D'][(kids + 1) % 5], txt: '' };
  if (!child) { n.x = P.x; n.y = P.y + 74; n.fill = P.fill; }
  var l = { id: ncBid(), k: 'arrow', st: 'link', z: Date.now() - 1, a: par.id, b: n.id, col: '#9AA7B4', sw: 2.5 }; ncBoardSend([{ op: 'put', v: l }, { op: 'put', v: n }], [{ op: 'del', id: n.id }, { op: 'del', id: l.id }]); NBD.sel = [n.id]; ncBoardEdit(n);
}
// ---------- لوحة الخصائص (حسب التحديد)
function ncBoardProps() {
  var p = NBD && NBD.el.querySelector('#ncbp'); if (!p) return; var S = NBD.sel.map(function (id) { return NR.els[id]; }).filter(Boolean); if (!S.length || !NBD.can) { p.hidden = true; return; } p.hidden = false; var one = S.length === 1 && S[0], sticky = S.every(function (e) { return e.k === 'sticky'; });
  var cols = sticky ? NBD_PAPER : NBD_INK, cur = one ? (sticky ? one.fill : one.k === 'mind' ? one.fill : one.col) : '';
  p.innerHTML = cols.map(function (c) { return '<button type="button" class="sw' + (c === cur ? ' on' : '') + '" style="background:' + c + ' !important" data-nc="bdCol" data-v="' + c + '" aria-label="لون"></button>'; }).join('') + '<span class="div"></span>'
    + (sticky && one ? '<button type="button" class="nic" data-nc="bdVote" title="صوّت">' + nci('vote') + '</button><b style="min-width:16px">' + ncAr((one.votes || []).length) + '</b>' : '')
    + (one && /sticky|rect|ell|mind|text|arrow/.test(one.k) ? '<button type="button" class="nic" data-nc="bdEdit" title="عدّل النص">' + nci('text') + '</button>' : '') + (one && one.k === 'mind' ? '<button type="button" class="nic" data-nc="bdKid" title="فرع جديد (Tab)">' + nci('mind') + '</button>' : '')
    + '<button type="button" class="nic" data-nc="bdFront" title="للأمام">' + nci('layers') + '</button><button type="button" class="nic" data-nc="bdDup" title="تكرار (Ctrl D)">' + nci('dup') + '</button><button type="button" class="nic" data-nc="bdDel" title="حذف (Delete)">' + nci('trash') + '</button>';
}
function ncSelSent() { ncSend({ t: 'sel', ids: NBD.sel.slice(0, 60) }); }
function ncBoardTool(t) { NBD.tool = t; NBD.el.className = 'nboard' + (t === 'pan' ? ' pan' : /pen|rect|ell|arrow|eraser/.test(t) ? ' draw' : ''); ncBoardToolUi(); if (t !== 'sel') { NBD.sel = []; ncSelSent(); ncBoardProps(); NBD.dirty = 1; } }
function ncBoardToolUi() { [].forEach.call(NBD.el.querySelectorAll('.ntools .nic'), function (b) { var on = b.getAttribute('data-v') === NBD.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
// ---------- قوالب البداية (تظهر والسبورة فاضية)
function ncBoardTpl() {
  var t = NBD && NBD.el.querySelector('#nctpl'); if (!t) return; var empty = !Object.keys(NR.els).length; t.hidden = !empty || !NBD.can; if (!empty || !NBD.can || t.innerHTML) return;
  var sv = function (b) { return '<svg viewBox="0 0 64 44" aria-hidden="true">' + b + '</svg>'; };
  t.innerHTML = '<div class="in"><h3>سبورة فاضية… نبدأ بإيه؟</h3><p>دبل كليك في أي مكان = ورقة لاصقة. أو ابدأ بقالب، أو اطلب من المساعد يرسم المخطط.</p><div class="g">'
    + '<button type="button" data-nc="bdTpl" data-v="mind">' + sv('<rect x="22" y="17" width="20" height="10" rx="5" fill="#287E91"/><rect x="2" y="4" width="14" height="8" rx="4" fill="#9FD8C9"/><rect x="2" y="32" width="14" height="8" rx="4" fill="#9FD8C9"/><rect x="48" y="4" width="14" height="8" rx="4" fill="#F4B3A6"/><rect x="48" y="32" width="14" height="8" rx="4" fill="#F4B3A6"/><path d="M22 22 16 8M22 22 16 36M42 22 48 8M42 22 48 36" stroke="#9AA7B4" fill="none"/>') + 'خريطة ذهنية</button>'
    + '<button type="button" data-nc="bdTpl" data-v="cmp">' + sv('<rect x="2" y="4" width="28" height="36" rx="3" fill="#C8EBDD"/><rect x="34" y="4" width="28" height="36" rx="3" fill="#FFD1C2"/><path d="M8 14h16M8 21h12M40 14h16M40 21h12" stroke="#172D43" stroke-width="2" opacity=".4"/>') + 'مقارنة (مع / ضد)</button>'
    + '<button type="button" data-nc="bdTpl" data-v="flow">' + sv('<rect x="2" y="16" width="16" height="12" rx="3" fill="#fff" stroke="#172D43"/><rect x="24" y="16" width="16" height="12" rx="3" fill="#fff" stroke="#172D43"/><rect x="46" y="16" width="16" height="12" rx="3" fill="#fff" stroke="#172D43"/><path d="M18 22h5M40 22h5" stroke="#172D43"/>') + 'مسار خطوات</button></div>'
    + '<select aria-label="قالب تغذية" id="nc-plan-template"><option value="">اختار قالب تغذية</option>'+Object.keys(ncNutritionTemplates).map(function(k){return '<option value="'+k+'">'+k+'</option>';}).join('')+'</select><button class="nb sm" data-nc="ncTplAdd">أضف القالب</button>'
    + (NR.room.perms.ai ? '<button type="button" class="nb ai sm" style="margin-top:14px" data-nc="side" data-v="ai">' + nci('spark') + ' خلّي المساعد يرسم مخطط</button>' : '') + '</div>';
}
var ncNutritionTemplates={'طبق غذائي':['مكونات','كميات','تنوع','تفضيلات'],'الماكروز':['طاقة','كربوهيدرات','بروتين','دهون'],'الحصص':['المجموعة','المحفظة','الموزّع','المتبقي'],'تحليل حالة':['سؤال الزيارة','القياسات','العوائق','المتابعة'],'مقارنة بحثين':['السؤال','التصميم','النتائج','القيود'],'مسار أيضي':['البداية','الإنزيم','الناتج','التنظيم'],'اتخاذ القرار':['الهدف','البدائل','القرار','التقييم'],'متابعة':['زيارة أولى','أسبوع','شهر','إعادة تقييم']};
NCA.ncTplAdd=function(){var sel=NCX.root.querySelector('#nc-plan-template');if(NBD&&NBD.can&&sel&&sel.value){ncBoardTplMake(sel.value);ncBoardFit();}};
function ncBoardTplMake(k) {                                            // قوالب بنص وصفي عام فقط (بدون محتوى علمي مخترع)
  var c = ncS2W(NBD.W / 2, NBD.H / 2), now = Date.now(), els = [], id = function () { return ncBid() + els.length; };
  if(Object.prototype.hasOwnProperty.call(ncNutritionTemplates,k))ncNutritionTemplates[k].forEach(function(t,i){els.push({id:id(),k:'sticky',z:now+i,x:c.x+130-(i%2)*270,y:c.y-180+Math.floor(i/2)*170,w:220,h:140,txt:t,fill:['#C8EBDD','#FFE7AE','#E4DCF9','#FFD1C2'][i],fs:20});});
  if (k === 'mind') { var root = { id: id(), k: 'mind', z: now, x: c.x - 110, y: c.y - 30, w: 220, h: 60, fill: '#172D43', txt: NR.room.title.slice(0, 40), fs: 20 }; els.push(root);
    [['فكرة ١', -1, -1], ['فكرة ٢', -1, 1], ['فكرة ٣', 1, -1], ['فكرة ٤', 1, 1]].forEach(function (q, i) { var n = { id: id(), k: 'mind', z: now + i + 1, x: c.x + q[1] * 300 - 90, y: c.y + q[2] * 110 - 26, w: 180, h: 52, fill: ['#287E91', '#2F9E6E', '#D9A13B', '#7B6CD9'][i], txt: q[0] }; els.push(n, { id: id(), k: 'arrow', st: 'link', z: now, a: root.id, b: n.id, col: '#9AA7B4', sw: 2.5 }); }); }
  if (k === 'cmp') { [['مع ✓', '#C8EBDD', 1], ['ضد ✗', '#FFD1C2', -1]].forEach(function (q, i) { els.push({ id: id(), k: 'rect', z: now + i, x: c.x + (q[2] > 0 ? 20 : -420), y: c.y - 220, w: 400, h: 440, col: '#172D43', fill: q[1], sw: 2, txt: '' }, { id: id(), k: 'text', z: now + 5 + i, x: c.x + (q[2] > 0 ? 40 : -400), y: c.y - 205, w: 360, h: 36, col: '#172D43', txt: q[0], fs: 26 }); }); }
  if (k === 'flow') { var prev = null; ['البداية', 'خطوة', 'خطوة', 'النتيجة'].forEach(function (t, i) { var n = { id: id(), k: i === 0 || i === 3 ? 'ell' : 'rect', z: now + i, x: c.x + 330 - i * 230 - 90, y: c.y - 45, w: 180, h: 90, col: '#172D43', fill: i === 3 ? '#C8EBDD' : '#fff', sw: 2.5, txt: t }; els.push(n); if (prev) els.push({ id: id(), k: 'arrow', z: now, a: prev.id, b: n.id, col: '#172D43', sw: 2.5 }); prev = n; }); }
  ncBoardSend(els.map(function (e) { return { op: 'put', v: e }; }), els.map(function (e) { return { op: 'del', id: e.id }; }));
}
function ncBoardDiagram(spec, title) {                                 // مخطط من المساعد: عقد + روابط ⇐ عناصر قابلة للتعديل
  if (!NBD || !spec || !spec.nodes || !spec.nodes.length) return 0; var c = ncS2W(NBD.W / 2, NBD.H / 2), now = Date.now(), map = {}, els = [], N = spec.nodes.slice(0, 40), E = (spec.edges || []).slice(0, 80), mind = spec.layout === 'mind';
  var indeg = {}; N.forEach(function (n) { indeg[n.id] = 0; }); E.forEach(function (e) { if (indeg[e.to] != null) indeg[e.to]++; });
  var lvl = {}, q = N.filter(function (n) { return !indeg[n.id]; }).map(function (n) { return n.id; }); if (!q.length) q = [N[0].id]; q.forEach(function (id) { lvl[id] = 0; });
  for (var i = 0; i < q.length; i++) E.forEach(function (e) { if (e.from === q[i] && lvl[e.to] == null) { lvl[e.to] = lvl[q[i]] + 1; q.push(e.to); } }); N.forEach(function (n) { if (lvl[n.id] == null) lvl[n.id] = 0; });
  var cols = {}; N.forEach(function (n) { (cols[lvl[n.id]] = cols[lvl[n.id]] || []).push(n); });
  N.forEach(function (n, j) { var L = lvl[n.id], col = cols[L], k = col.indexOf(n), x, y;
    if (mind) { if (L === 0 && k === 0) { x = c.x; y = c.y; } else { var tot = N.length - 1, ang = (j / Math.max(1, tot)) * Math.PI * 2, R = 260 + L * 120; x = c.x + Math.cos(ang) * R; y = c.y + Math.sin(ang) * R * 0.7; } }
    else { x = c.x + ((Object.keys(cols).length - 1) / 2 - L) * 260; y = c.y + (k - (col.length - 1) / 2) * 130; }
    var label = String(n.label || '').slice(0, 120), el = { id: ncBid() + j, k: mind ? 'mind' : (n.kind === 'start' || n.kind === 'end' ? 'ell' : 'rect'), z: now + j, x: x - 100, y: y - 40, w: 200, h: mind ? 56 : 80, col: '#172D43', fill: mind ? ['#172D43', '#287E91', '#2F9E6E', '#D9A13B', '#7B6CD9'][Math.min(4, L)] : n.kind === 'key' ? '#FFE59A' : '#fff', sw: 2.5, txt: label, fs: 16 };
    map[n.id] = el.id; els.push(el); });
  E.forEach(function (e, j) { if (map[e.from] && map[e.to]) els.push({ id: ncBid() + 'a' + j, k: 'arrow', st: mind ? 'link' : '', z: now - 1, a: map[e.from], b: map[e.to], col: mind ? '#9AA7B4' : '#172D43', sw: 2.5, txt: String(e.label || '').slice(0, 40) }); });
  if (title) els.push({ id: ncBid() + 't', k: 'text', z: now + 99, x: c.x - 300, y: c.y - Math.max(220, Object.keys(cols).reduce(function (m, k) { return Math.max(m, cols[k].length); }, 1) * 65 + 80), w: 600, h: 40, col: '#5B4BC4', txt: '✦ ' + title, fs: 24 });
  ncBoardSend(els.map(function (e) { return { op: 'put', v: e }; }), els.map(function (e) { return { op: 'del', id: e.id }; })); NBD.sel = els.map(function (e) { return e.id; }); ncBoardFit(); ncSelSent(); ncBoardProps(); return els.length;
}
// ---------- الصور: تصغير قبل الإرسال لتبقى في حدود الرسالة
function ncBoardImage(f, cx, cy) {
  if (!NBD) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var m = 900, q = 0.78, out = '';
    for (var tries = 0; tries < 6; tries++) { var s = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); if (out.length < 76000) break; m *= 0.75; q = Math.max(0.5, q - 0.06); }
    if (out.length >= 76000) return ncToast('الصورة كبيرة قوي حتى بعد التصغير', 'err'); var b = NBD.el.getBoundingClientRect(), w = ncS2W((cx || b.left + b.width / 2) - b.left, (cy || b.top + b.height / 2) - b.top), ww = Math.min(420, im.width), hh = ww * im.height / im.width;
    var v = { id: ncBid(), k: 'img', z: Date.now(), x: w.x - ww / 2, y: w.y - hh / 2, w: ww, h: hh, src: out }; ncBoardSend([{ op: 'put', v: v }], [{ op: 'del', id: v.id }]); NBD.sel = [v.id]; ncBoardProps(); };
    im.onerror = function () { ncToast('الملف ده مش صورة مفهومة', 'err'); }; im.src = rd.result; }; rd.readAsDataURL(f);
}
// ---------- مؤشرات وتحديدات الزملاء
function ncBoardCursor(x) {
  if (!NBD) return; if (x.t === 'gone') { delete NBD.curs[x.id]; delete NBD.rsel[x.id]; NBD.dirty = 1; return; } if (x.t === 'sel') { NBD.rsel[x.id] = x.ids || []; NBD.dirty = 1; return; }
  NBD.curs[x.id] = { x: x.x, y: x.y, t: Date.now() }; ncBoardCursPos();
}
function ncBoardCursPos() {
  var host = NBD && NBD.el.querySelector('.ncurs'); if (!host) return; var now = Date.now();
  Object.keys(NBD.curs).forEach(function (id) { var c = NBD.curs[id], p = NR.peers[id], el = host.querySelector('[data-id="' + id + '"]'); if (!p || now - c.t > 6000) { if (el) el.remove(); if (!p) delete NBD.curs[id]; return; }
    if (!el) { el = document.createElement('div'); el.className = 'ncur'; el.setAttribute('data-id', id); el.innerHTML = '<svg viewBox="0 0 18 18"><path d="M2 2l5 14 2-6 6-2z" fill="' + ncEsc(p.color) + '" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span style="background:' + ncEsc(p.color) + '">' + ncEsc(p.name) + '</span>'; host.appendChild(el); }
    var s = ncW2S(c.x, c.y); el.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px)'; });
}
setInterval(function () { if (NBD) ncBoardCursPos(); }, 2000);
// ---------- الكيبورد
function ncBoardKey(e) {
  if (!NBD) return; var k = e.key, c = e.ctrlKey || e.metaKey;
  if (c && (k === 'z' || k === 'Z')) { e.preventDefault(); return e.shiftKey ? NCA.bdRedo() : NCA.bdUndo(); } if (c && (k === 'y' || k === 'Y')) { e.preventDefault(); return NCA.bdRedo(); }
  if (c && (k === 'd' || k === 'D')) { e.preventDefault(); return NCA.bdDup(); } if (c && (k === '=' || k === '+')) { e.preventDefault(); return NCA.bdZoom('1'); } if (c && k === '-') { e.preventDefault(); return NCA.bdZoom('-1'); } if (c && k === '0') { e.preventDefault(); return NCA.bdFit(); }
  if (c && (k === 'a' || k === 'A')) { e.preventDefault(); NBD.sel = Object.keys(NR.els); ncSelSent(); ncBoardProps(); NBD.dirty = 1; return; }
  if ((k === 'Delete' || k === 'Backspace') && NBD.sel.length) { e.preventDefault(); return NCA.bdDel(); }
  if (k === 'Enter' && NBD.sel.length === 1) { var el = NR.els[NBD.sel[0]]; if (el && /sticky|rect|ell|mind|text|arrow/.test(el.k)) { e.preventDefault(); return ncBoardEdit(el); } }
  if (k === 'Tab' && NBD.sel.length === 1 && NR.els[NBD.sel[0]] && NR.els[NBD.sel[0]].k === 'mind') { e.preventDefault(); return ncMindAdd(NBD.sel[0], true); }
  if (k === ' ' && !NBD.space) { NBD.space = 1; NBD.el.classList.add('pan'); document.addEventListener('keyup', function u(ev) { if (ev.key === ' ') { NBD && (NBD.space = 0); NBD && NBD.el.classList.toggle('pan', NBD.tool === 'pan'); document.removeEventListener('keyup', u); } }); e.preventDefault(); return; }
  if (typeof k === 'string' && k.length === 1 && !c && NBD.can) { var t = NBD_TOOLS.filter(function (x) { return x && x[3] === k.toLowerCase(); })[0]; if (t) ncBoardTool(t[0]); }
  if (k === 'Escape') { NBD.sel = []; ncSelSent(); ncBoardProps(); ncBoardTool('sel'); NBD.dirty = 1; }
}
Object.assign(NCA, {
  bdTool: function (v) { if (v === 'img') { var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = function () { if (i.files[0]) ncBoardImage(i.files[0]); }; i.click(); return; } ncBoardTool(v); },
  bdZoom: function (v) { ncZoomAt(NBD.W / 2, NBD.H / 2, v === '1' ? 1.25 : 0.8); }, bdFit: function () { ncBoardFit(); },
  bdUndo: function () { var u = NBD.hist.pop(); if (!u) return ncToast('مفيش حاجة نرجعها', ''); var ids = u.map(function (o) { return o.op === 'del' ? o.id : o.v.id; }); NBD.redo.push(ncInv(ids)); ncBoardSend(u.map(function (o) { return o.op === 'del' ? o : { op: 'put', v: JSON.parse(JSON.stringify(o.v)) }; }), null); },
  bdRedo: function () { var u = NBD.redo.pop(); if (!u) return; var ids = u.map(function (o) { return o.op === 'del' ? o.id : o.v.id; }); NBD.hist.push(ncInv(ids)); ncBoardSend(u, null); },
  bdCol: function (c) { var ops = [], und = ncInv(NBD.sel); NBD.sel.forEach(function (id) { var e = NR.els[id]; if (!e) return; if (e.k === 'sticky') e.fill = c; else if (e.k === 'mind') e.fill = c; else e.col = c; ops.push({ op: 'put', v: e }); }); if (NBD_PAPER.indexOf(c) >= 0) NBD.paper = c; else NBD.ink = c; ncBoardSend(ops, und); ncBoardProps(); },
  bdVote: function () { var e = NR.els[NBD.sel[0]]; if (!e) return; var v = e.votes || [], me = NR.me.name, i = v.indexOf(me), und = ncInv([e.id]); if (i >= 0) v.splice(i, 1); else v.push(me); e.votes = v; ncBoardSend([{ op: 'put', v: e }], und); ncBoardProps(); },
  bdEdit: function () { var e = NR.els[NBD.sel[0]]; if (e) ncBoardEdit(e); }, bdKid: function () { ncMindAdd(NBD.sel[0], true); },
  bdFront: function () { var und = ncInv(NBD.sel), t = Date.now(); ncBoardSend(NBD.sel.map(function (id, i) { var e = NR.els[id]; e.z = t + i; return { op: 'put', v: e }; }), und); },
  bdDup: function () { var now = Date.now(), map = {}, els = NBD.sel.map(function (id, i) { var o = JSON.parse(JSON.stringify(NR.els[id])); map[id] = o.id = ncBid() + i; o.z = now + i; if (o.k === 'arrow') { if (!o.a) { o.x1 += 30; o.x2 += 30; o.y1 += 30; o.y2 += 30; } } else { o.x += 30; o.y += 30; } if (o.votes) o.votes = []; return o; }); els.forEach(function (o) { if (o.k === 'arrow') { o.a = map[o.a] || o.a; o.b = map[o.b] || o.b; } }); ncBoardSend(els.map(function (e) { return { op: 'put', v: e }; }), els.map(function (e) { return { op: 'del', id: e.id }; })); NBD.sel = els.map(function (e) { return e.id; }); ncSelSent(); ncBoardProps(); },
  bdDel: function () { var ids = NBD.sel.slice(); Object.keys(NR.els).forEach(function (k) { var a = NR.els[k]; if (a.k === 'arrow' && (ids.indexOf(a.a) >= 0 || ids.indexOf(a.b) >= 0) && ids.indexOf(k) < 0) ids.push(k); }); var und = ncInv(ids); ncBoardSend(ids.map(function (id) { return { op: 'del', id: id }; }), und); NBD.sel = []; ncSelSent(); ncBoardProps(); },
  bdTpl: function (v) { ncBoardTplMake(v); ncBoardFit(); }
});
window.addEventListener('resize', function () { if (NBD) ncBoardSize(); });
