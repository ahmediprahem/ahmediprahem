# -*- coding: utf-8 -*-
"""يبني صفحة «جدول السعرات الحرارية» للموقع التعريفي من قاعدة أغذية زنها (src/athlete.json):
   landing/calories/table/index.html  +  landing/calories/table/calorie-table.pdf (يحتاج Playwright)
   المصدر: الأصناف P001–P122 من USDA FoodData Central (SR Legacy)؛ أرقام FDC من data_sources/Diet_Pro_Athlete.xlsx.
   الأصناف المحلية L001–L017 لا تُنشر لأن مصدرها غير موثّق.
   التشغيل: python3 tools/build_calorie_table.py [--no-pdf]"""
import json, os, re, sys, html, subprocess

H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(H, 'landing', 'calories', 'table')
URL = 'https://www.zenhapro.com/'
PAGE = URL + 'calories/table/'
UPDATED = '2026-12-08'

# حصة شائعة لكل صنف (الوصف، الجرامات) — الجرامات من القياسات المنزلية لـ USDA لنفس الصنف
SERV = {
 'P001': ('كوب', 158), 'P002': ('كوب', 185), 'P003': ('كوب', 202), 'P004': ('كوب', 185), 'P005': ('كوب', 105),
 'P006': ('كوب (مكرونة صدف)', 64), 'P007': ('كوب', 97), 'P008': ('كوب', 157), 'P009': ('كوب', 182), 'P010': ('كوب', 140),
 'P011': ('كوب', 185), 'P012': ('ثلث كوب', 27), 'P013': ('كوب', 234), 'P014': ('شريحة', 29), 'P015': ('شريحة', 32),
 'P016': ('رغيف صغير', 28), 'P017': ('رغيف كبير', 64), 'P018': ('رغيف متوسط', 49), 'P019': ('حبة متوسطة', 167),
 'P020': ('حبة متوسطة', 173), 'P021': ('حبة صغيرة', 60), 'P022': ('حبة متوسطة', 151), 'P023': ('كوز صغير', 89),
 'P025': ('كوب', 198), 'P026': ('ملعقة كبيرة', 12), 'P027': ('كوب', 164), 'P028': ('كوب', 177), 'P029': ('كوب', 172),
 'P030': ('كوب', 179), 'P031': ('كوب', 170), 'P032': ('كوب', 171), 'P033': ('ملعقة كبيرة', 15), 'P034': ('قرص', 17),
 'P035': ('نصف صدر', 86), 'P036': ('فخذ', 116), 'P037': ('حصة 85 جم', 85), 'P038': ('حصة 85 جم', 85), 'P039': ('حصة 85 جم', 85),
 'P040': ('حصة 85 جم', 85), 'P041': ('حصة 85 جم', 85), 'P042': ('بيضة كبيرة', 50), 'P043': ('بيضة متوسطة', 44),
 'P044': ('بياض بيضة كبيرة', 33), 'P045': ('علبة', 165), 'P046': ('حصة 85 جم', 85), 'P047': ('حصة 85 جم', 85),
 'P048': ('فيليه', 87), 'P049': ('فيليه', 180), 'P050': ('4 حبات كبيرة', 22), 'P051': ('علبة', 92), 'P052': ('سكوب (ثلث كوب)', 32),
 'P053': ('نصف كوب', 113), 'P054': ('شريحة', 28), 'P055': ('شريحة', 28), 'P056': ('كوب', 245), 'P057': ('كوب', 244),
 'P058': ('كوب', 244), 'P059': ('علبة', 170), 'P060': ('كوب', 245), 'P061': ('علبة', 170), 'P062': ('كوب', 245),
 'P063': ('ملعقة كبيرة', 13.5), 'P064': ('ملعقة كبيرة', 14), 'P065': ('ملعقة كبيرة', 13.6), 'P066': ('مكعب صغير', 5),
 'P067': ('ملعقة كبيرة', 12.8), 'P068': ('ملعقتان كبيرتان', 32), 'P069': ('ملعقة كبيرة', 15), 'P070': ('23 حبة', 28),
 'P071': ('7 حبات', 28), 'P072': ('حفنة صغيرة', 28), 'P073': ('49 حبة', 28), 'P074': ('حفنة صغيرة', 28), 'P075': ('كوب مكعبات', 150),
 'P076': ('حفنة صغيرة', 28), 'P077': ('حبة كبيرة', 4.4), 'P078': ('موزة كبيرة', 136), 'P079': ('تفاحة متوسطة', 182),
 'P080': ('برتقالة صغيرة', 96), 'P081': ('تمرة', 24), 'P082': ('تمرة', 7.1), 'P083': ('10 حبات', 49), 'P084': ('كوب مكعبات', 152),
 'P085': ('شريحة متوسطة', 69), 'P086': ('حبة كبيرة', 18), 'P087': ('ثمرة', 336), 'P088': ('حبة متوسطة', 178), 'P089': ('شريحة', 166),
 'P090': ('حبة', 282), 'P091': ('حبة متوسطة', 50), 'P092': ('حبة', 69), 'P093': ('كوب', 148), 'P094': ('حفنة صغيرة', 28),
 'P095': ('كوب', 248), 'P096': ('ملعقة كبيرة', 21), 'P097': ('ملعقة صغيرة', 4.2), 'P098': ('ملعقة كبيرة', 20), 'P099': ('مربع 28 جم', 28),
 'P100': ('حبة متوسطة', 123), 'P101': ('نصف كوب شرائح', 52), 'P102': ('كوب مقطّع', 47), 'P103': ('نصف كوب', 10), 'P104': ('كوب مقطّع', 149),
 'P105': ('حبة كبيرة', 164), 'P106': ('كوب مبشور', 110), 'P107': ('نصف كوب', 78), 'P108': ('كوب', 180), 'P109': ('كوب شرائح', 180),
 'P110': ('كوب', 99), 'P111': ('نصف كوب', 80), 'P112': ('كوب', 87), 'P113': ('كوب مهروس', 245), 'P114': ('نصف كوب', 62),
 'P115': ('كوب', 125), 'P116': ('حبة متوسطة', 110), 'P117': ('كوب شرائح', 70), 'P118': ('كوب مقطّع', 89), 'P119': ('كوب', 237),
 'P120': ('كوب', 237),
}
SKIP = {'P024', 'P121', 'P122'}           # أسماء علامات تجارية
ORDER = ['نشويات وحبوب', 'بقوليات', 'بروتين', 'ألبان', 'خضروات', 'فواكه وسكريات', 'دهون ومكسرات', 'مشروبات']
SLUG = {'نشويات وحبوب': 'grains', 'بقوليات': 'legumes', 'بروتين': 'protein', 'ألبان': 'dairy', 'خضروات': 'vegetables',
        'فواكه وسكريات': 'fruits', 'دهون ومكسرات': 'fats', 'مشروبات': 'drinks'}
TITLE_G = {'نشويات وحبوب': 'السعرات الحرارية في النشويات والخبز والأرز', 'بقوليات': 'السعرات الحرارية في البقوليات',
           'بروتين': 'السعرات الحرارية في اللحوم والدجاج والسمك والبيض', 'ألبان': 'السعرات الحرارية في الألبان والجبن',
           'خضروات': 'السعرات الحرارية في الخضروات', 'فواكه وسكريات': 'السعرات الحرارية في الفواكه والسكريات',
           'دهون ومكسرات': 'السعرات الحرارية في الزيوت والمكسرات', 'مشروبات': 'السعرات الحرارية في المشروبات'}

def fmt(x, d=0):
    s = ('%.' + str(d) + 'f') % x
    return s.rstrip('0').rstrip('.') if d else s

def load():
    foods = json.load(open(os.path.join(H, 'src', 'athlete.json'), encoding='utf-8'))['foods']
    fdc = json.load(open(os.path.join(H, 'tools', 'calorie_table_fdc.json'), encoding='utf-8'))
    rows = []
    for f in foods:
        if not f['id'].startswith('P') or f['id'] in SKIP: continue
        assert f['id'] in SERV and f['id'] in fdc, f['id']
        sl, sg = SERV[f['id']]
        rows.append(dict(id=f['id'], g=f['g'], n=f['n'], k=f['k'], p=f['p'], c=f['c'], f=f['f'], sl=sl, sg=sg,
                         sk=round(f['k'] * sg / 100), fdc=fdc[f['id']]))
    return rows

def table(rows, pdf=False):
    out = []
    for g in ORDER:
        rs = [r for r in rows if r['g'] == g]
        if not rs: continue
        out.append('<section class="grp" id="%s"><h2>%s</h2><div class="tw"><table><thead><tr><th>الصنف</th><th>سعرات / 100 جم</th>'
                   '<th>حصة شائعة</th><th>بروتين</th><th>كربوهيدرات</th><th>دهون</th></tr></thead><tbody>' % (SLUG[g], TITLE_G[g]))
        for r in rs:
            out.append('<tr data-n="%s"><th scope="row">%s</th><td><b>%s</b></td><td>%s <small>(%s جم)</small> = <b>%s</b> سعر</td>'
                       '<td>%s جم</td><td>%s جم</td><td>%s جم</td></tr>' % (
                html.escape(r['n']), html.escape(r['n']), fmt(r['k']), r['sl'], fmt(r['sg'], 1), r['sk'],
                fmt(r['p'], 1), fmt(r['c'], 1), fmt(r['f'], 1)))
        out.append('</tbody></table></div></section>')
    return '\n'.join(out)

FAQ = [
 ('كام سعر حراري في البيضة المسلوقة؟', 'البيضة الكبيرة المسلوقة (حوالي 50 جم) فيها حوالي 78 سعراً حرارياً، و155 سعراً في كل 100 جم.'),
 ('كام سعر حراري في الموزة؟', 'الموزة الكبيرة (حوالي 136 جم) فيها حوالي 121 سعراً، و89 سعراً في كل 100 جم.'),
 ('كام سعر حراري في كوب الأرز المطبوخ؟', 'كوب الأرز الأبيض المطبوخ (حوالي 158 جم) فيه حوالي 205 سعرات.'),
 ('ليه السعرات في الأكل النيء غير المطبوخ؟', 'لأن الطبخ بيغيّر وزن الأكل: الأرز والمكرونة بيشربوا مية فوزنهم يزيد وسعرات الـ100 جم تقل، واللحوم بتفقد مية فسعرات الـ100 جم تزيد. علشان كده لازم تقارن بنفس الحالة (نيء أو مطبوخ).'),
 ('الأرقام دي جاية منين؟', 'من قاعدة بيانات وزارة الزراعة الأمريكية USDA FoodData Central (إصدار SR Legacy)، وهي من أشهر المراجع العلمية لتركيب الأغذية. الحصص الشائعة محسوبة من الأوزان المنزلية في نفس القاعدة.'),
]

def build():
    rows = load()
    tab = table(rows)
    n = len(rows)
    T = 'جدول السعرات لكل 100 جرام وللحصة مع PDF | زنها'
    D = 'جدول السعرات الحرارية لـ%d صنف من الأطعمة لكل 100 جرام وللحصة الشائعة (كوب، حبة، ملعقة)، مع البروتين والكربوهيدرات والدهون، وملف PDF للتحميل. المصدر: USDA.' % n
    faq_ld = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": "جدول السعرات الحرارية لجميع الأطعمة", "url": PAGE, "inLanguage": "ar", "dateModified": UPDATED,
         "isPartOf": {"@id": URL + "#website"}, "publisher": {"@id": URL + "#org"}},
        {"@type": "Dataset", "name": "جدول السعرات الحرارية للأطعمة (لكل 100 جم)", "description": D, "url": PAGE, "inLanguage": "ar",
         "isBasedOn": "https://fdc.nal.usda.gov/", "license": "https://creativecommons.org/publicdomain/zero/1.0/",
         "creator": {"@id": URL + "#org"}, "distribution": [{"@type": "DataDownload", "encodingFormat": "application/pdf", "contentUrl": PAGE + "calorie-table.pdf"}]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": URL},
            {"@type": "ListItem", "position": 2, "name": "حاسبة السعرات الحرارية", "item": URL + "calories/"},
            {"@type": "ListItem", "position": 3, "name": "جدول السعرات الحرارية", "item": PAGE}]},
        faq_ld]}
    logo = re.search(r'(<svg style="color:#16324A".*?</svg>)', open(os.path.join(H, 'landing', 'calories', 'index.html'), encoding='utf-8').read(), re.S).group(1)
    css = re.search(r'<style>(.*?)</style>', open(os.path.join(H, 'landing', 'calories', 'index.html'), encoding='utf-8').read(), re.S).group(1)
    chips = ''.join('<a class="chip" href="#%s">%s</a>' % (SLUG[g], g) for g in ORDER)
    faqh = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (q, a) for q, a in FAQ)
    srcs = ' · '.join('<a href="https://fdc.nal.usda.gov/food-details/%d/nutrients" rel="nofollow noopener" target="_blank">%s</a>' % (r['fdc'], html.escape(r['n'])) for r in rows)
    page = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%(T)s</title>
<meta name="description" content="%(D)s">
<link rel="canonical" href="%(PAGE)s">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="زنها Pro"><meta property="og:locale" content="ar_AR">
<meta property="og:url" content="%(PAGE)s"><meta property="og:title" content="جدول السعرات الحرارية لجميع الأطعمة (لكل 100 جم) + PDF">
<meta property="og:description" content="%(D)s"><meta property="og:image" content="%(URL)simg/og-calorie-table.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="جدول السعرات الحرارية لجميع الأطعمة + PDF">
<meta name="twitter:description" content="السعرات والبروتين والكربوهيدرات والدهون لـ%(n)d صنف، لكل 100 جم وللحصة الشائعة."><meta name="twitter:image" content="%(URL)simg/og-calorie-table.jpg">
<meta name="theme-color" content="#F5FAF9">
<link rel="icon" href="/img/mark.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48 32x32 16x16">
<link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/img/icon-180.png"><link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">%(LD)s</script>
<style>%(CSS)s
.wrap{width:min(1080px,100%% - 32px)}
.tools{position:sticky;top:0;z-index:5;background:var(--bg);padding:12px 0;display:grid;gap:10px}
#q{width:100%%}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{font-size:14px;font-weight:700;padding:6px 14px;border-radius:999px;background:#fff;color:var(--deep);text-decoration:none;box-shadow:inset 0 0 0 1.5px rgba(14,127,114,.25)}
.grp h2{font-size:clamp(20px,3vw,25px);margin:30px 0 10px}
.tw{overflow-x:auto;border-radius:14px;box-shadow:0 8px 22px rgba(22,50,74,.08)}
.tw table{margin:0;min-width:640px;font-size:15px}.tw th[scope=row]{font-weight:700;background:#fff;position:sticky;right:0}
.tw td small{color:var(--mut)}.tw tbody tr:hover td,.tw tbody tr:hover th{background:#F2FBF8}
.dl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0 8px}
#none{display:none;color:var(--mut);margin:20px 0}
.srcs{font-size:13px;line-height:2}
@media (max-width:620px){.tools{position:static}.chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.chip{white-space:nowrap}.tw table{font-size:14px}}
</style>
</head>
<body>
<header><div class="wrap"><a class="logo" href="/" aria-label="زنها Pro — الصفحة الرئيسية">%(LOGO)s</a><a class="btn ghost" href="/calories/">حاسبة السعرات</a></div></header>
<main class="wrap">
<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ <a href="/calories/">حاسبة السعرات</a> ‹ جدول السعرات</nav>
<h1><span class="hl">جدول السعرات</span> الحرارية لجميع الأطعمة</h1>
<p class="lead">السعرات الحرارية لـ%(n)d صنف من الأكل لكل 100 جرام، ومعاها حصة شائعة زي الكوب والحبة والملعقة، والبروتين والكربوهيدرات والدهون. ابحث باسم الأكلة أو اختار المجموعة، أو نزّل الجدول كامل PDF.</p>
<div class="dl"><a class="btn" href="calorie-table.pdf" download>تحميل الجدول PDF</a><a class="btn ghost" href="/calories/">احسب احتياجك اليومي</a></div>
<div class="tools"><input id="q" type="search" placeholder="ابحث عن أكلة… مثلاً: بيض، موز، أرز" aria-label="ابحث في الجدول"><div class="chips">%(CHIPS)s</div></div>
<p id="none">مفيش نتيجة. جرّب اسم تاني (مثلاً «دجاج» بدل «فراخ»).</p>
%(TAB)s
<article>
<h2>ازاي تستخدم الجدول؟</h2>
<ul>
<li><b>سعرات / 100 جم:</b> علشان تقارن الأكلات ببعض بنفس الوزن، أو تحسب أي كمية بالميزان: السعرات = (الوزن بالجرام ÷ 100) × رقم الجدول.</li>
<li><b>حصة شائعة:</b> سعرات كمية بتاكلها فعلاً (كوب، حبة، ملعقة) بدون ميزان.</li>
<li><b>نيء ولا مطبوخ:</b> اتأكد إنك بتقرا سطر نفس الحالة، لأن الطبخ بيغيّر الوزن والسعرات في الـ100 جم.</li>
<li>الزيت والسمنة اللي بتتطبخ بيهم الأكلة مش محسوبين في الأصناف المطبوخة؛ ملعقة الزيت الكبيرة لوحدها حوالي 120 سعر.</li>
</ul>
<h2>أسئلة شائعة</h2>
%(FAQ)s
<section class="cta"><h2>إنت أخصائي تغذية؟</h2><p>«زنها Pro» بيبني الخطة الغذائية بالحصص أو بالجرامات من نفس قاعدة الأغذية دي، بالبدائل والقياسات المنزلية، ويبعتها لتطبيق عميلك في ثواني.</p><div class="row"><a class="btn" href="/dietitian-software/">استكشف برنامج الأخصائي</a><a class="btn ghost" href="https://login.zenhapro.com/">تسجيل الدخول</a></div></section>
<h2>المصدر</h2>
<p>U.S. Department of Agriculture, Agricultural Research Service. FoodData Central — SR Legacy (2018). <a href="https://fdc.nal.usda.gov/" rel="nofollow noopener" target="_blank">fdc.nal.usda.gov</a>. القيم لكل 100 جم من الجزء المأكول؛ الحصص الشائعة من الأوزان المنزلية في نفس القاعدة ومقرّبة.</p>
<details><summary>رابط كل صنف في قاعدة USDA</summary><p class="srcs">%(SRCS)s</p></details>
<p class="note">آخر تحديث: %(UPDATED)s. الأرقام متوسطات وتختلف حسب النوع وطريقة التحضير، والصفحة للتثقيف العام ولا تغني عن أخصائي تغذية.</p>
</article>
</main>
<footer><div class="wrap">© <span id="yr">2026</span> زنها Pro — <a href="/">نظام أخصائي التغذية</a> · <a href="/calories/">حاسبة السعرات الحرارية</a></div></footer>
<script>
(function(){
  document.getElementById('yr').textContent=new Date().getFullYear();
  var q=document.getElementById('q'),rows=[].slice.call(document.querySelectorAll('tr[data-n]')),grps=[].slice.call(document.querySelectorAll('.grp')),none=document.getElementById('none');
  var norm=function(s){return s.replace(/[\\u064B-\\u0652\\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()};
  var SYN={'فراخ':'دجاج','عيش':'خبز','بيضه':'بيض','جبنه':'جبن','لبن':'حليب','مكرونه':'معكرونه','بسله':'بازلاء','كوسه':'كوسا','بطاطا':'بطاطا','زبادى':'زبادي','جمبري':'روبيان'};
  q.addEventListener('input',function(){
    var v=norm(q.value.trim()),any=false;Object.keys(SYN).forEach(function(k){if(v.indexOf(norm(k))>-1)v=v.replace(norm(k),norm(SYN[k]))});
    rows.forEach(function(r){var w=norm(r.getAttribute('data-n')).split(/[\\s()\\/،—-]+/),ok=!v||w.some(function(x){return x.indexOf(v)===0||x.indexOf('ال'+v)===0});r.hidden=!ok;if(ok)any=true});
    grps.forEach(function(g){g.hidden=!g.querySelector('tr[data-n]:not([hidden])')});none.style.display=any?'none':'block';
  });
})();
</script>
</body>
</html>
''' % dict(T=T, D=D, PAGE=PAGE, URL=URL, n=n, LD=json.dumps(ld, ensure_ascii=False), CSS=css, LOGO=logo, CHIPS=chips, TAB=tab,
           FAQ=faqh, SRCS=srcs, UPDATED=UPDATED)
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)

    # نسخة الطباعة للـ PDF
    pdf_html = '''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:P;src:url(../../fonts/plex-ar-400.woff2)}@font-face{font-family:P;font-weight:700;src:url(../../fonts/plex-ar-700.woff2)}
@font-face{font-family:P;src:url(../../fonts/plex-lat-400.woff2);unicode-range:U+0000-00FF}@font-face{font-family:P;font-weight:700;src:url(../../fonts/plex-lat-700.woff2);unicode-range:U+0000-00FF}
@page{size:A4;margin:14mm 12mm 16mm}body{font-family:P,sans-serif;color:#16324A;font-size:10.5pt}
.head{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #12A88E;padding-bottom:8px;margin-bottom:6px}
.head h1{font-size:20pt;margin:0}.head img{height:34px}.sub{color:#4A5E70;margin:4px 0 10px}
h2{font-size:13pt;margin:14px 0 6px;color:#0E7F72;break-after:avoid}
table{width:100%%;border-collapse:collapse;break-inside:auto}tr{break-inside:avoid}th,td{border-bottom:1px solid #dfe7ec;padding:4px 6px;text-align:start}
thead th{background:#E9F6F2;font-size:9.5pt}tbody th{font-weight:700}td small{color:#7B8C9B}
.tw{overflow:visible}.foot{margin-top:14px;font-size:8.5pt;color:#4A5E70;border-top:1px solid #dfe7ec;padding-top:8px}
</style></head><body>
<div class="head"><div><h1>جدول السعرات الحرارية للأطعمة</h1><div class="sub">لكل 100 جرام وللحصة الشائعة — %(n)d صنفاً</div></div><img src="../../img/icon-192.png" alt=""></div>
%(TAB)s
<div class="foot">المصدر: USDA FoodData Central — SR Legacy (2018). القيم متوسطات للجزء المأكول ولا تشمل زيت الطهي. للتثقيف العام ولا تغني عن أخصائي تغذية.<br>
www.zenhapro.com/calories/table — زنها Pro: نظام أخصائي التغذية. آخر تحديث %(UPDATED)s.</div>
</body></html>''' % dict(n=n, TAB=table(rows, True), UPDATED=UPDATED)
    tmp = os.path.join(OUT, '_print.html')
    open(tmp, 'w', encoding='utf-8').write(pdf_html)
    if '--no-pdf' not in sys.argv:
        js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();"
              "await p.goto('file://'+process.argv[1]);await p.waitForTimeout(400);"
              "await p.pdf({path:process.argv[2],format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',"
              "footerTemplate:'<div style=\"font-size:8px;width:100%;text-align:center;color:#7B8C9B\"><span class=\"pageNumber\"></span> / <span class=\"totalPages\"></span></div>',"
              "margin:{top:'14mm',bottom:'16mm',left:'12mm',right:'12mm'}});await b.close()})()")
        subprocess.check_call(['node', '-e', js, tmp, os.path.join(OUT, 'calorie-table.pdf')])
    os.remove(tmp)
    print('OK', n, 'صنفاً ->', OUT)

if __name__ == '__main__':
    build()
