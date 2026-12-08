# نشر الصفحة التعريفية www.zenhapro.com

المجلد ده هو مصدر الصفحة المنشورة على Worker اسمه `zenha-pro` (ملفات ثابتة).

## النشر
```
cd landing
npx wrangler deploy
```
(من داخل مجلد `landing` فقط — ملف `.assetsignore` يمنع رفع ملفات النشر نفسها.)

## بعد النشر
- افتح https://www.zenhapro.com/robots.txt و /sitemap.xml و /img/og.jpg وتأكد إنها بتفتح.
- لو في Cloudflare «Managed robots.txt» مفعّل (Security ← Bots)، اقفله علشان ملفنا هو اللي يظهر.
- اختبر المشاركة: https://developers.facebook.com/tools/debug/ و https://search.google.com/test/rich-results

## إعداد مرة واحدة في Cloudflare
- Rules ← Redirect Rules ← قاعدة: Hostname يساوي `zenhapro.com` ← تحويل 301 إلى
  `concat("https://www.zenhapro.com", http.request.uri.path)` مع الحفاظ على query string.

## ملفات SEO
- `robots.txt` و `sitemap.xml` (حدّث `lastmod` وأضف أي صفحة جديدة).
- `img/og.jpg` صورة المشاركة 1200×630، `favicon.ico` و`img/icon-*.png` و`site.webmanifest`.
- في `index.html`: canonical و Open Graph و Twitter و JSON-LD (Organization + WebSite + SoftwareApplication).
