'use strict'
const $=id=>document.getElementById(id),cp=x=>JSON.parse(JSON.stringify(x)),fmt=x=>+x.toFixed(2),round=Math.round,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;'),EX=boot.ex,F=boot.foods,G=boot.groups.map(esc),W=boot.week.map(x=>esc(x.name)),M=[],times=[],types=[],C=['#C18426','#a46543','#487fc3','#487fc3','#487fc3','#487fc3','#5c78c0','#5c78c0','#5c78c0','#279567','#d76566','#9875cb','#b77829'],mac=['السعرات','كارب','بروتين','دهون'],tones=['#50e4ac','#ffc25c','#79adff','#ff9582']
const paths={plus:'M12 5v14M5 12h14',swap:'M3 7h17l-4-4M21 17H4l4 4',move:'M4 12h16m-6-6 6 6-6 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',free:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',star:'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z',close:'M6 6l12 12M6 18 18 6',wand:'M4 20l12-12-3-3L1 17zM10 8l3 3M19 2v5M16.5 4.5h5M18 14v6M15 17h6M6 2v4M4 4h4',write:'M5 16 17 4l3 3-12 12-5 2zM14 7l3 3M12 21h9',grain:'M5 21 18 8M8 18Q1 17 3 10Q9 11 8 18ZM12 14Q6 12 8 6Q13 8 12 14ZM13 13Q16 9 21 13Q18 18 13 13ZM9 17Q13 14 17 19Q12 22 9 17ZM14 10Q14 3 21 3Q21 10 14 10',bean:'M12 8C8 1 0 6 4 13S14 14 12 8ZM20 15C25 6 16 5 15 11S7 15 11 20Q16 23 20 15',meat:'M8 13C5 9 11 2 16 3Q23 3 21 10Q18 17 12 16ZM9 14l-4 4Q1 17 2 20Q3 22 5 21Q8 24 8 20l4-4M14 7l-2 2',milk:'M7 3h8l3 5v13H6V8l3-5M6 8h12M14 8v13M9 13h2',veg:'M4 19Q1 5 20 4Q23 22 4 19ZM3 21l12-12M9 15v-5M9 15h6',fruit:'M12 8Q3 4 3 12Q5 23 12 20Q20 23 21 12Q21 5 12 8ZM12 8Q10 3 7 3M13 6Q14 2 19 3Q18 7 13 6',oil:'M12 2C11 6 5 10 5 15a7 7 0 0 0 14 0C19 10 13 6 12 2ZM9 15q0 3 3 3',other:'M4 10l8-5 8 5v8l-8 4-8-4zM4 10l8 4 8-4M12 14v8',sun:'M2 17h20M6 17a6 6 0 0 1 12 0M12 4v3M3 9l2 2M21 9l-2 2M5 21h14',dish:'M2 12h20Q20 21 12 21T2 12M7 8q-2-2 0-5M12 8q-2-2 0-5M17 8q-2-2 0-5',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',copy:'M8 8h12v13H8zM4 16V3h12',wallet:'M4 7V4l14-2v5M3 7h18v14H3zM21 12h-6v4h6'}
function ico(k,fill='none'){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"><path d="'+paths[k]+'"/></svg>'}
const tile=g=>'<span class=tile style="--t:'+C[g]+';--bg:'+C[g]+'19">'+ico(['grain','bean','meat','meat','meat','meat','milk','milk','milk','veg','fruit','oil','other'][g])+'</span>'
function btn(t,fn,cls='',disabled=false,title=''){return '<button type=button '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+' class="'+cls+'" onclick="'+fn+'" '+(disabled?'disabled':'')+'>'+t+'</button>'}
const line=(id,e)=>({id,e,lock:false}),defaults=["عيش بلدي (خبز بلدي مصري)", "فول مدمس", "صدر دجاج بدون جلد", "جبنة قريش", "بيض مسلوق", "جبنة شيدر", "حليب خالي الدسم", "زبادي سادة قليل الدسم", "حليب كامل الدسم", "خيار", "تفاح", "زيت زيتون", "عسل"].map(n=>F.findIndex(f=>f&&f.n===n))
let state=cp(boot.state),d=boot.day,m=0,filter=-1,term='',starred=false,stack=[],future=[],drag=null,clock,openWallet=false,dirty=false
function requestClose(){parent.postMessage({event:'zen-ex-close',dirty},'*')}
function submitDraft(){
 if(!dirty)return msg('لم تعدّل الخطة بعد')
 const residual=state.days.filter(p=>diff(p).some(v=>!near(v,0))).length
 $('applyStudio').disabled=true
 parent.postMessage({event:'zen-ex-save',state,day:d,residual},'*')
}
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.event!=='zen-ex-result')return
 $('applyStudio').disabled=false
 $('warning').textContent=e.data.message;$('warning').hidden=!e.data.message;window.scrollTo(0,0)
})
function slotMap(){
 const slots=boot.week[d].slots
 M.splice(0,M.length,...slots.map(x=>esc(x.name)))
 times.splice(0,times.length,...slots.map(x=>esc(x.time)))
 types.splice(0,types.length,...slots.map(x=>['B','L','D','S'].indexOf(x.type)))
 if(m>=M.length)m=0
}
const day=()=>state.days[d],meal=()=>day().meals[m],zero=()=>G.map(()=>0),near=(a,b)=>Math.abs(a-b)<.00001
function counts(items){let a=zero();for(let x of items)a[F[x.id].g]+=x.e;return a}
function used(p){return counts(p.meals.flatMap(a=>a.items))}
function nutrition(a){let v=[0,0,0,0];a.forEach((q,g)=>EX[g].slice(0,3).forEach((x,i)=>v[i+1]+=x*q));v[0]=v[1]*4+v[2]*4+v[3]*9;return v}
const diff=p=>p.goal.map((x,g)=>x-used(p)[g]),group=id=>F[id].g
function kept(p,j,x){return p.fixed||p.meals[j].fixed||!!x&&(x.lock||p.locks.includes(group(x.id)))}
function amount(id,e){let x=F[id],g=fmt(x.gpe*e),u=fmt(x.upe*e);return (x.us==='جم'?'':u+' '+(u>=3&&u<=10?x.up||x.us:x.us)+' · ')+g+' جم'+(x.cooked&&x.cooked!=='جاهز'?' '+x.cooked:'')}
function write(){dirty=true;$('warning').hidden=true}
function msg(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(clock);clock=setTimeout(()=>$('toast').hidden=true,3400)}
function closeD(){if($('pop').open)$('pop').close();$('pop').innerHTML=''}
function transaction(fn,t){let old=cp(state);fn();stack.push([old,d,m]);if(stack.length>35)stack.shift();future=[];closeD();write();draw();if(t)msg(t)}
function setDay(p,t){transaction(()=>state.days[d]=p,t)}
function historyGo(back){let a=back?stack:future,b=back?future:stack;if(!a.length)return;b.push([state,d,m]);[state,d,m]=a.pop();write();draw()}
function modal(title,html,foot=''){let p=$('pop');p.innerHTML='<div class="dlghead spread"><h2>'+title+'</h2>'+btn(ico('close'),'closeD()','plain',false,'إغلاق')+'</div><div class=dlgbody>'+html+'</div>'+(foot?'<div class="dlgfoot spread">'+foot+'</div>':'');if(!p.open)p.showModal();p.scrollTop=0}
function summary(a,b){return '<div class=summary>'+a.map((v,i)=>'<div><small>'+mac[i]+'</small><b>'+fmt(v)+'</b>'+(b?'<small dir=ltr class="'+(near(b[i],v)?'good':'')+'">'+(v>b[i]?'+':'')+fmt(v-b[i])+'</small>':'')+'</div>').join('')+'</div>'}
function hero(){let p=day(),v=nutrition(used(p)),t=nutrition(p.goal),pr=t[0]?round(100*v[0]/t[0]):0
return '<div class=hero><div class=stat><div class=dial><svg viewBox="0 0 80 80"><circle cx=40 cy=40 r=34 fill=none stroke="#ffffff22" stroke-width=7 /><circle cx=40 cy=40 r=34 fill=none stroke="'+(pr>100?'#ff9582':'#50e4ac')+'" pathLength=100 stroke-dasharray="'+Math.min(pr,100)+' 100" stroke-width=7 stroke-linecap=round /></svg><b>'+pr+'٪</b></div><div><small>سعرات الحصص</small><div class=num>'+round(v[0])+'</div><div><small>من '+round(t[0])+' سعرة</small></div></div></div>'+[2,1,3].map(i=>'<div class=statbox style="--t:'+tones[i]+'"><div class=spread><b><i class=dot></i>'+mac[i]+'</b><span><b class=num>'+fmt(v[i])+'</b> <small>/ '+fmt(t[i])+' جم</small></span></div><div class=meter><i style="width:'+Math.min(100,100*v[i]/(t[i]||1))+'%"></i></div><small class="'+(v[i]>t[i]?'danger':'')+'">'+(near(v[i],t[i])?'مكتمل':(v[i]>t[i]?'زيادة ':'متبقي ')+fmt(Math.abs(v[i]-t[i]))+' جم')+'</small></div>').join('')+'</div>'}
// 2.97: المحفظة أطول من الشاشة: تتحرك داخل إطارها، وزرّا طلوع ونزول في رأسها
function sideMove(el,dir){const s=el.closest('.side');if(s)s.scrollBy({top:dir*Math.max(140,s.clientHeight*.6),behavior:'smooth'})}
function wallet(){let p=day(),a=used(p),r=diff(p),sum=r.reduce((s,v)=>s+Math.max(0,v),0)
return '<div class="spread cardtop"><h2>'+ico('wallet')+' محفظة الحصص</h2><span class=cardacts><span class="desk sidenav">'+btn('↑','sideMove(this,-1)','plain',false,'طلوع في المحفظة')+btn('↓','sideMove(this,1)','plain',false,'نزول في المحفظة')+'</span>'+btn(ico('write'),'goals()','plain',p.fixed,'تعديل الحصص المستهدفة')+'</span>'+btn(openWallet?'إخفاء ↑':'عرض ↓','openWallet=!openWallet;draw()','mob smallbtn')+'<div class=full><small>'+(r.some(v=>v<-.00001)?'فيه مجموعات تجاوزت الهدف • ':'')+(sum>.00001?fmt(sum)+' حصة متبقية للتوزيع':'تم توزيع الحصص المتاحة')+'</small></div></div><div class="spread wallet-title"><span>المجموعة</span><span>المستخدم / الهدف　 الباقي</span></div><div class=wallet>'+G.map((name,g)=>[g,name]).sort(([a],[b])=>Number(!(p.goal[a]||used(p)[a]))-Number(!(p.goal[b]||used(p)[b]))).map(([g,name])=>btn(tile(g)+'<div class=grow style="--t:'+C[g]+'"><div class=spread><span>'+(p.locks.includes(g)?ico('lock'):'')+name+'</span><small>'+fmt(a[g])+' / '+p.goal[g]+'</small></div><div class=meter><i style="width:'+Math.min(100,a[g]*100/(p.goal[g]||1))+'%"></i></div></div><span class="pill '+(r[g]<-.00001?'neg':r[g]>.00001?'pos':'')+'" dir=ltr>'+(near(r[g],0)?(a[g]?'✓':'–'):fmt(r[g]))+'</span>','browse('+g+')',filter===g?'selected':'',false,'عرض أصناف '+name)).join('')+'</div><div class=sidefoot>'+btn('تعديل الأهداف وتثبيت المجموعات','goals()','full',p.fixed)+'</div>'}
const mealsIcon=['sun','dish','fruit','moon']
function rowFood(j,x,i){let p=day(),id=x.id,g=group(id),blocked=kept(p,j,x),q=j+','+i
return '<div class="food '+(blocked?'locked':'')+'" draggable="'+(!blocked)+'" ondragstart="grab(event,'+q+')" ondragend="ungrab()">'+tile(g)+'<div class=grow><b>'+esc(F[id].n)+'</b>'+btn(esc(amount(id,x.e)),'editQty('+q+')','qty',blocked,'تعديل الكمية')+'</div><div class=stepper>'+btn('−','bump('+q+',-0.5)','',blocked||x.e<=wholeStep(id),wholeStep(id)===1?'نقص حصة':'نقص نصف حصة')+btn(fmt(x.e),'editQty('+q+')','mid',blocked,'عدد الحصص')+btn('+','bump('+q+',0.5)','',blocked,wholeStep(id)===1?'زود حصة':'زود نصف حصة')+'</div><div class=actions>'+btn(ico('swap')+' بدّل','swap('+q+')','swap',blocked,'استبدال أو تقسيم')+btn(ico('move'),'move('+q+')','',blocked,'نقل حصص')+btn(ico(x.lock?'lock':'free'),'pinItem('+q+')',x.lock?'teal':'plain',kept(p,j)||p.locks.includes(g),x.lock?'إلغاء التثبيت':'تثبيت')+btn(ico('close'),'removeItem('+q+')','plain',blocked,'حذف الصنف')+'</div></div>'}
function mealCard(j){let a=day().meals[j],sum=nutrition(counts(a.items)),block=kept(day(),j)
return '<section class="card meal '+(j===m?'target':'')+'" id="meal'+j+'" '+zone(j)+'><div class="spread cardtop" onclick="activate('+j+',false)"><div class=row><span class=tile>'+ico(['sun','dish','moon','fruit'][types[j]]||'dish')+'</span><div><h3>'+M[j]+(j===m?'<span class=chip>نشطة</span>':'')+'</h3><small>'+times[j]+'　 •　 '+round(sum[0])+' سعرة</small></div></div><div class=row onclick="event.stopPropagation()">'+btn(ico('write'),'typeFood('+j+')','',block,'إضافة بالنص')+btn(ico(a.fixed?'lock':'free'),'fixMeal('+j+')',a.fixed?'teal':'',day().fixed,'تثبيت الوجبة أو فكها')+btn('•••','more('+j+')','',false,'خيارات الوجبة')+'</div></div>'+(a.items.length?a.items.map((x,i)=>rowFood(j,x,i)).join(''):'<div class=faded>اسحب صنفًا هنا أو اختَر من البنك</div>')+'<div class=mealbottom>'+btn(ico('plus')+' أضف صنفًا','addTo('+j+')','teal',block)+'<small>بروتين '+fmt(sum[2])+'　 كارب '+fmt(sum[1])+'　 دهون '+fmt(sum[3])+'</small></div></section>'}
function zone(j){return 'ondragover="event.preventDefault();this.classList.add(\'over\')" ondragleave="this.classList.remove(\'over\')" ondrop="dropAt(event,'+j+')"'}
function grab(e,j,i){drag=[j,i];e.dataTransfer.setData('text/plain',M[j]);e.dataTransfer.effectAllowed='move'}
function ungrab(){drag=null;document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))}
function dropAt(e,j){e.preventDefault();let pair=drag;ungrab();if(pair&&pair[0]!==j)move(...pair,j)}
function draw(){slotMap();
let p=day()
$('main').innerHTML='<div class=title><div class=profile><span class=avatar>ز</span><div><h1>استوديو الحصص</h1><small>تعديل أيام الخطة الحالية</small></div></div><div class=days>'+W.map((w,i)=>btn(w,'switchDay('+i+')',i===d?'active':'')).join('')+'</div>'+btn(ico('copy')+' نسخ اليوم','copyDay()','desk')+'</div>'+hero()+'<div class="tools spread"><div class=buttons>'+btn(ico('wand')+' كمّل اليوم','complete()','primary',p.fixed)+btn('وازن الحصص','balanceDay()','',p.fixed)+btn(ico('write')+' اكتب وجبة','typeFood(m)','',kept(p,m))+btn('خيارات اليوم','dayMenu()')+'</div><div class=buttons><small class=mut>'+(dirty?'التعديلات لم تُحفظ بعد':'الأسبوع الحالي')+'</small>'+btn(ico('undo')+' تراجع','historyGo(true)','',!stack.length)+btn(ico('redo'),'historyGo(false)','icon',!future.length,'إعادة')+btn(ico('search')+' البنك','mobileBank()','mob')+'</div></div><div class=board><aside id=right class="card side '+(openWallet?'open':'')+'">'+wallet()+'</aside><div><div class=mealtabs>'+M.map((name,j)=>'<button data-zh-to="'+j+'" class="'+(m===j?'selected':'')+'" onclick="activate('+j+',true)" '+zone(j)+'>'+name+'<small>'+round(nutrition(counts(p.meals[j].items))[0])+' سعرة</small></button>').join('')+'</div>'+M.map((_,j)=>mealCard(j)).join('')+'</div><aside id=bank class="card side">'+bank(false)+'</aside></div>'
}
function switchDay(i){d=i;draw()}
function activate(j,scroll){m=j;draw();if(scroll)$('meal'+j).scrollIntoView({behavior:'smooth',block:'nearest'})}
function browse(g){filter=g;term='';starred=false;draw();if(matchMedia('(max-width:1040px)').matches)mobileBank()}
function addTo(j){m=j;filter=-1;term='';starred=false;draw();mobileBank()}
const ids=F.flatMap((f,i)=>f?[i]:[]),hot=["أرز أبيض", "بطاطس مسلوقة", "معكرونة مطبوخة", "عيش بلدي (خبز بلدي مصري)", "صدر دجاج بدون جلد", "لحم بقري قليل الدهن", "بيضة كاملة", "بيض مسلوق", "جبنة قريش", "فول مدمس", "زيت زيتون", "تفاح", "خيار", "حليب قليل الدسم", "زبادي سادة قليل الدسم", "بروكلي", "لوز", "تونة معلبة بالماء", "طماطم", "موز"].map(n=>F.findIndex(f=>f&&f.n===n)),ordered=[...new Set([...hot,...ids])].filter(id=>F[id]),norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ً-ْـ]/g,'').trim(),num=s=>Number(String(s).replace(/[٠-٩]/g,t=>t.charCodeAt(0)-1632).replace('٫','.'))
function searchBox(id,fn,v=''){return '<div class=search>'+ico('search')+'<input type=search id="'+id+'" placeholder="ابحث باسم الصنف…" value="'+esc(v)+'" oninput="'+fn+'"></div>'}
function match(id,q){return norm(q).split(/\s+/).every(x=>norm(F[id].n+' '+G[group(id)]).includes(x))}
function bank(mob){let u=mob?'mobile':'desk'
return '<div class=cardtop><div class=spread><h2>بنك الأصناف</h2><span class=chip>إلى '+M[m]+'</span></div>'+searchBox(u+'q',"term=this.value;refreshBank()",term)+'<div class=pills>'+btn('الكل','resetBank()',!starred&&filter<0?'selected':'')+btn(ico('star')+' المفضلة','stars()',starred?'selected':'')+btn('وجباتي','savedMeals(m)')+'</div><select aria-label="تصفية المجموعة" onchange="filter=+this.value;term=\'\';starred=false;renewBank()"><option value=-1>كل المجموعات • '+ids.length+' صنف</option>'+G.map((n,g)=>'<option value="'+g+'" '+(filter===g?'selected':'')+'>'+n+'</option>').join('')+'</select><small>اضغط + لحصة واحدة أو الاسم لتحديد الكمية</small></div><div class=banklist id="'+u+'list">'+results()+'</div>'}
function results(){let arr=ordered.filter(i=>(filter<0||group(i)===filter)&&(!starred||state.fav.includes(i))&&match(i,term));return arr.map(id=>{let on=state.fav.includes(id),dis=kept(day(),m)||day().locks.includes(group(id));return '<div class=pick>'+tile(group(id))+btn('<b>'+esc(F[id].n)+'</b><small>'+esc(amount(id,1))+'</small>','editQty('+m+',-1,'+id+')','grow',dis)+btn(ico('star',on?'currentColor':'none'),'favorite('+id+')','icon plain '+(on?'star':''),false,'المفضلة')+btn(ico('plus'),'quick('+id+')','icon teal',dis,'إضافة حصة')+'</div>'}).join('')||'<p class=pad>لا توجد نتائج. جرّب اسمًا آخر أو اختر «الكل».</p>'}
function mobileBank(){modal('أضف إلى '+M[m],bank(true))}
function refreshBank(){for(let k of ['desklist','mobilelist'])if($(k)){$(k).innerHTML=results();$(k).scrollTop=0}}
function renewBank(){let open=$('pop').open;draw();if(open)mobileBank()}
function resetBank(){term='';filter=-1;starred=false;renewBank()}
function stars(){starred=!starred;term='';filter=-1;renewBank()}
function favorite(id){state.fav=state.fav.includes(id)?state.fav.filter(x=>x!==id):state.fav.concat(id);write();refreshBank()}
function add(p,j,id,e){if(kept(p,j)||p.locks.includes(group(id))||!F[id]||!(e>0&&isFinite(e)))return false;let a=p.meals[j].items,x=a.find(t=>t.id===id&&!t.lock);if(x)x.e+=e;else a.push(line(id,e));return true}
function quick(id){let p=cp(day());if(add(p,m,id,1))setDay(p,'أضفت حصة '+F[id].n+' إلى '+M[m])}
function wholeStep(id){let f=F[id];return f&&f.st===1&&f.us!=='جم'&&!/ملعقة|كوب/.test(f.us)&&f.upe>0&&Math.abs(f.upe*.5-Math.round(f.upe*.5))>1e-6?1:.5}      // 3.16: بيضة/تفاحة تزيد حصة كاملة، و8 حبات لوز تزيد نص حصة (4 حبات)
function bump(j,i,n){let p=cp(day()),x=p.meals[j].items[i],w=wholeStep(x.id);if(kept(p,j,x))return;if(w===1&&Math.abs(x.e%1)>1e-9){x.e=n>0?Math.ceil(x.e):Math.floor(x.e);if(x.e<=0)return;return setDay(p)}if(w===1)n=n>0?1:-1;if(x.e+n<=0)return;x.e+=n;setDay(p)}      // 2½ بيضة: أول ضغطة بتوصل لأقرب عدد صحيح (3 أو 2)
function removeItem(j,i){if(!kept(day(),j,day().meals[j].items[i]))transaction(()=>day().meals[j].items.splice(i,1),'تم الحذف • تقدر تتراجع')}
function pinItem(j,i){if(kept(day(),j)||day().locks.includes(group(day().meals[j].items[i].id)))return;transaction(()=>{let x=day().meals[j].items[i];x.lock=!x.lock})}
function fixMeal(j){transaction(()=>day().meals[j].fixed=!day().meals[j].fixed)}
function goBtn(fn,label='تطبيق'){return btn('إلغاء','closeD()','plain')+btn(label,fn,'primary')}
function editQty(j,i,id){let x=i<0?line(id,1):day().meals[j].items[i];if(kept(day(),j,x))return
let f=F[x.id],units=[['الحصص',1],['جرام',f.gpe]];if(f.us!=='جم')units.push([f.us,f.upe])
modal(esc(f.n),'<p>'+G[f.g]+' • '+esc(f.cooked||'')+'</p><div class="grid three">'+units.map(([n,u],k)=>'<label>'+esc(n)+'<input id="val'+k+'" type=number min=0 step=any value="'+fmt(x.e*u)+'" oninput="syncQty('+k+')"></label>').join('')+'</div><div id=qout></div><small>الأوزان والمقاييس تقريبية. راجع الكمية العملية قبل اعتمادها.</small>',goBtn('commitQty()',i<0?'إضافة إلى '+M[j]:'حفظ الكمية'))
let quantity=x.e
function update(){let valid=quantity>=.001&&quantity<=100;$('qout').innerHTML=valid?summary(nutrition(counts([line(x.id,quantity)])))+'<p>رصيد المجموعة بعد التعديل　<b dir=ltr>'+fmt(diff(day())[f.g]+(i<0?0:x.e)-quantity)+'</b></p>':'<p class=danger>أدخل كمية موجبة من ٠٫٠٠١ حتى ١٠٠ حصة.</p>';return valid}
window.syncQty=k=>{quantity=num($('val'+k).value)/units[k][1];units.forEach(([,u],t)=>{if(t!==k)$('val'+t).value=quantity>0?fmt(quantity*u):''});update()}
window.commitQty=()=>{if(!update())return;let p=cp(day());if(i<0)add(p,j,x.id,quantity);else p.meals[j].items[i].e=quantity;setDay(p,'تم تحديث الكميات والمحفظة')};update()}
function move(j,i,to){let x=day().meals[j].items[i],avail=M.map((_,k)=>k).filter(k=>k!==j&&!kept(day(),k));if(kept(day(),j,x))return
if(!avail.length||to!=null&&!avail.includes(to))return msg('الوجبة المستهدفة مثبّتة')
modal('نقل حصص بين الوجبات','<p>'+esc(F[x.id].n)+'　•　'+M[j]+'</p><label>انقل إلى<select id=dest>'+avail.map(k=>'<option value='+k+' '+(to===k?'selected':'')+'>'+M[k]+'</option>').join('')+'</select></label>'+fraction(x.e)+'<div class=notice>النقل يحافظ على مجموع حصص اليوم والسعرات.</div>',goBtn('commitMove()','نقل الحصص'))
window.commitMove=()=>{let p=cp(day()),a=p.meals[j].items,n=num($('part').value),k=+$('dest').value;if(!validPart(n,x.e))return;if(!add(p,k,x.id,n))return;if(near(n,x.e))a.splice(i,1);else a[i].e-=n;setDay(p,'انتقلت الحصص إلى '+M[k])}}
function fraction(e,fn=''){return '<label>الكمية من أصل '+fmt(e)+' حصة<input id=part value="'+e+'" type=number step=any min=0 max="'+e+'" oninput="'+fn+'"></label><div class=pills>'+[e,e/2,...(e>1&&!near(e,2)?[1]:[])].map((v,i)=>btn(['الكل','النصف','حصة واحدة'][i],"document.getElementById('part').value="+v+";"+fn)).join('')+'</div><small id=err class=danger></small>'}
function validPart(n,e){let ok=n>0&&n<=e;$('err').textContent=ok?'':'اختَر كمية موجبة لا تتجاوز المتاح';return ok}
function optimize(p,ref,j=-1,protectedItem=null){
const targetV=nutrition(used(ref)),weight=[1/35,1/5,1/3,1/2],pool=[]
p.meals.forEach((a,k)=>{if(j>=0&&k!==j)return;a.items.forEach(x=>{if(!kept(p,k,x)&&x!==protectedItem)pool.push({x,base:x.e})})})
const score=()=>nutrition(used(p)).reduce((s,v,i)=>s+((v-targetV[i])*weight[i])**2,0)+pool.reduce((s,t)=>s+.02*Math.abs(t.base-t.x.e),0)
for(let step=0;step<36;step++){let best=score(),choice=null;for(let {x,base} of pool)for(let change of [-.5,.5]){let orig=x.e,n=orig+change,f=F[x.id];if(n<.5||n>base+3||change>0&&f.mx&&f.upe*n>f.mx+.0001)continue;x.e=n;let loss=score();x.e=orig;if(loss<best-1e-8){best=loss;choice=[x,n]}}if(!choice)break;choice[0].e=choice[1]}return p}
function swap(j,i){let x=day().meals[j].items[i],g=group(x.id);if(kept(day(),j,x))return
function list(){let cross=$('cross').checked;let a=ordered.filter(id=>id!==x.id&&(cross?group(id)!==g:group(id)===g)&&!day().locks.includes(group(id))&&match(id,$('altq').value))
$('alts').innerHTML=a.map(id=>btn(tile(group(id))+'<span class=grow><b>'+esc(F[id].n)+'</b><br><small>'+G[group(id)]+' • '+esc(amount(id,x.e))+'</small></span>←','swapTo('+id+')','full altbtn')).join('')||'مفيش بديل متاح بالمواصفات دي'}
window.altList=list;window.swapTo=id=>swapToFood(j,i,id)
modal('بدّل أو قسّم الصنف','<p>بدلًا من <b>'+esc(F[x.id].n)+'</b> • '+fmt(x.e)+' حصة</p><label><input type=checkbox id=cross onchange="altList()"> اختَر من مجموعة مختلفة وعاين التعويض</label>'+searchBox('altq','altList()')+'<div id=alts class=scroll></div>');list()}
function compare(p,old){
let changes=[]
p.meals.forEach((a,j)=>{let total=z=>z.items.reduce((map,x)=>{map[x.id]=(map[x.id]||0)+x.e;return map},{}),b=total(old.meals[j]),c=total(a)
for(let id of new Set([...Object.keys(b),...Object.keys(c)]))if(!near(b[id]||0,c[id]||0))changes.push('<div class="lineitem spread"><span>'+M[j]+' • '+esc(F[id].n)+'</span><b>'+fmt(b[id]||0)+' ← '+fmt(c[id]||0)+' حصة</b></div>')})
let residual=diff(p).map((n,g)=>!near(n,0)?G[g]+' <b dir=ltr>'+(n>0?'+':'')+fmt(n)+'</b>':'').filter(Boolean)
return '<small>إجمالي اليوم بعد التعديل • الفرق عن السابق</small>'+summary(nutrition(used(p)),nutrition(used(old)))+(changes.join('')||'<p>مفيش تغيير متاح بالقيود الحالية.</p>')+'<div class="notice '+(residual.length?'warn':'')+'">'+(residual.length?'الرصيد بعد التعديل (+ متبقي، − زيادة)<br>'+residual.join('　'):'✓ الحصص مطابقة للمحفظة')+'</div>'}
function swapToFood(j,i,id){
let x=day().meals[j].items[i],cross=group(id)!==group(x.id),proposals=[]
if(kept(day(),j,x)||day().locks.includes(group(id)))return
modal('من '+esc(F[x.id].n)+' إلى '+esc(F[id].n),fraction(x.e,'updateSwap()')+(cross?'<label>التعويض<select id=method onchange="updateSwap()"><option value=0>تبديل فقط</option><option value=1>وازن داخل الوجبة</option><option value=2>وازن اليوم</option></select></label><p class="notice warn">المجموعتان مختلفتان. نبدأ بنفس عدد الحصص ونحاول تقريب الماكروز من إجمالي اليوم السابق بتعديل الكميات الحرة. راجع الفروق قبل التطبيق.</p>':'<p class=notice>التبادل داخل نفس المجموعة يحافظ على قيم الحصص الاسمية.</p>')+'<label class=daycheck><input type=checkbox id=repeatSwap onchange="updateSwap()"> كرّر نفس الكمية في '+M[j]+' طوال الأسبوع</label><small>الأيام المثبّتة أو ذات الوجبات المختلفة أو التي لا تتوفر فيها الكمية تُستبعد.</small><div id=change></div>',btn('→ البدائل','swap('+j+','+i+')','plain')+btn('اعتمد التبديل','applySwap()','primary'))
window.updateSwap=()=>{
proposals=[];let n=num($('part').value);if(!validPart(n,x.e)){$('change').innerHTML='';return}
let all=$('repeatSwap').checked,skips=[]
for(let k of [d,...(all?W.map((_,k)=>k).filter(k=>k!==d):[])]){
if(!compatible(k,j)){skips.push(W[k]);continue}let old=state.days[k],p=cp(old),a=p.meals[j].items,at=k===d?i:a.findIndex(z=>z.id===x.id&&z.e>=n&&!kept(p,j,z))
if(!a||at<0||p.locks.includes(group(id))||kept(p,j,a[at])){skips.push(W[k]);continue}
if(near(n,a[at].e))a.splice(at,1);else a[at].e-=n
let dest=line(id,n);a.splice(at,0,dest)
if(cross&&+$('method').value)optimize(p,old,+$('method').value===1?j:-1,dest)
proposals.push({k,p})}
$('change').innerHTML='<div class=notice>'+esc(amount(id,n))+' • '+proposals.length+' من الأيام'+(skips.length?'<br>لم تتغير أيام '+skips.join('، '):'')+'</div>'+proposals.map(({k,p})=>'<details '+(k===d?'open':'')+'><summary>'+W[k]+' • راجع الفرق</summary>'+compare(p,state.days[k])+'</details>').join('')}
window.applySwap=()=>{if(proposals.length)transaction(()=>proposals.forEach(({k,p})=>state.days[k]=p),'تم التبديل في '+proposals.length+' يوم • تقدر تتراجع')};window.updateSwap()}
function goals(){let p=day()
modal('محفظة '+W[d],'<small>غيّر عدد حصص كل مجموعة. علامة القفل تمنع تعديل أصنافها أو نقلها أثناء بناء اليوم.</small><div id=gt></div>'+G.map((n,g)=>'<div class="row lineitem">'+tile(g)+'<label class=grow for="g'+g+'">'+n+'</label><input type=number step=.5 min=0 max=100 value="'+p.goal[g]+'" id=g'+g+' oninput="reGoal()"><label><input id=l'+g+' type=checkbox '+(p.locks.includes(g)?'checked':'')+'> ثبّت</label></div>').join(''),goBtn('saveGoals()','تحديث المحفظة'))
const values=()=>G.map((_,g)=>+$('g'+g).value);window.reGoal=()=>$('gt').innerHTML=summary(nutrition(values()),nutrition(p.goal));window.saveGoals=()=>{let arr=values();if(!arr.some(x=>x>0)||G.some((_,g)=>!$('g'+g).value||!$('g'+g).checkValidity()))return alert('أدخل أعدادًا صحيحة أو أنصاف حصص من ٠ إلى ١٠٠، مع هدف يومي أكبر من صفر.');transaction(()=>{p.goal=arr;p.locks=G.map((_,g)=>g).filter(g=>$('l'+g).checked)},'اتحدّث الهدف دون تغيير الوجبات')};window.reGoal()}
function suggest(p,reduce){
let q=cp(p),slots=q.meals.map((a,j)=>j).filter(j=>!kept(q,j)),empty=slots.filter(j=>!q.meals[j].items.length)
diff(q).forEach((v,g)=>{
if(q.locks.includes(g)||near(v,0))return
if(v<0){if(!reduce)return;let excess=-v
for(let j of slots.slice().reverse()){let a=q.meals[j].items
for(let i=a.length-1;i>=0&&excess>.000001;i--){let x=a[i];if(group(x.id)!==g||x.lock)continue;let sub=Math.min(excess,x.e);x.e-=sub;excess-=sub;if(x.e<.000001)a.splice(i,1)}}return}
let order=[...new Set([...empty,...slots.slice().sort((a,b)=>Number(types[b]===(g===10||g===7?3:2))-Number(types[a]===(g===10||g===7?3:2)))])]
let foods=[...new Set([defaults[g],...state.fav,...hot,...ids])].filter(id=>F[id]&&group(id)===g)
for(let j of order){for(let id of foods){let f=F[id];if(!f.m||!f.m[types[j]])continue
let old=q.meals[j].items.filter(x=>x.id===id).reduce((s,x)=>s+x.e,0),max=f.mx?Math.floor((f.mx/f.upe+.00001)*2)/2:3,qty=Math.min(v,Math.max(0,Math.min(max,4)-old))
if(qty>.00001&&add(q,j,id,qty))v-=qty;if(v<=.00001)return}}
});return q}
function propose(title,fn,txt){let p=fn(day());modal(title,'<p>'+txt+'</p>'+compare(p,day()),btn('إلغاء','closeD()','plain')+btn('تطبيق التغييرات','confirmPlan()','primary',JSON.stringify(p)===JSON.stringify(day())));window.confirmPlan=()=>setDay(p,'تم التحديث كعملية واحدة')}
function complete(){propose('كمّل اليوم',p=>suggest(p,false),'نضيف الحصص الناقصة مع إعطاء الأولوية للوجبات الفارغة، ونترك الزيادة للتعديل اليدوي أو الموازنة.')}
function balanceDay(){propose('وازن مع المحفظة',p=>suggest(p,true),'نقلّل الزيادة من آخر وجبة متاحة أولًا ثم نكمّل الناقص. قد يُحذف صنف غير مثبّت. راجع الاقتراح قبل التطبيق.')}
function more(j){m=j;draw();let p=day(),a=p.meals[j]
modal('خيارات '+M[j],'<div class=grid>'+btn('اكتب وجبة','typeFood(m)','',kept(p,j))+btn('حفظ في وجباتي','saveRecipe()','',!a.items.length)+btn('استدعاء وجبة','savedMeals(m)','',kept(p,j))+btn('تفريغ غير المثبّت','emptyMeal()','danger',kept(p,j))+'</div><h3 style="margin-top:18px">نسخ الوجبة لنفس التوقيت</h3><p class=mut>النسخ يستبدل الوجبة المختارة بعد التأكيد.</p>'+destDays(j))}
function emptyMeal(){propose('تفريغ الوجبة',p=>{let q=cp(p);q.meals[m].items=q.meals[m].items.filter(x=>kept(p,m,x));return q},'الحصص المحذوفة ترجع للمحفظة.')}
function destDays(j){return '<div class=grid>'+W.map((w,k)=>d===k?'':btn(w,'pasteDay('+k+','+j+')','',!canCopy(k,j))).join('')+'</div>'}
function compatible(k,j){let a=boot.week[k].slots,b=boot.week[d].slots;return j<0?a.length===b.length&&a.every((s,i)=>compatible(k,i)):a[j]&&a[j].name===b[j].name&&a[j].type===b[j].type}
function canCopy(k,j){if(!compatible(k,j))return false;let p=state.days[k];return !p.fixed&&(j<0?!p.locks.length&&p.meals.every(a=>!a.fixed&&!a.items.some(x=>x.lock)):!kept(p,j)&&!p.meals[j].items.some(x=>kept(p,j,x))&&!day().meals[j].items.some(x=>p.locks.includes(group(x.id))))}
function copyDay(){modal('نسخ يوم '+W[d],'<p>تُنسخ الوجبات وكمياتها فقط. هدف اليوم المستقبِل يفضل زي ما هو. الأيام المحمية أو ذات التقسيم المختلف غير متاحة.</p>'+destDays(-1))}
function pasteDay(k,j){if(!canCopy(k,j))return;let p=cp(state.days[k]);p.meals.forEach((a,i)=>{if(j<0||i===j)a.items=day().meals[i].items.map(x=>line(x.id,x.e))});modal('تأكيد النسخ إلى '+W[k],compare(p,state.days[k]),goBtn('confirmCopy()'));window.confirmCopy=()=>transaction(()=>state.days[k]=p,'تم النسخ إلى '+W[k])}
function dayMenu(){modal('خيارات '+W[d],'<div class=grid>'+btn(day().fixed?'فك تثبيت اليوم':'ثبّت اليوم','transaction(()=>day().fixed=!day().fixed)')+btn('نسخ اليوم','copyDay()')+btn('محفظة الحصص','goals()','',day().fixed)+btn('ابدأ من الصفر','clearPlan()','danger',day().fixed)+'</div><p class=notice>كل يوم له محفظة مستقلة. تقدر تنسخ يوم كامل أو تنقل صنف بين وجبات نفس اليوم.</p>')}
function clearPlan(){propose('مسح الأصناف الحرة',p=>{let q=cp(p);q.meals.forEach((a,j)=>a.items=a.items.filter(x=>kept(p,j,x)));return q},'سيتغيّر اليوم المختار فقط وتبقى المثبّتات.')}
function saveRecipe(){modal('حفظ وجبة','<label>اسم الوجبة<input id=rname maxlength=55 value="'+M[m]+' '+W[d]+'"></label>',goBtn('keepRecipe()','أضف للمسودة'))}
function keepRecipe(){let name=$('rname').value.trim();if(!name)return;transaction(()=>state.recipes.push({name,items:meal().items.map(x=>line(x.id,x.e))}),'أُضيفت الوجبة في «وجباتي»')}
function savedMeals(j){m=j;modal('وجباتي',state.recipes.map((r,k)=>'<div class="spread lineitem"><div class=grow><b>'+esc(r.name)+'</b><br><small>'+r.items.map(x=>esc(F[x.id].n)).join('، ')+'</small></div>'+btn('أضف إلى '+M[m],'recipe('+k+')','teal',kept(day(),m)||r.items.some(x=>day().locks.includes(group(x.id))))+'</div>').join('')||'<p>افتح قائمة ••• في أي وجبة واختر «حفظ في وجباتي» لاستدعائها هنا.</p>')}
function recipe(k){propose('إضافة وجبة محفوظة',p=>{let q=cp(p);state.recipes[k].items.forEach(x=>add(q,m,x.id,x.e));return q},'تضاف المكوّنات إلى '+M[m]+' دون حذف الأصناف الحالية.')}
const aliases={"عيش بلدي": "عيش بلدي (خبز بلدي مصري)", "خبز بلدي": "عيش بلدي (خبز بلدي مصري)", "بلدي": "عيش بلدي (خبز بلدي مصري)", "عيش": "عيش بلدي (خبز بلدي مصري)", "بيض": "بيض مسلوق", "بيضه": "بيض مسلوق", "بيضات": "بيض مسلوق", "بيض مسلوق": "بيض مسلوق", "فول": "فول مدمس", "رز": "أرز أبيض", "ارز": "أرز أبيض", "دجاج": "صدر دجاج بدون جلد", "فراخ": "صدر دجاج بدون جلد", "فراخ مشويه": "دجاج مشوي بدون جلد", "لبن قليل الدسم": "حليب قليل الدسم", "حليب قليل الدسم": "حليب قليل الدسم", "مكرونه": "معكرونة مطبوخة", "موز": "موز", "زيت زيتون": "زيت زيتون", "تفاح": "تفاح", "زبادي قليل الدسم": "زبادي سادة قليل الدسم", "جبنه قريش": "جبنة قريش", "خيار": "خيار"}
function parse(text){
let raw=norm(text).replace(/[٠-٩]/g,t=>t.charCodeAt(0)-1632).replace(/٫/g,'.').replace(/\b1\/2\b|½|نصف|نص(?=\s)/g,'0.5').replace(/ربع/g,'0.25').replace(/بيضتين|بيضتان/g,'2 بيض').replace(/كوبايه/g,'كوب').replace(/معالق|ملاعق|معلقه/g,'ملعقة').replace(/جرام|غرام/g,'جم')
return raw.split(/\s*(?:[،,+\n]|\sو)\s*/).filter(Boolean).map(t=>{
let a=t.trim().match(/^(\d+(?:\.\d+)?)\s*(?:(حصص|حصه|جم|رغيف|شريحه|كوب|ملعقة كبيره|ملعقة صغيره|ملعقة|حبه)\s+)?(.+)$/)
if(!a||+a[1]<=0)return {bad:t};let [_,n,u,name]=a;name=name.trim();let id=ids.find(k=>norm(F[k].n)===norm(aliases[name]||name)),f=F[id]
if(!f)return {bad:t};let e
if(u==='حصه'||u==='حصص')e=+n
else if(u==='جم')e=n/f.gpe
else if(!u&&f.n==='بيض مسلوق')e=n/f.upe
else if(u&&(norm(f.us)===norm(u)||u==='ملعقة'&&f.us.startsWith('ملعقة')||u==='حبه'&&f.us.startsWith('حبة')))e=n/f.upe
else if(u&&u.startsWith('ملعقة')&&f.us==='كوب'&&u!=='ملعقة صغيره')e=n/16/f.upe
else return {bad:t}
if(!(e>=.001&&e<=100))return {bad:t}
return {id,e,assume:u==='ملعقة'||f.us==='كوب'&&u?.startsWith('ملعقة')}})}
function typeFood(j){m=j;draw();modal('اكتب مكوّنات '+M[j],'<textarea rows=3 id=phrase placeholder="٢ بيضة ونص رغيف بلدي و٣ ملاعق فول" oninput="parseLive()"></textarea><div class=pills>'+btn('جرّب فطار مصري','sample(0)')+btn('جرّب غداء','sample(1)')+'</div><small>اكتب كمية كل صنف قبله وافصل بفاصلة أو واو. القاموس المحلي محدود. الملعقة غير المحددة تُفهم كبيرة في مثال الفول، والكوب ١٦ ملعقة كبيرة.</small><div id=parsed></div>',goBtn('finishPhrase()','إضافة للوجبة'));window.sample=k=>{$('phrase').value=['٢ بيضة ونص رغيف بلدي و٣ ملاعق فول','٦ ملاعق كبيرة أرز، ١١٠ جم دجاج، ١ كوب خيار'][k];window.parseLive()}
window.parseLive=()=>{let r=parse($('phrase').value),ok=r.length&&!kept(day(),j);$('parsed').innerHTML=r.map(x=>{if(x.bad||day().locks.includes(group(x.id))){ok=false;return '<div class="lineitem danger">'+esc(x.bad||F[x.id].n)+' • راجع الاسم والوحدة أو تثبيت المجموعة</div>'}return '<div class=lineitem><b>'+esc(F[x.id].n)+' • '+fmt(x.e)+' حصة</b><br><small>'+esc(amount(x.id,x.e))+'</small></div>'}).join('')+(ok?summary(nutrition(counts(r)))+'<small>الكميات المعروضة تقريبية. ستُضاف إلى الوجبة الحالية.</small>':'');$('pop').querySelector('.primary').disabled=!ok;return ok?r:null}
window.finishPhrase=()=>{let a=window.parseLive();if(a){let p=cp(day());a.forEach(x=>add(p,j,x.id,x.e));setDay(p,'أُضيفت المكونات وتم تحديث المحفظة')}};window.parseLive()}
function preview(){let p=day(),r=diff(p);modal('معاينة '+W[d],'<h2>ملخص اليوم قبل الحفظ</h2>'+summary(nutrition(used(p)))+(r.some(n=>!near(n,0))||p.meals.some(a=>!a.items.length)?'<div class="notice warn">مسودة • راجع الوجبات الفارغة والفرق عن المحفظة</div>':'<div class=notice>الحصص تطابق الأهداف التجريبية</div>')+p.meals.map((a,j)=>'<div class="card read"><h3>'+M[j]+'　<small>'+times[j]+'</small></h3>'+(a.items.map(x=>'<div class=lineitem><b>'+esc(F[x.id].n)+'</b><br>'+esc(amount(x.id,x.e))+' • '+fmt(x.e)+' حصة</div>').join('')||'فارغة')+'</div>').join('')+'<small>إجماليات اسمية حسب مجموعات زنها، وليست تحليلًا دقيقًا للصنف. راجع الفحص قبل الإرسال من ملف العميل.</small>',btn('رجوع','closeD()')+btn('طباعة / PDF','window.print()','primary'))}
function help(){modal('جرّب التبادل في دقيقة','<ol class=help><li>في الغداء اضغط «بدّل» بجوار الأرز واختر معكرونة ثم النصف. راقب ثبات محفظة النشويات.</li><li>اسحب صنفًا إلى بطاقة وجبة أو اسم وجبة بالأعلى. زر السهم ينقل الكمية كلها أو جزءًا منها. لتكرار التبديل، فعّل اختيار الأسبوع بعد اختيار البديل.</li><li>اضغط اسم المجموعة في المحفظة لتصفية البنك. + يضيف حصة إلى الوجبة النشطة.</li><li>اضغط رقم الحصص لتعديل الوزن أو المقياس. + و− يغيّران نصف حصة.</li><li>ثبّت أي مكوّن بالقفل. جرّب التبديل بين مجموعتين مع التعويض ثم راجع الفروق.</li><li>«كمّل اليوم» يضيف الناقص فقط. «وازن الحصص» يعالج الزيادة أيضًا. التراجع يشمل آخر ٣٥ عملية في الجلسة.</li></ol><div class=notice>السعرات = ٤ × (البروتين + الكارب) + ٩ × الدهون حسب الحصص الاسمية. الأصناف من ملف العميل وقاعدة زنها. التثبيت يخص محرر الحصص فقط. راجع الخطة قبل إرسالها.</div>',btn('ابدأ التجربة','closeD()','primary full'))}
document.addEventListener('keydown',e=>{if(boot.flow&&stage!==3)return;if(e.key==='Escape'&&!$('pop').open){e.preventDefault();if(boot.flow)jump(2);else requestClose();return}if($('pop').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyGo(!e.shiftKey)}})
if(!boot.flow)draw()
