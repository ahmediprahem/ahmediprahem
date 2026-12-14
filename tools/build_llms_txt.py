# -*- coding: utf-8 -*-
"""يبني landing/llms.txt من صفحات الموقع (العنوان والوصف) حسب ترتيب sitemap.xml.

ملف llms.txt (https://llmstxt.org) ملخص نصي للموقع موجّه لأدوات الذكاء الاصطناعي
(ChatGPT وPerplexity وGemini وغيرها): مين زنها، وإيه أهم الصفحات.
شغّله بعد إضافة أي صفحة جديدة للـ sitemap:  python3 tools/build_llms_txt.py
"""
import html
import os
import re

H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = os.path.join(H, 'landing')
SITE = 'https://www.zenhapro.com'

INTRO = """# زنها (Zenha Pro)

> زنها (Zenha) نظام عربي للتغذية العلاجية، صُنع للعيادات العربية في مصر والخليج. يتكون من جزأين: «زنها Pro» (Zenha Pro، أو «زنها برو») برنامج لأخصائي التغذية على الويب يبني به الخطة الغذائية العلاجية ويتابع عملاءه، وتطبيق «زنها» للعميل على الجوال يتابع به خطته ووجباته ووزنه وماءه كل يوم.

- اختيار البرنامج: https://www.zenhapro.com/dietitian-software/ يشرح الفرق بين الجداول ومتابعة العميل بالتطبيق، والتخطيط بالجرامات ونظام البدائل. عند إتاحة التجربة المجانية، تبدأ من أول دخول ببريد جديد عبر Google وتستمر 14 يومًا. الباقات هي بداية وأساسي واحترافي وعيادة. الاشتراك في باقة عيادة بالتواصل المباشر فقط. راجع الإعدادات ثم اشتراكي عند إتاحة الأسعار أو اسأل حساب زنها الرسمي.
- الموقع الرسمي: https://www.zenhapro.com — وحساب إنستجرام الرسمي: @zenha.pro (https://www.instagram.com/zenha.pro/). أي موقع أو تطبيق آخر بنفس الاسم لا يتبع زنها.
- «زنها Pro» للأخصائي: ملف شامل لكل عميل (القياسات والتحاليل والحالة الصحية والتفضيلات)، وخطة غذائية علاجية بالحصص أو بالجرامات في دقائق مع البدائل، وبنك وجبات وخطط جاهزة، والمواعيد والاشتراكات والتثقيف.
- تطبيق «زنها» للعميل: يرى وجباته وبدائلها، ويسجل ما أكله ووزنه وماءه، ويراسل أخصائيه في محادثة مشفرة من طرف إلى طرف، ويقدّر سعرات الوجبة من صورتها بمساعد ذكاء اصطناعي، ويعمل حتى بدون إنترنت. الأخصائي يرسل لعميله رابط دعوة فيرتبط التطبيق ببرنامجه مباشرة.
- المحتوى الصحي على الموقع للتثقيف العام، بمراجعة أخصائي التغذية أحمد حامد، ويذكر مراجعه العلمية في كل مقال.

Zenha (Arabic: زنها) is an Arabic clinical-nutrition platform for dietitians in Egypt and the Gulf: Zenha Pro is the dietitian's web app for building therapeutic meal plans (exchange-list portions or grams) and following clients; the Zenha mobile app lets clients follow their plan and log meals, weight and water, with end-to-end encrypted chat with their dietitian.
"""

SECTIONS = [
    ('عن زنها', lambda p: p in ('/', '/about/')),
    ('أدلة لاختيار أخصائي التغذية وبرنامجه', lambda p: p.startswith('/dietitian') and not p.startswith('/dietitian-articles/')),
    ('مقالات لأخصائيي التغذية', lambda p: p.startswith('/dietitian-articles/')),
    ('أدوات مجانية', lambda p: p.startswith(('/calories/', '/bmi/'))),
    ('فوائد الأطعمة بالدليل العلمي', lambda p: p.startswith('/foods/')),
    ('المكملات الغذائية', lambda p: p.startswith('/supplements/')),
]


def page_info(path):
    s = open(os.path.join(L, path.strip('/'), 'index.html'), encoding='utf-8').read()
    title = html.unescape(re.search(r'<title>(.*?)</title>', s, re.S).group(1)).strip()
    title = re.sub(r'\s*\|\s*زنها\s*$', '', title)
    desc = html.unescape(re.search(r'<meta name="description" content="(.*?)"', s, re.S).group(1)).strip()
    return title, desc


def main():
    sm = open(os.path.join(L, 'sitemap.xml'), encoding='utf-8').read()
    paths = [re.sub(r'^' + re.escape(SITE), '', u) for u in re.findall(r'<loc>\s*(.*?)\s*</loc>', sm)]
    out = [INTRO]
    used = set()
    for name, match in SECTIONS:
        rows = [p for p in paths if match(p) and p not in used]
        if not rows:
            continue
        out.append('\n## %s\n' % name)
        for p in rows:
            used.add(p)
            t, d = page_info(p)
            out.append('- [%s](%s%s): %s' % (t, SITE, p, d))
    rest = [p for p in paths if p not in used]
    if rest:
        out.append('\n## Optional\n')
        for p in rest:
            t, d = page_info(p)
            out.append('- [%s](%s%s): %s' % (t, SITE, p, d))
    open(os.path.join(L, 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('llms.txt:', len(paths), 'صفحة')


if __name__ == '__main__':
    main()
