#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني «الأدلة» في جذر الموقع: landing/<slug>/index.html (مثل /dietitian/ و/dietitian-software/).

المصدر: tools/guides/<slug>.html بنفس صيغة مقالات المكملات (سطر <!--META {...}--> ثم جسم المقال HTML).
يعيد استعمال قالب وأنماط tools/build_articles.py وtools/build_supplements.py حتى يبقى شكل الموقع واحداً.
بعده شغّل: python3 tools/build_llms_txt.py

التشغيل: python3 tools/build_guides.py
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_articles as B  # noqa: E402
import build_supplements as S  # noqa: E402

SRC = os.path.join(B.ROOT, 'tools', 'guides')

TEMPLATE = S.TEMPLATE.replace(re.search(r'<p class="legend">.*?</p>\n', S.TEMPLATE).group(0), '')
TEMPLATE = TEMPLATE.replace('لا تبدأ مكملاً أو توقف دواءً دون استشارة.', 'لا توقف دواءً أو تغيّره دون استشارة طبيبك.')


def render(a, style, header, ld, crumb_html, related_html):
    faq_html = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (B.esc(q), x) for q, x in a['faq'])
    refs = ''.join('<li>%s</li>' % r for r in a['refs'])
    template = TEMPLATE
    if a['slug'] == 'dietitian-software':
        template = template.replace(B.CTA, """<section class="cta" id="pricing">
<h2>الأسعار والاشتراك في زنها Pro</h2>
<p>اسأل عن سعر الباقة ومدتها وإمكانية التجربة في بلدك عبر حساب زنها الرسمي. يكفي ذكر بلدك وطريقة عمل عيادتك، من دون أي بيانات لعملائك.</p>
<div class="row"><a class="btn" data-intent="subscription" href="https://www.instagram.com/zenha.pro/" rel="noreferrer">استفسر عن الاشتراك</a>
<a class="btn ghost" href="https://login.zenhapro.com/">دخول المشتركين</a></div></section>""")
        template = template.replace('{toc}', '<p><a href="#pricing" data-intent="pricing">الأسعار وطريقة الاشتراك</a></p>\n{toc}')
        template = template.replace('</body>', '<script src="/marketing-analytics.js" defer></script>\n</body>')
    return template.format(
        title=B.esc(a['title']), desc=B.esc(a['description']), url=a['url'], og='og.jpg', ogt=B.esc(a['h1']),
        ld=json.dumps(ld, ensure_ascii=False), style=style, header=header, h1=a['h1_html'], lead=a['lead'],
        meta=('تحديث تحريري: %s · فريق زنها Pro' % a['modified_ar']) if a['slug'] == 'dietitian-software' else 'آخر تحديث: %s · إعداد: فريق زنها Pro · مراجعة: %s، أخصائي تغذية' % (a['modified_ar'], S.REVIEWER),
        toc=B.toc(a['body']), body=B.render_body(a['body']), faq=faq_html, refs=refs, crumbs=crumb_html,
        related='<section class="related"><h2>اقرأ أيضاً</h2><div class="grid">%s</div></section>' % related_html)


def related(arts, skip):
    tools = [('/calories/', 'حاسبة السعرات الحرارية', 'احسب احتياجك اليومي وللتخسيس.'),
             ('/bmi/', 'حاسبة BMI والوزن المثالي', 'هل وزنك زايد فعلاً؟'),
             ('/supplements/', 'المكملات الغذائية', 'هل تحتاجها فعلاً؟ دليل أخصائي تغذية.')]
    items = [('/%s/' % b['slug'], b['h1'], b['card']) for b in arts if b['slug'] != skip] + tools
    return ''.join('<a href="%s"><b>%s</b><span>%s</span></a>' % (u, B.esc(t), B.esc(c)) for u, t, c in items)


def main():
    style, header = B.shell()
    style += S.EXTRA
    arts = []
    for p in sorted(glob.glob(os.path.join(SRC, '*.html'))):
        a = S.load_one(p)
        a['url'] = '%s/%s/' % (B.SITE, a['slug'])
        arts.append(a)
    arts.sort(key=lambda a: a.get('order', 99))
    home = ('زنها Pro', B.SITE + '/')
    for a in arts:
        out = os.path.join(B.LAND, a['slug'])
        os.makedirs(out, exist_ok=True)
        ld = S.ld_for(a, [home, (a['h1'], a['url'])])
        if a['slug'] == 'dietitian-software':
            ld['@graph'][0]['about'] = {'@id': B.SITE + '/#software'}
            ld['@graph'][0].pop('editor', None)
        crumb = '<a href="/">زنها Pro</a> ‹ %s' % B.esc(a['h1'])
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(render(a, style, header, ld, crumb, related(arts, a['slug'])))
        print('%s/' % a['slug'])
    sitemap(arts)


def sitemap(arts):
    p = os.path.join(B.LAND, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    for a in arts:
        s = re.sub(r'\s*<url>\s*<loc>%s</loc>.*?</url>' % re.escape(a['url']), '', s, flags=re.S)
        s = s.replace('\n</urlset>', '\n  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n</urlset>' % (a['url'], a['modified']))
    open(p, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    main()
