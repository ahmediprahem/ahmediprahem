// يبني أصل «زنها بودي» التشريحي (ZBM1، مضغوط gzip) من Open Anatomy 3D (CC BY 4.0) + الثرب من Z-Anatomy (CC BY-SA 4.0).
// قرار المالك 2026-12-06: بلا أعضاء تناسلية ولا حساسة (إزالة من الجلد + شورت، وتوب للأنثى، ولا نسيج ثدي)، والحشوية بلا رأس/جمجمة،
// والدهون تحت الجلد = تلوين الجلد حسب الحالة (لا طبقة مولّدة)، والحشوية = الثرب الحقيقي يتخن مع المستوى.
// التشغيل (مرة عند تحديث المصدر):
//   npm i --prefix /tmp/zbnm @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@0.22.0
//   ZB_NM=/tmp/zbnm/node_modules OA=.../open-anatomy-3d/packages/open-anatomy-3d/models OM=prototypes/body3d/models/za_omentum.glb node tools/zb_body_asset.js
// المخرجات: worker/site/static/zb/body-m.v1.bin و body-f.v1.bin
'use strict';
module.paths.unshift(process.env.ZB_NM || '');
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { NodeIO } = require('@gltf-transform/core'), { ALL_EXTENSIONS } = require('@gltf-transform/extensions'), { MeshoptDecoder, MeshoptSimplifier } = require('meshoptimizer');
const OUT = path.join(__dirname, '..', 'worker', 'site', 'static', 'zb'), VER = 'v1';
const ARM = /^(deltoid|upper_arm_muscles|forearm_muscles|hand_muscles)_(l|r)$/, LEG = /^(quadriceps|hamstrings|adductors|calf|shin_muscles|foot_muscles)_(l|r)$/;
const TR = /^(chest_muscles|back_muscles|abdominal_muscles|trapezius|gluteal|iliopsoas|intercostals|diaphragm|pelvic_floor|shoulder_muscles|rotator_cuff)/;
const VISC = ['liver', 'gallbladder', 'stomach', 'pancreas', 'spleen', 'kidney_l', 'kidney_r', 'adrenal_l', 'adrenal_r', 'small_intestine', 'colon', 'appendix', 'bladder', 'heart', 'lung_l', 'lung_r', 'esophagus', 'aorta', 'vena_cava_inferior'];
const VBONE = ['spine_thoracic', 'spine_lumbar', 'pelvis'];
// لا تدخل الأصل أبداً: تناسلية وحساسة (قرار المالك)، وما لا يلزم تطبيق التغذية
const NEVER = /^(reproductive|prostate|uterus|ovary_[lr]|fallopian_tubes|vagina|breast_[lr]|teeth)$/;
// مخفية تحت الأضلاع/الحوض ولا تضيف للعرض إلا وزناً (مئات آلاف المثلثات)
const SKIP = /^(intercostals_[lr]|pelvic_floor)$/;

async function main() {
  await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const cat = {}; JSON.parse(fs.readFileSync(path.join(process.env.OA, '..', 'catalog.json'), 'utf8')).forEach((c) => (cat[c.key] = c));
  const om = await readParts(io, process.env.OM, null);
  const male = await readParts(io, path.join(process.env.OA, 'anatomy-male.glb'), cat);
  fs.mkdirSync(OUT, { recursive: true });
  for (const sex of ['m', 'f']) {
    const src = sex === 'm' ? male : await readParts(io, path.join(process.env.OA, 'anatomy-female.glb'), cat);
    const parts = build(sex, src, om, male, cat);
    const buf = pack(sex, parts), gz = zlib.gzipSync(buf, { level: 9 });
    fs.writeFileSync(path.join(OUT, `body-${sex}.${VER}.bin`), gz);
    let tri = 0; parts.forEach((p) => (tri += p.i.length / 3));
    console.log(sex, parts.length, 'parts', Math.round(tri), 'tris', (buf.length / 1e6).toFixed(2), 'MB raw', (gz.length / 1e6).toFixed(2), 'MB gz');
  }
}

async function readParts(io, file, cat) {
  const doc = await io.read(file), out = {};
  for (const n of doc.getRoot().listNodes()) {
    const m = n.getMesh(); if (!m) continue; const key = n.getName(); if (NEVER.test(key)) continue;
    const W = n.getWorldMatrix(), P = [], N = [], I = []; let base = 0;
    for (const pr of m.listPrimitives()) {
      const pa = pr.getAttribute('POSITION'), na = pr.getAttribute('NORMAL'), ia = pr.getIndices(), t = [];
      for (let i = 0; i < pa.getCount(); i++) { pa.getElement(i, t); P.push(W[0] * t[0] + W[4] * t[1] + W[8] * t[2] + W[12], W[1] * t[0] + W[5] * t[1] + W[9] * t[2] + W[13], W[2] * t[0] + W[6] * t[1] + W[10] * t[2] + W[14]); if (na) { na.getElement(i, t); const x = W[0] * t[0] + W[4] * t[1] + W[8] * t[2], y = W[1] * t[0] + W[5] * t[1] + W[9] * t[2], z = W[2] * t[0] + W[6] * t[1] + W[10] * t[2], l = Math.hypot(x, y, z) || 1; N.push(x / l, y / l, z / l); } }
      if (ia) for (let i = 0; i < ia.getCount(); i++) I.push(ia.getScalar(i) + base); else for (let i = 0; i < pa.getCount(); i++) I.push(i + base);
      base += pa.getCount();
    }
    const nm = key.replace(/^[a-z]+\|/, '').replace(/\.\d{3}$/, '');
    out[nm] = { p: new Float32Array(P), n: N.length ? new Float32Array(N) : null, i: new Uint32Array(I) };
  }
  return out;
}

// ---------- أدوات هندسية
function bbox(p) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[i + k]); b[k + 3] = Math.max(b[k + 3], p[i + k]); } return b; }
function normals(p, idx) { const n = new Float32Array(p.length); for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q] += nx; n[q + 1] += ny; n[q + 2] += nz; } } for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n; }
function compact(m, idx) { const map = new Int32Array(m.p.length / 3).fill(-1), P = [], N = [], I = new Uint32Array(idx.length); let k = 0; for (let i = 0; i < idx.length; i++) { const v = idx[i]; if (map[v] < 0) { map[v] = k++; P.push(m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2]); if (m.n) N.push(m.n[v * 3], m.n[v * 3 + 1], m.n[v * 3 + 2]); } I[i] = map[v]; } return { p: new Float32Array(P), n: m.n ? new Float32Array(N) : null, i: I }; }
// الحدود مقفلة للجلد فقط (حتى لا تنفتح الشقوق بين أجزائه)؛ والباقي بلا قفل، وإن بقي كبيراً يُعاد بحد خطأ أكبر قليلاً
function simplify(m, ratio, err, lock) { if (m.i.length < 900) return m; const target = Math.max(300, Math.floor(m.i.length * ratio / 3) * 3); let [idx] = MeshoptSimplifier.simplify(m.i, m.p, 3, target, err, lock ? ['LockBorder'] : []); if (!lock && idx.length > target * 1.6) [idx] = MeshoptSimplifier.simplify(m.i, m.p, 3, target, err * 3, []); return compact(m, idx); }
function split64k(m) { if (m.p.length / 3 < 65536) return [m]; const out = []; for (let s = 0; s < m.i.length; s += 90000) out.push(...split64k(compact(m, m.i.slice(s, s + 90000)))); return out; }
function xform(m, f) { const p = new Float32Array(m.p.length); for (let i = 0; i < p.length; i += 3) { const q = f([m.p[i], m.p[i + 1], m.p[i + 2]]); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } return { p, n: null, i: m.i }; }

// ---------- تقسيم الجلد على أجزاء InBody الخمسة (+ الرأس والرقبة) بأقرب عظمة
function segOfBone(k) { if (/^(humerus|forearm|hand)_r$/.test(k)) return 'ra'; if (/^(humerus|forearm|hand)_l$/.test(k)) return 'la'; if (/^(femur|lower_leg|foot|patella)_r$/.test(k)) return 'rl'; if (/^(femur|lower_leg|foot|patella)_l$/.test(k)) return 'll'; if (/^(skull|mandible|spine_cervical)$/.test(k)) return 'hd'; return 'tr'; }
function skinSegs(src, cat) {
  const S = []; for (const k in src) if (cat[k] && cat[k].system === 'skeleton') { const m = src[k], seg = segOfBone(k), step = Math.max(1, Math.floor(m.p.length / 3 / 400)); for (let i = 0; i < m.p.length / 3; i += step) S.push(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], seg); }
  const sk = src.skin, nv = sk.p.length / 3, seg = new Array(nv);
  for (let v = 0; v < nv; v++) { let best = 1e9, bs = 'tr'; const x = sk.p[v * 3], y = sk.p[v * 3 + 1], z = sk.p[v * 3 + 2]; for (let j = 0; j < S.length; j += 4) { const d = (S[j] - x) ** 2 + (S[j + 1] - y) ** 2 + (S[j + 2] - z) ** 2; if (d < best) { best = d; bs = S[j + 3]; } } seg[v] = bs; }
  return seg;
}

// ---------- غطاء (شورت/توب): غلاف ناعم حول الجلد من أقصى نصف قطر في كل اتجاه، +5 مم
function shell(sk, seg, opt) {
  const NB = 72, rings = [], ys = [];
  for (let y = opt.y0; y <= opt.y1 + 1e-6; y += 0.008) ys.push(y);
  for (const y of ys) {
    const pts = []; for (let v = 0; v < sk.p.length / 3; v++) { const px = sk.p[v * 3], py = sk.p[v * 3 + 1], pz = sk.p[v * 3 + 2]; if (Math.abs(py - y) > 0.006 || !opt.take(seg[v], px, py, pz)) continue; pts.push([px, pz]); }
    if (pts.length < 6) { rings.push(null); continue; }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; pts.forEach(([x, z]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = new Array(NB).fill(0);
    pts.forEach(([x, z]) => { const a = Math.atan2(z - cz, x - cx), b = ((Math.round(a / (2 * Math.PI) * NB) % NB) + NB) % NB, d = Math.hypot(x - cx, z - cz); if (d > r[b]) r[b] = d; });
    for (let it = 0; it < NB; it++) for (let b = 0; b < NB; b++) if (!r[b]) { const a = r[(b + NB - 1) % NB], c = r[(b + 1) % NB]; if (a || c) r[b] = Math.max(a, c); }
    rings.push({ cx, cz, r, y });
  }
  const R = rings.filter(Boolean); if (R.length < 2) return null;
  // تنعيم كالقماش: متوسط حول المحيط وعلى الارتفاع، مع ألا يدخل أكثر من 3 مم داخل الجلد، ثم +6 مم
  const avg = () => { R.forEach((g) => { g.r = g.r.map((_, b) => (g.r[(b + NB - 2) % NB] + 2 * g.r[(b + NB - 1) % NB] + 3 * g.r[b] + 2 * g.r[(b + 1) % NB] + g.r[(b + 2) % NB]) / 9); }); const o = R.map((g) => g.r.slice()); for (let j = 0; j < R.length; j++) { const a = o[Math.max(0, j - 1)], c = o[Math.min(R.length - 1, j + 1)]; R[j].r = R[j].r.map((q, b) => (a[b] + 2 * q + c[b]) / 4); } };
  R.forEach((g) => (g.raw = g.r.slice())); for (let it = 0; it < 6; it++) avg(); R.forEach((g) => (g.r = g.r.map((q, b) => Math.max(q, g.raw[b] - 0.003)))); avg(); avg();
  R.forEach((g) => (g.r = g.r.map((q) => q + 0.006)));
  for (let j = 1; j < R.length; j++) { R[j].cx = (R[j].cx + R[j - 1].cx) / 2; R[j].cz = (R[j].cz + R[j - 1].cz) / 2; }
  const P = [], I = [];
  R.forEach((g) => { for (let b = 0; b < NB; b++) { const a = b / NB * 2 * Math.PI; P.push(g.cx + Math.cos(a) * g.r[b], g.y, g.cz + Math.sin(a) * g.r[b]); } });
  for (let j = 0; j < R.length - 1; j++) for (let b = 0; b < NB; b++) { const a = j * NB + b, c = j * NB + (b + 1) % NB; I.push(a, c, a + NB, c, c + NB, a + NB); }
  if (opt.capBottom) { const g = R[0], k = P.length / 3; P.push(g.cx, g.y, g.cz); for (let b = 0; b < NB; b++) I.push(k, (b + 1) % NB, b); }
  const p = new Float32Array(P), i = new Uint32Array(I); return { p, i, n: normals(p, i) };
}

function build(sex, src, om, male, cat) {
  const out = [], add = (k, g, seg, m, vw, col) => { for (const q of split64k(m)) out.push({ k, g, seg, vw, c: col || (cat[k] && cat[k].color) || '#cccccc', p: q.p, n: q.n || normals(q.p, q.i), i: q.i }); };
  // 1) الجلد: إزالة الأعضاء التناسلية الخارجية (ذكر) ثم التقسيم والتبسيط
  const sk = src.skin, seg = skinSegs(src, cat), G = sex === 'm' ? { x: 0.062, y0: 0.69, y1: 0.87 } : null;
  const genital = (x, y, z) => G && Math.abs(x) < G.x && y > G.y0 && y < G.y1 && z > -0.03;
  const bySeg = {};
  for (let t = 0; t < sk.i.length; t += 3) {
    const a = sk.i[t], b = sk.i[t + 1], c = sk.i[t + 2], cx = (sk.p[a * 3] + sk.p[b * 3] + sk.p[c * 3]) / 3, cy = (sk.p[a * 3 + 1] + sk.p[b * 3 + 1] + sk.p[c * 3 + 1]) / 3, cz = (sk.p[a * 3 + 2] + sk.p[b * 3 + 2] + sk.p[c * 3 + 2]) / 3;
    if (genital(cx, cy, cz)) continue;
    const s = [seg[a], seg[b], seg[c]].sort().find((q, i, arr) => arr.indexOf(q) !== arr.lastIndexOf(q)) || seg[a];
    (bySeg[s] = bySeg[s] || []).push(a, b, c);
  }
  for (const s in bySeg) add('skin_' + s, 'skin', s === 'hd' ? '' : s, simplify(compact(sk, new Uint32Array(bySeg[s])), 0.55, 0.002, true), s === 'tr' ? 'bv' : 'b', '#e9d3c0');
  // 2) الغطاء: شورت للاثنين، وتوب رياضي للأنثى
  const crotch = sex === 'm' ? 0.775 : 0.725, top = sex === 'm' ? 0.985 : 0.965, legB = sex === 'm' ? 0.645 : 0.655;
  const notGen = (x, y, z) => !genital(x, y, z);
  const trunk = shell(sk, seg, { y0: crotch, y1: top, capBottom: true, take: (s, x, y, z) => s !== 'ra' && s !== 'la' && notGen(x, y, z) });
  const legs = [-1, 1].map((d) => shell(sk, seg, { y0: legB, y1: crotch + 0.03, take: (s, x, y, z) => (d < 0 ? s === 'rl' : s === 'll') && x * d > 0.004 && notGen(x, y, z) }));
  [trunk, ...legs].forEach((m, j) => m && add(j ? (j === 1 ? 'shorts_r' : 'shorts_l') : 'shorts', 'cover', '', m, 'bv', '#3d4b5c'));
  if (sex === 'f') {
    const br = ['breast_l', 'breast_r'].map((k) => bbox(rawFemaleBreast[k])), y0 = Math.min(br[0][1], br[1][1]) - 0.025, y1 = Math.max(br[0][4], br[1][4]) + 0.02;
    const rb = bbox(src.ribs_l.p), xr = Math.max(rb[3], -rb[0]) + 0.03;            // عرض القفص الصدري: لا يمتد التوب على الكتف/الإبط
    const tp = shell(sk, seg, { y0, y1, take: (s, x) => s === 'tr' && Math.abs(x) < xr }); if (tp) add('top', 'cover', '', tp, 'bv', '#3d4b5c');
  }
  // 3) العضلات والعظام (المجسم)
  for (const k in src) {
    const c = cat[k]; if (!c || k === 'skin' || SKIP.test(k)) continue; let s = null;
    if (c.system === 'muscles') { const a = ARM.exec(k), l = LEG.exec(k); s = a ? (a[2] === 'r' ? 'ra' : 'la') : l ? (l[2] === 'r' ? 'rl' : 'll') : TR.test(k) ? 'tr' : ''; add(k, 'mus', s, simplify(src[k], /^(back_muscles|neck_muscles)/.test(k) ? 0.12 : 0.3, 0.006), 'b'); }
    else if (c.system === 'skeleton') add(k, 'bone', '', simplify(src[k], 0.3, 0.005), VBONE.includes(k) ? 'bv' : 'b', '#efe6d6');
    else if (VISC.includes(k)) add(k, 'org', '', simplify(src[k], 0.5, 0.003), 'v');
  }
  // 4) الثرب (Z-Anatomy) — مُحاذى على الذكر؛ للأنثى بمطابقة صندوق الكبد+المعدة+القولون
  let T = (q) => q;
  if (sex === 'f') { const ref = (S) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; ['liver', 'stomach', 'colon'].forEach((k) => { const q = bbox(S[k].p); for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], q[i]); b[i + 3] = Math.max(b[i + 3], q[i + 3]); } }); return b; }, A = ref(male), B = ref(src);
    T = (q) => q.map((v, i) => B[i] + (v - A[i]) * (B[i + 3] - B[i]) / (A[i + 3] - A[i])); }
  for (const k of ['Greater omentum', 'Lesser omentum']) if (om[k]) add(k === 'Greater omentum' ? 'omentum_major' : 'omentum_minor', 'om', '', simplify(xform(om[k], T), 0.6, 0.002), 'v', '#f0c24a');
  return out;
}
let rawFemaleBreast = {};

function pack(sex, parts) {
  const head = { v: 1, sex, src: 'Open Anatomy 3D (CC BY 4.0: BodyParts3D © DBCLS, HuBMAP, MakeHuman CC0) + Z-Anatomy omentum (CC BY-SA 4.0), modified for Zenha', parts: [] }, bins = [];
  parts.forEach((m) => {
    const b = bbox(m.p), s = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].map((q) => q || 1e-6), nv = m.p.length / 3;
    const P = new Int16Array(nv * 3), N = new Int8Array(nv * 3); for (let i = 0; i < nv * 3; i++) { P[i] = Math.round(((m.p[i] - b[i % 3]) / s[i % 3]) * 65535 - 32768); N[i] = Math.round(Math.max(-1, Math.min(1, m.n[i])) * 127); }
    const I = new Uint16Array(m.i); head.parts.push({ k: m.k, g: m.g, s: m.seg, vw: m.vw, c: m.c, nv, ni: I.length, b: b.map((q) => +q.toFixed(5)) });
    bins.push(Buffer.from(P.buffer), pad(Buffer.from(N.buffer)), pad(Buffer.from(I.buffer)));
  });
  const hj = pad(Buffer.from(JSON.stringify(head), 'utf8'), 0x20), h = Buffer.alloc(8); h.write('ZBM1', 0, 'ascii'); h.writeUInt32LE(hj.length, 4);
  return Buffer.concat([h, hj, ...bins]);
}
function pad(b, fill) { const r = (4 - (b.length % 4)) % 4; return r ? Buffer.concat([b, Buffer.alloc(r, fill || 0)]) : b; }

// نسيج الثدي يُقرأ فقط لحدود التوب ثم يُستبعد من الأصل
const _read = readParts; readParts = async function (io, file, cat) { if (/female/.test(file)) { const doc = await io.read(file); for (const n of doc.getRoot().listNodes()) if (/^breast_[lr]$/.test(n.getName()) && n.getMesh()) { const pa = n.getMesh().listPrimitives()[0].getAttribute('POSITION'), W = n.getWorldMatrix(), P = [], t = []; for (let i = 0; i < pa.getCount(); i++) { pa.getElement(i, t); P.push(W[0] * t[0] + W[4] * t[1] + W[8] * t[2] + W[12], W[1] * t[0] + W[5] * t[1] + W[9] * t[2] + W[13], W[2] * t[0] + W[6] * t[1] + W[10] * t[2] + W[14]); } rawFemaleBreast[n.getName()] = new Float32Array(P); } } return _read(io, file, cat); };
main().catch((e) => { console.error(e); process.exit(1); });
