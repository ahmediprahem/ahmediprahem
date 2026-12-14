// تجربة محلية بس: مفتاح تجارب مؤقت + رخص تجربة للإيميلات الوهمية، علشان البرنامج يفتح من غير أي مفتاح حقيقي.
// node seed.js <مجلد الاختبار>  (بعد ما wrangler dev يشتغل مرة ويعمل قاعدة D1 المحلية)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { webcrypto: C } = require('crypto');
const PW = 'Test-pass-12345', D = process.argv[2] || '.', b64u = (b) => Buffer.from(b).toString('base64url');
(async () => {
  const k = await C.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await C.subtle.exportKey('jwk', k.publicKey); pub.key_ops = ['verify'];
  const ix = path.join(D, 'public', 'index.html'); fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/window\.TRIAL_PUB=[^;]*;/, 'window.TRIAL_PUB=' + JSON.stringify(pub) + ';'));
  const t = Math.floor(Date.now() / 1000), sql = ['CREATE TABLE IF NOT EXISTS specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)', 'CREATE TABLE IF NOT EXISTS spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))', 'CREATE TABLE IF NOT EXISTS spauth (email TEXT PRIMARY KEY, h TEXT NOT NULL, salt TEXT NOT NULL, created INTEGER, updated INTEGER)', 'CREATE TABLE IF NOT EXISTS sptry (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)', 'DELETE FROM sptry'];
  for (const em of ['host@x.com', 'mona@x.com', 'karim@x.com', 'salma@x.com', 'omar@x.com']) {
    const n = em.split('@')[0], pl = { v: 1, t: 'em', u: 'em:' + em, em, n, iat: t, exp: t + 14 * 86400, trial: 1 }, p = b64u(JSON.stringify(pl));
    const lic = p + '.' + b64u(await C.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privateKey, Buffer.from(p)));
    const h = b64u(await C.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from('zenha-acct-v1:' + em), iterations: 310000 }, await C.subtle.importKey('raw', Buffer.from(PW), 'PBKDF2', false, ['deriveBits']), 256)), salt = 'testsalt';
    sql.push("INSERT OR REPLACE INTO spauth (email, h, salt, created, updated) VALUES ('" + em + "', '" + b64u(await C.subtle.digest('SHA-256', Buffer.from(salt + '|' + h))) + "', '" + salt + "', " + t + ', ' + t + ')');
    sql.push("INSERT OR REPLACE INTO specialists (email, name, exp, status, lic, created, updated, updated_by, note, devmax) VALUES ('" + em + "', '" + n + "', " + pl.exp + ", 'trial', '" + lic + "', " + t + ", " + t + ", 'test', '', 0)");
  }
  fs.writeFileSync(path.join(D, 'seed0.sql'), sql[0] + ';\n'); execFileSync('npx', ['wrangler', 'd1', 'execute', 'zenha_admin_preview', '--local', '--file', 'seed0.sql'], { cwd: D, stdio: 'ignore' });      // الجدول الأول عشان ALTER تشتغل في قاعدة جديدة
  for (const c of ['ALTER TABLE specialists ADD COLUMN wa TEXT', 'ALTER TABLE specialists ADD COLUMN prof TEXT']) { try { execFileSync('npx', ['wrangler', 'd1', 'execute', 'zenha_admin_preview', '--local', '--command', c], { cwd: D, stdio: 'ignore' }); } catch (e) { /* موجود */ } }
  sql.push(fs.readFileSync(path.join(__dirname, 'grams.sql'), 'utf8').replace(/;\s*$/, ''));      // 3.03: جدول أغذية الجرامات (فاضي في الاختبار)
  sql.push("UPDATE specialists SET wa = '201000000000', prof = '{\"t\":\"د.\",\"sex\":\"أنثى\",\"test\":1}' WHERE updated_by = 'test'");      // من غير شاشة «ملفك» في الاختبار
  fs.writeFileSync(path.join(D, 'seed.sql'), sql.join(';\n') + ';\n');
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'zenha_admin_preview', '--local', '--file', 'seed.sql'], { cwd: D, stdio: 'inherit' });
  console.log('seeded');
})();
