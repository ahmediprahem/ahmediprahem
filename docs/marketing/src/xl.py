import re, html, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
src = open(sys.argv[1], encoding='utf-8').read()
tb = re.search(r'<table class="wk">(.*?)</table>', src, re.S).group(1)
rows = []
for tr in re.findall(r'<tr>(.*?)</tr>', tb, re.S)[1:]:
    tds = [html.unescape(re.sub('<[^>]+>', '', t)).strip() for t in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)]
    rows.append(tds)
pre = [(re.search(r'who (\w)', l).group(1), html.unescape(re.sub('<[^>]+>', '', l)).replace('بيع','',1).replace('تطوير','',1).strip())
       for l in re.findall(r'<li>(.*?)</li>', re.search(r'<ul class="chk">(.*?)</ul>', src, re.S).group(1), re.S)]
F = 'Arial'; DK = '0E3B36'; GR = 'E6F2EF'
hdr = Font(name=F, bold=True, color='FFFFFF'); hf = PatternFill('solid', fgColor=DK)
th = Side(style='thin', color='C9D6D3'); bd = Border(left=th, right=th, top=th, bottom=th)
inp = Font(name=F, color='0000FF'); base = Font(name=F)
wrap = Alignment(wrap_text=True, vertical='top')
def sheet(ws, heads, widths):
    ws.sheet_view.rightToLeft = True
    ws.append(heads)
    for i, w in enumerate(widths): ws.column_dimensions[chr(65+i)].width = w
    for c in ws[1]: c.font = hdr; c.fill = hf; c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center'); c.border = bd
    ws.freeze_panes = 'A2'; ws.row_dimensions[1].height = 32
def fmt(ws, r0, cols_inp=()):
    for row in ws.iter_rows(min_row=r0):
        for c in row:
            c.border = bd; c.alignment = wrap
            c.font = inp if c.column_letter in cols_inp else base
wb = Workbook()
# 1 tasks
ws = wb.active; ws.title = 'المهام'
sheet(ws, ['الأسبوع', 'التاريخ', 'التركيز', 'المسؤول', 'المهمة', 'الحالة', 'ملاحظات'], [8, 20, 14, 10, 60, 13, 30])
for who, t in pre: ws.append([0, '10–11 ديسمبر', 'قبل البداية', 'بيع' if who == 's' else 'تطوير', t, 'لسه', ''])
for r in rows:
    n, d = [x.strip() for x in r[0].split('·', 1)]
    for who, cell in (('بيع', r[2]), ('تطوير', r[3])):
        for t in [x.strip() for x in cell.split('·') if x.strip()]:
            ws.append([int(n), d, r[1], who, t, 'لسه', ''])
last = ws.max_row
dv = DataValidation(type='list', formula1='"لسه,شغالين,خلصت,اتأجلت,اتلغت"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'F2:F{last}')
fmt(ws, 2, ('F', 'G'))
ws.conditional_formatting.add(f'F2:F{last}', CellIsRule(operator='equal', formula=['"خلصت"'], fill=PatternFill('solid', fgColor='C8E6C9')))
ws.conditional_formatting.add(f'F2:F{last}', CellIsRule(operator='equal', formula=['"شغالين"'], fill=PatternFill('solid', fgColor='FFF3C4')))
ws.conditional_formatting.add(f'F2:F{last}', CellIsRule(operator='equal', formula=['"اتأجلت"'], fill=PatternFill('solid', fgColor='FAD4D4')))
ws.auto_filter.ref = f'A1:G{last}'
# 2 weekly tracker
ws2 = wb.create_sheet('المتابعة الأسبوعية')
sheet(ws2, ['الأسبوع', 'التاريخ', 'تارجت تسجيلات (متراكم)', 'تسجيلات فعلي (متراكم)', 'الفرق', 'تارجت مشتركين (متراكم)', 'مشتركين فعلي (متراكم)', 'الفرق',
            'عروض اتعملت', '% ضافوا أول عميل في 7 أيام', 'إلغاء', 'الصرف (جنيه)', 'تكلفة المشترك', 'حضور «نيوترشن كوفي»', 'قرار الخميس'],
      [7, 20, 12, 12, 9, 12, 12, 9, 10, 13, 8, 11, 11, 12, 40])
for i, r in enumerate(rows, start=2):
    n, d = [x.strip() for x in r[0].split('·', 1)]
    m = re.match(r'(\d+)\s*/\s*(\d+)', r[4])
    s, p = (int(m.group(1)), int(m.group(2))) if m else (None, None)
    ws2.append([int(n), d, s, None, f'=IF(D{i}="","",D{i}-C{i})', p, None, f'=IF(G{i}="","",G{i}-F{i})', None, None, None, None,
                f'=IF(OR(L{i}="",G{i}="",G{i}=0),"",L{i}/G{i})', None, None])
    if s is None: ws2.cell(i, 15, r[4])
fmt(ws2, 2, ('D', 'G', 'I', 'J', 'K', 'L', 'N', 'O'))
for i in range(2, ws2.max_row + 1):
    ws2.cell(i, 10).number_format = '0%'; ws2.cell(i, 12).number_format = '#,##0'; ws2.cell(i, 13).number_format = '#,##0'
    for col in (5, 8):
        ws2.cell(i, col).number_format = '+0;-0;0'
red = PatternFill('solid', fgColor='FAD4D4'); grn = PatternFill('solid', fgColor='C8E6C9')
for col in ('E', 'H'):
    rng = f'{col}2:{col}{ws2.max_row}'
    ws2.conditional_formatting.add(rng, CellIsRule(operator='lessThan', formula=['0'], fill=red))
    ws2.conditional_formatting.add(rng, CellIsRule(operator='greaterThanOrEqual', formula=['0'], fill=grn))
# 3 channels
ws3 = wb.create_sheet('القنوات')
sheet(ws3, ['القناة', 'كود src (مثال)', 'المسؤول', 'تارجت تسجيلات الربع', 'تسجيلات فعلي', 'تارجت مشتركين الربع', 'مشتركين فعلي', 'الصرف (جنيه)', 'تكلفة المشترك', 'القرار (نكمل / نغيّر / نوقف)'],
      [26, 20, 10, 12, 11, 12, 11, 12, 12, 30])
ch = [('التواصل الشخصي', 'dm', 'بيع', 60, 15), ('المجموعة التجريبية والدعوة', 'ref-<الكود>', 'بيع', 30, 6), ('جروبات الأخصائيين', 'grp-<اسم الجروب>', 'بيع', 80, 6),
      ('إنستجرام', 'ig-<البوست>', 'بيع', 60, 4), ('«نيوترشن كوفي» والكليات', 'col-<الكلية> / nc', 'بيع', 120, 3), ('إعلانات ميتا (من أسبوع 6)', 'ad-<الحملة>', 'بيع', 54, 5),
      ('الموقع والمقالات', 'seo', 'تطوير', 10, 2)]
for j, c in enumerate(ch, start=2):
    ws3.append([c[0], c[1], c[2], c[3], None, c[4], None, None, f'=IF(OR(H{j}="",G{j}="",G{j}=0),"",H{j}/G{j})', None])
t = ws3.max_row + 1
ws3.append(['الإجمالي', '', '', f'=SUM(D2:D{t-1})', f'=SUM(E2:E{t-1})', f'=SUM(F2:F{t-1})', f'=SUM(G2:G{t-1})', f'=SUM(H2:H{t-1})', f'=IF(OR(G{t}=0,H{t}=""),"",H{t}/G{t})', ''])
fmt(ws3, 2, ('E', 'G', 'H', 'J'))
for c in ws3[t]: c.font = Font(name=F, bold=True); c.fill = PatternFill('solid', fgColor=GR)
for i in range(2, t + 1): ws3.cell(i, 8).number_format = '#,##0'; ws3.cell(i, 9).number_format = '#,##0'
ws3.cell(t + 2, 1, 'القاعدة: لو تكلفة المشترك أقل من 1,500 جنيه نزوّد ميزانية القناة 50%. ولو القناة مجابتش ولا مشترك في 4 أسابيع، نغيّر الرسالة مرة، وبعدها نوقفها.').font = Font(name=F, italic=True, color='555555')
# 4 sign-up log
ws4 = wb.create_sheet('سجل التسجيلات')
sheet(ws4, ['التاريخ', 'الأخصائي (اسم أو كود)', 'كود القناة src', 'القناة', 'جه بدعوة من', 'ضاف أول عميل في 7 أيام؟', 'دفع؟', 'الباقة', 'المدة', 'المبلغ (جنيه)', 'طريقة الدفع', 'ملاحظات'],
      [12, 22, 18, 18, 16, 14, 8, 12, 10, 12, 14, 30])
yn = DataValidation(type='list', formula1='"أيوه,لأ"', allow_blank=True); ws4.add_data_validation(yn); yn.add('F2:G500')
pl = DataValidation(type='list', formula1='"بداية,أساسي,احترافي,مركز"', allow_blank=True); ws4.add_data_validation(pl); pl.add('H2:H500')
chv = DataValidation(type='list', formula1="=القنوات!$A$2:$A$8", allow_blank=True); ws4.add_data_validation(chv); chv.add('D2:D500')
for c in ws4['J']: c.number_format = '#,##0'
ws4.cell(2, 12, 'متكتبش بيانات صحية لعملاء الأخصائي هنا.').font = Font(name=F, italic=True, color='888888')
# 5 meeting board
ws5 = wb.create_sheet('اجتماع الخميس')
sheet(ws5, ['المؤشر', 'التارجت', 'الفعلي', 'الفرق', 'القرار'], [40, 12, 12, 10, 45])
for r in [['تسجيلات الأسبوع (حسب القناة)'], ['عروض اتعملت / تجارب بدأت'], ['% ضافوا أول عميل في 7 أيام', 0.4], ['مشتركين جداد / إلغاء'],
          ['الصرف / تكلفة المشترك حسب القناة'], ['حضور «نيوترشن كوفي» / حسابات «بداية»']]:
    i = ws5.max_row + 1; ws5.append([r[0], r[1] if len(r) > 1 else None, None, f'=IF(OR(B{i}="",C{i}=""),"",C{i}-B{i})', None])
fmt(ws5, 2, ('B', 'C', 'E')); ws5['B4'].number_format = '0%'
ws5.cell(9, 1, 'الأسئلة التلاتة كل خميس: إيه اللي اشتغل؟ إيه اللي نوقفه؟ إيه التجربة الجاية؟').font = Font(name=F, bold=True)
# notes
ws6 = wb.create_sheet('اقرأني')
ws6.sheet_view.rightToLeft = True; ws6.column_dimensions['A'].width = 100
for l in ['ملف المتابعة لخطة التسويق والإطلاق، زنها Pro (ديسمبر 2026)', '',
          'المهام: كل مهمة من الجدول الأسبوعي في الخطة، بالمسؤول (بيع / تطوير). غيّر الحالة من القايمة.',
          'المتابعة الأسبوعية: التارجت المتراكم من الخطة. اكتب الفعلي كل خميس، والفرق بيتحسب لوحده (أحمر = ورا التارجت).',
          'القنوات: تارجت كل قناة في الربع الأول، والفعلي، والصرف، وتكلفة المشترك.',
          'سجل التسجيلات: سطر لكل أخصائي يسجّل، بكود القناة اللي جه منه.',
          'اجتماع الخميس: 6 أرقام وقرار واحد.', '',
          'الخانات الزرقا بتتملي بإيدك. الخانات السودا فيها تارجت الخطة أو معادلات.',
          'كل التارجت تقديرات من نموذج التسعير (السيناريو الأساسي) ولسه ماتجربتش في السوق.']:
    ws6.append([l])
for c in ws6['A']: c.font = base; c.alignment = Alignment(wrap_text=True)
ws6['A1'].font = Font(name=F, bold=True, size=14)
wb.move_sheet('اقرأني', offset=-5)
wb.active = 0
wb.save(sys.argv[2]); print(last - 1, 'tasks,', len(rows), 'weeks')
