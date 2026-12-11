// 2.77 صفحة تحميل «زنها» العامة على موقع «زنها Pro» (login.zenhapro.com/zenha/): بتتنسخ للبناء، عربي RTL، فيها لينك التطبيق وخطوات أندرويد وآيفون، ومن غير سكربتات
const fs = require('fs'), path = require('path'), assert = require('assert'), cp = require('child_process');
const R = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
cp.execSync('python3 build_web.py', { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
const src = R('worker/site/static/zenha/index.html'), pub = R('worker/site/public/zenha/index.html');
assert.strictEqual(src, pub, 'البناء بينسخها لـ public');
assert(/<html lang="ar" dir="rtl">/.test(src) && /href="https:\/\/app\.zenhapro\.com\/"/.test(src) && /أندرويد/.test(src) && /آيفون/.test(src) && /إضافة إلى الشاشة الرئيسية/.test(src));
assert(!/<script/i.test(src), 'مفيش سكربتات'); assert(/prefers-color-scheme:dark/.test(src) && /name="viewport"/.test(src));
assert(/zdlCopy/.test(R('src/checkin_ui.js')) && /\/zenha\//.test(R('index.html')), 'زرار نسخ اللينك في دعوة «زنها»');
console.log('نجح 4 اختبارات صفحة تحميل زنها');
