// Color Foundation Lab (تجربة على الفرع feature/color-foundation-lab): التباين، العزل عن الإنتاج، والتبديلات تعمل فعلاً
const assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const R = path.resolve(__dirname, '..'), L = path.join(R, 'dev/color-foundation'); let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  execFileSync('node', [path.join(R, 'design-lab/build-lab.js')]); const rep = fs.readFileSync(path.join(R, 'design-lab/color/contrast-report.md'), 'utf8');
  assert(!rep.includes('❌')); const m = rep.match(/الإجمالي: (\d+) \/ (\d+)/); assert(m && m[1] === m[2] && +m[2] >= 280); ok(`كل التركيبات تحقق WCAG AA (${m[1]}/${m[2]})`);
  const css = fs.readFileSync(path.join(L, 'tokens.css'), 'utf8'), T = JSON.parse(fs.readFileSync(path.join(R, 'design-lab/color/tokens.json'), 'utf8')).directions;
  for (const d of ['a', 'b', 'c']) for (const md of ['light', 'dark']) { const blk = css.split(`[data-dir="${d}"][data-mode="${md}"]{`)[1].split('}')[0]; Object.keys(T.a.light).forEach((t) => assert(blk.includes(`--c-${t}:`), d + md + t)); }
  ok('tokens.css: 3 اتجاهات × وضعين، وكل الـ Semantic Tokens موجودة في كل تركيبة');
  const lcss = fs.readFileSync(path.join(L, 'lab.css'), 'utf8'), ljs = fs.readFileSync(path.join(L, 'lab.js'), 'utf8');
  assert(!/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/.test(lcss.replace(/\/\*[\s\S]*?\*\//g, '')), 'hex في lab.css'); assert(!/#[0-9a-fA-F]{6}\b/.test(ljs), 'hex في lab.js');
  assert(!/letter-spacing:(?!\s*normal)/.test(lcss)); ok('لا قيم Hex داخل المكونات (كلها var(--c-…))، ولا letter-spacing على العربية');
  for (const f of ['admin.html', 'index.html', 'hissati.html', 'worker/relay/dist/worker.js']) if (fs.existsSync(path.join(R, f))) assert(!fs.readFileSync(path.join(R, f), 'utf8').includes('Color Foundation Lab'), f);
  assert(!/color-foundation|design-lab/.test(fs.readFileSync(path.join(R, 'build_web.py'), 'utf8'))); const pub = path.join(R, 'worker/site/public');
  if (fs.existsSync(pub)) assert(!fs.readdirSync(pub).some((x) => /dev|color/.test(x))); ok('معزول عن الإنتاج: لا يدخل البناء ولا الملفات المنشورة');
  const srv = await new Promise((res) => { const s = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(R, u.endsWith('/') ? u + 'index.html' : u); if (!f.startsWith(L) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.css') ? 'text/css' : f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => res(s)); });
  const base = `http://127.0.0.1:${srv.address().port}/dev/color-foundation/`, b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } } : {}), errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(base, { waitUntil: 'load' }); await p.waitForSelector('body[data-ready="1"]');
  const v = (t) => p.evaluate((x) => getComputedStyle(document.body).getPropertyValue(x).trim(), t), bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const seen = new Set(); for (const d of ['a', 'b', 'c']) for (const md of ['light', 'dark']) { await p.click(`[data-set="dir"][data-v="${d}"]`); await p.click(`[data-set="mode"][data-v="${md}"]`);
    assert.strictEqual((await v('--c-primary')).toUpperCase(), T[d][md].primary); seen.add(await bg()); assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.btn.primary')).backgroundColor), await p.evaluate(() => { const e = document.createElement('i'); e.style.color = getComputedStyle(document.body).getPropertyValue('--c-primary'); document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; })); }
  assert.strictEqual(seen.size, 6); ok('تبديل الاتجاه والوضع يغيّر كل العناصر فعلاً (6 خلفيات مختلفة، والزر الأساسي يتبع الـ token)');
  await p.selectOption('#font', 'tajawal'); assert(/Tajawal/.test(await v('--font'))); const dis = await p.evaluate(() => [600, 700].map((w) => document.querySelector(`#weight option[value="${w}"]`).disabled)); assert.deepStrictEqual(dis, [true, false]);
  ok('اختيار الخط يطبّقه على المختبر، والأوزان غير المتاحة معطّلة (Tajawal بلا 600)');
  await p.click('.sizes > summary'); await p.fill('#fs-title', '31'); await p.dispatchEvent('#fs-title', 'change'); assert.strictEqual(await v('--fs-title'), '31px'); ok('تغيير حجم عنوان الصفحة يحدّث المتغير --fs-title');
  await p.click('[data-set="digits"][data-v="arab"]'); assert(/[٠-٩]/.test(await p.textContent('table.data tfoot'))); await p.click('[data-set="digits"][data-v="latn"]'); assert(/2150/.test(await p.textContent('.metric'))); ok('الأرقام العربية/الإنجليزية تتبدّل في الجدول والمؤشرات');
  await p.click('[data-open-dlg]'); assert(await p.evaluate(() => document.querySelector('#dlg').open)); await p.click('[data-dlg="no"]'); assert(!(await p.evaluate(() => document.querySelector('#dlg').open))); ok('نافذة التأكيد (Dialog) تفتح وتغلق');
  for (const view of ['fonts', 'colors', 'grid']) { await p.click(`[data-set="view"][data-v="${view}"]`); await p.waitForSelector({ fonts: 'table.fcmp', colors: '[data-pal="dark"] [data-tok="primary"] code', grid: '.six .mini:nth-child(6)' }[view]); if (view === 'colors') assert(/:1/.test(await p.textContent('[data-pal="dark"] [data-tok="primary"] code'))); }
  assert.strictEqual(await p.locator('.six .mini').count(), 6); ok('الأقسام الأربعة تعمل: المعاينة، مقارنة الخطوط، اللوحة (مع النسب)، والاتجاهات الستة');
  const mp = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); mp.on('pageerror', (e) => errs.push(String(e)));
  for (const view of ['preview', 'fonts', 'colors', 'grid']) { await mp.goto(base + '?view=' + view); await mp.waitForSelector('body[data-ready="1"]'); assert.strictEqual(await mp.evaluate(() => document.documentElement.scrollWidth), 390, view); }
  ok('على الجوال 390px: لا تمرير أفقي في الأقسام الأربعة');
  assert.deepStrictEqual(errs, []); await b.close(); srv.close(); console.log('\nنجح ' + n + ' اختبارات Color Foundation Lab');
})().catch((e) => { console.error('✘', e); process.exit(1); });
