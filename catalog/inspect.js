// Review-only export. Never writes to the running food database.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const D=require('../src/data.json'),E=require('../src/engine'),search=require('../src/exchange/search')
const repairs=require('./repairs-ar.json'),sources=require('./sr-review.json')
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'zenha-'))
let drafts
try{
 const file=path.join(tmp,'draft.json')
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'review.js'),file])
 drafts=JSON.parse(fs.readFileSync(file))
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
const byName=new Map(D.foods.map(f=>[f.n,f])), indexed=new Map(sources.map(r=>[r.name,r]))
const near=new Map(fs.readFileSync(path.join(__dirname,'../docs/CATALOG_REVIEW.md'),'utf8').split('\n').filter(r=>r.includes('قريب من صنف قائم:')&&r.startsWith('- ')).map(s=>[s.slice(2).split(' — ')[0],s.split('قريب من صنف قائم: ')[1]]))
assert.equal(near.size,88)
const r2=x=>Math.round(x*100)/100
function source(name){
 const r=indexed.get(name)
 return r?{...r,fdc:'https://fdc.nal.usda.gov/food-details/'+r.id+'/nutrients',mirror:'https://batchbase.com.au/usda-foods/'+r.id}:null
}
const foods=D.foods.map((f,i)=>{
 const issues=[],ref=source(f.n)
 if(!f.on)issues.push('معطّل في الأصل')
 if(!(f.gpe>0&&f.upe>0&&f.units>0&&f.exv>0&&f.mac.length===4&&f.mac.every(Number.isFinite)))issues.push('قيم ناقصة')
 if(Math.abs(f.units/f.exv-f.upe)>.02)issues.push('وزن الحصة يحتاج مراجعة مقابل وحدة المرجع')
 if(!f.cooked)issues.push('حالة التجهيز غير مذكورة')
 return {id:'F-'+i,name:f.n,group:D.groups[f.g],grams:f.gpe,quantity:f.upe,unit:f.us,state:f.cooked,issues,enabled:!!f.on,ref,
 aliases:search(f),refEnergyAtCurrentWeight:ref?r2(ref.per100g.kcal*f.gpe/100):null,storedEnergyAtCurrentUnits:r2(f.mac[3]*f.upe/f.units)}
})
const candidates=drafts.foods.map(f=>({id:f.id,name:f.n,category:f.category,similar:near.get(f.n)||null,ref:source(f.n),enabled:false,
 next:near.has(f.n)?'طابق النوع والحالة وراجع التكرار':indexed.has(f.n)?'طابق حالة الصنف ووزن الوحدة ثم راجع المصدر':'اطلب سجلًا مطابقًا أو بطاقة منتج'}))
const allergy=names=>D.allergens.filter(a=>a.kw.some(w=>names.some(n=>n.includes(w)))).map(a=>a.label)
const meals=D.bank.map(b=>{
 const [label,action,ids]=repairs[b.id]||[b.n,'راجع الوصفة الأصلية عند أي تعديل',[]]
 const proposed=ids.map(i=>D.foods[i].n),ingredients=b.ing.map(i=>i.n),counts=Array(13).fill(0)
 for(const i of b.ing){const f=byName.get(i.n);assert(f&&f.on&&i.e>0);counts[f.g]+=i.e}
 return {id:b.id,name:b.n,ingredients:b.ing.map(i=>i.n+' × '+i.e),kcal:r2(E.countsVals(counts,D).k),
 status:E.mealHeld(b)?'معزولة':repairs[b.id]?'تحتاج مراجعة':'غير معزولة',label,action,proposed,
 possibleAllergens:allergy([...ingredients,...proposed]),note:b.note}
})
const recipes=drafts.meals.map(b=>{
 const names=b.ing.map(x=>x.n), issues=[]
 const label=names.map(s=>s.split(' (')[0]).join(' مع ')
 const conflicts=names.filter(n=>!byName.get(n).m['BLDS'.indexOf(b.type)])
 if(conflicts.length)issues.push('راجع توقيت '+conflicts.join('، '))
 if(b.tag==='نباتي'&&names.some(n=>!byName.get(n).vegan))issues.push('راجع التصنيف النباتي')
 if(b.ing.some(x=>!x.state))issues.push('راجع حالة الطهي')
 if(b.ing.some(x=>{let f=byName.get(x.n);return f.mx&&x.e*f.upe>f.mx+.0001}))issues.push('راجع حجم الوحدة')
 return {id:b.id,name:label,category:b.tag,slot:['إفطار','غداء','عشاء','سناك']['BLDS'.indexOf(b.type)],issues,
 ingredients:b.ing.map(x=>x.n+' × '+x.e+' ('+r2(x.grams)+' جم)'),possibleAllergens:b.possibleAllergens,
 kcal:b.nominal.k,macros:b.nominal,enabled:false}
})
assert.equal(new Set(sources.map(r=>r.id)).size,sources.length)
for(const r of sources){
 assert([...foods,...candidates].some(f=>f.name===r.name))
 assert(Object.values(r.per100g).every(v=>Number.isFinite(v)&&v>=0))
}
assert.equal(candidates.filter(f=>f.similar).length,88)
assert.equal(meals.filter(b=>b.status==='معزولة').length,11)
assert.equal(meals.filter(b=>b.status==='تحتاج مراجعة').length,14)
assert(meals.filter(b=>b.status==='معزولة').every(b=>repairs[b.id]))
assert.equal(recipes.length,500)
assert([...recipes,...candidates].every(x=>!x.enabled))
const report={foods,meals,candidates,recipes}
require('./resolve294')(report,drafts)
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report))
console.log({references:sources.length,candidateRefs:candidates.filter(f=>f.ref).length,reviewRecipes:recipes.filter(r=>r.issues.length).length,near:near.size,aliases:new Set(foods.flatMap(f=>f.aliases)).size})
