const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),E=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k])),ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ZICO[k]||ZICO.book}</svg>`,btn=(t,fn,cl='btn',icon='',attr='')=>`<button class="${cl}" onclick="${fn}" ${attr}>${icon?ic(icon):''}${t}</button>`,icon=(i,fn,title,on=false)=>btn('',fn,'icon '+(on?'pinned':''),i,`aria-label="${title}" title="${title}"`),copy=o=>JSON.parse(JSON.stringify(o)),R=Math.round,N=v=>R(v).toLocaleString('en-US'),dot=k=>`<span class="dot" style="background:${colors[k]}"></span>`,keys=['p','c','f'],colors={p:'#8968d9',c:'#edae44',f:'#46a1da'},names={p:'بروتين',c:'كربوهيدرات',f:'دهون'},pct=(v,t)=>Math.min(100,Math.max(0,v/t*100||0)),ph=['بناء عضلي','بناء نظيف','تثبيت الوزن','إعادة تركيب الجسم','التنشيف','ما قبل المنافسة','الكارب سايكل'],slugs=['muscle-gain','lean-gain','maintenance','recomposition','cutting','competition','carb-cycling'],labels=['فائض طاقة','فائض بسيط','الحفاظ على الوزن','تعديل تكوين الجسم','عجز طاقة','تنشيف متقدم','توزيع الكارب خلال الأسبوع'],read=i=>`<a class="link read" href="#guide/${slugs[i]}" aria-label="دليل ${ph[i]}" title="اقرأ دليل ${ph[i]}">${ic('book')}</a>`,tile=(k,i=0)=>`<span class="tile" style="--i:${['#078267','#8050bf','#3972b9','#ba6c26'][i%4]};--t:${['#ddf8ed','#f1ebfd','#eaf3ff','#fff1dc'][i%4]}">${ic(k)}</span>`;
const init=()=>({age:29,weight:78,height:178,sex:'ذكر',activity:2,phase:4,cycle:false,offset:[30,0,-30,30,0,0,-30],manual:{},avoid:[],count:4,counts:Array(7).fill(4),stars:[],days:null,d:0,page:0,faves:[],drafts:{},built:'',...copy(boot?.state||{})});
let S=init(),past=[],future=[],timer,needs=false,focusMode=false,temporary=false,chartKey='k',unit='g',currentGuide=-1;
if(!boot)try{let stored=JSON.parse(localStorage.getItem('zhPaperG3R1'));if(stored)S=stored}catch(e){temporary=true}
function save(){if(boot)return;try{localStorage.setItem('zhPaperG3R1',JSON.stringify(S))}catch(e){temporary=true}}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3200)}
function closeBox(){$('#layer').innerHTML='';document.body.style.overflow=''}
function box(title,html){$('#layer').innerHTML=`<div class="modal" onclick="if(event.target===this)closeBox()"><div role="dialog" aria-modal="true" aria-label="${E(title)}"><div class="between"><h2>${E(title)}</h2>${btn('×','closeBox()','icon','','aria-label="إغلاق"')}</div>${html}</div></div>`;document.body.style.overflow='hidden';$('#layer button').focus()}
function mark(){past.push(copy(S));if(past.length>30)past.shift();future=[]}
function undo(re=false){let a=re?future:past;if(!a.length)return;(re?past:future).push(copy(S));S=a.pop();closeBox();draw()}
function reset(){if(confirm('حذف مسودة التجربة من هذا الجهاز والعودة للمثال الأول؟')){S=init();past=[];future=[];draw()}}
function client(count=S.count){
 let x=Object.assign(Ath.newAthlete(D),{name:'خطة',age:S.age,sex:S.sex,weight:S.weight,height:S.height,phase:D.phases[S.phase].n,activity:D.activity[S.activity][0],avoid:S.avoid.map(id=>Ath.index(D)[id].n),keywords:[],love:[]});
 if(boot){Object.assign(x,boot.context);x.xIds=S.avoid.concat((boot.extra||[]).map(f=>f.id))}
 if(count>6)for(let i=6;i<count;i++)x.athMeals.push({n:'سناك '+(i-3),t:i===6?'09:00':'15:00',rest:[.1,.1,.1],train:[.1,.1,.1]});
 x.athMeals.forEach((m,i)=>{m.on=([2,0,4,1,3,5,6,7].indexOf(i)<count);m.n=m.n.split(' /')[0];if(i===5)m.train=m.rest=[.10,.10,.10]});
 let base=Ath.targets(x,D).days[0],v=S.manual;
 if(Object.keys(v).length)Object.assign(x,{macroMode:'manual',pMode:'g',fMode:'g',pVal:v.p||base.p,fVal:v.f||base.f,kcalMode:'fixed',kcalTrain:v.k||base.kcal,kcalRest:v.k||base.kcal});
 if(S.cycle){let k=Ath.targets(x,D).days[0].kcal;x.dayOv=S.offset.map(n=>({kcal:k+n*4}))}
 return x
}
const targets=()=>Ath.targets(client(),D),baseDay=()=>{let c=client();delete c.dayOv;return Ath.targets(c,D).days[0]},signature=()=>JSON.stringify([S.age,S.weight,S.height,S.sex,S.phase,S.activity,S.manual,S.cycle,S.offset,S.count,S.avoid]),day=()=>S.days[S.d],sum=d=>Ath.sum(d.meals.flatMap(m=>m.items)),valid=()=>targets().days.every(t=>t.kcal>0&&t.c>0&&Math.abs(t.diff)<1);
function change(k,v){if(boot&&['age','sex','height','weight','activity'].includes(k)){draw();return toast('عدّل البيانات في ملف العميل أولًا')}if(k==='phase'&&v!==S.phase){if(Object.keys(S.manual).length&&!confirm('تغيير المرحلة سيعيد السعرات والماكروز إلى قيم المرحلة المختارة. متابعة؟'))return;S.manual={}}S[k]=v;draw()}
function number(v,fn,a,b,label,step=1,cl=''){return `<input class="${cl}" aria-label="${label}" type="number" min="${a}" max="${b}" step="${step}" value="${v}" onchange="if(this.value&&+this.value>=${a}&&+this.value<=${b}){${fn}}else{toast('أدخل قيمة من ${a} إلى ${b}');this.value=${v}}">`}
function bar(n,c){return `<div class="bar"><div style="background:${c};width:${n}%"></div></div>`}
function ring(r,label){return `<div class="ring"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="46" stroke="#ffffff22" stroke-width="9"/><circle cx="55" cy="55" r="46" pathLength="100" stroke="#65e7b8" stroke-width="9" stroke-dasharray="${Math.min(100,r)} 100"/></svg><strong>${label}</strong></div>`}
const waves=`<svg class="waves" viewBox="0 0 420 240" preserveAspectRatio="none">${Array.from({length:23},(_,i)=>`<path stroke="#5ce7c0" d="M-40 ${40+i*6} C110 ${-100+i*13} 102 ${310+i*4} 270 ${195+i*4} S410 ${70+i*5} 500 220"/>`).join('')}</svg>`;
function hero(d){
 let B=targets(),t=d?d.t:baseDay(),k=d?sum(d).k:t.kcal,ref=d?t.kcal:t.tdee,delta=k-ref;
 return `<div class="hero">${waves}<div class="between"><div class="row">${ic(d?'chart':'flame')}<b>${d?'حصيلة '+d.name:'هدف الطاقة اليومي'}</b></div><span class="tag">${ph[S.phase]}</span></div><div class="between gap"><div><div class="big">${N(k)}</div><p>${d?'من '+N(ref)+' سعرة':'سعرة حرارية'+(S.cycle?' قبل التدوير':'')}</p></div>${ring(pct(k,ref),d?R(100*k/ref)+'%':(delta>0?'+':'')+R(100*delta/ref)+'%')}</div><div class="stats">${(d?keys.map(a=>[names[a],N(sum(d)[a])+' / '+N(t[a])]):[['الحرق الأساسي',N(B.bmr)],['سعرات الثبات',N(ref)],[delta>0?'الفائض':'العجز',N(Math.abs(delta))]]).map(([a,b])=>`<div><small>${a}</small><b dir="ltr" style="text-align:right">${b}</b></div>`).join('')}</div></div>`
}
function macro(d){
 let t=d?d.t:baseDay(),s=d?sum(d):t;
 return `<section class="card"><div class="between"><h2>${d?'المتبقي من اليوم':'توزيع الماكروز'}</h2>${d?`<span class="tag">${N(Math.abs(t.kcal-s.k))} ${s.k>t.kcal?'زيادة':'متبقي'}</span>`:`<div class="tabs">${['g','%'].map(u=>btn(u==='g'?'جرام':'نسبة',`unit='${u}';draw()`,u===unit?'active':'')).join('')}</div>`}</div>
 ${d?'':`<div class="bar gap" style="gap:3px;height:13px">${keys.map(k=>`<div style="width:${pct(t[k]*(k==='f'?9:4),t.macroKcal)}%;background:${colors[k]}"></div>`).join('')}</div>`}
 ${keys.map(k=>{let x=k==='f'?9:4,v=R(t[k]*x/t.kcal*100),z=unit==='g'?R(t[k]*10)/10:v;return `<div class="macro"><div class="between"><b>${dot(k)}${names[k]}</b>${d?`<span>${N(Math.abs(t[k]-s[k]))} جم ${s[k]>t[k]?'زيادة':''}</span>`:`<div class="row"><small>${unit==='g'?v+'%':N(t[k])+' جم'}</small>${k==='c'?`<b style="width:78px;text-align:center">${z}</b>`:number(z,`manual('${k}',+this.value)`,.1,unit==='g'?600:99,names[k],.1)}</div>`}</div>${d||k==='c'?`<div style="margin-top:6px">${bar(d?pct(s[k],t[k]):v,colors[k])}</div>`:`<input type="range" style="--tone:${colors[k]};--filled:${pct(z,unit==='g'?k==='p'?350:180:90)}%" aria-label="${names[k]}" min="1" max="${unit==='g'?k==='p'?350:180:90}" value="${z}" oninput="this.style.setProperty('--filled',this.value/this.max*100+'%');this.previousElementSibling.querySelector('input').value=this.value" onchange="manual('${k}',+this.value)">`}</div>`}).join('')}
 ${!d?`<div class="line gap"><div class="between"><b>تعديل السعرات</b><div style="width:110px">${number(R(t.kcal),"manual('k',+this.value)",1,12000,'تعديل السعرات')}</div></div><small>الكربوهيدرات تُحسب من السعرات المتبقية.</small><div>${btn('استعادة قيم المرحلة',"S.manual={};draw()",'subtle','reset')}</div></div>`:''}</section>`
}
function manual(k,v){S.manual[k]=unit==='%'&&k!=='k'?v*baseDay().kcal/(k==='p'?400:900):v;draw()}
function intro(a,b,next,fn,extras=''){return `<div class="intro between"><div><div class="crumb">${a}</div><h1>${b}</h1></div><div class="tools">${extras}${next?btn(next+' ←',fn,'primary'):''}</div></div>`}
function goal(){
 let t=targets(),warnings=[...new Set(t.days.flatMap(x=>x.warns))];
 return intro('استوديو الجرامات  /  01','الاحتياج والأهداف','تصميم الخطة','go(1)',boot?'':icon('reset','reset()','إعادة التجربة'))+`<div class="layout"><div class="stack"><section class="card"><div class="between"><h2>بيانات ${boot?'العميل':'آدم حسن'}</h2><span class="tag">${ic('user')} ${boot?'من الملف':'ملف تجريبي'}</span></div><div class="fields">${[['age','العمر · سنة',18,100],['weight','الوزن · كجم',20,350],['height','الطول · سم',90,240]].map(([k,n,a,b])=>`<label>${n}${number(S[k],`change('${k}',+this.value)`,a,b,n,k==='age'?1:.1)}</label>`).join('')}<label>الجنس<select onchange="change('sex',this.value)">${['ذكر','أنثى'].map(n=>`<option ${S.sex===n?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="row gap flow"><span class="small">النشاط اليومي</span><select aria-label="النشاط اليومي" style="width:auto;flex:1;font-size:14px" onchange="change('activity',+this.value)">${D.activity.map(([n],i)=>`<option value="${i}" ${i===S.activity?'selected':''}>${n}</option>`).join('')}</select>${btn('استبعادات · '+S.avoid.length,'exclude()','subtle','ban')}</div></section>
 <section class="card"><div class="between flow"><h2>اختر المرحلة</h2><small>${ic('book')} اضغط على الكتاب لقراءة الدليل</small></div><div class="phases">${[4,3,2,0,1,5].map((i,j)=>`<div class="phase ${S.phase===i?'sel':''}"><button onclick="change('phase',${i})" aria-pressed="${S.phase===i}">${tile(['trendDown','repeat','scale','dumbbell','trendUp','target'][j],[0,1,2,3,0,1][j])}<b>${ph[i]} ${i===S.phase?ic('checkCircle'):''}</b><small>${labels[i]}</small></button>${read(i)}</div>`).join('')}</div><div class="between line"><div class="row">${tile('activity',1)}<div><b>الكارب سايكل</b><div class="small">غيّر كمية الكارب حسب اليوم</div></div></div><div class="row">${read(6)}${btn('',`change('cycle',!S.cycle)`,'toggle '+(S.cycle?'on':''),'',`role="switch" aria-checked="${S.cycle}" aria-label="الكارب سايكل"`)}</div></div>
 ${S.cycle?`<p class="gap">فرق الكارب بالجرام عن الهدف الأساسي لكل يوم</p><div class="days gap">${D.days.map((n,i)=>`<label>${n}${number(S.offset[i],`S.offset[${i}]=+this.value;draw()`,-500,500,n)}<small>${N(t.days[i].kcal)}</small></label>`).join('')}</div><small>متوسط الطاقة ${N(t.days.reduce((a,b)=>a+b.kcal,0)/7)} سعرة. تغيير الكارب يغيّر سعرات اليوم.</small>`:''}</section>
 <small>معادلة ${t.method} · القيم الأولية من محرك زنها. راجع ملاءمتها قبل الاستخدام.</small></div><aside class="stack">${hero()}${macro()}${valid()?'':'<div class="warn">الطاقة لا تكفي للماكروز المختارة. عدّل القيم أولًا.</div>'}${warnings.length?`<div class="warn">${warnings.join(' • ')}</div>`:''}${btn('التالي · تصميم الخطة ←','go(1)','primary full')}</aside></div>`
}


const choice=(k,t,n,fn,i=0)=>btn(`${tile(k,i)}<div class="flex"><b>${t}</b><small>${n}</small></div>←`,fn,'choice');
function start(){return intro('استوديو الجرامات  /  02','كيف تحب تبدأ؟','','',btn('رجوع للأهداف','go(0)','btn','undo'))+`<div class="layout"><section class="card stack"><div class="between"><h2>طريقة الكتابة</h2><small>٧ أيام قابلة للتعديل</small></div><div class="summaryMobile">${btn('اضبط وجبات كل يوم · '+S.counts.join(' / '),"$('#mealPlanner').scrollIntoView({block:'center'})",'soft full','sliders')}</div>${S.days?choice('history','استكمال المسودة',S.built===signature()?'ارجع لموضع الكتابة':'احتفظ بالأصناف وحدّث الأهداف فقط','resume()'):''}
${choice('edit','ورقة فارغة','ابدأ بالكتابة مباشرة أو أضف صنفًا من المكتبة',"build('empty')",0)}
${choice('sparkles','توليد أسبوع','مسودة من محرك زنها حسب الأهداف والاستبعادات',"build('auto')",1)}
${choice('salad','يوم تجريبي جاهز','مثال قابل للتعديل، جرّب عليه أدوات الموازنة والبدائل',"build('demo')",3)}
${choice('file','الصق خطة مكتوبة','كل وجبة في سطر، راجع الكميات وأسماء الأصناف',"pastePlan()",2)}
${choice('book','من وجباتي',S.faves.length?S.faves.length+' وجبات محفوظة':'ابدأ بحفظ وجبة من داخل الورقة',`favorites(-1)`,1)}
</section><aside class="stack">${hero()}${planner()}</aside></div>`}
function emptyDays(){let x=client();return targets().days.map(t=>({name:t.name,t,meals:Ath.mealTargets(x,D,t).map(m=>({...m,items:[]}))}))}
function put(m,f,g){let p={days:[{t:baseDay(),meals:[m]}]};return Ath.addItem(p,D,0,0,f.id,g,client()).ok}
function build(kind,fill){if(S.days&&!confirm('استبدال المسودة الحالية؟ يمكنك التراجع.'))return;let days=fresh(kind);if(fill)fill(days);if(S.days)mark();delete S.zkOptions;S.days=days;activeMeal=0;query=family='';starOnly=false;S.built=signature();S.d=0;S.drafts={};go(2)}
function resume(){if(S.built!==signature()){mark();let ts=targets();S.days.forEach((d,i)=>{d.t=ts.days[i];retarget(d)});S.built=signature()}go(2)}
function retarget(d){let n=d.meals.length;d.meals.forEach(m=>{m.target={p:d.t.p/n,c:d.t.c/n,f:d.t.f/n}})}
function exclude(){box('استبعاد أصناف محددة',`<p>تُستبعد الأصناف المحددة من التوليد وتُراجع في المسودة. لا يشمل ذلك مشتقات الصنف تلقائيًا.</p><input class="gap" placeholder="ابحث بالاسم" oninput="all('.ex').forEach(x=>x.hiddenNot=!norm(x.textContent).includes(norm(this.value)));all('.ex').forEach(x=>x.style.display=x.hiddenNot?'none':'flex')"><div style="height:40vh;overflow:auto">${D.foods.map(f=>`<label class="row selectlined ex"><input ${boot?.state.avoid.includes(f.id)?"disabled":""} type="checkbox" value="${f.id}" ${S.avoid.includes(f.id)?'checked':''}>${E(zkName(f))}</label>`).join('')}</div>${btn('حفظ الاستبعادات',`S.avoid=all('.ex input:checked').map(e=>e.value);closeBox();draw()`,'primary gap full')}`)}
const daysNav=()=>`<div class="days">${S.days.map((d,i)=>btn(`${d.name}<span class="mealCount">${d.meals.length} وجبات</span><small>${N(sum(d).k)} س</small>`,`S.d=${i};activeMeal=0;draw()`,i===S.d?'sel':'')).join('')}</div>`;
function totals(d){
 let s=sum(d);return `<div class="totals">${['k',...keys].map(k=>{let t=k==='k'?d.t.kcal:d.t[k];return `<div><small>${k==='k'?'السعرات':k==='c'?'كارب':names[k]}</small><b dir="ltr" style="text-align:right">${N(s[k])} / ${N(t)}</b>${bar(pct(s[k],t),s[k]>t?'#ffad81':colors[k]||'#60e5b8')}<small>${N(Math.abs(t-s[k]))} ${s[k]>t?'زيادة':'متبقي'}</small></div>`}).join('')}</div>`
}
function paper(){
 if(!day().meals[activeMeal]||day().meals[activeMeal].lock)activeMeal=Math.max(0,day().meals.findIndex(m=>!m.lock));
 let d=day(),s=sum(d),actions=btn('وازن يومي',`adjust('balance')`,'soft','sliders')+btn('بسّط المقادير',`adjust('simple')`,'btn','scale')+btn('انسخ اليوم','duplicate(-1)','btn','layers');
 return boardHead(d,actions)+`
 ${d.meals.map((m,j)=>`<section class="sheet ${activeMeal===j?'chosen':''}" id="meal${j}" ondragover="event.preventDefault()" ondrop="dropFood(event,${j})" onpointerdown="if(!day().meals[${j}].lock)chooseMeal(${j})" onfocusin="if(!day().meals[${j}].lock)chooseMeal(${j})"><div class="row mhead">${tile(({B:'sunrise',L:'utensils',D:'moon'})[m.type]||'apple',j)}<input class="flex title" aria-label="اسم الوجبة" maxlength="55" value="${E(m.name)}" onchange="editMeal(${j},'name',this.value.trim()||'وجبة')"><span class="tag isActive">نشطة</span><input type="time" aria-label="وقت الوجبة" value="${E(m.time||'')}" onchange="editMeal(${j},'time',this.value)"><b class="green">${N(Ath.sum(m.items).k)} س</b>${icon('lock',`editMeal(${j},'lock',${!m.lock})`,m.lock?'فك التثبيت':'تثبيت الوجبة',m.lock)}${icon('more',`more(${j})`,'خيارات الوجبة')}</div>
 ${m.items.map((x,i)=>`<div class="food" draggable="${!m.lock&&!x.lock}" ondragstart="dragPair=[${j},${i}];event.dataTransfer.setData('text/plain','food')" ondragend="dragPair=null">${tile(['utensils','carrot','drop','salad'][Math.max(0,['p','c','f','v'].indexOf(tags(food(x.id))[0]))],i)}<div class="flex"><button style="text-align:right;justify-content:start;display:block" class="${S.avoid.includes(x.id)?'danger':''}" onclick="swap(${j},${i})" ${m.lock||x.lock?'disabled':''}>${E(x.n)}${S.avoid.includes(x.id)?' · مستبعد':''}</button><small>${N(x.k)} سعرة · ${R(x.p*10)/10} جم بروتين</small>${zpLink(food(x.id),x.g)}${m.lock||x.lock?'':btn(equiv(food(x.id),x.g),`measure('${x.id}',${j},${i})`,'link mini')}</div>${m.lock||x.lock?`<b>${x.g}</b>`:number(x.g,`grams(${j},${i},this.value)`,.1,2000,'وزن '+x.n,.1,'grams')}<small class="gunit">جم</small>${icon('lock',`lock(${j},${i})`,'تثبيت الصنف',x.lock||m.lock)}${m.lock||x.lock?'':icon('layers',`selectMove(${j},${i})`,'نقل إلى وجبة')+icon('swap',`swap(${j},${i})`,'بدّل الصنف')+icon('trash',`del(${j},${i})`,'حذف')}</div>`).join('')}
 ${m.lock?'<small>هذه الوجبة مثبّتة</small>' :`<div class="row"><div class="entry">${ic('plus')}<input aria-label="إضافة إلى ${E(m.name)}" id="q${j}" value="${E(S.drafts[S.d+'_'+j]||'')}" placeholder="مثال  ٢ بيضة + ٥٠ جم جبنة قريش" oninput="draft(${j},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();parseMeal(${j})}">${icon('search',`pick(${j})`,'كل الأصناف')}${btn('إضافة',`parseMeal(${j})`,'subtle green')}</div>${btn('البنك',`openBank(${j})`,'soft bankLaunch','grid')}</div><div id="sug${j}"></div>`}</section>`).join('')}
 ${btn('مطبخ الورقة','dishes()','soft full gap','book')}${btn('إضافة وجبة','addMeal()','btn full','plus')}</div>${focusMode?'':`<aside class="card bank" id="deskBank"></aside>`}</div>`
}
function editMeal(j,k,v){mark();day().meals[j][k]=v;draw()}
function grams(j,i,v){mark();let a=Ath.setGrams({days:S.days},D,S.d,j,i,v);if(a&&a.ok===false){past.pop();toast(a.msg)}else toast('تم تثبيت الوزن. اضغط القفل للسماح بالموازنة.');draw()}
function lock(j,i){let m=day().meals[j];if(m.lock)return toast('فك تثبيت الوجبة أولًا');mark();Ath.toggleLock({days:S.days},S.d,j,i);draw()}
function del(j,i){mark();day().meals[j].items.splice(i,1);draw()}
function addMeal(){mark();activeMeal=day().meals.length;let d=day();d.meals.push({name:'وجبة جديدة',time:'',type:'S1',items:[]});retarget(d);draw();let el=all('.sheet .title').pop();el.focus();el.select()}
function more(j){let m=day().meals[j];box(m.name,`<div class="stack gap">${choice('save','احفظ في وجباتي','تُحفظ في نسخة التجربة',`favorite(${j})`)}${choice('layers','انسخ الوجبة','حدد الأيام التي تريد إضافتها إليها',`duplicate(${j})`,1)}${choice('book','أضف من وجباتي','مكونات محفوظة',`favorites(${j})`,2)}${choice('repeat','تغيير الترتيب','انقل الوجبة لأعلى أو لأسفل',`moveMeal(${j})`,3)}${btn('حذف الوجبة',`removeMeal(${j})`,'btn danger','trash',m.lock||m.items.some(x=>x.lock)||day().meals.length===1?'disabled':'')}</div>`)}
function moveMeal(j){box('موضع الوجبة',`<div class="stack">${day().meals.map((m,i)=>btn((i+1)+' · '+E(m.name),`moveTo(${j},${i})`,'btn','',i===j?'disabled':'')).join('')}</div>`)}
function moveTo(j,i){if(draftsPresent())return toast('اعتمد الأسطر المفتوحة أولًا');mark();let a=day().meals;a.splice(i,0,a.splice(j,1)[0]);clearDraft();closeBox();draw()}
function clearDraft(){for(let k in S.drafts)if(k.startsWith(S.d+'_'))delete S.drafts[k]}
function draftsPresent(){return Object.keys(S.drafts).some(k=>k.startsWith(S.d+'_')&&S.drafts[k].trim())}
function removeMeal(j){if(draftsPresent())return toast('اعتمد الأسطر المفتوحة أولًا');if(!confirm('حذف الوجبة ومكوناتها؟'))return;mark();day().meals.splice(j,1);retarget(day());clearDraft();closeBox();draw()}
function favorite(j){let m=day().meals[j];if(!m.items.length)return toast('أضف صنفًا أولًا');S.faves.push(copy(m));save();closeBox();toast('تم حفظ الوجبة')}
function favorites(j){box('وجباتي',S.faves.length?`<div class="stack">${S.faves.map((m,i)=>choice('utensils',E(m.name),E(m.items.map(x=>x.n).join('، ')),`useFav(${j},${i})`)).join('')}</div>`:'<p>احفظ وجبة من قائمة ⋯ داخل الورقة لتظهر هنا.</p>')}
function useFav(j,i){let m=copy(S.faves[i]);if(m.items.some(x=>S.avoid.includes(x.id)))return toast('الوجبة تتضمن صنفًا مستبعدًا');if(j<0){build('empty',days=>days[0].meals[0]=m);return}if(day().meals[j].lock)return toast('فك التثبيت أولًا');mark();day().meals[j].items.push(...m.items);closeBox();draw()}
function duplicate(j){box(j<0?'نسخ اليوم':'نسخ الوجبة',`<p>اختر الأيام. ${j<0?'سيُنسخ اليوم بعدد وجباته مع الاحتفاظ بهدف كل يوم. الأيام المختلفة في العدد غير محددة تلقائيًا.':'تحل الوجبة مكان الوجبة بنفس الاسم أو تُضاف إن لم توجد.'} تُحترم المثبّتات.</p><div class="stack gap">${S.days.map((d,i)=>i===S.d?'':`<label class="row"><input class="dest" type="checkbox" value="${i}" ${j>=0||day().meals.length===d.meals.length?'checked':''}>${d.name} · ${d.meals.length} وجبات · ${N(d.t.kcal)} سعرة</label>`).join('')}</div>${btn('تطبيق النسخ',`copyTo(${j})`,'primary full gap')}`)}
function copyTo(j){if(draftsPresent())return toast('اعتمد الأسطر المفتوحة قبل النسخ');let a=all('.dest:checked');if(!a.length)return toast('حدد يومًا');mark();let n=0;for(let e of a){if(Object.keys(S.drafts).some(k=>k.startsWith(e.value+'_')&&S.drafts[k].trim()))continue;let d=S.days[e.value],m=day().meals[j],i=j<0?-1:d.meals.findIndex(x=>x.name===m.name);if((j<0?d.meals:d.meals.slice(i,i+1)).some(x=>x.lock||x.items.some(t=>t.lock)))continue;if(j<0)d.meals=copy(day().meals);else if(i<0)d.meals.push(copy(m));else d.meals[i]=copy(m);retarget(d);n++}draw();closeBox();toast('تم النسخ إلى '+n+' أيام')}


const norm=s=>String(s).toLowerCase().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْ]/g,'').replace(/فراخ|فروج|chicken/g,'دجاج').replace(/مكرونه/g,'معكرونه').replace(/بيضتين|بيضه|بيضات/g,'بيض').replace(/(?:^|\s)رز/g,' ارز').replace(/(?:^|\s)لبن/g,' حليب').replace(/بندوره/g,'طماطم').replace(/تفاحه/g,'تفاح').replace(/موزه/g,'موز').replace(/زبادى/g,'زبادي').replace(/مسلوقه/g,'مسلوق').trim();
const food=id=>D.foods.find(f=>f.id===id),match=q=>{if(zkEnabled)return zkFind(q);let a=norm(q).split(/\s+/).filter(Boolean);return D.foods.filter(f=>a.every(w=>w==='بيض'?norm(f.n).startsWith('بيض '):norm(f.n).includes(w)))};
function parse(v){
 if(zkEnabled){let z=zkBread(v);if(z)return z}
 let s=norm(v).replace(/نصف|نص /g,'0.5 ').replace(/(\d)(جم|جرام|g)/g,'$1 $2'),q=s.replace(/[0-9.]+|(?:^|\s)(جم|جرام|غرام|غ|g|حبه|حبات|كوب|علبه|ملاعق|معالق|ملعقه|معلقه|صغيره|كبيره|متوسطه)(?=\s|$)/g,' ').trim(),a=match(q),f=q?a[0]:null,n=+(s.match(/\d+(?:\.\d+)?/)||[0])[0],g=n,unit='';
 if(/بيضتين/.test(v))g=n=2;
 if(!/(?:^|\s)(جم|جرام|غرام|غ|g)(?=\s|$)/.test(s)){
 let u=/كوب/.test(s)?'cup':/ملعقه|ملاعق|معلقه|معالق/.test(s)?(/صغيره/.test(s)?'tsp':'sp'):/علبه/.test(s)?'pack':/حبه|حبات/.test(s)||n<11?'each':'';
 let w=f&&u==='each'&&({P042:50,P070:1.2,P079:182,P081:24})[f.id];
 if(f&&['cup','sp','tsp'].includes(u))w=measures(f).find(a=>a[0]===({cup:'كوب',sp:'ملعقة كبيرة',tsp:'ملعقة صغيرة'})[u])?.[1];if(u){g=w?(n||1)*w:0;unit=w?({P042:'بيضة كبيرة',P079:'تفاحة متوسطة'}[f.id]||'وحدة')+' = '+w+' جم':'أدخل الوزن بالجرام'}
 }
 if(/[-−]/.test(s)||!s.trim()||n===0&&s.includes('0')||(s.match(/\d+(\.\d+)?/g)||[]).length>1)g=0;
 return {v,q,a,f,g:R(g*10)/10,unit}
}
function draft(j,v){S.drafts[S.d+'_'+j]=v;save();let p=parse(v);$('#sug'+j).innerHTML=!p.q||/[+،]/.test(v)?'':`<div class="tools gap">${p.a.slice(0,4).map(f=>btn(f.n,`pick(${j},'${f.id}',${p.g||0})`,'soft')).join('')||'<small>اضغط على البحث لاختيار صنف من المكتبة.</small>'}</div>`}
function pick(j,id='',g=0){box('إضافة صنف',`<div class="stack"><input placeholder="ابحث في ${D.foods.length} صنفًا" oninput="$('#foods').innerHTML=opts(match(this.value));ms()"><select id="foods" onchange="ms()">${opts(D.foods,id)}</select><small id="ms"></small><label>الوزن بالجرام<input type="number" id="amount" min="0.1" max="2000" step=".1" value="${g||''}"></label>${btn('أضف للوجبة',`insert(${j})`,'primary')}</div>`);ms()}
function ms(){let f=food($('#foods').value);$('#ms').textContent=f?(f.ms||'بالجرام')+' · '+f.k+' سعرة لكل 100 جم':''}
function opts(a,id){return a.map(f=>`<option value="${f.id}" ${f.id===id?'selected':''} ${S.avoid.includes(f.id)?'disabled':''}>${f.n}${S.avoid.includes(f.id)?' · مستبعد':''}</option>`).join('')}
function insert(j){if(/[+،]/.test($('#q'+j).value))return toast('اعتمد الوجبة كاملة بزر إضافة');let f=food($('#foods').value),g=$('#amount').value;if(!f||!Ath.parseGrams(g).ok||S.avoid.includes(f.id))return toast('راجع الصنف والوزن');mark();put(day().meals[j],f,g);added(j)}
function added(j){delete S.drafts[S.d+'_'+j];closeBox();draw();$('#q'+j)?.focus();toast('تمت الإضافة')}
function parseMeal(j){let s=$('#q'+j).value.trim();if(s==='/'){more(j);return}if(!s)return pick(j);reviewInput([{j,s}])}
function pastePlan(){box('الصق يومًا غذائيًا',`<p>كل وجبة في سطر. افصل بين الأصناف بعلامة +</p><textarea rows="6" id="paste" class="gap">الإفطار: ٢ بيضة مسلوقة + ٥٠ جم جبنة قريش
سناك: ١٧٠ جم زبادي يوناني
الغداء: ١٥٠ جم صدر دجاج مشوي + ٢٠٠ جم أرز أبيض مطبوخ
العشاء: ١٠٠ جم تونة بالماء + ١٠٠ جم خيار بقشره</textarea>${btn('مراجعة الأصناف',`pasteReview()`,'primary full gap')}`)}
function pasteReview(){let a=$('#paste').value.trim().split('\n').filter(s=>s.trim()).map((s,j)=>({j,s:s.split(':').pop(),name:s.includes(':')?s.split(':')[0].trim():''}));if(!a.length||a.length>12)return toast('أدخل من وجبة إلى 12 وجبة');reviewInput(a,true)}
let staged;
function reviewInput(lines,isPaste=false){
 let rows=lines.flatMap(l=>l.s.split(/[+،,\n]/).filter(x=>x.trim()).map(v=>({...parse(v),j:l.j,name:l.name})));
 if(!rows.length)return toast('أدخل أصنافًا أولًا');
 if(!lines[0].ai&&!isPaste&&rows.every(p=>p.a.length===1&&p.g>0&&p.g<=2000&&!p.unit&&!S.avoid.includes(p.f.id))){mark();rows.forEach(p=>put(day().meals[p.j],p.f,p.g));return added(lines[0].j)}
 staged={rows,isPaste,lines};box('تأكيد الأصناف والكميات',`<small>اختر المطابقة وحدد الوزن بالجرام. لا تُحسب الأصناف قبل التأكيد.</small>${rows.map((p,i)=>`<div class="selectlined"><b>${E(p.v)}</b> <small>${E(p.unit)}</small><div class="row"><select class="flex" id="food${i}" onchange="$('#g${i}').value=''">${p.a.length===1&&!S.avoid.includes(p.f.id)?'':'<option value="">اختر الصنف</option>'}${opts([...new Set([...p.a,...D.foods])])}</select><div style="width:82px"><input type="number" aria-label="جرام" id="g${i}" placeholder="جم" value="${p.g||''}"></div></div></div>`).join('')}${btn('اعتماد وإضافة','acceptRows()','primary full gap')}`)
}
function acceptRows(){let {rows,isPaste,lines}=staged,items=rows.map((p,i)=>({...p,f:food($('#food'+i).value),g:$('#g'+i).value}));if(items.some(p=>!p.f||!Ath.parseGrams(p.g).ok||S.avoid.includes(p.f.id)))return toast('راجع كل الأصناف والأوزان أولًا');
 if(isPaste)return build('empty',a=>{let d=a[0];d.meals=lines.map((l,i)=>({name:l.name||d.meals[i]?.name||'وجبة '+(i+1),type:d.meals[i]?.type||'S1',time:d.meals[i]?.time||'',items:[]}));items.forEach(p=>put(d.meals[p.j],p.f,p.g));retarget(d)});
 mark();items.forEach(p=>put(day().meals[p.j],p.f,p.g));added(items[0].j)}
function swap(j,i,k='k'){let x=day().meals[j].items[i],a=D.foods.filter(f=>f.id!==x.id&&!S.avoid.includes(f.id)&&f[k]>0&&x[k]>0).map(f=>({f,g:R(100*x[k]/f[k])})).filter(y=>y.g>0&&y.g<=2000).sort((a,b)=>Math.abs(a.g-x.g)-Math.abs(b.g-x.g));box('بدائل '+x.n,`<p>${x.g} جم · ${N(x.k)} سعرة</p><div class="tabs gap">${['k',...keys].map(t=>btn(names[t]||'السعرات',`swap(${j},${i},'${t}')`,t===k?'active':'')).join('')}</div><div class="stack gap">${a.filter(y=>y.f.g===food(x.id).g).slice(0,10).map(({f,g})=>choice('swap',f.n,g+' جم · '+N(g*f.k/100)+' سعرة · فرق '+R(g*f.k/100-x.k),`replaceItem(${j},${i},'${f.id}',${g})`)).join('')||'<small>لا يوجد بديل مطابق داخل المجموعة.</small>'}</div>`)}
function replaceItem(j,i,id,g){mark();let m=day().meals[j];if(put(m,food(id),g))m.items.splice(i,1,m.items.pop());closeBox();draw()}
let proposal;
function adjust(type){
 let d=copy(day()),set={days:[d]},changes=[];
 if(type==='balance')Ath.rebalanceDay(set,D,0,{});
 else d.meals.forEach((m,j)=>m.items.forEach((x,i)=>{if(!m.lock&&!Ath.itemLocked(x)){let g=rounded(food(x.id),x.g);if(g!==x.g){Ath.setGrams(set,D,0,j,i,g);Object.assign(m.items[i],{lock:false,fixed:x.fixed})}}}));
 d.meals.forEach((m,j)=>m.items.forEach((x,i)=>{let o=day().meals[j].items[i];if(o&&x.g!==o.g)changes.push(`<div class="between selectlined"><span>${E(x.n)}</span><b>${o.g} ← ${x.g} جم</b></div>`)}));proposal=d;
 box(type==='balance'?'مقترح موازنة اليوم':'تبسيط المقادير المنزلية',`<p>${N(sum(day()).k)} ← ${N(sum(d).k)} سعرة · الهدف ${N(d.t.kcal)}</p><div class="notice gap">${keys.map(k=>names[k]+' '+R(sum(day())[k])+' ← '+R(sum(d)[k])).join(' · ')}</div>${changes.length?changes.join('')+btn('تطبيق التغييرات','mark();S.days[S.d]=proposal;closeBox();draw()','primary full gap'):'<p class="gap">لا توجد تغييرات متاحة. راجع المثبّتات أو أضف أصنافًا أخرى.</p>'}`)
}


function issues(d,i){let errors=[];d.meals.forEach(m=>{if(!m.items.length)errors.push(m.name+' فارغة');m.items.forEach(x=>{if(S.avoid.includes(x.id)||!Ath.parseGrams(x.g).ok)errors.push(x.n+' يحتاج مراجعة')})});if(Object.keys(S.drafts).some(k=>k.startsWith(i+'_')&&S.drafts[k].trim()))errors.push('سطر لم يُعتمد');return errors}
function review(){
 let data=S.days.map((d,i)=>({n:d.name,x:sum(d)[chartKey],t:d.t[chartKey==='k'?'kcal':chartKey],e:issues(d,i)})),max=Math.max(...data.flatMap(d=>[d.x,d.t])),bad=data.filter(x=>x.e.length).length;
 return intro('استوديو الجرامات  /  04','مراجعة الأسبوع','معاينة العميل','go(4)',btn('الورقة','go(2)','btn','edit'))+`<div class="layout"><div class="stack"><section class="card"><div class="between flow"><h2>المحقّق والهدف</h2><div class="tabs">${['k',...keys].map(k=>btn(names[k]||'سعرات',`chartKey='${k}';draw()`,chartKey===k?'active':'')).join('')}</div></div><div class="hchart gap">${data.map((d,i)=>btn(`<b>${N(d.x)}</b><i style="height:${Math.max(3,d.x/max*128)}px"></i><span>${d.n}</span><small>${N(d.t)}</small>`,`S.d=${i};go(2)`,i===S.d?'active':'')).join('')}</div><p class="small gap">الرقم أسفل اليوم هو الهدف. اضغط على العمود لتعديل اليوم.</p></section><section class="card"><h2>الفحص اليومي</h2>${data.map((d,i)=>`<div class="between selectlined"><div class="flex"><b>${d.n}</b> · ${N(sum(S.days[i]).k)} سعرة<div class="small ${d.e.length?'danger':''}">${d.e.length?E(d.e.join('، ')):'الفرق عن الهدف '+R(sum(S.days[i]).k-S.days[i].t.kcal)+' سعرة'}</div></div>${btn('تعديل',`S.d=${i};go(2)`,'soft')}</div>`).join('')}</section></div><aside class="stack"><div class="hero">${waves}<h2>متوسط الطاقة اليومي</h2><div class="big">${N(S.days.reduce((a,d)=>a+sum(d).k,0)/7)}</div><p>يشمل كل الأيام حتى الفارغة</p></div><div class="card stack"><h2>${bad?'تحتاج المسودة مراجعة':'اكتمل إدخال الوجبات'}</h2><p>${bad?bad+' أيام بها ملاحظات تمنع الاعتماد.':'راجع الفروق عن الأهداف قبل اعتماد المسودة.'}</p>${btn('معاينة العميل','go(4)','primary','phone')}${btn(boot?'حفظ والانتقال للمراجعة':'محاكاة الإرسال','simulate()','btn','send',bad?'disabled':'')}</div></aside></div>`
}
function simulate(){if(boot){if(S.days.some(d=>d.park?.length)&&!confirm('الوجبات الموضوعة جانبًا لن تُحفظ في الخطة. متابعة؟'))return;parent.postMessage({g3:"save",prefs:{faves:S.faves,manual:S.manual,cycle:S.cycle,offset:S.offset,custom:S.custom||{},stars:S.stars,avoid:S.avoid},days:S.days,phase:S.phase,avoid:S.avoid},"*");return}if(S.days.some((d,i)=>issues(d,i).length))return toast('أكمل مراجعة الأيام أولًا');box('محاكاة الإرسال',`<p>خطة ${boot?'العميل':'آدم حسن'} · سبعة أيام. هذه تجربة محلية ولا تتصل بأي حساب.</p>${btn('تأكيد المحاكاة',"closeBox();toast('اكتملت المحاكاة بدون إرسال أي بيانات')",'primary full gap')}`)}
function preview(){if(zkEnabled)return zkSheet();let d=day();return intro('عرض تجريبي  /  تطبيق زنها','كما يراها العميل','','',btn('العودة للمراجعة','go(3)')+btn('طباعة اليوم','window.print()','btn','printer'))+daysNav()+`<div class="phone"><div class="hero">${waves}<div class="between"><h2>خطتك ليوم ${d.name}</h2><span class="tag">مسودة</span></div><div class="big">${N(sum(d).k)}</div> سعرة <p>${keys.map(k=>names[k]+' '+R(sum(d)[k])+' جم').join(' · ')}</p></div>${d.meals.map((m,j)=>`<article><div class="row">${tile(['sunrise','apple','utensils','moon'][j%4],j)}<div class="flex"><h3>${E(m.name)}</h3><small>${E(m.time)}</small></div><b>${N(Ath.sum(m.items).k)} سعرة</b></div>${m.items.map(x=>`<div class="between"><span>${E(x.n)}</span><b>${x.g} جم<br><small>${measures(food(x.id)).length?equiv(food(x.id),x.g):''}</small></b></div>`).join('')||'<small>لم تكتمل هذه الوجبة</small>'}</article>`).join('')}</div>`}
const captures=SCREEN_DATA;
function shot(i,title){return `<figure><img src="${captures[i]}" alt="${E(title)}"><figcaption>${E(title)}</figcaption></figure>`}
function guide(i){let specific=['راقب فرق السعرات الموجب عن الثبات وقارن بينه وبين البناء النظيف.','قارن الفائض الصغير بالبناء العضلي قبل ضبط هدفك.','قارن الهدف بسعرات الثبات، ثم راجع تغيّرات أيام الأسبوع.','راجع قيم البروتين والدهون وتأثيرهما على الكارب المتبقي.','راجع العجز الظاهر بجوار الهدف، وعدّل السعرات من بطاقة الماكروز.','راجع قيم المرحلة المتقدمة مع مختص مؤهل قبل إنشاء المسودة.','حدّد فرق الكارب بالجرام لكل يوم، وراقب تغيّر سعراته ومتوسط الأسبوع.'][i];return `<article class="guide stack">${btn('العودة إلى الخطة','backGuide()','btn','undo')}<div class="hero">${waves}<span class="tag">${ic('book')} دليل الأخصائي</span><h1>كيف تبني نظام ${ph[i]} في زنها برو؟</h1><p>خطوات استخدام استوديو الجرامات</p></div><section class="card"><h2>من ملف العميل إلى مراجعة الأسبوع</h2><ol><li>افتح الاحتياج والأهداف وتأكد من الوزن والطول والنشاط والاستبعادات.</li><li>${i===6?'اختر المرحلة أولًا، ثم فعّل الكارب سايكل أسفل بطاقات المراحل.':'من بطاقات المرحلة اختر «'+ph[i]+'».'}</li><li>${specific}${shot(i,'موضع اختيار '+ph[i]+' في صفحة الاحتياج')}</li><li>انتقل إلى تصميم الخطة، واضبط عدد الوجبات لكل يوم من لوحة «وجبات كل يوم». يمكنك توحيد الأسبوع أو التناوب بين ٣ و٥ ثم اختيار طريقة البداية.${shot(7,'مثال على طرق بدء الخطة')}</li><li>اختر الوجبة من المنتصف. اضغط على الماكرو أو المجموعة من محفظة اليوم يمينًا فتظهر الأصناف في البنك يسارًا، أو اكتب مباشرة داخل الوجبة. اضبط الوزن بالجرام ثم اضغط إضافة. لتعديل عدد الوجبات، اضغط العدد بجوار اسم اليوم. الوجبات المحفوظة جانبًا لا تدخل في الحساب. افتح «وازن يومي» لمراجعة الفروق قبل التطبيق.${shot(8,'تحرير الوجبات داخل الورقة الذكية')}</li><li>راجع ${i===6?'الكربوهيدرات يومًا بيوم والفرق عن كل هدف':'السعرات والماكروز في شارت الأسبوع'} ثم افتح معاينة العميل.${shot(9,'مثال على مراجعة الفرق بين المحقَّق والهدف')}</li></ol>${science(i)}</section></article>`}
function backGuide(){try{history.replaceState(null,'',location.href.split('#')[0]);draw()}catch(e){location.hash=''}}
let prevY=0;

function planner(){
 return `<section id="mealPlanner" class="card stack"><div class="between"><h2>وجبات كل يوم</h2><span class="tag">${S.counts.reduce((a,b)=>a+b,0)} وجبة</span></div>
 <div class="between flow"><small>وحّد الأسبوع</small><div class="tabs">${[3,4,5,6].map(n=>btn(n,`setCounts(${n})`,S.counts.every(x=>x===n)?'active':'')).join('')}</div>${btn('تناوب ٣ و٥','setCounts(0)','soft')}</div>
 <div class="weekRows">${D.days.map((n,i)=>`<div class="between"><b>${n}</b><div class="cells">${Array.from({length:8},(_,j)=>`<button aria-label="${n} ${j+1} وجبات" class="${j<S.counts[i]?'lit':''}" onclick="setCounts(${j+1},${i})"></button>`).join('')}</div><div class="stepper">${btn('−',`setCounts(${S.counts[i]-1},${i})`,'','',`aria-label="تقليل ${n}" ${S.counts[i]<=1?'disabled':''}`)}<b>${S.counts[i]}</b>${btn('+',`setCounts(${S.counts[i]+1},${i})`,'','',`aria-label="زيادة ${n}" ${S.counts[i]>=8?'disabled':''}`)}</div></div>`).join('')}</div>
 <small>للخطة الجديدة. ${S.days?'لتعديل المسودة الحالية افتح الورقة واضغط عدد الوجبات بجوار اسم اليوم.':'يمكنك تغيير العدد داخل الورقة في أي وقت.'}</small><div class="between line"><b>${ph[S.phase]}</b>${read(S.phase)}</div>${S.cycle?`<div class="between"><b>الكارب سايكل</b>${read(6)}</div>`:''}</section>`
}
function setCounts(n,i){if(i!=null)S.counts[i]=n;else S.counts=S.counts.map((_,j)=>n||(j%2?5:3));draw()}
function fresh(kind){
 const state={use:{}},samples=[[[42,100],[15,70],[53,80],[101,100]],[[59,170],[78,126]],[[35,180],[1,210],[100,120],[63,13.5]],[[79,182],[70,12]],[[45,130],[19,200],[101,90]],[[56,200]],[[78,126]],[[79,182]]];
 return targets().days.map((t,i)=>{
   let x=client(S.counts[i]);state.dayUse={};
   let meals=Ath.mealTargets(x,D,t).sort((a,b)=>a.time.localeCompare(b.time)).map(mt=>{
    if(kind==='auto')return Ath.planMeal(state,x,D,t,mt,i);
    let m={...mt,items:[]};if(kind==='demo')samples[mt.i].forEach(([n,g])=>put(m,D.foods[n-1],g));return m
   });return Ath.dayStats({name:t.name,t,day:i,meals})
 })
}
const protectedMeal=m=>m.lock||m.items.some(x=>x.lock);
function countBox(n=day().meals.length){
 let d=day(),a=d.meals,delta=n-a.length,park=d.park||[],slots=Ath.mealTargets(client(n),D,d.t).filter(x=>!a.some(m=>m.name===x.name));
 let order=a.map((m,i)=>i).filter(i=>!protectedMeal(a[i])).sort((i,j)=>(a[i].items.length>0)-(a[j].items.length>0)||+a[j].name.includes('سناك')-+a[i].name.includes('سناك')||j-i);
 box('وجبات '+d.name,`<p>تغيير هذا اليوم فقط · ${N(d.t.kcal)} سعرة مستهدفة</p><div class="tabs gap countTabs">${Array.from({length:Math.max(a.length,8)},(_,i)=>btn(i+1,`countBox(${i+1})`,n===i+1?'active':'')).join('')}</div>
 ${delta<0?`<div class="notice gap">حدد ${-delta} من الوجبات للحفظ جانبًا. لن تُحسب ضمن اليوم أو تظهر للعميل، ويمكن استعادتها لاحقًا.</div>${a.map((m,i)=>`<label class="row selectlined"><input class="dropMeal" type="checkbox" value="${i}" ${protectedMeal(m)?'disabled':order.slice(0,-delta).includes(i)?'checked':''}><b class="flex">${E(m.name)}</b>${protectedMeal(m)?ic('lock'):''}<small>${N(Ath.sum(m.items).k)} سعرة</small></label>`).join('')}`:delta>0?`<p class="gap">أضف وجبات فارغة أو اختر من المحفوظ جانبًا.</p>`:'<p class="gap">يمكنك ضبط العدد بالأعلى. الوجبات المثبّتة محمية.</p>'}
 ${park.length?`<h3 class="gap">محفوظ جانبًا</h3>${park.map((m,i)=>`<label class="row selectlined"><input class="restoreMeal" type="checkbox" value="${i}" ${delta<=0?'disabled':''}><span class="flex">${E(m.name)}</span><small>${N(Ath.sum(m.items).k)} سعرة</small></label>`).join('')}`:''}
 ${btn('تطبيق على '+d.name,`resizeDay(${n})`,'primary full gap','',delta===0||order.length< -delta?'disabled':'')}`)
}
function resizeDay(n){
 if(draftsPresent())return toast('اعتمد الأسطر المفتوحة قبل تعديل عدد الوجبات');
 let d=day(),a=d.meals,drop=all('.dropMeal:checked').map(e=>+e.value),restore=all('.restoreMeal:checked').map(e=>+e.value),prev=d.park||[];
 if(drop.length!==Math.max(0,a.length-n)||drop.some(i=>protectedMeal(a[i])))return toast('راجع عدد الوجبات المختارة');
 if(restore.length>Math.max(0,n-a.length))return toast('اختر عددًا أقل من الوجبات المحفوظة');
 mark();d.park=prev.filter((m,i)=>!restore.includes(i)).concat(drop.map(i=>a[i]));d.meals=a.filter((m,i)=>!drop.includes(i)).concat(restore.map(i=>prev[i]));
 let slots=Ath.mealTargets(client(n),D,d.t).filter(x=>!d.meals.some(m=>m.name===x.name));
 while(d.meals.length<n){let slot=slots.shift()||{name:'وجبة '+(d.meals.length+1),time:'',type:'S1'},at=d.meals.findIndex(m=>slot.time&&m.time>slot.time);d.meals.splice(at<0?d.meals.length:at,0,{...slot,items:[]})}
 if(restore.length)d.meals.sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
 retarget(d);activeMeal=0;closeBox();draw();toast('تم ضبط '+d.name+' فقط')
}
let activeMeal=0,tab='p',family='',query='',starOnly=false,weightMap={},viewMode='macro';
const cats=[['p','بروتين','bicep','#754bbb'],['c','كارب','carrot','#ab630e'],['f','دهون','drop','#2876ad'],['a','الكل','grid','#47627c']];
function groupOf(f){
 if(f.id.startsWith('Z'))return f.g;let i=D.foods.indexOf(f)+1;
 if(f.g==='بروتين')return [35,36,37,131].includes(i)?'دواجن':i>=42&&i<=44?'بيض':(i>=45&&i<=51)||i===133?'أسماك':i===52?'مكمّلات':'لحوم';
 if(f.g==='فواكه وسكريات')return i<=94?'فواكه':'سكريات وعصائر';
 if(f.g==='دهون ومكسرات')return i>=70&&i<=74||i===76?'مكسّرات وبذور':'دهون وزيوت';
 return f.g
}
// Discovery filters only. Overlap is intentional and never changes nutritional values.
function tags(f){
 let group=groupOf(f);
 if(group==='خضروات')return [];
 let t=keys.filter(k=>f[k]>0&&(k==='f'?9:4)*f[k]>=.24*f.k);
 if(group==='بقوليات')t.push('c','p');
 return t
}
function listFoods(){
 let found=match(query),grouped=found.filter(f=>(viewMode==='groups'||tab==='a'||tags(f).includes(tab))&&(!starOnly||S.stars.includes(f.id)));
 if(viewMode==='macro'&&tab==='p')grouped.sort((a,b)=>+(a.g!=='بروتين')-+(b.g!=='بروتين'));
 if(viewMode==='macro'&&tab==='f')grouped.sort((a,b)=>+(a.g!=='دهون ومكسرات')-+(b.g!=='دهون ومكسرات'));
 return grouped
}

const fams=[...new Set(D.foods.map(groupOf))];
function wallet(){
 const d=day(),s=sum(d);
 return `<div class="between"><h2>${ic('layers')} محفظة اليوم</h2>${icon('sliders','go(0)','تعديل الأهداف')}</div><div class="tabs gap">${btn('الماكروز',`setMode('macro')`,viewMode==='macro'?'active':'')}${btn('المجموعات',`setMode('groups')`,viewMode==='groups'?'active':'')}</div>
 <div class="walletRows">${viewMode==='macro'?cats.slice(0,3).map(([k,n,i,c])=>{
 let on=tab===k,r=d.t[k]-s[k],has=keys.includes(k),cnt=D.foods.filter(f=>k==='a'||tags(f).includes(k)).length;
 return btn(`<span class="glyph" style="color:${c}">${ic(i)}</span><div class="flex"><div class="between"><b>${n}</b><small>${has?`<bdi dir="ltr">${N(s[k])} / ${N(d.t[k])}</bdi> جم`:cnt+' صنف'}</small></div>${has?bar(pct(s[k],d.t[k]),colors[k]):''}${has?`<span class="${r<0?'danger':'green'} mini">${Math.abs(r)<.5?'الهدف مكتمل':N(Math.abs(r))+' جم '+(r<0?'زيادة':'متبقي')}</span>`:''}</div>`,`browse('${k}')`,on?'selected':'','',`aria-pressed="${on}" data-macro="${k}"`)
 }).join(''):['',...fams].map((g,i)=>btn(`${tile(['grid','carrot','salad','dumbbell','bicep','utensils','cup','apple','drop'][i%9],i)}<b class="flex">${g||'كل الأصناف'}</b><small>${D.foods.filter(f=>!g||groupOf(f)===g).length}</small>`,`browseGroup('${g}')`,family===g?'selected':'')).join('')}</div>
 ${btn("مطبخ الورقة","dishes()","soft full gap","book")}<small class="hint">اختر تصنيفًا لعرض أصنافه وإضافتها للوجبة النشطة.</small>`
}
function browse(t){starOnly=false;setCategory(t);if(innerWidth<=1040)openBank(activeMeal)}
function browseGroup(g){starOnly=false;query='';family=g;refreshBank();if(innerWidth<=1040)openBank(activeMeal)}
function headStats(d){
 let s=sum(d),r=R(100*s.k/d.t.kcal);
 return `<div class="hero headStats">${waves}<div class="row">${ring(r,r+'٪')}<div><small>سعرات اليوم</small><h2><bdi dir="ltr">${N(s.k)} / ${N(d.t.kcal)}</bdi></h2><small>${N(Math.abs(d.t.kcal-s.k))} ${d.t.kcal<s.k?'زيادة':'متبقي'}</small></div></div>${keys.map(k=>`<div><div class="between"><span>${dot(k)}${names[k]}</span><bdi dir="ltr">${N(s[k])} / ${N(d.t[k])}</bdi></div>${bar(pct(s[k],d.t[k]),colors[k])}<small>${N(Math.abs(d.t[k]-s[k]))} جم ${d.t[k]<s[k]?'زيادة':'متبقي'}</small></div>`).join('')}</div>`
}
function boardHead(d,actions){return `<div class="vtop"><h1>استوديو الجرامات</h1>${daysNav()}${btn('المراجعة ←','go(3)','primary')}</div>${headStats(d)}<div class="between flow barTools"><div class="tools">${actions}${btn('اكتب وجبة','writeNow()','btn','edit')}${read(S.phase)}</div><div class="tools">${btn(d.meals.length+' وجبات'+(d.park?.length?' · '+d.park.length+' جانبًا':''),'countBox()','soft dayCount','sliders')}${btn('تراجع','undo()','btn','undo',past.length?'':'disabled')}${btn('↻','undo(true)','btn','','aria-label="إعادة" '+(future.length?'':'disabled'))}${btn(focusMode?'إظهار الأدوات':'تركيز','focusMode=!focusMode;draw()','btn','grid')}</div></div>
 <div class="layout paper ${focusMode?'fMode':''}">${focusMode?'':'<aside id="wallet" class="card">'+wallet()+'</aside>'}<div class="stack mid"><div class="mealTabs">${d.meals.map((m,j)=>btn(`${E(m.name)}<small>${N(Ath.sum(m.items).k)} سعرة</small>`,`chooseMeal(${j},true)`,j===activeMeal?'selected':'','',`data-meal="${j}"`)).join('')}</div>`
}
function writeNow(){let field=$('#q'+activeMeal);if(field){field.focus();field.scrollIntoView({block:'center'})}else toast('فك تثبيت الوجبة أولًا')}
function bankRail(){
 let mobile=innerWidth<=1040||focusMode,sel=viewMode==='macro'?cats.find(x=>x[0]===tab)[1]:family||'الكل';
 return `<div class="between"><h2>بنك الأصناف</h2>${zkEnabled?btn("دليل الحصص","zpOpen()","link mini"):""}<span class="tag">${E(sel)}</span></div><div class="row gap"><label for="toMeal">إلى</label><select id="toMeal" class="flex" onchange="chooseMeal(+this.value,true)">${day().meals.map((m,j)=>`<option value="${j}" ${j===activeMeal?'selected':''} ${m.lock?'disabled':''}>${E(m.name)}${m.lock?' · مثبّتة':''}</option>`).join('')}</select></div>
 ${mobile?`<select class="gap" aria-label="التصنيف" onchange="mobileFilter(this.value)">${cats.map(([k,n])=>`<option ${viewMode==='macro'&&tab===k?'selected':''} value="${k}">${n}</option>`).join('')}${fams.map(g=>`<option ${viewMode==='groups'&&family===g?'selected':''}>${g}</option>`).join('')}</select>`:''}
 <div class="entrySearch row gap">${ic('search')}<input type="search" id="findFood" class="flex" value="${E(query)}" placeholder="ابحث باسم الصنف…" oninput="query=this.value;updateFoods()"></div>
 <div class="bankBtns">${btn('الكل',`starOnly=false;viewMode='macro';setCategory('a')`,!starOnly&&tab==='a'&&viewMode==='macro'?'soft':'btn')}${btn('المفضلة',`starOnly=!starOnly;viewMode='macro';setCategory('a')`,starOnly?'soft':'btn','heart')}${btn('وجباتي','favorites(activeMeal)','btn','book')}</div>
 <div class="found"><div id="families"></div><div id="results"></div></div>`
}
function mobileFilter(v){query='';starOnly=false;viewMode=cats.some(c=>c[0]===v)?'macro':'groups';if(viewMode==='macro'){family='';tab=v}else family=v;refreshBank()}
function paintWallet(){let w=$('#wallet');if(!w)return;let y=w.querySelector('.walletRows')?.scrollTop||0;w.innerHTML=wallet();w.querySelector('.walletRows').scrollTop=y}
function moveFood(j,i,l){
 let a=day().meals[j],b=day().meals[l];if(j===l||!a?.items[i]||!b||a.lock||b.lock||a.items[i].lock)return;
 mark();b.items.push(a.items.splice(i,1)[0]);activeMeal=l;closeBox();draw();toast('تم النقل إلى '+b.name)
}
function selectMove(j,i){box('نقل '+day().meals[j].items[i].n,`<div class="stack gap">${day().meals.map((m,l)=>l===j?'':btn(E(m.name),`moveFood(${j},${i},${l})`,'btn','',m.lock?'disabled':'')).join('')||'أضف وجبة أخرى للنقل'}</div>`)}
let dragPair=null;
function dropFood(e,j){e.preventDefault();let a=dragPair;dragPair=null;if(a)moveFood(...a,j)}

function updateFoods(){
 let data=listFoods(),a=data.filter(x=>!family||groupOf(x)===family);
 $('#families').innerHTML=`<div class="between">${viewMode==='macro'?`<select class="flex" aria-label="فلتر المجموعة" onchange="family=this.value;updateFoods()"><option value="">كل المجموعات</option>${[...new Set(data.map(groupOf))].map(g=>`<option ${g===family?'selected':''}>${g}</option>`).join('')}</select>`:'<b>الأصناف</b>'}<small>${a.length} صنف</small></div>`;
 $('#results').innerHTML=a.map(f=>{let id=f.id,g=weightMap[id]??100,banned=S.avoid.includes(id);return `<div class="pickItem"><div class="between"><b>${E(zkName(f))}</b>${icon('heart',`starFood('${id}')`,'حفظ في المفضلة',S.stars.includes(id))}</div><button class="link" id="mx${id}" onclick="measure('${id}')">${equiv(f,g)}</button><div class="nut" id="nut${id}">${nutrition(f,g)}</div><div class="row">${banned?'<span class="warn">مستبعد لهذا العميل</span>':`<input aria-label="وزن ${E(zkName(f))} بالجرام" type="number" min=".1" max="2000" step=".1" value="${E(g)}" oninput="weightMap['${id}']=this.value;$('#mx${id}').innerHTML=equiv(food('${id}'),this.value);$('#nut${id}').innerHTML=nutrition(food('${id}'),this.value)" onkeydown="if(event.key==='Enter')bankAdd('${id}')"><small>جم</small>${btn('إضافة',`bankAdd('${id}')`,'soft','plus',day().meals[activeMeal].lock?'disabled':'')}`}</div></div>`}).join('')||`<div class="gap"><p>لا توجد نتائج في هذا التصنيف.</p>${btn('بحث في الكل',`viewMode='macro';tab='a';family='';starOnly=false;refreshBank()`,'soft gap')}</div>`
}
function nutrition(f,g){let r=Ath.parseGrams(g);if(!r.ok)return 'راجع الوزن';return `<span>${N(f.k*r.g/100)} س</span>`+keys.map(k=>`<span>${dot(k)}${k==='c'?'كارب':names[k]} ${R(f[k]*r.g/10)/10}</span>`).join('')}
function refreshBank(pos=0){paintWallet();let el=$('#layer .bank')||(innerWidth>1040&&$('#deskBank'));if(!el)return;el.innerHTML=bankRail();updateFoods();$('#results').scrollTop=pos}
function setMode(v){starOnly=false;viewMode=v;family='';query='';refreshBank()}
function setCategory(t){tab=t;family='';query='';refreshBank()}
function starFood(id){let pos=$('#results')?.scrollTop||0;S.stars=S.stars.includes(id)?S.stars.filter(f=>f!==id):S.stars.concat(id);save();refreshBank(pos)}
function chooseMeal(j,scroll=false){
 if(!day().meals[j])return;if(day().meals[j].lock){if(scroll)$('#meal'+j).scrollIntoView({block:'center'});return toast('فكّ التثبيت أولًا')}activeMeal=j;all('[data-meal]').forEach((el,i)=>el.classList.toggle('selected',j===i));all('.sheet').forEach((e,i)=>e.classList.toggle('chosen',i===j));if($('#toMeal'))$('#toMeal').value=j;
 if(scroll&&!$('.modal'))$('#meal'+j).scrollIntoView({block:'center'})
}
function openBank(j){
 chooseMeal(j);if(innerWidth<=1040||focusMode){box('اختيار الأصناف','<div class="bank"></div>');refreshBank()}else{$('#findFood').focus({preventScroll:true});$('#meal'+j).scrollIntoView({block:'center'})}
}
function bankAdd(id){
 let m=day().meals[activeMeal],f=food(id),g=weightMap[id]??100,pos=$('#results')?.scrollTop||0,mobile=!!$('#layer .bank');
 if(m.lock||S.avoid.includes(id)||!Ath.parseGrams(g).ok)return toast('راجع الوزن أو تثبيت الوجبة أو الاستبعادات');
 mark();if(!put(m,f,g)){past.pop();return toast('تعذرت الإضافة')}
 draw();if(mobile)refreshBank(pos);else if($('#results')){$('#results').scrollTop=pos;let el=$('#meal'+activeMeal);if(el.getBoundingClientRect().bottom<120||el.getBoundingClientRect().top>innerHeight-80)el.scrollIntoView({block:'center'})}toast('أُضيف '+f.n+' إلى '+m.name)
}


let desktop=innerWidth>1040;
window.addEventListener('resize',()=>{if(desktop!==(innerWidth>1040)){desktop=innerWidth>1040;if(S.page===2){closeBox();draw()}}});
function askDish(){parent.postMessage({g3:'recipe',meal:activeMeal,day:S.d,dish:$('#dq').value},'*')}
// 3.09: «جلسة الخطة» — المحاضر بيبعت حالة الورقة، والعضو بيشوفها زيه بالظبط
if(boot){let zsLead=0,zsLast='';const zsY=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0};
 const zsTick=()=>{if(!zsLead)return;let st={S},j;try{j=JSON.stringify([st,Math.round(zsY()*200)])}catch(e){j=''}if(j&&j!==zsLast){zsLast=j;parent.postMessage({zsync:'st',st,y:zsY()},'*')}setTimeout(zsTick,600)};
 addEventListener('message',e=>{if(e.source!==parent||!e.data||!e.data.zsync)return;const x=e.data;
  if(x.zsync==='lead'){zsLead=1;zsTick()}
  if(x.zsync==='apply'){zsLead=0;if(x.st&&x.st.S){S=x.st.S;closeBox();draw()}if(x.y!=null)requestAnimationFrame(()=>{const m=document.documentElement.scrollHeight-innerHeight;scrollTo({top:m*x.y,behavior:'smooth'})})}});
 parent.postMessage({zsync:'ready'},'*')}
if(boot)addEventListener('message',e=>{
 if(e.source!==parent||!e.data)return;
 let a=e.data;if(a.error)return toast(a.error);
 if(a.image&&$('#photo')){let img=new Image();img.style.width='100%';img.src=a.image;$('#photo').replaceChildren(img)}
 if(a.lines&&$('#dq')&&day().meals[a.meal]&&!day().meals[a.meal].lock){reviewInput([{s:a.lines.join('+'),j:a.meal,ai:true}])}
});
function draw(){
 let g=slugs.indexOf(location.hash.replace('#guide/',''));if(g>=0&&currentGuide<0)prevY=scrollY;let restore=g<0&&currentGuide>=0;currentGuide=g;
 $('header').innerHTML=`<div class="wrap nav"><div class="logo"><img src="${logo}" alt="">زنها <em>Pro</em></div>${g<0?`<div class="steps">${['الاحتياج','التصميم','الورقة','المراجعة'].map((n,i)=>(i?'<s></s>':'')+btn(`<i>${S.page>i?ic('checkCircle'):i+1}</i>${n}`,`go(${i})`,i===Math.min(3,S.page)?'on':i<S.page?'done':'')).join('')}</div>`:'<b>مكتبة الأدلة</b>'}<div class="row who"><div class="avatar">ز</div><div><b>${boot?'العميل':'آدم حسن'}</b><small>${boot?'مسودة قبل الحفظ':temporary?'جلسة مؤقتة':'مسودة محلية'}</small></div></div></div>`;
 $('main').classList.toggle('wide',S.page===2&&g<0);$('main').innerHTML=(g>=0?guide(g):[goal,start,paper,review,preview][S.page]())+`<div class="foot">زنها Pro · ${boot?'راجع الخطة قبل الإرسال':'تجربة مستقلة ببيانات افتراضية · لا إرسال حقيقي'}</div>`;if($('#deskBank')&&innerWidth>1040)refreshBank();save();if(g>=0)scrollTo(0,0);if(restore)scrollTo(0,prevY)
}
function go(i){closeBox();if(i>0&&!valid()){toast('راجع السعرات والماكروز أولًا');i=0}if(i>=2&&(!S.days||S.built!==signature())){toast(S.days?'حدّث أهداف المسودة أو أنشئ خطة جديدة':'اختر طريقة البداية أولًا');i=1}S.page=i;draw();scrollTo(0,0)}
if(boot&&S.days)S.built=signature();
window.addEventListener('hashchange',()=>{closeBox();draw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('.modal'))closeBox();else if(currentGuide>=0)backGuide()}if(e.target.matches('input,textarea,select')||$('.modal')||currentGuide>=0)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}});
draw()



