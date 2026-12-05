// مختبر الألوان (تجربة فقط): يقرأ design-lab/color/tokens.json ويكتب
//   dev/color-foundation/tokens.css           — Semantic Tokens لكل اتجاه × وضع + درجات أولية (Scales)
//   design-lab/color/contrast-report.md       — نتائج WCAG AA لكل تركيبة
//   design-lab/color/palette-options.md       — جداول اللوحات الثلاث
// التشغيل: node design-lab/build-lab.js   (يخرج برمز 1 إن فشلت تركيبة)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'color/tokens.json'), 'utf8'));

// ---------- لون: sRGB ⇄ OKLCH، ونسبة التباين WCAG 2.x
const hex2rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255); };
const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)), delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const lum = (h) => { const [r, g, b] = hex2rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const toOklch = (h) => { const [r, g, b] = hex2rgb(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)]; };
const fromOklch = (L, C, H) => { const A = C * Math.cos(H), B = C * Math.sin(H);
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.2914855480 * B, 3);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]; };
const inGamut = (rgb) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);
const rgb2hex = (rgb) => '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, delin(c))) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900], LS = [0.975, 0.94, 0.88, 0.8, 0.7, 0.6, 0.51, 0.43, 0.35, 0.27];
const scale = (seed) => { const [, C0, H] = toOklch(seed); return LS.map((L, i) => { let C = C0 * (i < 2 ? 0.35 : i < 4 ? 0.75 : 1); while (C > 0 && !inGamut(fromOklch(L, C, H))) C -= 0.002; return rgb2hex(fromOklch(L, C, H)); }); };

// ---------- قواعد التباين: [المقدمة, الخلفيات, الحد الأدنى, الوصف]
const TXT = ['bg', 'surface', 'surface-elevated', 'surface-muted'];
const RULES = [
  ...['text', 'text-secondary', 'text-muted'].map((f) => [f, TXT, 4.5, 'نص عادي وصغير']),
  ['link', ['bg', 'surface', 'surface-elevated'], 4.5, 'رابط'],
  ['on-primary', ['primary', 'primary-hover', 'primary-active'], 4.5, 'نص الزر الأساسي بحالاته'],
  ['on-secondary', ['secondary'], 4.5, 'نص الزر الثانوي الممتلئ'],
  ...['success', 'warning', 'danger', 'info'].map((s) => [s, [s + '-bg'], 4.5, 'نص رسالة الحالة على خلفيتها']),
  ...['success', 'warning', 'danger', 'info'].map((s) => [s, ['surface', 'surface-elevated'], 4.5, 'نص/أيقونة الحالة على السطح']),
  ['primary', ['bg', 'surface'], 3, 'حدود الزر الأساسي (عنصر رسومي)'],
  ['border-strong', ['bg', 'surface', 'surface-elevated'], 3, 'حدود حقول الإدخال'],
  ['focus', ['bg', 'surface', 'surface-elevated'], 3, 'حلقة التركيز'],
  ['accent', ['surface', 'surface-elevated'], 3, 'لون التمييز (رسومي)'],
  ...['data-protein', 'data-carbs', 'data-fat'].map((d) => [d, ['surface', 'surface-elevated'], 3, 'أشرطة الماكروز (رسومي)'])
];

const out = { css: [], rep: [], pal: [] }; let fails = 0, total = 0;
out.css.push('/* مولَّد من design-lab/color/tokens.json بواسطة design-lab/build-lab.js — لا تعدّله يدوياً. تجربة فقط، ليس جزءاً من نظام الإنتاج. */');
out.rep.push('# تقرير التباين — Color Foundation Lab', '', 'مولَّد آلياً من `design-lab/color/tokens.json` (المعادلة: WCAG 2.x relative luminance). الحد: 4.5:1 للنص العادي والصغير، و3:1 للعناصر الرسومية وحدود عناصر التحكم.', '');
out.pal.push('# خيارات اللوحات — Color Foundation Lab', '', 'ثلاثة اتجاهات أصلية، لكلٍ منها Light وDark مصمّمان كلٌ على حدة (ليس عكساً للقيم). كل لون في المختبر يُستعمل عبر Semantic Token (`--c-…`).', '');
for (const [k, d] of Object.entries(T.directions)) {
  const ps = scale(d.seeds.primary), ns = scale(d.seeds.neutral);
  out.css.push(`[data-dir="${k}"]{` + STEPS.map((s, i) => `--p-${s}:${ps[i]};--n-${s}:${ns[i]}`).join(';') + '}');
  out.pal.push(`## ${d.name} — «${d.nick}»`, '', d.about, '', 'الدرجات الأولية (OKLCH، 10 درجات):', '', '| الدرجة | ' + STEPS.join(' | ') + ' |', '|---|' + STEPS.map(() => '---').join('|') + '|', '| Primary | ' + ps.join(' | ') + ' |', '| Neutral | ' + ns.join(' | ') + ' |', '', '| Token | Light | Dark |', '|---|---|---|');
  Object.keys(d.light).forEach((t) => out.pal.push(`| \`--c-${t}\` | ${d.light[t]} | ${d.dark[t]} |`)); out.pal.push('');
  for (const mode of ['light', 'dark']) {
    const v = d[mode]; out.css.push(`[data-dir="${k}"][data-mode="${mode}"]{color-scheme:${mode};` + Object.entries(v).map(([t, h]) => `--c-${t}:${h}`).join(';') + '}');
    out.rep.push(`## ${d.name} — ${mode === 'light' ? 'Light' : 'Dark'}`, '', '| المقدمة | الخلفية | النسبة | الحد | النتيجة | الاستعمال |', '|---|---|---|---|---|---|');
    let f0 = 0, n0 = 0;
    for (const [fg, bgs, min, why] of RULES) for (const bg of bgs) { const r = ratio(v[fg], v[bg]), ok = r >= min; n0++; total++; if (!ok) { f0++; fails++; } out.rep.push(`| ${fg} ${v[fg]} | ${bg} ${v[bg]} | ${r.toFixed(2)}:1 | ${min}:1 | ${ok ? '✅' : '❌'} | ${why} |`); }
    out.rep.push('', `**${n0 - f0} / ${n0} نجحت.**`, '');
  }
}
out.rep.splice(4, 0, `**الإجمالي: ${total - fails} / ${total} تركيبة تحقق WCAG AA.**`, '');
out.css.push('/* الافتراضي إن لم يُحدَّد اتجاه/وضع */', ':root:not([data-dir]){--c-bg:#EEF1ED;--c-text:#1B2620}');
fs.mkdirSync(path.join(ROOT, 'dev/color-foundation'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dev/color-foundation/tokens.css'), out.css.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'color/contrast-report.md'), out.rep.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'color/palette-options.md'), out.pal.join('\n') + '\n');
console.log(`التباين: ${total - fails}/${total} تحقق WCAG AA`); if (fails) { out.rep.filter((l) => l.includes('❌')).forEach((l) => console.log(l)); process.exit(1); }
