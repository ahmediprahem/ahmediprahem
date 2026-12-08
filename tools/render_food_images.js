// يرسم إنفوجرافيك مقالات «فوائد الأطعمة» (تصميم زنها Pro) ويحفظها WebP في landing/img/foods/.
// يحتاج خادماً محلياً للخطوط: (cd landing && python3 -m http.server 8765 &) ثم: node tools/render_food_images.js
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '..', 'landing', 'img', 'foods');
const BASE = 'http://localhost:8765';
fs.mkdirSync(OUT, { recursive: true });

// مولّد أرقام عشوائية ثابت (لنفس الصورة في كل بناء)
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

const FONTS = `
@font-face{font-family:H;src:url(${BASE}/fonts/head-ar.woff2)}
@font-face{font-family:P;src:url(${BASE}/fonts/plex-ar-400.woff2);font-weight:400}
@font-face{font-family:P;src:url(${BASE}/fonts/plex-ar-700.woff2);font-weight:700}
@font-face{font-family:P;src:url(${BASE}/fonts/plex-lat-700.woff2);font-weight:700;unicode-range:U+0000-00FF}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:1200px;height:675px;overflow:hidden}
body{font-family:P;color:#16324A;direction:rtl}`;

function page(inner, bg) {
  return `<html><head><style>${FONTS}body{background:${bg}}</style></head><body>${inner}</body></html>`;
}

// ---------- الرمان ----------
function arils(cx, cy, rx, ry, n, r, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.86;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, rot = R() * 180, k = 0.8 + R() * 0.4;
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${k.toFixed(2)})">
      <ellipse rx="${r}" ry="${r * 0.78}" fill="url(#aril)"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.3}" rx="${r * 0.28}" ry="${r * 0.18}" fill="#fff" opacity=".55"/></g>`;
  }
  return s;
}
const pomegranate = page(`<svg width="1200" height="675" viewBox="0 0 1200 675">
<defs>
 <radialGradient id="skin" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#F0506E"/><stop offset=".55" stop-color="#C2183F"/><stop offset="1" stop-color="#7E0E2A"/></radialGradient>
 <radialGradient id="aril" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FF6F8E"/><stop offset=".6" stop-color="#D81B4A"/><stop offset="1" stop-color="#8E0B2E"/></radialGradient>
 <radialGradient id="pith" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#FFF4E8"/><stop offset="1" stop-color="#F6D9C4"/></radialGradient>
 <linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDEFEA"/></linearGradient>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#16324A" flood-opacity=".18"/></filter>
</defs>
<rect width="1200" height="675" fill="#FBEFF1"/>
<circle cx="1080" cy="90" r="210" fill="#F7DDE2"/><circle cx="110" cy="600" r="180" fill="#F3E4E8"/>
<!-- رمانة كاملة -->
<g filter="url(#sh)" transform="translate(390 330)">
 <path d="M-20 -205 L-34 -250 L-12 -228 L0 -262 L12 -228 L34 -250 L20 -205 Z" fill="#9E1236"/>
 <circle r="210" fill="url(#skin)"/>
 <ellipse cx="-80" cy="-95" rx="60" ry="36" fill="#fff" opacity=".22" transform="rotate(-30 -80 -95)"/>
 <path d="M-34 -206 Q0 -190 34 -206" stroke="#7E0E2A" stroke-width="6" fill="none" opacity=".5"/>
</g>
<!-- نصف رمانة -->
<g filter="url(#sh)" transform="translate(790 400)">
 <ellipse rx="215" ry="190" fill="#A3123A"/>
 <ellipse rx="196" ry="172" fill="url(#pith)"/>
 <path d="M0 -172 L0 172 M-196 0 L196 0 M-140 -120 L140 120 M140 -120 L-140 120" stroke="#F6D9C4" stroke-width="10"/>
 ${arils(0, 0, 190, 165, 230, 15, 7)}
</g>
<!-- طبق حبوب -->
<g filter="url(#sh)" transform="translate(1010 560)">
 <ellipse cy="-6" rx="135" ry="40" fill="#B71C45"/>
 ${arils(0, -14, 120, 30, 60, 12, 99)}
 <path d="M-140 -10 Q-130 70 0 78 Q130 70 140 -10 Z" fill="url(#bowl)"/>
</g>
${arils(150, 560, 70, 40, 9, 14, 3)}
</svg>`, '#FBEFF1');

// ---------- الشاي الأخضر ----------
function leaf(x, y, rot, s, c) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C40 -60 120 -60 170 0 C120 60 40 60 0 0 Z" fill="${c}"/><path d="M8 0 Q90 -6 162 0" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none"/></g>`;
}
const greenTea = page(`<svg width="1200" height="675" viewBox="0 0 1200 675">
<defs>
 <linearGradient id="tea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9E27A"/><stop offset="1" stop-color="#9DB43A"/></linearGradient>
 <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient>
 <linearGradient id="pot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4E8C6E"/><stop offset="1" stop-color="#2C5E48"/></linearGradient>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#16324A" flood-opacity=".18"/></filter>
</defs>
<rect width="1200" height="675" fill="#EEF6EC"/>
<circle cx="1060" cy="110" r="230" fill="#E0EFDB"/><circle cx="120" cy="590" r="170" fill="#E3F0DF"/>
<ellipse cx="640" cy="590" rx="420" ry="38" fill="#16324A" opacity=".07"/>
<!-- إبريق -->
<g filter="url(#sh)" transform="translate(360 400)">
 <path d="M150 -40 Q250 -70 262 -150 Q236 -110 160 -100 Z" fill="url(#pot)"/>
 <path d="M-150 -60 Q-240 -60 -230 30 Q-222 100 -140 80" stroke="#2C5E48" stroke-width="26" fill="none"/>
 <ellipse cy="10" rx="175" ry="160" fill="url(#pot)"/>
 <rect x="-110" y="-168" width="220" height="30" rx="15" fill="#2C5E48"/>
 <ellipse cy="-176" rx="36" ry="20" fill="#3D7A5D"/>
 <ellipse cx="-70" cy="-40" rx="40" ry="70" fill="#fff" opacity=".12" transform="rotate(25 -70 -40)"/>
</g>
<!-- كوب زجاجي -->
<g filter="url(#sh)" transform="translate(790 330)">
 <path d="M-95 -40 Q-140 -40 -140 40 Q-140 110 -82 110" stroke="#C9E0D6" stroke-width="18" fill="none"/>
 <path d="M-120 -150 L120 -150 L100 210 Q98 230 78 230 L-78 230 Q-98 230 -100 210 Z" fill="url(#tea)"/>
 <path d="M-120 -150 L120 -150 L100 210 Q98 230 78 230 L-78 230 Q-98 230 -100 210 Z" fill="url(#glass)" opacity=".55"/>
 <rect x="-128" y="-175" width="256" height="40" rx="12" fill="#fff" opacity=".7"/>
 <!-- شريحة ليمون -->
 <g transform="translate(70 -170)"><circle r="52" fill="#F4D23C"/><circle r="44" fill="#FBEA8A"/>
  <g stroke="#F4D23C" stroke-width="5">${[0, 45, 90, 135].map(a => `<line x1="0" y1="0" x2="${(Math.cos(a * Math.PI / 180) * 44).toFixed(1)}" y2="${(Math.sin(a * Math.PI / 180) * 44).toFixed(1)}" transform="rotate(0)"/><line x1="0" y1="0" x2="${(-Math.cos(a * Math.PI / 180) * 44).toFixed(1)}" y2="${(-Math.sin(a * Math.PI / 180) * 44).toFixed(1)}"/>`).join('')}</g></g>
 ${leaf(-60, -120, -70, .5, '#5E9E4A')}
</g>
<!-- بخار -->
<g stroke="#9FBFAF" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7">
 <path d="M760 140 Q730 100 760 60 Q790 20 760 -20"/><path d="M830 150 Q800 110 830 70 Q860 30 830 -10"/></g>
<!-- أوراق -->
${leaf(980, 560, -20, .9, '#4F8F3E')}${leaf(1010, 520, -60, .7, '#77B35D')}${leaf(150, 560, 200, .8, '#5E9E4A')}${leaf(80, 520, 160, .6, '#88C06C')}
</svg>`, '#EEF6EC');

// ---------- الكركم ----------
function rhizome(x, y, rot, s, cut) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
   <path d="M-150 10 Q-160 -40 -110 -40 Q-80 -90 -40 -60 Q0 -110 40 -60 Q90 -80 110 -30 Q170 -20 160 30 Q150 70 90 60 Q40 90 -10 60 Q-60 85 -100 55 Q-150 60 -150 10 Z" fill="#A86B3C"/>
   <g stroke="#7E4E2A" stroke-width="5" fill="none" opacity=".6"><path d="M-80 -20 Q-70 10 -80 40"/><path d="M-10 -40 Q0 0 -10 45"/><path d="M60 -30 Q70 5 60 45"/></g>
   ${cut ? '<ellipse cx="160" cy="5" rx="22" ry="30" fill="#F28C1B"/><ellipse cx="160" cy="5" rx="12" ry="18" fill="#FDB33C"/>' : ''}
  </g>`;
}
const R3 = rng(11); let pepper = '';
for (let i = 0; i < 26; i++) { const x = 920 + R3() * 160, y = 510 + R3() * 70; pepper += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(9 + R3() * 3).toFixed(1)}" fill="#2B2420"/><circle cx="${(x - 3).toFixed(0)}" cy="${(y - 3).toFixed(0)}" r="3" fill="#6B5A50"/>`; }
const turmeric = page(`<svg width="1200" height="675" viewBox="0 0 1200 675">
<defs>
 <radialGradient id="pow" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#FFC23D"/><stop offset="1" stop-color="#E07A10"/></radialGradient>
 <linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6EEF0"/></linearGradient>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#16324A" flood-opacity=".18"/></filter>
</defs>
<rect width="1200" height="675" fill="#FFF6E6"/>
<circle cx="1070" cy="100" r="220" fill="#FDEBC8"/><circle cx="130" cy="600" r="170" fill="#FBEFD7"/>
<!-- وعاء البودرة -->
<g filter="url(#sh)" transform="translate(610 400)">
 <ellipse cy="-30" rx="230" ry="62" fill="url(#pow)"/>
 <path d="M-150 -40 Q0 -170 150 -40 Z" fill="url(#pow)"/>
 <path d="M-240 -30 Q-225 150 0 165 Q225 150 240 -30 Z" fill="url(#bowl)"/>
 <ellipse cx="-90" cy="-90" rx="40" ry="16" fill="#fff" opacity=".25"/>
</g>
<!-- ملعقة -->
<g filter="url(#sh)" transform="translate(860 230) rotate(25)"><rect x="-10" y="-150" width="20" height="170" rx="10" fill="#C99B6D"/><ellipse cy="50" rx="48" ry="62" fill="#C99B6D"/><ellipse cy="50" rx="36" ry="48" fill="url(#pow)"/></g>
<!-- جذور -->
<g filter="url(#sh)">${rhizome(250, 330, -15, 1.05, true)}${rhizome(230, 500, 10, .8, false)}</g>
<!-- شرائح -->
<g filter="url(#sh)"><circle cx="420" cy="590" r="42" fill="#C97A2E"/><circle cx="420" cy="590" r="34" fill="#F28C1B"/><circle cx="420" cy="590" r="18" fill="#FDB33C"/>
<circle cx="510" cy="605" r="36" fill="#C97A2E"/><circle cx="510" cy="605" r="28" fill="#F28C1B"/><circle cx="510" cy="605" r="14" fill="#FDB33C"/></g>
<!-- فلفل أسود -->
<g filter="url(#sh)">${pepper}</g>
<!-- غبار بودرة -->
<g fill="#F2A12B" opacity=".55">${Array.from({ length: 40 }, () => `<circle cx="${(560 + R3() * 260).toFixed(0)}" cy="${(560 + R3() * 70).toFixed(0)}" r="${(2 + R3() * 4).toFixed(1)}"/>`).join('')}</g>
</svg>`, '#FFF6E6');

// ---------- إنفوجرافيك: حبوب أم عصير ----------
const juiceVsArils = page(`<div style="padding:52px 70px">
 <h1 style="font-family:H;font-size:52px;margin-bottom:6px">حبوب الرمان أم عصير الرمان؟</h1>
 <p style="font-size:24px;color:#4A5E70;margin-bottom:34px">مقارنة كوب حبوب (174 جم) بكوب عصير طبيعي بدون سكر (240 مل)</p>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:34px">
  ${[['كوب حبوب', '#C2183F', [['السعرات', '144'], ['الألياف', '7 جم'], ['السكر', '24 جم']], 'يشبع أكثر، وسكره يمتص أبطأ'],
     ['كوب عصير', '#7E8C99', [['السعرات', '134'], ['الألياف', 'أقل من 0.5 جم'], ['السكر', '31 جم']], 'سعرات سائلة بلا ألياف تقريباً']]
   .map(([t, c, rows, note]) => `<div style="background:#fff;border-radius:28px;padding:30px 34px;box-shadow:0 18px 40px rgba(22,50,74,.10);border-top:10px solid ${c}">
     <div style="font-family:H;font-size:38px;margin-bottom:14px">${t}</div>
     ${rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;font-size:30px;padding:12px 0;border-bottom:2px solid #EEF2F4"><span style="color:#4A5E70">${k}</span><b>${v}</b></div>`).join('')}
     <div style="font-size:24px;color:#4A5E70;margin-top:16px">${note}</div></div>`).join('')}
 </div>
 <p style="font-size:18px;color:#7B8C9B;margin-top:22px">المصدر: USDA FoodData Central (SR Legacy). الأرقام مقرّبة. · زنها Pro</p>
</div>`, '#F5FAF9');

// ---------- رسم بياني: الكافيين في الكوب ----------
const caf = [['شاي أخضر', 30], ['شاي أسود', 45], ['ماتشا', 65], ['قهوة مفلترة', 95]];
const caffeine = page(`<div style="padding:52px 70px">
 <h1 style="font-family:H;font-size:50px;margin-bottom:6px">كم كافيين في الكوب؟</h1>
 <p style="font-size:24px;color:#4A5E70;margin-bottom:40px">ملليجرام كافيين تقريباً في كوب 240 مل (الماتشا: ملعقة صغيرة)</p>
 ${caf.map(([n, v]) => `<div style="display:grid;grid-template-columns:200px 1fr;align-items:center;gap:20px;margin-bottom:26px">
   <span style="font-size:30px;font-weight:700">${n}</span>
   <div style="display:flex;align-items:center;gap:14px"><div style="height:46px;width:${(v / 100 * 720).toFixed(0)}px;background:#12A88E;border-radius:4px 4px 4px 4px;border-inline-start:0"></div><span style="font-size:30px;font-weight:700;font-family:P">${v}</span></div></div>`).join('')}
 <p style="font-size:22px;color:#4A5E70;margin-top:18px">الحد الآمن لمعظم البالغين 400 ملجم يومياً، وللحامل 200 ملجم (EFSA 2015).</p>
 <p style="font-size:18px;color:#7B8C9B;margin-top:8px">الأرقام تقريبية وتختلف حسب النوع ومدة النقع. · زنها Pro</p>
</div>`, '#F5FAF9');

// ---------- إنفوجرافيك: امتصاص الكركم ----------
const absorb = page(`<div style="padding:52px 70px;text-align:center">
 <h1 style="font-family:H;font-size:50px;margin-bottom:6px">كيف تستفيد من الكركم؟</h1>
 <p style="font-size:24px;color:#4A5E70;margin-bottom:44px">الكركمين ضعيف الامتصاص، وهذا الثلاثي يساعد</p>
 <div style="display:flex;align-items:center;justify-content:center;gap:26px">
  ${[['كركم', '#F28C1B', 'ربع إلى ملعقة صغيرة'], ['فلفل أسود', '#2B2420', 'رشة في نفس الطبق'], ['قليل من الزيت', '#9DB43A', 'الكركمين يذوب في الدهون']]
   .map(([t, c, s], i) => `${i ? '<div style="font-family:H;font-size:70px;color:#12A88E">+</div>' : ''}<div style="background:#fff;border-radius:28px;width:300px;padding:34px 20px;box-shadow:0 18px 40px rgba(22,50,74,.10)">
     <div style="width:110px;height:110px;border-radius:50%;background:${c};margin:0 auto 20px"></div>
     <div style="font-family:H;font-size:36px">${t}</div><div style="font-size:24px;color:#4A5E70;margin-top:8px">${s}</div></div>`).join('')}
 </div>
 <p style="font-size:22px;color:#4A5E70;margin-top:40px">في الأرز والعدس والشوربة وتتبيلة الفراخ والسمك: كمية صغيرة بانتظام أفضل من كمية كبيرة مرة واحدة.</p>
 <p style="font-size:18px;color:#7B8C9B;margin-top:8px">زنها Pro</p>
</div>`, '#FFF6E6');

// الصور الرئيسية الآن صور فوتوغرافية توضيحية (landing/img/foods/*-photo.webp)؛ الرسوم الثلاثة أعلاه احتياطية.
const jobs = [['pomegranate-juice-vs-arils', juiceVsArils], ['green-tea-caffeine', caffeine], ['turmeric-absorption', absorb]];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 675 } });
  await p.goto(BASE + '/foods/');
  for (const [name, html] of jobs) {
    await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const png = path.join(OUT, name + '.png');
    await p.screenshot({ path: png });
    execFileSync('python3', ['-c', `from PIL import Image;import sys;im=Image.open(sys.argv[1]).convert('RGB');im.save(sys.argv[2],'WEBP',quality=82,method=6)`, png, png.replace(/\.png$/, '.webp')]);
    fs.unlinkSync(png);
    console.log(name + '.webp');
  }
  await b.close();
})();
