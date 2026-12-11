// زنها Pro — «مكتبة قوالب السوشيال»: يحوّل النموذج المرجعي (HTML/SVG في tools/social/ref) إلى طبقات قابلة للتحرير يرسمها محرك Canvas داخل البرنامج.
// يُشغَّل مرة عند تغيير القوالب: node tools/social/compile.js  ←  يكتب assets/social/library.json
// الفكرة: كل إطار يُرسم مرة في المتصفح بلوحة ألوان «مسبار» (لون فريد لكل رمز) فنعرف أي لون يتبع هوية القالب، ثم يُقرأ DOM إلى طبقات عامة:
//   box (خلفية/حد/ظل/زوايا/نقش)، text (أجزاء بأنماط، التفاف، محاذاة، خلفية اختيارية)، svg (رسمة أصلية بمعرّفات موحّدة وألوان بالرموز).
// نفس المحرّر يتعامل بعدها مع أي قالب بلا كود خاص.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REF = path.join(__dirname, 'ref'), OUT = path.join(__dirname, '..', '..', 'worker', 'site', 'static', 'social', 'lib.json');
const TOK = ['bg', 'ink', 'a1', 'a2', 'on1', 'soft', 'hl', 'ci', 'card'];

function extract(TOK) {                                     // يعمل داخل الصفحة على .fr الحالي
  const fr = document.querySelector('.fr'), FR = fr.getBoundingClientRect(), R2 = (v) => Math.round(v * 10) / 10;
  const probe = {}; TOK.forEach((t, i) => { probe['rgb(3, 5, ' + (20 + i) + ')'] = t; });
  const col = (c) => { if (!c) return null; const m = /^rgba?\(([^)]+)\)$/.exec(c); if (!m) return c; const p = m[1].split(',').map((x) => x.trim()); if (p.length === 4 && +p[3] === 0) return null; const k = 'rgb(' + p.slice(0, 3).join(', ') + ')'; if (probe[k]) return p.length === 4 ? { t: probe[k], a: +p[3] } : '@' + probe[k]; return c; };
  const rot = (el) => { let a = 0; for (let e = el; e && e !== fr; e = e.parentElement) { const t = getComputedStyle(e).transform; if (t && t !== 'none') { const m = new DOMMatrix(t); a += Math.atan2(m.b, m.a) * 180 / Math.PI; } } return Math.round(a * 100) / 100; };
  const opa = (el) => { let o = 1; for (let e = el; e && e !== fr.parentElement; e = e.parentElement) o *= +getComputedStyle(e).opacity; return Math.round(o * 1000) / 1000; };
  const zOf = (el) => { const L = []; for (let e = el; e && e !== fr; e = e.parentElement) { const s = getComputedStyle(e); if (s.position !== 'static' && s.zIndex !== 'auto') L.unshift(+s.zIndex); } return L.length ? L[0] : 0; };
  const geo = (el, cs) => { const r = el.getBoundingClientRect(), a = rot(el), w = a ? el.offsetWidth : r.width, h = a ? el.offsetHeight : r.height, cx = r.left + r.width / 2 - FR.left, cy = r.top + r.height / 2 - FR.top; return { x: R2(cx - w / 2), y: R2(cy - h / 2), w: R2(w), h: R2(h), r: a }; };
  const pat = (bi) => { if (!bi || bi === 'none') return null; if (bi.indexOf('feTurbulence') > -1) return 'grain'; if (bi.indexOf('93deg') > -1) return 'wood'; if (bi.indexOf('at 20% 30%') > -1) return 'marble'; if (bi.indexOf('repeating-linear-gradient(0deg') > -1) return 'linen'; if (bi.indexOf('75px') > -1) return 'lined'; if (/linear-gradient\(rgba\(255, 255, 255, 0\.18\) 2px/.test(bi)) return 'tile'; return 'unknown:' + bi.slice(0, 80); };
  const radii = (cs, w, h) => ['borderTopRightRadius', 'borderTopLeftRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].map((k) => { const v = cs[k]; if (!v || v === '0px') return 0; const p = v.split(' ')[0]; return R2(Math.min(p.endsWith('%') ? parseFloat(p) / 100 * Math.min(w, h) : parseFloat(p), Math.min(w, h) / 2)); });
  const shadow = (s) => { if (!s || s === 'none') return null; const m = /^(rgba?\([^)]+\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px(?: (-?[\d.]+)px)?/.exec(s.split(/,(?![^(]*\))/)[0].trim()); if (!m) return null; return { c: col(m[1]), x: +m[2], y: +m[3], b: +m[4], s: +(m[5] || 0) }; };
  const border = (cs) => { const sides = ['Top', 'Right', 'Bottom', 'Left'].map((S) => ({ w: parseFloat(cs['border' + S + 'Width']) || 0, c: col(cs['border' + S + 'Color']), s: cs['border' + S + 'Style'] })); if (!sides.some((x) => x.w > 0 && x.s !== 'none' && x.c)) return null; const u = sides.every((x) => x.w === sides[0].w && x.s === sides[0].s && JSON.stringify(x.c) === JSON.stringify(sides[0].c)); return u ? { w: sides[0].w, c: sides[0].c, d: sides[0].s === 'dashed' ? 1 : sides[0].s === 'dotted' ? 2 : 0 } : { sides: sides.map((x) => (x.w > 0 && x.s !== 'none' && x.c ? [x.w, x.c, x.s === 'dashed' ? 1 : 0] : 0)) }; };
  const isInline = (e) => getComputedStyle(e).display === 'inline' && getComputedStyle(e).position === 'static' && getComputedStyle(e).float === 'none';
  const ws = (s) => s.replace(/[\s ]+/g, ' ');
  const out = [], seen = new Set(); let order = 0;
  const base = (el, cs) => ({ f: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), wt: +cs.fontWeight, s: parseFloat(cs.fontSize), c: col(cs.color) });
  const runsOf = (el, b) => { const R = []; const walk = (n, st) => { n.childNodes.forEach((c) => { if (c.nodeType === 3) { const t = ws(c.textContent); if (t) R.push(Object.assign({ t }, st)); } else if (c.nodeType === 1) { if (c.tagName === 'BR') R.push({ t: '\n' }); else if (isInline(c)) { const s = getComputedStyle(c), k = base(c, s), o = Object.assign({}, st); if (k.f !== b.f) o.f = k.f; if (k.wt !== b.wt) o.wt = k.wt; if (k.s !== b.s) o.s = k.s; if (JSON.stringify(k.c) !== JSON.stringify(b.c)) o.c = k.c; if (c.tagName === 'MARK' || s.backgroundImage.indexOf('gradient') > -1) o.hl = 1; walk(c, o); } } }); }; walk(el, {}); // ضم الأجزاء المتجاورة بنفس النمط وتقليم الأطراف
    const M = []; R.forEach((r) => { const p = M[M.length - 1]; if (p && r.t !== '\n' && p.t !== '\n' && JSON.stringify(Object.assign({}, p, { t: 0 })) === JSON.stringify(Object.assign({}, r, { t: 0 }))) p.t += r.t; else M.push(r); });
    for (let i = 0; i < M.length; i++) { if (M[i].t === '\n') continue; if (i === 0 || M[i - 1].t === '\n') M[i].t = M[i].t.replace(/^ /, ''); if (i === M.length - 1 || M[i + 1].t === '\n') M[i].t = M[i].t.replace(/ $/, ''); } return M.filter((r) => r.t !== ''); };
  const hasText = (el) => [].some.call(el.childNodes, (c) => (c.nodeType === 3 && ws(c.textContent).trim()) || (c.nodeType === 1 && c.tagName !== 'svg' && isInline(c) && ws(c.textContent).trim()));
  const textRange = (el) => { const rs = []; el.childNodes.forEach((c) => { if (c.nodeType === 3 || (c.nodeType === 1 && c.tagName !== 'svg' && isInline(c))) { const r = document.createRange(); r.selectNode(c); [].forEach.call(r.getClientRects(), (q) => { if (q.width > 0 && q.height > 0) rs.push(q); }); } }); return rs; };
  const metr = (f, wt, s) => { const g = metr.g || (metr.g = document.createElement('canvas').getContext('2d')); g.font = wt + ' ' + s + 'px "' + f + '"'; const m = g.measureText('مثال'); return { A: m.fontBoundingBoxAscent, D: m.fontBoundingBoxDescent }; };
  const role = (el) => { for (let e = el; e && e !== fr; e = e.parentElement) { const c = e.classList; if (c.contains('lg')) return 'logo'; if (c.contains('nm')) return 'name'; if (c.contains('cl')) return 'clinic'; if (c.contains('hd')) return 'handle'; if (c.contains('pager')) return 'pager'; if (c.contains('swipe')) return 'swipe'; if (c.contains('brand')) return 'brand'; } return null; };
  const boxLayer = (el, cs, g, extra) => { const L = { k: 'box', x: g.x, y: g.y, w: g.w, h: g.h }; if (g.r) L.r = g.r; const bg = col(cs.backgroundColor); if (bg) L.fill = bg; const p = pat(cs.backgroundImage); if (p) L.pat = p; const rd = radii(cs, g.w, g.h); if (rd.some((x) => x)) L.rad = rd.every((x) => x === rd[0]) ? rd[0] : rd; const b = border(cs); if (b) L.bd = b; const sh = shadow(cs.boxShadow); if (sh) L.sh = sh; return Object.assign(L, extra || {}); };
  const visible = (L) => L.fill || L.pat || L.bd || (L.sh && L.sh.s);
  const push = (el, L) => { const o = opa(el); if (o < 1) L.o = o; const rl = role(el); if (rl) L.role = rl; if (el.closest && el.closest('[data-guide]')) L.guide = 1; L._z = zOf(el); L._n = order++; out.push(L); };
  // دليل ملصق التصويت: يظهر في المحرر فقط
  [].forEach.call(fr.querySelectorAll('div'), (d) => { if (/يظهر في المحرر فقط/.test(d.textContent) && d.children.length === 0) d.setAttribute('data-guide', '1'); });
  const svgOut = (sv) => { const br = sv.getBoundingClientRect(), sw = sv.width.baseVal.value, shh = sv.height.baseVal.value, g = { x: R2(br.left + br.width / 2 - FR.left - sw / 2), y: R2(br.top + br.height / 2 - FR.top - shh / 2), r: rot(sv) }, cs = getComputedStyle(sv), cur = col(cs.color), c = sv.cloneNode(true);
    let s = new XMLSerializer().serializeToString(c); const ids = []; s.replace(/ id="([^"]+)"/g, (m, i) => { ids.push(i); return m; }); ids.forEach((i, k) => { s = s.split('"' + i + '"').join('"q' + k + '"').split('#' + i + ')').join('#q' + k + ')'); });
    s = s.replace(/var\(--([a-z0-9]+)\)/g, '{$1}'); const cc = typeof cur === 'string' && cur[0] === '@' ? '{' + cur.slice(1) + '}' : (cur && cur.t ? '{' + cur.t + '}' : (cur || '#000')); s = s.replace(/currentColor/g, cc).replace(/ class="[^"]*"/, '').replace(/ style="[^"]*"/, '');
    Object.keys(probe).forEach((k) => { s = s.split(k).join('{' + probe[k] + '}'); }); return { k: 'svg', x: g.x, y: g.y, w: R2(sv.width.baseVal.value), h: R2(sv.height.baseVal.value), r: g.r || undefined, svg: s }; };
  const walk = (el) => { if (seen.has(el)) return; seen.add(el); const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (el.tagName === 'svg') { const L = svgOut(el); L.x = R2(L.x + (el.getBoundingClientRect().width - L.w) / 2 * 0); push(el, L); return; }
    const g = geo(el, cs), txt = hasText(el);
    if (el !== fr) { const L = boxLayer(el, cs, g); if (!txt && visible(L)) push(el, L); if (txt) { // طبقة نص (بخلفية اختيارية)
        const b = base(el, cs), runs = runsOf(el, b), rs = textRange(el), lh = cs.lineHeight === 'normal' ? b.s * 1.2 : parseFloat(cs.lineHeight);
        const pad = ['Top', 'Right', 'Bottom', 'Left'].map((S) => parseFloat(cs['padding' + S]) + (parseFloat(cs['border' + S + 'Width']) || 0)), flex = /flex|grid/.test(cs.display);
        const top = Math.min.apply(null, rs.map((q) => q.top)) - FR.top, bot = Math.max.apply(null, rs.map((q) => q.bottom)) - FR.top, lft = Math.min.apply(null, rs.map((q) => q.left)) - FR.left, rgt = Math.max.apply(null, rs.map((q) => q.right)) - FR.left;
        const m = metr(b.f, b.wt, b.s), lineTop = top - (lh - (m.A + m.D)) / 2;
        const T = Object.assign(visible(L) ? L : { k: 'text', x: g.x, y: g.y, w: g.w, h: g.h, r: g.r || undefined }, { k: 'text', runs, f: b.f, wt: b.wt, s: b.s, c: b.c, lh: R2(lh), pad: pad.some((x) => x) ? pad.map(R2) : undefined });
        const al = flex ? (cs.justifyContent === 'center' || cs.alignItems === 'center' && cs.flexDirection === 'column' ? 'center' : cs.justifyContent === 'flex-end' ? 'left' : 'right') : (cs.textAlign === 'center' ? 'center' : cs.textAlign === 'left' ? 'left' : 'right');
        T.al = al; if (flex && cs.alignItems === 'center') T.va = 'm'; else T.ly = R2(lineTop - (g.r ? g.y : g.y) - pad[0]);
        if (/line-through/.test(cs.textDecorationLine)) T.st = { c: col(cs.textDecorationColor), w: parseFloat(cs.textDecorationThickness) || 3 };
        if (cs.whiteSpace === 'nowrap') T.nw = 1; if (cs.textOverflow === 'ellipsis') T.ell = 1; if (cs.direction === 'ltr') T.ltr = 1;
        const w0 = el.getBoundingClientRect().width, ow = el.style.width, of = el.style.flex; el.style.flex = '0 0 auto'; el.style.width = 'max-content'; const w1 = el.getBoundingClientRect().width; el.style.width = ow; el.style.flex = of;
        const mxw = cs.maxWidth !== 'none' ? parseFloat(cs.maxWidth) : 0;
        if (/^inline/.test(cs.display) || Math.abs(w0 - w1) < 1 || mxw) { T.hug = 1; const pr = el.parentElement.getBoundingClientRect(), ps = getComputedStyle(el.parentElement), pl = pr.left + parseFloat(ps.paddingLeft) - FR.left, prr = pr.right - parseFloat(ps.paddingRight) - FR.left; T.maxw = R2(mxw || (prr - pl)); const q0 = el.getBoundingClientRect(); el.style.width = (w1 + 60) + 'px'; el.style.maxWidth = 'none'; const q1 = el.getBoundingClientRect(); el.style.width = ow; el.style.maxWidth = '';
          T.an = Math.abs(q1.right - q0.right) < 1 ? 'r' : Math.abs(q1.left - q0.left) < 1 ? 'l' : 'c'; }
        T.lines = Math.max(1, Math.round((bot - top) / lh)); if (rs.length) {
        // حاوية flex فيها نص وعناصر أخرى (مثل «اسحب ←»): النص طبقة بعرضه الفعلي، والخلفية طبقة مستقلة
        if (flex && [].some.call(el.children, (c) => !isInline(c))) { if (visible(L)) push(el, Object.assign({}, L, { k: 'box', runs: undefined }));
          const U = { k: 'text', x: R2(lft - 0.5), y: g.y, w: R2(rgt - lft + 1), h: g.h, runs, f: b.f, wt: b.wt, s: b.s, c: b.c, lh: R2(lh), al: 'center', lines: T.lines, st: T.st }; if (cs.alignItems === 'center') U.va = 'm'; else U.ly = R2(lineTop - g.y); if (cs.whiteSpace === 'nowrap') U.nw = 1; push(el, U); } else push(el, T); } } }
    // العناصر الكاذبة ::before/::after بخلفية (حبة الحبوب، ورقة الشعار)
    ['::before', '::after'].forEach((ps) => { const s = getComputedStyle(el, ps); if (!s || s.content === 'none' || s.display === 'none') return; const bgc = col(s.backgroundColor), p = pat(s.backgroundImage); if (!bgc && !p) return; const w = parseFloat(s.width) || g.w, h = parseFloat(s.height) || g.h;
      const left = s.left !== 'auto' ? parseFloat(s.left) : (s.right !== 'auto' ? g.w - parseFloat(s.right) - w : 0), top = s.top !== 'auto' ? parseFloat(s.top) : (s.bottom !== 'auto' ? g.h - parseFloat(s.bottom) - h : 0);
      const t = s.transform && s.transform !== 'none' ? new DOMMatrix(s.transform) : null, L = { k: 'box', x: R2(g.x + left), y: R2(g.y + top), w: R2(w), h: R2(h) }; if (t) L.r = Math.round(Math.atan2(t.b, t.a) * 18000 / Math.PI) / 100; if (bgc) L.fill = bgc; if (p) L.pat = p; const rd = radii(s, w, h); if (rd.some((x) => x)) L.rad = rd.every((x) => x === rd[0]) ? rd[0] : rd; if (p === 'grain' && s.mixBlendMode === 'multiply') L.blend = 'multiply'; push(el, L); });
    [].forEach.call(el.children, (c) => { if (txt && isInline(c)) return; walk(c); });
  };
  walk(fr);
  const frBg = col(getComputedStyle(fr).backgroundColor);
  out.sort((a, b) => a._z - b._z || a._n - b._n); out.forEach((L) => { delete L._z; delete L._n; Object.keys(L).forEach((k) => L[k] === undefined && delete L[k]); });
  return { bg: frBg, layers: out };
}

const POLL = ['Z011', 'Z038', 'Z061', 'Z068', 'Z082', 'Z083', 'Z085'];
const OVR = { Z054: { pal: 'sand' }, Z073: { pal: 'sky' }, Z068: { pal: 'butter' }, Z065: { pal: 'lilac' }, Z041: { font: ['kufi', 'Reem Kufi'] }, Z033: { font: ['messiri', 'El Messiri'] }, Z089: { font: ['kufi', 'Reem Kufi'] } };
(async () => {
  const lib = { v: 1, pal: null, fonts: null, svgs: [], tpl: [] }, svgIx = new Map(), errs = [];
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1100, height: 2000 } })).newPage();
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('file://' + path.join(REF, 'page.html') + '?id=Z001&f=0'); await p.evaluate(() => document.fonts.ready);
  const meta = await p.evaluate((TOK) => { const P = JSON.parse(JSON.stringify(PAL)); Object.keys(PAL).forEach((k) => { TOK.forEach((t, i) => { PAL[k][t] = 'rgb(3,5,' + (20 + i) + ')'; }); }); return { pal: P, fonts: FONTS, fam: FAM, fmt: FMT, T: T.map((t) => ({ id: t.id, n: t.frames.length, fmt: t.fmt })) }; }, TOK);
  lib.pal = meta.pal; lib.fonts = meta.fonts; lib.fam = meta.fam;
  lib.pal.tomato.bg = '#CB4034';      // كان #E4483A: النص الفاتح عليه ٣٫٦:١ بس، فاتغمّق لأقرب درجة توصل ٤٫٥:١
  const idx = JSON.parse(fs.readFileSync(path.join(REF, '..', 'index.json'), 'utf8')), byId = {}; idx.forEach((t) => { byId[t.id] = t; });
  for (const t of meta.T) {
    const info = byId[t.id], tpl = { id: t.id, ver: info.version || 1, title: info.title, fam: info.family_key, fmt: t.fmt, goal: info.goal, seasons: info.seasons, tags: info.tags, pal: info.palette, font: info.heading_font, sq: !!info.square_1080, frames: [] };
    for (let f = 0; f < t.n + (info.square_1080 ? 1 : 0); f++) {
      const fr = await p.evaluate(({ id, f, TOK, sq }) => { const t = T.filter((x) => x.id === id)[0], n = t.frames.length, o = {}; if (sq) o.size = [1080, 1080]; if (t.fmt === 'carousel') { o.page = (f + 1).toLocaleString('ar-EG') + ' من ' + n.toLocaleString('ar-EG'); if (f === 0) o.swipe = 'اسحب'; } document.getElementById('root').innerHTML = renderFrame(t, t.frames[f], o); return null; }, { id: t.id, f: f % t.n, TOK, sq: f >= t.n });
      await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(extract, TOK);
      // ربط كل طبقة نص بحقلها في بيانات القالب (العنوان، الكيكر، مكوّن ٢…) لتسمية الحقول في المحرر وملء الوصفات
      const fdat = await p.evaluate(({ id, f }) => T.filter((x) => x.id === id)[0].frames[f], { id: t.id, f: f % t.n });
      const flat = {}, clean = (h) => String(h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/[\s\u00a0]+/g, ' ').trim();
      (function fl(o, pre) { if (o == null) return; if (typeof o === 'string') { if (!/^(icon:)?[a-zA-Z]+$/.test(o)) flat[pre] = clean(o); return; } if (typeof o !== 'object') return; Object.keys(o).forEach((k) => fl(o[k], pre ? pre + '.' + k : k)); })(fdat, '');
      r.layers.forEach((L) => { if (L.k !== 'text' || L.role) return; const pt = (L.runs || []).map((x) => (x.t === '\n' ? ' ' : x.t)).join('').replace(/\s+/g, ' ').trim(); const ks = Object.keys(flat).filter((k) => flat[k] === pt), used = r.layers.filter((x) => x.fd).map((x) => x.fd), k = ks.filter((k) => used.indexOf(k) < 0)[0] || ks[0]; if (k) L.fd = k; });
      // نص مكرر (مثلًا كمية «١» في أكتر من سطر): الكمية تاخد رقم السطر اللي على نفس ارتفاع اسم المكوّن
      r.layers.forEach((L) => { const m = /^(list|rows)\.(\d+)\.1$/.exec(L.fd || ''); if (!m) return; const row = r.layers.filter((x) => x !== L && /^(list|rows)\.\d+\.0$/.test(x.fd || '') && Math.abs(x.y - L.y) < 8)[0]; if (row) L.fd = row.fd.replace(/\.0$/, '.1'); });
      // المساحة الآمنة ٧٦ بكسل يمين وشمال: رقم الشريحة و«اسحب» (٦٤ في المرجع) وأي نص على الحافة يدخل جوّه
      r.layers.forEach((L) => { if (L.k !== 'text' || L.guide || L.w > 928) return; const d = L.x < 76 ? 76 - L.x : L.x + L.w > 1004 ? 1004 - (L.x + L.w) : 0; if (d && Math.abs(d) <= 60) L.x += d; });
      r.layers.forEach((L) => { if (L.k === 'svg') { if (!svgIx.has(L.svg)) { svgIx.set(L.svg, lib.svgs.length); lib.svgs.push(L.svg); } L.svg = svgIx.get(L.svg); } (L.pat || '').indexOf('unknown') === 0 && errs.push(t.id + ':' + f + ' ' + L.pat); });
      const fd = info.frames && info.frames[f % t.n] ? info.frames[f % t.n] : {}; if (f >= t.n) tpl.sqf = { a: fd.layout, bg: r.bg, L: r.layers }; else tpl.frames.push({ a: fd.layout, bg: r.bg, L: r.layers });
    }
    // القوالب التفاعلية سايبة مكان ملصق التصويت فاضي: نحط دليل متقطع في أكبر مساحة فاضية (المحرر بس، ومايتصدّرش)
    if (POLL.indexOf(tpl.id) > -1) tpl.frames.forEach((fr) => { const H = 1920, occ = fr.L.filter((l) => !(l.w >= 1000 && l.h >= H * 0.85) && !l.guide).map((l) => [l.y, l.y + l.h]).sort((a, b) => a[0] - b[0]); let best = [0, 0], end = 220;
      occ.concat([[H - 300, H]]).forEach((o) => { if (o[0] - end > best[1] - best[0]) best = [end, o[0]]; end = Math.max(end, o[1]); });
      const gh = Math.min(230, best[1] - best[0] - 50), gy = Math.round((best[0] + best[1] - gh) / 2); if (gh < 120) { errs.push(tpl.id + ' poll space ' + gh); return; }
      fr.L.push({ k: 'box', x: 170, y: gy, w: 740, h: gh, rad: 40, fill: 'rgba(255,255,255,.35)', bd: { w: 4, c: '@a1', d: 1 }, guide: 1 }, { k: 'text', x: 170, y: gy, w: 740, h: gh, runs: [{ t: 'مكان ملصق التصويت — يظهر في المحرر بس' }], f: 'Plex', wt: 700, s: 30, c: '@a1', lh: 42, al: 'center', va: 'm', lines: 2, guide: 1 }); });
    // الإصدار ٢ لـ٧ قوالب: كانت بتختلف عن أقرب قالب في بُعد واحد بس (تشوف tests/e2e_social_lib.js)، فاتغيّرت لوحتها أو خط عنوانها
    const OV = OVR[tpl.id]; if (OV) { tpl.ver = 2; if (OV.pal) tpl.pal = OV.pal; if (OV.font) { tpl.font = OV.font[0]; [].concat(tpl.frames, tpl.sqf ? [tpl.sqf] : []).forEach((fr) => { const mx = Math.max.apply(null, fr.L.filter((l) => l.k === 'text' && !l.role).map((l) => l.s)); fr.L.forEach((l) => { if (l.k === 'text' && !l.role && l.s >= mx * 0.8) { l.f = OV.font[1]; l.wt = 700; (l.runs || []).forEach((r) => { delete r.f; delete r.wt; }); } }); }); } }
    lib.tpl.push(tpl);
  }
  // كتالوج العناصر للمحرر: ٣٧ رسمة أكل و٣٢ أيقونة (ألوان الأيقونات برمز a1)
  const cat = await p.evaluate(() => { const ill = Object.keys(ILL).filter((k) => ['defs', 'plate', 'sheenDef', 'icon'].indexOf(k) < 0 && typeof ILL[k] === 'function');
    const src = ILL.icon.toString(), ic = (src.match(/^\s{6}([a-zA-Z]+): '/gm) || []).map((m) => m.trim().split(':')[0]);
    return { ill: ill.map((k) => [k, svgItem(k, 260)]), ic: ic.map((k) => [k, svgIcon(k, 200, 'var(--a1)')]) }; });
  const norm = (s) => { const ids = []; s.replace(/ id="([^"]+)"/g, (m, i) => { ids.push(i); return m; }); ids.forEach((i, k) => { s = s.split('"' + i + '"').join('"q' + k + '"').split('#' + i + ')').join('#q' + k + ')'); }); s = s.replace(/var\(--([a-z0-9]+)\)/g, '{$1}'); return s.indexOf('xmlns=') < 0 ? s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') : s; };
  const ix = (s) => { s = norm(s); if (!svgIx.has(s)) { svgIx.set(s, lib.svgs.length); lib.svgs.push(s); } return svgIx.get(s); };
  lib.cat = { ill: cat.ill.map((x) => [x[0], ix(x[1])]), ic: cat.ic.map((x) => [x[0], ix(x[1])]) };
  await b.close();
  // الخطوط: كل عائلة/وزن مستخدم فعلًا في القوالب، من tools/social/ref/fonts (رخصة OFL)
  const used = {}; lib.tpl.forEach((t) => t.frames.forEach((f) => f.L.forEach((L) => { if (L.k !== 'text') return; used[L.f + '|' + L.wt] = 1; (L.runs || []).forEach((r) => { used[(r.f || L.f) + '|' + (r.wt || L.wt)] = 1; }); })));
  ['Alexandria|800', 'Alexandria|700', 'Plex|400', 'Plex|700', 'Lalezar|400', 'Reem Kufi|700', 'El Messiri|700', 'Marhey|700', 'Amiri|700', 'Naskh|700'].forEach((k) => { used[k] = 1; });
  const css = fs.readFileSync(path.join(REF, 'fonts.css'), 'utf8'), faces = css.match(/@font-face\{[^}]+\}/g) || [];
  lib.fontFiles = []; faces.forEach((fc) => { const fam = /font-family:'([^']+)'/.exec(fc)[1], file = /url\(([^)]+)\)/.exec(fc)[1], wt = /font-weight:([\d ]+)/.exec(fc)[1].trim(), ur = (/unicode-range:([^;}]+)/.exec(fc) || [])[1];
    const ws = wt.split(' ').map(Number), ok = Object.keys(used).some((k) => { const p = k.split('|'); return p[0] === fam && (ws.length > 1 ? +p[1] >= ws[0] && +p[1] <= ws[1] : +p[1] === ws[0]); });
    if (ok) lib.fontFiles.push({ fam, wt, ur, b64: fs.readFileSync(path.join(REF, file)).toString('base64') }); });
  lib.used = Object.keys(used);
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(lib));
  console.log('خطوط', lib.fontFiles.length, Math.round(lib.fontFiles.reduce((a, f) => a + f.b64.length, 0) / 1024) + 'KB', 'كتالوج', lib.cat.ill.length, lib.cat.ic.length);
  console.log('قوالب', lib.tpl.length, 'إطارات', lib.tpl.reduce((a, t) => a + t.frames.length, 0), 'رسومات', lib.svgs.length, 'حجم', Math.round(fs.statSync(OUT).size / 1024) + 'KB');
  if (errs.length) { console.log('تنبيهات', errs.slice(0, 20)); }
})();
