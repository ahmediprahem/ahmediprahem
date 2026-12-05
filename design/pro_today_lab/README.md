# تجربة «صفحة اليوم» في زنها برو — المرحلة 9 (عرض قبل التنفيذ)

تجربة بصرية فقط: لا تغيير في `src/` ولا المنطق ولا البيانات. المعاينة الحية على لوحة Claude Design
(«زنها برو — تجربة صفحة اليوم»)، ومصادر اللوحات هنا في `canvas/`.

- الشاشة المختارة: الرئيسية/«اليوم» في admin.html (`homeGlass` في src/shell_ui.js + `wkToday`/`wkItems`/`wkAgenda` في src/work_ui.js).
- `current/`: لقطات الحالة الحالية (1440 و390) والسكربت الذي صوّرها ببيانات تجريبية محقونة.
- الاتجاهات: A «دفتر اليوم» (تحريري دافئ، Noto Naskh + Plex)، B «غرفة القياس» (احترافي دقيق، Plex + Inter) — الترشيح، C «مدار اليوم» (تعبيري، Alexandria + Plex، كحلي ونعناعي).
- محفوظ كما هو: كل عناصر الرئيسية ووظائفها، الشريط السفلي (4 عناصر)، نقطة 900px.

## المراجع التي فُحصت فعلاً (أنماط CSS الحية عبر المتصفح)
الجائزة العالمية للرواية العربية، Khufu's (MONARQ)، 29LT، Linear، Notion، Apple (الإمارات)، Duolingo (العربية)، Figma.
لم تُفحص: Grande Charte (لا مصدر مطابق على الويب)، Stripe (يحتاج إذن المتصفح)، Awwwards/CSSDA/SiteInspire/Mobbin/Refero/Godly.

## الخطوط (كلها OFL)
IBM Plex Sans Arabic (مضمّن حالياً في assets/fonts)، Alexandria (OFL-1.1، محمد جابر وJulieta Ulanovsky)، Noto Naskh Arabic، Readex Pro، Inter.

بانتظار اختيار المالك لاتجاه واحد قبل المرحلة 10.
