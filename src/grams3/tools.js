

const boot=window.GRAMS_BOOT||null;
D.foods=D.foods.filter(f=>!f.draft&&!f.w4p).concat(boot?.extra||[]);delete D._by;
const refs=[
['البناء العضلي','الفائض الأكبر لا يضمن زيادة عضلية أكبر. سجّل تغير القوة ومحيط الخصر مع الوزن قبل تعديل الهدف.','37914977'],
['البناء النظيف','في تجربة على متدرّبين ارتبطت الزيادة الأسرع في الوزن بزيادة أكبر في سماكة ثنيات الجلد. قارن سرعة التغير بأداء التمرين.','37914977'],
['الثبات','الثبات تقدير مبدئي. قارن اتجاه متوسطات الوزن في ظروف قياس متقاربة بدل تعديل الخطة بعد قراءة واحدة.','28630601'],
['إعادة التركيب','تأثير البروتين يتداخل مع تدريب المقاومة. قيّم القوة وتركيب الجسم، ولا تعتبر تغيّر الميزان وحده دليلًا على تغيّر العضلات.','28698222'],
['التنشيف','يرتبط فقد الدهون بعجز مستمر في الطاقة. راجع تحمل العجز والأداء والحفاظ على الكتلة الخالية من الدهون، ولا تطبق رقم المثال تلقائيًا.','28630601'],
['المنافسة','انخفاض توافر الطاقة قد يؤثر في الصحة والأداء. راجع الأعراض وتاريخ التدريب مع فريق مختص. هذا المسار لا يصف قطع المياه أو الأملاح.','37752011'],
['تدوير الكارب','تغيير الكارب هنا يغير طاقة اليوم. راجع متوسط الأسبوع. مراجعة لدراسات التحمل لم تثبت ميزة أداء عامة لتقييد الكارب دوريًا، ولا تثبت تفوقه في خفض الدهون.','34001184']
];
function science(i){let [title,text,id]=refs[i];return `<div class="notice"><b>قبل التطبيق · ${title}</b><p>${text}</p><a class="link" rel="noopener noreferrer" target="_blank" href="https://pubmed.ncbi.nlm.nih.gov/${id}/">اقرأ المصدر العلمي · PubMed ${id} ↗</a></div>`}
function measures(f){
 let a=[];
 if(S.custom?.[f.id])a.push(['وحدتي الشخصية',S.custom[f.id]]);
 if(f.unit&&f.grams)a.push([f.unit,f.grams]);
 for(let s of (f.ms||'').split(' | ')){
 let z=s.match(/^1 (.+?) = ([\d.]+) جم$/);if(!z)continue;
 let label=({cup:'كوب',tablespoon:'ملعقة كبيرة',tbsp:'ملعقة كبيرة',tsp:'ملعقة صغيرة',almond:'حبة لوز','date, pitted':'تمرة منزوعة النوى',slice:'شريحة','cup, chopped':'كوب مقطّع','cup slices':'كوب شرائح'})[z[1]];
 if(f.id==='P042'&&z[1]==='large')label='بيضة كبيرة';
 if(f.id==='P079'&&z[1].startsWith('medium'))label='تفاحة متوسطة';
 if(!label)label=({'cup, chopped or diced':'كوب مكعبات','cup, cubes':'كوب مكعبات','cup, diced':'كوب مكعبات','cup, sliced':'كوب شرائح','cup, cooked':'كوب مطبوخ','cup, drained':'كوب مصفّى','cup (not packed)':'كوب دون ضغط','cup, mashed':'كوب مهروس','cup, shredded':'كوب مبشور','cup grated':'كوب مبشور','cup, whole':'كوب كامل','cup, ground':'كوب مطحون','cup, pureed':'كوب مهروس','cup pieces':'كوب قطع','cup, sections':'كوب فصوص','cup cut':'كوب مقطّع','cup shredded':'كوب مبشور','cup (8 fl oz)':'كوب ٨ أونصات سائلة','large':'حبة كبيرة','medium':'حبة متوسطة','small':'حبة صغيرة','extra large':'حبة كبيرة جدًا','potato large':'حبة بطاطس كبيرة','potato medium':'حبة بطاطس متوسطة','leaf':'ورقة','kernel':'حبة','fruit':'ثمرة','fruit without refuse':'ثمرة بعد التنظيف','breast':'صدر','fillet':'شريحة فيليه','thigh without skin':'فخذ دون جلد','oz':'أونصة','container (6 oz)':'عبوة ٦ أونصات','container (8 oz)':'عبوة ٨ أونصات','slice (1 oz)':'شريحة أونصة','cup penne':'كوب أقلام','cup shells':'كوب أصداف','cup rotini':'كوب حلزوني','cup farfalle':'كوب فراشات','cup spaghetti not packed':'كوب إسباجتي دون ضغط','pita, small  (4" dia)':'رغيف قطره ٤ بوصات','pita, large (6-1/2" dia)':'رغيف قطره ٦½ بوصة','cucumber (8-1/4")':'خيارة بطول ٨¼ بوصة','medium whole (2-3/5" dia)':'ثمرة متوسطة','large whole (3" dia)':'ثمرة كبيرة'})[z[1]];
 if(label&&+z[2]>0)a.push([label,+z[2]])}
 if(zkEnabled)a=zaMeasures(f,a)
 return a.sort((x,y)=>+(/الشخصية|بيضة|تفاحة/.test(y[0]))-+(/الشخصية|بيضة|تفاحة/.test(x[0])))
}
const short=n=>Math.round(n*100)/100;
function equiv(f,g){let a=measures(f)[0];if(!a)return 'ضبط مقياس';
 let n=g/a[1],w=R(n*4)/4;
 if(w<=0||Math.abs(n-w)>.05*n)return E(a[0])+' · '+a[1]+' جم';
 let count=(Math.floor(w)||'')+['','¼','½','¾'][R(w*4)%4];
 return (Math.abs(n-w)<.0001?'':'≈ ')+count+' '+E(a[0])}
function rounded(f,g){let w=measures(f)[0]?.[1];if(!w)return g;let n=g/w,r=R(n);if(!r||Math.abs(n-r)>.14*n)r=R(n*2)/2;return r&&Math.abs(n-r)<=.15*n?R(r*w*10)/10:g}
function measure(id,j=-1,i=-1){
 let f=food(id),a=measures(f),g=j<0?+(weightMap[id]||100):day().meals[j].items[i].g;
 box(f.n,`<div class="stack gap"><p>${E(f.st)} · ${f.k} سعرة لكل ١٠٠ جم</p><small>${E(f.source||({P042:'USDA SR28 · 01129',P063:'USDA SR28 · 04053'})[id]||'مقاييس قاعدة زنها')}${f.allergy?' · الحساسية '+E(f.allergy):''}</small>${a.length?`<select id="mu">${a.map(([n,w])=>`<option value="${w}">${E(n)} · ${w} جم</option>`).join('')}</select><label>عدد الوحدات<input id="mn" type="number" min="0" step="any"></label>`:'<small>لا يوجد مقياس موثّق. أدخل الوزن أو زِن وحدتك بنفسك.</small>'}<label>الجرامات<input id="mg" type="number" value="${g}" step=".1"></label><div class="notice" id="impact"></div><div class="row">${a.length?btn('أقرب عدد صحيح','snapUnit(1)','soft')+btn('أقرب نصف','snapUnit(2)','soft'):''}</div><details><summary>وزن وحدة شخصية لهذا الصنف</summary><p>للخطة الحالية فقط. اتركه فارغًا لإلغاء المقياس.</p><input type="number" placeholder="وزن الوحدة بالجرام" id="customG" value="${S.custom?.[id]||''}">${btn('تحديث','personal()')}</details>${btn(j<0?'إضافة للوجبة':'تعديل الوزن','useUnit()','primary')}</div>`);
 let mg=$('#mg'),mn=$('#mn'),mu=$('#mu');
 function calc(from){if(mn){if(from)mg.value=R(mn.value*mu.value*10)/10;else mn.value=short(mg.value/mu.value)}
 $('#impact').innerHTML=nutrition(f,mg.value)+`<p>فرق طاقة اليوم ${short((mg.value-(j<0?0:g))*f.k/100)} سعرة</p>`}
 mg.oninput=()=>calc(false);if(mu){mn.oninput=()=>calc(true);mu.onchange=()=>calc(false)}calc(false);
 window.snapUnit=n=>{let v=R(mg.value/mu.value*n)/n;if(!v)return toast('الكمية أقل من وحدة التقريب');mn.value=v;calc(true)};
 window.personal=()=>{let w=+$('#customG').value;if(w<0||w>2000||w&&w<.1)return toast('راجع الوزن');mark();S.custom=S.custom||{};S.custom[id]=w;draw();measure(id,j,i)};
 window.useUnit=()=>{if(!Ath.parseGrams(mg.value).ok)return toast('راجع الجرامات');closeBox();if(j>=0)grams(j,i,mg.value);else{weightMap[id]=mg.value;bankAdd(id)}}
}
const recipes=[];
for(let [type,n,A,B,C,g] of [
 ['فطور',70,[15,16,17,14,18],[42,53,33,31,54,55,34],[100,101],[65,70,80]],
 ['غداء',120,[1,3,5,9,11,19],[35,36,37,38,40,41,47,48,49,50],[107,109],[140,110,90]],
 ['عشاء',90,[16,17,18,15,20],[45,35,37,42,53,33],[102,104,103],[70,90,60]],
 ['سناك',60,[79,78,86,87,93],[59,60,61,53],[70,71,76],[100,90,10]],
 ['سلطة',40,[11,27,25,28,45],[102,103,118,101],[100,105],[90,70,60]],
 ['شوربة · أضف الماء',30,[25,30,27,35,28],[109,113,114],[19,9],[80,90,60]],
 ['تحلية',35,[59,60,61,53,13],[78,86,93,87,81,79,88],[96],[130,65,7]],
 ['مشروب مخفوق',25,[56,57,58,60,61],[78,86,93,87,85],[76],[180,90,6]],
 ['حول التدريب',30,[13,12,24],[56,57,58],[78,81,94,86],[60,160,40]]
]){
 let q=0;for(let x of A)for(let y of B)for(let z of C)if(q++<n){let ids=[x,y,z].map(x=>'P'+String(x).padStart(3,'0'));recipes.push({type,ids,g,name:ids.map(id=>D.foods.find(f=>f.id===id).n.split(' (')[0]).join(' + ')})}
}
function legacyDishes(){
 box('مطبخ الورقة',`<div class="stack gap"><small>٥٠٠ تركيبة مقترحة قابلة للتعديل · غير معتمدة تلقائيًا</small><input id="dq" placeholder="اكتب صنفًا أو اسم طبق"><select id="dt"><option value="">جميع الأنواع</option>${[...new Set(recipes.map(r=>r.type))].map(t=>`<option>${t}</option>`).join('')}</select>${boot?btn('اقتراح من مساعد زنها','askDish()','soft'):''}<div id="dr" class="stack" style="max-height:45vh;overflow:auto"></div></div>`);
 let update=()=>$('#dr').innerHTML=recipes.map((r,i)=>(!$('#dt').value||r.type===$('#dt').value)&&norm(r.name).includes(norm($('#dq').value))&&!r.ids.some(id=>S.avoid.includes(id))?btn(E(r.type+' · '+r.name),`dish(${i})`,'btn'):'').join('')||'لا توجد تركيبات مناسبة';
 $('#dt').onchange=$('#dq').oninput=update;update()
}

function dish(i){
 let r=recipes[i];window.previewDishPhoto=()=>parent.postMessage({g3:'photo',dish:r.name},'*');
 box(r.type,`<div class="stack gap">${r.ids.map((id,k)=>`<label class="between">${E(food(id).n)} · جم<input class="portion" style="width:95px" type="number" value="${r.g[k]}"></label>`).join('')}<label>عدد الحصص الناتجة<input type="number" id="yieldN" value="1" min="1"></label><div id="serving" class="notice"></div>${boot?btn('صورة مقترحة للمراجعة','previewDishPhoto()','soft')+'<div id="photo"></div>':''}${btn('أضف حصة إلى '+E(day().meals[activeMeal].name),'applyDish()','primary')}${btn('عودة للمطبخ','dishes()')}</div>`);
 function compute(){let n=+$('#yieldN').value,m={items:[]};if(!Number.isInteger(n)||n<1||!r.ids.every((id,k)=>!S.avoid.includes(id)&&put(m,food(id),R(+all('.portion')[k].value*10/n)/10)))return null;return m.items}
 function paint(){let a=compute(),s=a&&Ath.sum(a);$('#serving').textContent=s?`للحصة ${N(s.k)} سعرة · ${keys.map(k=>names[k]+' '+short(s[k])).join(' · ')}`:'راجع المقادير والاستبعادات'}
 all('.modal input').forEach(e=>e.oninput=paint);paint();window.applyDish=()=>{let a=compute(),m=day().meals[activeMeal];if(!a||m.lock)return toast('راجع المقادير أو التثبيت');mark();m.items.push(...a);closeBox();draw()}
}

