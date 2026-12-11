// ================= الملف الطبي للعميل (يُدمج داخل app.js عند /*MEDUI*/) — تبويب «🩺 الملف الطبي» في ملف العميل (النظامين)
// الزيارات والقياسات (وزن، خصر، ورك، دهون، عضل، ضغط) ← منحنيات التقدم (ومعها أوزان «زنها») ← التحاليل بنطاقاتها حسب الجنس وتنبيهاتها،
// وربطها بالحالات الصحية (واقتراح إضافة الحالة) ← تقرير تقدّم شهري مطبوع للعميل، وملخص يُرسل إلى «زنها».
// البيانات في c.med = { visits: [...], labs: [...] } داخل سجل العميل، فتدخل النسخ الاحتياطية والمزامنة تلقائياً.
var MQ = [['w', 'الوزن', 'كجم'], ['waist', 'الخصر', 'سم'], ['hip', 'الورك', 'سم'], ['bf', 'الدهون', '%'], ['mm', 'الكتلة العضلية', 'كجم'], ['bps', 'الضغط الانقباضي', 'ملم زئبق'], ['bpd', 'الضغط الانبساطي', 'ملم زئبق']];
// 1.42: الدليل المرجعي من المالك (Merck/ABIM، ADA، ATA 2026، IOC REDs 2023، ASMBS/BOMSS، KDIGO 2024، ESPEN 2022/2024).
// كل تحليل: [المفتاح، الاسم، الوحدة، التقييم(القيمة، الجنس، العميل) ← [مستوى، نص، محايد؟]، النطاق المرجعي، الفئة، الأهمية]
// المستوى: 0 ضمن المرجع، 1 حدّي (برتقالي)، 2 خارج المرجع (أحمر). «محايد» = لا حد موحد في المراجع فيُعرض الرقم واتجاهه بلا لون.
var LAB_F = function (s) { return s === 'أنثى'; };
var LAB_R = function (v, lo, hi, tl, th) { return lo != null && v < lo ? [2, tl || 'منخفض'] : hi != null && v > hi ? [2, th || 'مرتفع'] : [0, 'ضمن المرجع']; };
var LAB = [
  ['fbg', 'سكر الدم الصائم', 'ملغ/دل', function (v) { return v >= 126 ? [2, 'مرتفع (مستوى السكري)'] : v >= 100 ? [1, 'ما قبل السكري'] : v < 70 ? [2, 'منخفض'] : [0, 'طبيعي']; }, '70–99 • ما قبل السكري 100–125 • السكري ≥126', 'sugar', 'يقيس التنظيم الفوري للسكر. ارتفاعه إلى ما قبل السكري أو السكري يوجّه الخطة إلى ضبط كمية الكربوهيدرات وتوزيعها ورفع الألياف، واستهداف خسارة نحو 7% من الوزن مع 150 دقيقة نشاط أسبوعياً.'],
  ['hba1c', 'الهيموجلوبين السكري HbA1c', '%', function (v) { return v >= 6.5 ? [2, 'مرتفع (مستوى السكري)'] : v >= 5.7 ? [1, 'ما قبل السكري'] : [0, 'طبيعي']; }, '4.0–5.6 • ما قبل السكري 5.7–6.4 • السكري ≥6.5', 'sugar', 'يعكس متوسط السكر خلال نحو 3 أشهر، فيقيس أثر الالتزام بالخطة على المدى الطويل. ارتفاعه يوجّه إلى ضبط الكربوهيدرات وتوزيعها وخسارة الوزن.'],
  ['ins', 'الأنسولين الصائم', 'ميكرووحدة/مل', function (v) { return v >= 20 ? [2, 'مرتفع'] : v > 11 ? [1, 'أعلى من النطاق الضيق'] : [0, 'طبيعي']; }, 'أقل من 20 (النطاق الضيق 8–11)', 'sugar', 'يرصد مقاومة الأنسولين المبكرة قبل ارتفاع السكر. انخفاضه مع سكر طبيعي يشير إلى حساسية جيدة. يُستخدم مع HOMA-IR لمتابعة التحسن مع الحمية ونزول الوزن.'],
  ['tc', 'الكوليسترول الكلي', 'ملغ/دل', function (v) { return v >= 240 ? [2, 'مرتفع'] : v >= 200 ? [1, 'حدّي'] : [0, 'مرغوب']; }, 'المرغوب أقل من 200 • حدّي 200–239 • مرتفع ≥240', 'lipid', 'جزء من ملف الدهون. أهداف الدهون لمرضى الخطورة القلبية تختلف عن المدى العام.'],
  ['ldl', 'الكوليسترول الضار LDL', 'ملغ/دل', function (v) { return v >= 160 ? [2, 'مرتفع'] : v >= 130 ? [1, 'حدّي'] : v >= 100 ? [1, 'قريب من الأمثل'] : [0, 'أمثل']; }, 'الأمثل أقل من 100 • 100–129 قريب • 130–159 حدّي • ≥160 مرتفع', 'lipid', 'ارتفاعه يوجّه الحمية إلى تقليل الدهون المشبعة والمتحولة ورفع الألياف (الشوفان والبقوليات).'],
  ['hdl', 'الكوليسترول النافع HDL', 'ملغ/دل', function (v, s) { return v < (LAB_F(s) ? 50 : 40) ? [2, 'منخفض'] : [0, 'مناسب']; }, 'رجال أكثر من 40 • نساء أكثر من 50', 'lipid', 'انخفاضه يرفع الخطر القلبي. يتحسن بالنشاط البدني والدهون غير المشبعة (زيت الزيتون، المكسرات، السمك).'],
  ['tg', 'الدهون الثلاثية', 'ملغ/دل', function (v) { return v >= 200 ? [2, 'مرتفعة'] : v >= 150 ? [1, 'حدّية'] : [0, 'مناسبة']; }, 'أقل من 150 • حدّية 150–199 • مرتفعة ≥200', 'lipid', 'ارتفاعها يوجّه الحمية إلى خفض السكريات والوزن.'],
  ['alt', 'إنزيم الكبد ALT', 'وحدة/ل', function (v, s) { return v > (LAB_F(s) ? 35 : 40) ? [2, 'مرتفع'] : [0, 'طبيعي']; }, '10–40 (النساء 10–35)', 'liver', 'ارتفاعه لدى السمنة يشير غالباً إلى الكبد الدهني، فتُتجنب الحميات القاسية سريعة النزول ويُعتمد خفض تدريجي مستدام.'],
  ['ast', 'إنزيم الكبد AST', 'وحدة/ل', function (v) { return v > 40 ? [2, 'مرتفع'] : [0, 'طبيعي']; }, '10–40', 'liver', 'يُفسَّر مع ALT وGGT لتقييم الكبد الدهني المصاحب للسمنة.'],
  ['ggt', 'إنزيم الكبد GGT', 'وحدة/ل', function (v, s) { return LAB_R(v, null, LAB_F(s) ? 40 : 50); }, 'نساء 8–40 • رجال 9–50', 'liver', 'يكمّل ALT وAST في تقييم الكبد الدهني. ارتفاعه يدعم الخفض التدريجي للوزن.'],
  ['tsh', 'هرمون الغدة TSH', 'ملي وحدة/ل', function (v, s, c) { var lt4 = c && (c.conditions || []).indexOf('خمول الغدة') >= 0; return v > 4.0 ? [2, 'مرتفع (خمول محتمل)'] : v < 0.4 ? [2, 'منخفض (نشاط محتمل)'] : lt4 && v > 2.5 ? [1, 'أعلى من هدف ما قبل الحمل للمعالَجة (2.5)'] : [0, 'طبيعي']; }, '0.4–4.0 • المعالَجة بالليفوثيروكسين قبل الحمل أقل من 2.5', 'thy', 'يستبعد قصور الغدة الذي يترافق مع زيادة الوزن والإرهاق. عند بدء العلاج تُعدَّل توقعات سرعة النزول ويُراقب بعد 6–8 أسابيع.'],
  ['ft4', 'الثيروكسين الحر Free T4', 'نانوغرام/دل', function (v) { return LAB_R(v, 0.8, 1.8); }, '0.8–1.8', 'thy', 'يُقرأ مع TSH لتأكيد وظيفة الغدة.'],
  ['ft3', 'Free T3', 'بيكوغرام/مل', function (v) { return LAB_R(v, 2.3, 4.2); }, '2.3–4.2', 'thy', 'اضطرابه دون دواء مفسِّر من مؤشرات نقص الطاقة النسبي لدى الرياضيين (REDs).'],
  ['testo', 'التستوستيرون الكلي', 'نانوغرام/دل', function (v, s) { return LAB_F(s) ? LAB_R(v, 18, 54) : LAB_R(v, 291, 1100); }, 'رجال 291–1100 • نساء 18–54', 'thy', 'يُراقب التغير الفردي لدى الرياضيين. لا يُفسَّر مع أدوية الهرمونات الجنسية.'],
  ['ftesto', 'التستوستيرون الحر', 'بيكوغرام/مل', function (v, s) { return LAB_F(s) ? [0, 'لا مرجع للنساء في الدليل', 1] : LAB_R(v, 70, 300); }, 'رجال 70–300', 'thy', 'مؤشر مكمّل للتستوستيرون الكلي في متابعة الرياضيين.'],
  ['cort', 'الكورتيزول الصباحي', 'ميكروغرام/دل', function (v) { return LAB_R(v, 5, 25); }, '5–25', 'thy', 'ارتفاعه فوق المرجع أو الحد الفردي مؤشر إنذار لنقص الطاقة النسبي (REDs). الحل الغذائي برفع السعرات والكربوهيدرات حول التمرين.'],
  ['hscrp', 'بروتين hs-CRP', 'ملغ/ل', function (v) { return v > 3 ? [2, 'خطر قلبي مرتفع'] : v >= 1 ? [1, 'خطر متوسط'] : [0, 'منخفض']; }, 'أقل من 1 • متوسط 1–3 • مرتفع أكثر من 3', 'infl', 'يقيس الالتهاب المرتبط بالخطر القلبي الوعائي.'],
  ['crp', 'بروتين CRP القياسي', 'ملغ/ل', function (v) { return v > 20 ? [2, 'مرتفع (يشوّه المغذيات الدقيقة)'] : v > 8 ? [2, 'مرتفع'] : [0, 'طبيعي']; }, '8 أو أقل • أكثر من 20 يؤثر على المغذيات الدقيقة', 'infl', 'يُطلب مع أي فحص للمغذيات الدقيقة. فوق 20 تهبط قراءات الحديد والزنك والسيلينيوم وفيتامينات A وC وD والألبومين بإعادة التوزيع، فلا يُستدل بهبوطها وحده على نقص.'],
  ['hb', 'الهيموجلوبين', 'غ/دل', function (v, s) { return LAB_F(s) ? LAB_R(v, 12, 16, 'منخفض (فقر دم)') : LAB_R(v, 14, 18, 'منخفض (فقر دم)'); }, 'رجال 14–18 • نساء 12–16 (الرياضيون: رجال ≥13، نساء ≥12)', 'blood', 'يكشف فقر الدم. هبوطه المزمن أو المفاجئ لدى الرياضيين مؤشر في أداة IOC REDs.'],
  ['mcv', 'متوسط حجم الكرية MCV', 'فيمتولتر', function (v) { return LAB_R(v, 80, 100, 'منخفض (كريات صغيرة)', 'مرتفع (كريات كبيرة)'); }, '80–100', 'blood', 'يميّز نوع فقر الدم: صغر الكريات مع نقص الحديد، وكِبرها مع نقص B12 أو الفولات.'],
  ['ferritin', 'الفيريتين', 'نانوغرام/مل', function (v, s, c) { if (v < 24) return [2, 'منخفض']; if (v > (LAB_F(s) ? 307 : 336)) return [2, 'مرتفع (يُقرأ مع CRP)']; if (c && c.kind === 'athlete' && v <= 35) return [1, 'دون هدف الرياضيين (35)']; if (v < 30) return [1, 'دون حد القلق (30)']; return [0, 'طبيعي']; }, 'نساء 24–307 • رجال 24–336 • الرياضيون أكثر من 35 • القلق أقل من 30', 'blood', 'مخزون الحديد. يُقرأ مع CRP لأنه يرتفع مع الالتهاب. انخفاضه يستدعي رفع الحديد الغذائي مع فيتامين C وفصله عن الكالسيوم والشاي والقهوة.'],
  ['tsat', 'تشبع الترانسفيرين TSAT', '%', function (v) { return LAB_R(v, 20, 50); }, '20–50', 'blood', 'يكمّل الفيريتين في تقييم كفاية الحديد قبل الحمل وفي أمراض الكلى.'],
  ['tibc', 'سعة ربط الحديد TIBC', 'ميكروغرام/دل', function (v) { return LAB_R(v, 250, 310); }, '250–310', 'blood', 'يستكمل تقييم مخزون الحديد مع الفيريتين وTSAT.'],
  ['vitd', 'فيتامين د 25-OH', 'نانوغرام/مل', function (v) { return v < 20 ? [2, 'نقص'] : v < 30 ? [1, 'عدم كفاية'] : v > 100 ? [2, 'مرتفع'] : [0, 'كافٍ']; }, '30–60 (أو 30–100) • عدم كفاية 20–29 • نقص أقل من 20', 'vit', 'نقصه شائع جداً في السمنة. ضبطه مع الكالسيوم يدعم القوة العضلية ويقي من الكسور الإجهادية لدى الرياضيين.'],
  ['b12', 'فيتامين B12', 'بيكوغرام/مل', function (v) { return v < 200 ? [2, 'نقص'] : v < 400 ? [1, 'دون الأمثل'] : [0, 'طبيعي']; }, '200–900 • دون 400 أقل من الأمثل', 'vit', 'يُطلب مع الفولات حتى لا يُخفي حمض الفوليك أنيميا B12. يُستكمل بـ Active B12 وMMA في القراءات الرمادية (200–500).'],
  ['holotc', 'فيتامين B12 النشط', 'بيكومول/ل', function (v) { return LAB_R(v, 25.1, 165); }, '25.1–165', 'vit', 'يمثل نحو 30% من B12 الدائر، ويكشف النقص المبكر لدى النباتيين ومستخدمي الميتفورمين.'],
  ['mma', 'حمض الميثيل مالونيك MMA', 'ميكرومول/ل', function (v) { return v > 0.4 ? [2, 'مرتفع (نقص B12 وظيفي)'] : [0, 'طبيعي']; }, '0.40 أو أقل', 'vit', 'يؤكد نقص B12 الخلوي. القصور الكلوي والجفاف يرفعانه بشكل مستقل، فيُراجع eGFR.'],
  ['fol', 'فولات المصل', 'نانوغرام/مل', function (v) { return LAB_R(v, 1.8, null, 'منخفض'); }, '1.8–9.0 (مراجع أخرى 3.0–17.0)', 'vit', 'يتأثر بالوجبات الأخيرة، فيُفضَّل فولات كريات الدم الحمراء قبل الحمل.'],
  ['rbcfol', 'فولات كريات الدم الحمراء', 'نانوغرام/مل', function (v) { return LAB_R(v, 150, 450); }, '150–450', 'vit', 'أدق من فولات المصل. كفايته ضرورية قبل الإخصاب لنمو الأنبوب العصبي.'],
  ['b1', 'فيتامين B1 (الثيامين)', 'نانومول/ل', function () { return [0, 'النطاق يختلف حسب طريقة الفحص', 1]; }, 'يختلف حسب المختبر (ثيامين ثنائي الفوسفات بالدم الكامل)', 'vit', 'بعد جراحات السمنة يُبدأ العلاج فوراً عند القيء المستمر أو الأعراض العصبية دون انتظار النتيجة، ولا يُعطى الجلوكوز قبله.'],
  ['vita', 'فيتامين A (الريتينول)', 'ميكروغرام/دل', function (v) { return LAB_R(v, 20, 80); }, '20–80', 'vit', 'يُتابع دورياً بعد تحويل مسار البنكرياس (BPD/DS) وعند الأعراض بعد تحويل المسار.'],
  ['inr', 'INR (لتقييم فيتامين K)', '', function (v) { return v > 1.4 ? [2, 'يستدعي تعويض فيتامين K'] : [0, 'طبيعي']; }, '1.4 أو أقل', 'vit', 'يُطلب عند النزف أو سوء الامتصاص المزمن بعد جراحات السمنة.'],
  ['zn', 'الزنك', 'ميكروغرام/دل', function (v) { return LAB_R(v, 75, 140); }, '75–140', 'min', 'ينخفض في السمنة وبعد جراحاتها. الإفراط في مكملاته يسبب نقص النحاس (النسبة 8–15 ملغ زنك لكل 1 ملغ نحاس).'],
  ['cu', 'النحاس', 'ميكروغرام/دل', function (v) { return LAB_R(v, 100, 200); }, '100–200', 'min', 'فحص سنوي بعد تحويل المسار وBPD/DS. يتأثر بالالتهاب.'],
  ['ca', 'الكالسيوم المصحح', 'ملغ/دل', function (v) { return LAB_R(v, 8.6, 10.2); }, '8.6–10.2', 'min', 'قد يبقى طبيعياً بسحبه من العظام، فيُقرأ مع PTH وفيتامين د.'],
  ['mg', 'المغنيسيوم', 'ملغ/دل', function (v) { return LAB_R(v, 1.5, 2.0); }, '1.5–2.0', 'min', 'من المعادن التي يوصي إجماع ألعاب القوى بمراقبتها لدى الرياضيين.'],
  ['k', 'البوتاسيوم', 'ملمول/ل', function (v) { return LAB_R(v, 3.5, 5.0); }, '3.5–5.0', 'min', 'يحدد الحاجة لتعديل المصادر الغذائية الغنية بالبوتاسيوم في أمراض الكلى.'],
  ['phos', 'الفوسفور', 'ملغ/دل', function (v) { return LAB_R(v, 3.0, 4.5); }, '3.0–4.5', 'min', 'في أمراض الكلى: تقليل الأغذية فائقة المعالجة والمضافات الفوسفاتية دون الإضرار بالبروتين.'],
  ['hco3', 'البيكربونات', 'ملمول/ل', function (v) { return LAB_R(v, 22, 28); }, '22–28', 'min', 'انخفاضها يدل على الحماض الأيضي الذي تفيد معه الحمية الغنية بالنباتات.'],
  ['pth', 'هرمون الجار درقية iPTH', 'بيكوغرام/مل', function (v) { return LAB_R(v, 10, 65); }, '10–65 (مرضى الغسيل: 130–585)', 'min', 'ارتفاعه مع كالسيوم طبيعي يكشف فرط جارات درقية ثانوياً لنقص فيتامين د أو الكالسيوم.'],
  ['uic', 'اليود في البول', 'ميكروغرام/ل', function (v) { return v < 100 ? [1, 'منخفض'] : [0, 'كافٍ']; }, 'دون 100 يرتبط بانخفاض الأداء المعرفي للأطفال', 'min', 'قبل الحمل: يعزّز التوصية بالأسماك البحرية والألبان والبيض والملح المدعّم باليود.'],
  ['creat', 'الكرياتينين', 'ملغ/دل', function (v, s) { return v > (LAB_F(s) ? 1.04 : 1.35) ? [2, 'مرتفع'] : [0, 'طبيعي']; }, 'نساء حتى 1.04 • رجال حتى 1.35', 'kid', 'يُستخدم لحساب eGFR. الكتلة العضلية العالية ترفعه دون مرض كلوي.'],
  ['egfr', 'معدل الترشيح الكبيبي eGFR', 'مل/دقيقة/1.73م²', function (v) { return v >= 90 ? [0, 'G1 طبيعي'] : v >= 60 ? [1, 'G2 منخفض قليلاً'] : v >= 45 ? [2, 'G3a'] : v >= 30 ? [2, 'G3b'] : v >= 15 ? [2, 'G4'] : [2, 'G5']; }, '90 أو أكثر • G2 60–89 • G3a 45–59 • G3b 30–44 • G4 15–29 • G5 أقل من 15', 'kid', 'يحدد مرحلة مرض الكلى وتوقيت تقنين البروتين إلى 0.8 غ/كغ/يوم في G3–G5. الكتلة العضلية العالية تخفضه ظاهرياً.'],
  ['uacr', 'الألبومين/الكرياتينين بالبول uACR', 'ملغ/غ', function (v) { return v > 300 ? [2, 'A3'] : v >= 30 ? [1, 'A2'] : [0, 'A1 طبيعي']; }, 'A1 أقل من 30 • A2 30–300 • A3 أكثر من 300', 'kid', 'يُقرأ مع eGFR لتقدير خطر تدهور الكلى، ويوجّه ضبط الصوديوم والغذاء النباتي.'],
  ['ua', 'حمض اليوريك', 'ملغ/دل', function (v, s) { return v > (LAB_F(s) ? 6 : 7) ? [2, 'مرتفع'] : [0, 'طبيعي']; }, 'رجال 3.4–7.0 • نساء 2.4–6.0', 'kid', 'يرصد القابلية للنقرس والحصوات، فتُعدَّل مصادر البيورين والسوائل عند نزول الوزن.'],
  ['alb', 'الألبومين', 'غ/دل', function (v) { return LAB_R(v, 3.5, 5.5); }, '3.5–5.5', 'nut', 'بروتين ناقل يتأثر بالالتهاب وتخفيف السوائل، وليس مؤشراً معزولاً لنقص البروتين.'],
  ['preal', 'ما قبل الألبومين', 'ملغ/دل', function (v) { return LAB_R(v, 16, 30); }, '16–30', 'nut', 'يعكس تغيرات الإمداد البروتيني والطاقي الحديثة عند غياب الالتهاب الحاد، ويُقرأ مع CRP.'],
  ['ck', 'كرياتين كيناز CK', 'وحدة/ل', function (v, s) { return LAB_F(s) ? LAB_R(v, 30, 135) : LAB_R(v, 55, 170); }, 'نساء 30–135 • رجال 55–170', 'mus', 'يُفسَّر مقارنةً بحمل التدريب لتقييم التلف العضلي. لا حدود خاصة بالرياضيين.']
];
var LAB_CAT = [['sugar', 'السكر ومقاومة الأنسولين', 'drop'], ['lipid', 'الدهون', 'pulse'], ['liver', 'الكبد', 'flask'], ['thy', 'الغدة والهرمونات', 'zap'], ['infl', 'الالتهاب', 'flame'], ['blood', 'الدم والحديد', 'droplets'], ['vit', 'الفيتامينات', 'pill'], ['min', 'المعادن والأملاح', 'tube'], ['kid', 'الكلى', 'steth'], ['nut', 'البروتين والحالة التغذوية', 'apple'], ['mus', 'العضلات', 'bicep']];
var LABK = {}; LAB.forEach(function (x) { LABK[x[0]] = x; });
var MED_ADVICE = { hba1c: 'ركّز على الكربوهيدرات منخفضة المؤشر الجلايسيمي وتوزيعها على الوجبات', fbg: 'وزّع الكربوهيدرات وراجع العشاء والسناك الليلي', tc: 'قلّل الدهون المشبعة وزِد الألياف الذائبة', ldl: 'قلّل الدهون المشبعة والمتحولة وزِد الشوفان والبقوليات', hdl: 'زِد النشاط البدني والدهون غير المشبعة (زيت الزيتون، المكسرات، السمك)', tg: 'قلّل السكريات البسيطة والعصائر', vitd: 'أضف مصادر فيتامين د وراجع الحاجة لمكمل مع الطبيب', hb: 'زِد مصادر الحديد مع فيتامين ج وأبعد الشاي عن الوجبات', ferritin: 'زِد مصادر الحديد الهيمي وفيتامين ج', b12: 'تأكد من مصادر B12 (لحوم، بيض، ألبان) وراجع الطبيب', tsh: 'راجع الطبيب لضبط الغدة قبل تعديل السعرات كثيراً', creat: 'راجع كمية البروتين والصوديوم مع الطبيب', egfr: 'راجع كمية البروتين والبوتاسيوم والفوسفور مع الطبيب', alt: 'قلّل السكريات والدهون وراقب الوزن (كبد دهني محتمل)', ast: 'قلّل السكريات والدهون وراقب الوزن', ua: 'قلّل اللحوم الحمراء والأحشاء والمشروبات المحلاة' };
function medOf(c) { c.med = c.med || { visits: [], labs: [] }; c.med.visits = c.med.visits || []; c.med.labs = c.med.labs || []; return c.med; }
function medToday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function medNum(v) { v = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x6F0; }).replace('٫', '.').replace(',', '.').trim(); return v === '' || isNaN(+v) ? null : +v; }
// سلسلة قيمة عبر الزمن: من الزيارات، ومعها أوزان «زنها» للوزن
function medSeries(c, k) {
  var pts = medOf(c).visits.filter(function (v) { return v[k] != null; }).map(function (v) { return { t: Date.parse(v.d), v: v[k], src: 'v' }; });
  if (k === 'w' && c.hx && c.hx.weights) c.hx.weights.forEach(function (x) { if (!pts.some(function (p) { return Math.abs(p.t - x[0]) < 86400000; })) pts.push({ t: x[0], v: x[1], src: 'h' }); });
  return pts.sort(function (a, b) { return a.t - b.t; });
}
function medChart(pts, label, unit, color) {                         // منحنى SVG بسيط بلا مكتبات (يُطبع ويظهر في التقرير)
  if (pts.length < 2) return '';
  var W = 520, H = 170, L = 40, R = 12, T = 14, B = 26, ys = pts.map(function (p) { return p.v; }), mn = Math.min.apply(null, ys), mx = Math.max.apply(null, ys), pad = Math.max(0.5, (mx - mn) * 0.15); mn -= pad; mx += pad;
  var t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1, X = function (t) { return L + (t1 === t0 ? (W - L - R) / 2 : (t - t0) / (t1 - t0) * (W - L - R)); }, Y = function (v) { return T + (mx - v) / (mx - mn) * (H - T - B); };
  var grid = [mn, (mn + mx) / 2, mx].map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#99a3c2" stroke-opacity=".3"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#7d88a8">' + v.toFixed(1) + '</text>'; }).join('');
  var dl = function (t) { var d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); }, lbl = [pts[0], pts[pts.length - 1]].map(function (p, i) { return '<text x="' + X(p.t).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (i ? 'end' : 'start') + '" font-size="11" fill="#7d88a8">' + dl(p.t) + '</text>'; }).join('');
  var line = pts.map(function (p) { return X(p.t).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join(' '), dots = pts.map(function (p) { return '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="' + (p.src === 'h' ? 2.5 : 3.5) + '" fill="' + (p.src === 'h' ? '#9dbbff' : color) + '"/>'; }).join('');
  var dv = ys[ys.length - 1] - ys[0];
  return '<figure class="medch"><figcaption><b>' + label + '</b> <span>' + ys[ys.length - 1] + ' ' + unit + ' (' + (dv > 0 ? '+' : '') + (Math.round(dv * 10) / 10) + ')</span></figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="منحنى ' + label + '">' + grid + '<polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>' + dots + lbl + '</svg></figure>';
}
// تقييم التحاليل والتنبيهات (مرتبطة بحالات العميل)
function medLabFlag(c, k, v) { var d = LABK[k]; return d && v != null ? d[3](v, c.sex, c) : null; }
function medLatestLabs(c) { var out = {}; medOf(c).labs.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (p) { Object.keys(p.v || {}).forEach(function (k) { if (p.v[k] != null) { out[k] = out[k] ? { prev: out[k].v, v: p.v[k], d: p.d } : { v: p.v[k], d: p.d }; } }); }); return out; }
function medAlerts(c) {
  var L = medLatestLabs(c), cond = c.conditions || [], out = [], has = function (n) { return cond.indexOf(n) >= 0; }, DM = 'سكري النوع الثاني', IR = 'مقاومة الإنسولين / ما قبل السكري', HT = 'خمول الغدة';
  Object.keys(L).forEach(function (k) { var f = medLabFlag(c, k, L[k].v); if (f && f[0] && !f[2]) out.push({ lvl: f[0], k: k, t: LABK[k][1] + ': ' + L[k].v + ' ' + LABK[k][2] + ' — ' + f[1] + '. ' + (MED_ADVICE[k] || '') }); });
  var a1 = L.hba1c && L.hba1c.v, fg = L.fbg && L.fbg.v, tsh = L.tsh && L.tsh.v;
  if (has(DM) && a1 >= 7) out.unshift({ lvl: 2, t: 'السكري غير منضبط (التراكمي ' + a1 + '% والهدف أقل من 7%): راجع توزيع الكربوهيدرات وتواصل مع الطبيب المعالج.' });
  if (!has(DM) && (a1 >= 6.5 || fg >= 126)) out.unshift({ lvl: 2, add: DM, t: 'التحاليل في مستوى السكري ولا توجد «' + DM + '» في حالاته.' });
  else if (!has(DM) && !has(IR) && ((a1 >= 5.7 && a1 < 6.5) || (fg >= 100 && fg < 126))) out.unshift({ lvl: 1, add: IR, t: 'التحاليل في مستوى ما قبل السكري ولا توجد «' + IR + '» في حالاته.' });
  if (!has(HT) && tsh > 4.0) out.unshift({ lvl: 1, add: HT, t: 'TSH مرتفع (' + tsh + ') ولا توجد «' + HT + '» في حالاته — يُؤكَّد مع الطبيب.' });
  var vs = medOf(c).visits, lv = vs[vs.length - 1];
  if (lv && lv.bps != null && lv.bpd != null && (lv.bps >= 140 || lv.bpd >= 90)) out.push({ lvl: 2, t: 'ضغط الدم ' + lv.bps + '/' + lv.bpd + ' مرتفع: قلّل الصوديوم (الأطعمة المصنّعة والمخللات) وزِد الخضار والفواكه، ويُراجَع الطبيب.' });
  else if (lv && lv.bps != null && (lv.bps >= 130 || lv.bpd >= 80)) out.push({ lvl: 1, t: 'ضغط الدم ' + lv.bps + '/' + lv.bpd + ' أعلى من المثالي: راقب الصوديوم.' });
  if (lv && lv.waist != null && lv.waist >= (c.sex === 'أنثى' ? 88 : 102)) out.push({ lvl: 1, t: 'محيط الخصر ' + lv.waist + ' سم أعلى من الحد (' + (c.sex === 'أنثى' ? 88 : 102) + ') — مؤشر على دهون البطن.' });
  return out;
}
// ---------- 2.01 الملف الطبي بأقسام «زنها» (البند 3 من docs/todo_199_AR.md): الوزن، قياسات الجسم، InBody، الفحوصات — لكل قسم ＋ للإضافة،
// ويُدمج فيه ما سجّله العميل في «زنها» (c.hx.meas، c.hx.inb، c.hx.labs) معلَّماً «من زنها». الإضافات تُحفظ في c.med.visits بعلامة mf (لا تظهر في «الزيارات»)
// والفحوصات في c.med.labs كما كانت، والفحص غير الموجود يُسجَّل قياساً مضافاً في c.mxDefs (مثل «＋ قياس جديد» في «نظرة عامة»).
var MF_B = [['waist', 'الخصر', 'سم'], ['chest', 'الصدر', 'سم'], ['hip', 'الأرداف', 'سم'], ['arm', 'الذراع', 'سم'], ['thigh', 'الفخذ', 'سم']];
var MF_I = [['w', 'الوزن', 'كجم', 20, 400], ['bf', 'نسبة الدهون', '%', 2, 70], ['mm', 'الكتلة العضلية', 'كجم', 5, 150], ['water', 'ماء الجسم', '%', 20, 80], ['visc', 'الدهون الحشوية', 'مستوى', 1, 40], ['bmr', 'معدل الحرق BMR', 'سعرة', 600, 6000]];
var MF_ZK = { hip: 'hips', bf: 'fat', mm: 'mus' };
function mfDay(t) { var d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function mfPts(c, sec, k) {           // نقاط القيمة k في القسم sec ('b' أو 'i') من الأخصائي و«زنها»، مرتبة زمنياً
  var x = c.hx || {}, zk = MF_ZK[k] || k, out = [];
  medOf(c).visits.forEach(function (v) { if (v[k] != null && (sec === 'b' || k !== 'w' || v.ib)) out.push({ t: Date.parse(v.d + 'T12:00'), d: v.d, v: +v[k] }); });
  ((sec === 'b' ? x.meas : x.inb) || []).forEach(function (q) { if (q[zk] != null) out.push({ t: +q.ts, d: mfDay(q.ts), v: +q[zk], z: 1 }); });
  return out.sort(function (a, b) { return a.t - b.t; });
}
function mfCell(lbl, u, a) {
  var l = a[a.length - 1], p = a[a.length - 2]; if (!l) return '';
  var dv = p ? Math.round((l.v - p.v) * 10) / 10 : 0;
  return '<div class="mfc"><small>' + lbl + '</small><b>' + num(l.v) + ' <small>' + u + '</small></b>' + (p && dv ? '<span class="mfd">' + (dv > 0 ? '↑ ' : '↓ ') + num(Math.abs(dv)) + '</span>' : '') + '<small class="dim">' + esc(l.d) + (l.z ? ' • <span class="mfz">من زنها</span>' : '') + '</small></div>';
}
function mfForm(sec, fields) {
  return '<div class="mfform"><div class="row"><div><label for="mf_d">التاريخ</label><input type="date" id="mf_d" value="' + medToday() + '"></div>' + fields.map(function (q) { return '<div><label for="mf_' + q[0] + '">' + q[1] + ' (' + q[2] + ')</label><input id="mf_' + q[0] + '" inputmode="decimal" autocomplete="off"></div>'; }).join('') + '</div>'
    + (sec === 'w' || sec === 'i' ? '<label class="chk"><input type="checkbox" id="mf_upd" checked> تحديث وزن العميل في بياناته (لإعادة حساب السعرات)</label>' : '')
    + '<p class="two"><button data-a="mfSave" data-v="' + sec + '">حفظ</button><button class="sec" data-a="mfAdd" data-v="' + sec + '">إلغاء</button></p></div>';
}
function mfSec(sec, ttl, body, n) {
  var open = S.mfAdd === sec;
  return '<section class="ucard mfsec" data-mf="' + sec + '"><div class="mfh"><h3>' + ttl + (n ? ' <small class="dim">(' + n + ')</small>' : '') + '</h3><button class="mfplus" data-a="mfAdd" data-v="' + sec + '" aria-expanded="' + open + '" aria-label="أضف إلى ' + ttl.replace(/^\S+\s/, '') + '">' + (open ? '✕' : '＋') + '</button></div>' + body + '</section>';
}
function mfLabOpts() {
  if (typeof mxRegDefs === 'function') mxRegDefs();
  return '<option value="">اختر الفحص…</option>' + LAB_CAT.map(function (g) { var L = LAB.filter(function (d) { return d[5] === g[0]; }); return L.length ? '<optgroup label="' + esc(g[1]) + '">' + L.map(function (d) { return '<option value="' + d[0] + '">' + esc(d[1]) + (d[2] ? ' (' + esc(d[2]) + ')' : '') + '</option>'; }).join('') + '</optgroup>' : ''; }).join('')
    + '<option value="__new">＋ فحص غير موجود في القائمة</option>';
}
function mfSections(c) {
  var wt = typeof ciWeights === 'function' ? ciWeights(c) : [], wl = wt.slice(-6).reverse();
  var w = mfSec('w', '⚖ الوزن', (S.mfAdd === 'w' ? mfForm('w', [['w', 'الوزن', 'كجم']]) : '')
    + (wl.length ? '<div class="mfws">' + wl.map(function (q, i) { var p = wl[i + 1], dv = p ? Math.round((q.w - p.w) * 10) / 10 : 0; return '<span class="mfw"><b>' + num(q.w) + '</b> كجم' + (p && dv ? ' <small class="mfd">' + (dv > 0 ? '↑' : '↓') + num(Math.abs(dv)) + '</small>' : '') + ' <small class="dim">' + mfDay(q.t) + (q.s === 'زنها' ? ' • <span class="mfz">من زنها</span>' : '') + '</small></span>'; }).join('') + '</div>' : '<p class="small dim">لا أوزان بعد.</p>'), wt.length);
  var bc = MF_B.map(function (q) { return mfCell(q[1], q[2], mfPts(c, 'b', q[0])); }).join('');
  var b = mfSec('b', '📏 قياسات الجسم', (S.mfAdd === 'b' ? mfForm('b', MF_B) : '') + (bc ? '<div class="mfcs">' + bc + '</div>' : '<p class="small dim">لا قياسات بعد.</p>'));
  var ic = MF_I.map(function (q) { return mfCell(q[1], q[2], mfPts(c, 'i', q[0])); }).join('');
  var im = typeof mdInb === 'function' ? mdInb(c).slice(-4) : [];      // 2.74 صور الورق (من «زنها» ومن «زنها بودي») جوّه قسم InBody
  var i = mfSec('i', '🧬 InBody', (S.mfAdd === 'i' ? mfForm('i', MF_I) : '') + (ic ? '<div class="mfcs">' + ic + '</div>' : '<p class="small dim">لا قراءات InBody بعد.</p>')
    + (im.length ? '<div class="mdgrid mfinbim">' + im.slice().reverse().map(function (q) { return '<figure><img alt="ورقة InBody ' + esc(mdDate(q.ts)) + '" src="' + q.img + '" data-a="ciZoom" loading="lazy"><figcaption>' + (q.zb ? 'زنها بودي' : 'من «زنها»') + ' • ' + esc(mdDate(q.ts)) + '</figcaption></figure>'; }).join('') + '</div>' : ''));
  var lf = S.mfAdd === 'l' ? '<div class="mfform"><div class="row"><div class="mflab"><label for="mf_lab">الفحص</label><select id="mf_lab">' + mfLabOpts() + '</select></div><div><label for="mf_lv">النتيجة</label><input id="mf_lv" inputmode="decimal" autocomplete="off"></div><div><label for="mf_d">التاريخ</label><input type="date" id="mf_d" value="' + medToday() + '"></div></div>'
    + '<div class="row mfnew" hidden><div><label for="mf_ln">اسم الفحص</label><input id="mf_ln" autocomplete="off" placeholder="مثل: الأميليز"></div><div><label for="mf_lu">الوحدة (اختياري)</label><input id="mf_lu" autocomplete="off" placeholder="مثل: وحدة/ل"></div></div>'
    + '<p class="two"><button data-a="mfSave" data-v="l">حفظ</button><button class="sec" data-a="mfAdd" data-v="l">إلغاء</button></p></div>' : '';
  return '<div class="mf200">' + w + b + i + '</div>' + mfSec('l', '🔬 الفحوصات', lf + '%%LABS%%', 0);
}
function mfZLabs(c) {                 // فحوصات سجّلها العميل في «زنها»: آخر قيمة لكل اسم
  var ll = ((c.hx || {}).labs || []), nn = []; ll.forEach(function (q) { if (nn.indexOf(q.n) < 0) nn.push(q.n); });
  return nn.map(function (n) { var a = ll.filter(function (q) { return q.n === n; }).sort(function (p, q) { return p.ts - q.ts; }), l = a[a.length - 1], p = a[a.length - 2];
    return '<tr class="mfzr"><td class="g">' + esc(n) + ' <span class="mfz">من زنها</span></td><td class="v"><b>' + num(l.v) + '</b> ' + esc(l.u || '') + '</td><td class="v">—</td><td class="v">' + (p ? (l.v > p.v ? '↑' : l.v < p.v ? '↓' : '=') + ' من ' + num(p.v) : '') + '</td><td class="v">' + mfDay(l.ts) + '</td></tr>'; }).join('');
}
if (typeof document !== 'undefined') document.addEventListener('change', function (e) { var t = e.target; if (t && t.id === 'mf_lab') { var nw = document.querySelector('.mfnew'); if (nw) { nw.hidden = t.value !== '__new'; if (!nw.hidden) { var x = document.getElementById('mf_ln'); if (x) x.focus(); } } } });
// ---------- التبويب
function medTab(c) {
  var m = medOf(c), al = medAlerts(c), vs = m.visits.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }), first = m.visits.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; })[0], last = vs[0];
  var delta = function (k) { if (!first || !last || first === last || first[k] == null || last[k] == null) return ''; var dv = Math.round((last[k] - first[k]) * 10) / 10; return ' <small class="' + (dv < 0 ? 'dn' : dv > 0 ? 'up' : '') + '">(' + (dv > 0 ? '+' : '') + dv + ')</small>'; };
  var sum = last ? '<div class="t medsum">' + MQ.slice(0, 5).filter(function (q) { return last[q[0]] != null; }).map(function (q) { return '<div><small>' + q[1] + '</small><b>' + last[q[0]] + ' ' + q[2] + delta(q[0]) + '</b></div>'; }).join('') + (last.bps != null ? '<div><small>الضغط</small><b>' + last.bps + '/' + (last.bpd != null ? last.bpd : '—') + '</b></div>' : '') + '</div>' : '';
  var alerts = al.length ? '<div class="medal">' + al.map(function (a) { return '<div class="' + (a.lvl > 1 ? 'warn' : 'medlo') + '">' + (a.lvl > 1 ? '⚠ ' : '• ') + esc(a.t) + (a.add ? ' <button class="sm" data-a="medAddCond" data-v="' + esc(a.add) + '">إضافة الحالة</button>' : '') + '</div>'; }).join('') + '</div>' : '';
  var visitForm = '<div class="ucard"><h3>➕ زيارة جديدة</h3><div class="row"><div><label>التاريخ</label><input type="date" id="mv_d" value="' + medToday() + '"></div>' + MQ.map(function (q) { return '<div><label>' + q[1] + ' (' + q[2] + ')</label><input id="mv_' + q[0] + '" inputmode="decimal" autocomplete="off"' + (q[0] === 'w' ? ' value="' + esc(c.weight || '') + '"' : '') + '></div>'; }).join('') + '</div><label>ملاحظات الزيارة</label><textarea id="mv_note" rows="2" placeholder="الالتزام، الصعوبات، ما تم الاتفاق عليه…"></textarea>'
    + '<p class="two"><label class="chk"><input type="checkbox" id="mv_upd" checked> تحديث وزن العميل في بياناته (لإعادة حساب السعرات)</label><button data-a="medVisit">حفظ الزيارة</button></p></div>';
  var visits = vs.length ? '<div class="tw"><table class="st medt"><tr><th class="th-o">التاريخ</th>' + MQ.map(function (q) { return '<th class="th-n">' + q[1] + '</th>'; }).join('') + '<th class="th-g">ملاحظات</th><th class="th-o"></th></tr>' + vs.map(function (v) { return '<tr><td class="g">' + esc(v.d) + '</td>' + MQ.map(function (q) { return '<td class="v">' + (v[q[0]] == null ? '—' : v[q[0]]) + '</td>'; }).join('') + '<td class="v medn">' + esc(v.note || '') + '</td><td><button class="r sm" data-a="medVisitDel" data-v="' + v.id + '" title="حذف">×</button></td></tr>'; }).join('') + '</table></div>' : '<p class="small">لا زيارات بعد. سجّل أول زيارة بالقياسات؛ وأوزان «زنها» تُضاف للمنحنى تلقائياً.</p>';
  var charts = [medChart(medSeries(c, 'w'), 'الوزن', 'كجم', '#2e9e5e'), medChart(medSeries(c, 'waist'), 'الخصر', 'سم', '#d07a2c'), medChart(medSeries(c, 'bf'), 'نسبة الدهون', '%', '#c25b9a')].filter(Boolean).join('');
  var L = medLatestLabs(c), labsRows = Object.keys(L).map(function (k) { var d = LABK[k], f = medLabFlag(c, k, L[k].v), tr = L[k].prev != null ? (L[k].v > L[k].prev ? ' ↑' : L[k].v < L[k].prev ? ' ↓' : ' =') + ' من ' + L[k].prev : ''; return '<tr><td class="g">' + esc(d[1]) + '</td><td class="v"><b>' + L[k].v + '</b> ' + esc(d[2]) + '</td><td class="v"><span class="lf l' + f[0] + '">' + esc(f[1]) + '</span></td><td class="v">' + esc(tr) + '</td><td class="v">' + esc(L[k].d) + '</td></tr>'; }).join('');
  var labForm = S.medLab ? '<div class="ucard"><h3>🧪 تحاليل جديدة</h3><div class="row"><div><label>تاريخ التحليل</label><input type="date" id="ml_d" value="' + medToday() + '"></div></div><div class="row medlabs">' + LAB.map(function (d) { return '<div><label>' + esc(d[1]) + ' <small>(' + esc(d[2]) + ')</small></label><input id="ml_' + d[0] + '" inputmode="decimal" autocomplete="off"></div>'; }).join('') + '</div><p class="small">اكتب المتوفر فقط واترك الباقي فارغاً.</p><p class="two"><button data-a="medLabSave">حفظ التحاليل</button><button class="sec" data-a="medLabForm">إلغاء</button></p></div>' : '';
  var nv = m.visits.filter(function (v) { return !v.mf; }).length, zl = mfZLabs(c);      /* 2.01 */
  var labs = (labForm ? labForm : '<p class="small"><button class="link" data-a="medLabForm">🧪 إدخال عدة تحاليل معاً</button></p>')
    + (labsRows || zl ? '<div class="tw"><table class="st medt"><tr><th class="th-o">التحليل</th><th class="th-n">آخر قيمة</th><th class="th-y">التقييم</th><th class="th-g">التغيّر</th><th class="th-o">التاريخ</th></tr>' + labsRows + zl + '</table></div>' + (m.labs.length > 1 ? '<p class="small">' + m.labs.length + ' مجموعات تحاليل محفوظة. <button class="link" data-a="medLabsAll">عرض الكل</button></p>' : '') : '<p class="small dim">لا فحوصات بعد.</p>')
    + (S.medLabsAll ? medLabsAll(c) : '') + '<p class="small">النطاقات المرجعية إرشادية للبالغين وتختلف قليلاً بين المختبرات؛ القرار الطبي للطبيب المعالج.</p>';
  return '<div class="medtab"><div class="hxtop"><h3>🩺 الملف الطبي</h3><p class="two"><button data-a="medReport">📄 تقرير التقدّم للعميل</button>' + (c.hx ? '<button class="sec" data-a="medToHx">➤ ملخص التقدّم إلى «زنها»</button>' : '') + '</p></div>'
    + alerts + sum + (charts ? '<div class="medcharts">' + charts + '</div>' : '')
    + mfSections(c).replace('%%LABS%%', function () { return labs; })
    + '<p class="small medvto">الزيارات (' + nv + ') وملاحظاتها في «المتابعة ← الحضور». <button class="link" data-a="tab" data-v="ci">افتح الزيارات</button></p></div>';
}
function medLabsAll(c) { return '<div class="tw"><table class="st medt"><tr><th class="th-o">التاريخ</th><th class="th-n">القيم</th><th class="th-o"></th></tr>' + medOf(c).labs.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }).map(function (p) { return '<tr><td class="g">' + esc(p.d) + '</td><td class="v medn">' + Object.keys(p.v).map(function (k) { var f = medLabFlag(c, k, p.v[k]); return esc(LABK[k] ? LABK[k][1] : k) + ': <b class="lf l' + (f ? f[0] : 0) + '">' + p.v[k] + '</b>'; }).join(' • ') + '</td><td><button class="r sm" data-a="medLabDel" data-v="' + p.id + '">×</button></td></tr>'; }).join('') + '</table></div>'; }
// ---------- تقرير التقدّم (HTML مطبوع للعميل)
function medReportHtml(c, note) {
  var b = BR(), m = medOf(c), vs = m.visits.slice().sort(function (a, b2) { return a.d < b2.d ? -1 : 1; }), f = vs[0], l = vs[vs.length - 1], L = medLatestLabs(c);
  var row = function (q) { if (!f || f[q[0]] == null || l[q[0]] == null) return ''; var dv = Math.round((l[q[0]] - f[q[0]]) * 10) / 10; return '<tr><td>' + q[1] + '</td><td>' + f[q[0]] + ' ' + q[2] + '</td><td>' + l[q[0]] + ' ' + q[2] + '</td><td class="' + (dv < 0 ? 'dn' : dv > 0 ? 'up' : '') + '">' + (dv > 0 ? '+' : '') + dv + '</td></tr>'; };
  var adh = ''; if (c.hx && c.hx.logs) { var ks = Object.keys(c.hx.logs).sort().slice(-30), ps = ks.map(function (k) { var x = c.hx.logs[k]; return x.n ? x.done / x.n : null; }).filter(function (x) { return x != null; }); if (ps.length) adh = '<p>متوسط التزامك بالخطة في آخر ' + ps.length + ' يوماً سجّلتها في «زنها»: <b>' + Math.round(ps.reduce(function (a, x) { return a + x; }, 0) / ps.length * 100) + '%</b></p>'; }
  var labs = Object.keys(L).map(function (k) { var fl = medLabFlag(c, k, L[k].v); return '<tr><td>' + esc(LABK[k][1]) + '</td><td>' + L[k].v + ' ' + esc(LABK[k][2]) + '</td><td class="l' + fl[0] + '">' + esc(fl[1]) + '</td><td>' + (L[k].prev != null ? L[k].prev : '—') + '</td></tr>'; }).join('');
  var charts = [medChart(medSeries(c, 'w'), 'الوزن', 'كجم', '#2e9e5e'), medChart(medSeries(c, 'waist'), 'الخصر', 'سم', '#d07a2c'), medChart(medSeries(c, 'bf'), 'نسبة الدهون', '%', '#c25b9a')].filter(Boolean).join('');
  var span = f && l ? 'من ' + f.d + ' إلى ' + l.d : medToday();
  return '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تقرير التقدّم — ' + esc(c.name) + '</title><style>body{font:15px/1.7 Tahoma,Arial,sans-serif;color:#1d2c63;max-width:860px;margin:20px auto;padding:0 16px}h1{margin:0;font-size:24px}h2{font-size:17px;background:#1d2c63;color:#fff;padding:6px 12px;border-radius:6px;margin:22px 0 10px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #d9dce6;padding:7px;text-align:center}th{background:#f1f3f8}.dn{color:#1e8c4e;font-weight:700}.up{color:#c0392b;font-weight:700}.l2{color:#c0392b;font-weight:700}.l1{color:#b26a00;font-weight:700}.l0{color:#1e8c4e}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1d2c63;padding-bottom:10px}.medcharts{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}.medch{margin:0;border:1px solid #e3e6ef;border-radius:8px;padding:6px}.medch svg{width:100%;height:auto}.note{background:#f4f7ff;border-right:4px solid #2e9e5e;padding:10px 14px;border-radius:6px;white-space:pre-wrap}small{color:#667}@media print{body{margin:0}}</style><body>'
    + '<div class="hd"><div><h1>تقرير التقدّم</h1><div>' + esc(c.name) + ' • ' + esc(c.code) + ' • ' + span + '</div><small>' + esc(b.clinic || '') + (b.specialist ? ' • ' + esc(b.specialist) : '') + '</small></div><img src="' + logoSrc() + '" style="height:64px"></div>'
    + (f && l && f !== l ? '<h2>قياساتك</h2><table><tr><th>القياس</th><th>البداية</th><th>الآن</th><th>التغيّر</th></tr>' + MQ.map(row).join('') + '</table>' : l ? '<h2>قياساتك</h2><p>' + MQ.filter(function (q) { return l[q[0]] != null; }).map(function (q) { return q[1] + ': ' + l[q[0]] + ' ' + q[2]; }).join(' • ') + '</p>' : '')
    + (charts ? '<h2>منحنيات التقدّم</h2><div class="medcharts">' + charts + '</div>' : '') + (adh ? '<h2>التزامك</h2>' + adh : '')
    + (labs ? '<h2>تحاليلك</h2><table><tr><th>التحليل</th><th>آخر قيمة</th><th>التقييم</th><th>السابقة</th></tr>' + labs + '</table><small>النطاقات إرشادية؛ ناقش نتائجك مع طبيبك.</small>' : '')
    + (note ? '<h2>كلمة أخصائيك</h2><div class="note">' + esc(note) + '</div>' : '') + '</body></html>';
}
function medSummaryText(c) {
  var vs = medOf(c).visits.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }), f = vs[0], l = vs[vs.length - 1], s = [];
  if (f && l && f !== l) MQ.slice(0, 4).forEach(function (q) { if (f[q[0]] != null && l[q[0]] != null) { var dv = Math.round((l[q[0]] - f[q[0]]) * 10) / 10; s.push(q[1] + ': ' + f[q[0]] + ' ← ' + l[q[0]] + ' ' + q[2] + ' (' + (dv > 0 ? '+' : '') + dv + ')'); } });
  return 'ملخص تقدّمك' + (f && l ? ' من ' + f.d + ' إلى ' + l.d : '') + ':\n' + (s.join('\n') || 'سُجّلت قياساتك الأولى.') + '\nاستمر، أنت على الطريق الصحيح 👏';
}
Object.assign(A, {
  medVisit: function () {
    var c = cur(), m = medOf(c), v = { id: 'v' + Date.now().toString(36), d: $('#mv_d').value || medToday(), note: ($('#mv_note').value || '').trim() }, any = false;
    MQ.forEach(function (q) { var x = medNum($('#mv_' + q[0]).value); if (x != null) { v[q[0]] = x; any = true; } }); if (!any) { toast('اكتب قياساً واحداً على الأقل'); return; }
    if (v.w != null && (v.w < 20 || v.w > 400)) { toast('الوزن غير منطقي'); return; }
    m.visits.push(v); if ($('#mv_upd').checked && v.w != null && v.d >= (m.visits.map(function (x) { return x.d; }).sort().pop())) c.weight = v.w; if (v.bf != null && c.kind === 'athlete' && $('#mv_upd').checked) c.bf = v.bf;
    persist(c); main(); toast('✓ حُفظت الزيارة' + ($('#mv_upd') && v.w != null ? '' : ''));
  },
  medVisitDel: function (v) { var c = cur(); if (!confirm('حذف هذه الزيارة؟')) return; medOf(c).visits = medOf(c).visits.filter(function (x) { return x.id !== v; }); persist(c); main(); },
  medLabForm: function () { S.medLab = !S.medLab; main(); },
  medLabsAll: function () { S.medLabsAll = !S.medLabsAll; main(); },
  medLabSave: function () {
    var c = cur(), p = { id: 'l' + Date.now().toString(36), d: $('#ml_d').value || medToday(), v: {} };
    LAB.forEach(function (d) { var x = medNum($('#ml_' + d[0]).value); if (x != null) p.v[d[0]] = x; }); if (!Object.keys(p.v).length) { toast('اكتب نتيجة تحليل واحدة على الأقل'); return; }
    medOf(c).labs.push(p); S.medLab = false; persist(c); main(); var n = medAlerts(c).length; toast('✓ حُفظت التحاليل' + (n ? ' — ' + n + ' تنبيه' : ''));
  },
  medLabDel: function (v) { var c = cur(); if (!confirm('حذف مجموعة التحاليل هذه؟')) return; medOf(c).labs = medOf(c).labs.filter(function (x) { return x.id !== v; }); persist(c); main(); },
  medAddCond: function (v) { var c = cur(); c.conditions = c.conditions || []; if (c.conditions.indexOf(v) < 0) c.conditions.push(v); persist(c); main(); toast('أُضيفت «' + v + '» إلى حالاته — أعد توليد الخطة لتطبيقها'); },
  medReport: function () { var c = cur(), note = prompt('كلمة منك للعميل في التقرير (اختياري):', '') || ''; dlFile(new Blob([medReportHtml(c, note)], { type: 'text/html' }), 'تقرير_التقدم_' + fileBase(c) + '.html'); toast('نُزّل تقرير التقدّم — افتحه للطباعة أو أرسله للعميل'); },
  medToHx: function () { var c = cur(); if (!c.hx) return; var t = medSummaryText(c), ts = Date.now(); hxSend(c, { t: 'msg', text: t, ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts }]); persist(c); toast('✓ أُرسل ملخص التقدّم إلى «زنها»'); }).catch(hxErr); }
});
// ---------- 2.01 إضافة من أقسام الملف الطبي
Object.assign(A, {
  mfAdd: function (v) { S.mfAdd = S.mfAdd === v ? '' : v; main(); var f = document.querySelector('.mfsec[data-mf="' + v + '"] .mfform input:not([type=date]), .mfsec[data-mf="' + v + '"] .mfform select'); if (f) f.focus(); },
  mfSave: function (sec) {
    var c = cur(); if (!c) return; var m = medOf(c), d = ($('#mf_d') || {}).value || medToday(), g = function (k) { var e = $('#mf_' + k); return e ? medNum(e.value) : null; };
    if (sec === 'l') {
      var k = ($('#mf_lab') || {}).value, val = g('lv');
      if (!k) { toast('اختر الفحص من القائمة'); return; }
      if (val == null) { toast('اكتب نتيجة الفحص'); return; }
      if (k === '__new') {
        var n = (($('#mf_ln') || {}).value || '').trim(); if (n.length < 2) { toast('اكتب اسم الفحص'); return; }
        var same = LAB.filter(function (x) { return x[1] === n; })[0]; k = same ? same[0] : 'x_' + Date.now().toString(36);
        if (!same) { c.mxDefs = c.mxDefs || {}; c.mxDefs[k] = { n: n, u: (($('#mf_lu') || {}).value || '').trim(), lo: null, hi: null, loF: null, hiF: null, why: '', src: 'manual', at: Date.now() }; if (typeof mxRegDefs === 'function') mxRegDefs(); }
      }
      var p = { id: 'l' + Date.now().toString(36), d: d, v: {} }; p.v[k] = val; m.labs.push(p);
      S.mfAdd = ''; persist(c); main(); var na = medAlerts(c).length; toast('✓ حُفظ الفحص' + (na ? ' — ' + na + ' تنبيه' : '')); return;
    }
    var F = sec === 'w' ? [['w', 'الوزن', 'كجم', 20, 400]] : sec === 'b' ? MF_B.map(function (q) { return q.concat([15, 300]); }) : MF_I, v = { id: 'v' + Date.now().toString(36), d: d, mf: 1 }, any = false, bad = '';
    F.forEach(function (q) { var x = g(q[0]); if (x == null) return; if (x < q[3] || x > q[4]) bad = bad || q[1]; v[q[0]] = x; any = true; });
    if (!any) { toast(sec === 'w' ? 'اكتب الوزن' : 'اكتب قيمة واحدة على الأقل'); return; }
    if (bad) { toast(bad + ': القيمة غير منطقية'); return; }
    if (sec === 'i') v.ib = 1;
    var newest = !m.visits.some(function (x) { return x.w != null && x.d > d; });
    m.visits.push(v); if (v.w != null && newest && ($('#mf_upd') || {}).checked) c.weight = v.w;
    S.mfAdd = ''; persist(c); main(); toast('✓ حُفظ');
  }
});
