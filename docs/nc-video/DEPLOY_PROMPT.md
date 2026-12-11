# برومبت نشر 2.71 لأي أداة تانية

انسخ النص اللي في الصندوق كما هو، والصقه في الأداة (Claude Code أو Codex أو غيرهم). الأداة لازم يكون معاها صلاحية على GitHub للمستودع (`gh` متسجّل دخوله).

```text
إنت هتنشر الإصدار 2.71 من «زنها برو» (ميزة الفيديو المؤقت في «نيوترشن كوفي») على بيئة المعاينة. ماتعملش أي تعديل على الكود.

المستودع: ahmediprahem/ahmediprahem
الفرع: claude/nutrition-coffee (لازم يكون فيه الكوميت 119d65e، وده كود 2.71 كله. اللي بعده ملفات توثيق واختبار بس)
أمر النشر: .github/workflows/deploy-hessanu.yml (workflow_dispatch، والمدخلات: ref = SHA الكوميت، وtarget = preview أو both أو production)

قواعد مايتكسرش منها أي حاجة:
1. انشر على المعاينة بس (target=preview). الأساسي (production أو both) ممنوع إلا لو المالك كتب لك صراحة «انشر على الأساسي» في نفس المحادثة.
2. ممنوع تنشر admin.html أو تنشر على Worker اسمه hissati. ممنوع تلمس www.zenhapro.com.
3. ممنوع تطبع أو تكتب أي مفتاح أو توكن. التوكن موجود في سر المستودع HESSANU_CF_TOKEN.
4. ماتعدّلش الكود ولا wrangler.toml علشان «تعدّي» خطأ. لو حصل خطأ، وقّف وبلّغ.

الخطوات:
1. اتأكد إن الكوميت موجود:
   git fetch origin claude/nutrition-coffee && git merge-base --is-ancestor 119d65e origin/claude/nutrition-coffee && echo ok
   SHA=$(git rev-parse origin/claude/nutrition-coffee)
2. شغّل النشر على المعاينة:
   gh api -X POST repos/ahmediprahem/ahmediprahem/actions/workflows/deploy-hessanu.yml/dispatches -f ref=claude/nutrition-coffee -f "inputs[ref]=$SHA" -f 'inputs[target]=preview'
3. هات رقم التشغيل وتابعه لحد ما يخلص:
   gh run list -R ahmediprahem/ahmediprahem --workflow deploy-hessanu.yml -L 1 --json databaseId,status,headSha
   gh run watch <ID> -R ahmediprahem/ahmediprahem --exit-status
4. لو فشل بالرسالة دي:
   "A request to the Cloudflare API (/accounts/…/r2/buckets/zenha-nc-temp-preview) failed. Authentication error [code: 10000]"
   يبقى التوكن لسه مالوش صلاحية R2. وقّف وقول للمالك يعمل كده:
   dash.cloudflare.com ← My Profile ← API Tokens ← التوكن المستخدم في HESSANU_CF_TOKEN ← Edit ← Add more ← Account ← Workers R2 Storage ← Edit ← Continue to summary ← Update token
   (قيمة التوكن مش بتتغير، فمش محتاج تعديل في GitHub.) وبعدين ارجع للخطوة 2.
   أي خطأ تاني: انقل آخر 40 سطر من اللوج (gh run view <ID> --log-failed) من غير أسرار، ووقّف.
5. لو نجح، اتأكد من المعاينة:
   curl -s https://hessanu-preview.ah6171317.workers.dev/nc/app.js | grep -c nvUpStart      ← لازم 1 أو أكتر
   curl -sI https://hessanu-preview.ah6171317.workers.dev/ | grep -i permissions-policy      ← لازم يكون فيه display-capture=(self)
   واتأكد إن اللوج فيه «التجريبي يعرض النسخة الجديدة».
6. (اختياري، بس لو الخطوة 2 نجحت، يعني التوكن بقى عنده صلاحية R2) قاعدة الحذف بعد يوم جوه R2 للحاويتين.
   ده محتاج wrangler بالتوكن نفسه. لو مش متاح عندك، سيبها: الـWorker فيه كنس كل ساعة بيعمل نفس الشغل.
   npx -y wrangler@4 r2 bucket lifecycle add zenha-nc-temp-preview del-1d --expire-days 1 --abort-multipart-days 1 --force
   npx -y wrangler@4 r2 bucket lifecycle add zenha-nc-temp del-1d --expire-days 1 --abort-multipart-days 1 --force
7. بلّغ المالك بالنتيجة، وقوله يجرب على https://hessanu-preview.ah6171317.workers.dev من موبايلين:
   - غرفة ← «الفيديو» ← «ارفع فيديو مؤقت» ← «اختار ملف» (MP4).
   - التاني يتفرج مع بعض.
   - «فصل هنا» و«لقطة للسبورة» و«سجّل محاضرة».
   - «إنهاء» الغرفة، والفيديو المفروض يتمسح.
   - ادخل كضيف وتأكد إنه بيتفرج ومايقدرش يرفع.
8. ماتنشرش على الأساسي إلا بعد ما المالك يقول صراحة «انشر على الأساسي». ساعتها نفس الخطوة 2 بـ target=production، وبعدين اتأكد:
   curl -s https://hessanu.ah6171317.workers.dev/nc/app.js | grep -c nvUpStart
   وقول للمالك يفتح login.zenhapro.com/#nc ويتأكد إن «ارفع فيديو مؤقت» ظاهر.

الرجوع لـ 2.70 لو حصلت مشكلة بعد النشر (بإذن المالك بس لو على الأساسي):
   نفس أمر النشر بـ inputs[ref]=4dc0f5a وinputs[target]=preview (أو production).
   ملاحظة: 2.70 مافيهاش ربط R2، فأي فيديو مؤقت مرفوع هيفضل في الحاوية. امسحه من لوحة R2، ولو الصلاحية موجودة، الكنس هيرجع يشتغل لما 2.71 تتنشر تاني.

المرجع الكامل: docs/nc-video/STATUS.md و docs/nc-video/PLAN.md في نفس الفرع.
```
