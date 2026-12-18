// 3.16 «مطبخ الورقة» في نظام الحصص: نفس أطباق مطبخ الجرامات (PK من tools/por316/dishes.js) محوّلة لحصص بأصناف نظام الحصص.
// الأعداد صحيحة للأصناف المعدودة (بيضتين، تفاحة)، والطبق بيتضبط تلقائيًا على المتبقي من اليوم، والإضافة بتعدّي على «معاينة التعديل» زي باقي الاستوديو.
// الفيديو (youtube-nocookie) ما بيتحمّلش غير لما الأخصائي يدوس تشغيل.
const PKF={EG:'🇪🇬 مصر',SA:'🇸🇦 السعودية',LB:'🇱🇧 لبنان',SY:'🇸🇾 سوريا',PS:'🇵🇸 فلسطين',JO:'🇯🇴 الأردن',KW:'🇰🇼 الكويت',AE:'🇦🇪 الإمارات',QA:'🇶🇦 قطر',IQ:'🇮🇶 العراق',MA:'🇲🇦 المغرب',TN:'🇹🇳 تونس',DZ:'🇩🇿 الجزائر',LY:'🇱🇾 ليبيا',SD:'🇸🇩 السودان',YE:'🇾🇪 اليمن',OM:'🇴🇲 عُمان',BH:'🇧🇭 البحرين',XX:'🌍 عام'}
const PKT={B:'فطور',L:'غداء',D:'عشاء',S:'سناك'},PKN=9
const PK=PKZ.k.map(a=>{const r=[];for(let i=0;i<a[7].length;i+=2)r.push([PKZ.n[a[7][i]],a[7][i+1]/2]);return {t:a[0],c:a[1],y:a[2],k:a[3],m:a[4],p:a[5],d:a[6],r,f:a[8].length?a[8].map(i=>PKZ.n[i]):null,v:a[9],vc:a[10]}})
let pkIdx=null,pkState={q:'',c:'',all:false,video:false,cheap:false,quick:false,fit:false,page:0},pkList=[],pkCur=null,pkScale=true
function pkIndex(){if(pkIdx)return pkIdx;pkIdx=Object.create(null);F.forEach((f,i)=>{if(f&&pkIdx[f.n]==null)pkIdx[f.n]=i});return pkIdx}
function pkWhole(id){return typeof wholeStep==='function'&&wholeStep(id)===1}
function pkRound(id,e){return pkWhole(id)?Math.max(1,Math.round(e)):Math.max(.5,Math.round(e*2)/2)}
function pkItems(k){const ix=pkIndex(),out=[];for(const [n,e] of k.r){const id=ix[n];if(id==null||!v4Allowed(id))return null;out.push({id,e})}return out}
function pkKcal(items){return nutrition(counts(items))[0]}
// هدف الطبق: المتبقي من اليوم مقسوم على الوجبات الفاضية (الوجبة الحالية منهم)
function pkTarget(j){const p=day(),left=nutrition(diff(p))[0],empty=p.meals.filter((a,k)=>k===j||!a.items.length).length;return Math.max(0,left/Math.max(1,empty))}
function pkFit(items,j){const k=pkKcal(items),t=pkTarget(j);if(!(k>0)||!(t>0))return {items,s:1};const s=Math.min(1.6,Math.max(.5,Math.round(t/k*4)/4));return {items:items.map(x=>({id:x.id,e:pkRound(x.id,x.e*s)})),s}}
function pkTypeOk(k,j){return pkState.all||k.y.includes('BLDS'[types[j]]||'S')}
function pkFilter(j){
 const q=norm(pkState.q||'')
 pkList=PK.map((k,i)=>({k,i,items:pkItems(k)})).filter(o=>o.items&&pkTypeOk(o.k,j)&&(!pkState.c||o.k.c===pkState.c)&&(!pkState.video||o.k.v)&&(!pkState.cheap||o.k.p===1)&&(!pkState.quick||o.k.m<=15)&&
  (!q||q.split(/\s+/).every(w=>norm(o.k.t+' '+(o.k.vc||'')+' '+o.k.r.map(r=>r[0]).join(' ')).includes(w))))
 pkList.forEach(o=>{o.fit=pkFit(o.items,j);o.ok=v4Fits({items:o.fit.items})})
 if(pkState.fit)pkList=pkList.filter(o=>o.ok)
 pkList.sort((a,b)=>Number(b.ok)-Number(a.ok)||Number(!!b.k.v)-Number(!!a.k.v)||a.i-b.i)
}
function pkChip(label,on,fn){return '<button type=button class="pkchip'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="'+fn+'">'+label+'</button>'}
function pkLine(x){return '<li><span>'+esc(F[x.id].n)+'</span><b>'+esc(amount(x.id,x.e))+'</b></li>'}
function pkCard(o,n){const k=o.k,it=pkScale?o.fit.items:o.items
 return '<article class=pkcard>'+(k.v?'<button type=button class=pkcover onclick="pkOpen('+n+',1)" aria-label="فيديو '+esc(k.t)+'">'+pkThumb(k)+'<span>▶</span></button>':'')+'<div class=pkmeta><span>'+esc(PKF[k.c]||k.c)+' · '+esc(k.k)+'</span><span>'+k.m+' دقيقة</span></div><h3>'+esc(k.t)+'</h3>'+
 '<ul class=pklines>'+it.slice(0,4).map(pkLine).join('')+(it.length>4?'<li class=pkmore>+ '+(it.length-4)+' مكوّن</li>':'')+'</ul>'+
 '<div class=pkfoot><span class="pkfit'+(o.ok?' ok':'')+'">'+(o.ok?'يناسب المتبقي':'راجع الفرق')+' · '+fmt(round(pkKcal(it)))+' سعرة</span><span class=buttons>'+(k.v?btn('▶ فيديو','pkOpen('+n+',1)','pkplay',false,'شاهد طريقة '+k.t):'')+btn('افتح الطبق','pkOpen('+n+')','primary')+'</span></div></article>'}
function pkDraw(j){
 pkFilter(j);const total=pkList.length,pages=Math.max(1,Math.ceil(total/PKN));pkState.page=Math.min(pkState.page,pages-1)
 const view=pkList.slice(pkState.page*PKN,pkState.page*PKN+PKN)
 $('pkres').innerHTML='<div class="spread pkcount"><b>'+total+' طبق'+(pkState.all?'':' لـ'+esc(PKT['BLDS'[types[j]]]||'الوجبة'))+'</b><span class=buttons>'+btn('السابق','pkPage(-1)','',pkState.page<=0)+'<small>'+(total?pkState.page+1:0)+' / '+pages+'</small>'+btn('التالي','pkPage(1)','',pkState.page>=pages-1)+'</span></div>'+
  (view.length?'<div class=pkgrid>'+view.map((o,i)=>pkCard(o,pkState.page*PKN+i)).join('')+'</div>':'<p class=notice>لا يوجد طبق مطابق للفلاتر والاستبعادات. امسح الفلاتر أو غيّر البحث.</p>')
 $('pkchips').innerHTML=pkChips()
}
function pkChips(){const cs=Array.from(new Set(PK.map(k=>k.c))).filter(c=>PKF[c]).sort((a,b)=>a==='EG'?-1:b==='EG'?1:0)
 return '<div class=pkrow>'+pkChip(pkState.all?'كل الوجبات':'الوجبة دي بس',!pkState.all,'pkSet(\'all\')')+pkChip('▶ بالفيديو',pkState.video,'pkSet(\'video\')')+pkChip('اقتصادي',pkState.cheap,'pkSet(\'cheap\')')+pkChip('حتى ١٥ دقيقة',pkState.quick,'pkSet(\'quick\')')+pkChip('يناسب المتبقي',pkState.fit,'pkSet(\'fit\')')+pkChip(pkScale?'مضبوط على المتبقي':'كمية الطبق الأصلية',pkScale,'pkScaleT()')+'</div>'+
 '<div class="pkrow pkflags">'+pkChip('كل البلاد',!pkState.c,'pkCountry(\'\')')+cs.map(c=>pkChip(PKF[c],pkState.c===c,'pkCountry(\''+c+'\')')).join('')+'</div>'}
function pkSet(k){pkState[k]=!pkState[k];pkState.page=0;pkDraw(m)}
function pkScaleT(){pkScale=!pkScale;pkDraw(m)}
function pkCountry(c){pkState.c=c;pkState.page=0;pkDraw(m)}
function pkPage(n){pkState.page+=n;pkDraw(m);$('pkres').scrollIntoView({block:'start'})}
function pkSearch(v){pkState.q=v;pkState.page=0;pkDraw(m)}
function pkKitchen(j){
 m=j;pkIdx=null
 if(ziProtected(day(),j))return msg('الوجبة مُسمّاة أو مثبّتة. فك التثبيت الأول.')
 modal('مطبخ الورقة • '+esc(M[j]),'<div class=pkhero><div><small>'+esc(W[d]||'')+' · الإضافة إلى</small><h2>'+esc(M[j])+'</h2><p>نفس أطباق مطبخ الجرامات، محسوبة بالحصص وبأعداد صحيحة.</p></div><div class=pkleft>'+v4Left()+'</div></div>'+
  '<div class=pksearch><input id=pkq placeholder="الطبق أو المكوّن أو القناة…" value="'+esc(pkState.q)+'" oninput="pkSearch(this.value)" aria-label="ابحث في المطبخ"></div><div id=pkchips></div><div id=pkres></div>')
 $('pop').classList.add('pkwide');pkDraw(j)
}
function pkOpen(n,play){
 const o=pkList[n];if(!o)return;pkCur=o;const k=o.k,it=pkScale?o.fit.items:o.items
 const mismatch=(()=>{const q=cp(day());it.forEach(x=>add(q,m,x.id,x.e));return diff(q).map((x,g)=>x<-.00001?G[g]+' +'+fmt(-x):'').filter(Boolean)})()
 modal(esc(k.t),'<div class=pkmeta><span>'+esc(PKF[k.c]||k.c)+' · '+esc(k.k)+' · '+k.m+' دقيقة'+(k.p===1?' · اقتصادي':'')+'</span>'+(pkScale&&o.fit.s!==1?'<span class=pkscale>مضبوط على المتبقي ×'+o.fit.s+'</span>':'')+'</div>'+
  '<div class=pkdish><div class=pkside>'+(k.v?'<div class=pkvideo id=pkvideo>'+'<button type=button class=pkposter onclick="pkPlay()" aria-label="شاهد طريقة '+esc(k.t)+'">'+pkThumb(k,'hq')+'<span>▶</span><b>شاهد الطريقة</b><small>'+esc(k.vc||'يوتيوب')+'</small></button>'+'</div>':'')+
  '<h3>الطريقة</h3><p>'+esc(k.d)+'</p></div><div class=pkmain><h3>المكوّنات بالحصص</h3><ul class="pklines big">'+it.map(pkLine).join('')+'</ul>'+(k.f?'<p class=pkfree>+ حسب الرغبة بدون حساب حصص: '+esc(k.f.join('، '))+'</p>':'')+
  summary(nutrition(counts(it)))+(mismatch.length?'<p class="notice warn">تجاوز المحفظة · '+mismatch.join('، ')+'</p>':'')+'</div></div>',
  btn('رجوع للمطبخ','pkKitchen(m)')+'<span class=buttons>'+btn('استبدل محتوى الوجبة','pkUse(1)','',!day().meals[m].items.length)+btn('أضف إلى '+esc(M[m]),'pkUse(0)','primary')+'</span>')
 $('pop').classList.add('pkwide');if(play&&k.v)pkPlay()
}
// 3.17: صورة الفيديو من يوتيوب (زي مطبخ الجرامات)، والتشغيل في نافذة الصفحة نفسها لأن الإطار المقفول بيمنع مشغل يوتيوب
function pkThumb(k,q){return /^[-_a-zA-Z0-9]{11}$/.test(k.v||'')?'<img class=pkthumb loading=lazy decoding=async referrerpolicy=no-referrer alt="" src="https://i.ytimg.com/vi/'+k.v+'/'+(q||'mq')+'default.jpg" onerror="this.remove()">':''}
function pkPlay(){if(pkCur&&pkCur.k.v)parent.postMessage({event:'zen-ex-video',v:pkCur.k.v,t:pkCur.k.t},'*')}
function pkUse(replace){
 const o=pkCur;if(!o)return;const k=o.k,it=pkScale?o.fit.items:o.items,j=m
 ziPreview(esc(k.t),p=>{
  const a=p.meals[j];if(replace)a.items=a.items.filter(x=>kept(p,j,x))
  const empty=!a.items.length;it.forEach(x=>add(p,j,x.id,x.e))
  if(empty){a.dish=k.t;a.named=true;a.link=v4Sig(a)}
 })
}
const pkCloseD=closeD
closeD=function(){$('pop').classList.remove('pkwide');pkCloseD()}
const pkCard0=mealCard
mealCard=function(j){const h=pkCard0(j),i=h.indexOf('<div class=zhcta>'),e=i<0?-1:h.indexOf('</div>',i);if(e<0)return h;return h.slice(0,e)+btn(ico('dish')+' مطبخ الورقة','pkKitchen('+j+')','pkopen',ziProtected(day(),j),'أطباق مطبخ الورقة بالحصص')+h.slice(e)}      // آخر زر في الصف (بعد «أكمل وجبتي» و«أطباق تناسب المتبقي»)
;(function(){const s=document.createElement('style');s.textContent=
'#pop.pkwide{width:min(1060px,96vw);max-width:none}'+
'.pkhero{display:flex;gap:16px;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;background:linear-gradient(135deg,#0c3b34,#115a4d);color:#fff;border-radius:22px;padding:18px 20px;margin-bottom:12px}'+
'.pkhero h2{margin:2px 0 4px;font-size:26px;color:#fff}.pkhero p{margin:0;opacity:.82;font-size:13px}.pkhero small{opacity:.78}.pkhero .v4left{color:#d9f6ea!important;margin:0}'+
'.pksearch input{width:100%;font-size:15px;padding:12px 14px;border-radius:14px;border:1px solid #dbe6e3;background:#f7faf9}'+
'.pkrow{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.pkflags{margin-top:6px}'+
'.pkchip{border:1px solid #dbe6e3;background:#fff;color:#20413b;border-radius:999px;padding:6px 12px;font-size:13px;min-height:32px}.pkchip.on{background:#0f5a4c;color:#fff;border-color:#0f5a4c}'+
'.pkcount{margin:14px 0 8px}.pkcount small{color:#61736f;padding:0 6px}'+
'.pkgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}'+
'.pkcard{display:flex;flex-direction:column;gap:8px;border:1px solid #e4ecea;border-radius:18px;padding:14px;background:#fff;box-shadow:0 1px 2px #0b2a2408,0 8px 24px #0b2a240a}'+
'.pkcard h3{margin:0;font-size:18px;color:#12322c}.pkmeta{display:flex;justify-content:space-between;gap:8px;color:#61736f;font-size:12px}'+
'.pklines{list-style:none;margin:0;padding:0;display:grid;gap:4px}.pklines li{display:flex;justify-content:space-between;gap:10px;font-size:13px;border-bottom:1px dashed #edf2f1;padding:3px 0}.pklines li b{font-weight:600;color:#0f5a4c;text-align:left}'+
'.pklines.big li{font-size:15px;padding:7px 0}.pkmore{color:#61736f;justify-content:flex-start!important}'+
'.pkfoot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.pkfit{font-size:12px;color:#9a5b12;background:#fff4e5;border-radius:999px;padding:4px 10px}.pkfit.ok{color:#0f6b4f;background:#e3f6ee}'+
'.pkplay{color:#b42318!important}.pkscale{background:#e3f6ee;color:#0f6b4f;border-radius:999px;padding:2px 10px}.pkfree{color:#61736f;font-size:13px}'+
'.pkvideo{margin:10px 0;border-radius:18px;overflow:hidden;background:#0c1f1b;aspect-ratio:16/9}.pkvideo iframe{width:100%;height:100%;border:0;display:block}'+
'.pkdish{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:22px;align-items:start}.pkside h3,.pkmain h3{margin:12px 0 6px}'+
'#pop .pkposter{width:100%!important;height:100%!important;border:0!important;border-radius:0!important;background:radial-gradient(circle at 30% 20%,#1d6b5c,#0c1f1b)!important;color:#fff!important;box-shadow:none!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer}'+
'#pop .pkposter{position:relative;overflow:hidden}#pop .pkposter>*{position:relative;z-index:1}#pop .pkposter>.pkthumb,.pkcover>.pkthumb{position:absolute!important;inset:0;z-index:0;width:100%;height:100%;object-fit:cover}#pop .pkposter:has(.pkthumb)::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0000 35%,#000a);z-index:0}#pop .pkposter b,#pop .pkposter small{text-shadow:0 1px 6px #000c}'+
'#pop .pkcover{position:relative;display:block;width:calc(100% + 0px)!important;aspect-ratio:16/9;margin:0 0 10px!important;padding:0!important;border:0!important;border-radius:14px!important;overflow:hidden;background:radial-gradient(circle at 30% 20%,#1d6b5c,#0c1f1b)!important;cursor:pointer;box-shadow:none!important}#pop .pkcover>span{position:absolute;inset:0;margin:auto;width:46px;height:46px;border-radius:50%;background:#fffffff0;color:#b42318;display:grid;place-items:center;font-size:18px;box-shadow:0 6px 20px #0006}'+
'#pop .pkposter b{color:#fff}#pop .pkposter span{width:64px;height:64px;border-radius:50%;background:#fff;color:#b42318;display:grid;place-items:center;font-size:26px;box-shadow:0 8px 30px #0006}.pkposter small{opacity:.75}'+
'.pkopen{border-color:#0f5a4c!important;color:#0f5a4c!important}'+
'@media(max-width:820px){.pkdish{grid-template-columns:1fr}.pkmain{order:-1}}@media(max-width:600px){#pop.pkwide{width:100vw}.pkrow{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:-4px;padding:2px 4px}.pkrow::-webkit-scrollbar{display:none}.pkchip{white-space:nowrap;flex:none}.pkhero h2{font-size:22px}.pkgrid{grid-template-columns:1fr}.pkfoot .buttons{width:100%;justify-content:flex-end}}'
document.head.appendChild(s)})()
// الاستوديو بيرسم أول مرة قبل تحميل الموديول ده: نعيد الرسم مرة علشان زر «مطبخ الورقة» يظهر من أول فتح
try{if(typeof state!=='undefined'&&state&&state.days&&state.days.length&&document.getElementById('main')&&document.getElementById('main').innerHTML)draw()}catch(e){}
