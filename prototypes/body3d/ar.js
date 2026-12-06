// الأسماء العربية للتراكيب — Open Anatomy 3D (كامل) + قاموس للعضلات والعظام الشائعة في Écorché وZ-Anatomy.
// ما لا يوجد له مقابل يُعرض باسمه الإنجليزي التشريحي كما في المصدر (لا تخمين).
const SIDE = { l: 'الأيسر', r: 'الأيمن' };
const OA = {
  abdominal_muscles: 'عضلات جدار البطن', back_muscles: 'عضلات الظهر', calf: 'عضلات السمانة', chest_muscles: 'عضلة الصدر',
  deltoid: 'العضلة الدالية (الكتف)', diaphragm: 'الحجاب الحاجز', foot_muscles: 'عضلات القدم', forearm_muscles: 'عضلات الساعد',
  gluteal: 'عضلات المقعدة (الألوية)', hamstrings: 'العضلات الخلفية للفخذ', hand_muscles: 'عضلات اليد', iliopsoas: 'العضلة الحرقفية القطنية (ثانية الورك)',
  adductors: 'العضلات المقرِّبة (الفخذ الداخلي)', intercostals: 'العضلات الوربية (بين الضلوع)', neck_muscles: 'عضلات الرقبة', pelvic_floor: 'عضلات قاع الحوض',
  quadriceps: 'العضلة رباعية الرؤوس (الفخذ الأمامي)', rotator_cuff: 'الكُفّة المدوِّرة', shin_muscles: 'عضلات الساق الأمامية', shoulder_muscles: 'عضلات حزام الكتف',
  trapezius: 'العضلة شبه المنحرفة', upper_arm_muscles: 'عضلات العضد (باي وتراي)',
  cranial_nerves: 'الأعصاب القحفية', spinal_cord: 'الحبل الشوكي', adrenal: 'الغدة الكظرية', appendix: 'الزائدة الدودية', brain: 'المخ', brainstem: 'جذع الدماغ',
  breast: 'الثدي (نسيج غدي)', bronchi: 'الشُّعب الهوائية', cerebellum: 'المخيخ', esophagus: 'المريء', eye: 'العين', fallopian_tubes: 'قناتا فالوب',
  gallbladder: 'المرارة والقنوات الصفراوية', heart: 'القلب', kidney: 'الكلية', colon: 'القولون (الأمعاء الغليظة)', larynx: 'الحنجرة', liver: 'الكبد', lung: 'الرئة',
  reproductive: 'الأعضاء التناسلية الذكرية', ovary: 'المبيض', pancreas: 'البنكرياس', pharynx: 'البلعوم', pituitary: 'الغدة النخامية', prostate: 'البروستاتا',
  salivary_glands: 'الغدد اللعابية', small_intestine: 'الأمعاء الدقيقة', spleen: 'الطحال', stomach: 'المعدة', thymus: 'الغدة الزعترية', tongue: 'اللسان',
  trachea: 'القصبة الهوائية', ureter: 'الحالب', bladder: 'المثانة', uterus: 'الرحم', vagina: 'المهبل',
  spine_cervical: 'الفقرات العنقية', clavicle: 'الترقوة', foot: 'عظام القدم', forearm: 'عظام الساعد', hand: 'عظام اليد', mandible: 'الفك السفلي',
  patella: 'الرضفة (صابونة الركبة)', spine_lumbar: 'الفقرات القطنية', pelvis: 'الحوض والعجز', ribs: 'الأضلاع', lower_leg: 'عظام الساق', scapula: 'لوح الكتف',
  skull: 'الجمجمة', sternum: 'عظمة القص', teeth: 'الأسنان واللثة', femur: 'عظمة الفخذ', spine_thoracic: 'الفقرات الصدرية', humerus: 'عظمة العضد', skin: 'الجلد',
  aorta: 'الشريان الأورطي', arteries_abdomen: 'شرايين البطن', arteries_thorax: 'شرايين الصدر', arteries_head: 'شرايين الرأس والرقبة', arteries_arm: 'شرايين الذراع',
  arteries_leg: 'شرايين الرجل', arteries_pelvis: 'شرايين الحوض', carotid: 'الشريان السباتي', coronary_arteries: 'الشرايين التاجية', vena_cava_inferior: 'الوريد الأجوف السفلي',
  pulmonary_vessels: 'الأوعية الرئوية', vena_cava_superior: 'الوريد الأجوف العلوي', veins_abdomen: 'أوردة البطن', veins_thorax: 'أوردة الصدر', veins_arm: 'أوردة الذراع',
  veins_leg: 'أوردة الرجل', veins_pelvis: 'أوردة الحوض'
};
export function oaName(key) {
  const m = /^(.*)_(l|r)$/.exec(key); const base = m ? m[1] : key;
  const a = OA[base] || OA[key]; if (!a) return null; return m ? a + ' ' + SIDE[m[2]] : a;
}
// قاموس الأسماء التشريحية الإنجليزية (Écorché / Z-Anatomy) — الأشيع فقط
const WORDS = {
  'pectoralis major': 'العضلة الصدرية الكبرى', 'pectoralis minor': 'العضلة الصدرية الصغرى', 'deltoid': 'العضلة الدالية', 'trapezius': 'العضلة شبه المنحرفة',
  'latissimus dorsi': 'العضلة الظهرية العريضة', 'biceps brachii': 'العضلة ذات الرأسين العضدية', 'triceps brachii': 'العضلة ثلاثية الرؤوس العضدية', 'brachialis': 'العضلة العضدية',
  'brachioradialis': 'العضلة العضدية الكعبرية', 'rectus abdominis': 'العضلة المستقيمة البطنية', 'external oblique': 'العضلة المائلة الخارجية', 'internal oblique': 'العضلة المائلة الداخلية',
  'transversus abdominis': 'العضلة البطنية المستعرضة', 'serratus anterior': 'العضلة المنشارية الأمامية', 'gluteus maximus': 'العضلة الألوية الكبرى', 'gluteus medius': 'العضلة الألوية الوسطى',
  'gluteus minimus': 'العضلة الألوية الصغرى', 'rectus femoris': 'العضلة المستقيمة الفخذية', 'vastus lateralis': 'العضلة المتسعة الوحشية', 'vastus medialis': 'العضلة المتسعة الإنسية',
  'vastus intermedius': 'العضلة المتسعة المتوسطة', 'sartorius': 'العضلة الخياطية', 'gracilis': 'العضلة الرشيقة', 'adductor longus': 'العضلة المقرِّبة الطويلة',
  'adductor magnus': 'العضلة المقرِّبة الكبرى', 'adductor brevis': 'العضلة المقرِّبة القصيرة', 'biceps femoris': 'العضلة ذات الرأسين الفخذية', 'semitendinosus': 'العضلة نصف الوترية',
  'semimembranosus': 'العضلة نصف الغشائية', 'gastrocnemius': 'العضلة التوأمية (السمانة)', 'soleus': 'العضلة النعلية', 'tibialis anterior': 'العضلة الظنبوبية الأمامية',
  'tensor fasciae latae': 'العضلة الموتِّرة لللفافة العريضة', 'psoas major': 'العضلة القطنية الكبرى', 'iliacus': 'العضلة الحرقفية', 'quadratus lumborum': 'العضلة المربعة القطنية',
  'erector spinae': 'العضلة الناصبة للفقار', 'multifidus': 'العضلة متعددة الأقسام', 'infraspinatus': 'العضلة تحت الشوكة', 'supraspinatus': 'العضلة فوق الشوكة',
  'teres major': 'العضلة المدورة الكبرى', 'teres minor': 'العضلة المدورة الصغرى', 'subscapularis': 'العضلة تحت الكتف', 'rhomboid major': 'العضلة المعينية الكبرى',
  'rhomboid minor': 'العضلة المعينية الصغرى', 'levator scapulae': 'العضلة الرافعة للوح الكتف', 'sternocleidomastoid': 'العضلة القصية الترقوية الخشائية', 'masseter': 'العضلة الماضغة',
  'temporalis': 'العضلة الصدغية', 'diaphragm': 'الحجاب الحاجز', 'femur': 'عظمة الفخذ', 'tibia': 'عظمة الظنبوب', 'fibula': 'عظمة الشظية', 'humerus': 'عظمة العضد',
  'radius': 'عظمة الكعبرة', 'ulna': 'عظمة الزند', 'scapula': 'لوح الكتف', 'clavicle': 'الترقوة', 'patella': 'الرضفة', 'hip bone': 'عظم الورك', 'sacrum': 'العجز',
  'sternum': 'عظمة القص', 'mandible': 'الفك السفلي', 'atlas': 'الفقرة الحاملة (C1)', 'axis': 'الفقرة المحورية (C2)', 'liver': 'الكبد', 'stomach': 'المعدة',
  'greater omentum': 'الثَّرب الكبير', 'lesser omentum': 'الثَّرب الصغير', 'transverse colon': 'القولون المستعرض', 'heart': 'القلب', 'spleen': 'الطحال', 'pancreas': 'البنكرياس',
  'posterior layer of thoracolumbar fascia': 'الطبقة الخلفية للِّفافة الصدرية القطنية', 'thoracolumbar fascia': 'اللفافة الصدرية القطنية', 'calcaneus': 'عظم العقب'
};
export function enName(raw) {
  let s = String(raw || '').replace(/^[a-z]+\|/, '').replace(/\.\d{3}$/, '').replace(/ \(2\)$/, '');
  let side = '';
  let m = /^(Left|Right) (.*)$/.exec(s); if (m) { side = m[1] === 'Left' ? 'l' : 'r'; s = m[2]; }
  m = /^(.*)\.(l|r)$/.exec(s); if (m) { side = m[2]; s = m[1]; }
  return { base: s, side };
}
export function arName(raw) {
  const { base, side } = enName(raw); const a = WORDS[base.toLowerCase()];
  return a ? a + (side ? ' ' + SIDE[side] : '') : null;
}
