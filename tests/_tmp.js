// مساعد الاختبارات: مجلد مؤقت محمول (بدل /tmp الثابت) وتحويل المسارات إلى روابط file:// صحيحة على كل الأنظمة.
const os = require('os'), path = require('path'), fs = require('fs'), url = require('url');
const TMP = path.join(os.tmpdir(), 'hessa-tests'); fs.mkdirSync(TMP, { recursive: true });
for (const f of ['nc_do.mjs', 'nc_ses.mjs']) { const src = path.join(__dirname, '..', 'worker', 'site', f); if (fs.existsSync(src)) fs.copyFileSync(src, path.join(TMP, f)); }      // 2.72: index.mjs بيستورد الغرفة وجلستها من نفس المجلد
module.exports = { TMP, fileUrl: (p) => url.pathToFileURL(p).href, PY: process.platform === 'win32' ? 'python' : 'python3' };
