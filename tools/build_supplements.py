#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني قسم «المكملات الغذائية»: landing/supplements/<slug>/index.html وصفحة المقال المحوري landing/supplements/index.html.

المصدر: tools/supplements/<slug>.html بنفس صيغة مقالات الأطعمة (سطر <!--META {...}--> ثم جسم المقال HTML)،
والمقال المحوري tools/supplements/_hub.html (نفس الصيغة، ويُعرض معه دليل بطاقات كل المقالات).
يعيد استعمال قالب وأنماط tools/build_articles.py حتى يبقى شكل الموقع واحداً.

التشغيل: python3 tools/build_supplements.py
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_articles as B  # noqa: E402

SRC = os.path.join(B.ROOT, 'tools', 'supplements')
OUT = os.path.join(B.LAND, 'supplements')
SEC = 'المكملات الغذائية'
REVIEWER = 'أحمد حامد'

EXTRA = """
.facts td:first-child{font-weight:700;width:42%}
.warn{background:#FDECEC;border-radius:14px;padding:14px 18px;margin:14px 0;display:block}
"""


def load_one(p):
    raw = open(p, encoding='utf-8').read()
    m = re.match(r'\s*<!--META\s*(\{.*?\})\s*-->\s*', raw, re.S)
    meta = json.loads(m.group(1))
    meta['body'] = raw[m.end():]
    return meta


def load():
    arts = []
    for p in sorted(glob.glob(os.path.join(SRC, '*.html'))):
        if os.path.basename(p).startswith('_'):
            continue
        a = load_one(p)
        a['url'] = '%s/supplements/%s/' % (B.SITE, a['slug'])
        arts.append(a)
    hub = load_one(os.path.join(SRC, '_hub.html'))
    hub['url'] = B.SITE + '/supplements/'
    return sorted(arts, key=lambda a: a.get('order', 99)), hub


def ld_for(a, crumbs, extra=None):
    g = [
        {"@type": "Article", "@id": a['url'] + '#article', "headline": a['title'].split(' | ')[0], "description": a['description'],
         "inLanguage": "ar", "url": a['url'], "mainEntityOfPage": a['url'], "image": [B.SITE + '/img/og.jpg'],
         "datePublished": a['published'], "dateModified": a['modified'],
         "author": {"@id": B.SITE + "/#org"}, "publisher": {"@id": B.SITE + "/#org"},
         "editor": {"@type": "Person", "name": REVIEWER, "jobTitle": "أخصائي تغذية", "worksFor": {"@id": B.SITE + "/#org"}},
         "about": {"@type": "Thing", "name": a['about']}, "citation": [re.sub('<[^>]+>', '', r) for r in a['refs']]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', x)}} for q, x in a['faq']]},
    ]
    if extra:
        g.append(extra)
    return {"@context": "https://schema.org", "@graph": g}


def cards(arts, skip=None):
    return ''.join('<a href="/supplements/%s/"><b>%s</b><span>%s</span></a>' % (b['slug'], B.esc(b['h1']), B.esc(b['card']))
                   for b in arts if b['slug'] != skip)


def render(a, style, header, ld, crumb_html, related_html, related_title):
    faq_html = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (B.esc(q), x) for q, x in a['faq'])
    refs = ''.join('<li>%s</li>' % r for r in a['refs'])
    body = B.render_body(a['body']).replace('{{CARDS}}', related_html if a.get('hub') else '')
    return TEMPLATE.format(
        title=B.esc(a['title']), desc=B.esc(a['description']), url=a['url'], og='og.jpg', ogt=B.esc(a['h1']),
        ld=json.dumps(ld, ensure_ascii=False), style=style, header=header, h1=a['h1_html'], lead=a['lead'],
        meta='آخر تحديث: %s · إعداد: فريق زنها Pro · مراجعة: %s، أخصائي تغذية' % (a['modified_ar'], REVIEWER),
        toc=B.toc(a['body']), body=body, faq=faq_html, refs=refs, crumbs=crumb_html,
        related='' if a.get('hub') else '<section class="related"><h2>%s</h2><div class="grid">%s</div></section>' % (related_title, related_html))


def main():
    style, header = B.shell()
    style += EXTRA
    arts, hub = load()
    home = ('زنها Pro', B.SITE + '/')
    sec = (SEC, B.SITE + '/supplements/')
    for a in arts:
        out = os.path.join(OUT, a['slug'])
        os.makedirs(out, exist_ok=True)
        ld = ld_for(a, [home, sec, (a['h1'], a['url'])])
        crumb = '<a href="/">زنها Pro</a> ‹ <a href="/supplements/">%s</a> ‹ %s' % (SEC, B.esc(a['h1']))
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(
            render(a, style, header, ld, crumb, cards(arts, a['slug']), 'مقالات مكملات أخرى'))
        print('supplements/%s/' % a['slug'])
    hub['hub'] = True
    coll = {"@type": "CollectionPage", "name": SEC, "url": hub['url'], "inLanguage": "ar", "publisher": {"@id": B.SITE + "/#org"},
            "hasPart": [{"@type": "Article", "headline": b['h1'], "url": b['url']} for b in arts]}
    ld = ld_for(hub, [home, sec], coll)
    crumb = '<a href="/">زنها Pro</a> ‹ %s' % SEC
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(render(hub, style, header, ld, crumb, cards(arts), ''))
    print('supplements/ (%d مقالات)' % len(arts))
    sitemap([B.SITE + '/supplements/'] + [a['url'] for a in arts], max([a['modified'] for a in arts] + [hub['modified']]))


def sitemap(urls, lastmod):
    p = os.path.join(B.LAND, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'\s*<url>\s*<loc>%s/supplements/[^<]*</loc>.*?</url>' % re.escape(B.SITE), '', s, flags=re.S)
    add = ''.join('\n  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n  </url>' % (u, lastmod) for u in urls)
    s = s.replace('\n</urlset>', add + '\n</urlset>')
    open(p, 'w', encoding='utf-8').write(s)


TEMPLATE = (B.HEAD.replace('{ogtype}', 'article') + """<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة">{crumbs}</nav>
<article>
<h1>{h1}</h1>
<p class="meta">{meta}</p>
<p class="lead">{lead}</p>
{toc}
{body}
<h2 id="faq">أسئلة شائعة</h2>
{faq}
""" + B.CTA.replace('{', '{{').replace('}', '}}') + """
<h2 id="refs">المراجع</h2>
<ol class="refs">{refs}</ol>
<p class="legend">مستويات الدليل: <span class="ev strong">دليل قوي</span> تجارب على البشر ومراجعات منهجية متسقة · <span class="ev moderate">دليل متوسط</span> تجارب على البشر لكنها صغيرة أو متفاوتة · <span class="ev early">دليل أولي</span> دراسات معملية أو على الحيوانات أو رصدية لا تثبت السبب.</p>
<p class="note">هذه الصفحة للتثقيف العام ولا تغني عن استشارة طبيب أو أخصائي تغذية، خصوصاً مع وجود حالة صحية أو أدوية أو حمل. لا تبدأ مكملاً أو توقف دواءً دون استشارة.</p>
{related}
</article>
</main>
""" + B.FOOT)

if __name__ == '__main__':
    main()
