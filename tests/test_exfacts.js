// 2.06 حقائق free-exercise-db لتصنيف «زنها» (مؤقت بقرار المالك): مطابقة محافظة بالاسم، وتطغى على تقدير القواعد في المستوى والمكان فقط
const assert = require('assert'), { match } = require('../worker/relay/tools/exfacts_fedb.js'), Z = require('../worker/relay/exzen.json');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✔ ' + name); };
const F = [{ name: 'Leg Extensions', level: 'beginner', force: 'push', mechanic: 'isolation', equipment: 'machine' }, { name: 'Reverse Barbell Curl', level: 'beginner', force: 'pull', mechanic: 'isolation', equipment: 'barbell' },
  { name: 'Triceps Stretch', level: 'beginner', force: 'static', mechanic: null, equipment: null }, { name: 'Leverage Chest Press', level: 'beginner', force: 'push', mechanic: 'compound', equipment: 'machine' }, { name: 'Pullups', level: 'beginner', force: 'pull', mechanic: 'compound', equipment: 'body only' }, { name: 'Glute Kickback', level: 'beginner', force: 'push', mechanic: 'isolation', equipment: 'body only' }];
const R = (xid, name_en) => ({ xid, name_en });
t('المطابقة بالاسم نفسه بعد التطبيع (الجمع والشرطة)، والقريب بكلمات محايدة فقط', () => {
  const m = match(F, [R(1, 'Leg Extension'), R(2, 'Triceps stretch left'), R(3, 'Leverage Machine Chest Press')]);
  assert.strictEqual(m[1].how, 'exact'); assert.strictEqual(m[1].l, 'beg'); assert.strictEqual(m[1].eq, 'machine'); assert.strictEqual(m[2].how, 'near'); assert.strictEqual(m[3].how, 'near');
});
t('لا مطابقة حين يختلف معنى الحركة (wrist curl ≠ curl، ومساعدة الجهاز ≠ العقلة، والجهاز ≠ وزن الجسم)', () => {
  const m = match(F, [R(4, 'Barbell Reverse Wrist Curl'), R(5, 'Pull Ups on Machine'), R(6, 'Glute Kickback (Machine)')]);
  assert.deepStrictEqual(Object.keys(m), []);
});
t('exzen: الحقائق تُطبَّق وتُذكر في أسباب المستوى، ولا تجعل التمرين «معتمداً»', () => {
  const o = Z.x[441]; assert.strictEqual(o.l, 'adv'); assert.deepStrictEqual(o.p, ['gym']); assert.strictEqual(o.fx, 1); assert.strictEqual(o.fo, 'push'); assert.strictEqual(o.v, 0); assert.ok(o.f.some((x) => /free-exercise-db/.test(x)));
  const e = Z.x[369]; assert.ok(!e.p.includes('home')); assert.ok(e.e.includes('machines'));
  assert.ok(!Z.x[48].fx, 'غير المطابق يبقى بتقدير القواعد');
});
t('لا صور ولا نصوص شرح من free-exercise-db في الملف المولَّد', () => {
  const s = JSON.stringify(require('../worker/relay/exfacts.json')); assert.ok(!/images|instructions|\.jpg/.test(s));
});
console.log('\nنجح ' + n + ' اختبارات حقائق free-exercise-db 2.06');
