;
// Shared by the offline preview and the sandboxed production editor.
const v4Demo=!!boot.flow
ids.forEach(i=>F[i].search=exchangeSearch(F[i]).join(" "))
const v4Allowed=id=>!!F[id]&&(!v4Demo||allowed3[id])
const v4Slots=()=>day().slots||boot.week[d].slots
const v4Sig=a=>JSON.stringify(a.items.map(x=>[x.id,x.e]))
const v4OldMap=slotMap,v4Card=mealCard,v4Hero=hero,v4Match=match
slotMap=function(){
 if(v4Demo||!day().slots)v4OldMap()
 if(!v4Demo&&day().slots){
   if(m>=day().slots.length)m=0
   M.splice(0,M.length,...day().slots.map(s=>esc(s.name)))
   times.splice(0,times.length,...day().slots.map(s=>esc(s.time)))
   types.splice(0,types.length,...day().slots.map(s=>['B','L','D','S'].indexOf(s.type)))
 }
 day().meals.forEach((a,j)=>{if(a.title)M[j]=esc(a.title)})
}
function v4G(g){return g<10?String(+g.toFixed(1)):String(Math.round(g))}      // 3.16: الجرامات بأرقام نضيفة (16 جم مش 16.13)
function v4Frac(x){const w=Math.floor(x+1e-9),r=x-w,t=Math.abs(r-.25)<.01?'¼':Math.abs(r-.5)<.01?'½':Math.abs(r-.75)<.01?'¾':r>1e-6?String(+r.toFixed(2)).slice(1):'';return t&&t[0]==='.'?String(+x.toFixed(2)):(w?String(w):'')+t}      // 3.16: ½ رغيف و1½ كوب بدل 0.5 و1.5
amount=function(id,e){
 const f=F[id],q=f.upe*e
 if(typeof FE!=='undefined'&&FE&&FE.W4&&FE.qty4){      // مراجعة Wave4: نفس الكمية الفعلية اللي توصل العميل والطباعة (لا تقريب صامت)
  const r=FE.qty4(f,e),gr=v4G(r.grams)+' جم'+(f.cooked&&f.cooked!=='جاهز'?' '+f.cooked:'')
  if(r.unit==='جم'||r.unit==='مل'||r.hh==null)return gr
  const u=r.hu===r.unit?(r.hh>=3&&r.hh<=10?f.up||f.us:f.us):r.hu
  return (r.need?'يحتاج تأكيد: ':r.approx?'حوالي ':'')+v4Frac(r.hh)+' '+u+' · '+gr
 }
 if(f.st===1&&f.us!=='جم'&&!/ملعقة|كوب/.test(f.us)&&f.upe>0){      // 3.16: حبة/بيضة/شريحة بعدد صحيح دايمًا، والجرامات من العدد نفسه
  const n=Math.max(1,Math.round(q+1e-9)),gn=f.gpe*n/f.upe
  return (Math.abs(n-q)>.01?'حوالي ':'')+n+' '+(n>=3&&n<=10?f.up||f.us:f.us)+' · '+v4G(gn)+' جم'+(f.cooked&&f.cooked!=='جاهز'?' '+f.cooked:'')
 }
 const g=f.gpe*e,value=Math.round(q)||1,whole=Math.abs(q-value)<=.100001
 const units=whole?value:Math.round(q*4)/4
 const u=units>=3&&units<=10?f.up||f.us:f.us
 const scale=units>0&&Math.abs(units-q)<=q*.08&&f.us!=='جم'
 return (scale?(Math.abs(units-q)>1e-6?'حوالي ':'')+v4Frac(units)+' '+u+' · ':'')+(g<.01?'أقل من 0.01':v4G(g))+' جم'+(f.cooked&&f.cooked!=='جاهز'?' '+f.cooked:'')
}
match=function(id,q){return v4Match(id,q)||norm(q).split(/\s+/).every(x=>norm((F[id].search||'')+' '+F[id].n).includes(x))}
if(typeof FE!=='undefined'&&FE&&FE.W4){const m0=match;match=function(id,q){const P=w4Parse(q),t=P.terms.join(' ');return !t||m0(id,t)||P.terms.every(x=>W4N([F[id].n,F[id].dn||'',F[id].search||''].concat(exchangeSearch(F[id])).join(' ')).includes(x))}}      // مراجعة Wave4: أرقام عربية وى/ي وكلمات الهدف لا تمنع المطابقة
function v4Mode(){
 if(!v4Demo&&day().slots&&day().openPlan)return msg('احفظ الأسبوع قبل تغيير النمط')
 if(v4Demo)return selectMode(!day().openPlan)
 transaction(()=>day().openPlan=!day().openPlan)
}
hero=function(){
 let p=day()
 return v4Hero()+'<section class="card" style="margin:12px 0;padding:14px;background:linear-gradient(120deg,#e2f7ef,#fff)"><div class=spread><b>'+ (p.openPlan?'توزيع حر • المحفظة لليوم كله':'توزيع محدّد')+'</b><div class=buttons>'+
 (p.openPlan?btn('عدد الوجبات','v4Count()','',p.fixed)+btn('جدول التوزيع',v4Demo?'jump(2)':'v4Table()','primary'):'')+btn(p.openPlan?'التوزيع المحدّد':'توزيع حر','v4Mode()','',p.fixed)+btn('محفظة اليوم',v4Demo?'jump(2)':'goals()','',p.fixed)+btn('تفريغ غير المثبّت','clearPlan()','',p.fixed)+btn('عرض اليوم للعميل','v4Client()')+'</div></div>'+
 (p.openPlan?'<small>اختر الوجبة وأضف أصنافها مباشرة. كل اختيار يخصم من المتبقي لليوم. يستلم العميل الكميات المعتمدة فقط.</small>':'')+'</section>'+zhBar()
}
mealCard=function(j){
 let a=day().meals[j],off=kept(day(),j),dish=a.dish&&(!a.link||a.link===v4Sig(a))?esc(a.dish):''
 return v4Card(j).replace('<div class=mealbottom>',zhState(j)+'<div class=zhcta>'+btn(ico('wand')+' أكمل وجبتي','zhComplete('+j+')','primary',ziProtected(day(),j))+btn(ico('dish')+' أطباق تناسب المتبقي','zhMeals('+j+')','',ziProtected(day(),j))+'</div><div class=mealbottom>').replace('</section>','<div style="padding:10px 14px;border-top:1px solid #edf2f1">'+(dish&&/^data:image\/(webp|jpeg|png);base64,/.test(a.image||'')?'<img style="width:74px;border-radius:12px" alt="صورة مقترحة" src="'+esc(a.image)+'">':'')+(dish?'<b>'+dish+'</b>':'')+'<div class=buttons>'+btn('أكمل وبدّل','ziMeal('+j+')')+btn('تعديل الاسم','v4Rename('+j+')','',off)+btn('بنك الوجبات','v4Pick('+j+')','',off)+btn('✦ مساعد زنها','v4Ask('+j+')','',off)+'</div>'+(day().openPlan?v4Left():'')+'</div></section>')
}
// 2.93: في التوزيع الحر المرجع الوحيد محفظة اليوم: لا هدف لكل وجبة، والمتبقي من إجمالي اليوم
function v4Left(){let p=day(),t=nutrition(p.goal),u=nutrition(used(p)),r=t.map((v,i)=>v-u[i])
 return '<small class=v4left style="display:block;margin-top:6px;color:#4b6360">المتبقي من اليوم: '+round(r[0])+' سعرة　 بروتين '+fmt(r[2])+'　 كارب '+fmt(r[1])+'　 دهون '+fmt(r[3])+' جم</small>'}
function v4Rename(j){
 if(kept(day(),j))return
 let a=day().meals[j]
 modal('تعديل أسماء الوجبة','<label>موعد الوجبة<input id=v4name maxlength=50 value="'+M[j]+'"></label><label>اسم الطبق<input id=v4dish maxlength=80 value="'+esc(a.dish||'')+'"></label>',btn('حفظ','v4NameSave('+j+')','primary'))
}
function v4NameSave(j){
 let title=$('v4name').value.trim(),dish=$('v4dish').value.trim()
 if(!title||/[<>]/.test(title+dish)||kept(day(),j))return msg('راجع اسم الوجبة')
 transaction(()=>{let a=day().meals[j];if(v4Demo)day().slots[j].name=title;else a.title=title
 a.dish=dish;a.named=true;delete a.link;delete a.photo;delete a.image})
}
function v4Client(){
 let p=day()
 if(p.meals.some(a=>!a.items.length))return msg('أكمل الوجبات الفارغة أولًا')
 const html='<h1>'+W[d]+'</h1>'+p.meals.map((a,j)=>'<section><h2>'+M[j]+'　'+times[j]+'</h2><b>'+esc(!a.link||a.link===v4Sig(a)?a.dish||'':'')+'</b>'+a.items.map(x=>'<p>'+esc(F[x.id].n)+'　'+esc(amount(x.id,x.e))+'</p>').join('')+'</section>').join('')
 modal('معاينة يوم واحد',html,v4Demo?btn('تنزيل اليوم','v4Download()','primary'):'<small>راجع الأسبوع واحفظه قبل الإرسال من ملف العميل.</small>')
 window.v4Download=()=>{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><meta name=viewport content="width=device-width"><style>body{font:18px/1.8 system-ui;color:#142541;max-width:700px;margin:auto;padding:4%}section{border-bottom:1px solid #ddd;break-inside:avoid}h2{color:#007965}</style>'+html],{type:'text/html'}));a.download='Zenha-Day-'+(d+1)+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
}
let v4List=[],v4Request=null,v4Sequence=0
function v4Fits(b){
 let a=counts(b.items),r=diff(day())
 return a.every((v,g)=>!v||(!day().locks.includes(g)&&v<=r[g]+1e-6))
}
function v4Pick(j){
 m=j;draw()
 v4List=(boot.bank||[]).filter(b=>b.items.every(x=>v4Allowed(x.id))).sort((a,b)=>Number(v4Fits(b))-Number(v4Fits(a))||Number(b.types[types[m]])-Number(a.types[types[m]]))
 modal('بنك الوجبات • '+M[j],'<input id=v4query placeholder="ابحث بالاسم أو المكوّن" oninput="v4Filter(this.value)"><div id=v4matches></div>')
 v4Filter('')
}
function v4Filter(q){
 $('v4matches').innerHTML=v4List.map((b,i)=>norm(b.name+' '+b.items.map(x=>F[x.id].n).join(' ')).includes(norm(q))?'<div class="spread lineitem"><b>'+esc(b.name)+'</b>'+btn(v4Fits(b)?'يناسب المتبقي':'راجع الفرق','v4Preview('+i+')')+'</div>':'').join('')||'لا توجد وجبة مطابقة'
}
function v4Preview(i){
 let b=v4List[i],q=cp(day())
 if(!b||!b.items.every(x=>v4Allowed(x.id)&&add(q,m,x.id,x.e)))return msg('راجع المجموعات المثبتة')
 let mismatch=diff(q).map((x,g)=>x<-.00001?G[g]+' +'+fmt(-x):'').filter(Boolean)
 modal(esc(b.name),b.items.map(x=>'<div class="spread lineitem">'+esc(F[x.id].n)+'<b>'+esc(amount(x.id,x.e))+'</b></div>').join('')+summary(nutrition(used(q)),nutrition(used(day())))+
 (mismatch.length?'<p class="notice warn">تجاوز المحفظة • '+mismatch.join('، ')+'</p>':'')+'<div id=v4photo></div>',
 (b.token?btn('إنشاء صورة','v4Picture('+i+')'):'')+btn('إضافة إلى '+M[m],'v4Apply('+i+')','primary',!!b.token&&!!mismatch.length))
}
function v4Apply(i){
 let b=v4List[i],p=cp(day()),a=p.meals[m],empty=!a.items.length
 if(!b||b.token&&!v4Fits(b)||!b.items.every(x=>v4Allowed(x.id)&&add(p,m,x.id,x.e)))return
 if(empty){a.dish=b.name;a.named=true;a.link=v4Sig(a);a.photo=b.token||0;a.image=b.image||''}
 transaction(()=>state.days[d]=p,'أُضيفت المكوّنات')
}
function v4Ask(j){
 m=j;draw()
 if(!boot.ai)return modal('مساعد زنها','المساعد بالصور يحتاج اتصالًا بحساب زنها. يمكنك استخدام البنك المحلي الآن.',btn('فتح البنك','v4Pick('+j+')','primary'))
 const hints=ziRecipeHints()
 modal('اقتراح وصفة',(hints.length?'<p>اختيارات من البنك تناسب الرصيد وتراعي المفضلات</p><div class=buttons>'+hints.map((b,i)=>btn(esc(b.name),'ziHint('+i+')')).join('')+'</div>':'')+'<label>اسم طبق فقط من غير بيانات العميل<input id=v4ask maxlength=80></label><p>يرسل اسم الطبق للمساعد. تتم مطابقة المكونات مع المتبقي محليًا قبل الإضافة.</p>',btn('اقتراح','v4Send()','primary'))
}
function v4Send(){
 let dish=$('v4ask').value.trim();if(!dish)return
 v4Request={token:++v4Sequence,d,m,p:JSON.stringify(day())}
 parent.postMessage({event:'zen-v4-ai',dish,token:v4Sequence},'*')
 modal('مساعد زنها','<span data-zi-wait>جاري مطابقة المكوّنات…</span>')
}
function v4Picture(i){
 v4Request={token:++v4Sequence,d,m,i,expected:v4List[i].token,p:JSON.stringify(day())}
 parent.postMessage({event:'zen-v4-ai',photo:v4List[i].token,token:v4Sequence},'*')
 $('v4photo').textContent='جاري إعداد الصورة…'
}
window.addEventListener('message',e=>{
 let r=v4Request,x=e.data
 if(!r||e.source!==parent||x?.event!=='zen-v4-response'||x.token!==r.token)return
 v4Request=null
 if(d!==r.d||m!==r.m||r.p!==JSON.stringify(day())||!$('pop').open)return
 if(r.expected!=null){
  if(v4List[r.i]?.token!==r.expected||!$('v4photo'))return
  if(x.error){$('v4photo').textContent=x.error;return}
 }else if(!$('pop').querySelector?.('[data-zi-wait]'))return
 if(x.error)return modal('مساعد زنها',esc(x.error),btn('البنك المحلي','v4Pick(m)'))
 if(x.image){if(v4List[r.i]?.token!==r.expected)return;if(v4List[r.i])v4List[r.i].image=x.image;if($('v4photo'))$('v4photo').innerHTML='<img style="max-width:100%" alt="معاينة مقترحة" src="'+esc(x.image)+'">';return}
 if(!x.items.every(t=>v4Allowed(t.id)))return
 if(!v4Fits(x))return modal('الوصفة تتجاوز المتبقي','<p>جرّب طبقًا آخر أو راجع المتبقي قبل طلب صورة.</p>'+x.items.map(t=>esc(F[t.id].n)+' • '+esc(amount(t.id,t.e))).join('<br>'),btn('اقتراح آخر','v4Ask(m)'))
 v4List=[x];v4Preview(0)
})
// 2.94. Suggestion settings are scoped to this editor session.
const zhPairs=new Map()
for(const b of boot.bank||[])if(!b.review)for(const x of b.items){
 if(!zhPairs.has(x.id))zhPairs.set(x.id,new Set())
 b.items.forEach(y=>{if(y.id!==x.id)zhPairs.get(x.id).add(y.id)})
}
let zhPrefs={region:'both',budget:0,speed:false}
const zhRegional={
 eg:/بلدي|فينو|فول مدمس|قريش|دمياطي|رومي مصري|بلطي|طعمية|ملوخية|كشري|فريك/,
 sa:/كبسة|بسمتي|حاشي|تميس|جريش|كنعد|صامولي|هامور|تمر|بُر/,
 lev:/شراك|لبنة|حمص|برغل|فتوش|فلافل|تبولة|عكاوي|سماق|طحينة|حلوم|زعتر/
}
function zhTaste(id){
 const f=F[id],r=zhPrefs.region
 let score=r==='both'?0:zhRegional[r]?.test(f.n)?7:r!=='lev'&&f.region===r?4:0
 if(zhPrefs.budget&&f.cost>0)score+=4*(2-f.cost)
 if(zhPrefs.speed&&f.prep!=null)score+=2*(1-f.prep)
 return score
}
function zhSettings(){
 modal('ذوق العميل والميزانية','<p>ترتيب الاقتراحات في الجلسة الحالية. الأصناف المستبعدة تظل خارج الاختيارات.</p><label>المطبخ المفضّل<select id=zhRegion>'+Object.entries({both:'متنوّع',eg:'مصري',sa:'خليجي',lev:'شامي'}).map(([key,t])=>'<option value="'+key+'" '+(zhPrefs.region===key?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label><input type=checkbox id=zhBudget '+(zhPrefs.budget?'checked':'')+'> قدّم الأصناف الاقتصادية</label><label><input type=checkbox id=zhSpeed '+(zhPrefs.speed?'checked':'')+'> قدّم الأصناف الأسرع تحضيرًا</label><small>التكلفة والوقت تقديرات نسبية من البنك. المطبخ يعتمد على وسوم البنك وأسماء الأطعمة.</small>',goBtn('zhSavePrefs()','تحديث الاقتراحات'))
}
function zhSavePrefs(){
 zhPrefs={region:$('zhRegion').value,budget:Number($('zhBudget').checked),speed:$('zhSpeed').checked}
 closeD();draw();msg('تم ترتيب الاقتراحات. لم تتغير الخطة.')
}
function zhBar(){
 return '<nav class=zhbar aria-label="أدوات التخطيط"><b>'+ico('wand')+' مساعد الأسبوع</b>'+
 btn(ico('wallet')+' وازن يومي',"ziPreview('وازن يومي',ziBalance)",'',day().fixed)+
 btn(ico('swap')+' نوّع الأسبوع',"ziPreview('تنويع الأسبوع',ziVariety,true)")+
 btn(ico('write')+' بسّط المقادير',"ziPreview('تبسيط المقادير',ziSimplify)",'',day().fixed)+
 btn(ico('star')+' '+({eg:'مصري',sa:'خليجي',lev:'شامي',both:'الذوق والميزانية'}[zhPrefs.region])+(zhPrefs.budget?' · اقتصادي':''),'zhSettings()','zhprefs')+'</nav>'
}
function zhState(j){
 const a=day().meals[j],n=ziNotes(a.items)
 const off=a.items.filter(x=>F[x.id].m&&!F[x.id].m[types[j]]).map(x=>F[x.id].n)
 if(off.length)n.push('توقيت غير معتاد لـ '+off.join('، '))
 const spike=a.items.filter(x=>F[x.id].mx&&F[x.id].upe*x.e>F[x.id].mx+.0001)
 if(spike.length)n.push('راجع مقدار '+spike.map(x=>F[x.id].n).join('، ')+' مقارنة بحجم الوحدة المسجّل.')
 if(a.items.length&&!a.items.some(x=>group(x.id)!==11&&group(x.id)!==12))n.push('الموجود إضافات فقط. راجع مكوّنات الوجبة.')
 return '<div class="zhstate '+(n.length?'zhwarn':'')+'" aria-live=polite><b>'+(n.length?'راجع التجانس':a.items.length?'✓ التجانس':'وجبة فارغة')+'</b> '+(n.length?n.map(esc).join(' • '):a.items.length?'لا ملاحظات من الفحص المبدئي':'اختر طبقًا من المتبقي أو ابدأ بصنف.')+'</div>'
}
function zhComplete(j){
 if(ziProtected(day(),j))return msg('الطبق مُسمّى أو مثبّت. استخدم التعديل اليدوي.')
 ziPreview('أكمل '+M[j],p=>ziComplete(p,j))
}
function zhPicks(j){
 const a=day().meals[j]
 if(ziProtected(day(),j))return []
 return (boot.bank||[]).filter(b=>!b.review&&b.types[types[j]]&&b.items.length>=2&&b.items.every(x=>v4Allowed(x.id)))
 .map(b=>{
  const items=b.items.filter(x=>!a.items.some(y=>x.id===y.id))
  const shared=b.items.length-items.length
  const score=shared*6+b.items.reduce((s,x)=>s+zhTaste(x.id)+(state.fav.includes(x.id)?6:0),0)/b.items.length
  return {name:b.name,items,score,shared}
 }).filter(b=>b.items.length&&(!a.items.length||b.shared)&&v4Fits(b)&&
  b.items.every(x=>b.items.filter(t=>x.id===t.id).reduce((s,t)=>s+t.e,0)<=ziCapacity(x.id,a.items)+1e-6)&&
  ziNotes(a.items.concat(b.items)).length<=ziNotes(a.items).length)
 .sort((a,b)=>b.score-a.score).slice(0,6)
}
function zhMeals(j){
 const options=zhPicks(j)
 const rows=options.map((b,i)=>'<div class="lineitem"><b>'+esc(b.name)+'</b><p>'+b.items.map(x=>esc(F[x.id].n)+' · '+esc(amount(x.id,x.e))).join('، ')+'</p>'+btn('معاينة الإضافة · '+fmt(nutrition(counts(b.items))[0])+' سعرة','zhUse('+i+')','primary')+'</div>').join('')
 modal('أطباق تناسب المتبقي • '+M[j],v4Left()+(day().meals[j].items.length?'<p>نحتفظ بالموجود ونقترح المكوّنات الناقصة فقط، من غير تعديل كمياته.</p>':'')+(rows||'<p>لا يوجد طبق كامل مناسب للرصيد والقيود. جرّب إضافة صنف منفرد.</p>'),btn('إضافة صنف','addTo('+j+')'))
 const key=JSON.stringify(day()),di=d
 window.zhUse=i=>{
  const b=options[i]
  if(!b||di!==d||JSON.stringify(day())!==key||!v4Fits(b))return msg('أعد فتح الاقتراحات بعد تعديل اليوم.')
  ziPreview(esc(b.name),p=>{
   const a=p.meals[j],empty=!a.items.length
   b.items.forEach(x=>add(p,j,x.id,x.e))
   if(empty){a.dish=b.name;a.link=v4Sig(a);a.named=true}
  })
 }
}
const zhBaseRow=rowFood
rowFood=function(j,x,i){
 const normal=zhBaseRow(j,x,i)
 if(kept(day(),j,x)||ziProtected(day(),j))return normal
 const a=day().meals[j],rest=a.items.filter(y=>y!==x)
 const quick=ziChoices(day(),j,group(x.id),types[j],new Map(),x.id).filter(id=>!rest.some(y=>y.id===id)&&ziCapacity(id,rest)>=x.e&&ziNotes(rest.concat(line(id,x.e))).length<=ziNotes(a.items).length).slice(0,2)
 const shortcuts=quick.map(id=>btn(esc(F[id].n),'ziSwap('+j+','+i+','+id+')','',false,'بدّل '+F[x.id].n+' بـ '+F[id].n)).join('')
 return normal+'<div class=zhquick>'+(shortcuts?'<small>بديل سريع</small>'+shortcuts:'')+btn(ico('move')+' نقل','move('+j+','+i+')','zhhandle',false,'انقل '+F[x.id].n+' بالسحب أو الضغط').replace('<button ','<button data-zh-from="'+j+','+i+'" ')+'</div>'
}
function zhTouch(){
 let gesture=null
 const clear=()=>{if(!gesture)return;gesture.target?.classList.remove('zhdrop');gesture.el.classList.remove('zhmoving');gesture=null}
 document.addEventListener('pointerdown',e=>{
  const el=e.target.closest?.('[data-zh-from]')
  if(!el||!e.isPrimary||e.button!==0)return
  clear();gesture={el,id:e.pointerId,x:e.clientX,y:e.clientY,from:el.dataset.zhFrom.split(',').map(Number),day:d,base:JSON.stringify(day())}
  el.setPointerCapture?.(e.pointerId)
 })
 document.addEventListener('pointermove',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId||(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<9))return
  g.moved=true;g.el.classList.add('zhmoving')
  if(e.clientY<94||e.clientY>innerHeight-72)window.scrollBy(0,e.clientY<94?-18:18)
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.meal[id^=meal],[data-zh-to]')
  g.target?.classList.remove('zhdrop');g.target=null
  const k=hit?Number(hit.dataset.zhTo??hit.id.slice(4)):-1
  if(k>=0&&k!==g.from[0]&&day().meals[k]&&!kept(day(),k)){g.target=hit;g.to=k;hit.classList.add('zhdrop')}
 })
 document.addEventListener('pointerup',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  clear()
  if(!g.moved)return
  const prevent=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
  g.el.addEventListener('click',prevent,{once:true,capture:true})
  setTimeout(()=>g.el.removeEventListener('click',prevent,true),400)
  if(g.target&&d===g.day&&JSON.stringify(day())===g.base)move(...g.from,g.to)
  else msg('اسحب لموعد متاح أو اضغط «نقل» لاختيار الوجبة.')
 })
 document.addEventListener('pointercancel',clear)
}
zhTouch()


function v4Table(){
 let p=day(),r=diff(p),a=p.meals.map(x=>counts(x.items))
 modal('جدول التوزيع الحر','<p>عدّل إجمالي المجموعة أو اضغط على تقاطعها مع الوجبة لإضافة صنف.</p><div style="overflow:auto"><table style="width:100%;white-space:nowrap"><thead><tr><th>المجموعة</th><th>المحفظة</th>'+M.map(n=>'<th>'+n+'</th>').join('')+'<th>الباقي</th></tr></thead><tbody>'+G.map((g,i)=>'<tr><th style="text-align:right">'+g+'</th><td>'+btn(fmt(p.goal[i]),'goals()','',p.fixed)+'</td>'+a.map((v,j)=>'<td>'+btn((fmt(v[i])||'')+' +','v4Cell('+j+','+i+')','',kept(p,j)||p.locks.includes(i),g+' • '+M[j])+'</td>').join('')+'<td dir=ltr style="text-align:center;color:'+(r[i]<0?'#ae3939':'#006456')+'">'+fmt(r[i])+'</td></tr>').join('')+'</tbody></table></div>',btn('رجوع للاستوديو','closeD()','primary'))
}
function v4Cell(j,g){m=j;filter=g;term='';starred=false;draw();mobileBank()}

function v4Count(){
 if(v4Demo)return jump(1)
 modal('عدد وجبات '+W[d],'<p>نحافظ على الأصناف في مواعيدها. انقل محتوى أي وجبة تريد حذفها أولًا.</p>'+[3,4,5,6].map(n=>btn(n+' وجبات','v4Resize('+n+')','',n===day().meals.length)).join(''))
}
function v4Resize(n){
 let p=day(),slots=boot.layouts[n-3]
 if(!slots||p.fixed||!p.openPlan||p.locks.length||p.meals.some(a=>a.fixed||a.items.some(x=>x.lock)))return msg('راجع التثبيت قبل تغيير المواعيد')
 let layout=slots.map(s=>s.si)
 if(p.meals.some((a,i)=>a.items.length&&!layout.includes(p.layout[i])))return msg('انقل أصناف الوجبة قبل حذفها')
 transaction(()=>{
   p.meals=layout.map(si=>p.meals[p.layout.indexOf(si)]||{items:[],fixed:false})
   p.layout=layout;p.slots=cp(slots);m=0
 })
}
if(!v4Demo)compatible=function(k,j){
 const a=state.days[k].layout,b=day().layout
 return j<0?JSON.stringify(a)===JSON.stringify(b):a[j]!=null&&a[j]===b[j]
}

// Specialist tools. Operate on a copy and commit the preview in one undo step.
function ziTypes(p,k){return (p.slots||boot.week[k].slots).map(s=>['B','L','D','S'].indexOf(s.type))}
function ziProtected(p,j){
 const a=p.meals[j]
 return kept(p,j)||!!(a.image||a.photo||a.dish||a.link)
}
function ziCapacity(id,items){
 const f=F[id],existing=items.filter(x=>x.id===id).reduce((s,x)=>s+x.e,0)
 if(items.some(x=>x.id===id&&x.lock))return 0
 return Math.max(0,Math.min(100,f.mx>0?f.mx/f.upe:4)-existing)
}
function ziNotes(items){
 const names=items.map(x=>F[x.id].n),notes=[]
 const families=[/دجاج|فراخ|ديك رومي|سمان/,/سمك|تونة|سلمون|روبيان|سردين/,/لحم|كفتة|برجر/]
 if(families.filter(re=>names.some(n=>re.test(n))).length>1)notes.push('أكثر من نوع بروتين رئيسي. راجع توافقهم في الطبق.')
 if(names.some(n=>/مربى|شوكولات|بوظة|عسل أسود/.test(n))&&names.some(n=>/سمك|تونة|سردين/.test(n)))notes.push('حلو مع سمك. ممكن تفصل الحلو في سناك.')
 if(new Set(items.map(x=>x.id)).size<items.length)notes.push('صنف مكرر في نفس الوجبة.')
 if(names.some(n=>/جبنة|لبنة|حلوم/.test(n))&&[...new Set(names.filter(n=>/جبنة|لبنة|حلوم/.test(n)))].length>=3)notes.push('٣ أنواع جبن أو لبنة. راجع إذا كان التنويع مقصودًا.')
 if(new Set(items.filter(x=>group(x.id)===0).map(x=>x.id)).size>=3)notes.push('٣ مصادر نشويات. ممكن تبسّط الطبق.')
 if(items.length>6)notes.push('الوجبة فيها مكوّنات كتير. راجع إمكانية تبسيطها.')
 return notes
}
function ziRank(items,id,type,seen){
 const f=F[id],names=items.map(x=>x.id)
 const pair=names.some(n=>zhPairs.get(id)?.has(n))
 return zhTaste(id)+(pair?12:0)+(state.fav.includes(id)?6:0)+(hot.includes(id)?2:0)+(f.m?.[type]?4:0)
   -8*(seen.get(id)||0)-12*ziNotes(items.concat(line(id,1))).length
}
function ziChoices(p,j,g,type,seen=new Map(),skip=-1){
 const items=p.meals[j].items
 if(p.locks.includes(g)||kept(p,j))return []
 return ids.filter(id=>id!==skip&&v4Allowed(id)&&group(id)===g&&F[id].m?.[type]&&ziCapacity(id,items)>.00001)
   .map(id=>({id,score:ziRank(items,id,type,seen)})).sort((a,b)=>b.score-a.score||a.id-b.id).map(x=>x.id)
}
function ziComplete(p,j,k=d){
 if(ziProtected(p,j))return
 const type=ziTypes(p,k)[j],a=p.meals[j],r=diff(p),before=ziNotes(a.items).length
 // A bank dish can supply just the missing components of a partially built plate.
 const options=[]
 for(const b of boot.bank||[]){
  if(b.review||!b.types[type]||!b.items.every(x=>v4Allowed(x.id)))continue
  const shared=b.items.filter(x=>a.items.some(y=>y.id===x.id)).length
  if(a.items.length&&!shared)continue
  const extra=b.items.filter(x=>!a.items.some(y=>y.id===x.id))
  if(!extra.length)continue
  const need=counts(extra)
  if(need.some((v,g)=>v&&(p.locks.includes(g)||v>r[g]+1e-6)))continue
  if(extra.some(x=>extra.filter(y=>x.id===y.id).reduce((v,y)=>v+y.e,0)>ziCapacity(x.id,a.items)+1e-6))continue
  if(ziNotes(a.items.concat(extra)).length>before)continue
  options.push({extra,score:extra.reduce((v,x)=>v+zhTaste(x.id),0)/extra.length+shared*10+extra.length+extra.filter(x=>state.fav.includes(x.id)).length*3})
 }
 const best=options.sort((a,b)=>b.score-a.score)[0]
 if(best){best.extra.forEach(x=>add(p,j,x.id,x.e));return}
 const choices=[]
 r.forEach((v,g)=>{
  if(v<.001||a.items.some(x=>group(x.id)===g))return
  const id=ziChoices(p,j,g,type)[0]
  if(id!=null&&ziNotes(a.items.concat(line(id,1))).length<=before)choices.push({id,score:ziRank(a.items,id,type,new Map())})
 })
 const x=choices.sort((a,b)=>b.score-a.score)[0]
 if(x){let n=Math.min(r[group(x.id)],1,ziCapacity(x.id,a.items));if(n>=.001)add(p,j,x.id,n)}
}
function ziBalance(p,k=d){
 const typesForDay=ziTypes(p,k)
 const slots=p.meals.map((_,j)=>j).filter(j=>!ziProtected(p,j))
 for(const [g,delta] of diff(p).entries()){
  if(p.locks.includes(g)||Math.abs(delta)<.001)continue
  let left=Math.abs(delta)
  if(delta<0){
   for(const j of slots.slice().reverse()){
    let a=p.meals[j]
    for(let i=a.items.length-1;i>=0&&left>=.001;i--){
     const x=a.items[i]
     if(group(x.id)!==g||kept(p,j,x))continue
     let take=Math.min(left,x.e)
     if((x.e-take<.001&&a.items.length===1)||(x.e>take&&x.e-take<.001))continue
     left-=take;x.e-=take;if(x.e<1e-7)a.items.splice(i,1)
    }
   }
  }else{
   const candidates=[]
   for(const j of slots){
    const a=p.meals[j],type=typesForDay[j]
    const id=ziChoices(p,j,g,type).find(id=>ziNotes(a.items.concat(a.items.some(x=>x.id===id)?[]:[line(id,1)])).length<=ziNotes(a.items).length)
    if(id!=null)candidates.push({j,id,score:a.items.length?ziRank(a.items,id,type,new Map()):100})
   }
   for(const {j,id} of candidates.sort((a,b)=>b.score-a.score)){
    const qty=Math.min(left,ziCapacity(id,p.meals[j].items))
    if(qty>=.001&&add(p,j,id,qty))left-=qty
    if(left<.001)break
   }
  }
 }
}
function ziSimplify(p){
 p.meals.forEach((a,j)=>{
  if(ziProtected(p,j))return
  for(const x of a.items){
   if(kept(p,j,x))continue
   const f=F[x.id],q=f.upe*x.e,n=round(q)
   if(!/ملعقة|حبة|قطعة|بيضة|رغيف|شريحة/.test(f.us)||n<1||near(q,n)||Math.abs(n-q)>.1+1e-8||Math.abs(n-q)/q>.08)continue
   const e=n/f.upe
   if(e>=.001&&e<=100&&e<=ziCapacity(x.id,a.items.filter(y=>y!==x))+1e-8)x.e=e
  }
 })
}
function ziVariety(days){
 const seen=new Map(),methods=new Map()
 days.forEach((p,k)=>{
  const tt=ziTypes(p,k)
  p.meals.forEach((a,j)=>{
   for(const x of a.items){
    if(seen.has(x.id)&&!ziProtected(p,j)&&!kept(p,j,x)){
     const rest=a.items.filter(y=>y!==x)
     const method=id=>[tt[j],group(id),F[id].role||'',F[id].cooked||''].join('/')
     const id=ziChoices(p,j,group(x.id),tt[j],seen,x.id).sort((a,b)=>(methods.get(method(a))||0)-(methods.get(method(b))||0)).find(id=>
       !rest.some(y=>y.id===id)&&(seen.get(id)||0)<seen.get(x.id)&&ziCapacity(id,rest)+1e-6>=x.e&&
       ziNotes(rest.concat(line(id,x.e))).length<=ziNotes(a.items).length)
     if(id!=null){x.id=id;delete x.source}
    }
    const mk=[tt[j],group(x.id),F[x.id].role||'',F[x.id].cooked||''].join('/')
    methods.set(mk,(methods.get(mk)||0)+1)
    seen.set(x.id,(seen.get(x.id)||0)+1)
   }
  })
 })
}
function ziPreview(title,modify,week=false){
 const snapshot=JSON.stringify(state),idx=d,q=cp(state.days)
 modify(week?q:q[d])
 const changed=q.flatMap((p,k)=>JSON.stringify(p)===JSON.stringify(state.days[k])?[]:[k])
 const detail=changed.map(k=>{
  let p=q[k],old=state.days[k],s=p.slots||boot.week[k].slots
  const rows=p.meals.map((a,j)=>{
   let prev=old.meals[j]
   if(v4Sig(prev)===v4Sig(a))return ''
   const describe=t=>t.items.map(x=>esc(F[x.id].n)+' • '+esc(amount(x.id,x.e))).join('، ')||'فارغة'
   return '<div class=lineitem style="display:block"><b>'+esc(a.title||s[j].name)+'</b><p>'+describe(prev)+'</p><strong style="color:#00775e">'+describe(a)+'</strong></div>'
  }).join('')
  const residual=diff(p).map((v,g)=>Math.abs(v)>=.001?G[g]+' '+(v>0?'+':'')+fmt(v):'').filter(Boolean)
  return '<h3>'+W[k]+'</h3>'+summary(nutrition(used(p)),nutrition(used(old)))+rows+'<p class=notice>'+(residual.length?'المتبقي (+) والتجاوز (−)　'+residual.join('، '):'الحصص مطابقة للمحفظة')+'</p>'
 }).join('')
 modal(title,detail?'<small>الكمية الحالية ثم المقترحة بالأخضر. الأرقام بتوضح إجمالي اليوم والفرق.</small>'+detail:'لا يوجد تعديل مناسب. راجع الرصيد والتثبيت وأسماء الأطباق.',btn('إلغاء','closeD()')+btn('تطبيق على '+zhDays(changed.length),'ziCommit()','primary',!changed.length))
 window.ziCommit=()=>{
  if(!changed.length||d!==idx||JSON.stringify(state)!==snapshot)return msg('تغيّر الجدول. أعد المعاينة.')
  transaction(()=>{state.days=q},'تم التعديل. يمكنك التراجع بخطوة واحدة.')
 }
}
function ziSwap(j,i,id){
 const x=day().meals[j]?.items[i]
 if(!x||!v4Allowed(id)||kept(day(),j,x)||day().locks.includes(group(id)))return
 if(group(id)!==group(x.id))return swapToFood(j,i,id)
 ziPreview('تبادل داخل المجموعة',p=>{let a=p.meals[j];if(ziProtected(p,j)||a.items.some(y=>y.id===id)||ziCapacity(id,a.items)<x.e)return
 a.items[i]=line(id,x.e)})
}
function ziMeal(j){
 const p=day(),a=p.meals[j],notes=ziNotes(a.items),type=ziTypes(p,d)[j]
 const choices=a.items.map((x,i)=>{
  if(kept(p,j,x)||ziProtected(p,j))return ''
  const same=ziChoices(p,j,group(x.id),type,new Map(),x.id).filter(id=>!a.items.some(y=>y.id===id)&&ziCapacity(id,a.items)>=x.e).slice(0,2)
  return '<div class=lineitem style="display:block"><b>'+esc(F[x.id].n)+'</b><div class=buttons>'+same.map(id=>btn(esc(F[id].n),'ziSwap('+j+','+i+','+id+')')).join('')+btn('كل المجموعات','swap('+j+','+i+')')+'</div></div>'
 }).join('')
 modal('اقتراحات '+M[j],'<div class=notice>'+ (notes.join(' ')||'لا توجد ملاحظة من فحص التكرار وتوافق المكوّنات البسيط.')+'</div>'+v4Left()+
 (ziProtected(p,j)?'<p>طبق مسمّى أو مثبّت. استخدم التعديل اليدوي للحفاظ على اختياراتك.</p>':choices)+
 '<p>الأولوية للمفضلات والأصناف اللي ظهرت مع بعض في البنك.</p>',btn('أكمل وجبتي','ziPreview(\'أكمل وجبتي\',p=>ziComplete(p,'+j+'))','primary',ziProtected(p,j)))
}
function ziTools(){
 modal('مساعد الأسبوع','<p>راجع كل تغيير قبل اعتماده. المثبّتات والأطباق المسمّاة تفضل زي ما هي.</p><div class=grid>'+
 btn('وازن يومي','ziPreview(\'وازن يومي\',ziBalance)','',day().fixed)+btn('بسّط المقادير','ziPreview(\'تبسيط المقادير\',ziSimplify)','',day().fixed)+
 btn('نوّع الأسبوع','ziPreview(\'تنويع الأسبوع\',ziVariety,true)')+'</div><p>التنويع يستبدل الأصناف المتكررة داخل نفس المجموعة. التبسيط يغيّر الكمية الفعلية المقرّبة بعد موافقتك.</p>')
}
if(boot.flow)flowStart()
else if(boot.free&&!day().fixed)transaction(()=>{day().openPlan=true})
else draw()

// Keep the remote request optional. Only suggest titles of recipes that already fit.
function ziRecipeHints(){
 return (boot.bank||[]).filter(b=>!b.review&&b.types[types[m]]&&b.items.every(x=>v4Allowed(x.id))&&v4Fits(b))
  .sort((a,b)=>zhDishRank(b)-zhDishRank(a))
  .slice(0,4)
}
function ziHint(i){
 const b=ziRecipeHints()[i]
 if(b)$('v4ask').value=b.name
}

function zhDishRank(b){return b.items.reduce((s,x)=>s+zhTaste(x.id)+(state.fav.includes(x.id)?6:0),0)/b.items.length}
function zhDays(n){return n===1?'يوم واحد':n===2?'يومين':n>2&&n<11?n+' أيام':n+' يومًا'}
