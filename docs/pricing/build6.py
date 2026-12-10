import json, importlib.util
spec=importlib.util.spec_from_file_location('m','model.py'); M=importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
o=json.load(open('model.json'))
r=lambda x:f"{x:,.0f}"
def neg(x):
  if abs(x)<0.5: return "0"
  return f'<span style="color:#C0392B">({r(-x)})</span>' if x<0 else r(x)
H=[]
# ---------- periods page
names={'b':'أساسي','p':'احترافي','c':'عيادة'}
def per_rows(mk,cur):
  rows=''
  for pl in 'bpc':
    P=M.PRICE[mk][pl]; base=P[1]
    cells=''
    for per in (1,3,6,12):
      tot=P[per]; eq=tot/per; save=(1-tot/(base*per))*100
      tag='' if per==1 else f'<br><span class="small">≈ {eq:,.0f}/شهر · وفّر {save:.0f}%</span>'
      cells+=f'<td class="c"><b>{tot:,}</b>{tag}</td>'
    hl=' class="hl"' if pl=='p' else ''
    rows+=f'<tr{hl}><td><b>{names[pl]}</b></td>{cells}</tr>'
  return f'<table><tr><th>الباقة ({cur})</th><th class="c">شهر</th><th class="c">3 شهور</th><th class="c">6 شهور</th><th class="c">سنة (شهرين هدية)</th></tr>{rows}</table>'
H.append('<section class="page"><h2>باقات المدد: شهر و3 شهور و6 شهور وسنة</h2>')
H.append('<p>كل باقة متاحة بأربع مدد، وكل ما المدة تطول السعر بيقل. الخصم حوالي 5% على الـ3 شهور، و10% على الـ6 شهور، وشهرين هدية (17%) على السنة. وجنب كل سعر مكتوب بيطلع كام في الشهر، علشان المقارنة تبقى سهلة.</p>')
H.append('<h3>مصر (جنيه)</h3>'+per_rows('EG','جنيه'))
H.append('<h3>الخليج (ريال)</h3>'+per_rows('SA','ريال'))
H.append('<h3>باقي الدول (دولار)</h3>'+per_rows('US','دولار'))
H.append('<div class="two"><div class="box"><b>ليه المدد دي؟</b> الدفع المقدم بيقلل الإلغاء، وبيجيب الفلوس بدري، وبيقلل رسوم الدفع لأن عدد العمليات بيقل. وأشهر خصم سنوي في شركات البرمجيات 16.7%، يعني «شهرين مجاناً».</div><div class="box or"><b>الترتيب في صفحة الأسعار:</b> السنة تتعرض الأول، بعدها 6 شهور، بعدها 3 شهور، والشهري في الآخر. ونكتب «≈ كام في الشهر» بخط كبير، والإجمالي تحته.</div></div>')
H.append('<p class="small">«باقة بداية» مجانية ومالهاش مدد. والأخصائي الزيادة في «عيادة» بيتحسب بنفس نسبة خصم المدة.</p></section>')
# ---------- cost per specialist
FX=M.FX
def unit(pl,use):
  price=M.PRICE['EG'][pl][1]; vat=price-price/1.14
  ai=M.AI_ALLOW[pl]*use*M.AI_REQ*FX; vo=M.VO_H[pl]*M.VO_USE*M.PPL*60*M.VO_RATE*FX*(use/0.5)
  pay=price*.0275+3; inf=M.CLIENTS[pl]*0.0005*FX
  net=price/1.14; var=ai+vo+pay+inf
  return price,vat,net,ai,vo,pay,inf,var,net-var
H.append('<section class="page"><h2>التكاليف اللي هندفعها</h2>')
H.append('<h3>أسعار الخدمات (ديسمبر 2026)</h3><table><tr><th>الخدمة</th><th>السعر</th><th>بنستخدمها في إيه</th></tr>'+
'<tr><td>الذكاء الاصطناعي: Gemini 3.5 Flash-Lite</td><td>0.30$ لكل مليون توكن داخل، و2.50$ لكل مليون خارج</td><td>الصور والفحوص والوجبات والمساعد</td></tr>'+
'<tr><td>الذكاء الاصطناعي: Groq gpt-oss-120b</td><td>0.33$ داخل و0.71$ خارج (زاد في ديسمبر 2026)</td><td>الخطط والفحوص وInBody</td></tr>'+
'<tr><td>الصوت: Stream</td><td>0.30$ لكل 1,000 دقيقة لكل شخص، بعد الطبقة المجانية</td><td>«نيوترشن كوفي»</td></tr>'+
'<tr><td>Cloudflare (الخوادم والتخزين)</td><td>5$ في الشهر + حوالي 0.0005$ لكل عميل</td><td>البرنامج كله</td></tr>'+
'<tr><td>الدومين zenhapro.com</td><td>حوالي 10.5 لـ11.2$ في السنة</td><td>الموقع وروابط العملاء</td></tr>'+
'<tr><td>البريد (Resend) وتسجيل الأخطاء (Sentry)</td><td>مجاني في الأول، وبعدها حوالي 20$ و26$ في الشهر</td><td>التفعيل والتنبيهات والأعطال</td></tr>'+
'<tr><td>متجر Apple ومتجر Google</td><td>99$ في السنة، و25$ مرة واحدة</td><td>التطبيقات في المتاجر</td></tr>'+
'<tr><td>مراجعة الخصوصية واختبار الاختراق</td><td>من 500 لـ3,000$، ومن 1,000 لـ5,000$ (مرة واحدة)</td><td>قبل الإطلاق الواسع</td></tr>'+
'<tr><td>بوابة الدفع (Paymob)</td><td>2.75% + 3 جنيه لكل عملية</td><td>تحصيل الاشتراكات</td></tr>'+
'<tr><td>الضرائب</td><td>قيمة مضافة 14% في مصر و15% في السعودية، وضريبة دخل الشركات 22.5% من صافي الربح</td><td>بنعتبر أسعارنا شاملة الضريبة</td></tr></table>')
H.append('<p class="small">طريقة الحساب: الطلب الذكي متوسطه 2,500 توكن داخل و600 خارج، يعني حوالي 0.00225$ (بنحسبه 0.0025$ للاحتياط). سعر الدولار 56.1 جنيه. مصادر كتير من دول مواقع غير رسمية ومختلفة مع بعض، فلازم نتأكد من صفحات المزوّدين قبل الإطلاق.</p>')
rows=''
for pl in 'bpc':
  a=unit(pl,.5); w=unit(pl,1.0)
  rows+=f'<tr{" class=hl" if pl=="p" else ""}><td><b>{names[pl]}</b></td><td class="c">{r(a[0])}</td><td class="c">{r(a[1])}</td><td class="c">{r(a[3])} <span class="small">({r(w[3])})</span></td><td class="c">{r(a[4])}</td><td class="c">{r(a[5])}</td><td class="c">{a[6]:.1f}</td><td class="c"><b>{r(a[8])}</b></td><td class="c">{a[8]/a[2]*100:.0f}%</td></tr>'
H.append('<h3>التكلفة لكل أخصائي في الشهر (مصر، جنيه)</h3><table><tr><th>الباقة</th><th class="c">السعر</th><th class="c">ضريبة القيمة المضافة</th><th class="c">الذكاء الاصطناعي (لو استهلك الرصيد كله)</th><th class="c">الصوت</th><th class="c">رسوم الدفع</th><th class="c">الخوادم</th><th class="c">اللي بيفضل لينا</th><th class="c">هامش الربح</th></tr>'+rows+'</table>')
def worst(pl,mult):
  price=M.PRICE['EG'][pl][1]; net=price/1.14
  ai=M.AI_ALLOW[pl]*M.AI_REQ*FX*mult; vo=M.VO_H[pl]*M.PPL*60*M.VO_RATE*FX; pay=price*.0275+3; inf=M.CLIENTS[pl]*0.0005*FX
  return (net-ai-vo-pay-inf)/net*100
wf={pl:worst(pl,1) for pl in 'bpc'}; w4={pl:worst(pl,4) for pl in 'bpc'}
H.append(f'<div class="box"><b>الخلاصة:</b> مع الاستهلاك العادي، في كل الباقات أكتر من 90% من الدخل بعد الضريبة بيفضل لينا، والبرامج التقليدية متوسطها حوالي 80%. ده لأن الذكاء الاصطناعي ليه رصيد محدد مش مفتوح. ولو الأخصائي استهلك رصيد الذكاء وساعات القهوة كلها، الهامش بيبقى {wf["b"]:.0f}% و{wf["p"]:.0f}% و{wf["c"]:.0f}% (أساسي واحترافي وعيادة). ولو كمان الطلب الذكي كلّف 4 أضعاف حساباتنا، الهامش بينزل لـ{w4["b"]:.0f}% و{w4["p"]:.0f}% و{w4["c"]:.0f}%. علشان كده لازم نراقب تكلفة الطلب الحقيقية كل شهر، ولو زادت نقلّل الرصيد أو نرفع سعر الإضافة.</div>')
H.append('<div class="box or"><b>تحذير على البيانات الصحية:</b> شروط الطبقة المجانية في Gemini بتسمح لـGoogle تستخدم الطلبات في تحسين منتجاتها، والطبقة المدفوعة ما بتسمحش. علشان كده النموذج محسوب على إن كل الطلبات مدفوعة. واللي بنستخدمه مجاناً النهارده يعتبر مكسب زيادة، مش أساس للحساب.</div></section>')
# ---------- targets
SL={'cons':'متحفّظ','base':'الأساسي','amb':'طموح'}
H.append('<section class="page"><h2>التارجت: هنوصل لكام أخصائي كل ربع سنة؟</h2>')
H.append('<p>السنة الأولى من الإطلاق مقسومة 4 أرباع. التارجت هو عدد الأخصائيين اللي بيدفعوا في آخر كل ربع. ومنه بنحسب بالعكس: محتاجين كام مشترك جديد، وكام تجربة أو تسجيل مجاني.</p>')
t='<table><tr><th>السيناريو</th><th class="c">المقياس</th><th class="c">الربع 1</th><th class="c">الربع 2</th><th class="c">الربع 3</th><th class="c">الربع 4</th></tr>'
for s in ('cons','base','amb'):
  Q=o[s]['Q']; hl=' class="hl"' if s=='base' else ''
  t+=f'<tr{hl}><td rowspan="5"><b>{SL[s]}</b><br><span class="small">إلغاء {M.SCEN[s]["churn"]*100:.1f}% شهرياً<br>تحويل {M.SCEN[s]["conv"]*100:.0f}% من التجربة</span></td><td>أخصائيين بيدفعوا (آخر الربع)</td>'+''.join(f'<td class="c"><b>{r(q["paid"])}</b></td>' for q in Q)+'</tr>'
  t+=f'<tr{hl}><td>مشتركين جداد في الربع</td>'+''.join(f'<td class="c">{r(q["new"])}</td>' for q in Q)+'</tr>'
  t+=f'<tr{hl}><td>تجارب وتسجيلات محتاجينها</td>'+''.join(f'<td class="c">{r(q["trials"])}</td>' for q in Q)+'</tr>'
  t+=f'<tr{hl}><td>حسابات «بداية» المجانية</td>'+''.join(f'<td class="c">{r(q["free"])}</td>' for q in Q)+'</tr>'
  t+=f'<tr{hl}><td>الدخل الشهري المتكرر (آخر الربع، جنيه)</td>'+''.join(f'<td class="c">{r(q["mrr"])}</td>' for q in Q)+'</tr>'
H.append(t+'</table>')
H.append('<h3>هنحقق التارجت الأساسي إزاي؟</h3><table><tr><th style="width:16%">الربع</th><th>الهدف</th><th>اللي محتاجين نعمله</th></tr>'+
'<tr><td><b>الربع 1</b><br>الإطلاق</td><td>40 أخصائي بيدفعوا</td><td>عرض المؤسسين لأول 100 مشترك، وتواصل شخصي مع شبكة المالك، وجلسات «نيوترشن كوفي» مفتوحة، وكل عميل يتعمل معاه بإيدينا.</td></tr>'+
'<tr><td><b>الربع 2</b></td><td>100</td><td>محتوى ومقالات (مهارة SEO)، وبرنامج دعوة: الأخصائي ياخد شهر هدية عن كل زميل يشترك، وشراكات مع كورسات التغذية.</td></tr>'+
'<tr><td><b>الربع 3</b></td><td>180 + بداية «عيادة»</td><td>إعلانات مدفوعة على قد التكلفة المسموح بيها، وبيع مباشر للعيادات، وبداية السوق الخليجي.</td></tr>'+
'<tr><td><b>الربع 4</b></td><td>300</td><td>دراسات حالة لأخصائيين نجحوا، وعروض المدد الطويلة قبل آخر السنة، ونرفع نسبة اللي بيدفعوا 6 شهور أو سنة.</td></tr></table>')
H.append('<div class="box or"><b>حجم السوق مش معروف:</b> ما لقيناش عدد رسمي لأخصائيي التغذية في مصر، لأن مفيش نقابة ليهم لحد دلوقتي. موقع Vezeeta لوحده عليه حوالي 1,016 أخصائي تغذية، وده أقل رقم ممكن مش العدد الحقيقي. وسوقنا كمان فيه مدربين التغذية والخليج. علشان كده التارجت بيتراجع كل شهر بالأرقام الحقيقية.</div>')
H.append('<p class="small">نسب التحويل والإلغاء دي من متوسطات شركات البرمجيات: التجربة من غير كارت بتتحول من 4 لـ6% في المتوسط، ومن 10 لـ15% في الشركات الكويسة. والإلغاء الشهري للشركات الصغيرة من 2 لـ7%.</p></section>')
# ---------- P&L base
Q=o['base']['Q']; Y=o['base']['Y']
pos=[max(0,q['pre']) for q in Q]; sp=sum(pos) or 1
taxq=[Y['tax']*p/sp for p in pos]
def row(label,key,bold=False,neg_=False,fn=None):
  vals=[(fn(q,i) if fn else q[key]) for i,q in enumerate(Q)]; tot=(sum(vals))
  f=(lambda x:neg(-x)) if neg_ else neg
  b=('<b>','</b>') if bold else ('','')
  return f'<tr{" class=hl" if bold else ""}><td>{b[0]}{label}{b[1]}</td>'+''.join(f'<td class="c">{b[0]}{f(v)}{b[1]}</td>' for v in vals)+f'<td class="c">{b[0]}{f(tot)}{b[1]}</td></tr>'
H.append('<section class="page"><h2>الدخل مقابل التكلفة وصافي الربح (السيناريو الأساسي، جنيه)</h2>')
t='<table><tr><th style="width:30%">البند</th><th class="c">الربع 1</th><th class="c">الربع 2</th><th class="c">الربع 3</th><th class="c">الربع 4</th><th class="c">السنة</th></tr>'
t+=row('الدخل الإجمالي (شامل الضريبة)','gross',True)
t+=row('ضريبة القيمة المضافة','vat',neg_=True)
t+=row('صافي الدخل','net',True)
t+=row('الذكاء الاصطناعي','ai',neg_=True)
t+=row('الصوت (بعد الطبقة المجانية)','voice',neg_=True)
t+=row('رسوم الدفع','pay',neg_=True)
t+=row('الخوادم والتخزين (Cloudflare)','infra',neg_=True)
t+=row('ربح الخدمة (بعد التكاليف المتغيرة)','gp',True)
t+=row('ثابت: الدومين والبريد وتسجيل الأخطاء','fixed',neg_=True)
t+=row('مرة واحدة: المتاجر والخصوصية واختبار الاختراق','once',neg_=True)
t+=row('ربح التشغيل قبل التسويق والفريق','op',True)
t+=row('التسويق (ميزانية مقترحة)','mktg',neg_=True)
t+=row('دعم ومتابعة العملاء (افتراض)','team',neg_=True)
t+=row('الربح قبل الضريبة','pre',True)
t+=row('ضريبة الدخل 22.5%','pre',neg_=True,fn=lambda q,i:taxq[i])
t+=row('صافي الربح','pre',True,fn=lambda q,i:q['pre']-taxq[i])
H.append(t+'</table>')
H.append(f'<p class="small">ضريبة الدخل محسوبة على ربح السنة كلها بعد ما نطرح خسارة الربع الأول، وبعدها متقسمة على الأرباع اللي فيها ربح. والأرقام محسوبة على أساس الشهر: يعني اللي بيدفع سنة، فلوسه بتتوزع على 12 شهر، رغم إنها بتوصل كلها مقدماً.</p>')
ys='<h3>صافي الربح في السنة للسيناريوهات التلاتة</h3><table><tr><th>السيناريو</th><th class="c">أخصائيين آخر السنة</th><th class="c">الدخل الإجمالي</th><th class="c">صافي الدخل</th><th class="c">كل التكاليف</th><th class="c">الربح قبل الضريبة</th><th class="c">صافي الربح السنوي</th><th class="c">هامش الربح الصافي</th></tr>'
for s in ('cons','base','amb'):
  y=o[s]['Y']; q=o[s]['Q']; cost=y['net']-y['pre']
  ys+=f'<tr{" class=hl" if s=="base" else ""}><td><b>{SL[s]}</b></td><td class="c">{r(q[-1]["paid"])}</td><td class="c">{r(y["gross"])}</td><td class="c">{r(y["net"])}</td><td class="c">{r(cost)}</td><td class="c">{neg(y["pre"])}</td><td class="c"><b>{neg(y["net_profit"])}</b></td><td class="c">{y["net_profit"]/y["net"]*100:.0f}%</td></tr>'
H.append(ys+'</table>')
b=o['base']; m=b['M12']; arpu=m['net']/m['paid']; var=m['var']/m['paid']; contrib=arpu-var; ltv=contrib/M.SCEN['base']['churn']; newt=sum(q['new'] for q in b['Q']); cac=b['Y']['mktg']/newt
H.append(f'<div class="kpi"><div><b>الأخصائي الواحد بيدفع</b>{r(arpu)} جنيه في الشهر بعد الضريبة، في آخر السنة (السيناريو الأساسي)</div><div><b>بيفضل لينا منه</b>{r(contrib)} جنيه في الشهر بعد التكاليف المتغيرة</div><div><b>قيمته طول اشتراكه</b>≈ {r(ltv)} جنيه، لو الإلغاء 3.5% في الشهر</div><div><b>تكلفة جذب أخصائي</b>≈ {r(cac)} جنيه من ميزانية التسويق المقترحة</div><div><b>أقصى تكلفة جذب</b>≈ {r(ltv/3)} جنيه، يعني قيمة الأخصائي ÷ 3</div><div><b>بيرجّع تكلفة جذبه في</b>{cac/contrib:.1f} شهر، والمعيار للشركات الصغيرة أقل من 12 شهر</div></div>')
H.append('</section>')
# ---------- assumptions & sensitivity
base_ai=o['base']['Y']['ai']
H.append('<section class="page"><h2>الافتراضات واللي ممكن يغيّر النتيجة</h2>')
H.append('<table><tr><th style="width:35%">الافتراض</th><th>القيمة في النموذج</th><th>مين يحدده</th></tr>'+
'<tr><td>توزيع الباقات</td><td>أساسي 40% واحترافي 60% أول 6 شهور، وبعدها 35% و57% و8% «عيادة»</td><td>بيتقاس بعد الإطلاق</td></tr>'+
'<tr><td>توزيع الأسواق</td><td>مصر 80%، والخليج 15%، وباقي الدول 5%</td><td>المالك</td></tr>'+
'<tr><td>توزيع المدد</td><td>شهري 50%، و3 شهور 20%، و6 شهور 10%، وسنة 20%</td><td>بيتقاس</td></tr>'+
'<tr><td>استهلاك رصيد الذكاء</td><td>50% في المتوسط، وطلب «بداية» 20 في الشهر</td><td>بيتقاس من عدّاد المحطة</td></tr>'+
'<tr><td>استهلاك ساعات القهوة</td><td>30% من الساعات، و6 أشخاص على الطاولة</td><td>بيتقاس</td></tr>'+
'<tr><td>حسابات «بداية» المجانية</td><td>ضعف عدد اللي بيدفعوا</td><td>بيتقاس</td></tr>'+
'<tr><td>ميزانية التسويق</td><td>15 ألف جنيه في الشهر في الربع الأول، وبتزيد 5 آلاف كل ربع لحد 30 ألف</td><td><b>المالك</b> (اقتراح)</td></tr>'+
'<tr><td>دعم ومتابعة العملاء</td><td>10 آلاف جنيه في الشهر من الربع التاني (شخص بدوام جزئي)</td><td><b>المالك</b> (افتراض، مش سعر سوق)</td></tr>'+
'<tr><td>رواتب الفريق التقني والمالك</td><td>مش محسوبة</td><td><b>المالك</b></td></tr>'+
'<tr><td>الضرائب</td><td>الأسعار شاملة القيمة المضافة، وضريبة دخل 22.5%</td><td><b>المحاسب</b> قبل الإطلاق</td></tr></table>')
H.append('<h3>لو حاجة اتغيرت (السيناريو الأساسي، صافي ربح السنة)</h3><table><tr><th>التغيير</th><th class="c">الأثر على صافي الربح</th></tr>'+
f'<tr><td>تكلفة الطلب الذكي بقت 4 أضعاف (صور أكبر أو الأسعار زادت)</td><td class="c">−{r(base_ai*3*0.775)} جنيه تقريباً</td></tr>'+
f'<tr><td>كل الأخصائيين استهلكوا رصيد الذكاء كله</td><td class="c">−{r(base_ai*0.775)} جنيه تقريباً</td></tr>'+
f'<tr><td>الدولار بقى 70 جنيه</td><td class="c">−{r((o["base"]["Y"]["var"]-o["base"]["Y"]["pay"]+o["base"]["Y"]["fixed"]+o["base"]["Y"]["once"])*(70/56.1-1)*0.775)} جنيه، وأسعار الخليج والدولار بتعوّض جزء</td></tr>'+
f'<tr><td>الإلغاء 5% بدل 3.5%</td><td class="c">أقرب للسيناريو المتحفّظ (حوالي {r(o["cons"]["Y"]["net_profit"])} جنيه)</td></tr>'+
'</table>')
H.append('<div class="box"><b>الخلاصة:</b> التكاليف اللي بتزيد مع كل مستخدم صغيرة جداً، أقل من 10% من الدخل. اللي بيحدد الربح فعلاً هو عدد المشتركين ونسبة الإلغاء وميزانية التسويق والفريق. يعني الأهم نركّز على جذب الأخصائيين وإنهم يكمّلوا معانا، مش على تقليل تكلفة الخوادم.</div></section>')
open('body6.html','w').write('\n'.join(H))
print('ok')
