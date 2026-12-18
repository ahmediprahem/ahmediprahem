// 2.95 مسار الحصص الكامل داخل إطار الاستوديو: الاحتياج ← الأسبوع ← الحصص ← الاستوديو ← المراجعة.
// الواجهة منقولة من المرجع 01-Full-Flow.html (setup/adjust/paint/prefs/weekUI/openWeekUI/gridUI/openSheet/selectorO/reviewUI/inspectDay/menu3).
// الحسابات من محرك الإنتاج (window.DPEngine) وبيانات العميل الفعلية (boot.client). لا تخزين محلي: المسودة تُحفظ في سجل العميل عبر الصفحة الأم.
const FLOW=!!boot.flow,FE=window.DPEngine,FD=boot.D
if(FE&&boot.w4)FE.W4=true      // مراجعة Wave4 (مفتاح تجريبي)
const stages=['الاحتياج','الأسبوع','الحصص','الاستوديو','المراجعة'],colors=['#58e3b5','#ffc261','#79adff','#ff9582'],modes=[[45,25,30],[40,30,30],[35,25,40]],modeNames=['متوازن','بروتين أعلى','كارب أقل']
const sum=a=>a.reduce((x,y)=>x+y,0),energy=a=>nutrition(counts(a.items))[0],kDay=p=>nutrition(used(p))[0],titles=['عادي','تمرين','راحة','صيام','مرن']
let stage=0,config=null,clientMode=false,stepSize=.5,dragCell,allRows=false,allowed3=[],flowSaved='',pendingKey='',draftHold=false,flowBusy=false,draftClock=0
// الخطة محفوظة ما دامت الأيام والاحتياج كما حُفظت؛ أي تعديل بعدها يعيد زر «حفظ الخطة»
const savedKey=()=>JSON.stringify([state.days,signature()]),isSaved=()=>!!flowSaved&&flowSaved===savedKey()
const acts=()=>FD.settings.activity.map(a=>a[0]),goalsList=()=>FD.settings.goals.map(g=>g[0])
// ---------- الملف والاحتياج (من سجل العميل)
function configFrom(c){
 const al=FD.allergens.map(a=>a.label),T=FE.targets(c,FD)
 const cfg={age:+c.age||'',w:+c.weight||'',h:+c.height||'',sex:c.sex==='أنثى'?1:0,act:Math.max(0,acts().indexOf(c.activity)),goal:Math.max(0,goalsList().indexOf(c.goal)),k:+c.kcalManual>0?+c.kcalManual:0,
  bmrF:c.bmrF||'mifflin',chosen:{bmrF:!!((c.n48||{}).bmrF&&c.bmrF),act:!!((c.n48||{}).activity&&c.activity),goal:!!((c.n48||{}).goal&&c.goal)},
  mode:c.macroMode||'auto_pf',touched:c.macroMode==='manual',pin:-1,economy:c.flowEconomy!==false,exclude:(c.allergens||[]).map(x=>al.indexOf(x)).filter(i=>i>=0),rev:!!boot.rev,sexSet:!!c.sex}
 cfg.p=c.macroMode==='manual'?[c.choPct,c.proPct,c.fatPct].map(v=>round(100*(+v||0))):shares(T)
 if(sum(cfg.p)!==100)cfg.p[0]+=100-sum(cfg.p)
 return cfg
}
function shares(T){let k=T.kcal||1,a=[T.cho*4/k,T.pro*4/k,T.fat*9/k].map(v=>round(v*100));a[0]+=100-sum(a);return a}
function client(k,n){
 const c=cp(boot.client)
 Object.assign(c,{bmrF:config.bmrF,age:config.age,weight:config.w,height:config.h,sex:config.sex?'أنثى':'ذكر',activity:acts()[config.act],goal:goalsList()[config.goal],kcalManual:k||config.k||0,meals:n||5,allergens:config.exclude.map(i=>FD.allergens[i].label)})
 if(config.touched)Object.assign(c,{macroMode:'manual',choPct:config.p[0]/100,proPct:config.p[1]/100,fatPct:config.p[2]/100})
 else c.macroMode=config.mode
 return c
}
const targets=(k,n)=>FE.targets(client(k,n),FD),cal=()=>round(targets().kcal)
function aim(p){let T=targets(),k=p&&p.k||round(T.kcal);if(!(p&&p.k))return [k,T.cho,T.pro,T.fat];let s=shares(T);return [k,...s.map((v,i)=>k*v/100/(i===2?9:4))]}
function bodyOk(){return config.age>=18&&config.age<=100&&config.w>=35&&config.w<=250&&config.h>=120&&config.h<=225&&config.sexSet&&config.chosen.bmrF&&config.chosen.act&&config.chosen.goal}
function field(k,label,min,max){return '<label>'+label+'<input type=number step='+(k==='age'?1:0.1)+' min='+min+' max='+max+' value="'+config[k]+'" onchange="changeProfile(\''+k+'\',this)"></label>'}
// 2.48 (قرار المالك): المعادلة والنشاط والهدف اختيار صريح، لا قيمة افتراضية صامتة
const unset=k=>k==='sex'?!config.sexSet:k in config.chosen?!config.chosen[k]:false
function selectF(k,label,items){return '<label class=half>'+label+'<select onchange="changeProfile(\''+k+'\',this)">'+(unset(k)?'<option value="" selected disabled>اختر</option>':'')+items.map((v,i)=>'<option value='+i+(config[k]===i&&!unset(k)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function formulaF(){return '<label class=half>معادلة الحساب<select onchange="config.bmrF=this.value;config.chosen.bmrF=true;config.k=0;setup()">'+(unset('bmrF')?'<option value="" selected disabled>اختر</option>':'')+FE.BMRF.map(q=>'<option value="'+esc(q[0])+'"'+(config.bmrF===q[0]&&!unset('bmrF')?' selected':'')+'>'+esc(q[1])+'</option>').join('')+'</select></label>'}
function changeProfile(k,el){if(el.value===''||!el.checkValidity()){el.value=config[k]||(k==='k'?cal():'');return msg('راجع القيمة المدخلة')}config[k]=+el.value;if(k==='sex')config.sexSet=true;if(k in config.chosen)config.chosen[k]=true;if(k!=='k')config.k=0;if(k==='k'&&!(config.k>0))config.k=0;persist();setup()}
function setup(){
 const c=boot.client,T=bodyOk()?targets():null
 if(!config.touched)config.p=T?shares(T):modes[0].slice()
 persist()
 const warn=T&&T.warnings||[]
 $('main').innerHTML=`<div class=fhead><div><h1>الاحتياج اليومي</h1><p>اضبط هدف الطاقة والماكروز، ثم اختر طريقة بناء الأسبوع.</p></div><span class=chip>خطة جديدة　 /　 7 أيام</span></div>
 <div class=cols><section class="card padbox"><div class=profileBox><span class=avatar>${esc((c.name||'ز').trim().charAt(0))}</span><div><h2 style="margin:0">${esc(c.name||'عميل')}</h2><small>ملف العميل　 •　 ${esc(c.code||'')}</small></div></div>
 <div class=fgrid>${field('age','العمر • سنة',18,100)+field('w','الوزن • كجم',35,250)+field('h','الطول • سم',120,225)+selectF('sex','الجنس',['ذكر','أنثى'])+selectF('act','النشاط اليومي',acts())+selectF('goal','هدف الطاقة',goalsList())+formulaF()}</div>
 <div class=calcBox><div><small>الأيض الأساسي</small><b>${T?round(T.bmr):'—'}</b></div><div><small>مع النشاط × ${T?T.pal:'—'}</small><b>${T?round(T.tdee):'—'}</b></div><div><small>فرق الهدف</small><b dir=ltr style="text-align:right">${T?round(T.kcal)-round(T.tdee):'—'}</b></div></div><p>${T?(warn.length?'<span class=danger>'+warn.map(esc).join(' • ')+'</span>':'تعديل الملف يحدّث الهدف. الأيام المخصّصة تحتفظ بسعراتها.'):'<span class=danger>أكمل العمر والوزن والطول والجنس، واختر النشاط والهدف والمعادلة لحساب الاحتياج.</span>'}</p><div id=prefs></div></section>
 <section class="card padbox"><div class=energy><div><small>هدف السعرات اليومي</small><div><input aria-label="هدف الطاقة" type=number min=1000 max=6000 value="${T?round(T.kcal):''}" onchange="changeProfile('k',this)" ${T?'':'disabled'}> سعرة</div>${btn(config.k?'استعادة الحساب ↺':'تعديل يدوي ✎',config.k?'config.k=0;setup()':"document.querySelector('.energy input').select()",'plain')}</div><div class=wheel id=chart><div><b>100٪</b><small>الماكروز</small></div></div></div>
 <div class="spread"><h2 style="margin:0">توزيع الماكروز</h2><div class=choices>${modeNames.map((v,i)=>btn(v,'config.touched=true;config.p=modes['+i+'].slice();setup()',config.p.join()==modes[i].join()?'flowPick':'',config.pin>=0)).join('')}</div></div>
 ${[0,1,2].map(i=>`<div class=sliderRow style="--accent:${colors[i+1]}"><div class=spread><div class=frow><b><i></i>${mac[i+1]}</b>${btn(ico(config.pin===i?'lock':'free'),'config.pin=config.pin==='+i+'?-1:'+i+';setup()',config.pin===i?'flowPick':'',false,'تثبيت نسبة '+mac[i+1])}</div><span id=label${i}></span></div><input aria-label="${mac[i+1]}" type=range min=5 max=90 id=range${i} oninput="adjust(${i},+this.value)" ${config.pin===i?'disabled':''}></div>`).join('')}
 </section></div><div class=fbar><small>${config.rev?'✓ اعتمدت فحص السلامة':'فحص السلامة مطلوب قبل تصميم الأسبوع'}　•　من ملف العميل، ويُحفظ مع الخطة</small><div class=frow>${btn(ico('wand')+' المسار السريع','quickStart()')+btn('تصميم الأسبوع ←','jump(1)','primary')}</div></div>`
 prefs();paint()
}
function adjust(i,v){config.touched=true;let p=config.p,free=[0,1,2].filter(j=>j!==i&&j!==config.pin),rest=100-(config.pin<0?0:p[config.pin]);p[i]=Math.min(rest-free.length*5,v);let left=rest-p[i];if(free.length===2){let [a,b]=free;p[a]=Math.max(5,Math.min(left-5,round(left*p[a]/(p[a]+p[b]))));p[b]=left-p[a]}else p[free[0]]=left;paint()}
function paint(){persist();let [a,b]=config.p,t=bodyOk()?aim():null;$('chart').style.background='conic-gradient('+colors[1]+' 0 '+a+'%,'+colors[2]+' '+a+'% '+(a+b)+'%,'+colors[3]+' 0)';config.p.forEach((v,i)=>{$('range'+i).value=v;$('label'+i).innerHTML='<strong>'+v+'٪</strong>　'+(t?fmt(t[i+1]):'—')+' جم'});document.querySelectorAll('.choices button').forEach((el,i)=>el.classList.toggle('flowPick',config.p.join()===(modes[i]||[]).join()))}
function meters(nums){let t=aim(day());return '<div class=energy><div class=readout>'+nums.map((v,i)=>'<div><small>'+mac[i]+' '+(i?'• جم':'')+'</small><div><b>'+fmt(v)+'</b> <small> / '+fmt(t[i])+'</small></div><i><span style="background:'+colors[i]+';width:'+Math.min(100,v/t[i]*100)+'%"></span></i><small>'+(near(v,t[i])?'مطابق':(v>t[i]?'أعلى بـ ':'أقل بـ ')+fmt(Math.abs(v-t[i])))+'</small></div>').join('')+'</div></div>'}
function parts(v){return '<div class=parts>'+v.slice(1).map((x,k)=>'<i style="background:'+colors[k+1]+';width:'+100*x*(k===2?9:4)/(v[0]||1)+'%"></i>').join('')+'</div>'}
function prefs(){$('prefs').innerHTML='<div class=frow style="margin-top:12px">'+btn(config.economy?'✓ تفضيل الاقتصادي':'كل الميزانيات','config.economy=!config.economy;setup()','flowPick')+btn('الاستثناءات وفحص السلامة ('+config.exclude.length+')','exclusions()')+'</div><small>تفضيلات التوليد الجديد • أي تعارض مع مسودة سابقة يظهر في المراجعة</small>'}
// فحص السلامة: نفس قائمة «الفحص» في المولّد (genExcl) محسوبة بالمحرك لملف المسار الحالي
function safetyList(){
 const x=client(),cx=FE.ctx(x,FD),kinds={allergy:'حساسية',kw:'كلمة مستبعدة',manual:'استبعده الأخصائي',avoid:'لا يحبه',health:'منع صحي',caution:'بحذر'},out=[],ex={},al=[]
 ;(x.allergens||[]).forEach(lab=>{let a=FD.allergens.find(q=>q.label===lab);if(a)a.kw.forEach(k=>al.push([k,lab]))})
 ;(x.excludedFoods||[]).forEach(n=>ex[n]=1)
 FD.foods.forEach(f=>{if(!f.on)return;let n=f.n,why=[],k='',p=' '+n+' ',a=al.find(q=>n.indexOf(q[0])>=0)
  if(a){k='allergy';why.push(a[1])}else if(ex[n])k='manual';else if((x.keywords||[]).some(q=>q&&n.indexOf(q)>=0)){k='kw';why.push((x.keywords||[]).find(q=>q&&n.indexOf(q)>=0))}else if(cx.avoid[n])k='avoid'
  let rs=cx.rules.filter(r=>r.exact?n===r.kw:p.indexOf(r.kw)>=0),hard=rs.find(r=>r.tier==='تجنّب'),soft=rs.find(r=>r.tier==='قلّل / وقّت')
  if(!k&&hard){k='health';why.push(hard.cond+': '+hard.why)}if(!k&&soft){k='caution';why.push(soft.cond+': '+soft.why)}
  if(k)out.push({n,k,kl:kinds[k],why:why.join(' • ')})})
 return out
}
function exclusions(){
 const L=safetyList(),hard=L.filter(x=>x.k!=='caution'),soft=L.filter(x=>x.k==='caution'),c=boot.client
 modal('الاستثناءات وفحص السلامة',((c.conditions||[]).length?'<p><b>الحالة الصحية:</b> '+c.conditions.map(esc).join('، ')+'</p>':'')+'<h3>الحساسية والاستبعاد</h3>'+FD.allergens.map((a,i)=>'<label class=check3><input type=checkbox id=x'+i+' '+(config.exclude.includes(i)?'checked':'')+'>'+esc(a.label)+'</label>').join('')+
 '<h3>الأصناف المستبعدة ('+hard.length+')</h3>'+(hard.length?hard.slice(0,80).map(x=>'<div class=lineitem><b>'+esc(x.n)+'</b> <small>'+esc(x.kl)+(x.why?' • '+esc(x.why):'')+'</small></div>').join('')+(hard.length>80?'<small>و'+(hard.length-80)+' صنفًا آخر</small>':''):'<p>لا أصناف مستبعدة.</p>')+(soft.length?'<details><summary>بحذر ('+soft.length+')</summary>'+soft.map(x=>'<div class=lineitem>'+esc(x.n)+' <small>'+esc(x.why)+'</small></div>').join('')+'</details>':'')+
 '<p class=notice>الحالة الصحية والكلمات المستبعدة تُعدَّل من بيانات العميل.</p>',goBtn('saveExclusions()','حفظ واعتماد الفحص'))
}
function saveExclusions(){config.exclude=FD.allergens.flatMap((a,i)=>$('x'+i).checked?[i]:[]);config.rev=true;refreshAllowed();closeD();persist();if(state.days.length)msg('اعتمدت الفحص. أي صنف أصبح مستبعدًا يظهر في المراجعة.');setup()}
function refreshAllowed(){const cx=FE.ctx(client(),FD);allowed3=F.map((f,i)=>!!f&&cx.ok(FD.foods[i])&&!cx.avoid[f.n]);ordered.splice(0,ordered.length,...orderedAll.filter(i=>allowed3[i]))}
function ready0(){if(!bodyOk()){msg('أكمل بيانات الاحتياج واختر النشاط والهدف والمعادلة أولًا');return false}if(targets().lowBlock){msg('السعرات اليدوية أقل من الحد الآمن. راجع الهدف.');return false}if(!config.rev){exclusions();msg('راجع الاستثناءات واعتمد فحص السلامة أولًا');return false}return true}
function jump(i){
 if(i>0&&!ready0())return
 if(i>0&&!state.days.length){refreshAllowed();createOpenWeek();state.sig=signature()}
 else if(i>0&&stage===0&&state.sig!==signature())return impact(i)
 stage=i;closeD();render();window.scrollTo(0,0)
}
const signature=()=>JSON.stringify([config.bmrF,config.age,config.w,config.h,config.sex,config.act,config.goal,config.k,config.p,config.touched,config.exclude,config.economy])
// تغيّر الاحتياج بعد بناء الأسبوع: اعرض الأثر قبل إعادة الحساب، والأيام المخصّصة والمثبّتة تبقى كما هي
function impact(i){
 refreshAllowed()
 const idx=state.days.flatMap((p,k)=>locked3(p)||p.k?[]:[k]),bad=state.days.reduce((n,p)=>n+p.meals.reduce((s,a)=>s+a.items.filter(x=>!allowed3[x.id]).length,0),0)
 modal('تغيّر الاحتياج','<p>الهدف الحالي '+cal()+' سعرة. محافظ '+idx.length+' أيام غير مخصّصة وغير مثبّتة يمكن تحديثها من الاحتياج الجديد مع الإبقاء على أصنافها.</p>'+(bad?'<p class="notice warn">'+bad+' صنفًا أصبح مستبعدًا. سيظهر في المراجعة كمانع حتى تستبدله.</p>':'')+'<small>الأيام ذات السعرات المخصّصة أو المثبّتة لا تتغير.</small>',btn('المتابعة دون تحديث','keepImpact('+i+')','plain')+btn('تحديث المحافظ','applyImpact('+i+')','primary',!idx.length))
}
function keepImpact(i){state.sig=signature();stage=i;closeD();render();window.scrollTo(0,0)}
function applyImpact(i){transaction(()=>{state.days.forEach((p,k)=>{if(locked3(p)||p.k)return;p.goal=makePattern(k,p.slots.length,p.kind,0,1).goal});state.sig=signature()},'حُدّثت المحافظ');keepImpact(i)}
function quickStart(){if(!ready0())return;let old=!!state.days.length;jump(3);if(old)msg('فتحت المسودة الحالية. لتطبيق أهداف جديدة اختر تحديث الأسبوع من خطوة الأسبوع.')}
function render(){
 $('route').innerHTML=stages.map((s,i)=>btn('<b>'+(i<stage?'✓':i+1)+'</b>'+s,'jump('+i+')',i===stage?'now':'')).join('')
 $('next').textContent=['الأسبوع ←','الحصص ←','الاستوديو ←','المراجعة ←','تعديل الخطة'][stage];$('next').onclick=()=>jump(stage===4?3:stage+1)
 $('main').className=stage===3?'wrap':'wrap flow';persist()
 if(stage===0)return setup()
 slotMap();[null,weekUI,gridUI,flowDraw,reviewUI][stage]();let active=document.querySelector?.(".week3 .flowPick");if(active?.parentElement&&active.parentElement.scrollWidth>active.parentElement.clientWidth)active.scrollIntoView({block:"nearest",inline:"center"})
}
// ---------- الأسبوع
function layout3(n,t){
 let sl=FE.slots(n,FD).filter(s=>s.active),sn=0
 let a=sl.map(s=>({si:s.i,name:s.type==='S'?'سناك '+(++sn):s.name,type:s.type,time:FD.times[s.i],pct:round(s.pct*100)}))
 if(t===3)return [{si:2,name:'الإفطار',type:'L',time:'18:00',pct:45},{si:3,name:'بعد التراويح',type:'S',time:'21:30',pct:20},{si:0,name:'السحور',type:'B',time:'03:00',pct:35}]
 if(t===1){a[n-2].name='قبل التمرين';a[n-1].name='بعد التمرين'}
 if(sum(a.map(s=>s.pct))!==100)a[a.length-1].pct+=100-sum(a.map(s=>s.pct))
 return a
}
const pickOrder=['عيش بلدي (خبز بلدي مصري)','فول مدمس','صدر دجاج بدون جلد','جبنة قريش','بيض مسلوق','حليب قليل الدسم','زبادي سادة قليل الدسم','خيار','تفاح','زيت زيتون']
function choice3(g,s,i,variant=0,skip=-1){
 const tid=['B','L','D','S'].indexOf(s.type)
 let pool=ordered.filter(id=>allowed3[id]&&group(id)===g&&id!==skip)
 if(!pool.length)return -1
 let match=pool.filter(id=>F[id].m&&F[id].m[tid]);if(match.length)pool=match
 let fav=pool.filter(id=>state.fav.includes(id));if(fav.length)pool=fav.concat(pool.filter(id=>!fav.includes(id)))
 if(config.economy){let cheap=pool.filter(id=>F[id].cost<=2);if(cheap.length)pool=cheap}
 return pool[(i+variant)%pool.length]
}
function makePattern(i,n,t,k=0,mode=0){
 let slots=layout3(n,t),p={slots,kind:t,k,goal:zero(),locks:[],fixed:false,meals:slots.map(()=>({fixed:false,items:[]})),manual:mode===2}
 if(mode===2)return p
 let c=client(k,slots.length),goal=FE.baseSuggestion(c,FD).counts.slice()
 for(let g=0;g<13;g++)if(!ids.some(id=>allowed3[id]&&group(id)===g))goal[g]=0
 p.goal=goal;if(mode===1)return p
 fill3(p,i);return p
}
function fill3(p,i,rebalance=true){
 let energyG=G.map((_,g)=>nutrition(G.map((_,h)=>+(g===h)))[0]),limit=p.slots.map(s=>nutrition(p.goal)[0]*s.pct/100)
 let remaining=diff(p)
 function allocate(g,n,j){let a=p.meals[j],l=a.items.find(x=>group(x.id)===g&&!x.lock),id=choice3(g,p.slots[j],i+j)
 if(id<0)return false;if(l)l.e+=n;else a.items.push(line(id,n));remaining[g]-=n;return true}
 let free=p.meals.flatMap((a,j)=>a.fixed||p.fixed?[]:[j])
 for(let j of free.filter(j=>!p.meals[j].items.length)){
 let g=(p.slots[j].type==='S'?[10,7,6,8,0]:[0,9,1,2]).concat(G.map((_,h)=>h)).find(g=>!p.locks.includes(g)&&remaining[g]>0)
 if(g!=null)allocate(g,Math.min(remaining[g],.5),j)
 }
 for(let g of [2,4,3,5,1,9,6,7,8,10,12,0,11]){
 if(p.locks.includes(g)||!free.length)continue
 while(remaining[g]>.001){
 let n=Math.min(.5,remaining[g]),score=j=>{
 let a=p.meals[j],v=energy(a),s=p.slots[j],sn=s.type==='S',pr=g>=2&&g<=5,fruit=[6,7,8,10,12].includes(g),main=pr||g===1||g===9
 let food=a.items.find(x=>group(x.id)===g)
 return (limit[j]-v)/Math.max(100,limit[j])+(sn&&main?-3:sn&&fruit?.55:0)+(pr&&a.items.some(x=>group(x.id)>=2&&group(x.id)<=5&&group(x.id)!==g)?-2:0)+(g===2&&s.type==='L'?.55:0)+(g===4&&s.type==='B'?.5:0)+(g===1&&s.type==='B'?.45:0)+(food?.e>0?.12:0)-(g===9&&food?.e>=2?1.6:0)-(g===10&&food?.e>=1.5?1:0)-(v+n*energyG[g]>limit[j]+25?1.5:0)
 }
 let j=free.reduce((a,b)=>score(b)>score(a)?b:a);if(!allocate(g,n,j))break
 }}
 if(!rebalance)return;for(let z=0;z<90;z++){
 let best=0,mv
 for(let j of free){let a=p.meals[j];for(let x of a.items){let g=group(x.id);if(x.lock||p.locks.includes(g)||x.e<.25||a.items.length===1&&x.e<=.25)continue
 for(let k of free){if(k===j||([1,6,7,8,9,10,12].includes(g)&&!p.meals[k].items.some(y=>group(y.id)===g))||p.slots[k].type==='S'&&[1,2,3,4,5,9].includes(g))continue
 let v=energyG[g]*.25,delta=energy(a)-limit[j]-energy(p.meals[k])+limit[k],gain=2*v*(delta-v)
 if(gain>best+1&&(![2,3,4,5].includes(g)||p.meals[k].items.some(y=>group(y.id)===g))){best=gain;mv=[a,x,g,k]}
 }}}
 if(!mv)break;let [a,x,g,k]=mv;if(!allocate(g,.25,k))break;x.e-=.25;remaining[g]+=.25;a.items=a.items.filter(y=>y.e>0)
 }
}
function bar3(){return '<div class=week3>'+state.days.map((p,i)=>btn('<small>'+W[i]+'</small><b>'+titles[p.kind]+'</b><span>'+p.slots.length+' وجبات</span><strong>'+round(kDay(p))+'</strong><i style="width:'+Math.min(100,kDay(p)*100/aim(p)[0])+'%"></i>','d='+i+';m=0;render()',d===i?'flowPick':'')).join('')+'</div>'}
const controls3=()=>'<div class=frow>'+btn('↶ تراجع','historyGo(true)','',!stack.length)+btn('↷ إعادة','historyGo(false)','',!future.length)+btn('تطبيق على أيام…','copy3()','flowPick')+'</div>'
function heading3(title,caption){return '<div class=fhead><div><h1>'+title+'</h1><p>'+caption+'</p></div>'+controls3()+'</div>'+bar3()}
function locked3(p){return p.fixed||p.locks.length||p.meals.some(a=>a.fixed||a.items.some(x=>x.lock))}
function copy3(){modal('تطبيق '+W[d]+' على أيام أخرى','<p>ينسخ المواعيد والهدف والحصص. الأيام المثبّتة محمية. يمكنك التراجع.</p><div class=choices>'+btn('كل المتاح','selectAll3()')+'</div>'+W.map((w,i)=>i===d?'':'<label class=check3><input id=copy'+i+' type=checkbox '+(locked3(state.days[i])?'disabled':'')+'>'+w+' • '+titles[state.days[i].kind]+'</label>').join('')+'<label class=check3><input type=checkbox id=identical>نفس الأصناف أيضًا</label>',goBtn('applyCopy3()','تطبيق'))}
function selectAll3(){W.forEach((_,i)=>{if(i!==d&&!locked3(state.days[i]))$('copy'+i).checked=true})}
function applyCopy3(){let idx=W.flatMap((_,i)=>i!==d&&!locked3(state.days[i])&&$('copy'+i).checked?[i]:[]);if(!idx.length)return msg('اختر الأيام أولًا');let same=$('identical').checked;transaction(()=>idx.forEach(i=>{let p=cp(day());p.meals.forEach(a=>{delete a.title;delete a.dish;delete a.link;delete a.image;delete a.photo});if(!same)p.meals.forEach((a,j)=>a.items.forEach(x=>{if(!kept(p,j,x)){let id=choice3(group(x.id),p.slots[j],i+j);if(id>=0)x.id=id}}));state.days[i]=p}),'طُبّق التوزيع') }
function weekUI(){let p=day();if(p.openPlan)return openWeekUI()
 $('main').innerHTML=heading3('صمّم أسبوعك','كل يوم مستقل • متوسط الأسبوع '+round(sum(state.days.map(kDay))/7)+' سعرة محسوبة يوميًا')+selectorO()+
 '<div class=cols><section class="card padbox"><h2>نمط '+W[d]+'</h2><div class=choices>'+titles.map((t,i)=>btn(t,'replan('+i+','+(i===3?3:p.slots.length)+')',i===p.kind?'flowPick':'')).join('')+'</div><h2>عدد الوجبات</h2><div class=choices>'+[3,4,5,6].map(n=>btn(n+' وجبات','replan('+(p.kind===3?0:p.kind)+','+n+')',p.slots.length===n?'flowPick':'')).join('')+'</div><h2>سعرات اليوم</h2><div class=frow><input id=customK type=number min=1000 max=6000 value="'+aim(p)[0]+'" style="width:120px">'+btn('تخصيص','changeK()')+btn('اتباع الملف','changeK(true)','',!p.k)+'</div><p>غيّر الأهداف ثم اضغط إعادة الاقتراح لتحديث الكميات. تغيير النمط أو العدد يعيد توليد اليوم فقط.</p><div class=frow>'+btn('إعادة الاقتراح','replan(day().kind,day().slots.length,0)','primary')+btn('محفظة فقط','replan(day().kind,day().slots.length,1)')+btn('من الصفر','replan(day().kind,day().slots.length,2)')+'</div></section>'+
 '<section class="card padbox"><h2>جدول '+W[d]+' • '+round(kDay(p))+' / '+aim(p)[0]+'</h2><small>الاسم　 /　 التوقيت　 /　 نسبة الطاقة　 /　 الترتيب</small>'+p.slots.map((s,j)=>'<div class=slot3><input aria-label="اسم الوجبة" maxlength=24 value="'+esc(s.name)+'" onchange="slotChange('+j+',0,this)"><input aria-label="الوقت" type=time value="'+esc(s.time)+'" onchange="slotChange('+j+',1,this)"><input aria-label="النسبة" type=number min=1 max=100 value="'+s.pct+'" onchange="slotChange('+j+',2,this)">'+btn('↑','reorder3('+j+',-1)','',j===0)+btn('↓','reorder3('+j+',1)','',j===p.slots.length-1)+'</div>').join('')+'<div class=spread><b>الإجمالي '+sum(p.slots.map(s=>s.pct))+'٪</b>'+btn('وازن حسب النسب','balance3()','flowPick')+'</div><p>الأسهم تنقل الوجبة بمكوّناتها بين المواعيد. يمكنك تعديل التوقيت مباشرة.</p></section></div><div class=fbar>'+btn('→ الاحتياج','jump(0)')+btn('تحديث الأسبوع غير المثبّت','regenerate3()')+btn('توزيع الحصص ←','jump(2)','primary')+'</div>'
}
function changeK(clear=false){let el=$('customK');if(!clear&&(!el.value||!el.checkValidity()))return msg('راجع السعرات');transaction(()=>day().k=clear?0:+el.value)}
// تغيير النمط أو العدد: لا تُمسح الأصناف دون عرض الأثر. يوم فيه أصناف يُطلب نقلها أو مراجعة ما سيُستبدل أولًا.
function replan(t,n,mode=0){
 if(locked3(day()))return msg('فك التثبيت أولًا أو اختر يومًا آخر')
 let p=day(),count=sum(p.meals.map(a=>a.items.length)),next=makePattern(d,n,t,p.k,mode)
 const go=()=>{transaction(()=>{state.days[d]=next;m=0});if(mode)jump(2)}
 if(!count)return go()
 window.confirmReplan=go
 modal('استبدال توزيع '+W[d],'<p>سيُستبدل توزيع '+W[d]+' وأصنافه ('+count+' صنفًا). الأيام الأخرى لا تتغير ويمكنك التراجع.</p>'+compare3(next,p),btn('إلغاء','closeD()','plain')+btn('استبدال اليوم','confirmReplan()','primary'))
}
function compare3(q,p){return '<small>اليوم الحالي ← بعد التغيير</small>'+summary(nutrition(used(q)),nutrition(used(p)))+'<div class=notice>'+p.slots.length+' وجبات ← '+q.slots.length+' وجبات • '+sum(p.meals.map(a=>a.items.length))+' صنفًا ← '+sum(q.meals.map(a=>a.items.length))+'</div>'}
function slotChange(j,i,el){if(!el.value.trim()||!el.checkValidity()||/[<>]/.test(el.value))return render();transaction(()=>day().slots[j][['name','time','pct'][i]]=i===2?+el.value:el.value.trim())}
function reorder3(j,v){let p=day(),k=j+v;if(kept(p,j)||kept(p,k))return msg('الوجبة مثبتة');transaction(()=>{for(let a of [p.slots,p.meals])[a[j],a[k]]=[a[k],a[j]];[p.slots[j].time,p.slots[k].time]=[p.slots[k].time,p.slots[j].time]})}
function balance3(){let p=day();if(!p.openPlan&&sum(p.slots.map(s=>s.pct))!==100)return msg('اجعل مجموع النسب 100٪');if(locked3(p))return msg('فك التثبيت قبل إعادة التوزيع الكامل');if(!confirm('إعادة توزيع المحفظة واختيار أصناف جديدة لهذا اليوم؟'))return;transaction(()=>{p.meals.forEach(a=>a.items=[]);fill3(p,d)})}
// ---------- الحصص (المحدد)
function cellLock(g,j){let p=day();return kept(p,j)||p.locks.includes(g)||p.meals[j].items.some(x=>group(x.id)===g&&x.lock)}
function put3(p,j,g,v){let a=p.meals[j],b=a.items.filter(x=>group(x.id)===g),old=sum(b.map(x=>x.e)),delta=v-old
 if(delta>0){if(b.length)b[0].e+=delta;else{let id=choice3(g,p.slots[j],d+j);if(id<0)return false;a.items.push(line(id,delta))}}
 else{for(let x of b.reverse()){let n=Math.min(-delta,x.e);x.e-=n;delta+=n}a.items=a.items.filter(x=>x.e>1e-7)}
 if(p.manual)p.goal[g]=used(p)[g];return true}
function number3(v){return Number(String(v).trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[٫,]/g,'.').replace('½','.5').replace('¼','.25'))}
function cell3(g,j,el){let v=number3(el.value);if(!(v>=0&&v<=60)||cellLock(g,j)){render();return msg('راجع القيمة أو التثبيت')}
 if(!allowed3.some((a,i)=>a&&group(i)===g)&&v){render();return msg('المجموعة مستبعدة')}
 let p=day();if(v===counts(p.meals[j].items)[g])return
 transaction(()=>put3(p,j,g,v))}
function move3(ev,g,j){ev.preventDefault();if(!dragCell)return;let [h,k]=dragCell;dragCell=null;flowMove(h,k,g,j)}
function flowMove(h,k,g,j){if(h!==g||j===k||cellLock(g,j)||cellLock(g,k))return;let p=day(),v=counts(p.meals[k].items)[g],n=Math.min(stepSize,v);if(!n)return
 transaction(()=>{let rem=n,a=p.meals[k];for(let x of a.items.filter(x=>group(x.id)===g)){let r=Math.min(rem,x.e);if(r){add(p,j,x.id,r);x.e-=r;rem-=r}}a.items=a.items.filter(x=>x.e>.00001)},'انتقل '+fmt(n)+' من '+G[g]+' إلى '+M[j])}
function target3(g,n){let p=day();if(p.goal[g]+n<0||p.goal[g]+n>60)return;transaction(()=>{p.manual=false;p.goal[g]+=n})}
function gridUI(){if(day().openPlan)return openSheet();
 let p=day(),r=diff(p),old=$('matrix')?.scrollLeft||0,visible=G.flatMap((_,g)=>p.manual||allRows||p.goal[g]||r[g]||p.locks.includes(g)?[g]:[])
 $('main').innerHTML=heading3('توزيع '+W[d],'المحسوب من الأصناف مقابل هدف اليوم • اكتب داخل الخلية أو اسحب مقبضها إلى وجبة أخرى')+selectorO()+meters(nutrition(used(p)))+
 '<div class=fhead><div class=choices>'+[.25,.5,1].map(n=>btn('نقل '+n,'stepSize='+n+';gridUI()',stepSize===n?'flowPick':'')).join('')+'</div><div class=frow>'+btn('من الصفر','replan(day().kind,day().slots.length,2)')+btn('تبادل مجموعتين','trade3()','',p.fixed)+btn('تعديل المحفظة','goals()','',p.fixed)+btn('توزيع المتبقي','fillRest()','flowPick',p.fixed)+btn('موازنة','balance3()','primary')+'</div></div>'+
 '<div class=card><div class=notice>'+(p.manual?'كتابة حرة • المحفظة تتبع ما تكتبه':r.some(x=>!near(x,0))?'راجع عمود المتبقي • السالب يعني تجاوز المحفظة':'✓ المحفظة موزعة • راجع الفروق عن الهدف')+'</div><div id=matrix class=sheet><table><thead><tr><th>المجموعة</th><th>المحفظة</th>'+M.map((v,j)=>'<th>'+btn(ico(p.meals[j].fixed?'lock':'free')+v,'fixMeal('+j+')','',p.fixed)+'</th>').join('')+'<th>الباقي</th></tr></thead><tbody>'+visible.map(g=>'<tr><td>'+btn(ico(p.locks.includes(g)?'lock':'free')+G[g],'toggleG('+g+')','plain',p.fixed)+'</td><td><div class=qtyset>'+btn('−','target3('+g+',-stepSize)','',p.fixed||p.locks.includes(g))+'<b>'+fmt(p.goal[g])+'</b>'+btn('+','target3('+g+',stepSize)','',p.fixed||p.locks.includes(g))+'</div></td>'+p.meals.map((a,j)=>{
 let v=counts(a.items)[g],off=cellLock(g,j),k=g+','+j
 return '<td ondragover="event.preventDefault()" ondrop="move3(event,'+k+')"><div class=qtyset><input id=c'+g+'_'+j+' aria-label="'+G[g]+' '+M[j]+'" class="cell '+(v?'filled':'')+'" inputmode=decimal value="'+(v?fmt(v):'')+'" placeholder="–" '+(off?'disabled':'')+' onfocus="this.select()" onchange="cell3('+k+',this)" onkeydown="advance3(event,'+k+')"><span class=handle draggable="'+!!(v&&!off)+'" ondragstart="dragCell=['+k+'];event.dataTransfer.setData(\'text/plain\',\'move\')" ondragend="dragCell=null">⠿</span></div></td>'
 }).join('')+'<td class="'+(!near(r[g],0)?'warnings':'good')+'">'+(fmt(r[g])||'✓')+'</td></tr>').join('')+
 '<tr><th>المحسوب / المخطط</th><th>'+round(kDay(p))+'</th>'+p.meals.map((a,j)=>'<th>'+btn(round(energy(a))+' / '+round(aim(p)[0]*p.slots[j].pct/100),'inspect3('+j+')','plain')+parts(nutrition(counts(a.items)))+'</th>').join('')+'<th></th></tr></tbody></table></div><div class=fbar style="padding:12px">'+btn(allRows?'اختصار':'كل المجموعات','allRows=!allRows;gridUI()','plain')+btn('اعتماد المستخدم كمحفظة','transaction(()=>{day().goal=used(day());day().manual=false})','',p.fixed)+'</div></div><div class=fbar>'+btn('→ الأسبوع','jump(1)')+btn('استوديو الوجبات ←','jump(3)','primary')+'</div>'
 $('matrix').scrollLeft=old
}
// لوحة المفاتيح: Enter للخلية التالية، والأسهم بين الخلايا، وAlt+السهم ينقل مقدار الخطوة للوجبة المجاورة (بديل السحب)
function advance3(e,g,j){
 if(e.key==='Enter'){e.preventDefault();e.target.blur();$('c'+g+'_'+((j+1)%M.length))?.focus();return}
 if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();let k=j+(e.key==='ArrowLeft'?1:-1);if(k<0||k>=M.length)return;flowMove(g,j,g,k);$('c'+g+'_'+k)?.focus();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){let rows=[...document.querySelectorAll('#matrix input.cell')].filter(x=>x.id.endsWith('_'+j)),i=rows.indexOf(e.target),n=rows[i+(e.key==='ArrowDown'?1:-1)];if(n){e.preventDefault();n.focus()}}
}
function toggleG(g){transaction(()=>{let p=day();p.locks=p.locks.includes(g)?p.locks.filter(x=>x!==g):p.locks.concat(g)})}
function inspect3(j){modal(M[j],summary(nutrition(counts(day().meals[j].items)))+btn('تعديل الأصناف','m='+j+';jump(3);activate(m,true)','primary'))}
function fillRest(){if(diff(day()).some(x=>x<-.001))return msg('راجع التجاوزات أولًا');transaction(()=>fill3(day(),d,false))}
function trade3(){
 let p=day(),sources=G.flatMap((v,g)=>p.meals.flatMap((a,j)=>!cellLock(g,j)&&counts(a.items)[g]>0?[[j,g]]:[]))
 if(!sources.length)return msg('أضف حصصًا غير مثبّتة أولًا')
 modal('تبادل بين مجموعتين','<label>من الوجبة والمجموعة<select id=from3 onchange="updateTrade3(true)">'+sources.map(([j,g],i)=>'<option value='+i+'>'+M[j]+' • '+G[g]+' ('+fmt(counts(p.meals[j].items)[g])+')</option>').join('')+'</select></label><label>المجموعة البديلة<select id=to3 onchange="updateTrade3(true)">'+G.map((x,g)=>'<option value='+g+'>'+x+'</option>').join('')+'</select></label><div class=grid><label>المسحوب<input type=number id=sub3 step=.25 min=.25 value=.5 oninput="updateTrade3(true)"></label><label>المضاف<input type=number id=plus3 step=.25 min=.25 oninput="updateTrade3(false)"></label></div><div id=est3></div><small>الاقتراح يقرّب الطاقة فقط. راجع الماكروز قبل تغيير الوجبة والمحفظة معًا.</small>',goBtn('commitTrade3()','تطبيق التبادل'))
 $('from3').value='0';$('sub3').value=Math.min(.5,counts(p.meals[sources[0][0]].items)[sources[0][1]]);$('to3').value=sources[0][1]===10?'0':'10'
 let proposal
 window.updateTrade3=auto=>{
 proposal=null;let [j,g]=sources[+$('from3').value],h=+$('to3').value,n=+$('sub3').value,unit=g=>nutrition(G.map((v,i)=>+(g===i)))[0],r=counts(p.meals[j].items)
 if(auto)$('plus3').value=Math.max(.25,round(n*unit(g)*4/unit(h))/4)
 let v=+$('plus3').value
 if(cellLock(h,j)||g===h||!(n>0&&n<=r[g]&&n<=p.goal[g]&&v>0&&v+p.goal[h]<=60)||n*4%1||v*4%1||choice3(h,p.slots[j],d)<0){$('est3').innerHTML='<p class=danger>راجع المجموعة والتثبيت والكمية المتاحة بمضاعفات ربع حصة.</p>';return}
 let q=cp(p);put3(q,j,g,r[g]-n);put3(q,j,h,r[h]+v);if(!q.manual){q.goal[g]-=n;q.goal[h]+=v}
 proposal=q;$('est3').innerHTML=compare(q,p)
 }
 window.commitTrade3=()=>{if(proposal)setDay(proposal,'تم تعديل الحصص والمحفظة')};updateTrade3(true)
}
function regenerate3(){
 let idx=state.days.flatMap((p,i)=>locked3(p)||p.openPlan?[]:[i])
 if(!idx.length)return msg('كل الأيام محمية بالتثبيت أو بالتوزيع الحر')
 if(!confirm('سيتم استبدال كميات وأصناف '+idx.length+' أيام غير مثبّتة مع الاحتفاظ بمواعيدها ونسبها وأهدافها. يمكنك التراجع.'))return
 transaction(()=>idx.forEach(i=>{let prev=state.days[i],p=makePattern(i,prev.slots.length,prev.kind,prev.k,1);p.slots=cp(prev.slots);fill3(p,i);state.days[i]=p}))
}
// ---------- الحر: محفظة اليوم فقط بلا حصة مفروضة على الوجبات، والأخصائي يختار الأصناف
function createOpenWeek(){state.days=W.map((_,i)=>({...makePattern(i,5,0,0,1),openPlan:true}));d=0;m=0}
function selectMode(open){
 let p=day();if(!!p.openPlan===open)return
 transaction(()=>{p.openPlan=open;p.manual=false;if(!open&&sum(p.slots.map(s=>s.pct))!==100){let l=layout3(p.slots.length,0);p.slots.forEach((s,j)=>s.pct=s.pct||l[j].pct);if(sum(p.slots.map(s=>s.pct))!==100)p.slots[p.slots.length-1].pct+=100-sum(p.slots.map(s=>s.pct))}},open?'احتفظنا بأصنافك. المحفظة الآن لليوم كله.':'التوزيع الحالي متاح للتعديل في الجدول')
}
function selectorO(){
 let open=day().openPlan
 return '<div class="selectorO spread"><div class=choices>'+btn('توزيع محدّد','selectMode(false)',!open?'flowPick':'')+btn('توزيع حر','selectMode(true)',open?'flowPick':'')+'</div><small>'+(open?'أنت تختار الأصناف في الاستوديو، والجدول يسجّل توزيعها تلقائيًا.':'وزّع حصص كل وجبة في الجدول أو اختر التوزيع الحر.')+'</small></div>'
}
function walletLine(p){
 let r=diff(p),over=r.some(x=>x<-.00001)
 return '<div class=spread><b>'+fmt(sum(used(p)))+' من '+fmt(sum(p.goal))+' حصة</b><span class="'+(over?'danger':'good')+'">'+(over?'تجاوز في '+r.filter(x=>x<-.00001).length+' مجموعة':r.every(x=>near(x,0))?'✓ تطابقت المحفظة':'متبقي '+fmt(sum(r))+' حصة')+'</span></div>'
}
function openSummary(p){
 return '<div class="card openSum">'+walletLine(p)+'<div class=chipsO>'+G.map((g,i)=>p.goal[i]||used(p)[i]?btn(g+'　<b dir=ltr>'+fmt(diff(p)[i])+'</b>','browse('+i+')',diff(p)[i]<-.00001?'danger':near(diff(p)[i],0)?'':'flowPick',false,'المتبقي من '+g):'').join('')+'</div><small>رصيد اليوم المتبقي • اختر مجموعة ثم أضف أصنافها إلى '+M[m]+' • يمكنك تغيير الوجبة النشطة من التبويبات.</small></div>'
}
function openSheet(){
 let p=day(),a=used(p),r=diff(p)
 let old=$('openTable')?.scrollLeft||0
 let rows=G.map((g,i)=>{
 let fixed=p.fixed||p.locks.includes(i)
 return '<tr><td>'+tile(i)+' '+g+'</td><td><div class=qtyset>'+btn('−','stepGoalO('+i+',-1)','',fixed,'نقص '+g)+'<input id=og'+i+' class=cell aria-label="حصص '+g+'" inputmode=decimal value="'+fmt(p.goal[i])+'" onfocus="this.select()" oninput="inputO('+i+',this)" onblur="blurO('+i+',this)" onkeydown="keyO(event,'+i+')" '+(fixed?'disabled':'')+'>'+btn('+','stepGoalO('+i+',1)','plus',fixed,'زود '+g)+'</div></td>'+p.meals.map((meal,j)=>'<td>'+btn(fmt(counts(meal.items)[i])||'＋','openFood('+j+','+i+')',counts(meal.items)[i]?'flowPick':'plain',fixed||meal.fixed,'اختر صنفًا من '+g+' في '+M[j])+'</td>').join('')+'<td>'+fmt(a[i])+'</td><td><b id=or'+i+' class="'+(r[i]<-.00001?'danger':'good')+'" dir=ltr>'+fmt(r[i])+'</b></td></tr>'
 }).join('')
 $('main').innerHTML=heading3('محفظة '+W[d],'حدّد إجمالي البدائل لليوم فقط. لا توجد حصة مفروضة على أي وجبة.')+selectorO()+'<div id=goalMeters>'+meters(nutrition(p.goal))+'</div>'+
 '<div class=fhead><div><h2>هدف المحفظة مقابل الاحتياج</h2><small>المؤشرات بالأعلى للمحفظة المستهدفة • الأرقام تحت الوجبات من الأصناف الفعلية</small></div><div class=frow>'+btn('نسخ المحفظة فقط','copyGoalsO()')+btn('بناء الوجبات ←','jump(3)','primary')+'</div></div>'+
 '<div class=card><div class="spread padO"><div class=choices>خطوة التعديل '+[.25,.5,1].map(x=>btn('± '+x,'stepSize='+x+';openSheet()',stepSize===x?'flowPick':'')).join('')+'</div><div class=choices>'+btn('اقتراح يومي','resetO(1)','',p.fixed)+btn('تصفير المحفظة','resetO(0)','',p.fixed)+btn('تفريغ الوجبات','clearO()','',locked3(p))+'</div></div>'+
 '<div class=sheet id=openTable><table><thead><tr><th>المجموعة</th><th>محفظة اليوم</th>'+M.map((n,j)=>'<th>'+btn(n,'openFood('+j+',-1)','plain')+'</th>').join('')+'<th>المستخدم</th><th>المتبقي</th></tr></thead><tbody>'+rows+'<tr><th>السعرات</th><th id=goalK>'+fmt(nutrition(p.goal)[0])+'</th>'+p.meals.map(a=>'<th>'+fmt(energy(a))+'</th>').join('')+'<th>'+fmt(kDay(p))+'</th><th id=leftK>'+fmt(nutrition(p.goal)[0]-kDay(p))+'</th></tr></tbody></table></div><div class=padO id=balanceO>'+walletLine(p)+'</div></div>'+
 '<div class=fbar>'+btn('→ تصميم الأسبوع','jump(1)')+'<small>اضغط + تحت أي وجبة لاختيار صنف مباشرة. لا تُضاف حصص تلقائيًا.</small>'+btn('فتح استوديو الأصناف ←','jump(3)','primary')+'</div>'
 $('openTable').scrollLeft=old
}
function openFood(j,g){m=j;filter=g;term='';starred=false;jump(3);mobileBank()}
function stepGoalO(g,sign){let p=day();if(p.fixed||p.locks.includes(g))return;transaction(()=>p.goal[g]=Math.min(100,Math.max(0,fmt(p.goal[g]+sign*stepSize))))}
function inputO(g,el){
 let n=number3(el.value),p=day()
 if(!Number.isFinite(n)||n<0||n>100||!near(n*4,round(n*4))){el.setAttribute('aria-invalid','true');return}
 el.removeAttribute('aria-invalid')
 if(!el.editing){stack.push([cp(state),d,m]);if(stack.length>35)stack.shift();el.editing=true;future=[]}
 p.goal[g]=n;persist()
 let v=nutrition(p.goal),r=diff(p)[g]
 $('goalMeters').innerHTML=meters(v);$('balanceO').innerHTML=walletLine(p);$('goalK').textContent=fmt(v[0]);$('leftK').textContent=fmt(v[0]-kDay(p))
 $('or'+g).textContent=fmt(r);$('or'+g).className=r<-.00001?'danger':'good'
 document.querySelector('[onclick="historyGo(true)"]').disabled=false;document.querySelector('[onclick="historyGo(false)"]').disabled=true
}
function blurO(g,el){if(el.getAttribute('aria-invalid'))msg('استخدم مضاعفات ربع حصة من 0 إلى 100');el.removeAttribute('aria-invalid');el.value=fmt(day().goal[g]);el.editing=false}
function keyO(e,g){if(['Enter','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();$('og'+((g+(e.key==='ArrowUp'?12:1))%13)).focus()}}
function resetO(suggested){let p=day();if(!confirm('تغيير المحفظة فقط والإبقاء على الأصناف الحالية؟'))return;let next=suggested?makePattern(d,p.slots.length,p.kind,p.k,1).goal:zero();transaction(()=>p.goal=p.goal.map((v,i)=>p.locks.includes(i)?v:next[i]))}
function clearO(){if(locked3(day())||!confirm('حذف أصناف هذا اليوم فقط مع الاحتفاظ بالمحفظة؟'))return;transaction(()=>day().meals.forEach(a=>a.items=[]))}
function copyGoalsO(){
 modal('نسخ محفظة '+W[d],'<p>ينتقل إجمالي كل مجموعة فقط. تبقى وجبات الأيام المختارة وأصنافها كما هي ويُفعّل فيها النمط الحر.</p>'+btn('تحديد الكل','selectAll3()')+W.map((w,i)=>i===d?'':'<label class=check3><input type=checkbox id=copy'+i+' '+(locked3(state.days[i])?'disabled':'')+'>'+w+'</label>').join(''),goBtn('applyGoalsO()','نسخ الإجمالي'))
}
function applyGoalsO(){let targets=state.days.filter((p,i)=>i!==d&&!locked3(p)&&$('copy'+i).checked);if(!targets.length)return msg('اختر يومًا أولًا');transaction(()=>targets.forEach(p=>{p.goal=day().goal.slice();p.openPlan=true;p.manual=false}),'تم نسخ المحفظة فقط')}
function openWeekUI(){
 let p=day()
 $('main').innerHTML=heading3('مواعيد '+W[d],'اختَر عدد الوجبات ورتّبها دون تحديد نسبة سعرات لكل وجبة.')+selectorO()+
 '<div class=cols><section class="card padbox"><h2>عدد الوجبات</h2><div class=choices>'+[3,4,5,6].map(n=>btn(n+' وجبات','changeSlotsO('+n+')',n===p.meals.length?'flowPick':'',locked3(p))).join('')+'</div><h2>سعرات اليوم</h2><div class=frow><input id=customK type=number min=1000 max=6000 value="'+aim(p)[0]+'" style="width:120px">'+btn('تخصيص','changeK()')+btn('اتباع الملف','changeK(true)','',!p.k)+'</div><p>يمكنك كتابة أسماء الوجبات ومواعيدها بحرية. تغيير العدد لا يوزّع البدائل.</p></section>'+
 '<section class="card padbox"><h2>ترتيب الوجبات</h2>'+p.slots.map((s,j)=>'<div class="slot3 openSlot"><input aria-label="الوجبة" maxlength=24 value="'+esc(s.name)+'" onchange="slotChange('+j+',0,this)"><input aria-label="الوقت" type=time value="'+esc(s.time)+'" onchange="slotChange('+j+',1,this)">'+btn('↑','reorder3('+j+',-1)','',!j)+btn('↓','reorder3('+j+',1)','',j===p.slots.length-1)+'</div>').join('')+'</section></div><div class=fbar>'+btn('→ الاحتياج','jump(0)')+btn('محفظة اليوم ←','jump(2)','primary')+'</div>'
}
function changeSlotsO(n){
 let p=day();if(n===p.meals.length||locked3(p))return
 let next=layout3(n,0),taken=new Set(),meals=next.map(s=>{let j=p.slots.findIndex((old,k)=>!taken.has(k)&&old.type===s.type);if(j<0)return {items:[],fixed:false};taken.add(j);s.name=p.slots[j].name;if(!FD.times.includes(p.slots[j].time))s.time=p.slots[j].time;return p.meals[j]})
 if(p.meals.some((a,j)=>!taken.has(j)&&a.items.length))return msg('انقل أصناف الوجبات التي ستُحذف أولًا')
 transaction(()=>{p.slots=next;p.meals=meals;m=0})
}
// ---------- المراجعة
function inspectDay(p){
 let warnings=[],blocks=[],v=nutrition(used(p)),t=aim(p),engine=targets(p.k,p.slots.length)
 let check=FE.checkVals({k:v[0],c:v[1],p:v[2],f:v[3]},{k:t[0],c:t[1],p:t[2],f:t[3]})
 if(engine.lowBlock)blocks.push('هدف الطاقة يحتاج مراجعة في الملف')
 if(check.st!=='ok')(check.st==='block'?blocks:warnings).push(...check.reasons)
 if(p.meals.length!==p.slots.length||p.meals.some(a=>!a.items.length))blocks.push('راجع عدد الوجبات والخانات الفارغة')
 if(!p.openPlan&&diff(p).some(v=>!near(v,0)))blocks.push('المحفظة لا تطابق توزيع اليوم')
 if(p.openPlan&&diff(p).some(v=>v<-.00001))warnings.push('المستخدم يتجاوز محفظة اليوم في '+diff(p).filter(v=>v<-.00001).length+' مجموعة')
 if(!p.openPlan&&sum(p.slots.map(s=>s.pct))!==100)blocks.push('مجموع نسب الطاقة لا يساوي 100٪')
 let details=p.meals.map((a,j)=>{
 let s=p.slots[j],plan=s.pct*t[0]/100,k=energy(a),notes=[]
 if(!p.openPlan&&Math.abs(k-plan)>plan*.1)notes.push('فرق الطاقة يتجاوز 10٪')
 if(a.items.filter(x=>[2,3,4,5].includes(group(x.id))).length>1)notes.push('راجع تجانس مصادر البروتين')
 if(a.items.length>5)notes.push('أكثر من 5 مكونات')
 if(a.items.some(x=>group(x.id)===12)&&a.items.some(x=>[2,3,4,5,9].includes(group(x.id))))notes.push('راجع ملاءمة الصنف الحلو للطبق')
 a.items.forEach(x=>{let f=F[x.id];if(!allowed3[x.id])blocks.push(s.name+' • صنف مستبعد '+f.n);if(f.mx&&x.e*f.upe>f.mx+.001)notes.push('راجع كمية '+f.n)})
 if(notes.length)warnings.push(s.name+' • '+notes.join('، '))
 return {name:a.title||s.name,time:s.time,dish:a.dish&&(!a.link||a.link===v4Sig(a))?a.dish:'',targetKcal:p.openPlan?null:fmt(plan),actualKcal:fmt(k),deltaKcal:p.openPlan?null:fmt(k-plan),notes,items:a.items.map(x=>({name:F[x.id].n,qty:amount(x.id,x.e)}))}
 })
 return {blocks,warnings,details}
}
function menu3(i,clientView){
 let report=inspectDay(state.days[i])
 return '<div class=kgrid>'+report.details.map((s,j)=>'<section class="card padbox"><div class=spread><h2>'+esc(s.name)+'　<small>'+esc(s.time)+'</small></h2><span class=chip>'+s.actualKcal+' سعرة</span></div>'+(s.dish?'<b>'+esc(s.dish)+'</b>':'')+(clientView||state.days[i].openPlan?'':'<small>المخطط '+s.targetKcal+'　 •　 الفرق <b dir=ltr>'+(s.deltaKcal>0?'+':'')+s.deltaKcal+'</b></small>')+s.items.map(x=>'<div class=lineitem><b>'+esc(x.name)+'</b><small>'+esc(x.qty)+'</small></div>').join('')+(clientView?'':'<p class=reviewNote>'+esc(s.notes.join(' • '))+'</p>'+btn('تعديل الوجبة','d='+i+';m='+j+';jump(3);activate(m,true)','flowPick'))+'</section>').join('')+'</div>'
}
function reviewUI(){
 let p=day(),reports=state.days.map(inspectDay),bad=reports.filter(r=>r.blocks.length),r=reports[d]
 $('main').innerHTML='<div class=fhead><div><h1>'+(clientMode?'أسبوعك الغذائي':'مراجعة الجودة')+'</h1><p>'+esc(boot.client.name||'')+' • '+sum(state.days.map(p=>p.meals.length))+' وجبة • '+bad.length+' أيام تحتاج تصحيحًا</p></div><div class=frow>'+btn('مراجعة الأخصائي','clientMode=false;reviewUI()',clientMode?'':'flowPick')+btn('عرض العميل','clientMode=true;reviewUI()',clientMode?'flowPick':'')+'</div></div>'+bar3()+
 (clientMode?'<div class=energy><div><small>'+W[d]+'</small><strong>'+fmt(kDay(p))+' سعرة</strong></div><div style="width:50%">'+parts(nutrition(used(p)))+'<p>الطاقة من الكارب والبروتين والدهون</p></div></div>':meters(nutrition(used(p)))+
 '<div class="card padbox" style="margin-bottom:16px"><div class=spread><h2>فحص الأسبوع</h2><small>اضغط على اليوم لمراجعة التفاصيل</small></div><div class=choices>'+reports.map((x,i)=>btn(W[i]+' '+(x.blocks.length?'⛔ '+x.blocks.length:x.warnings.length?'△ '+x.warnings.length:'✓'),'d='+i+';render()',x.blocks.length?'danger':i===d?'flowPick':'')).join('')+'</div><div class=reviewNote>'+r.blocks.map(esc).join('<br>')+'</div><p>'+(r.warnings.map(esc).join('<br>')||(!r.blocks.length?'✓ اجتاز فحوص المراجعة':'صحح الملاحظات قبل الحفظ'))+'</p></div>')+
 menu3(d,clientMode)+'<div class=fbar>'+btn('→ الاستوديو','jump(3)')+'<div class=frow>'+btn('تنزيل أسبوع العميل','finish3(true)','',!!bad.length)+(isSaved()?btn('إرسال إلى «زنها»','flowSend()','primary',flowBusy):btn('حفظ الخطة','finish3(false)','primary',!!bad.length||flowBusy))+'</div></div><p>الفحص آلي ومحدود ببيانات الأصناف، ولا يتحقق من كل مكونات الوصفات. الحفظ لا يرسل الخطة، والإرسال إجراء منفصل يحتاج تأكيدك.</p>'
}
function finish3(download){
 let reviews=state.days.map(inspectDay)
 if(reviews.some(r=>r.blocks.length))return msg('راجع الأيام المعلّمة أولًا')
 let n=reviews.filter(r=>r.warnings.length).length
 if(!download){
  if(n&&!confirm('توجد ملاحظات في '+n+' أيام. هل راجعتها وتريد حفظ الخطة؟'))return
  flowBusy=true;reviewUI()
  pendingKey=savedKey();clearTimeout(draftClock);draftHold=true
  return parent.postMessage({event:'zen-flow-save',draft:draftData(),warnings:n},'*')
 }
 let html='<!doctype html><html dir=rtl lang=ar><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>زنها • أسبوعك</title><style>'+[...document.querySelectorAll('style')].map(s=>s.textContent).join('')+'article{break-after:page;padding:16px}article:last-child{break-after:auto}.kgrid section{break-inside:avoid}</style><body><div class="wrap flow">'+W.map((w,i)=>'<article><h1>زنها　•　'+w+'</h1><p>'+esc(boot.client.name||'')+' • '+fmt(kDay(state.days[i]))+' سعرة تقديرية من الحصص</p>'+menu3(i,true)+'</article>').join('')+'</div></body></html>'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='Zenha-Week.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
function flowSend(){if(!isSaved()||flowBusy)return;if(!confirm('إرسال الخطة المحفوظة إلى تطبيق «زنها» للعميل الآن؟'))return;flowBusy=true;parent.postMessage({event:'zen-flow-send'},'*')}
// ---------- المسودة: مصدر حالة واحد مرتبط بالعميل والخطة والإصدار، تُحفظ في سجل العميل عبر الصفحة الأم
function draftData(){return {v:1,client:boot.client.code||'',base:boot.base||'',config,state,stage,d}}
function persist(){if(!FLOW||!config||draftHold||(flowSaved&&isSaved()))return;clearTimeout(draftClock);draftClock=setTimeout(()=>parent.postMessage({event:'zen-flow-draft',draft:draftData()},'*'),500)}
function guide(){modal('مسار الحصص','<ol class=help><li>راجع الاحتياج من ملف العميل واعتمد فحص السلامة، ثم صمّم الأسبوع.</li><li>اختر يومًا واضبط نوعه وعدد وجباته ومواعيدها. طبّق القالب على الأيام التي تختارها.</li><li>في جدول الحصص اكتب مباشرة، أو اسحب مقدار الخطوة بين الوجبات (أو Alt مع الأسهم). التعديل يشمل اليوم المفتوح فقط.</li><li>في الاستوديو أكمل الوجبات وبدّل الأصناف. ارجع للجدول لترى التغيير.</li><li>راجع الفروق ثم احفظ الخطة. الإرسال للعميل خطوة منفصلة بعد الحفظ.</li></ol>',btn('إغلاق','closeD()','primary'))}
// الإغلاق يحفظ آخر تعديل في المسودة فورًا (لا ينتظر مهلة الحفظ التلقائي)
function flowClose(){if(draftClock&&!draftHold&&!(flowSaved&&isSaved())){clearTimeout(draftClock);draftClock=0;parent.postMessage({event:'zen-flow-draft',draft:draftData()},'*')}parent.postMessage({event:'zen-flow-close'},'*')}
function flowCancel(){if(confirm('إلغاء هذه الخطة الجديدة وحذف مسودتها؟ الخطة المعتمدة الحالية لا تتغير.'))parent.postMessage({event:'zen-flow-cancel'},'*')}
function flowDraw(){flowBase()}
let flowBase=draw
const orderedAll=ordered.slice()
if(FLOW){
 // إطار المسار: الرأس وشريط المراحل من المرجع، والإغلاق وإلغاء الخطة إجراءان منفصلان
 document.querySelector('header').innerHTML='<div class="wrap nav"><div class=brand><img src="'+document.querySelector('header img').getAttribute('src')+'" alt="">زنها <em>PRO</em></div><nav id=route aria-label="مراحل الخطة"></nav><div class=buttons><small id=saveStatus></small><button onclick="guide()">دليل</button><button onclick="flowClose()">إغلاق</button><button id=next class=primary></button></div></div>'
 document.querySelector('footer').innerHTML='خطة جديدة لـ'+esc(boot.client.name||'العميل')+' • تُحفظ كمسودة في ملفه حتى تعتمدها <button onclick="flowCancel()" class=plain>إلغاء الخطة</button>'
 $('flowcss').media='all'
 slotMap=function(){const slots=day().slots;M.splice(0,M.length,...slots.map(x=>esc(x.name)));times.splice(0,times.length,...slots.map(x=>esc(x.time)));types.splice(0,types.length,...slots.map(x=>['B','L','D','S'].indexOf(x.type)));if(m>=M.length)m=0}
 draw=function(){slotMap();persist();if(stage!==3)return render();flowBase()}
 write=function(){persist()}
 switchDay=function(i){d=i;m=0;filter=-1;term='';draw()}
 compatible=function(k,j){let a=state.days[k].slots,b=day().slots;return j<0?a.length===b.length&&a.every((s,i)=>compatible(k,i)):a[j]&&a[j].name===b[j].name&&a[j].type===b[j].type}
 const baseAdd=add,baseEdit=editQty
 add=function(p,j,id,e){return !!allowed3[id]&&baseAdd(p,j,id,e)}
 quick=function(id){let p=cp(day());if(p.openPlan&&diff(p)[group(id)]<1)return editQty(m,-1,id);if(add(p,m,id,1))setDay(p,'أضفت حصة '+F[id].n+' إلى '+M[m])}
 editQty=function(j,i,id){if(i<0&&day().openPlan){let left=Math.min(1,Math.max(0,diff(day())[group(id)]))||1;baseEdit(j,i,id);if(!near(left,1)){$('val0').value=fmt(left);window.syncQty(0)}return}baseEdit(j,i,id)}
 hero=function(){let p=day(),v=nutrition(used(p)),t=aim(p),pr=t[0]?round(100*v[0]/t[0]):0
return '<div class=hero><div class=stat><div class=dial><svg viewBox="0 0 80 80"><circle cx=40 cy=40 r=34 fill=none stroke="#ffffff22" stroke-width=7 /><circle cx=40 cy=40 r=34 fill=none stroke="'+(pr>100?'#ff9582':'#50e4ac')+'" pathLength=100 stroke-dasharray="'+Math.min(pr,100)+' 100" stroke-width=7 stroke-linecap=round /></svg><b>'+pr+'٪</b></div><div><small>سعرات الحصص</small><div class=num>'+round(v[0])+'</div><div><small>من '+round(t[0])+' سعرة</small></div></div></div>'+[2,1,3].map(i=>'<div class=statbox style="--t:'+tones[i]+'"><div class=spread><b><i class=dot></i>'+mac[i]+'</b><span><b class=num>'+fmt(v[i])+'</b> <small>/ '+fmt(t[i])+' جم</small></span></div><div class=meter><i style="width:'+Math.min(100,100*v[i]/(t[i]||1))+'%"></i></div><small class="'+(v[i]>t[i]?'danger':'')+'">'+(near(v[i],t[i])?'مكتمل':(v[i]>t[i]?'زيادة ':'متبقي ')+fmt(Math.abs(v[i]-t[i]))+' جم')+'</small></div>').join('')+'</div>'}
}
function flowStart(){
 refreshAllowed()
 const saved=boot.draft
 const fresh=()=>{stage=0;render()}
 if(boot.plan){state.days=boot.plan;state.sig=signature();stage=4;flowSaved=savedKey();return render()}
 if(saved&&saved.state&&saved.client===(boot.client.code||'')){
  // الاحتياج يُرسم خلف السؤال، والمسودة المحفوظة لا تُلمس حتى يختار الأخصائي
  draftHold=true;stage=0;render()
  modal('مسودة محفوظة','<p>توجد مسودة خطة لم تُحفظ لهذا العميل'+(saved.at?' من '+new Date(saved.at).toLocaleString('ar-EG'):'')+'. تستأنفها أم تبدأ من جديد؟</p><small>البدء من جديد يحذف المسودة ولا يغيّر الخطة المعتمدة.</small>',btn('ابدأ من جديد','flowFresh()','plain')+btn('استئناف المسودة','flowResume()','primary'))
  window.flowResume=()=>{draftHold=false;config=Object.assign(config,saved.config);state=saved.state;if(!state.fav)state.fav=[];if(!state.recipes)state.recipes=[];d=saved.d||0;stage=Math.min(4,saved.stage||0);refreshAllowed();closeD();render()}
  window.flowFresh=()=>{draftHold=false;closeD();parent.postMessage({event:'zen-flow-discard'},'*');fresh()}
  return
 }
 fresh()
}
window.addEventListener('message',e=>{
 if(!FLOW||e.source!==parent)return
 const x=e.data||{}
 // رجوع المتصفح: يغلق النافذة المفتوحة أولًا، ثم مرحلة للخلف، ومن الاحتياج يغلق المسار (المسودة تبقى)
 if(x.event==='zen-flow-back'){if(flowBusy)return;if($('pop').open&&!draftHold){closeD();return}if(stage>0&&!draftHold){jump(stage-1);return}flowClose();return}
 if(x.event==='zen-flow-ack'){$('saveStatus').textContent=x.message||'✓ محفوظ كمسودة';return}
 if(x.event==='zen-flow-result'){flowBusy=false;draftHold=false;if(x.saved)flowSaved=pendingKey;else persist();if(x.message)msg(x.message);if(stage===4)reviewUI();return}
})
if(FLOW){config=configFrom(boot.client);state=Object.assign({days:[],recipes:[],fav:[]},state)}
// 3.09: «جلسة الخطة» — المحاضر بيبعت حالة المسار (نفس بيانات المسودة)، والعضو بيشوفها زيه ومابيحفظش مسودة
if(FLOW){let zsLead=0,zsLast='';const zsY=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0};
 const zsTick=()=>{if(!zsLead)return;let st=null,j='';try{st=draftData();j=JSON.stringify([st,Math.round(zsY()*200)])}catch(e){}if(j&&j!==zsLast){zsLast=j;parent.postMessage({zsync:'st',st,y:zsY()},'*')}setTimeout(zsTick,600)};
 window.addEventListener('message',e=>{if(e.source!==parent||!e.data||!e.data.zsync)return;const x=e.data;
  if(x.zsync==='lead'){zsLead=1;zsTick()}
  if(x.zsync==='apply'){zsLead=0;draftHold=true;const st=x.st;if(st&&st.state){config=Object.assign(config,st.config||{});state=st.state;if(!state.fav)state.fav=[];if(!state.recipes)state.recipes=[];d=st.d||0;stage=Math.min(4,st.stage||0);try{refreshAllowed()}catch(e){}try{if($('pop').open)closeD()}catch(e){}render()}
   if(x.y!=null)requestAnimationFrame(()=>{const m=document.documentElement.scrollHeight-innerHeight;scrollTo({top:m*x.y,behavior:'smooth'})})}});
 parent.postMessage({zsync:'ready'},'*')}
