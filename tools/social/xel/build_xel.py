# -*- coding: utf-8 -*-
"""2.55 حزمة عناصر المحرر: أشكال وأيقونات من Tabler Icons (رخصة MIT، assets/licenses/tabler-icons-LICENSE.txt)
وزخارف وفواصل مرسومة هنا (ملك المشروع). يكتب src/soc_xel_data.js. التشغيل: python3 tools/social/xel/build_xel.py <مجلد icons لحزمة @tabler/icons>"""
import os, re, sys, json
H = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); T = sys.argv[1]
def body(kind, n):
    s = open(os.path.join(T, kind, n + '.svg'), encoding='utf-8').read()
    s = re.sub(r'<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*/>', '', s)
    return re.sub(r'\s+', ' ', s[s.index('>', s.index('<svg')) + 1:s.rindex('</svg>')]).strip()
def svg(inner, vb='0 0 24 24', attrs=''): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s"%s>%s</svg>' % (vb, attrs, inner)
SH = [('heart', 'قلب'), ('star', 'نجمة'), ('circle', 'دائرة'), ('triangle', 'مثلث'), ('triangle-inverted', 'مثلث مقلوب'), ('square-rounded', 'مربع بحواف'), ('square-rotated', 'معيّن'), ('pentagon', 'خماسي'), ('hexagon', 'سداسي'), ('octagon', 'ثماني'),
      ('rosette', 'وردة'), ('rosette-discount-check', 'ختم صح'), ('shield', 'درع'), ('badge', 'شارة'), ('award', 'جائزة'), ('trophy', 'كأس'), ('crown', 'تاج'), ('message', 'فقاعة كلام'), ('message-circle', 'فقاعة دائرية'), ('bubble', 'فقاعة'),
      ('cloud', 'سحابة'), ('droplet', 'نقطة مياه'), ('leaf', 'ورقة شجر'), ('clover', 'برسيم'), ('flame', 'شعلة'), ('bolt', 'برق'), ('sparkles', 'لمعة'), ('sun', 'شمس'), ('moon', 'قمر'), ('bookmark', 'علامة'), ('map-pin', 'دبوس مكان'),
      ('thumb-up', 'إعجاب'), ('arrow-big-right', 'سهم يمين'), ('arrow-big-left', 'سهم شمال'), ('arrow-big-up', 'سهم فوق'), ('arrow-big-down', 'سهم تحت'), ('egg', 'بيضة'), ('apple', 'تفاحة'), ('lemon-2', 'ليمونة'), ('mushroom', 'مشروم')]
IC = [('apple', 'تفاحة'), ('carrot', 'جزر'), ('salad', 'سلطة'), ('soup', 'شوربة'), ('egg', 'بيض'), ('fish', 'سمك'), ('meat', 'لحمة'), ('milk', 'لبن'), ('cup', 'كوب'), ('coffee', 'قهوة'),
      ('bread', 'عيش'), ('baguette', 'باجيت'), ('cheese', 'جبنة'), ('lemon', 'ليمون'), ('lemon-2', 'ليمونة'), ('pepper', 'فلفل'), ('avocado', 'أفوكادو'), ('cherry', 'كريز'), ('mushroom', 'مشروم'), ('salt', 'ملح'), ('candy', 'حلويات'), ('cookie', 'بسكوت'),
      ('ice-cream', 'آيس كريم'), ('pizza', 'بيتزا'), ('chef-hat', 'طاهي'), ('tools-kitchen-2', 'أدوات أكل'), ('bowl-spoon', 'طبق'), ('grill', 'شوي'), ('plant', 'نبات'), ('plant-2', 'نبتة'), ('leaf', 'ورقة'), ('seedling', 'شتلة'),
      ('heart', 'قلب'), ('heartbeat', 'نبض'), ('activity', 'نشاط'), ('run', 'جري'), ('walk', 'مشي'), ('bike', 'عجلة'), ('swimming', 'سباحة'), ('yoga', 'يوجا'), ('barbell', 'حديد'), ('stretching', 'إطالة'), ('scale', 'ميزان'),
      ('ruler-measure', 'قياس'), ('droplet', 'مياه'), ('moon', 'نوم'), ('zzz', 'راحة'), ('sun', 'شمس'), ('clock', 'ساعة'), ('calendar', 'تقويم'), ('checklist', 'قائمة'), ('target', 'هدف'), ('trophy', 'كأس'), ('star', 'نجمة'),
      ('flame', 'سعرات'), ('bolt', 'طاقة'), ('pill', 'مكمل'), ('stethoscope', 'سماعة'), ('mood-smile', 'ابتسامة'), ('thumb-up', 'إعجاب'), ('circle-check', 'صح'), ('bulb', 'فكرة'), ('sparkles', 'لمعة'), ('gift', 'هدية'),
      ('map-pin', 'مكان'), ('phone', 'تليفون'), ('brand-whatsapp', 'واتساب'), ('brand-instagram', 'إنستجرام'), ('mail', 'بريد'), ('world', 'موقع')]
# أشكال وزخارف مرسومة هنا (مساحة 0..100)
OWN = [
  ('blob1', 'بقعة ١', '<path fill="{a1}" d="M78 18c12 11 18 30 12 47S66 94 47 95 9 84 5 63 12 22 30 11s36-4 48 7z"/>', '0 0 100 100'),
  ('blob2', 'بقعة ٢', '<path fill="{a1}" d="M70 8c16 6 27 24 25 42s-10 38-28 44-40 0-52-15S2 42 12 25 54 2 70 8z"/>', '0 0 100 100'),
  ('blob3', 'بقعة ٣', '<path fill="{a1}" d="M50 4c14 0 20 12 32 16s16 18 12 32-2 26-16 34-26 12-40 6S8 76 5 60s-2-30 9-41S36 4 50 4z"/>', '0 0 100 100'),
  ('arch', 'قوس', '<path fill="{a1}" d="M10 100V45a40 40 0 0 1 80 0v55z"/>', '0 0 100 100'),
  ('half', 'نص دائرة', '<path fill="{a1}" d="M0 50a50 50 0 0 1 100 0z"/>', '0 0 100 50'),
  ('quarter', 'ربع دائرة', '<path fill="{a1}" d="M0 0h100A100 100 0 0 1 0 100z"/>', '0 0 100 100'),
  ('para', 'متوازي أضلاع', '<path fill="{a1}" d="M22 0h78L78 60H0z"/>', '0 0 100 60'),
  ('ribbon', 'شريط عنوان', '<path fill="{a2}" d="M0 14h16v36H0l8-18z M100 14H84v36h16l-8-18z"/><path fill="{a1}" d="M10 6h80v36H10z"/>', '0 0 100 50'),
  ('seal', 'ختم مسنن', '<path fill="{a1}" d="' + ' '.join([]) + '"/>', '0 0 100 100'),
  ('ring', 'حلقة', '<circle cx="50" cy="50" r="42" fill="none" stroke="{a1}" stroke-width="10"/>', '0 0 100 100'),
  ('sqline', 'إطار مربع', '<rect x="5" y="5" width="90" height="90" rx="8" fill="none" stroke="{a1}" stroke-width="6"/>', '0 0 100 100'),
  ('star8', 'نجمة ثمانية', '<path fill="{a1}" d="M50 2l12 21 24-3-3 24 21 6-21 12 3 24-24-3-12 21-12-21-24 3 3-24L-3 56l21-12-3-24 24 3z" transform="translate(1.5 -2) scale(.97)"/>', '0 0 100 100'),
  ('wave', 'موجة', '<path fill="{a1}" d="M0 20c17 0 17-12 33-12s17 12 34 12 16-12 33-12v32H0z"/>', '0 0 100 40'),
]
import math
pts = []
for i in range(48):
    r = 50 if i % 2 == 0 else 44; a = math.pi * 2 * i / 48
    pts.append('%.1f %.1f' % (50 + r * math.cos(a), 50 + r * math.sin(a)))
OWN[8] = ('seal', 'ختم مسنن', '<path fill="{a1}" d="M' + 'L'.join(pts) + 'z"/><circle cx="50" cy="50" r="36" fill="none" stroke="{on1}" stroke-width="2" stroke-dasharray="3 3"/>', '0 0 100 100')
# زخارف فاصلة (بتتمط بالعرض بنسبتها)
ORN = [
  ('orn-star', 'فاصل بنجمة', '<path stroke="{a1}" stroke-width="2" d="M0 20h80M120 20h80"/><path fill="{a1}" d="M100 6l4 7 8-1-1 8 7 4-7 4 1 8-8-1-4 7-4-7-8 1 1-8-7-4 7-4-1-8 8 1z"/>', '0 0 200 40'),
  ('orn-dots', 'فاصل نقط ومعيّن', '<g fill="{a1}"><circle cx="60" cy="20" r="3"/><circle cx="74" cy="20" r="3"/><circle cx="126" cy="20" r="3"/><circle cx="140" cy="20" r="3"/><path d="M100 8l12 12-12 12-12-12z"/></g><path stroke="{a1}" stroke-width="2" d="M0 20h50M150 20h50"/>', '0 0 200 40'),
  ('orn-leaf', 'فاصل أوراق', '<path stroke="{a1}" stroke-width="2" fill="none" d="M10 20h70M120 20h70"/><path fill="{a1}" d="M100 20c-8-14-22-14-28 0 6 14 20 14 28 0zM100 20c8-14 22-14 28 0-6 14-20 14-28 0z"/><circle cx="100" cy="20" r="4" fill="{a2}"/>', '0 0 200 40'),
  ('orn-diamonds', 'فاصل معيّنات', '<g fill="{a1}"><path d="M70 20l6-6 6 6-6 6z"/><path d="M88 20l12-12 12 12-12 12z"/><path d="M118 20l6-6 6 6-6 6z"/></g><path stroke="{a1}" stroke-width="2" d="M0 20h62M138 20h62"/>', '0 0 200 40'),
  ('orn-scroll', 'فاصل زخرفي', '<path fill="none" stroke="{a1}" stroke-width="2.5" stroke-linecap="round" d="M10 20h60c10 0 12-10 20-10s10 10 10 10 2-10 10-10 10 10 20 10h60M92 20c0 6 4 10 8 10s8-4 8-10"/>', '0 0 200 40'),
  ('orn-hearts', 'فاصل قلوب', '<path stroke="{a1}" stroke-width="2" d="M0 20h76M124 20h200"/><path fill="{a1}" d="M100 30l-10-10a6 6 0 0 1 10-7 6 6 0 0 1 10 7z"/><path fill="{a2}" d="M84 26l-5-5a3 3 0 0 1 5-4 3 3 0 0 1 5 4zM116 26l-5-5a3 3 0 0 1 5-4 3 3 0 0 1 5 4z"/>', '0 0 200 40'),
  ('orn-brackets', 'أقواس عنوان', '<path fill="none" stroke="{a1}" stroke-width="3" stroke-linecap="round" d="M20 6c-10 0-14 6-14 14s4 14 14 14M180 6c10 0 14 6 14 14s-4 14-14 14"/><path stroke="{a1}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" d="M30 20h140"/>', '0 0 200 40'),
]
out = {'sh': [], 'ic': [], 'orn': []}
for n, ar in SH: out['sh'].append(['tb-' + n, ar, svg(body('filled', n), attrs=' fill="{a1}"')])
for n, ar, inner, vb in OWN: out['sh'].append([n, ar, svg(inner, vb)])
for n, ar in IC: out['ic'].append(['ti-' + n, ar, svg(body('outline', n), attrs=' fill="none" stroke="{a1}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"')])
for n, ar, inner, vb in ORN: out['orn'].append([n, ar, svg(inner, vb)])
js = '// مولّد بـ tools/social/xel/build_xel.py — لا تعدّله يدويًا. الأيقونات والأشكال tb-/ti- من Tabler Icons (MIT)، والباقي مرسوم للمشروع.\nvar SOC_XEL_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(H, 'src', 'soc_xel_data.js'), 'w', encoding='utf-8').write(js)
print({k: len(v) for k, v in out.items()}, len(js) // 1024, 'KB')
