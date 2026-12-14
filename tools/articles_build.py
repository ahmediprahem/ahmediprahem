# 3.00: يبني src/nc_articles.js (مقالات زنها + «من العيادة») من docs/articles/*.md، وينسخ الصور إلى worker/site/static/art/
# المحتوى من ملفاتنا نحن؛ النص كله يُهرَّب ثم تُضاف وسوم بسيطة (عناوين، قوائم، جداول، غامق). «ملاحظات للمراجعة» لا تُنشر.
import glob, html, json, os, re, shutil
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(H, 'docs', 'articles')
SUB = {'c28': 2, 'c27': 4, 'c26': 7, 'c20': 9, 'c31': 2, 'c13': 6, 'c12': 0, 'c05': 13}
ORDER = ['a08', 'a07', 'a01', 'a02', 'a03', 'c28', 'a05', 'c27', 'a04', 'a06', 'c26', 'a09', 'a10', 'c13', 'a11', 'a12', 'c12', 'a13', 'c20', 'a14', 'c31', 'c05']


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    s = re.sub(r'`(.+?)`', r'<code>\1</code>', s)
    return s


def md(body):
    out, lst, tbl = [], None, []
    def flush():
        nonlocal lst, tbl
        if lst: out.append('</%s>' % lst); lst = None
        if tbl:
            rows = [r for r in tbl if not re.match(r'^\|[\s:|-]+\|$', r)]
            cells = [[c.strip() for c in r.strip('|').split('|')] for r in rows]
            out.append('<div class="za-tw"><table><tr>' + ''.join('<th>%s</th>' % inline(c) for c in cells[0]) + '</tr>' + ''.join('<tr>' + ''.join('<td>%s</td>' % inline(c) for c in r) + '</tr>' for r in cells[1:]) + '</table></div>')
            tbl = []
    for line in body.split('\n'):
        t = line.rstrip()
        if t.startswith('|'): tbl.append(t.strip()); continue
        elif tbl: flush()
        m = re.match(r'^(\s*)(\d+)\. (.*)$', t) or None
        b = re.match(r'^(\s*)- (.*)$', t)
        if m and not m.group(1):
            if lst != 'ol': flush(); out.append('<ol>'); lst = 'ol'
            out.append('<li>%s</li>' % inline(m.group(3))); continue
        if b or (m and m.group(1)):
            want = 'ul' if not lst else lst
            if not lst: out.append('<ul>'); lst = 'ul'
            txt = b.group(2) if b else m.group(3)
            out.append('<li%s>%s</li>' % (' class="za-sub"' if (b and b.group(1)) or m else '', inline(txt))); continue
        flush()
        if t.startswith('### '): out.append('<h4>%s</h4>' % inline(t[4:]))
        elif t.startswith('## '): out.append('<h3>%s</h3>' % inline(t[3:]))
        elif t.strip(): out.append('<p>%s</p>' % inline(t))
    flush()
    return ''.join(out)


def load(f):
    t = open(f, encoding='utf-8').read()
    _, fm, body = t.split('---', 2)
    meta = dict(re.findall(r'^(\w+): (.*)$', fm, re.M))
    body = re.split(r'\n> \*\*ملاحظات للمراجعة', body)[0].strip()
    body = re.sub(r'\s*\(\)', '', re.sub(r'\s*[—،]?\s*للمراجعة', '', body))      # علامات المسودة لا تظهر للأخصائي
    i = meta['id']
    summ = re.search(r'## (?:الخلاصة|الدرس)\n+(?:1\. )?(.+)', body)
    summary = re.sub(r'\*\*|\*', '', summ.group(1)).strip() if summ else ''
    case = i.startswith('c')
    return {'id': 'z' + i, 'img': i, 'title': meta['title'], 'kind': 'k11', 'subject': 's' + str(SUB[i] if case else int(i[1:]) - 1),
            'author': 'زنها • من العيادة' if case else 'زنها • مقالات', 'series': 'من العيادة' if case else 'مقالات زنها',
            'read': meta.get('read', '5 دقائق'), 'label': meta.get('label', ''), 'summary': summary, 'html': md(body), 'state': 'seed', 'art': 1}


items = {}
for f in glob.glob(os.path.join(A, 'wave1', '*.md')) + glob.glob(os.path.join(A, 'cases', 'c*.md')):
    x = load(f); items[x['img']] = x
assert sorted(items) == sorted(ORDER), sorted(set(items) ^ set(ORDER))
data = [items[k] for k in ORDER]
open(os.path.join(H, 'src', 'nc_articles.js'), 'w', encoding='utf-8').write(
    '// مولَّد من docs/articles بواسطة tools/articles_build.py — لا تعدّله يدوياً\nvar NCArticles = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
dst = os.path.join(H, 'worker', 'site', 'static', 'art'); os.makedirs(dst, exist_ok=True)
for k in ORDER:
    for s in ('', '_s'):
        shutil.copy(os.path.join(A, 'img', k + s + '.webp'), os.path.join(dst, k + s + '.webp'))
print('articles', len(data))
