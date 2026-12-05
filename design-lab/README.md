# Color Foundation Lab — المرحلة 01: الخطوط العربية + نظام الألوان + الوضعان

مختبر تجريبي **مستقل** لاختبار الخطوط والألوان والوضع الفاتح والداكن قبل اعتماد أي شيء. لا يغيّر واجهة زنها الحالية، ولا يدخل البناء (`build_web.py`)، ولا يُنشر. الفرع: `feature/color-foundation-lab`.

## التشغيل على جهازك

```bash
git fetch origin feature/color-foundation-lab
```

```bash
git checkout feature/color-foundation-lab
```

```bash
npm run lab
```

ثم افتح: http://localhost:8090/dev/color-foundation/ (الخطوط تُحمَّل من Google Fonts فتحتاج إنترنت). بلا npm: `node design-lab/serve.js`. منفذ آخر: `PORT=9000 npm run lab`.

في المختبر:
- **الاتجاه** A / B / C، و**الوضع** فاتح / داكن. التبديل حقيقي ويغيّر كل عنصر.
- **الخط** من الستة، و**وزن العينات** (الأوزان غير الموجودة في الخط معطّلة)، و**الأرقام** 123 / ١٢٣، و**الأحجام** لكل دور.
- أربعة أقسام:
  - معاينة على المنتج: قائمة جانبية، عنوان، بطاقة عميل، السعرات، الماكروز، جدول وجبات، حقول، قائمة منسدلة، أزرار، رسائل حالة، حالة حفظ (اضغطها لترى الحالات)، ونافذة تأكيد.
  - مقارنة الخطوط، مع قياسات حية.
  - لوحة الألوان، مع نسب التباين.
  - الاتجاهات الستة معاً.
- الحالة تُحفظ في الرابط (`?dir=b&mode=dark&font=cairo…`)، فيمكن مشاركة تركيبة بعينها.

## الأوامر
| الأمر | ماذا يفعل |
|---|---|
| `npm run lab` | يشغّل المختبر محلياً (127.0.0.1 فقط، مجلد `dev/` فقط) |
| `npm run lab:build` | يولّد `dev/color-foundation/tokens.css` وتقرير التباين واللوحات من `design-lab/color/tokens.json`، ويفشل إن فشلت أي تركيبة |
| `npm run lab:shots` | يلتقط لقطات النتيجة الفعلية إلى `design-lab/previews/` ويحفظ قياسات الخطوط |
| `node tests/test_color_lab.js` | اختبار المختبر (11 فحصاً) |

## الملفات
```
design-lab/
  README.md                      هذا الملف
  build-lab.js                   مولّد التوكنات + فحص التباين (WCAG 2.x)
  capture.js                     لقطات النتيجة من المتصفح + قياسات الخطوط
  serve.js                       خادم محلي للمختبر
  references/research-notes.md   المراجع العشرة، روابطها، وما استفدناه
  references/screenshots/        20 لقطة حقيقية للمراجع
  typography/font-comparison.md  مقارنة الخطوط الستة (مقيسة) والتوصية
  typography/font-facts.json     الأوزان وأحجام الملفات من Google Fonts API
  typography/font-measurements.json  قياسات المتصفح
  color/tokens.json              مصدر الألوان الوحيد (3 اتجاهات × وضعين)
  color/palette-options.md       اللوحات الثلاث والدرجات الأولية (مولَّد)
  color/contrast-report.md       نتائج التباين لكل تركيبة (مولَّد)
  previews/                      27 لقطة للنتيجة
dev/color-foundation/
  index.html, lab.css, lab.js    صفحة المختبر (lab.css بلا أي قيمة Hex؛ كل الألوان var(--c-…))
  tokens.css                     Semantic Tokens (مولَّد)
tests/test_color_lab.js          الاختبار
```

## الأمان
- بيانات تجريبية ثابتة، بلا اتصال بقاعدة البيانات أو API، ولا حفظ حقيقي.
- لا تعديل على `src/` ولا الخطوط ولا الحسابات ولا صفحات العملاء. التعديل الوحيد خارج المختبر هو ثلاثة أوامر `lab` في `package.json`.
- الاختبار يتحقق أن «Color Foundation Lab» غير موجود في `admin.html` و`index.html` و`hissati.html` والمحطة، وأن `build_web.py` لا يشير إليه.

## نقطة التوقف
بعد هذه المرحلة لم يُختر اتجاه ولا خط، ولم يُنقل شيء إلى النظام. القرار للمالك.
