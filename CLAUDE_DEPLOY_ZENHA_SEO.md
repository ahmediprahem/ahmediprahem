# نشر موقع زنها Pro التسويقي فقط

أذن المالك بنشر النسخة المختبرة فقط. لم يُنفّذ النشر عند كتابة هذا الملف بسبب عدم اكتمال تسجيل الدخول إلى GitHub Actions. هذا الملف خارج مجلد النشر.

- المستودع `ahmediprahem/ahmediprahem` والفرع `seo/zenha-growth` والطلب [10](https://github.com/ahmediprahem/ahmediprahem/pull/10) يبقى Draft من دون دمج.
- مرجع الملفات المختبرة `10663d50f7643f204a57e31cd3f074432cc76882`. يُسمح بوجود التزام التوثيق اللاحق إذا لم تتغير ملفات الإصدار والاختبار وسير العمل.
- الهدف أصول `landing/` وحدها على Worker القائم `zenha-pro` للموقع www.zenhapro.com وzenhapro.com. لا تنشر من جذر المستودع ولا من فرع التطبيق أو الفرع الأساسي. لا تعدّل DNS أو الإعدادات أو التوجيهات أو أسرار الحساب. لا تفعّل التتبع ولا ترفع معاينات الأسعار. لا ترسل IndexNow ضمن هذا الأمر.

## قبل التنفيذ

استخدم نسخة عمل نظيفة مع صلاحية النشر الموجودة. لا تطلب أسرارًا في المحادثة. راجع آخر تشغيل ناجح وتأكد من عدم وجود نشر آخر أو نسخة أحدث قد تتجاوزها. احفظ معرّف الإصدار الحي قبل النشر لتتمكن من التراجع. معرّف التشغيل السابق رقم 15 كان `88ac5e4a-9e90-423e-9532-e251b6347951`، تحقق من مطابقته ولا تفترض ذلك. إذا كانت النسخة المطلوبة منشورة بالفعل، تحقّق منها دون إعادة النشر.

شغّل في Bash من جذر نسخة العمل المؤقتة. توقف عند أي فشل.

```bash
set -euo pipefail
repo=ahmediprahem/ahmediprahem
branch=seo/zenha-growth
tested=10663d50f7643f204a57e31cd3f074432cc76882
git fetch origin "$branch"
head_sha=$(git rev-parse FETCH_HEAD)
git merge-base --is-ancestor "$tested" "$head_sha"
git diff --exit-code "$tested" "$head_sha" -- landing tools .github/workflows
git switch --detach "$head_sha"
test -z "$(git status --porcelain)"
for builder in articles supplements guides bmi calorie_table llms_txt
do
  python3 "tools/build_${builder}.py" --no-pdf
done
git diff --exit-code "$tested" -- landing
test -z "$(git status --porcelain -- landing)"
python3 tools/seo_check.py
python3 tools/seo_release_check.py
node tools/seo_consent_test.cjs
python3 tools/seo_gtm_audit.py
test "$(gh api "repos/$repo/git/ref/heads/$branch" --jq .object.sha)" = "$head_sha"
```

## النشر مرة واحدة

راجع `.github/workflows/deploy-landing.yml` قبل التشغيل. يستخدم السر الموجود في GitHub ويشغّل Wrangler داخل landing. يتضمن مسح كاش النطاق كاملًا، وقد يؤثر على نطاقات فرعية. إذا لم تكن مخوّلًا لمسح كاش النطاق بالكامل، استخدم مسار Wrangler المباشر أدناه دون المسح الشامل. لا تنفّذ المسارين معًا.

```bash
gh workflow run deploy-landing.yml --repo "$repo" --ref "$branch"
gh run list --repo "$repo" --workflow deploy-landing.yml --branch "$branch" --event workflow_dispatch --commit "$head_sha" --limit 3
```

انتظر ظهور التشغيل المطابق للوقت والفرع والالتزام، ثم تابع حالته بأمر `gh run watch RUN_ID --repo "$repo" --exit-status`. إذا تعذّر رصد التشغيل تحقّق من سجل Actions قبل أي محاولة أخرى.

عند توفر صلاحية Cloudflare المباشرة فقط، يمكن بدلًا من تشغيل GitHub Actions استخدام `(cd landing && npx wrangler@4.172.1 deploy)` من نسخة نظيفة مطابقة للمرجع بعد فحص الملفات المستثناة وتأكيد أن النطاقين مربوطان مسبقًا. في هذا المسار استخدم `git ls-remote origin "refs/heads/$branch"` للتحقق من الرأس إذا تعذر gh. لا توافق على تعديل نطاق أو إنشاء Worker أو تغيير إعداد إنتاج. لا تستخدم ملف المعاينة. إذا لم توجد صلاحية لأي مسار، توقّف وأبلغ المالك.

## التحقق والتراجع

1. تحقّق من استجابة 200 للرئيسية و /dietitian-software/ و /calories/ و /robots.txt و /sitemap.xml و /llms.txt و /marketing-analytics.js وملف مفتاح IndexNow. افحص صفحة مفقودة برمز 404. تأكد من 33 رابطًا في الخريطة ومن canonical وغياب noindex عن صفحات التسويق القابلة للفهرسة.
2. تحقّق من زر التجربة ومقارنة الباقات ورابط الاستفسار، وغياب جدول الأسعار الداخلي. تحقّق أن approved=false وأن الزيارة دون موافقة لا تحمّل أدوات التتبع الجديدة. لا تسجل حسابًا ولا تنفّذ دفعًا أو تغيّر التطبيق.
3. إذا وقع عطل حرج بسبب النشر، أعد إصدار Worker التسويقي السابق الموثّق قبل التشغيل من Cloudflare ثم كرّر التحقق. لا تُجرِ رجوعًا أعمى عند فشل خطوة المسح أو الاختبار. افحص أولًا أي إصدار أصبح حيًا.
4. أبلغ المالك بالنتيجة الفعلية ووقت النشر ورابط التشغيل أو رقم الإصدار والبصمة والاختبارات وموانع التنفيذ. أي دفع لاحق إلى الفرع الأساسي يشمل landing قد يعيد النسخة القديمة ما دام الطلب غير مدموج.
