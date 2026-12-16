// Day 02: بيئة موقع الأخصائيين المحلية (wrangler dev بلا --remote: D1 وR2 وDurable Objects محلية، مفتاح تجربة بس).
// لو فيه خادم شغّال فعلاً على العنوان يُستخدم كما هو؛ وإلا: tests/nc-session/setup.sh ← wrangler dev ← seed.js، ويتقفل في الآخر.
// يحتاج python3 build_web.py قبله (worker/site/public). لا يلمس Cloudflare ولا أي خدمة إنتاج.
const cp = require('child_process'), path = require('path'), fs = require('fs'), { TMP } = require('./_tmp.js');
const ROOT = path.resolve(__dirname, '..');
const up = async (B) => { try { const r = await fetch(B + '/', { signal: AbortSignal.timeout(3000) }); return r.status > 0; } catch (e) { return false; } };
module.exports = async function localSite(B) {
  B = B || 'http://127.0.0.1:8798';
  if (await up(B)) return { dir: null, stop: async () => { } };
  const port = new URL(B).port || '8798', dir = path.join(TMP, 'local_site_' + port);
  fs.rmSync(dir, { recursive: true, force: true });
  cp.execFileSync('bash', [path.join(ROOT, 'tests/nc-session/setup.sh'), dir], { stdio: 'pipe' });
  const log = fs.openSync(path.join(dir, 'wrangler.log'), 'w');
  const p = cp.spawn('npx', ['-y', 'wrangler@4', 'dev', '--port', port, '--ip', '127.0.0.1'], { cwd: dir, stdio: ['ignore', log, log], detached: true, env: Object.assign({}, process.env, { WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_API_TOKEN: '' }) });
  const stop = async () => { try { process.kill(-p.pid, 'SIGTERM'); } catch (e) { } };
  for (const end = Date.now() + 180000; !(await up(B)); ) { if (Date.now() > end || p.exitCode !== null) { await stop(); throw new Error('wrangler dev لم يبدأ — شوف ' + path.join(dir, 'wrangler.log')); } await new Promise((r) => setTimeout(r, 1000)); }
  cp.execFileSync(process.execPath, ['seed.js', '.'], { cwd: dir, stdio: 'pipe', env: Object.assign({}, process.env, { WRANGLER_SEND_METRICS: 'false' }) });
  return { dir, stop };
};
