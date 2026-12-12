// ================= 2.83 Zenha Smart Transcript: القاموس الطبي والتغذوي (مسودة — لم يعتمدها المالك بعد)
// الاستعمال: (1) تلميح لخدمة التفريغ (Whisper) علشان المصطلح يتكتب صح، (2) «تصحيح مقترح» منفصل عن النص الخام، (3) توحيد الترجمة العلمية.
// القاموس مابيضيفش معلومة: بيتعرّف على مصطلح اتقال فعلاً بس. والمصطلح اللي شكله قريب ومش متأكدين منه بيتعلّم «راجعه» ومابيتغيّرش.
// المراجع (للمسميات والترجمة فقط): المعجم الطبي الموحّد — منظمة الصحة العالمية، المكتب الإقليمي لشرق المتوسط (UMD, WHO EMRO)؛
// عناوين MeSH — المكتبة الوطنية للطب الأمريكية (NLM)؛ مصطلحات Academy of Nutrition and Dietetics (eNCPT)؛ ADA Standards of Care؛ KDIGO؛ ESPEN guidelines.
// الصيغة: [الإنجليزي، العربي، الاختصار، المجال، [نطق شائع بالحروف العربية يغلط فيه التفريغ]]
var NG_SRC = 'المعجم الطبي الموحّد (WHO EMRO) • MeSH (NLM) • eNCPT (Academy of Nutrition and Dietetics) • ADA • KDIGO • ESPEN';
var NG_DOM = { cn: 'Clinical Nutrition', mnt: 'Medical Nutrition Therapy', bio: 'Biochemistry', endo: 'Endocrinology', ob: 'Obesity Management', dm: 'Diabetes', ren: 'Renal Nutrition', sp: 'Sports Nutrition', ped: 'Pediatric Nutrition', gi: 'Gastrointestinal Disorders', vm: 'Vitamins & Minerals', ph: 'Pharmacology', bc: 'Body Composition', en: 'Enteral & Parenteral Nutrition' };
var NG = [
  ['Malnutrition', 'سوء التغذية', '', 'cn', ['مال نيوتريشن', 'مالنيوتريشن']],
  ['Nutrition Assessment', 'التقييم التغذوي', '', 'cn', ['نيوتريشن اسسمنت']],
  ['Nutrition Screening', 'الفحص التغذوي', '', 'cn', ['نيوتريشن سكرينينج']],
  ['Refeeding Syndrome', 'متلازمة إعادة التغذية', '', 'cn', ['ريفيدينج سيندروم', 'ريفيدنج']],
  ['Sarcopenia', 'ساركوبينيا (ضمور العضلات المرتبط بالعمر)', '', 'cn', ['ساركوبينيا', 'سركوبينيا']],
  ['Cachexia', 'الدنف', '', 'cn', ['كاكيكسيا', 'كاشيكسيا']],
  ['Energy Requirements', 'الاحتياجات من الطاقة', '', 'cn', ['انرجي ريكوايرمنتس']],
  ['Recommended Dietary Allowance', 'المقدار الغذائي الموصى به', 'RDA', 'cn', ['ار دي ايه', 'آر دي إيه']],
  ['Medical Nutrition Therapy', 'العلاج الغذائي الطبي', 'MNT', 'mnt', ['ام ان تي', 'ميديكال نيوتريشن ثيرابي']],
  ['Nutrition Care Process', 'عملية الرعاية التغذوية', 'NCP', 'mnt', ['ان سي بي']],
  ['Nutrition Diagnosis', 'التشخيص التغذوي', '', 'mnt', ['نيوتريشن دياجنوسيس']],
  ['PES Statement', 'عبارة المشكلة والسبب والعلامات', 'PES', 'mnt', ['بي اي اس', 'بيس ستيتمنت']],
  ['DASH Diet', 'نظام داش الغذائي', 'DASH', 'mnt', ['داش دايت']],
  ['Mediterranean Diet', 'النظام الغذائي المتوسطي', '', 'mnt', ['ميديتريان دايت', 'ميديترينيان']],
  ['Ketogenic Diet', 'النظام الكيتوني', '', 'mnt', ['كيتو دايت', 'كيتوجينيك']],
  ['Low FODMAP Diet', 'نظام منخفض الفودماب', 'FODMAP', 'mnt', ['فودماب', 'لو فودماب']],
  ['Basal Metabolic Rate', 'معدل الأيض الأساسي', 'BMR', 'bio', ['بي ام ار', 'بي إم آر']],
  ['Resting Energy Expenditure', 'استهلاك الطاقة في الراحة', 'REE', 'bio', ['ار اي اي']],
  ['Total Daily Energy Expenditure', 'إجمالي استهلاك الطاقة اليومي', 'TDEE', 'bio', ['تي دي اي اي', 'تي دي إي إي']],
  ['Thermic Effect of Food', 'التأثير الحراري للطعام', 'TEF', 'bio', ['تي اي اف']],
  ['Gluconeogenesis', 'استحداث الجلوكوز', '', 'bio', ['جلوكونيوجينيسيس', 'جلوكونيو جينيسس']],
  ['Glycogen', 'الجلايكوجين', '', 'bio', ['جلايكوجين', 'جليكوجين']],
  ['Ketosis', 'الحالة الكيتونية', '', 'bio', ['كيتوسيس']],
  ['Lipolysis', 'تحلّل الدهون', '', 'bio', ['ليبوليسيس']],
  ['Amino Acids', 'الأحماض الأمينية', '', 'bio', ['امينو اسيدز', 'أمينو أسيد']],
  ['Essential Amino Acids', 'الأحماض الأمينية الأساسية', 'EAA', 'bio', ['اي اي ايه']],
  ['Leucine', 'الليوسين', '', 'bio', ['ليوسين']],
  ['Insulin Resistance', 'مقاومة الإنسولين', 'IR', 'endo', ['انسولين ريزيستانس', 'إنسولين رزيستنس']],
  ['Thyroid-Stimulating Hormone', 'الهرمون المنبّه للغدة الدرقية', 'TSH', 'endo', ['تي اس اتش', 'تي إس إتش']],
  ['Hypothyroidism', 'قصور الغدة الدرقية', '', 'endo', ['هايبوثايرويديزم']],
  ['Polycystic Ovary Syndrome', 'متلازمة تكيّس المبايض', 'PCOS', 'endo', ['بي سي او اس', 'بي سي أو إس']],
  ['Cortisol', 'الكورتيزول', '', 'endo', ['كورتيزول']],
  ['Leptin', 'اللبتين', '', 'endo', ['ليبتين']],
  ['Ghrelin', 'الجريلين', '', 'endo', ['جريلين', 'غريلين']],
  ['Body Mass Index', 'مؤشر كتلة الجسم', 'BMI', 'ob', ['بي ام اي', 'بي إم آي']],
  ['Waist Circumference', 'محيط الخصر', '', 'ob', ['ويست سيركمفرنس']],
  ['Waist-to-Hip Ratio', 'نسبة الخصر إلى الورك', 'WHR', 'ob', ['دبليو اتش ار']],
  ['Caloric Deficit', 'العجز في السعرات', '', 'ob', ['كالوريك ديفيسيت', 'كالوري ديفيسيت']],
  ['Bariatric Surgery', 'جراحة السمنة', '', 'ob', ['برياتريك', 'باريتريك']],
  ['GLP-1 Receptor Agonist', 'ناهضات مستقبلات GLP-1', 'GLP-1', 'ob', ['جي ال بي ون', 'جي إل بي 1']],
  ['Hemoglobin A1c', 'الهيموجلوبين السكري', 'HbA1c', 'dm', ['اتش بي ايه وان سي', 'إتش بي إيه وان سي', 'اتش بي ا وان سي']],
  ['Fasting Blood Glucose', 'سكر الدم الصائم', 'FBG', 'dm', ['اف بي جي']],
  ['Glycemic Index', 'المؤشر الجلايسيمي', 'GI', 'dm', ['جلايسيميك اندكس', 'جلايسيمك انديكس']],
  ['Glycemic Load', 'الحمل الجلايسيمي', 'GL', 'dm', ['جلايسيميك لود']],
  ['Carbohydrate Counting', 'حساب الكربوهيدرات', '', 'dm', ['كارب كاونتينج']],
  ['Hypoglycemia', 'نقص سكر الدم', '', 'dm', ['هايبوجلايسيميا', 'هيبوجلايسيميا']],
  ['Hyperglycemia', 'ارتفاع سكر الدم', '', 'dm', ['هايبرجلايسيميا']],
  ['Type 2 Diabetes', 'داء السكري من النوع الثاني', 'T2DM', 'dm', ['تايب تو دايابيتيس']],
  ['Prediabetes', 'مقدّمات السكري', '', 'dm', ['بري دايابيتيس']],
  ['Estimated Glomerular Filtration Rate', 'معدل الترشيح الكبيبي المُقدَّر', 'eGFR', 'ren', ['اي جي اف ار', 'إي جي إف آر']],
  ['Chronic Kidney Disease', 'مرض الكلى المزمن', 'CKD', 'ren', ['سي كي دي']],
  ['Dialysis', 'الغسيل الكلوي', '', 'ren', ['دياليسيس', 'دايلسيس']],
  ['Phosphorus', 'الفوسفور', '', 'ren', ['فوسفورس']],
  ['Potassium', 'البوتاسيوم', 'K', 'ren', ['بوتاسيوم']],
  ['Blood Urea Nitrogen', 'نيتروجين يوريا الدم', 'BUN', 'ren', ['بي يو ان']],
  ['Serum Creatinine', 'كرياتينين المصل', '', 'ren', ['كرياتينين', 'كرياتنين']],
  ['Albuminuria', 'بيلة الألبومين', '', 'ren', ['البيومينوريا']],
  ['VO2 max', 'أقصى استهلاك للأكسجين', 'VO2max', 'sp', ['في او تو ماكس', 'في أو 2 ماكس']],
  ['Glycogen Loading', 'تحميل الجلايكوجين', '', 'sp', ['كارب لودينج', 'جلايكوجين لودينج']],
  ['Muscle Protein Synthesis', 'تخليق بروتين العضلات', 'MPS', 'sp', ['ام بي اس', 'مسل بروتين سينثيسيس']],
  ['Creatine', 'الكرياتين', '', 'sp', ['كرياتين']],
  ['Electrolytes', 'الأملاح المعدنية (الإلكتروليتات)', '', 'sp', ['الكتروليتس', 'إلكتروليت']],
  ['Relative Energy Deficiency in Sport', 'نقص الطاقة النسبي في الرياضة', 'RED-S', 'sp', ['ريد اس', 'ريدز']],
  ['Growth Chart', 'منحنى النمو', '', 'ped', ['جروث تشارت']],
  ['Failure to Thrive', 'فشل النمو', 'FTT', 'ped', ['فيلير تو ثرايف']],
  ['Exclusive Breastfeeding', 'الرضاعة الطبيعية الحصرية', '', 'ped', ['اكسكلوسيف بريستفيدينج']],
  ['Complementary Feeding', 'التغذية التكميلية', '', 'ped', ['كومبليمنتري فيدينج']],
  ['Stunting', 'التقزّم', '', 'ped', ['ستانتينج']],
  ['Wasting', 'الهزال', '', 'ped', ['ويستينج']],
  ['Irritable Bowel Syndrome', 'متلازمة القولون العصبي', 'IBS', 'gi', ['اي بي اس', 'آي بي إس']],
  ['Inflammatory Bowel Disease', 'مرض الأمعاء الالتهابي', 'IBD', 'gi', ['اي بي دي']],
  ['Celiac Disease', 'الداء البطني (حساسية القمح)', '', 'gi', ['سيلياك', 'سلياك']],
  ['Gastroesophageal Reflux Disease', 'الارتجاع المعدي المريئي', 'GERD', 'gi', ['جيرد', 'جي اي ار دي']],
  ['Gut Microbiota', 'ميكروبيوتا الأمعاء', '', 'gi', ['ميكروبيوتا', 'مايكروبيوم']],
  ['Probiotics', 'البروبيوتيك', '', 'gi', ['بروبيوتيكس', 'بروبايوتك']],
  ['Prebiotics', 'البريبيوتيك', '', 'gi', ['بريبيوتيكس']],
  ['Dysphagia', 'عسر البلع', '', 'gi', ['ديسفاجيا', 'دسفاجيا']],
  ['Vitamin D', 'فيتامين د', '', 'vm', ['فيتامين دي']],
  ['Vitamin B12', 'فيتامين ب12', 'B12', 'vm', ['بي اتناشر', 'بي 12', 'بي تويلف']],
  ['Folate', 'الفولات', '', 'vm', ['فوليت', 'فولات']],
  ['Ferritin', 'الفيريتين', '', 'vm', ['فيريتين', 'فريتين']],
  ['Iron Deficiency Anemia', 'أنيميا نقص الحديد', 'IDA', 'vm', ['ايرون ديفيشنسي انيميا']],
  ['Magnesium', 'المغنيسيوم', 'Mg', 'vm', ['ماجنيسيوم', 'مغنسيوم']],
  ['Zinc', 'الزنك', 'Zn', 'vm', ['زينك']],
  ['Calcium', 'الكالسيوم', 'Ca', 'vm', ['كالسيوم']],
  ['Tolerable Upper Intake Level', 'الحد الأعلى المسموح للاستهلاك', 'UL', 'vm', ['يو ال']],
  ['Metformin', 'الميتفورمين', '', 'ph', ['ميتفورمين', 'متفورمين']],
  ['Semaglutide', 'السيماجلوتايد', '', 'ph', ['سيماجلوتايد', 'سيماجلوتيد']],
  ['Levothyroxine', 'الليفوثيروكسين', '', 'ph', ['ليفوثيروكسين']],
  ['Warfarin', 'الوارفارين', '', 'ph', ['وارفارين']],
  ['Statins', 'الستاتينات', '', 'ph', ['ستاتينز', 'ستاتين']],
  ['Proton Pump Inhibitors', 'مثبطات مضخة البروتون', 'PPI', 'ph', ['بي بي اي']],
  ['Drug-Nutrient Interaction', 'التداخل بين الدواء والمغذيات', '', 'ph', ['دراج نيوترينت انتراكشن']],
  ['Body Composition', 'تكوين الجسم', '', 'bc', ['بادي كومبوزيشن']],
  ['Fat-Free Mass', 'الكتلة الخالية من الدهون', 'FFM', 'bc', ['فات فري ماس']],
  ['Skeletal Muscle Mass', 'كتلة العضلات الهيكلية', 'SMM', 'bc', ['اس ام ام', 'سكيليتال مسل ماس']],
  ['Body Fat Percentage', 'نسبة الدهون في الجسم', 'PBF', 'bc', ['بادي فات بيرسنتج']],
  ['Visceral Fat', 'الدهون الحشوية', '', 'bc', ['فيسيرال فات']],
  ['Bioelectrical Impedance Analysis', 'تحليل المقاومة الكهربائية الحيوية', 'BIA', 'bc', ['بي اي ايه']],
  ['Dual-Energy X-ray Absorptiometry', 'قياس امتصاص الأشعة السينية ثنائي الطاقة', 'DEXA', 'bc', ['ديكسا', 'دكسا']],
  ['Phase Angle', 'زاوية الطور', '', 'bc', ['فيز انجل']],
  ['Enteral Nutrition', 'التغذية المعوية', 'EN', 'en', ['انترال نيوتريشن', 'إنترال']],
  ['Parenteral Nutrition', 'التغذية الوريدية', 'PN', 'en', ['بارنترال نيوتريشن', 'باريتيرال']],
  ['Total Parenteral Nutrition', 'التغذية الوريدية الكاملة', 'TPN', 'en', ['تي بي ان']],
  ['Nasogastric Tube', 'الأنبوب الأنفي المعدي', 'NGT', 'en', ['ان جي تي', 'ناسوجاستريك']],
  ['Percutaneous Endoscopic Gastrostomy', 'فغر المعدة بالمنظار عبر الجلد', 'PEG', 'en', ['بي اي جي']],
  ['Gastric Residual Volume', 'الحجم المتبقي في المعدة', 'GRV', 'en', ['جي ار في']]
];
// فهرس سريع: المتغيّرات المكتوبة بالعربي ⇐ المصطلح، والكلمات الإنجليزية الطويلة للتعرّف على القريب منها
function ngNorm(s) { return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().replace(/\s+/g, ' ').trim(); }
function ngLev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; var d = [], i, j; for (i = 0; i <= a.length; i++) d[i] = [i]; for (j = 1; j <= b.length; j++) d[0][j] = j; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function ngTerm(e) { return e[2] ? e[0] + ' (' + e[2] + ')' : e[0]; }
// تصحيح مقترح لسطر: يرجّع {c: النص بعد إضافة المصطلح، fix: [ما اتعرف عليه]، rev: [كلمات قريبة محتاجة مراجعة]} — النص الأصلي مابيتلمسش
function ngFix(x) {
  var t = String(x || ''), n = ngNorm(t), fix = [], rev = [], c = t;
  NG.forEach(function (e) {
    (e[4] || []).some(function (v) {
      var vn = ngNorm(v); if (vn.length < 3 || n.indexOf(vn) < 0) return false;
      var rx = new RegExp(vn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'), 'i'), plain = ngNorm(c); if (!rx.test(plain)) return false;
      if (c.indexOf(e[0]) < 0 && (!e[2] || c.indexOf(e[2]) < 0)) { c = c + ' [' + ngTerm(e) + ']'; fix.push({ v: v, en: e[0], ab: e[2], ar: e[1] }); }
      return true;
    });
  });
  (t.match(/[A-Za-z][A-Za-z\-]{5,}/g) || []).forEach(function (w) {        // كلمة إنجليزي قريبة من مصطلح بس مش هو ⇐ «راجعه» من غير تغيير
    var lw = w.toLowerCase(); NG.some(function (e) { return e[0].toLowerCase().split(/[\s\-]+/).some(function (p) { if (p.length < 6 || p === lw) return false; var d = ngLev(lw, p); if (d > 0 && d <= 2) { rev.push({ w: w, maybe: e[0] }); return true; } return false; }); });
  });
  return { c: c, fix: fix, rev: rev };
}
// المصطلحات اللي ظهرت في النص (للترجمة الموحّدة والملخص)
function ngHits(txt) { var lo = String(txt || '').toLowerCase(), n = ngNorm(txt), out = []; NG.forEach(function (e) { if (lo.indexOf(e[0].toLowerCase()) >= 0 || (e[2] && new RegExp('\\b' + e[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(txt)) || (e[4] || []).some(function (v) { return n.indexOf(ngNorm(v)) >= 0; })) out.push({ en: e[0], ar: e[1], ab: e[2] }); }); return out; }
// تلميح لـ Whisper (≤ ٤٠٠ حرف): مصطلحات قريبة من عنوان المحاضرة الأول، وبعدين العامة
function ngHint(title, lang) {
  var tl = ngNorm(title), pick = [], add = function (e) { var w = e[2] || e[0]; if (pick.indexOf(w) < 0) pick.push(w); };
  var want = { dm: /سكر|diabet|انسولين|insulin/, ren: /كل[يى]|kidney|renal|غسيل/, sp: /رياض|sport|athlet|عضل/, ped: /اطفال|طفل|pediat|رضاع/, gi: /قولون|هضم|معد|gut|ibs|gi/, ob: /سمن|وزن|obes|bariat/, en: /وريد|انبوب|enteral|parenteral|tube/, bc: /inbody|تكوين|دهون|body comp/, endo: /غد|هرمون|thyroid|pcos/ };
  Object.keys(want).forEach(function (d) { if (want[d].test(tl)) NG.forEach(function (e) { if (e[3] === d) add(e); }); });
  ['bio', 'cn', 'mnt', 'dm', 'ob', 'vm'].forEach(function (d) { NG.forEach(function (e) { if (e[3] === d) add(e); }); });
  var head = lang === 'en' ? 'Clinical nutrition lecture: ' : lang === 'ar' ? 'محاضرة تغذية علاجية فيها مصطلحات: ' : 'محاضرة تغذية علاجية بالعربي والإنجليزي: ', out = head;
  pick.some(function (w) { if (out.length + w.length + 2 > 380) return true; out += w + '، '; return false; });
  return out.replace(/،\s*$/, '.');
}
