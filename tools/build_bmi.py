#!/usr/bin/env python3
"""يبني landing/bmi/index.html: حاسبة BMI والوزن المثالي + مقاس الوسط ونسبة الدهون.
يأخذ الخطوط والألوان والهيدر من صفحة حاسبة السعرات حتى يبقى الشكل موحداً."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAND = os.path.join(ROOT, 'landing')
SITE = 'https://www.zenhapro.com'
URL = SITE + '/bmi/'
CALC = open(os.path.join(LAND, 'calories', 'index.html'), encoding='utf-8').read()
STYLE = re.search(r'<style>(.*?)</style>', CALC, re.S).group(1)
HEADER = re.search(r'(<header>.*?</header>)', CALC, re.S).group(1).replace('href="/">للأخصائيين</a>', 'href="/calories/">حاسبة السعرات</a>')
FOOT = '<footer><div class="wrap">© <span id="yr">2026</span> زنها Pro — <a href="/">نظام أخصائي التغذية</a> · <a href="/calories/">حاسبة السعرات</a> · <a href="/calories/table/">جدول السعرات الحرارية</a> · <a href="/foods/">فوائد الأطعمة</a> · <a href="/supplements/">المكملات الغذائية</a></div></footer>'

TITLE = 'حاسبة BMI والوزن المثالي: هل وزنك زايد فعلاً؟ | زنها'
DESC = 'احسب مؤشر كتلة الجسم والوزن المثالي لطولك، وأضف مقاس الوسط والرقبة لتعرف نسبة الدهون وهل الزيادة دهون فعلاً أم عضل. حاسبة مجانية بالعربي.'
MODIFIED = '2026-12-09'

FAQ = [
    ('ازاي أحسب مؤشر كتلة الجسم (BMI)؟', 'اقسم وزنك بالكيلوجرام على مربع طولك بالمتر. مثلاً 80 كجم وطول 1.70 متر: 80 ÷ (1.70 × 1.70) = 27.7. الحاسبة فوق بتعمل ده تلقائياً وبتقولك التصنيف.'),
    ('كام الوزن المثالي لطولي؟', 'مفيش رقم واحد مثالي. الوزن الصحي هو المدى اللي بيخلّي مؤشر كتلة الجسم بين 18.5 و24.9. مثلاً لطول 170 سم المدى تقريباً من 53.5 إلى 72 كجم. والأهم من الرقم هو مقاس وسطك ونسبة الدهون.'),
    ('هل مؤشر كتلة الجسم دقيق؟', 'هو مقياس سريع ومفيد للمجموعات الكبيرة، لكنه مش بيفرّق بين العضل والدهون ولا بيقول الدهون متجمعة فين. علشان كده اللجنة الدولية لتعريف السمنة في مجلة لانسيت (2025) نصحت بتأكيد زيادة الدهون بمقياس تاني زي محيط الوسط أو نسبة الوسط للطول، إلا لو المؤشر فوق 40.'),
    ('إيه هي نسبة الوسط للطول؟', 'هي مقاس وسطك مقسوم على طولك. القاعدة البسيطة: خلّي وسطك أقل من نص طولك. النسبة من 0.5 لـ 0.59 معناها خطر صحي زايد، و0.6 فأكتر خطر عالي، حسب إرشادات NICE البريطانية.'),
    ('ازاي أعرف نسبة الدهون في جسمي في البيت؟', 'بشريط القياس: قيس الرقبة والوسط (والأرداف للسيدات) وحطهم في الحاسبة، وهي بتستخدم معادلة البحرية الأمريكية. النتيجة تقدير ممكن يختلف بحوالي 3 إلى 4% عن الأجهزة الدقيقة زي الـ DEXA.'),
    ('كام نسبة الدهون الطبيعية؟', 'حسب تصنيف المجلس الأمريكي للتمارين (ACE): للرجال حوالي 14 إلى 24%، وللسيدات حوالي 21 إلى 31%. فوق 25% للرجال و32% للسيدات تعتبر نسبة عالية.'),
    ('هل ممكن يكون وزني طبيعي وعندي دهون زيادة؟', 'أيوه، وده شائع. ممكن الوزن يكون طبيعي لكن الدهون متجمعة حوالين البطن أو العضلات قليلة. والدهون حوالين البطن مرتبطة بخطر أعلى للسكر والقلب حتى مع وزن طبيعي، علشان كده قياس الوسط مهم.'),
    ('هل الحاسبة مناسبة للأطفال أو الحامل؟', 'لا. الأطفال والمراهقين تحت 18 سنة بيتقيموا بمنحنيات النمو حسب السن، والحامل وزنها بيتقيم حسب وزنها قبل الحمل ومرحلة الحمل. استشير الطبيب أو أخصائي التغذية.'),
]

REFS = [
    'World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894; 2000.',
    'World Health Organization. Waist circumference and waist–hip ratio: report of a WHO expert consultation. Geneva; 2008.',
    'Rubino F, et al. Definition and diagnostic criteria of clinical obesity. Lancet Diabetes Endocrinol. 2025;13(3):221-262.',
    'National Institute for Health and Care Excellence (NICE). Overweight and obesity management (NG246); waist-to-height ratio recommendations. 2025.',
    'Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012;13(3):275-286.',
    'Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men and women from body circumferences and height. Naval Health Research Center, Reports 84-11 and 84-29; 1984.',
    'American Council on Exercise (ACE). Percent body fat norms for men and women.',
]

EXTRA_CSS = """
[hidden]{display:none!important}
fieldset{border:0;display:contents}
.opt{grid-column:1/-1;background:var(--bg2);border-radius:18px;padding:16px 18px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 18px}
.opt h3{grid-column:1/-1;font-size:18px;margin:0}.opt p{grid-column:1/-1;color:var(--ink2);font-size:15px;margin:-6px 0 0}
.opt input{background:#fff}
.chk{flex-direction:row;align-items:center;gap:10px;font-weight:400}.chk input{width:22px;min-height:22px;height:22px}
.verdict{border-radius:18px;padding:18px 20px;margin-bottom:16px;border:2px solid}
.verdict b.t{display:block;font-family:var(--fh);font-size:clamp(21px,4vw,26px);line-height:1.4;margin-bottom:4px}
.verdict p{font-size:16px;color:var(--ink2)}
.v-ok{background:#EAFBF3;border-color:#4FE3A4}.v-warn{background:#FFF6E5;border-color:#F2B84B}.v-high{background:#FDECEA;border-color:#E58A7F}.v-info{background:#EEF4FB;border-color:#9DB9D8}
.votes{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:14px}
.vt{background:var(--bg);border-radius:16px;padding:14px 16px}
.vt small{display:block;color:var(--mut);font-size:13px}.vt>b{font-size:24px;font-family:var(--fh)}.vt .d b{color:var(--ink)}.vt .c{display:inline-block;font-size:13px;font-weight:700;border-radius:999px;padding:1px 10px;margin-inline-start:6px;vertical-align:middle}
.vt .d{display:block;color:var(--ink2);font-size:14px;margin-top:4px;line-height:1.6}
.c-ok{background:#D5F7E7;color:#0E7F72}.c-warn{background:#FCE7C0;color:#8A5A00}.c-high{background:#F9D3CE;color:#9B2C1F}.c-info{background:#DCE7F4;color:#2F4D70}.c-off{background:#E8ECEF;color:#5B6B78}
.bar{position:relative;height:10px;border-radius:99px;margin:10px 0 4px;background:linear-gradient(to left,#9DB9D8 0 14%,#4FE3A4 14% 40%,#F2B84B 40% 60%,#E58A7F 60% 100%)}
.bar i{position:absolute;top:-5px;width:4px;height:20px;border-radius:3px;background:var(--navy);box-shadow:0 0 0 2px #fff}
.ticks{position:relative;height:18px;font-size:12px;color:var(--mut)}.ticks span{position:absolute;transform:translateX(50%)}
.howto{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;align-items:center;background:#fff;border-radius:18px;padding:16px;margin:12px 0}
.howto svg{width:100%;height:auto}
@media (max-width:620px){.opt{grid-template-columns:minmax(0,1fr)}.howto{grid-template-columns:minmax(0,1fr)}.howto svg{max-width:150px;margin-inline:auto}}
"""

FIGURE = """<svg viewBox="0 0 120 230" role="img" aria-label="أماكن القياس: الرقبة والوسط والأرداف">
<g fill="#E9F6F2" stroke="#16324A" stroke-width="2">
<circle cx="60" cy="24" r="16"/>
<path d="M52 40h16v10H52z"/>
<path d="M30 54q30-10 60 0l6 52q-4 22-8 34l4 34-10 50H70l-10-60-10 60H38l-10-50 4-34q-4-12-8-34z"/>
</g>
<g stroke-width="2.5" stroke-dasharray="5 3" fill="none">
<path d="M44 46h32" stroke="#12A88E"/>
<path d="M28 106h64" stroke="#E58A7F"/>
<path d="M26 140h68" stroke="#8A5A00"/>
</g>
<g font-size="11" font-family="sans-serif" font-weight="700">
<text x="98" y="50" fill="#12A88E">1</text><text x="98" y="110" fill="#E58A7F">2</text><text x="98" y="144" fill="#8A5A00">3</text>
</g></svg>"""

FORM = """
<section class="card" aria-labelledby="calc-t">
<h2 id="calc-t" style="font-size:22px;margin-bottom:16px">احسب مؤشر كتلة جسمك</h2>
<form id="f" novalidate>
  <div class="full"><span style="font-weight:700;font-size:15px">الجنس</span>
    <div class="seg" role="radiogroup" style="margin-top:6px"><label><input type="radio" name="sex" value="m" checked> ذكر</label><label><input type="radio" name="sex" value="f"> أنثى</label></div></div>
  <label>العمر (سنة)<input id="age" type="number" inputmode="numeric" min="18" max="100" placeholder="مثلاً 30" required></label>
  <label>الطول (سم)<input id="h" type="number" inputmode="decimal" min="120" max="230" placeholder="مثلاً 170" required></label>
  <label class="full">الوزن (كجم)<input id="w" type="number" inputmode="decimal" min="30" max="300" step="0.1" placeholder="مثلاً 80" required></label>
  <label class="full chk" id="pregRow" hidden><input id="preg" type="checkbox"> أنا حامل حالياً</label>
  <div class="opt">
    <h3>📏 عايز تعرف هل الزيادة دهون فعلاً؟ (اختياري)</h3>
    <p>هات شريط قياس القماش وقيس نفسك واقف ومن غير ما تشد بطنك. كل ما تكتب قياسات أكتر، النتيجة بتبقى أدق. <a href="#measure">ازاي أقيس صح؟</a></p>
    <label>محيط الوسط (سم)<input id="waist" type="number" inputmode="decimal" min="45" max="200" step="0.5" placeholder="مثلاً 88"></label>
    <label>محيط الرقبة (سم)<input id="neck" type="number" inputmode="decimal" min="20" max="70" step="0.5" placeholder="مثلاً 38"></label>
    <label id="hipRow" hidden>محيط الأرداف (سم)<input id="hip" type="number" inputmode="decimal" min="60" max="200" step="0.5" placeholder="مثلاً 104"></label>
  </div>
  <p class="err full" id="err" role="alert"></p>
  <button class="btn full" type="submit">احسب</button>
</form>
<div id="res" aria-live="polite">
  <div class="verdict" id="vd"><b class="t" id="vT"></b><p id="vP"></p></div>
  <div class="votes" id="votes"></div>
  <p class="note">الحساب كله بيتم على جهازك، ومش بنحفظ أي بيانات. النتيجة تقدير للبالغين، ومش تشخيص ولا بديل عن تقييم أخصائي تغذية.</p>
</div>
</section>
"""

ARTICLE = """
<article>
<h2>ليه الـ BMI لوحده مش كفاية؟</h2>
<p>مؤشر كتلة الجسم بيقارن وزنك بطولك وبس. مش بيعرف الوزن ده عضل ولا دهون، ولا الدهون متجمعة فين. علشان كده:</p>
<ul>
<li><b>لاعب رياضي عضلي</b> ممكن يطلع عنده «وزن زائد» أو حتى «سمنة» وهو دهونه قليلة.</li>
<li><b>شخص وزنه طبيعي</b> ممكن يكون عنده دهون كتير حوالين البطن وعضلات قليلة، وده خطر صحي مستخبي.</li>
</ul>
<p>في يناير 2025 نشرت لجنة دولية في مجلة <i>Lancet Diabetes &amp; Endocrinology</i> تعريف جديد للسمنة، وقالت إن الـ BMI لوحده مش كفاية للتشخيص. ونصحت بتأكيد زيادة الدهون بمقياس تاني على الأقل، زي محيط الوسط أو نسبة الوسط للطول، أو بقياس الدهون مباشرة، إلا لو المؤشر فوق 40. والحاسبة دي مبنية على نفس الفكرة.</p>

<h2>المقاييس الثلاثة اللي بنستخدمها</h2>
<h3>1) مؤشر كتلة الجسم (BMI)</h3>
<div class="eq">BMI = weight (kg) ÷ height (m)²</div>
<table><thead><tr><th>المؤشر</th><th>التصنيف (منظمة الصحة العالمية)</th></tr></thead><tbody>
<tr><td>أقل من 18.5</td><td>نحافة</td></tr><tr><td>18.5 – 24.9</td><td>وزن طبيعي</td></tr><tr><td>25 – 29.9</td><td>وزن زائد</td></tr><tr><td>30 – 34.9</td><td>سمنة درجة أولى</td></tr><tr><td>35 – 39.9</td><td>سمنة درجة ثانية</td></tr><tr><td>40 فأكثر</td><td>سمنة درجة ثالثة</td></tr></tbody></table>
<p><b>الوزن المثالي</b> في الحاسبة هو مدى الوزن اللي بيخلّي المؤشر بين 18.5 و24.9 لطولك، مش رقم واحد.</p>

<h3>2) نسبة الوسط للطول ومحيط الوسط</h3>
<p>دي أبسط طريقة تعرف بيها الدهون حوالين البطن، وهي الأخطر على السكر والقلب. القاعدة: <b>خلّي وسطك أقل من نص طولك</b>. ومراجعة لدراسات على أكتر من 300 ألف شخص لقت إن النسبة دي بتتنبأ بخطر السكر والضغط والقلب أحسن من الـ BMI.</p>
<table><thead><tr><th>نسبة الوسط للطول</th><th>المعنى (إرشادات NICE)</th></tr></thead><tbody>
<tr><td>0.40 – 0.49</td><td>مفيش خطر زايد</td></tr><tr><td>0.50 – 0.59</td><td>خطر صحي زايد</td></tr><tr><td>0.60 فأكثر</td><td>خطر صحي عالي</td></tr></tbody></table>
<table><thead><tr><th>محيط الوسط</th><th>خطر زايد</th><th>خطر عالي</th></tr></thead><tbody>
<tr><td>رجال</td><td>94 سم فأكثر</td><td>102 سم فأكثر</td></tr><tr><td>سيدات</td><td>80 سم فأكثر</td><td>88 سم فأكثر</td></tr></tbody></table>

<h3>3) نسبة الدهون (معادلة البحرية الأمريكية)</h3>
<p>بتقدّر نسبة الدهون من الطول ومحيط الرقبة والوسط (والأرداف للسيدات). الخطأ فيها ممكن يوصل لحوالي 3 إلى 4%، لكنها مفيدة جداً لمتابعة التغيير مع الوقت.</p>
<div class="eq">Men:   %BF = 495 ÷ (1.0324 − 0.19077·log10(waist − neck) + 0.15456·log10(height)) − 450<br>Women: %BF = 495 ÷ (1.29579 − 0.35004·log10(waist + hip − neck) + 0.22100·log10(height)) − 450</div>
<table><thead><tr><th>التصنيف (ACE)</th><th>رجال</th><th>سيدات</th></tr></thead><tbody>
<tr><td>دهون أساسية</td><td>2 – 5%</td><td>10 – 13%</td></tr><tr><td>رياضيين</td><td>6 – 13%</td><td>14 – 20%</td></tr><tr><td>لياقة جيدة</td><td>14 – 17%</td><td>21 – 24%</td></tr><tr><td>مقبول</td><td>18 – 24%</td><td>25 – 31%</td></tr><tr><td>عالي</td><td>25% فأكثر</td><td>32% فأكثر</td></tr></tbody></table>

<h2 id="measure">ازاي تقيس نفسك صح؟</h2>
<div class="howto">FIGURE
<ol>
<li><b>الرقبة:</b> تحت تفاحة آدم مباشرة، والشريط مايل لتحت شوية من قدام.</li>
<li><b>الوسط:</b> في نص المسافة بين آخر ضلع وأعلى عظمة الحوض (غالباً قريب من السرة)، بعد ما تطلّع نفسك عادي ومن غير ما تشد بطنك.</li>
<li><b>الأرداف (للسيدات):</b> عند أعرض نقطة.</li>
</ol></div>
<p>قيس على الجلد أو فوق هدوم خفيفة، والشريط مفرود ومش ضاغط على الجلد. ولو هتتابع، قيس كل مرة في نفس الوقت، ويفضّل الصبح قبل الأكل.</p>

<h2>مين ماينفعش يعتمد على الحاسبة؟</h2>
<ul>
<li>الأطفال والمراهقين تحت 18 سنة (ليهم منحنيات نمو حسب السن).</li>
<li>الحامل والمرضعة.</li>
<li>كبار السن فوق 65: التفسير بيختلف شوية، والأفضل تقييم أخصائي.</li>
<li>لاعبي كمال الأجسام المحترفين، ومن عندهم بتر أو تورم (استسقاء).</li>
</ul>

<h2>أسئلة شائعة</h2>
FAQS

<section class="cta">
<h2>الخطوة الجاية: احسب سعراتك</h2>
<p>لو محتاج تنزل دهون، ابدأ بمعرفة احتياجك اليومي من السعرات. ولو إنت أخصائي تغذية، «زنها Pro» بيحسب الاحتياج ويبني الخطة ويتابع مع عميلك وزنه ومقاساته.</p>
<div class="row"><a class="btn" href="/calories/">احسب سعراتك مجاناً</a><a class="btn ghost" href="/dietitian-software/">استكشف برنامج الأخصائي</a></div>
</section>

<h2>المراجع</h2>
<ol class="refs">REFS</ol>
<p class="note">آخر مراجعة: 9 ديسمبر 2026 · مراجعة: أحمد حامد، أخصائي تغذية. هذه الصفحة للتثقيف العام ولا تغني عن استشارة أخصائي تغذية أو طبيب.</p>
</article>
"""

SCRIPT = r"""<script>
(function(){
  var $=function(i){return document.getElementById(i)},n0=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:0}),n1=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:1}),n2=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2});
  $('yr').textContent=new Date().getFullYear();
  function num(id){var v=String($(id).value).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/[٫,]/,'.').trim();return v===''?NaN:parseFloat(v)}
  function sexNow(){return document.querySelector('input[name=sex]:checked').value}
  function syncSex(){var f=sexNow()==='f';$('hipRow').hidden=!f;$('pregRow').hidden=!f;if(!f)$('preg').checked=false}
  document.querySelectorAll('input[name=sex]').forEach(function(r){r.addEventListener('change',syncSex)});syncSex();
  function tile(label,val,cls,cat,desc,bar){return '<div class="vt"><small>'+label+'</small><b>'+val+'</b><span class="c c-'+cls+'">'+cat+'</span>'+(bar||'')+'<span class="d">'+desc+'</span></div>'}
  function bmiBar(b){var p=Math.max(0,Math.min(100,(b-15)/(40-15)*100));return '<div class="bar" aria-hidden="true"><i style="right:calc('+p+'% - 2px)"></i></div><div class="ticks" aria-hidden="true">'+[15,18.5,25,30,40].map(function(v){return '<span style="right:'+((v-15)/25*100)+'%">'+n1.format(v)+'</span>'}).join('')+'</div>'}
  $('f').addEventListener('submit',function(e){
    e.preventDefault();
    var sex=sexNow(),a=num('age'),h=num('h'),w=num('w'),wa=num('waist'),ne=num('neck'),hi=num('hip');
    var bad=!(a>=18&&a<=100)?'الحاسبة للبالغين من 18 سنة. الأطفال والمراهقين بيتقيموا بمنحنيات النمو مع الطبيب.':!(h>=120&&h<=230)?'اكتب الطول بالسنتيمتر بين 120 و230.':!(w>=30&&w<=300)?'اكتب الوزن بالكيلوجرام بين 30 و300.':
      (!isNaN(wa)&&!(wa>=45&&wa<=200))?'محيط الوسط لازم يكون بالسنتيمتر بين 45 و200.':(!isNaN(ne)&&!(ne>=20&&ne<=70))?'محيط الرقبة لازم يكون بالسنتيمتر بين 20 و70.':(sex==='f'&&!isNaN(hi)&&!(hi>=60&&hi<=200))?'محيط الأرداف لازم يكون بالسنتيمتر بين 60 و200.':
      (!isNaN(ne)&&!isNaN(wa)&&wa<=ne)?'محيط الوسط لازم يكون أكبر من محيط الرقبة. راجع القياسات.':'';
    if(!bad&&$('preg').checked)bad='أثناء الحمل الوزن بيتقيم حسب وزنك قبل الحمل ومرحلة الحمل، فالحاسبة دي مش مناسبة. تابعي مع طبيبك.';
    $('err').textContent=bad;if(bad){$('res').classList.remove('on');return}
    var m=h/100,bmi=w/(m*m),lo=18.5*m*m,up=24.9*m*m;
    var bCat=bmi<18.5?['نحافة','info']:bmi<25?['وزن طبيعي','ok']:bmi<30?['وزن زائد','warn']:bmi<35?['سمنة درجة أولى','high']:bmi<40?['سمنة درجة ثانية','high']:['سمنة درجة ثالثة','high'];
    var html=tile('مؤشر كتلة الجسم (BMI)',n1.format(bmi),bCat[1],bCat[0],'الوزن الصحي لطولك: <b>'+n1.format(lo)+' – '+n1.format(up)+' كجم</b>',bmiBar(bmi));
    var hasW=!isNaN(wa),whtr=hasW?wa/h:NaN,central=null,bf=NaN,fatHigh=null;
    if(hasW){
      var wc=whtr<0.5?['مفيش خطر زايد','ok']:whtr<0.6?['خطر زايد','warn']:['خطر عالي','high'];
      var lim=sex==='m'?[94,102]:[80,88],cc=wa<lim[0]?'في الحدود':wa<lim[1]?'خطر زايد':'خطر عالي';
      central=whtr>=0.5;
      html+=tile('نسبة الوسط للطول',n2.format(whtr),wc[1],wc[0],'الهدف: وسطك أقل من <b>'+n0.format(Math.floor(h/2))+' سم</b> (نص طولك). محيط وسطك '+n0.format(wa)+' سم: '+cc+'.');
    }
    var canBf=hasW&&!isNaN(ne)&&(sex==='m'||!isNaN(hi));
    if(canBf){
      var L=Math.log10;
      bf=sex==='m'?495/(1.0324-0.19077*L(wa-ne)+0.15456*L(h))-450:495/(1.29579-0.35004*L(wa+hi-ne)+0.22100*L(h))-450;
      if(!(bf>=2&&bf<=70)){bf=NaN}
    }
    if(!isNaN(bf)){
      var t=sex==='m'?[6,14,18,25]:[14,21,25,32],fc=bf<t[0]?['دهون أساسية','info']:bf<t[1]?['رياضي','ok']:bf<t[2]?['لياقة جيدة','ok']:bf<t[3]?['مقبول','ok']:['عالية','high'];
      fatHigh=bf>=t[3];
      var fm=w*bf/100;
      html+=tile('نسبة الدهون (تقدير)',n1.format(bf)+'%',fc[1],fc[0],'حوالي <b>'+n1.format(fm)+' كجم</b> دهون و<b>'+n1.format(w-fm)+' كجم</b> كتلة خالية من الدهون (عضل وعظم وماء). الخطأ المتوقع ±3–4%.');
    } else if(hasW){
      html+=tile('نسبة الدهون','–','off','محتاج قياس','اكتب محيط الرقبة'+(sex==='f'?' والأرداف':'')+' علشان نقدّر نسبة الدهون.');
    } else {
      html+=tile('هل الزيادة دهون؟','؟','off','محتاج قياس','اكتب محيط وسطك علشان نعرف الدهون متركزة حوالين البطن ولا لأ.');
    }
    $('votes').innerHTML=html;
    var hiB=bmi>=25,T,P,C;
    if(bmi<18.5){T='وزنك أقل من الطبيعي';P='مؤشرك أقل من 18.5. النحافة ليها أسباب لازم تتعرف (أكل قليل، غدة، مشاكل امتصاص). استشير أخصائي تغذية علشان تزوّد وزنك بشكل صحي.';C='info'}
    else if(bmi>=40){T='سمنة واضحة';P='في المستوى ده زيادة الدهون شبه مؤكدة حتى من غير قياسات. الأفضل متابعة مع طبيب وأخصائي تغذية لتقييم الضغط والسكر والدهون.';C='high'}
    else if(central===null&&fatHigh===null){
      T=hiB?'وزنك أعلى من الطبيعي على الجدول':'وزنك في المدى الطبيعي';
      P=hiB?'بس ده مش معناه أكيد إن الزيادة دهون. قيس محيط وسطك واكتبه فوق علشان نعرف هل الزيادة دهون ولا عضل وبنية.':'علشان تتأكد إن مفيش دهون متخزنة حوالين البطن، قيس محيط وسطك واكتبه فوق.';C=hiB?'warn':'ok'}
    else {
      var fatSigns=(central?1:0)+(fatHigh?1:0),known=(central!==null?1:0)+(fatHigh!==null?1:0);
      if(hiB&&fatSigns>0){T='زيادة دهون مؤكدة بأكتر من مقياس';P='الوزن أعلى من الطبيعي و'+(central?'الدهون متركزة حوالين البطن':'نسبة الدهون عالية')+'. نزول 5 إلى 10% بس من وزنك بيحسّن الضغط والسكر والدهون بشكل واضح.';C='high'}
      else if(hiB){T='الأغلب إن الزيادة مش دهون';P='وزنك أعلى من جدول الـ BMI، لكن '+(central===false?'وسطك في الحدود':'')+(central===false&&fatHigh===false?' و':'')+(fatHigh===false?'نسبة الدهون مقبولة':'')+'. ده بيحصل مع العضلات أو البنية الكبيرة، والـ BMI هنا بيبالغ.'+(known<2?' اكتب باقي القياسات علشان نتأكد.':'');C='ok'}
      else if(fatSigns>0){T='وزن طبيعي لكن فيه دهون زيادة';P=(central?'الدهون متركزة حوالين البطن':'نسبة الدهون عالية رغم إن الوزن طبيعي، وده غالباً معناه عضلات قليلة')+'. الحالة دي بتتسمى أحياناً «السمنة المستخبية» ومرتبطة بخطر أعلى للسكر والقلب. التمرين (خصوصاً تمارين المقاومة) والأكل المتوازن بيفرقوا هنا أكتر من الميزان.';C='warn'}
      else {T='وزنك ومقاساتك في الحدود الصحية';P='حافظ على أكلك المتوازن وحركتك. وقيس وسطك كل كام شهر، لأنه بيتغير قبل الميزان.'+(known<2?' ولو عايز صورة أكمل اكتب باقي القياسات.':'');C='ok'}
    }
    if(a>=65)P+=' وبما إن سنك فوق 65، التفسير بيختلف شوية، فالأفضل تراجع أخصائي.';
    $('vT').textContent=T;$('vP').textContent=P;$('vd').className='verdict v-'+C;
    $('res').classList.add('on');$('res').scrollIntoView({behavior:'smooth',block:'nearest'});
  });
})();
</script>"""


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def main():
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebApplication", "name": "حاسبة BMI والوزن المثالي ونسبة الدهون", "url": URL, "applicationCategory": "HealthApplication",
         "operatingSystem": "Web", "inLanguage": "ar", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EGP"},
         "description": DESC, "publisher": {"@id": SITE + "/#org"}},
        {"@type": "WebPage", "@id": URL + "#page", "url": URL, "name": TITLE, "inLanguage": "ar", "dateModified": MODIFIED,
         "reviewedBy": {"@type": "Person", "name": "أحمد حامد", "jobTitle": "أخصائي تغذية"}, "publisher": {"@id": SITE + "/#org"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "زنها Pro", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "حاسبة BMI والوزن المثالي", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
    ]}
    head = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%(t)s</title>
<meta name="description" content="%(d)s">
<link rel="canonical" href="%(u)s">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="زنها Pro">
<meta property="og:locale" content="ar_AR">
<meta property="og:url" content="%(u)s">
<meta property="og:title" content="%(t)s">
<meta property="og:description" content="%(d)s">
<meta property="og:image" content="%(s)s/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(t)s">
<meta name="twitter:description" content="%(d)s">
<meta name="twitter:image" content="%(s)s/img/og.jpg">
<meta name="theme-color" content="#F5FAF9">
<link rel="icon" href="/img/mark.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48 32x32 16x16">
<link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">%(ld)s</script>
<style>%(css)s</style>
</head>
<body>
""" % dict(t=esc(TITLE), d=esc(DESC), u=URL, s=SITE, ld=json.dumps(ld, ensure_ascii=False), css=STYLE + EXTRA_CSS)
    faqs = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), esc(a)) for q, a in FAQ)
    refs = ''.join('<li>%s</li>' % esc(r) for r in REFS)
    body = (HEADER + '\n<main class="wrap">\n<nav class="crumbs" aria-label="مسار الصفحة"><a href="/">زنها Pro</a> ‹ حاسبة BMI والوزن المثالي</nav>\n'
            '<h1>حاسبة <span class="hl">BMI</span> والوزن المثالي: هل وزنك زايد فعلاً؟</h1>\n'
            '<p class="lead">مؤشر كتلة الجسم بيقولك وزنك بالنسبة لطولك، لكنه مش بيفرّق بين العضل والدهون. علشان كده الحاسبة دي بتضيف مقاس الوسط ونسبة الدهون، وبتقولك بوضوح: هل عندك دهون زيادة فعلاً، ولا الرقم بس هو اللي عالي؟</p>\n'
            + FORM + ARTICLE.replace('FIGURE', FIGURE).replace('FAQS', faqs).replace('REFS', refs) + '</main>\n' + FOOT + '\n' + SCRIPT + '\n</body>\n</html>\n')
    out = os.path.join(LAND, 'bmi')
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(head + body)
    sm = os.path.join(LAND, 'sitemap.xml')
    s = open(sm, encoding='utf-8').read()
    s = re.sub(r'\s*<url>\s*<loc>%s</loc>.*?</url>' % re.escape(URL), '', s, flags=re.S)
    s = s.replace('</urlset>', '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n  </url>\n</urlset>' % (URL, MODIFIED))
    open(sm, 'w', encoding='utf-8').write(s)
    print('bmi/')


if __name__ == '__main__':
    main()
