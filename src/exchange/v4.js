;
// Shared by the offline preview and the sandboxed production editor.
const v4Demo=typeof stage!=='undefined'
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
amount=function(id,e){
 const f=F[id],q=f.upe*e,g=f.gpe*e
 const value=Math.round(q)||1,whole=Math.abs(q-value)<=.100001
 const units=whole?value:Math.round(q*4)/4
 const u=units>=3&&units<=10?f.up||f.us:f.us
 const scale=units>0&&Math.abs(units-q)<=q*.08&&f.us!=='جم'
 return (scale?(Math.abs(units-q)>1e-6?'حوالي ':'')+units+' '+u+' · ':'')+(g<.01?'أقل من 0.01':fmt(g))+' جم'+(f.cooked&&f.cooked!=='جاهز'?' '+f.cooked:'')
}
match=function(id,q){return v4Match(id,q)||norm(q).split(/\s+/).every(x=>norm((F[id].search||'')+' '+F[id].n).includes(x))}
function v4Mode(){
 if(!v4Demo&&day().slots&&day().openPlan)return msg('احفظ الأسبوع قبل تغيير النمط')
 if(v4Demo)return selectMode(!day().openPlan)
 transaction(()=>day().openPlan=!day().openPlan)
}
hero=function(){
 let p=day()
 return v4Hero()+'<section class="card" style="margin:12px 0;padding:14px;background:linear-gradient(120deg,#e2f7ef,#fff)"><div class=spread><b>'+ (p.openPlan?'توزيع حر • المحفظة لليوم كله':'توزيع محدّد')+'</b><div class=buttons>'+
 (p.openPlan?btn('عدد الوجبات','v4Count()','',p.fixed)+btn('جدول التوزيع',v4Demo?'jump(2)':'v4Table()','primary'):'')+btn(p.openPlan?'التوزيع المحدّد':'توزيع حر','v4Mode()','',p.fixed)+btn('محفظة اليوم',v4Demo?'jump(2)':'goals()','',p.fixed)+btn('تفريغ غير المثبّت','clearPlan()','',p.fixed)+btn('عرض اليوم للعميل','v4Client()')+'</div></div>'+
 (p.openPlan?'<small>اختر الوجبة وأضف أصنافها مباشرة. كل اختيار يخصم من المتبقي لليوم. يستلم العميل الكميات المعتمدة فقط.</small>':'')+'</section>'
}
mealCard=function(j){
 let a=day().meals[j],off=kept(day(),j),dish=a.dish&&(!a.link||a.link===v4Sig(a))?esc(a.dish):''
 return v4Card(j).replace('</section>','<div style="padding:10px 14px;border-top:1px solid #edf2f1">'+(dish&&/^data:image\/(webp|jpeg|png);base64,/.test(a.image||'')?'<img style="width:74px;border-radius:12px" alt="صورة مقترحة" src="'+esc(a.image)+'">':'')+(dish?'<b>'+dish+'</b>':'')+'<div class=buttons>'+btn('تعديل الاسم','v4Rename('+j+')','',off)+btn('بنك الوجبات','v4Pick('+j+')','',off)+btn('✦ مساعد زنها','v4Ask('+j+')','',off)+'</div>'+(day().openPlan?v4Left():'')+'</div></section>')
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
 modal('اقتراح وصفة','<label>اسم طبق فقط من غير بيانات العميل<input id=v4ask maxlength=80></label><p>يرسل اسم الطبق للمساعد. تتم مطابقة المكونات مع المتبقي محليًا قبل الإضافة.</p>',btn('اقتراح','v4Send()','primary'))
}
function v4Send(){
 let dish=$('v4ask').value.trim();if(!dish)return
 v4Request={token:++v4Sequence,d,m,p:JSON.stringify(day())}
 parent.postMessage({event:'zen-v4-ai',dish,token:v4Sequence},'*')
 modal('مساعد زنها','جاري مطابقة المكوّنات…')
}
function v4Picture(i){
 v4Request={token:++v4Sequence,d,m,i,p:JSON.stringify(day())}
 parent.postMessage({event:'zen-v4-ai',photo:v4List[i].token,token:v4Sequence},'*')
 $('v4photo').textContent='جاري إعداد الصورة…'
}
window.addEventListener('message',e=>{
 let r=v4Request,x=e.data
 if(!r||e.source!==parent||x?.event!=='zen-v4-response'||x.token!==r.token)return
 v4Request=null
 if(d!==r.d||m!==r.m||r.p!==JSON.stringify(day())||!$('pop').open)return
 if(x.error)return modal('مساعد زنها',esc(x.error),btn('البنك المحلي','v4Pick(m)'))
 if(x.image){if(v4List[r.i])v4List[r.i].image=x.image;if($('v4photo'))$('v4photo').innerHTML='<img style="max-width:100%" alt="معاينة مقترحة" src="'+esc(x.image)+'">';return}
 if(!x.items.every(t=>v4Allowed(t.id)))return
 v4List=[x];v4Preview(0)
})
if(boot.free&&!day().fixed)transaction(()=>{day().openPlan=true})
else draw()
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
