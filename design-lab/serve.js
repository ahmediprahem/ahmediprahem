// تشغيل المختبر محلياً: node design-lab/serve.js  (أو npm run lab) ثم افتح الرابط المطبوع.
// يقدّم مجلد dev/ فقط، على 127.0.0.1 (جهازك وحده). المنفذ الافتراضي 8090، ويتغيّر بـ PORT=xxxx.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), DEV = path.join(ROOT, 'dev'), PORT = +process.env.PORT || 8090;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(302, { Location: '/dev/color-foundation/' }); return r.end(); }
  const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(DEV) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('Not found'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log(`Color Foundation Lab: http://localhost:${PORT}/dev/color-foundation/\n(Ctrl+C للإيقاف — الخطوط تُحمَّل من Google Fonts فتحتاج اتصالاً بالإنترنت)`));
