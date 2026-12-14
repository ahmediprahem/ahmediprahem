#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني «مقالات للأخصائيين» في landing/dietitian-articles/<slug>/ وصفحة الفهرس، من نفس ملفات مقالات «زنها Pro»
(tools/pro_articles/*.md، منسوخة من docs/articles في فرع التطبيق). القالب والتنسيق من tools/build_articles.py («فوائد الأطعمة»).
«ملاحظات للمراجعة» وعلامات المسودة لا تُنشر. الصور: landing/img/pro/<id>.webp (1600×900) و og-pro-<id>.jpg (1200×630).

التشغيل: python3 tools/build_pro_articles.py
"""
import glob, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_articles as B

ROOT, LAND, SITE = B.ROOT, B.LAND, B.SITE
BASE = '/dietitian-articles/'
HUBNAME = 'مقالات لأخصائيي التغذية'
# id: (slug, عنوان البحث ≤ 60 حرفًا)
SEO = {
 'a08': ('ada-2026-diabetes-nutrition', 'معايير ADA 2026 للسكري: اللي بيغيّر خطة الأكل'),
 'a07': ('protein-kidney-disease-dialysis', 'البروتين لمريض الكلى قبل الغسيل وبعده'),
 'a01': ('ckd-diabetes-hypertension-diet-priorities', 'خطة مريض كلى وسكر وضغط: ترتيب الأولويات'),
 'a02': ('protein-for-athletes', 'البروتين للرياضيين: الكمية والتوقيت والتوزيع'),
 'a03': ('energy-equations-mifflin', 'معادلة ميفلين وهاريس بنديكت وكاتش: تستخدم أنهي؟'),
 'c28': ('case-pcos-insulin-resistance', 'حالة تكيس مبايض ومقاومة إنسولين من العيادة'),
 'a05': ('pregnancy-weight-gain', 'زيادة الوزن في الحمل حسب الوزن قبل الحمل'),
 'c27': ('case-gestational-diabetes', 'حالة سكر حمل في التلت الأخير من العيادة'),
 'a04': ('child-growth-charts-z-score', 'منحنيات نمو الأطفال والـz-score للأخصائي'),
 'a06': ('low-fodmap-diet-phases', 'نظام Low FODMAP بتلات مراحل للقولون العصبي'),
 'c26': ('case-type-2-diabetes-private-clinic', 'حالة سكر تراكمي 11% في عيادة خاصة'),
 'a09': ('icu-enteral-nutrition-requirements', 'احتياج مريض العناية المركزة من السعرات والبروتين'),
 'a10': ('motivational-interviewing-dietitians', 'المقابلة التحفيزية لأخصائي التغذية في 10 دقايق'),
 'c13': ('case-ckd-hyperkalemia-weight-loss', 'حالة مريض كلى بوتاسيوم 6 ووزن بينزل'),
 'a11': ('ketosis-vs-ketoacidosis', 'الكيتوزية والحماض الكيتوني: الفرق وأدوية SGLT2'),
 'a12': ('vitamin-d-levels-dietitian', 'تحليل فيتامين د: إمتى نقص وإمتى الجرعة زيادة'),
 'c12': ('case-liver-cirrhosis-ascites', 'حالة تليف كبد مع استسقاء: التغذية والبروتين'),
 'a13': ('albumin-not-nutrition-marker', 'الألبيومين مش مقياس تغذية: تقرا التحليل إزاي'),
 'c20': ('case-binge-eating-obesity', 'حالة نوبات أكل مع سمنة من العيادة'),
 'a14': ('first-nutrition-consultation', 'أول زيارة لأخصائي التغذية في 45 دقيقة'),
 'c31': ('case-bariatric-surgery-abroad', 'حالة بعد عملية تحويل مسار اتعملت بره'),
 'c05': ('case-freelance-dietitian', 'شغل أخصائي التغذية الحر مع شركة أكل'),
}
AREAS = 'التغذية العلاجية|التغذية الرياضية|إدارة الوزن|الأطفال|الحمل والرضاعة|الجهاز الهضمي|الكلى|السكري|العناية الحرجة|السلوك الغذائي|الكيمياء الحيوية|المكملات|التحاليل|إدارة العيادات'.split('|')
CSUB = {'c28': 2, 'c27': 4, 'c26': 7, 'c20': 9, 'c31': 2, 'c13': 6, 'c12': 0, 'c05': 13}
SEE = {'a12': ('/supplements/vitamin-d/', 'فيتامين د للعامة: الجرعات والمصادر'), 'a02': ('/supplements/whey-protein/', 'واي بروتين: محتاجه ولا لأ؟'), 'a03': ('/calories/', 'حاسبة السعرات اليومية')}


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    return re.sub(r'`(.+?)`', r'<code>\1</code>', s)


def md(body):
    out, lst, tbl, n = [], None, [], [0]
    def flush():
        nonlocal lst, tbl
        if lst: out.append('</%s>' % lst); lst = None
        if tbl:
            rows = [[c.strip() for c in r.strip('|').split('|')] for r in tbl if not re.match(r'^\|[\s:|-]+\|$', r)]
            out.append('<div class="tw"><table><thead><tr>' + ''.join('<th>%s</th>' % inline(c) for c in rows[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>%s</td>' % inline(c) for c in r) + '</tr>' for r in rows[1:]) + '</tbody></table></div>'); tbl = []
    for t in body.split('\n'):
        t = t.rstrip()
        if t.startswith('|'): tbl.append(t.strip()); continue
        elif tbl: flush()
        m = re.match(r'^(\s*)(\d+)\. (.*)$', t); b = re.match(r'^(\s*)- (.*)$', t)
        if m and not m.group(1):
            if lst != 'ol': flush(); out.append('<ol>'); lst = 'ol'
            out.append('<li>%s</li>' % inline(m.group(3))); continue
        if b or m:
            if not lst: out.append('<ul>'); lst = 'ul'
            out.append('<li%s>%s</li>' % (' class="sub"' if (b and b.group(1)) or m else '', inline(b.group(2) if b else m.group(3)))); continue
        flush()
        if t.startswith('### '): out.append('<h3>%s</h3>' % inline(t[4:]))
        elif t.startswith('## '):
            n[0] += 1; h = t[3:]
            if h == 'المراجع': out.append('<h2 id="refs">المراجع</h2>'); continue
            out.append('<h2 id="s%d">%s</h2>' % (n[0], inline(h)))
        elif t.strip(): out.append('<p>%s</p>' % inline(t))
    flush()
    return ''.join(out)


def load():
    arts = []
    for f in glob.glob(os.path.join(ROOT, 'tools', 'pro_articles', '*.md')):
        _, fm, body = open(f, encoding='utf-8').read().split('---', 2)
        meta = dict(re.findall(r'^(\w+): (.*)$', fm, re.M)); i = meta['id']
        body = re.split(r'\n> \*\*ملاحظات للمراجعة', body)[0].strip()
        body = re.sub(r'\s*\(\)', '', re.sub(r'\s*[—،]?\s*للمراجعة', '', body))
        lead = re.search(r'## (?:السؤال|جاتلي حالة)\n+(.+)', body).group(1)
        summ = re.search(r'## (?:الخلاصة|الدرس)\n+(?:1\. )?(.+)', body).group(1)
        plain = lambda s: re.sub(r'\*\*|\*', '', s).strip()
        desc = plain(summ)
        if len(desc) < 90: desc = plain(lead)
        if len(desc) > 155: desc = desc[:152].rsplit(' ', 1)[0] + '…'
        slug, title = SEO[i]; case = i.startswith('c')
        arts.append({'id': i, 'slug': slug, 'title': title + ' | زنها', 'h1': meta['title'], 'desc': desc, 'lead': plain(lead),
                     'area': AREAS[CSUB[i] if case else int(i[1:]) - 1], 'case': case, 'read': meta.get('read', '5 دقائق'),
                     'body': md(re.sub(r'^## (?:السؤال|جاتلي حالة)\n+.+\n', '', body, count=1, flags=re.M)), 'url': SITE + BASE + slug + '/',
                     'refs': re.findall(r'^- (.+)$', body.split('## المراجع')[-1], re.M), 'order': list(SEO).index(i)})
    return sorted(arts, key=lambda a: a['order'])


CSS = """.tw{overflow-x:auto;margin:14px 0}.tw table{min-width:420px}li.sub{list-style:circle;margin-inline-start:18px}
.tag{display:inline-block;font-size:13px;font-weight:700;border-radius:999px;padding:2px 12px;background:#DDF7EA;color:#0B6B4F;margin-inline-end:6px}.tag.case{background:#FFF1DB;color:#8A5300}
.grid a img{width:100%;height:auto;border-radius:14px;margin-bottom:12px;display:block;background:var(--bg2)}"""


def page(a, style, header, arts):
    same = [b for b in arts if b['id'] != a['id'] and b['area'] == a['area']]
    rel = (same + [b for b in arts if b['id'] != a['id'] and b not in same])[:4]
    rel_html = ''.join('<a href="%s%s/"><b>%s</b><span>%s</span></a>' % (BASE, b['slug'], B.esc(b['h1']), B.esc(b['area'])) for b in rel)
    see = SEE.get(a['id']); see_html = '<p class="box">اقرا كمان: <a href="%s"><b>%s</b></a></p>' % (see[0], B.esc(see[1])) if see else ''
    hero = '<figure><img src="/img/pro/%s.webp" alt="%s" width="1600" height="900" fetchpriority="high" decoding="async"><figcaption>رسم توضيحي: زنها Pro</figcaption></figure>' % (a['id'], B.esc(a['h1']))
    tag = '<p><span class="tag%s">%s</span><span class="tag">%s</span> · %s قراءة</p>' % (' case' if a['case'] else '', 'من العيادة — حالة تعليمية مبنية على حالات منشورة' if a['case'] else 'مقال للأخصائيين', B.esc(a['area']), B.esc(a['read']))
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": a['url'] + '#article', "headline": a['h1'], "description": a['desc'], "inLanguage": "ar", "url": a['url'], "mainEntityOfPage": a['url'],
         "image": [SITE + '/img/og-pro-%s.jpg' % a['id'], SITE + '/img/pro/%s.webp' % a['id']], "author": {"@id": SITE + "/#org"}, "publisher": {"@id": SITE + "/#org"},
         "editor": {"@type": "Person", "name": "أحمد حامد", "jobTitle": "أخصائي تغذية", "worksFor": {"@id": SITE + "/#org"}},
         "audience": {"@type": "Audience", "audienceType": "أخصائيو التغذية"}, "about": {"@type": "Thing", "name": a['area']}, "citation": [re.sub(r'\*', '', r) for r in a['refs']]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": HUBNAME, "item": SITE + BASE},
            {"@type": "ListItem", "position": 3, "name": a['h1'], "item": a['url']}]}]}
    body = a['body'].replace('<h2 id="refs">', see_html + B.CTA + '<h2 id="refs">', 1)
    return TEMPLATE.format(title=B.esc(a['title']), desc=B.esc(a['desc']), url=a['url'], og='og-pro-%s.jpg' % a['id'], ogt=B.esc(a['h1']),
                           ld=json.dumps(ld, ensure_ascii=False), style=style, header=header, h1=B.esc(a['h1']), tag=tag, lead=B.esc(a['lead']), hero=hero,
                           toc=B.toc(a['body'].replace('<h2 id="refs">المراجع</h2>', '')), body=body, related=rel_html, crumb=B.esc(a['h1']))


def hub(arts, style, header):
    def card(b, k): return '<a href="%s%s/"><img src="/img/pro/%s_s.webp" alt="%s" width="800" height="450" %s decoding="async"><b>%s</b><span>%s · %s</span></a>' % (
        BASE, b['slug'], b['id'], B.esc(b['h1']), 'fetchpriority="high"' if k == 0 else 'loading="lazy"', B.esc(b['h1']), B.esc(b['area']), B.esc(b['read']))
    arts_ = [b for b in arts if not b['case']]; cases = [b for b in arts if b['case']]
    url = SITE + BASE
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": HUBNAME, "url": url, "inLanguage": "ar", "publisher": {"@id": SITE + "/#org"},
         "hasPart": [{"@type": "Article", "headline": b['h1'], "url": b['url']} for b in arts]},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": HUBNAME, "item": url}]}]}
    return HUB.format(style=style, header=header, ld=json.dumps(ld, ensure_ascii=False), url=url,
                      cards=''.join(card(b, k) for k, b in enumerate(arts_)), cases=''.join(card(b, 1) for b in cases))


def main():
    style, header = B.shell(); style += CSS
    arts = load(); assert len(arts) == len(SEO)
    for a in arts:
        assert len(a['title']) <= 70, a['title']
        out = os.path.join(LAND, BASE.strip('/'), a['slug']); os.makedirs(out, exist_ok=True)
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page(a, style, header, arts))
    open(os.path.join(LAND, BASE.strip('/'), 'index.html'), 'w', encoding='utf-8').write(hub(arts, style, header))
    sm = os.path.join(LAND, 'sitemap.xml'); x = open(sm, encoding='utf-8').read()
    for u in [SITE + BASE] + [a['url'] for a in arts]:
        x = re.sub(r'\s*<url>\s*<loc>%s</loc>.*?</url>' % re.escape(u), '', x, flags=re.S)
        x = x.replace('\n</urlset>', '\n  <url><loc>%s</loc><lastmod>2026-12-14</lastmod></url>\n</urlset>' % u)
    open(sm, 'w', encoding='utf-8').write(x)
    print('%s (%d مقال)' % (BASE, len(arts)))


TEMPLATE = (B.HEAD.replace('{ogtype}', 'article') + """<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ <a href=\"""" + BASE + """\">""" + HUBNAME + """</a> ‹ {crumb}</nav>
<article>
<h1>{h1}</h1>
{tag}
<p class="meta">آخر تحديث: 14 ديسمبر 2026 · إعداد: فريق زنها Pro · مراجعة: أحمد حامد، أخصائي تغذية</p>
<p class="lead">{lead}</p>
{hero}
{toc}
{body}
<p class="note">المقال ده موجّه لأخصائيي التغذية كمرجع مهني، ولا يغني عن تقييم الحالة بواسطة الطبيب والأخصائي المعالج. الحالات تعليمية والأسماء غير حقيقية.</p>
<section class="related"><h2>مقالات أخرى للأخصائيين</h2><div class="grid">{related}</div></section>
</article>
</main>
""" + B.FOOT)

HUB = (B.HEAD.replace('{title}', 'مقالات لأخصائيي التغذية: خطط علاجية وحالات من العيادة | زنها')
       .replace('{desc}', 'مقالات عربية مختصرة لأخصائيي التغذية: السكري والكلى والحمل والأطفال والرياضة والعناية المركزة، وحالات من العيادة، بأرقام من الإرشادات والمراجع.')
       .replace('{ogtype}', 'website').replace('{og}', 'og.jpg').replace('{ogt}', HUBNAME) + """<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ """ + HUBNAME + """</nav>
<h1><span class="hl">مقالات</span> لأخصائيي التغذية</h1>
<p class="lead">موضوعات بتفرق فعلًا وإنت بتكتب الخطة: الأرقام من الإرشادات والمراجع، وإزاي تطبّقها، والأخطاء الشائعة، ومثال عملي.</p>
<h2>المقالات</h2>
<div class="grid">{cards}</div>
<h2>من العيادة</h2>
<p>حالات تعليمية مبنية على حالات منشورة، بأكل ووحدات تحاليل مصرية، ومحدّثة على الإرشادات الحالية.</p>
<div class="grid">{cases}</div>
""" + B.CTA.replace('{', '{{').replace('}', '}}') + """
</main>
""" + B.FOOT)

if __name__ == '__main__':
    main()
