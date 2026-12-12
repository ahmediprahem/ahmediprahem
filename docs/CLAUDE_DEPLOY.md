# تعليمات Claude Code

اعمل داخل ahmediprahem/ahmediprahem. استبدل مسار الحصص القديم بالتعديلات الموجودة في feature/zenha-exchange-v4 في بيئة اختبار محلية أولًا. اقرأ CLAUDE.md وdocs/EXCHANGE_V4.md وdocs/MIGRATION.md وdocs/ROLLBACK.md. لا تستبدل التطبيق بملف المعاينة المستقل.

ابدأ بشجرة نظيفة. تحقّق من أن النقطة cadd2d207b2bb1a4955e9dc1083353a89c3fc5e4 ضمن تاريخ الفرع، وقارن أي تغييرات أحدث على فرع التشغيل. اتبع الأوامر التالية في مجلد عمل مستقل. أوقف التنفيذ عند أي خطأ.

```bash
set -e
git fetch origin feature/zenha-exchange-v4
git worktree add -b integration/zenha-exchange-v4 ../zenha-v4-test origin/feature/zenha-exchange-v4
cd ../zenha-v4-test
git merge-base --is-ancestor cadd2d207b2bb1a4955e9dc1083353a89c3fc5e4 HEAD
git apply --check exchange-v4.patch
git apply exchange-v4.patch
git diff --check
node catalog/review.js
npm run test:exchange
node tests/test_exchange_v4.js
node tests/test_exchange_v4_host.js
node tests/simulate_exchange_v4.js
python3 build_web.py
node tests/e2e_exchange_full.js
```

جهّز تبعيات المشروع وChromium وفق تعليمات المستودع عند الحاجة. أضف اختبار Playwright خاصًا ببدء توزيع حر جديد بعد الفحص، وتغيير عدد الوجبات والتسمية والمساعد بردود محاكية وتأكيد الحفظ وإعادة الفتح. اختبر العرض بعرض ٣٩٠ و١٤٤٠ بكسل. اختبر التوزيع المحدّد وخطة قديمة ومسار الجرامات. تأكد من أن العميل لا يرى محفظة الأخصائي أو بدائل الأيام الحرة. تحقق من الفرق بين السعرات الاسمية والمستهدف. لا تتجاوز اختبارات فاشلة. لا تستخدم بيانات عملاء حقيقية أو خدمات مدفوعة.

لا تفعّل كتالوج المراجعة أو تغيّر معرفات الأصناف. سجّل التعديلات في فرع الدمج محليًا بعد فحص git diff. ارفع تقريرًا ولقطات شاشة ومعرّف الكوميت وخطة الرجوع. انتظر إذنًا مستقلاً قبل الدمج والنشر. عند صدور إذن النشر الصريح فقط تحقق من الفرع المعتمد وآخر إصدار واسم Worker وهو hessanu للموقع login.zenhapro.com، وأعد البناء والاختبارات، ثم نفّذ من worker/site الأمر npx wrangler@4 deploy وفق تعليمات المستودع الحالية. لا تنشر admin.html ولا تغيّر الموقع التسويقي أو أي Worker آخر. افحص إصدار الموقع وتسجيل الدخول وفتح خطة حصص بعد النشر. عند فشل التحقق أوقف الترقية واتبع خطة الرجوع.
