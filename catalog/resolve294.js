// Offline editorial decisions. Do not import this module into the plan generator.
const assert=require('node:assert/strict')
const D=require('../src/data.json')
const labels=require('./source-leads.json')
const byName=new Map(D.foods.map(f=>[f.n,f]))
const groups=[
 [[194],'تشابه لفظي','القشطة هنا فاكهة. افصلها عن قشطة الألبان حتى في البحث.'],
 [[13,14,15,18,19,20,25,26,29,30,85,87,88,91,220,221,222,224,225,230,232,234,235,240,241,242,243,244],'منتج مختلف','تغيّرت المادة أو صورة المنتج. لا تنقل معامل الصنف الأصلي للدقيق أو المشروب أو الزيت أو العجينة.'],
 [[73,77,80,81,82,98,107,109,113,123,124,126,139],'تركيب مختلف','قارن النوع والدسم والجزء المأكول والتصفية أو التجفيف من البطاقة. حافظ على وصف منفصل.'],
 [[5,8,12,38,39,44,52,64,125,137,147,155,164,166,168,169,171,172,218],'تحضير مختلف','راجع المعالجة والقشر ووزن ما بعد الطهي. احتفظ بسجل مستقل إن اختلفت الحالة.'],
 [[146,148,149,150,151,152,153,154,162,163,179,180,188,189,204,205,206,207,208,209,210,211,212,213],'صنف فرعي','راجع النوع ودرجة النضج والجزء المأكول. استخدم اسم بحث تابعًا فقط إذا تطابقت الحصة ومصدرها.'],
 [[219,228,229],'احتمال تكرار','قارن سجل التين المجفف أو الزيت العام ببطاقة المنتج. لا تدمج تلقائيًا عند اختلاف السكر أو نوع الزيت.']
]
function similar(i){
 const rules=groups.filter(([keys])=>keys.includes(i))
 assert.equal(rules.length,1,'Missing or duplicate decision '+i)
 return {classification:rules[0][1],decision:rules[0][2]}
}
const note={
 3:'يلزم وزن العدس والأرز بعد الطهي منفصلين. لا تستبدل نشويات ببقول على أساس الحجم.',
 5:'زِن البطاطس والحشوة بعد الطهي، وحدّد الفاقد والزيت لكل قطعة.',
 7:'سجل مستقل للجميد قبل وبعد التحضير. لا توجد مطابقة جاهزة.',
 8:'أوقف المطابقة لحين توثيق الجميد واللبن والدسم ونسبة التخفيف.',
 14:'راجع الخبز والدجاج بعد التسوية والصلصة لكل جزء من الرغيف.',
 15:'اختر نوع الخبز ووزن الدجاج المطهو وأعد حساب الدهن.',
 18:'حدّد السمك بالاسم والوزن الصافي بعد نزع العظم والطهي.',
 30:'حدّد هل الفول أخضر أم جاف في الوصفة قبل اختيار المجموعة.',
 35:'أدخل عجينًا وجبنًا موثقين واحسب مردود دفعة مخبوزة.',
 47:'سجّل اللبن والنشا والدهون منفصلة عن الكبة.',
 72:'ورد ٣٠ جم دجاج في الملاحظة. يجب توثيق حالة الوزن ومقدار البصل والخبز.'
}
const round=v=>Math.round(v*100)/100
function household(f,e){
 const u=f.upe*e,n=Math.round(u*4)/4
 const approx=n>0&&Math.abs(n-u)<=.08*u&&f.us!=='جم'
 return (approx?(Math.abs(n-u)>.0001?'حوالي ':'')+n+' '+(n>=3&&n<=10?f.up||f.us:f.us)+' • ':'')+round(e*f.gpe)+' جم'
}
function prep(f){
 if(f.cooked)return [f.cooked,'record']
 if(/مشوي|مطبوخ|مسلوق|سوتيه/.test(f.n))return [f.n.match(/مشوي|مطبوخ|مسلوق|سوتيه/)[0],'name']
 if(/^(سلطة خضراء|خبز|عيش |جبنة دمياطي|جبنة رومي)/.test(f.n))return ['كما يُقدّم دون إضافات','proposal']
 if(/كاجو|فستق/.test(f.n))return ['حدّد التحميص والملح والقشر','hold']
 if(/حلوم/.test(f.n))return ['حدّد نيئة أم مشوية وراجع التصفية','hold']
 return ['يلزم توثيق الوزن قبل أو بعد التسوية','hold']
}
function enrich(report,drafts){
 const {foods,candidates,recipes,meals}=report
 const draftMap=new Map(drafts.meals.map(x=>[x.id,x]))
 foods.forEach((x,i)=>{
  const f=D.foods[i]
  x.household=household(f,1)
  x.sourceNote=f.src||'القاعدة الحالية دون إحالة تفصيلية'
  x.check=(!f.on?'معطّل':f.us==='جم'&&Math.abs(f.gpe-f.upe)>.1?'فرق وزن':f.mx&&f.upe>f.mx+.0001?'يتخطى حد الوحدة':Math.abs(f.units/f.exv-f.upe)>.02?'قارن أساس القياس':'لا تعارض حسابي ظاهر')
  x.next='عرض الحصة • '+x.household+' — '+x.check
 })
 for(const x of candidates){
  const i=Number(x.id.slice(-3))
  if(x.similar)Object.assign(x,similar(i))
  x.lead=labels[i]||null
  if(!x.ref)assert(x.lead&&x.lead.term&&x.lead.action,x.name)
  if(x.lead?.url)assert(/^https:\/\//.test(x.lead.url))
  if(x.lead?.basis)assert(!x.ref&&x.lead.url&&["kcal","protein","fat","carbs"].every(k=>Number.isFinite(x.lead[k])&&x.lead[k]>=0))
  x.next=[x.decision,x.lead?.action||(x.ref?'قارن الوصف المرجعي بالمنتج الفعلي ثم وثق وزن المقياس المنزلي.':'')].filter(Boolean).join(' ')
 }
 for(const x of meals)if(x.status!=='غير معزولة'){
  x.gate=note[Number(x.id.slice(1))]||'تحقق من قائمة المكونات ومردود الطهي ووزن الحصة قبل تغيير السجل.'
  x.referenceOnly=true
 }
 for(const x of recipes){
  const b=draftMap.get(x.id)
  const states=b.ing.map(i=>{
   const f=byName.get(i.n),[state,origin]=prep(f)
   return {name:i.n,state,origin,household:household(f,i.e),e:i.e,grams:i.grams}
  })
  x.prep=states
  x.checks=[]
  if(states.some(z=>z.origin==='hold'))x.checks.push('توثيق الطهي')
  if(states.some(z=>z.origin==='proposal'))x.checks.push('تأكيد التقديم')
  const notes=[]
  if(x.issues.some(t=>t.includes('حجم'))){
   x.checks.push('تعارض الوحدة')
   notes.push('حصة الفلافل أو الطعمية ٣ حبات والحد المسجل حبة واحدة. علّق التركيبة حتى مراجعة معنى الحد وحجم الحبة، دون قسمة الحصة تلقائيًا.')
  }
  if(x.issues.some(t=>t.includes('توقيت'))){
   const fit=['إفطار','غداء','عشاء','سناك'].filter((_,j)=>b.ing.every(i=>byName.get(i.n).m[j]))
   x.checks.push('توقيت مقترح')
   notes.push(fit.length?'المواعيد المشتركة في البنك • '+fit.join(' أو ')+'، راجعها مع الأخصائي.':'لا يوجد توقيت مشترك. راجع المكونات مع الأخصائي.')
  }
  if(x.checks.includes('توثيق الطهي'))notes.push('وثّق التحضير للأصناف المحددة قبل اعتماد الكميات.')
  if(x.checks.includes('تأكيد التقديم'))notes.push('راجع افتراض التقديم دون إضافات.')
  x.next=notes.join(' ')||(x.issues.length?'وصف التحضير موجود في اسم الصنف. راجع الوزن والحصة.':'لم يظهر تعارض آلي. تحتاج الوصفة مراجعة بشرية.')
  x.verdict=x.checks.includes('تعارض الوحدة')?'تعليق لحين مراجعة الوحدة':x.checks.length?'مراجعة تحريرية':'مطابقة أولية'
  x.instructions=states.map(z=>z.name+' • '+z.household+' • '+z.state).join(' | ')
  assert(!x.enabled)
 }
 const result={issues:recipes.filter(x=>x.issues.length).length,holds:recipes.filter(x=>x.checks.includes('تعارض الوحدة')).length,
 timing:recipes.filter(x=>x.checks.includes('توقيت مقترح')).length,prepUnknown:recipes.filter(x=>x.checks.includes('توثيق الطهي')).length,
 named:recipes.filter(x=>x.issues.length&&!x.checks.length).length,units:foods.filter(x=>x.check==='يتخطى حد الوحدة').length,
 additional:candidates.filter(x=>x.lead?.basis).length,pending:candidates.filter(x=>!x.ref&&!x.lead?.basis).length,refs:candidates.filter(x=>x.ref).length,leads:candidates.filter(x=>x.lead?.url).length}
 assert.equal(result.issues,336);assert.equal(result.holds,25);assert.equal(result.timing,47)
 assert.equal(candidates.filter(x=>x.classification).length,88)
 console.log(result)
}
module.exports=enrich
