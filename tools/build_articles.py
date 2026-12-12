#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني صفحات مقالات «فوائد الأطعمة» في landing/foods/<slug>/index.html وصفحة الفهرس landing/foods/index.html.

المصدر: tools/articles/<slug>.html. أول سطر تعليق فيه بيانات المقال بصيغة JSON:
<!--META {...}-->
والباقي جسم المقال (HTML). الأسئلة الشائعة والمراجع والقيمة الغذائية في META، فتُعرض في الصفحة وفي JSON-LD معاً.

التشغيل: python3 tools/build_articles.py
"""
import glob
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAND = os.path.join(ROOT, 'landing')
SITE = 'https://www.zenhapro.com'
CALC = os.path.join(LAND, 'calories', 'index.html')

LEVELS = {
    'strong': ('دليل قوي', 'تجارب على البشر ومراجعات منهجية متسقة'),
    'moderate': ('دليل متوسط', 'تجارب على البشر لكنها صغيرة أو نتائجها متفاوتة'),
    'early': ('دليل أولي', 'دراسات معملية أو على الحيوانات أو دراسات رصدية'),
}

EXTRA_CSS = """
.meta{color:var(--mut);font-size:14px;margin:-4px 0 22px}
.toc{background:#fff;border-radius:16px;padding:14px 20px;margin:0 0 26px}.toc b{display:block;margin-bottom:4px}.toc ol{margin:0;padding-inline-start:22px}.toc a{text-decoration:none}
.sum{background:var(--bg2);border-radius:16px;padding:16px 20px;margin:0 0 24px}.sum p,.sum li{color:var(--ink)}
.ev{display:inline-block;font-size:13px;font-weight:700;border-radius:999px;padding:1px 10px;margin-inline-start:6px;vertical-align:middle;font-family:var(--f)}
.ev.strong{background:#DDF7EA;color:#0B6B4F}.ev.moderate{background:#E6F0FB;color:#1D4F86}.ev.early{background:#FFF1DB;color:#8A5300}
.legend{font-size:14px;color:var(--mut)}
.nut td:last-child,.nut th:last-child{text-align:end}
.box{background:#FFF6E5;border-radius:14px;padding:14px 18px;margin:14px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:18px 0}
.grid a{display:block;background:#fff;border-radius:18px;padding:18px;text-decoration:none;color:var(--ink);box-shadow:0 8px 24px rgba(22,50,74,.07)}.grid a b{font-family:var(--fh);font-size:20px;display:block}.grid a span{color:var(--ink2);font-size:15px}
.related{margin-top:26px}
figure{margin:0 0 24px}figure img{display:block;width:100%;height:auto;border-radius:var(--r);background:var(--bg2)}figcaption{font-size:13px;color:var(--mut);margin-top:6px}figcaption a{color:var(--mut)}
.refs{direction:ltr;padding:0 0 0 30px}.refs li{overflow-wrap:anywhere}
"""


def esc(s):
    return html.escape(s, quote=True)


def shell():
    src = open(CALC, encoding='utf-8').read()
    style = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
    header = re.search(r'<header>.*?</header>', src, re.S).group(0)
    return style + EXTRA_CSS, header


def load():
    arts = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'tools', 'articles', '*.html'))):
        raw = open(p, encoding='utf-8').read()
        m = re.match(r'\s*<!--META\s*(\{.*?\})\s*-->\s*', raw, re.S)
        meta = json.loads(m.group(1))
        meta['body'] = raw[m.end():]
        meta['url'] = '%s/foods/%s/' % (SITE, meta['slug'])
        arts.append(meta)
    return sorted(arts, key=lambda a: a.get('order', 99))


def ev(level):
    t, d = LEVELS[level]
    return '<span class="ev %s" title="%s">%s</span>' % (level, esc(d), t)


def render_body(body):
    # {{ev:strong}} ← شارة مستوى الدليل
    return re.sub(r'\{\{ev:(\w+)\}\}', lambda m: ev(m.group(1)), body)


def toc(body):
    items = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
    lis = ''.join('<li><a href="#%s">%s</a></li>' % (i, re.sub('<[^>]+>', '', t)) for i, t in items)
    return '<nav class="toc" aria-label="محتويات المقال"><b>في هذا المقال</b><ol>%s</ol></nav>' % lis


def nutrition(n):
    rows = ''.join('<tr><td>%s</td><td>%s</td></tr>' % (esc(k), esc(v)) for k, v in n['rows'])
    return ('<table class="nut"><caption class="note" style="caption-side:bottom;padding:8px 0;text-align:start">%s</caption>'
            '<thead><tr><th>العنصر</th><th>%s</th></tr></thead><tbody>%s</tbody></table>') % (n['source'], esc(n['per']), rows)


def figure(img, eager=False):
    """img: {file, alt, w, h, credit, license, license_url, source_url} — صورة بترخيص مفتوح مع نسبتها لصاحبها."""
    if not img:
        return ''
    if not img.get('license'):  # رسم أصلي من تصميم زنها Pro
        return ('<figure><img src="/img/foods/%s" alt="%s" width="%d" height="%d" %s decoding="async"><figcaption>%s — %s</figcaption></figure>') % (
            img['file'], esc(img['alt']), img['w'], img['h'], 'fetchpriority="high"' if eager else 'loading="lazy"', esc(img['alt']), esc(img.get('credit', 'رسم: زنها Pro')))
    return ('<figure><img src="/img/foods/%s" alt="%s" width="%d" height="%d" %s decoding="async">'
            '<figcaption>%s — الصورة: <a href="%s" rel="nofollow noopener" target="_blank">%s</a>، بترخيص <a href="%s" rel="nofollow noopener license" target="_blank">%s</a></figcaption></figure>') % (
        img['file'], esc(img['alt']), img['w'], img['h'], 'fetchpriority="high"' if eager else 'loading="lazy"',
        esc(img['alt']), esc(img['source_url']), esc(img['credit']), esc(img['license_url']), esc(img['license']))


def page(a, style, header, arts):
    faq_html = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), x) for q, x in a['faq'])
    refs = ''.join('<li>%s</li>' % r for r in a['refs'])
    related = [b for b in arts if b['slug'] != a['slug']]
    rel = ''.join('<a href="/foods/%s/"><b>%s</b><span>%s</span></a>' % (b['slug'], esc(b['h1']), esc(b['card'])) for b in related)
    body = render_body(a['body']).replace('{{NUTRITION}}', nutrition(a['nutrition']))
    for i, img in enumerate(a.get('images', [])[1:], 1):
        body = body.replace('{{IMG%d}}' % i, figure(img))
    body = re.sub(r'\{\{IMG\d+\}\}', '', body)
    hero = figure((a.get('images') or [None])[0], eager=True)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": a['url'] + '#article', "headline": a['title'].split(' | ')[0], "description": a['description'],
         "inLanguage": "ar", "url": a['url'], "mainEntityOfPage": a['url'],
         "image": [SITE + '/img/' + a['og']] + [dict({"@type": "ImageObject", "contentUrl": SITE + '/img/foods/' + i['file'], "caption": i['alt'], "creditText": 'زنها Pro'}, **({"license": i['license_url'], "acquireLicensePage": i['source_url']} if i.get('license') else {"copyrightHolder": {"@id": SITE + "/#org"}})) for i in a.get('images', [])], "datePublished": a['published'], "dateModified": a['modified'],
         "author": {"@id": SITE + "/#org"}, "publisher": {"@id": SITE + "/#org"},
         "editor": {"@type": "Person", "name": "أحمد حامد", "jobTitle": "أخصائي تغذية", "worksFor": {"@id": SITE + "/#org"}},
         "about": {"@type": "Thing", "name": a['about']}, "citation": [re.sub('<[^>]+>', '', r) for r in a['refs']]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "فوائد الأطعمة", "item": SITE + "/foods/"},
            {"@type": "ListItem", "position": 3, "name": a['h1'], "item": a['url']}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', x)}} for q, x in a['faq']]},
    ]}
    return TEMPLATE.format(
        title=esc(a['title']), desc=esc(a['description']), url=a['url'], og=a['og'], ogt=esc(a['h1']),
        ld=json.dumps(ld, ensure_ascii=False), style=style, header=header, h1=a['h1_html'], lead=a['lead'], hero=hero,
        meta='آخر تحديث: %s · إعداد: فريق زنها Pro · مراجعة: أحمد حامد، أخصائي تغذية' % a['modified_ar'], toc=toc(a['body']), body=body,
        faq=faq_html, refs=refs, related=rel, crumb=esc(a['h1']))


def hub(arts, style, header):
    cards = ''.join('<a href="/foods/%s/">%s<b>%s</b><span>%s</span></a>' % (
        b['slug'], ('<img src="/img/foods/%s" alt="%s" width="1200" height="675" %s decoding="async" style="width:100%%;height:auto;border-radius:14px;margin-bottom:12px">' % (b['images'][0]['file'], esc(b['images'][0]['alt']), 'fetchpriority="high"' if b is arts[0] else 'loading="lazy"')) if b.get('images') else '',
        esc(b['h1']), esc(b['card'])) for b in arts)
    url = SITE + '/foods/'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": "فوائد الأطعمة", "url": url, "inLanguage": "ar", "publisher": {"@id": SITE + "/#org"},
         "hasPart": [{"@type": "Article", "headline": b['h1'], "url": b['url']} for b in arts]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "فوائد الأطعمة", "item": url}]}]}
    desc = 'أدلة مبسطة عن الرمان والشيا والقرفة وزيت الزيتون وأطعمة أخرى، مع السعرات والعناصر الغذائية وحدود الأدلة والمحاذير.'
    return HUB.format(style=style, header=header, cards=cards, ld=json.dumps(ld, ensure_ascii=False), desc=esc(desc), url=url)


def main():
    style, header = shell()
    arts = load()
    for a in arts:
        out = os.path.join(LAND, 'foods', a['slug'])
        os.makedirs(out, exist_ok=True)
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page(a, style, header, arts))
        print('foods/%s/' % a['slug'])
    open(os.path.join(LAND, 'foods', 'index.html'), 'w', encoding='utf-8').write(hub(arts, style, header))
    print('foods/ (%d مقالات)' % len(arts))


HEAD = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="{ogtype}">
<meta property="og:site_name" content="زنها Pro">
<meta property="og:locale" content="ar_AR">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{ogt}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://www.zenhapro.com/img/{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{ogt}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://www.zenhapro.com/img/{og}">
<meta name="theme-color" content="#F5FAF9">
<link rel="icon" href="/img/mark.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48 32x32 16x16">
<link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">{ld}</script>
<style>{style}</style>
</head>
<body>
{header}
"""

FOOT = """<footer><div class="wrap">© <span id="yr">2026</span> زنها Pro — <a href="/">نظام أخصائي التغذية</a> · <a href="/about/">عن زنها</a> · <a href="/foods/">فوائد الأطعمة</a> · <a href="/supplements/">المكملات الغذائية</a> · <a href="/calories/">حاسبة السعرات</a> · <a href="/bmi/">حاسبة BMI</a> · <a href="/calories/table/">جدول السعرات الحرارية</a></div></footer>
<script>document.getElementById('yr').textContent=new Date().getFullYear()</script>
</body>
</html>
"""

CTA = """<section class="cta">
<h2>إنت أخصائي تغذية؟</h2>
<p>«زنها Pro» بيحسب الاحتياج ويبني الخطة الغذائية العلاجية بالحصص أو بالجرامات في دقائق، وتطبيق «زنها» بيتابع مع عميلك وجباته ووزنه وماءه كل يوم.</p>
<div class="row"><a class="btn" href="/dietitian-software/">استكشف برنامج الأخصائي</a><a class="btn ghost" href="/calories/">احسب سعراتك مجاناً</a></div>
</section>"""

TEMPLATE = (HEAD.replace('{ogtype}', 'article') + """<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ <a href="/foods/">فوائد الأطعمة</a> ‹ {crumb}</nav>
<article>
<h1>{h1}</h1>
<p class="meta">{meta}</p>
<p class="lead">{lead}</p>
{hero}
{toc}
{body}
<h2 id="faq">أسئلة شائعة</h2>
{faq}
""" + CTA.replace('{', '{{').replace('}', '}}') + """
<h2 id="refs">المراجع</h2>
<ol class="refs">{refs}</ol>
<p class="legend">مستويات الدليل: <span class="ev strong">دليل قوي</span> تجارب على البشر ومراجعات منهجية متسقة · <span class="ev moderate">دليل متوسط</span> تجارب على البشر لكنها صغيرة أو متفاوتة · <span class="ev early">دليل أولي</span> دراسات معملية أو على الحيوانات أو رصدية لا تثبت السبب.</p>
<p class="note">هذه الصفحة للتثقيف العام ولا تغني عن استشارة طبيب أو أخصائي تغذية، خصوصاً مع وجود حالة صحية أو أدوية أو حمل. الطعام لا يعالج الأمراض.</p>
<section class="related"><h2>مقالات أخرى</h2><div class="grid">{related}</div></section>
</article>
</main>
""" + FOOT)

HUB = (HEAD.replace('{title}', 'فوائد الأطعمة وقيمتها الغذائية بالدليل العلمي | زنها')
       .replace('{ogtype}', 'website').replace('{og}', 'og.jpg').replace('{ogt}', 'فوائد الأطعمة بالدليل العلمي') + """<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ فوائد الأطعمة</nav>
<h1><span class="hl">فوائد الأطعمة</span> بالدليل العلمي</h1>
<p class="lead">كل مقال هنا بيقولك إيه اللي الدراسات أثبتته فعلاً عن الأكلة، وإيه اللي لسه تجارب معمل، مع السعرات والقيمة الغذائية، والكمية المناسبة، ومين لازم ياخد باله.</p>
<div class="grid">{cards}</div>
<p class="note" style="font-size:16px">محتاج أرقام السعرات؟ شوف <a href="/calories/table/"><b>جدول السعرات الحرارية</b></a> أو <a href="/calories/"><b>احسب احتياجك اليومي</b></a>.</p>
""" + CTA.replace('{', '{{').replace('}', '}}') + """
</main>
""" + FOOT)

if __name__ == '__main__':
    main()
