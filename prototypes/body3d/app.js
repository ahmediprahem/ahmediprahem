// زنها بودي 3D — نموذج أولي مستقل لمقارنة مصادر التشريح المفتوحة (Three.js + GLB).
// لا يلمس النظام الحالي. الطبقة الدهنية تُعرض فقط من أصل تشريحي حقيقي (الثرب من Z-Anatomy)؛ لا دهون مولَّدة.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { oaName, arName, enName } from './ar.js';

const $ = (s) => document.querySelector(s);
const coarse = matchMedia('(pointer:coarse)').matches || /[?&]mobile=1/.test(location.search);
const SRC = {
  oa_m: { url: 'models/anatomy-male.glb', kind: 'oa', name: 'Open Anatomy 3D — ذكر', note: 'BodyParts3D مُنظَّف (CC BY 4.0). 140 تركيباً: جلد وعظام و41 مجموعة عضلية وأعضاء وأوعية وأعصاب. نحو مليون مثلث، 7.6 ميجا.' },
  oa_f: { url: 'models/anatomy-female.glb', kind: 'oa', name: 'Open Anatomy 3D — أنثى', note: 'جسم MakeHuman (CC0) مع تشريح BodyParts3D مُطوَّع إليه بـ600 نقطة مرجعية، وأعضاء أنثوية من HuBMAP (CC BY 4.0). 145 تركيباً، 8.1 ميجا.' },
  ec: { url: 'models/ecorche.meshopt.glb', kind: 'ec', name: 'Écorché — ذكر', note: '634 تركيباً: 198 عظمة و362 عضلة سطحية وعميقة بطبقات مُصحّحة وتماثل يمين/يسار (CC BY-SA 4.0). بلا جلد ولا أعضاء ولا نسخة أنثى. 5.7 ميجا.' },
  za: { url: 'models/za_compare.glb', kind: 'za', name: 'Z-Anatomy — مقارنة', note: 'للمقارنة فقط: نسخة مخفّفة إلى 12% من ملف Blender الأصلي (4.1 مليون مثلث، 4569 جسماً، 300 ميجا). الأصل قالب Blender لا GLB (CC BY-SA 4.0).' }
};
const LAYERS = [
  ['skin', 'الجلد', '#d9a98a'], ['msup', 'العضلات السطحية', '#c0463e'], ['mdeep', 'العضلات العميقة', '#8e2f2a'], ['bone', 'العظام', '#e9dfc9'],
  ['organ', 'الأعضاء', '#c98a7a'], ['vessel', 'الأوعية والأعصاب', '#5a8fd6'], ['fat', 'الدهون الحشوية (الثَّرب)', '#f2c94c']
];
const AVAIL = { oa_m: ['skin', 'msup', 'mdeep', 'bone', 'organ', 'vessel', 'fat'], oa_f: ['skin', 'msup', 'mdeep', 'bone', 'organ', 'vessel'], ec: ['msup', 'mdeep', 'bone'], za: ['msup', 'bone', 'organ', 'fat'] };
const OA_DEEP = /^(iliopsoas|rotator_cuff|intercostals|diaphragm|pelvic_floor)/;
const SYS_AR = { skin: 'الجلد', msup: 'عضلة سطحية', mdeep: 'عضلة عميقة', bone: 'عظم', organ: 'عضو', vessel: 'وعاء/عصب', fat: 'نسيج دهني حشوي' };
const S = { src: 'oa_m', on: { skin: true, msup: true, mdeep: true, bone: true, organ: true, vessel: false, fat: false }, ecOver: false, skinA: 35, lite: coarse, sel: null, loadMs: {} };

// ===== المشهد
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]shots=1/.test(location.search) });
renderer.setClearColor(0x0b1f1a);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 20);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.88, 0); controls.minDistance = 0.35; controls.maxDistance = 6; controls.enablePan = true; controls.zoomToCursor = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a44, 1.6));
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(1.2, 2.2, 2.4); scene.add(key);
const rim = new THREE.DirectionalLight(0xbfe9ff, 0.7); rim.position.set(-2, 1.5, -2.2); scene.add(rim);
const world = new THREE.Group(); scene.add(world);

function size() { const r = canvas.parentElement.getBoundingClientRect(); renderer.setPixelRatio(Math.min(devicePixelRatio, S.lite ? 1 : 2)); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); draw(); }
let pend = false, frames = 0;
function draw() { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; renderer.render(scene, camera); frames++; hud(); }); }
controls.addEventListener('change', draw); addEventListener('resize', size);

// ===== التحميل
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = {}, catalog = {};
async function loadJSON(u) { return (await fetch(u)).json(); }
function origName(gltf, o) { const a = gltf.parser.associations.get(o); const j = gltf.parser.json; return a && a.nodes !== undefined && j.nodes[a.nodes] ? j.nodes[a.nodes].name : o.name; }
function load(id) {
  if (cache[id]) return cache[id];
  const t0 = performance.now();
  const url = SRC[id] ? (S.lite && SRC[id].kind === 'oa' ? SRC[id].url.replace('.glb', '.lite.glb') : SRC[id].url) : id; // الهاتف: نسخة مبسّطة (خطأ هندسي ≤ 6 مم، −43% مثلثات)
  return (cache[id] = new Promise((res, rej) => loader.load(url, (g) => { S.loadMs[id] = Math.round(performance.now() - t0); res(prep(id, g)); }, (e) => { if (e.total) $('#load').textContent = 'جاري التحميل… ' + Math.round(100 * e.loaded / e.total) + '%'; }, rej)));
}
function mat(color, opts) { const M = S.lite ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial; const m = new M(Object.assign({ color }, opts)); if (m.roughness !== undefined) { m.roughness = 0.62; m.metalness = 0; } return m; }
function prep(id, g) {
  const root = g.scene, kind = SRC[id] ? SRC[id].kind : 'fat';
  root.traverse((o) => {
    if (!o.isMesh) return;
    const nm = origName(g, o) || (o.parent && origName(g, o.parent)) || '';
    let layer, color, label = nm, en = nm;
    if (kind === 'oa') {
      let p = o; while (p && !catalog[p.name]) p = p.parent; const c = p ? catalog[p.name] : null; const k = c ? c.key : nm;
      const sys = c ? c.system : 'organs';
      layer = sys === 'skin' ? 'skin' : sys === 'skeleton' ? 'bone' : sys === 'muscles' ? (OA_DEEP.test(k) ? 'mdeep' : 'msup') : sys === 'organs' ? 'organ' : 'vessel';
      color = c ? c.color : '#ccc'; label = oaName(k) || (c && c.label) || k; en = c ? c.label : k;
      if (layer === 'skin') color = '#d9a98a';
    } else if (kind === 'ec') {
      let p = o; while (p && !p.userData.layer) p = p.parent; const u = p ? p.userData : {};
      layer = u.layer === 'skeleton' ? 'bone' : u.layer === 'deep muscles' ? 'mdeep' : 'msup';
      en = u.name || nm; label = arName(en) || en; color = '#ffffff';
    } else if (kind === 'za') {
      const sys = nm.split('|')[0]; en = enName(nm).base + (enName(nm).side ? (enName(nm).side === 'l' ? ' (L)' : ' (R)') : '');
      layer = /omentum/i.test(nm) ? 'fat' : sys === 'skeleton' ? 'bone' : sys === 'muscles' ? 'msup' : 'organ';
      if (/\.g(\.\d+)?$/.test(nm) || (/fascia|retinacul/i.test(nm) && !/thoracolumbar/i.test(nm))) o.userData.hide = true; // ملصقات نصية ولفافات تغطي العضلات
      color = { bone: '#e9dfc9', msup: '#b5423c', organ: '#c98a7a', fat: '#f2c94c' }[layer]; label = arName(nm) || en;
    } else { layer = 'fat'; color = '#f2c94c'; en = enName(nm).base; label = arName(nm) || en; }
    const vc = kind === 'ec' && !!o.geometry.attributes.color;
    o.material = mat(color, { vertexColors: vc, side: kind === 'za' || layer === 'fat' ? THREE.DoubleSide : THREE.FrontSide });
    if (layer === 'skin') { o.material.transparent = true; o.material.depthWrite = false; o.renderOrder = 10; }
    o.userData.z = { layer, label, en, src: SRC[id] ? SRC[id].name : 'Z-Anatomy (الثرب)', color };
  });
  return root;
}

// ===== التحكم في الطبقات
let active = [];
function apply() {
  const av = AVAIL[S.src], over = S.src === 'oa_m' && S.ecOver;
  for (const r of active) r.traverse((o) => {
    if (!o.isMesh) return; const z = o.userData.z; let v = av.includes(z.layer) && S.on[z.layer];
    if (r.userData.isOver && z.layer === 'bone') v = false;
    if (over && !r.userData.isOver && (z.layer === 'msup' || z.layer === 'mdeep')) v = false;
    o.visible = v && !o.userData.hide;
    if (z.layer === 'skin') { o.material.opacity = S.skinA / 100; o.material.transparent = S.skinA < 100; o.material.depthWrite = S.skinA >= 100; }
  });
  hl(); draw();
}
function ui() {
  const av = AVAIL[S.src];
  $('#layers').innerHTML = LAYERS.map(([k, n, c]) => `<button class="chip" data-l="${k}" aria-pressed="${S.on[k] && av.includes(k)}" ${av.includes(k) ? '' : 'disabled'}><span class="dot" style="background:${c}"></span>${n}</button>`).join('');
  document.querySelectorAll('#src button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === S.src));
  $('#srcNote').textContent = SRC[S.src].note;
  $('#ecOver').disabled = S.src !== 'oa_m'; $('#ecOver').setAttribute('aria-pressed', S.src === 'oa_m' && S.ecOver);
  $('#lite').setAttribute('aria-pressed', S.lite);
  $('#fatNote').innerHTML = (S.src === 'oa_m' || S.src === 'za'
    ? '<b>الدهون الحشوية:</b> الثَّرب الكبير والصغير من Z-Anatomy — تركيب تشريحي حقيقي' + (S.src === 'oa_m' ? '، نُقل لهذا الجسم بمطابقة الكبد والمعدة (فرق بضعة ملّيمترات)' : '') + '. هو جزء واحد من الدهون الحشوية؛ دهون المساريقا وخلف الصفاق غير موجودة في أي مصدر.'
    : '<b>الدهون الحشوية:</b> غير متاحة على هذا المصدر.') + '<br><b>الدهون تحت الجلد:</b> لا يوجد أصل مفتوح موثّق يسمح بالاستعمال التجاري، فلم تُرسم.';
}
async function setSource(id) {
  S.src = id; S.sel = null; $('#card').classList.remove('on'); ui(); $('#load').hidden = false; $('#load').textContent = 'جاري التحميل…';
  try {
    const parts = [load(id)];
    if (id === 'oa_m') parts.push(load('models/za_omentum.glb'));
    if (id === 'oa_m' && S.ecOver) parts.push(load('ec').then((r) => overlay(r)));
    const roots = await Promise.all(parts);
    world.clear(); active = roots; roots.forEach((r) => world.add(r)); apply();
  } catch (e) { $('#load').textContent = 'تعذّر تحميل النموذج: ' + (e && e.message || e); return; }
  $('#load').hidden = true;
}
const overCache = {};
function overlay(ecRoot) {
  if (overCache.r) return overCache.r;
  const r = ecRoot.clone(true); r.userData.isOver = true; r.position.z = -0.0215; // Écorché و OA من نفس BodyParts3D؛ فرق ثابت 2.15 سم في العمق
  r.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.userData = Object.assign({}, o.userData, { z: Object.assign({}, o.userData.z) }); } });
  return (overCache.r = r);
}

// ===== الاختيار
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function hl() { for (const r of active) r.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissive.set(o === S.sel ? 0x6e8f1e : 0x000000); }); }
function pickAt(x, y) {
  const rc = canvas.getBoundingClientRect(); ptr.set(((x - rc.left) / rc.width) * 2 - 1, -((y - rc.top) / rc.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const cand = []; for (const r of active) r.traverse((o) => { if (o.isMesh && o.visible && !(o.userData.z.layer === 'skin' && S.skinA < 90)) cand.push(o); });
  const hit = ray.intersectObjects(cand, false)[0];
  S.sel = hit ? hit.object : null; hl(); draw();
  const card = $('#card');
  if (!hit) { card.classList.remove('on'); return null; }
  const z = hit.object.userData.z;
  card.innerHTML = `<b>${z.label}</b><div class="en">${z.en}</div><div class="meta">${SYS_AR[z.layer]} · ${z.src}</div>`; card.classList.add('on');
  return { label: z.label, en: z.en, layer: z.layer };
}
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pickAt(e.clientX, e.clientY); down = null; });

// ===== زوايا العرض
const D = 3.75, VIEWS = { front: [0, 0.9, D], side: [D, 0.9, 0], back: [0, 0.9, -D], reset: [0, 0.9, D] };
function view(v, instant) {
  document.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  const to = new THREE.Vector3(...VIEWS[v]), from = camera.position.clone(), t0 = new THREE.Vector3(0, 0.88, 0), tf = controls.target.clone();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(to); controls.target.copy(t0); controls.update(); draw(); return; }
  const st = performance.now();
  (function step() { const k = Math.min(1, (performance.now() - st) / 450), e = 1 - Math.pow(1 - k, 3); camera.position.lerpVectors(from, to, e); controls.target.lerpVectors(tf, t0, e); controls.update(); draw(); if (k < 1) requestAnimationFrame(step); })();
}

// ===== لوحة الأداء
function hud() { const i = renderer.info.render; $('#hud').textContent = `${(i.triangles / 1000).toFixed(0)}k tris · ${i.calls} calls · DPR ${renderer.getPixelRatio()} · load ${S.loadMs[S.src] || '-'}ms`; }
async function bench(n = 60) { const t0 = performance.now(); for (let i = 0; i < n; i++) { camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), (2 * Math.PI) / n); camera.lookAt(controls.target); renderer.render(scene, camera); renderer.getContext().finish(); } const ms = (performance.now() - t0) / n; return { msPerFrame: +ms.toFixed(1), fps: Math.round(1000 / ms), tris: renderer.info.render.triangles, calls: renderer.info.render.calls }; }

// ===== الأحداث
$('#src').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setSource(b.dataset.s); });
$('#layers').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; S.on[b.dataset.l] = !S.on[b.dataset.l]; ui(); apply(); });
document.querySelector('.views').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) view(b.dataset.v); });
$('#skinA').addEventListener('input', (e) => { S.skinA = +e.target.value; apply(); });
$('#ecOver').addEventListener('click', () => { S.ecOver = !S.ecOver; setSource('oa_m'); });
$('#lite').addEventListener('click', () => { S.lite = !S.lite; for (const k in cache) delete cache[k]; delete overCache.r; size(); setSource(S.src); });
$('#credit').innerHTML = 'المصادر: <a href="https://github.com/MervinR07/open-anatomy-3d">Open Anatomy 3D</a> (CC BY 4.0؛ BodyParts3D © DBCLS، HuBMAP، MakeHuman CC0) · <a href="https://github.com/Charleeh/ecorche">Écorché</a> (CC BY-SA 4.0) · <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy">Z-Anatomy</a> (CC BY-SA 4.0؛ الثرب منقول بتعديل المحاور والإزاحة) · Three.js (MIT). للتعليم والتوضيح، لا للتشخيص.';

window.B3D = { S, clear: () => { S.sel = null; $('#card').classList.remove('on'); hl(); draw(); }, setSource, view, pickAt, bench, apply, ui, ready: null, cam: (p, t) => { camera.position.set(...p); controls.target.set(...t); controls.update(); draw(); }, project: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
(async () => {
  (await loadJSON('models/oa3d.catalog.json')).forEach((c) => (catalog[c.key] = c));
  if (/[?&]src=(\w+)/.test(location.search)) S.src = RegExp.$1;
  size(); view('front', true); ui(); await setSource(S.src); window.B3D.ready = true;
})();
