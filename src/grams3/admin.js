
(function(){
const groups=['بروتين','ألبان','بقوليات','نشويات وحبوب','دهون ومكسرات','فواكه وسكريات','خضروات','مشروبات'];
const fields={n:'الاسم العربي',st:'حالة التحضير',source:'المصدر والمرجع',allergy:'مسببات الحساسية',k:'السعرات',p:'بروتين جم',c:'كارب جم',f:'دهون جم',fi:'ألياف جم',na:'صوديوم مجم',unit:'الوحدة المنزلية',grams:'وزن الوحدة جم'},nums=['k','p','c','f','fi','na','grams'];
const labels={unique:'تطابق رقمي وحيد',different:'اختلاف',ambiguous:'أكثر من احتمال',local:'مسودة محلية',draft:'مسودة',active:'معتمد',off:'متوقف'};
const url='/api/grams-foods', $=s=>document.querySelector('#foods3 '+s),e=x=>ZC.esc(String(x??'')),b=(t,v,cl='')=>`<button type="button" class="${cl}" data-f3="${v}">${e(t)}</button>`;
let tab='catalog',limit=500,q='',filter='',offset=0,rows=[],form=null,busy=false;
function list(){
 if(tab==='catalog')return G3CAT.rows.slice(0,limit).map(([id,g,n,k,p,c,f,fi,na,units])=>({label:n,sub:g,info:`USDA SR28 · ${id}`,food:{k,p,c,f,fi,na,source:'USDA SR28 NDB '+id},note:n+' — '+units.map(([u,c,g])=>`${c} ${u} = ${g} g`).join(' | ')}));
 if(tab==='audit')return G3CAT.audit.map(([id,n,s,m])=>({label:n,sub:labels[s],info:id,food:{...G3CAT.orig[id],source:''},note:'مطابقة رقمية فقط · '+id+' · '+m.map(x=>x.join(' ')).join(' | ')}));
 return ZC.S.foods.rows.filter(x=>x.status===tab).map(x=>({...x,label:x.name,sub:JSON.parse(x.payload).g,info:labels[x.status]+' · v'+x.rev,food:JSON.parse(x.payload),note:x.actor+' · '+x.id}))
}
const words={'دجاج':'chicken','فراخ':'chicken','لحم':'beef','سمك':'fish','سلمون':'salmon','تونة':'tuna','بيض':'egg','حليب':'milk','لبن':'milk','زبادي':'yogurt','جبنة':'cheese','جبن':'cheese','زيت':'oil','زيتون':'olive','عدس':'lentil','فاصوليا':'beans','حمص':'chickpea','فول':'broadbean','تمر':'dates','رز':'rice','أرز':'rice','ارز':'rice','خبز':'bread','عيش':'bread','عسل':'honey','قهوة':'coffee','شوفان':'oat','بطاطس':'potato','بطاطا':'potato','تفاح':'apple','موز':'banana','جزر':'carrot','طماطم':'tomato','خيار':'cucumber','مكرونة':'pasta','لوز':'almond','ماء':'water','قمح':'wheat','سكر':'sugar','طحينة':'tahini','مشوي':'roasted','مطبوخ':'cooked','نيء':'raw'};
function results(){
 let a=rows.map((r,i)=>[r,i]).filter(([r])=>(!filter||r.sub===filter)&&q.trim().toLowerCase().split(/\s+/).every(w=>{let hay=[r.label,r.info,r.sub].join(' ').toLowerCase();return hay.includes(w)||(tab==='catalog'&&Object.hasOwnProperty.call(words,w)&&hay.includes(words[w]))}));
 return `<p>${a.length} نتيجة · القيم لكل ١٠٠ جم</p>`+a.slice(offset,offset+20).map(([r,i])=>`<div class="fr"><div style="flex:1;min-width:150px"><small>${e(r.sub)} · ${e(r.info)}</small><strong dir="auto">${e(r.label)}</strong></div><div>${r.food.k} سعرة<small>ب ${r.food.p} · ك ${r.food.c} · د ${r.food.f}</small></div>${b('مراجعة','edit'+i)}</div>`).join('')+(offset?b('السابق','prev'):'')+(offset+20<a.length?b('التالي','next'):'')
}
function view(){
 let z=ZC.S.foods;if(!z)return 'جارٍ تحميل الأغذية…';
 rows=list();
 let tabs={catalog:'مرشّحات USDA',audit:'تدقيق الأساس',draft:'المسودات',active:'المعتمد',off:'الموقوف'};
 let body=`<div class="ft">${Object.entries(tabs).map(([k,v])=>b(v+' '+(k==='catalog'?3000:k==='audit'?139:z.rows.filter(r=>r.status===k).length),k,k===tab?'fg':'')).join('')}</div>
 <div class="ft"><input id="fq" placeholder="جرّب دجاج أو rice أو رقم الصنف…" value="${e(q)}"><select id="ff"><option value="">كل الفئات</option>${[...new Set(rows.map(r=>r.sub))].map(g=>`<option ${g===filter?'selected':''}>${e(g)}</option>`).join('')}</select>${tab==='catalog'?`<select id="fl">${[500,1200,2000,3000].map(n=>`<option value="${n}" ${n===limit?'selected':''}>أول ${n} سجل</option>`).join('')}</select>`:''}</div><div id="fr">${results()}</div>`;
 if(form){
 let f=form.food,ro=['active','off'].includes(form.status),draft=form.status==='draft';
 body=`${b('رجوع للقائمة','back')}<h3>${e(form.label||'صنف جديد')}</h3><p dir="auto">${e(form.note)}</p><p>لكل ١٠٠ جم من الجزء المأكول · تحقّق من الحالة والمصدر والحساسية قبل الاعتماد. أي تصحيح لصنف أساسي ينشئ سجلًا مستقلًا.</p><form><fieldset ${ro?'disabled':''}><label>المجموعة<select required name="g"><option value="">اختر المجموعة</option>${groups.map(g=>`<option ${g===f.g?'selected':''}>${g}</option>`).join('')}</select></label>${Object.entries(fields).map(([k,v])=>`<label>${v}<input name="${k}" ${nums.includes(k)?'type="number" min="0" step="any"':''} ${['unit','grams'].includes(k)?'':'required'} value="${e(f[k])}"></label>`).join('')}</fieldset></form><div class="ft">${ro?b('نسخة جديدة','copy'):b('حفظ كمسودة','save','fg')}${draft&&ZC.S.me.role==='owner'?b('اعتماد النسخة المحفوظة','approve'):''}${form.status==='active'?b('إيقاف','retire'):''}</div>`}
 return `<section id="foods3"><style>#foods3{background:white;border:1px solid #dce8e6;border-radius:20px;padding:clamp(12px,2vw,26px);overflow-wrap:anywhere}#foods3 .ft,#foods3 .fr{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:14px 0}#foods3 .fr{border-top:1px solid #e5efec;padding-top:14px}#foods3 small,#foods3 strong{display:block;text-align:right}#foods3 small,#foods3 p{color:#547071}#foods3 button,#foods3 select,#foods3 input{font:inherit;border-radius:11px;padding:9px 13px;border:1px solid #d5e6df;background:#f7fbfa;color:#17504a;max-width:100%}#foods3 button{cursor:pointer}#foods3 button:hover,#foods3 .fg{background:#006959;color:white}#foods3 fieldset{border:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:15px;min-width:0}#foods3 fieldset input,#foods3 fieldset select{width:100%;display:block;margin-top:5px;box-sizing:border-box}#foods3 #fq{flex:1;min-width:130px}</style>
 <div class="ft"><h2 style="flex:1">قاعدة الأغذية</h2>${b('＋ صنف جديد','new','fg')}</div><p>${window.G3DEMO?'تجربة محلية · لا تغييرات على زنها · ':''}لا يظهر المرشّح في الورقة قبل اعتماد المالك. المطابقة الرقمية وحدها لا تثبت هوية الصنف.</p>${body}</section>`
}
document.addEventListener('input',ev=>{if(ev.target===$('#fq')){q=ev.target.value;offset=0;$('#fr').innerHTML=results()}});
document.addEventListener('change',ev=>{if(ev.target===$('#ff'))filter=ev.target.value;else if(ev.target===$('#fl')){limit=+ev.target.value;filter=''}else return;offset=0;ZC.render()});
document.addEventListener('click',async ev=>{
 let key=ev.target.closest('#foods3 [data-f3]')?.dataset.f3;if(!key||busy)return;
 if(key.startsWith('edit'))form=rows[+key.slice(4)];
 else if(key==='new')form={food:{}};
 else if(key==='copy')form={food:form.food};
 else if(key==='back')form=null;
 else if(key==='next'||key==='prev')offset+=key==='next'?20:-20;
 else if(['approve','save','retire'].includes(key)){
 let data={action:key,id:form.id,rev:form.rev},el=$('form');
 if(key!=='retire'){
 if(!el.reportValidity())return;
 data.food=Object.fromEntries(new FormData(el));nums.forEach(k=>data.food[k]=+data.food[k]);
 if(key==='approve'){
 if(Object.keys(data.food).some(k=>data.food[k]!==form.food[k]))return ZC.toast('احفظ التعديل قبل الاعتماد');
 if(!confirm('راجعت المصدر والاسم والحالة والوحدات والقيم والحساسية والتكرار وأوافق على إتاحته للأخصائيين؟'))return;data.checked=true}}
 if(key==='retire'&&!confirm('إيقاف الصنف في الخطط الجديدة؟'))return;
 busy=true;try{await ZC.api('POST',url,data);form=null;tab={save:'draft',approve:'active',retire:'off'}[key];offset=0;q=filter='';ZC.S.foods=await ZC.api('GET',url);ZC.toast('تم التحديث')}catch(err){ZC.toast(err.message);return}finally{busy=false}
 }else{tab=key;form=null;offset=0;q=filter=''}
 ZC.render();$('#fq')?.blur();document.querySelector('#foods3')?.scrollIntoView()
});
window.G3Admin={view};
})();
