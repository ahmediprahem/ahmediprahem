# -*- coding: utf-8 -*-
"""يجمع المحرك والواجهة والبيانات والشعار في ملفين: admin.html (واجهة الإدارة) و index.html (قالب المستخدمين — يُفعَّل من ملف يصدّره المدير): py build_web.py"""
import os, json, base64, re
H = os.path.dirname(os.path.abspath(__file__)); R = lambda p: open(os.path.join(H, 'src', p), encoding='utf-8').read() + ('\n' + open(os.path.join(H, 'src', 'grp_core.js'), encoding='utf-8').read() + '\n' + open(os.path.join(H, 'src', 'hx_voice.js'), encoding='utf-8').read() + '\n' + open(os.path.join(H, 'src', 'hx_sticker.js'), encoding='utf-8').read() + '\n' + open(os.path.join(H, 'src', 'hx_doc.js'), encoding='utf-8').read() if p == 'hx_crypto.js' else '')
import runpy; runpy.run_path(os.path.join(H, "tools", "articles_build.py"))      # 3.00: مقالات زنها (src/nc_articles.js + worker/site/static/art/) قبل الدمج
# خط الثيم الزجاجي (IBM Plex Sans Arabic — رخصة OFL في assets/fonts) مضمَّن data: بلا اتصال خارجي
RANGES = {'arabic': 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC', 'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
def font_css():
    out = ''
    for w in (400, 700):
        for sub, rng in RANGES.items():
            b = base64.b64encode(open(os.path.join(H, 'assets', 'fonts', 'ibm-plex-sans-arabic-%s-%d-normal.woff2' % (sub, w)), 'rb').read()).decode()
            out += "@font-face{font-family:'Hissa Plex';font-style:normal;font-display:swap;font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (w, b, rng)
    return out
def serif_css():                                  # «حصتي» 0.60: خط النسخ (Amiri) وخط المصحف (Amiri Quran) مجزّآن على العربية، لرسائل العجلة
    out = ''
    for fam, f in (('Hissa Amiri', 'amiri-arabic-400.woff2'), ('Hissa Quran', 'amiri-quran-arabic-400.woff2')):
        out += "@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:400 700;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, base64.b64encode(open(os.path.join(H, 'assets', 'fonts', f), 'rb').read()).decode())
    return out
# 1.30 (طلب المالك): هوية مستلهمة من موقع ولاء بلس — أخضر العلامة ورمادي داكن للنصوص بدل الكحلي، وخطا Alexandria (العناوين) وAlmarai (النص) المجانيان (OFL) بديلين قريبين من Madani Arabic وFF Shamel Rounded التجاريين
WALA = (('#0b1440', '#102D3B'), ('rgba(11,20,64', 'rgba(16,45,59'), ('#1d2a5b', '#2A4654'), ('#253464', '#2F4B59'), ('#55607f', '#69767B'), ('#8a93ad', '#97A3A7'), ('#0f9f73', '#0F8A66'), ('rgba(15,159,115', 'rgba(36,201,154'), ('#0c8a63', '#0C7A5A'), ('#0f8f6b', '#0F8A66'), ('#30d0a0', '#24C99A'), ('#70f0a0', '#7FE3C4'), ('#04261a', '#102D3B'), ('#f4f7fb', '#F4F7F6'))      # 1.36: الهوية الموحدة الجديدة (قرار المالك): كحلي #102D3B، نعناعي #24C99A، خلفية #F4F7F6
def wala(css):
    for a, b in WALA: css = css.replace(a, b).replace(a.upper(), b)
    return css
# 2.51 صفحة دخول «الإبداع والسوشيال»: خط Noto Sans Arabic محلي (رخصة OFL في assets/licenses) وصورة البانر، مضمّنان data:
def kx_css():
    return kx_scope(R('kit_home.css')) + kx_scope(R('soc.css'))
def kx_scope(css):                              # قواعد القسم تغلب أنماط الثيم العامة (بعضها !important) بلا لمس بقية البرنامج
    P = 'html:not(#kq):not(#kw) '
    def sel(m):
        out = []
        for x in m.group(1).split(','):
            x = x.strip()
            out.append(P + x[5:] if x.startswith('html ') else P + x if x.startswith(('#kx', '#soc', 'body')) else x)
        if not any(o.startswith(P) for o in out): return m.group(0)        # إطارات @keyframes وما شابه تبقى كما هي
        return ','.join(out) + '{' + ';'.join(d if '!important' in d or not d.strip() else d + '!important' for d in m.group(2).split(';')) + '}'
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'([^{}]+?)\{([^{}]*)\}', lambda m: m.group(0) if m.group(1).strip().startswith('@') else sel(m), css)
NC_JS = ('nc_core.js', 'nc_room.js', 'nc_voice.js', 'nc_book.js', 'nc_board.js', 'nc_ai.js', 'nc_kit.js', 'nc_video.js', 'nc_tr.js', 'nc_gloss.js', 'nc_st.js', 'nc_session.js')      # 2.72 nc_session.js آخر واحد: بيلف ncOn وmain وsave. 2.69 nc_kit.js آخر واحد: واجهة الكيت فوق نفس المنطق
def nc_scope(css):                              # 2.61 Nutrition Coffee: الثيم يفرض !important على كل <button>؛ نرفع أولوية #nc ونضيف !important لخصائص الشكل في قواعد الأزرار فقط
    P = 'html:not(#kq):not(#kw) '
    js = ''.join(R(f) for f in NC_JS + ('nc_guest.js',))
    BC = set(c for m in re.finditer(r'<button[^>]*?class="([^"]*)"', js) for c in re.findall(r'[a-z][a-z0-9-]*', re.sub(r"'\s*\+[^+]*\+\s*'", ' ', m.group(1))))
    PROP = re.compile(r'^\s*(background(-color|-image)?|color|border(-[a-z-]+)?|box-shadow)\s*:')
    def isbtn(x):
        last = re.split(r'[\s>+~]+', x.strip())[-1]
        return bool(re.search(r'(^|[^-\w])button\b', last)) or any(c in BC for c in re.findall(r'\.([a-z][a-z0-9-]*)', last))
    def sel(m):
        xs = [x.strip() for x in m.group(1).split(',')]
        if not any(x.startswith('#nc') for x in xs): return m.group(0)
        out = [P + x if x.startswith('#nc') else x for x in xs]; b = any(isbtn(x) for x in xs)
        return ','.join(out) + '{' + ';'.join(d + '!important' if b and PROP.match(d) and '!important' not in d else d for d in m.group(2).split(';')) + '}'
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'([^{}]+?)\{([^{}]*)\}', lambda m: m.group(0) if m.group(1).strip().startswith('@') else sel(m), css)
def ns_scope(css):                              # 2.72 «وضع الجلسة» بره #nc (الغرفة بتتصغر): نفس فكرة nc_scope، بأولوية أعلى من أزرار الثيم
    P = 'html:not(#kq):not(#kw) '
    BC = set(re.findall(r'class="(ns-[a-z0-9-]+)', R('nc_session.js'))) | {'ns-b', 'ns-ic', 'ns-tool', 'ns-vote', 'ns-lnk', 'ns-fab', 'ns-tabs', 'ns-chip'}
    def sel(m):
        xs = [x.strip() for x in m.group(1).split(',')]
        if not any(x.startswith(('.ns', 'body.ns', '#nc ')) for x in xs): return m.group(0)
        b = any(c in BC for x in xs for c in re.findall(r'\.([a-z][a-z0-9-]*)', x)) or any(re.search(r'\bbutton\b', x) for x in xs)
        xs = xs + ['#nc ' + x for x in xs if x.startswith('.ns')]      # 3.05: زراير الجلسة جوه #nc تغلب ريسيت أزرار الغرفة (#nc :where(button))
        return ','.join(P + x for x in xs) + '{' + ';'.join(d + '!important' if d.strip() and '!important' not in d else d for d in m.group(2).split(';')) + '}'
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'([^{}]+?)\{([^{}]*)\}', lambda m: m.group(0) if m.group(1).strip().startswith('@') else sel(m), css)
def nc_fonts():                                   # 2.69 خطوط كيت Nutrition Coffee (OFL): Alexandria متغير للواجهة، وSource Serif 4 لنص الكتاب
    out = ''
    for fam, f, w, rng in (('NC Alexandria', 'nc-alexandria-arabic-wght.woff2', '100 900', RANGES['arabic']), ('NC Alexandria', 'nc-alexandria-latin-wght.woff2', '100 900', RANGES['latin']),
                           ('NC Serif', 'nc-source-serif-4-latin-wght.woff2', '200 900', RANGES['latin']), ('NC Serif', 'nc-source-serif-4-latin-ext-wght.woff2', '200 900', 'U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF')):
        out += "@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (fam, w, base64.b64encode(open(os.path.join(H, 'assets', 'fonts', f), 'rb').read()).decode(), rng)
    return out
def kx_js():
    return R('kit_home.js') + '\n' + R('soc_xel_data.js') + '\n' + R('soc_zmedia_data.js') + '\n' + R('soc_qrlib.js') + '\n' + R('soc_engine.js') + '\n' + R('soc_ui.js') + '\n' + R('soc_ed.js') + '\n' + R('soc_xel.js') + '\n' + R('soc_zmedia.js') + '\n' + R('soc_qr.js') + '\n' + R('nc_core.js') + '\n' + R('nc_room.js') + '\n' + R('nc_voice.js') + '\n' + R('nc_book.js') + '\n' + R('nc_board.js') + '\n' + R('nc_ai.js') + '\n' + R('nc_kit.js') + '\n' + R('nc_video.js') + '\n' + R('nc_tr.js') + '\n' + R('nc_gloss.js') + '\n' + R('nc_st.js') + '\n' + R('nc_articles.js') + '\n' + R('nc_library.js') + '\n' + R('nc_artcard.js') + '\n' + R('nc_sources.js') + '\n' + R('nc_training.js') + '\n' + R('nc_studio.js') + '\n' + R('nc_session.js')

def wala_fonts():
    out = ''
    for fam, f, w in (('Zenha Head', 'alexandria-%s-500-800.woff2', '500 800'),):      # 1.36: IBM Plex Sans Arabic (Hissa Plex) أساسي، وAlexandria للعناوين فقط؛ أُزيل Almarai
        for sub, rng in RANGES.items():
            fn = os.path.join(H, 'assets', 'fonts', f % sub)
            if os.path.exists(fn): out += "@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (fam, w, base64.b64encode(open(fn, 'rb').read()).decode(), rng)
    return out
# 1.38 نظام ألوان Digital Wellness (قرار المالك): خريطة من الهوية السابقة إلى اللوحة المعتمدة، تُطبَّق على ملفي «زنها Pro» فقط (لا تطبيق العميل)
DW = (('#102D3B', '#172D43'), ('rgba(16,45,59', 'rgba(23,45,67'), ('rgba(16, 45, 59', 'rgba(23, 45, 67'), ('#24C99A', '#287E91'), ('rgba(36,201,154', 'rgba(40,126,145'), ('rgba(0,206,139', 'rgba(87,201,179'),
      ('#1FB88C', '#1F6474'), ('#0F8A66', '#246F80'), ('#7FE3C4', '#57C9B3'), ('#E7F7F1', '#DCECEB'), ('#F4F7F6', '#F4F7FA'), ('#E6EBE9', '#DCE4EA'), ('#DCE3E0', '#D3DDE5'), ('#69767B', '#5B6B7A'),
      ('#24A879', '#1A7A50'), ('#E7A34B', '#E9A23B'), ('#E66B70', '#C2413B'), ('#8A5A12', '#9A5B00'), ('#B5454A', '#B83A34'), ('#3D7FB0', '#2A6FBA'),
      ('#0F9F73', '#246F80'), ('#00A36C', '#246F80'), ('#0E9F86', '#246F80'), ('#3FBF93', '#57C9B3'), ('#6FE3A9', '#6FD6C2'), ('#5FD49B', '#57C9B3'), ('#7FE7B4', '#6FD6C2'),
      ('#1F9D55', '#1A7A50'), ('#2E9E5E', '#1A7A50'), ('#1E8C4E', '#1A7A50'), ('#1F7A45', '#1A7A50'), ('#C62F35', '#B83A34'), ('#B3261E', '#B83A34'), ('#C0392B', '#B83A34'), ('#B25E00', '#9A5B00'), ('#D08A00', '#9A5B00'),
      ('--g-cb:#f59e0b', '--g-cb:#C47F12'), ('--g-pr:#0ea5e9', '--g-pr:#287E91'), ('--g-ft:#a855f7', '--g-ft:#7B68B5'), ('--g-ok:#10b981', '--g-ok:#1A7A50'), ('--g-warn:#f59e0b', '--g-warn:#E9A23B'), ('--g-bad:#ef4444', '--g-bad:#C2413B'))
def dw(t):
    for a, b in DW: t = re.sub(re.escape(a), b, t, flags=re.I)
    return t
def exchange_js():
    # The editor runs in a sandboxed srcdoc. Keep its markup out of template substitutions.
    icon = base64.b64encode(open(os.path.join(H, 'assets', 'zenhapro', 'icon-192.png'), 'rb').read()).decode()
    view = R('exchange/view.html').replace('__ICON__', icon).replace('/*FLOWENGINE*/', R('engine.js')).replace('/*EDITOR*/', R('exchange/editor.js') + '\n' + R('exchange/flow.js') + '\n' + R('exchange/search.js') + '\n' + R('exchange/v4.js') + '\n' + R('exchange/kitchen316_data.js') + '\n' + R('exchange/kitchen316.js'))      # 3.16: مطبخ الورقة بالحصص
    encoded = base64.b64encode(view.encode('utf-8')).decode()
    return R('exchange/model.js') + '\n' + R('exchange/host.js').replace('__VIEW64__', encoded)

def build(mode, tpl):
    t = R('template.html').replace('/*MODE*/', json.dumps(mode)).replace('/*TPL*/', tpl).replace('/*CSS*/', R('style.css')).replace('/*THEMECSS*/', R('theme_linear.css') + font_css() + R('theme_glass.css') + R('theme_cfile.css') + wala(R('theme_zenha_auto.css') + R('theme_zenha.css') + R('theme_mobile.css') + R('theme_gen.css')) + wala_fonts() + R('theme_wala.css') + R('theme_home.css') + R('theme_dw.css') + R('theme_layout.css') + R('zclick.css') + R('cf_wb.css') + R('pro148.css') + R('ntr150.css') + R('cf151.css') + R('gen152.css') + R('gen153.css') + R('home162.css') + R('protect164.css') + R('zds168.css') + R('ix169.css') + R('arch170.css') + R('gen171.css') + R('tabs172.css') + R('sleep174.css') + R('alt175.css') + R('ai176.css') + R('strat179.css') + R('rcp180.css') + R('rcp181.css') + R('imp182.css') + R('plan184.css') + R('aibk185.css') + R('med186.css') + R('train205.css') + R('train206.css') + R('lab207.css') + R('zc311.css') + R('cr300.css') + R('zc312.css') + R('learn315.css') + R('todo223.css') + R('z229_pro.css') + R('zb_pro.css') + R('onb235.css') + R('sbp280.css') + R('flow246.css') + R('flow248.css') + R('gstudio.css') + R('kit.css') + kx_css() + nc_fonts() + nc_scope(R('nc.css') + R('nc_kit.css') + R('nc_video.css') + R('nc_st.css')) + ns_scope(R('nc_session.css')) + R('nc263.css') + nc_scope(R('nc_library.css') + R('nc_studio.css')) + R('nc_artcard.css')).replace('/*ASSETS*/', R('assets.js')).replace('/*DATA*/', R('data.json')).replace('/*ATHLETE*/', R('athlete.json'))
    t = t.replace('<script>/*AUTH*/</script>', '<script>/*G161*/</script><script>/*AUTH*/</script>')      # 1.62 شاشة الدخول بتصميم صفحة الاستقبال (قبل auth.js)
    t = t.replace('/*ICONS*/', R('icons_lucide.js') + '\n/*ICONS*/')      # 1.40: بيانات Lucide قبل وحدة الأيقونات
    t = t.replace('/*ZIZO*/', '/*ZIZO*/\n' + R('zclick.js'))      # 1.40: مؤشر زنها Z-Click (زنها Pro فقط)
    for k, f in (('ICONS', 'icons.js'), ('DIGITS', 'digits.js'), ('ENGINE', 'engine.js'), ('ASSIST', 'assistant.js'), ('RECIPE', 'recipe.js'), ('DTICON', 'dt_icon.js'), ('NATIVE', 'native.js'), ('XLSXR', 'xlsx_read.js'), ('ATHIMP', 'athimport.js'), ('ATHENG', 'athlete.js'), ('DIETS', 'diets.js'), ('DOCX', 'docx.js'), ('SEC', 'sec.js'), ('HXC', 'hx_crypto.js'), ('FORMS', 'forms.js'), ('KITART', 'kit_art.js'), ('ZIZO', 'zizo.js'), ('APP', 'app.js'), ('AUTH', 'auth.js')): t = t.replace('/*%s*/' % k, R(f).replace('/*ATHUI*/', R('athlete_ui.js')).replace('/*ASSISTUI*/', R('assistant_ui.js')).replace('/*HUDUI*/', R('hud_ui.js')).replace('/*BANKUI*/', R('bank_ui.js')).replace('/*DAYSUI*/', R('daydist_ui.js')).replace('/*THEMEUI*/', R('theme_ui.js')).replace('/*SHELLUI*/', R('shell_ui.js')).replace('/*HXUI*/', R('hissati_ui.js')).replace('/*FORMSUI*/', R('forms_ui.js')).replace('/*VAULTUI*/', R('vault_ui.js')).replace('/*MEDUI*/', R('med_ui.js')).replace('/*FEEDUI*/', R('feed_ui.js')).replace('/*WORKUI*/', R('work_ui.js')).replace('/*SUBUI*/', R('sub_ui.js')).replace('/*CHATUI*/', R('chat_ui.js')).replace('/*GRPUI*/', R('grp_ui.js')).replace('/*RICHUI*/', R('rich_ui.js')).replace('/*CHALUI*/', R('chal_ui.js')).replace('/*DIETSUI*/', R('diets_ui.js')).replace('/*READYUI*/', R('ready_ui.js')).replace('/*PLIBUI*/', R('plib_ui.js')).replace('/*CHECKUI*/', R('checkin_ui.js')).replace('/*GYMUI*/', R('gym_ui.js')).replace('/*CFILEUI*/', R('cfile_ui.js') + '\n' + R('cf_wb.js') + '\n' + R('pro148.js') + '\n' + R('ntr150.js') + '\n' + R('cf151.js') + '\n' + R('gen152.js') + '\n' + R('gen153.js') + '\n' + R('msg154.js') + '\n' + R('home162.js') + '\n' + R('protect164.js') + '\n' + R('meas168.js') + '\n' + R('ix169.js') + '\n' + R('arch170.js') + '\n' + R('gen171.js') + '\n' + R('tabs172.js') + '\n' + R('sleep174.js') + '\n' + R('alt175.js') + '\n' + R('ai176.js') + '\n' + R('strat179.js') + '\n' + R('rcp180.js') + '\n' + R('rcp181.js') + '\n' + R('imp182.js') + '\n' + R('imp183.js') + '\n' + R('plan184.js') + '\n' + R('aibk185.js') + '\n' + R('med186.js') + '\n' + R('rt187.js') + '\n' + R('train205.js') + '\n' + R('train206.js') + '\n' + R('lab207.js') + '\n' + R('zc311_data.js') + '\n' + R('zc311.js') + '\n' + R('cr300.js') + '\n' + R('zc312.js') + '\n' + R('learn315.js') + '\n' + R('todo223.js') + '\n' + R('z229_pro.js') + '\n' + R('zb_core.js') + '\n' + R('zb_pro.js') + '\n' + R('onb235.js') + '\n' + R('sbp280.js') + '\n' + R('lim282.js') + '\n' + R('flow246.js') + '\n' + R('flow248.js') + '\n' + R('gstudio.js') + '\n' + R('grams3/host.js') + '\n' + exchange_js() + '\n' + R('kit_ui.js') + '\n' + R('kit_ui2.js') + '\n' + kx_js() + '\n' + R('two318.js') + '\n' + R('w4review.js')).replace('/*GENUI*/', R('gen_ui.js')) if k == 'APP' else R(f))
    t = t.replace('/*KITART2*/', R('kit_art2.js'))
    t = t.replace('/*G161*/', R('zpc.js') + '\n' + R('gate161.js').replace('/*G161IMG*/', 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(H, 'assets', 'login', 'gate_hero.webp'), 'rb').read()).decode()) + '\n' + R('pricing_pub.js'))
    t = t.replace('/*READYIDX*/null', R('readylib/index.json')).replace('/*READYGZ*/', base64.b64encode(open(os.path.join(H, 'src', 'readylib', 'plans.json.gz'), 'rb').read()).decode()).replace('/*READYLIB*/', R('readylib.js')).replace('/*PLIBIDX*/null', R('plib/index.json')).replace('/*PLIBGZ*/', base64.b64encode(open(os.path.join(H, 'src', 'plib', 'plans.json.gz'), 'rb').read()).decode()).replace('/*PLIB*/', R('plib.js'))
    t = t.replace('<script>/*ADMIN*/</script>', '<script>' + R('admin.js').replace("/*PRO_ICONS*/{}", json.dumps({k: base64.b64encode(open(os.path.join(H, 'assets', 'zenhapro', k + '.png'), 'rb').read()).decode() for k in ('icon-192', 'icon-512', 'maskable-512', 'apple-180')})).replace("/*HISSA_SW*/''", json.dumps(R('hissa_sw.js'), ensure_ascii=False).replace('</', '<\\/')) + '</script>' if mode == 'admin' else '')
    return dw(t)
user = build('user', 'null'); admin = build('admin', json.dumps(user).replace('</', '<\\/'))
open(os.path.join(H, 'index.html'), 'w', encoding='utf-8').write(user); open(os.path.join(H, 'admin.html'), 'w', encoding='utf-8').write(admin)

# 0.96: موقع الأخصائيين hessanu (worker/site): index.html بمفتاح المدير العام وعنوان المحطة من site.json، مع الأصول الثابتة
_sc = json.load(open(os.path.join(H, 'worker', 'site', 'site.json'), encoding='utf-8')); _sd = os.path.join(H, 'worker', 'site', 'public'); os.makedirs(_sd, exist_ok=True)
_si = user.replace('ADMIN_PUB=null', 'ADMIN_PUB=' + json.dumps(_sc['admin_pub'], separators=(',', ':')), 1).replace('BASE_SETTINGS=null', 'BASE_SETTINGS=' + json.dumps({"colors": {}, "over": {}, "deleted": [], "custom": [], "hx": dict({"relay": _sc['relay']}, **({"pub": _sc['pub']} if _sc.get('pub') else {}))}, separators=(',', ':'), ensure_ascii=False), 1)
if _sc.get('google_cid'): _si = _si.replace('window.ADMIN_SEED=null;', 'window.ADMIN_SEED=null;window.GOOGLE_CID=' + json.dumps(_sc['google_cid']) + ';window.TRIAL_PUB=' + (json.dumps(_sc['trial_pub'], separators=(',', ':')) if _sc.get('trial_pub') else 'null') + ';', 1)      # 1.65 دخول Google والتجربة المجانية (المعرّف والمفتاح العام فقط)
assert 'ADMIN_PUB=null' not in _si and 'BASE_SETTINGS=null' not in _si, 'لم يُحقن مفتاح المدير في موقع الأخصائيين'
open(os.path.join(_sd, 'index.html'), 'w', encoding='utf-8').write(_si)
import shutil
for _f in os.listdir(os.path.join(H, 'worker', 'site', 'static')):      # 2.07: المجلدات (vendor/ لمكتبات قراءة الفحوص) تُنسخ كاملة
    _src = os.path.join(H, 'worker', 'site', 'static', _f)
    if os.path.isdir(_src): shutil.copytree(_src, os.path.join(_sd, _f), dirs_exist_ok=True)
    else: shutil.copy(_src, os.path.join(_sd, _f))
# 2.63 صفحة ضيوف «نيوترشن كوفي» (/nc/): نفس ملفات الغرفة + nc_guest.js، من غير «زنها Pro» ولا أي مفاتيح
_nd = os.path.join(_sd, 'nc'); os.makedirs(_nd, exist_ok=True)
open(os.path.join(_nd, 'app.js'), 'w', encoding='utf-8').write('\n'.join(R(f) for f in NC_JS + ('nc_guest.js',)))
_ncss = font_css() + wala_fonts() + 'html,body{margin:0;height:100%;background:#FBF8F3}\n' + nc_fonts() + nc_scope(R('nc.css') + R('nc_kit.css') + R('nc_video.css') + R('nc_st.css')) + ns_scope(R('nc_session.css'))      # مضمّن: سياسة الأمان تسمح بالأنماط المضمّنة بس
open(os.path.join(_nd, 'index.html'), 'w', encoding='utf-8').write('<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0F4D3C"><title>نيوترشن كوفي — Nutrition Coffee</title><meta name="description" content="دعوة لغرفة نيوترشن كوفي: صالون علمي صوتي لأخصائيي التغذية من «زنها Pro»."><link rel="icon" href="nc-cup.webp"><meta property="og:type" content="website"><meta property="og:site_name" content="نيوترشن كوفي — Nutrition Coffee"><meta property="og:title" content="☕ دعوة لغرفة على نيوترشن كوفي"><meta property="og:description" content="صالون علمي صوتي لأخصائيي التغذية من «زنها Pro»: نقرأ ونرسم ونتناقش على فنجان قهوة. ادخل باسمك من غير حساب."><meta property="og:image" content="https://hessanu.ah6171317.workers.dev/nc/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="فنجان نيوترشن كوفي الأخضر على شكل كتاب مفتوح"><meta property="og:locale" content="ar_EG"><meta name="twitter:card" content="summary_large_image"><style>' + _ncss + '</style></head><body><div id="nc" role="application" aria-label="نيوترشن كوفي"><p style="font:16px system-ui;text-align:center;margin-top:40vh;color:#0F4D3C">بنجهّز الدعوة…</p></div><noscript><p style="text-align:center">الصفحة محتاجة JavaScript.</p></noscript><script src="app.js"></script></body></html>\n')
# 0.95: واجهة الإدارة على الإنترنت (zenha-admin): نسخة admin.html أصلاً ثابتاً للخادم، مع ترويسات الأمان
os.makedirs(os.path.join(H, 'worker', 'admin', 'public'), exist_ok=True)
open(os.path.join(H, 'worker', 'admin', 'public', 'index.html'), 'w', encoding='utf-8').write(admin)
open(os.path.join(H, 'worker', 'admin', 'public', '_headers'), 'w', encoding='utf-8').write("/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-cache\n  Permissions-Policy: camera=(), microphone=(self), geolocation=(), payment=()\n  Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: 'self'; media-src data: blob:; font-src data:; connect-src 'self' https:; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n")
# 0.3 (إ1): لوحة مالك «زنها» المستقلة — worker/admin/public/console/ (خلف Access نفسه). Alexandria للعناوين والأرقام + Plex للنص، وأيقونات Lucide المحلية
import runpy
_g3=runpy.run_path(os.path.join(H,'tools','grams3','build.py'))
def _console():
    alex = ''.join("@font-face{font-family:'Zn Alexandria';font-style:normal;font-display:swap;font-weight:500 800;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (base64.b64encode(open(os.path.join(H, 'assets', 'fonts', 'alexandria-%s-500-800.woff2' % sub), 'rb').read()).decode(), rng) for sub, rng in RANGES.items())
    open(os.path.join(_sd,'grams-3d.html'),'w',encoding='utf8').write(R(os.path.join('grams3','viewer3d.html')))      # 3.06: عارض الحصص 3D (V8.2) — صفحة مستقلة من غير بيانات
    with open(os.path.join(_sd,'grams-v3.html'),'w',encoding='utf8') as out:
        out.write(_g3['render'](font_css()+alex.replace('Zn Alexandria','Zenha Head'),open(os.path.join(H,'assets','zenhapro','icon-192.png'),'rb').read()))
    t = R(os.path.join('admin_console', 'console.html'))
    du = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'assets', 'admin_icon', f), 'rb').read()).decode()
    t = t.replace('/*FAVICON*/', du('favicon-32.png')).replace('/*APPLE*/', du('apple-180.png'))
    return t.replace('/*FONTS*/', font_css() + alex).replace('/*CSS*/', R(os.path.join('admin_console', 'console.css'))).replace('/*ICONS*/', R('icons_lucide.js') + '\n' + R('sec.js')).replace('/*JS*/', R(os.path.join('admin_console', 'billing_ui.js')) + '\n' + _g3['admin']() + R(os.path.join('admin_console', 'console.js')))
os.makedirs(os.path.join(H, 'worker', 'admin', 'public', 'console'), exist_ok=True)
open(os.path.join(H, 'worker', 'admin', 'public', 'console', 'index.html'), 'w', encoding='utf-8').write(_console())
# 0.7: قابل للتثبيت على سطح المكتب — الأيقونات مضمّنة في الملف (data:) فلا تحتاج دخول Access منفصلاً، وعامل خدمة بنطاق /console/
_ai = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'assets', 'admin_icon', f), 'rb').read()).decode()
open(os.path.join(H, 'worker', 'admin', 'public', 'console', 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps({'id': '/console/', 'name': 'إدارة زنها', 'short_name': 'إدارة زنها', 'description': 'لوحة مالك «زنها»: الأخصائيون، ومستخدمو زنها، والموارد، والنسخ', 'lang': 'ar', 'dir': 'rtl', 'start_url': '/console/', 'scope': '/console/', 'display': 'standalone', 'background_color': '#1E1B4B', 'theme_color': '#1E1B4B',
  'icons': [{'src': _ai('icon-192.png'), 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'}, {'src': _ai('icon-512.png'), 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'}, {'src': _ai('maskable-512.png'), 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
  'shortcuts': [{'name': 'الأخصائيون', 'url': '/console/#/sp'}, {'name': 'مستخدمو زنها', 'url': '/console/#/zu'}, {'name': 'الموارد والحدود', 'url': '/console/#/res'}]}, ensure_ascii=False))
shutil.copy(os.path.join(H, 'src', 'admin_console', 'sw.js'), os.path.join(H, 'worker', 'admin', 'public', 'console', 'sw.js'))
# «حصتي»: تطبيق العميل ملف واحد (hissati.html)، ونسخة المحطة الوسيطة الجاهزة للصق في Cloudflare (worker/relay/dist/worker.js) وهي تقدّمه على «/»
import re
A = R('assets.js'); js = lambda k: json.loads('"' + re.search(k + r':"((?:[^"\\]|\\.)*)"', A).group(1) + '"')
# 0.58: نص المصحف من Tanzil لا يُعدَّل أبداً — نتحقق من بصمته وعدد آياته قبل أي بناء
import hashlib
_qb = open(os.path.join(H, 'assets', 'quran', 'quran-uthmani.txt'), 'rb').read()
assert hashlib.sha256(_qb).hexdigest() == open(os.path.join(H, 'assets', 'quran', 'quran-uthmani.sha256')).read().strip(), 'نص المصحف تغيّر عن نسخة Tanzil الأصلية'
assert sum(1 for l in _qb.decode('utf-8').split('\n') if l and not l.startswith('#')) == 6236, 'عدد آيات المصحف ليس 6236'
# ثيم «إشراق» (sun) يرث كل قواعد «وردة»: نضيف sun بجانب rose في كل محدِّد، ثم يستبدل theme_sun.css المتغيرات
SUN0 = lambda css: css.replace('[data-theme="rose"]', ':is([data-theme="rose"],[data-theme="sun"])')
# 2.07 ثيم «سدو» (sadu) يرث كل قواعد «فيروز» بالطريقة نفسها، ثم يستبدل theme_sadu.css المتغيرات ويضيف النقوش وخط العناوين
SUN = lambda css: SUN0(css).replace('[data-theme="firoz"]', ':is([data-theme="firoz"],[data-theme="sadu"])')
SADU_FONT = lambda: wala_fonts().replace("'Zenha Head'", "'Sadu Head'")
hx = open(os.path.join(H, 'src', 'hissati', 'template.html'), encoding='utf-8').read().replace('/*FONT*/', font_css() + serif_css() + SADU_FONT()).replace('/*CSS*/', SUN(R('hissati/style.css'))).replace('/*THEMES*/', SUN(R('hissati/themes.css') + R('hissati/themes_glass.css') if os.path.exists(os.path.join(H, 'src', 'hissati', 'themes_glass.css')) else R('hissati/themes.css')) + R('hissati/theme_sun.css') + R('hissati/theme_sadu.css')).replace('/*MOTION*/', R('hissati/motion.js')).replace('/*ONB*/', json.dumps([('data:image/webp;base64,' + base64.b64encode(open(os.path.join(H, 'assets', 'onboarding', f), 'rb').read()).decode()) for f in sorted(os.listdir(os.path.join(H, 'assets', 'onboarding'))) if f.endswith('.webp')] if os.path.isdir(os.path.join(H, 'assets', 'onboarding')) else [])).replace('/*LOGO*/', json.dumps(open(os.path.join(H, 'assets', 'zenha', 'logo.svg'), encoding='utf-8').read(), ensure_ascii=False).replace('</', '<\\/')).replace('/*HXC*/', R('hx_crypto.js')).replace('/*FORMS*/', R('forms.js')).replace('/*READYIDX*/null', R('readylib/index.json')).replace('/*READYLIB*/', R('readylib.js')).replace('/*APP*/', R('hissati/wheel_msgs.js') + R('zizo.js') + R('hissati/app.js').replace('/*GRPCL*/', R('hissati/groups.js')).replace('/*QURANH*/', R('hissati/quran.js')).replace('/*KHAMS*/', R('hissati/khams.js').replace('/*QMETA*/null', open(os.path.join(H, 'assets', 'quran', 'meta.json'), encoding='utf-8').read())))
hx = hx.replace('<script>/*KITART*/</script>', '<script>' + R('kit_art.js') + R('kit_art2.js') + '</script>')
hx = hx.replace('/*AIFOOD*/', (R('hissati/ai_food.js') + '\n' + R('hissati/z229.js') + '\n' + R('zb_core.js') + '\n' + R('hissati/zb.js') + '\n' + R('hissati/kit.js')).replace('/*AICAMIMG*/', 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(H, 'assets', 'hissati', 'ai-cam.webp'), 'rb').read()).decode())).replace('/*AIFOODCSS*/', SUN(R('hissati/ai_food.css') + R('hissati/z229.css') + R('hissati/zb.css') + R('hissati/kit.css')))      # 1.28 مساعد الطعام بالذكاء الاصطناعي
open(os.path.join(H, 'hissati.html'), 'w', encoding='utf-8').write(hx)
_dm = os.path.join(H, 'src', 'hissati', 'demo_state.json')
if os.path.exists(_dm):      # نسخة تجريبية للعرض (Artifact): نفس التطبيق بحساب وهمي بلا شبكة
    # 0.60: العنوان يُقرأ بتعبير منتظم (صار «زنها»)، ويفشل البناء إن لم يحدث الاستبدال حتى لا ينكسر بصمت عند أي تغيير اسم لاحق
    _dh, _dn = re.subn(r'<title>(.*?)</title>', lambda m: '<title>' + m.group(1) + ' — نسخة تجريبية</title>', hx.replace('window.HX_DEMO=/*DEMO*/null;', 'window.HX_DEMO=' + open(_dm, encoding='utf-8').read().replace('</', '<\\/') + ';'), count=1, flags=re.S)
    assert _dn == 1 and 'نسخة تجريبية</title>' in _dh, 'لم يُستبدل عنوان نسخة العرض في hissati_demo.html'
    open(os.path.join(H, 'hissati_demo.html'), 'w', encoding='utf-8').write(_dh)
jsstr = lambda v: json.dumps(v, ensure_ascii=False).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
wk = open(os.path.join(H, 'worker', 'relay', 'index.mjs'), encoding='utf-8').read()
wk = re.sub(r'/\*HISSATI_HTML\*/.*?/\*END\*/', lambda m: '/*HISSATI_HTML*/' + jsstr(hx) + '/*END*/', wk, count=1, flags=re.S)
wk = re.sub(r'/\*EXZEN\*/.*?/\*END\*/', lambda m: '/*EXZEN*/' + open(os.path.join(H, 'worker', 'relay', 'exzen.json'), encoding='utf-8').read().strip() + '/*END*/', wk, count=1, flags=re.S)      # 2.05 تصنيفات زنها للتمارين
wk = re.sub(r'/\*HISSATI_ICONS\*/.*?/\*END\*/', lambda m: '/*HISSATI_ICONS*/' + json.dumps({k: base64.b64encode(open(os.path.join(H, 'assets', 'hissati', k + '.png'), 'rb').read()).decode().replace('+', '-').replace('/', '_').rstrip('=') for k in [n + t for t in ('', '-rose', '-pulse', '-firoz') for n in ('icon-192', 'icon-512', 'maskable-512', 'apple-180')]}) + '/*END*/', wk, count=1, flags=re.S)
wk = re.sub(r'/\*HISSATI_SW\*/.*?/\*END\*/', lambda m: '/*HISSATI_SW*/' + jsstr(R('hissati/sw.js')) + '/*END*/', wk, count=1, flags=re.S)
wk = re.sub(r'/\*QURAN_TXT\*/.*?/\*END\*/', lambda m: '/*QURAN_TXT*/' + jsstr(_qb.decode('utf-8')) + '/*END*/', wk, count=1, flags=re.S)
wk = re.sub(r'/\*QURAN_FONT\*/.*?/\*END\*/', lambda m: '/*QURAN_FONT*/' + jsstr(base64.b64encode(open(os.path.join(H, 'assets', 'fonts', 'AmiriQuran-Regular.ttf'), 'rb').read()).decode()) + '/*END*/', wk, count=1, flags=re.S)
wk = re.sub(r'/\*HISSATI_ICON\*/.*?/\*END\*/', lambda m: '/*HISSATI_ICON*/' + jsstr(base64.b64encode(open(os.path.join(H, 'assets', 'zenha', 'icon-256.png'), 'rb').read()).decode()) + '/*END*/', wk, count=1, flags=re.S)
os.makedirs(os.path.join(H, 'worker', 'relay', 'dist'), exist_ok=True); open(os.path.join(H, 'worker', 'relay', 'dist', 'worker.js'), 'w', encoding='utf-8').write(wk)
if os.path.exists(_dm):      # 1.28: نسخة المعاينة (hissati-preview): نفس المحطة، و«/» يقدّم نسخة العرض بحساب تجريبي لتجربة مساعد الطعام قبل اعتماده — لا تُنشر على hissati
    open(os.path.join(H, 'worker', 'relay', 'dist', 'preview.js'), 'w', encoding='utf-8').write(re.sub(r'/\*HISSATI_HTML\*/.*?/\*END\*/', lambda m: '/*HISSATI_HTML*/' + jsstr(_dh) + '/*END*/', wk, count=1, flags=re.S))
print('hissati.html', round(len(hx.encode('utf-8')) / 1024), 'KB | worker/relay/dist/worker.js', round(len(wk.encode('utf-8')) / 1024), 'KB')
print('index.html (قالب المستخدمين)', round(len(user.encode('utf-8')) / 1024), 'KB | admin.html', round(len(admin.encode('utf-8')) / 1024), 'KB')
