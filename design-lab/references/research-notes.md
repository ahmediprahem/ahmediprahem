# ملاحظات البحث البصري — Color Foundation Lab

تاريخ الزيارة: 2026-12-05. كل المراجع فُتحت فعلاً بمتصفح Chromium (Playwright) عبر الشبكة، وأعادت HTTP 200، ولكل مرجع لقطتان حقيقيتان: أعلى الصفحة (`…png`) وبعد التمرير (`…-2.png`) في `screenshots/`. لم يتعذّر أي مرجع. الغرض فهم خصائص الخطوط ونظم الألوان، لا نسخ تصميم أي موقع؛ لم نستعمل أي أصل (صورة/خط/كود) من هذه المواقع غير الخطوط المرخّصة OFL من Google Fonts.

## الخطوط العربية

| المرجع | الرابط | اللقطات | ما استفدناه |
|---|---|---|---|
| IBM Plex Sans Arabic | https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic | `fonts-ibm-plex-sans-arabic.png`، `-2.png` | خط ثابت (Static) بسبعة أوزان 100–700 (لا محور متغيّر): كل وزن ملف مستقل، فتحميل 300–700 = 10 ملفات (عربي + لاتيني). |
| Noto Sans Arabic | https://fonts.google.com/specimen/Noto+Sans+Arabic | `fonts-noto-sans-arabic.png`، `-2.png` | خط متغيّر بمحوري الوزن (100–900) **والعرض Width** (ظاهر في لوحة المحاور). ملف واحد لكل الأوزان لكنه الأكبر بين المتغيّرات. |
| Readex Pro | https://fonts.google.com/specimen/Readex+Pro | `fonts-readex-pro.png`، `-2.png` | متغيّر بالوزن (يبدأ من 200 في Google Fonts) ومحور «Hyper Expansion». هندسي واسع. |
| Alexandria | https://fonts.google.com/specimen/Alexandria | `fonts-alexandria.png`، `-2.png` | متغيّر 100–900، هندسي بارتفاع حروف كبير — قوي للعناوين، ويستعمله «زنها» حالياً للعناوين. |
| Tajawal | https://fonts.google.com/specimen/Tajawal | `fonts-tajawal.png`، `-2.png` | ثابت بأوزان 200، 300، 400، 500، 700، 800، 900 — **لا يوجد 600** (تأكّد بطلب API). |
| Cairo | https://fonts.google.com/specimen/Cairo | `fonts-cairo.png`، `-2.png` | متغيّر 200–1000 مع محور «Slant». مضغوط نسبياً ومألوف في الواجهات العربية. |
| Rasm — رسم | https://rasm.ink/ | `rasm-ink.png`، `-2.png` | فهرس خطوط عربية يعرض كل خط بالنص نفسه وسطر أرقام `0123456789` بجانبه. أخذنا الفكرة المنهجية: **مقارنة الخطوط بالنص نفسه + سطر أرقام في البطاقة نفسها**. |

## نظم الألوان

| المرجع | الرابط | اللقطات | ما استفدناه |
|---|---|---|---|
| Radix Colors | https://www.radix-ui.com/colors | `radix-colors.png`، `-2.png` | سلّم من 12 درجة لكل لون، ولكل درجة دور محدد (خلفيات، عناصر تفاعلية، حدود، ألوان صلبة، نص). طبّقنا الفكرة: **سلّم درجات أولية لكل اتجاه** (10 درجات OKLCH)، ثم **Semantic Tokens** تختار منه حسب الدور، بدل لون واحد لكل الاستعمالات. |
| Material Design 3 — Color roles | https://m3.material.io/styles/color/roles | `material3-color-roles.png`، `-2.png` | الأدوار المتقابلة (primary / on-primary) ومستويات الأسطح (surface containers). أخذنا: `on-primary` و`on-secondary` كتوكنات مستقلة تُختبر مقابل لونها، وأسطح بثلاثة مستويات (surface، surface-elevated، surface-muted). |
| WebAIM Contrast Checker | https://webaim.org/resources/contrastchecker/ | `webaim-contrast-checker.png`، `-2.png` | معادلة WCAG 2.x (relative luminance) والحدود: 4.5:1 للنص العادي، 3:1 للنص الكبير ولمكونات الواجهة والعناصر الرسومية. طبّقنا المعادلة نفسها آلياً في `design-lab/build-lab.js` على كل تركيبة. |

## ما لم نفعله عمداً
- لم ننسخ تخطيطاً أو ألواناً من أي مرجع؛ الاتجاهات الثلاثة أصلية ومبنية على موضوع زنها (تغذية، عيادة، أرقام).
- تجنّبنا قوالب شائعة في التصميم المولَّد: خلفية كريمية مع تيراكوتا، وأخضر حمضي على أسود.
