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
        style += """
.plan-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin:18px 0}
.plan-list>div{background:white;border:1px solid var(--line);border-radius:18px;padding:18px}
.plan-list h3{margin:0;color:var(--deep)}.plan-list p{margin:6px 0}
.signup-actions{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
#pricing{scroll-margin-top:90px}.trial-actions{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 22px}
@media(max-width:560px){.trial-actions .btn,.signup-actions .btn{width:100%}}
.trial-actions .btn,#pricing .btn{white-space:normal;text-align:center;padding-block:9px}
"""
        template = template.replace(B.CTA, """<section id="pricing">
<h2>باقات زنها Pro وطريقة الاشتراك</h2>
<p><strong>أين أجد السعر؟</strong> افتح «الإعدادات» ثم «اشتراكي» داخل البرنامج لمراجعة إجمالي المدة بعملتك عند إتاحة الأسعار. إذا لم تظهر، <a data-intent="subscription" href="https://www.instagram.com/zenha.pro/" rel="noreferrer">اسأل زنها عن السعر على إنستجرام</a>.</p>
<p>قارن عدد العملاء النشطين ورصيد الطلبات الذكية الشهري. لا يُحتسب العميل المؤرشف ضمن الحد.</p>
<p><strong>مثال</strong> إذا كنت تتابع 20 عميلًا، فحدّ «أساسي» يكفي من حيث العدد. إذا كنت تتابع 40 عميلًا، فقارن احتياجاتك بحدود «احترافي».</p>
<div class="plan-list">
<div><h3>بداية</h3><p>حتى 3 عملاء نشطين · 20 طلبًا ذكيًا شهريًا.</p><p>باقة مجانية تشمل إعداد الخطط وتطبيق العميل. اسأل عن إتاحتها لحسابك بعد التجربة.</p></div>
<div><h3>أساسي</h3><p>حتى 25 عميلًا نشطًا · 150 طلبًا ذكيًا شهريًا.</p><p>لأخصائي واحد يحتاج إلى تنظيم المواعيد ومتابعة الحضور واشتراكات العملاء.</p></div>
<div><h3>احترافي</h3><p>حتى 80 عميلًا نشطًا · 600 طلب ذكي شهريًا.</p><p>لأخصائي واحد يحتاج إلى رصيد أكبر للطلبات الذكية وأدوات تحليل الفحوص وتصميم المحتوى.</p></div>
<div><h3>عيادة</h3><p>حتى 250 عميلًا نشطًا · 2,000 طلب ذكي شهريًا.</p><p>للفِرق حتى 3 أخصائيين. الاشتراك بالتواصل المباشر فقط. تأكّد من مزايا الفريق المتاحة قبل الدفع.</p></div>
</div>
<div class="signup-actions"><a class="btn" data-intent="registration" href="https://login.zenhapro.com/" rel="noreferrer">التسجيل لبدء تجربة 14 يومًا</a>
<a class="btn ghost" href="https://login.zenhapro.com/" rel="noreferrer">دخول المشتركين</a></div>
<h3>من التسجيل إلى تفعيل الاشتراك</h3>
<ol><li>في أول دخول ببريد جديد، اختر المتابعة بحساب Google لبدء التجربة عند إتاحتها. اختر كلمة سر من 8 أحرف على الأقل وأكمل ملف الأخصائي ورقم الجوال داخل التطبيق.</li>
<li>عند إتاحة الأسعار، افتح «الإعدادات» ثم «اشتراكي». للباقات المتاحة للشراء داخل الحساب، اختر الباقة ومدة الاشتراك من شهر أو 3 أشهر أو 6 أشهر أو سنة. راجع العملة والإجمالي قبل الدفع.</li>
<li>إذا ظهرت وسيلة تحويل متاحة في بلدك، اتبع تعليمات الطلب وارفع الإيصال داخله كصورة أو PDF حتى 5 ميجابايت. يتفعّل الاشتراك بعد مراجعة الإدارة للتحويل وموافقتها.</li></ol>
<p>لو لم يظهر «اشتراكي» أو لم تجد وسيلة دفع، اسأل عن السعر والإتاحة في بلدك. تجنّب إرسال إيصالات أو بيانات عملاء على إنستجرام.</p>
<p><a class="btn ghost" data-intent="subscription" href="https://www.instagram.com/zenha.pro/" rel="noreferrer">استفسر عن السعر والاشتراك</a></p></section>""")
        template = template.replace('{toc}', """<p id="trial-note">اختر المتابعة بحساب Google ببريد جديد. تستمر التجربة المجانية 14 يومًا عند إتاحتها.</p>
<div class="trial-actions">
<a class="btn" data-intent="trial" href="https://login.zenhapro.com/" rel="noreferrer" aria-describedby="trial-note">ابدأ التجربة المجانية</a>
<a class="btn ghost" href="#pricing" data-intent="pricing">قارن الباقات وطريقة الاشتراك</a>
</div>
{toc}""")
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
