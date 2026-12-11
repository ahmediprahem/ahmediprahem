// 2.77 (طلب المالك): تصميم «الإبداع والسوشيال» يروح «التثقيف» بدوسة — الشرائح (لحد ٤) بتتحط صور في المنشور، والأخصائي يختار «لعملائي» (فوراً) أو «رشّحه للكل» (مراجعة الإدارة)
const assert = require('assert'), path = require('path'), linked = require('./hx_link_helper');
const LIB = path.resolve(__dirname, '../worker/site/static/social/lib.json');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d: p, close } = await linked('socfeed', errs);
  await p.route('**/social/lib.json', (r) => r.fulfill({ path: LIB, contentType: 'application/json' }));
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop'); await p.click('#kx .kxapp[data-v="lib"]');
  await p.click('#soc .socgrid .socopen'); await p.waitForSelector('#socov:not([hidden]) [data-a="socUse"]'); await p.click('#socov [data-a="socUse"]'); await p.waitForSelector('#soced #sedcv');
  await p.click('#soced .sedexp'); await p.waitForSelector('#sedmenu [data-v="feed"]'); assert(/انشر في «التثقيف»/.test(await p.textContent('#sedmenu [data-v="feed"]')));
  await p.click('#sedmenu [data-v="feed"]'); await p.waitForSelector('#soced', { state: 'detached' }); await p.waitForSelector('.toast:has-text("التثقيف")');
  assert.strictEqual(await p.evaluate(() => DPApp.S.view), 'feed'); ok('«📣 انشر في التثقيف» في قائمة التصدير: بيقفل المحرر ويفتح «التثقيف»');
  const comp = await p.$('.fdcomp');
  if (comp) {
    const th = await p.locator('.fdth img').count(); assert(th >= 1 && th <= 4, 'الشرائح صور في المنشور: ' + th);
    const opts = await p.$$eval('#fd_scope option', (o) => o.map((x) => x.textContent)); assert(/لعملائي — يظهر فوراً/.test(opts[0]) && /رشّحه للكل/.test(opts[1]), opts.join('|'));
    ok('المنشور جاهز بالصور (' + th + ')، والجمهور: «لعملائي — يظهر فوراً» أو «رشّحه للكل» (بمراجعة الإدارة)');
  } else assert.fail('المؤلف مش ظاهر مع إن المحطة متوصلة');
  await p.selectOption('#fd_scope', 'mine'); await p.click('[data-a="fdPost"]'); await p.waitForSelector('.fdpost .fdimgs img', { timeout: 15000 }); ok('«لعملائي»: اتنشر فوراً بالصور');
  assert.deepStrictEqual(errs, []); await close(); console.log('\nنجح ' + n + ' اختباراً');
})().catch((e) => { console.log('✘', String(e).slice(0, 1100)); process.exit(1); });
