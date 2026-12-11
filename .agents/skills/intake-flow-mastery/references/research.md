# مراجع المهارة: إزاي الكبار بيعملوا التسجيل والاستبيانات

بحث 2026-12-11. المكتوب «موثّق» اتقرا من المصدر نفسه أو من نتيجة بحث بتقتبسه. والمكتوب «معرفة عامة» محتاج تأكيد قبل ما يتنقل كحقيقة.

## 1) الشركات الكبيرة: قبل وبعد

**فيسبوك**
- في 2008 كان التسجيل بيطلب: الاسم والإيميل وكلمة السر والجنس وتاريخ الميلاد. اختبرت فيسبوك نسخة بتطلب **الاسم بس** في الأول. TechCrunch كتبت: «all you have to manage is your actual name»، وإنها هتتعمم لو التحويل زاد. *(موثّق: [TechCrunch 2008](https://techcrunch.com/2008/12/11/facebook-testing-even-simpler-sign-up-closing-the-gap-with-myspace-in-the-us/))*. نتيجة الاختبار نفسها ما اتنشرتش في المصادر اللي لقيتها.
- فورم التسجيل كان على الصفحة الرئيسية نفسها، من غير صفحة منفصلة. *(موثّق: [Baymard](https://baymard.com/blog/simplifying-sign-up))*
- **الدرس:** اطلب أقل حاجة تفتح الباب، والباقي بعد ما الشخص يدخل.

**واتساب**
- من البداية ما فيش كلمة سر ولا فورم بيانات: رقم الجوال، وكود SMS أو مكالمة، والاسم والصورة اختيارين بعدها. *(معرفة عامة، ومتسقة مع وثائق التحقق)*
- بعدين ضافوا حفظ معلومات التحقق للدخول عن طريق فيسبوك وإنستجرام علشان تتشال خطوة الكود. *(موثّق: [WhatsApp FAQ](https://faq.whatsapp.com/729321962119902/))*
- في نسخة الأعمال، التحقق من الرقم اتنقل لأول الرحلة («Phone Number First»)، وفيه أرقام متحققة مسبقاً علشان ما يحتاجش كود. *(موثّق: [Meta for Developers](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/pre-verified-numbers/))*
- **الدرس:** الهوية بأقل مجهود، وكل خطوة بتتشال لما نقدر نعرفها من غير ما نسأل.

## 2) تطبيقات ومواقع تشبهنا

**Noom**
- كويز طويل جداً: تحليل RevenueCat بيقول لحد 113 شاشة و10–15 دقيقة، وتحليلات تانية بتقول 40–50 سؤال. الأرقام مختلفة بين المصادر.
- الهدف بناء التزام قبل صفحة الدفع، وبيخسر ناس كتير في النص. *(موثّق: [RevenueCat](https://www.revenuecat.com/blog/growth/web-to-app-onboarding-funnel)، [RocketShip HQ](https://www.rocketshiphq.com/noom-quiz-paywall-funnel-replication/))*
- اختبار RevenueCat على تطبيق تاني: لما قصّروا الـ onboarding، اللي كمّلوا زادوا 8.6 نقطة، بس بدء التجربة قل 18%. يعني الطول هناك بيبيع. *(موثّق)*
- **الدرس لينا:** عميل زنها جاي بدعوة ودافعه موجود، والقرار التجاري بتاعه اتاخد مع الأخصائي. فالطول عندنا تكلفة صافية، مش وسيلة بيع.

**MyFitnessPal**
- البداية بالهدف والأسئلة الشخصية علشان تشحن الدافع قبل الأسئلة الديموغرافية المملة.
- نقد مراجعة Paddle: بعض الأسئلة فيها اختيارات أكتر من اللازم على الموبايل. *(موثّق: [Paddle Fix That Funnel](https://www.paddle.com/studios/shows/fix-that-funnel/myfitnesspal))*

**Practice Better وHealthie** (برامج أخصائيين زي زنها Pro)
- استبيانات بمنطق شرطي بيظهر ويخفي الأسئلة حسب الإجابات علشان الفورم يقصر.
- الاستبيان بيتحول لملاحظات الجلسة الأولى. *(موثّق: [Practice Better](https://practicebetter.io/blog/how-to-automate-client-intake-forms-for-your-nutrition-practice)، [Healthie](https://www.gethealthie.com/blog/automated-intake-forms-healthie))*
- ما لقيتش دراسات مستقلة عن تجربة العميل فيهم، فده كلام الشركات نفسها.

## 3) فلسفة المصممين (من كلامهم وكتبهم)

- **Luke Wroblewski** (كتاب *Web Form Design*):
  - «Gradual Engagement»: الناس يفهموا الخدمة ويحسوا قيمتها قبل التسجيل.
  - تقطيع فورم على صفحات كتير مش تدرّج حقيقي، وغالباً بيقلل الكفاءة.
  - ابعد عن الخانات الاختيارية. *(موثّق من مقتطفات كتابه وشرائحه: [LukeW PDF](https://static.lukew.com/WebForms_LukeW_101209.pdf))*
- **Caroline Jarrett** (*Forms that Work*، *Surveys that Work*):
  - «Question protocol»: قايمة بكل سؤال، وليه محتاجينه، وهنعمل بإجابته إيه، ومين يجاوب.
  - «Prune, tune, postpone, explain»: قلّم، وظبّط، وأجّل، واشرح.
  - و«What decision will you make based on these answers?»: هتاخد قرار إيه بالإجابة دي؟ *(موثّق من ملخصات شرائحها: [effortmark](https://www.effortmark.co.uk/wp-content/uploads/2020/10/achataboutformsxgov2020cjforms-201002095514.pdf))*
- **GOV.UK (فريق GDS):**
  1. اعرف ليه بتسأل كل سؤال.
  2. صمّم للحالات الأكثر شيوعاً.
  3. «One thing per page».
  
  أبحاثهم لقت التصميم البسيط ده أحسن للمستخدمين، وبالذات قليلي الثقة وعلى الموبايل. *(موثّق: [GDS user research](https://userresearch.blog.gov.uk/2015/08/13/no-more-accordions-how-to-choose-a-form-structure/)، [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages))*
- **Jakob Nielsen (NN/g):**
  - «Progressive disclosure» بيأجّل الخصائص النادرة لشاشة تانية، فيبقى البرنامج أسهل وأقل أخطاء.
  - أكتر من مستويين إخفاء «typically have low usability».
  - المعالج (Wizard) مفيد لما الخطوات منفصلة، ومزعج لما بتعتمد على بعض. *(موثّق: [NN/g 2006](https://www.nngroup.com/articles/progressive-disclosure/))*
- **Alan Cooper** (*About Face*):
  - البرامج «تستجوب» المستخدم بسلسلة أسئلة.
  - البرنامج المؤدب بيهتم بيك ويتوقع احتياجك وعنده حس سليم. *(موثّق جزئياً: [About Face excerpt](https://www.sitepoint.com/premium/books/about-face/read)، [UXmatters](https://www.uxmatters.com/mt/archives/2017/06/the-14-characteristics-of-polite-software-part-1.php))*
- **BJ Fogg (ستانفورد):**
  - B=MAP: السلوك بيحصل لما الدافع والقدرة والتنبيه يتجمعوا في نفس اللحظة.
  - لو الحاجة سهلة جداً مش محتاجة دافع كبير، كفاية تنبيه. *(موثّق: [Fogg Behavior Model](https://behaviordesign.stanford.edu/resources/fogg-behavior-model))*
- **Julie Zhuo** (فيسبوك):
  - التسلسل: القيمة الأساسية الأول، وبعدها سهولة الاستخدام، وبعدها المتعة والشكل.
  - «Diagnose with data, treat with design». *(من ملخص لحلقة Lenny's Podcast، محتاج تأكيد من النص الكامل: [Lenny's](https://www.lennysnewsletter.com/p/episode-2-julie-zhuo))*
- **Don Norman** وغيره من كتّاب `world-class-product-design` موجودين في `references/design-philosophies.md` جوه المهارة دي.

## ما لقيتش مصدر ليه (ما يتقالش كحقيقة)
- أرقام «كل خانة أقل = تحويل أعلى بنسبة كذا» المنتشرة في المدونات من غير مصدر أصلي.
- عدد أسئلة Lifesum وYazio في أول دخول.
