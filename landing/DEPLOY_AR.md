# نشر الصفحة التعريفية www.zenhapro.com

المجلد ده هو مصدر الصفحة المنشورة على Worker اسمه `zenha-pro` (ملفات ثابتة).

## النشر التلقائي
أي تعديل داخل `landing/` يُرفع على الفرع الرئيسي يُنشر تلقائياً عبر GitHub Actions (`.github/workflows/deploy-landing.yml`)، بشرط وجود السر `CLOUDFLARE_API_TOKEN` في إعدادات المستودع.

## النشر اليدوي (بديل)
```
cd landing
npx wrangler deploy
```
(من داخل مجلد `landing` فقط — ملف `.assetsignore` يمنع رفع ملفات النشر نفسها.)

## بعد النشر
- افتح https://www.zenhapro.com/robots.txt و /sitemap.xml و /img/og.jpg وتأكد إنها بتفتح.
- لو في Cloudflare «Managed robots.txt» مفعّل (Security ← Bots)، اقفله علشان ملفنا هو اللي يظهر.
- اختبر المشاركة: https://developers.facebook.com/tools/debug/ و https://search.google.com/test/rich-results

## إعداد Cloudflare (اتعمل 2026-12-08)
- Redirect Rule: `zenhapro.com` ← 301 إلى `https://www.zenhapro.com` مع المسار والـ query string.
- الدومينين `www.zenhapro.com` و`zenhapro.com` مثبّتين كـ Custom Domains في `wrangler.toml`.

## ملفات SEO
- `robots.txt` و `sitemap.xml` (حدّث `lastmod` وأضف أي صفحة جديدة).
- `llms.txt` ملخص الموقع لأدوات الذكاء الاصطناعي: بعد إضافة أي صفحة للـ sitemap شغّل `python3 tools/build_llms_txt.py`.
- اللوجو: كلمة «زنها» في اللوجو مرسومة كـ path (مش نص) علشان جوجل ما يقراش «زنهازٮها». لو اتغيّر اللوجو، حافظ على كده.
- `img/og.jpg` صورة المشاركة 1200×630، `favicon.ico` و`img/icon-*.png` و`site.webmanifest`.
- في `index.html`: canonical و Open Graph و Twitter و JSON-LD (Organization + WebSite + SoftwareApplication).
