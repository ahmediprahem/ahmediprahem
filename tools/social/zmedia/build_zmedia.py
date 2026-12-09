# -*- coding: utf-8 -*-
"""2.56 «مكتبة زنها»: مكتبة وسائط أرسلها المالك (manifest.json + icons/ + shapes/ هنا، والصور في worker/site/static/social/media/photos/).
الأيقونات Lucide (ISC، assets/licenses/lucide-zenha-media-LICENSE.txt)، والأشكال رسومات زنها الأصلية، والصور رسوم توضيحية مولّدة بالذكاء الاصطناعي.
يكتب src/soc_zmedia_data.js: الأيقونات والأشكال مضمّنة بلون رمز {a1} (عشان تتلوّن)، والصور قائمة بس (بتتحمّل عند الحاجة). التشغيل: python3 tools/social/zmedia/build_zmedia.py"""
import os, re, json
D = os.path.dirname(os.path.abspath(__file__)); H = os.path.dirname(os.path.dirname(os.path.dirname(D)))
A = json.load(open(os.path.join(D, 'manifest.json'), encoding='utf-8'))['assets']
def clean(s):
    s = re.sub(r'\s(width|height)="[^"]*"', '', s, count=2)
    for c in ('#20856B', '#155E4E', 'currentColor'): s = s.replace('"' + c + '"', '"{a1}"')
    assert not re.search(r'<script|href|<image|url\(|on\w+=', s, re.I), s[:80]
    return re.sub(r'\s+', ' ', s).strip()
out = {'zi': [], 'zs': [], 'zp': []}
for a in A:
    meta = [a['id'], a['name'], a['group'], a.get('tags') or []]
    if a['type'] == 'صورة':
        assert os.path.exists(os.path.join(H, 'worker', 'site', 'static', 'social', 'media', a['file'])), a['file']
        out['zp'].append(meta + [a['file'], a['width'], a['height']])
    else: out['zi' if a['type'] == 'أيقونة' else 'zs'].append(meta + [clean(open(os.path.join(D, a['file']), encoding='utf-8').read())])
js = '// مولّد بـ tools/social/zmedia/build_zmedia.py من مكتبة «زنها» — لا تعدّله يدويًا. [id, الاسم، المجموعة، الوسوم، svg | ملف، عرض، طول]\nvar SOC_ZMEDIA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(H, 'src', 'soc_zmedia_data.js'), 'w', encoding='utf-8').write(js)
print({k: len(v) for k, v in out.items()}, len(js) // 1024, 'KB')
