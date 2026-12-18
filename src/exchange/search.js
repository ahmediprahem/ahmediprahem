// Query forms only. No cross-food mapping in nutrition, parsing or saved data.
function exchangeSearch(f){
 const variants=[
 ['أرز','رز','rice'],['بطاطس','بطاطا','بطاط','potato'],['طماطم','بندورة','قوطة','طماط','tomato'],['جبنة','جبن','cheese'],['دجاج','فراخ','فروج','دياي','chicken'],['زبادي','روب','لبن زبادي','ياغورت','yogurt'],['حليب','لبن حليب','milk'],['روبيان','جمبري','قريدس','ربيان','shrimp'],['باذنجان','بتنجان','بيدنجان'],['كوسا','كوسة','قرع أخضر'],['معكرونة','مكرونة','مقارونة','باستا','pasta'],['خبز','عيش','رغيف','bread'],['قرنبيط','زهرة','شفلور'],['شمندر','بنجر','باربا'],['فطر','مشروم','عيش الغراب'],['جزر','سنارية','خيزو'],['فول سوداني','فستق عبيد','كاوكاو','peanut'],['كمثرى','إجاص','عرموط'],['بطيخ','حبحب','رقي','دلاح'],['ذرة','درة','corn'],['زبدة','زبد','butter'],['فلفل رومي','فلفل بارد','فليفلة'],['فراولة','فريز','فراوله'],['تونة','تونا','تن','tuna'],['ملفوف','كرنب'],['شوفان','اوتس','oats'],['جرجير','روكا'],['خوخ','دراق'],['حمص','نخي'],['سمسم','جلجلان'],['بيض','بيضات','egg'],['فلافل','طعمية'],['لحم','لحمة'],['شوكولاتة','شوكولا','شيكولاته'],['بوشار','فشار','بوب كورن'],['جم','جرام','غرام']
 ]
 const name=f.n.replace(/\s*\(.+?\)/g,'').trim(),tokens=name.split(/\s+/),forms=new Set()
 for(const [a,...rest] of variants)if(name.includes(a)&&a!=='جم')for(const b of rest)forms.add(name.replace(a,b))
 if(f.dn)forms.add(f.dn)
 if(name!==f.n)forms.add(name)
 if(tokens.length>1)forms.add(tokens.slice(1).join(' ')+' '+tokens[0])
 if(f.cooked)forms.add(name+' '+f.cooked)
 if(f.us&&f.us!=='جم')forms.add(f.us+' '+name)
 if(f.up&&f.up!==f.us)forms.add(f.up+' '+name)
 forms.add(name+' بالجرام')
 forms.add(name.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'))
 forms.delete(f.n)
 return Array.from(forms)
}
if(typeof module!=='undefined'&&module.exports)module.exports=exchangeSearch
// ===== مراجعة Wave4 (مفتاح تجريبي zp_w4، معطّل افتراضياً): البحث بالأرقام العربية والمرادفات والأهداف، وتغيير مقاس الطبق بلا تكرار
const W4DIG=s=>String(s).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace('٫','.')
const W4N=s=>W4DIG(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْـ]/g,'').replace(/\s+/g,' ').trim()
const W4GOAL=[[/خفيف|قليل السعرات|سعرات اقل/,'light'],[/(?:(\d+)\s*(?:جم\s*)?)?بروتين(?:\s*(?:عالي|اعلي|كتير))?(?:\s*(\d+))?/,'pro'],[/الياف|ألياف/,'fiber']]
function w4Parse(q){let t=W4N(q),goal=null,n=null
 for(const [rx,k] of W4GOAL){const m=t.match(rx);if(m){goal=k;if(m[1]||m[2])n=+(m[1]||m[2]);t=t.replace(m[0],' ')}}
 return {terms:t.replace(/\s+/g,' ').trim().split(' ').filter(Boolean),goal,n}}
// foods: [{n,dn,g,us,up,cooked,mac:[c,p,f,k] لكل حصة}] → ترتيب المعرّفات المطابقة؛ الأهداف ترتيب فقط (لا تغيّر القيم)
function w4Search(foods,q){const P=w4Parse(q),forms=foods.map(f=>f?W4N([f.n,f.dn||''].concat(exchangeSearch(f)).join(' ')):'')
 let ids=foods.map((f,i)=>i).filter(i=>foods[i]&&P.terms.every(x=>forms[i].includes(x)))
 const k=i=>(foods[i].mac||[])[3]||0,p=i=>(foods[i].mac||[])[1]||0
 if(P.goal==='light')ids.sort((a,b)=>k(a)-k(b))
 if(P.goal==='pro')ids.sort((a,b)=>P.n?Math.abs(p(a)-P.n)-Math.abs(p(b)-P.n):p(b)-p(a))
 return {ids,parse:P}}
// مقاس الطبق: نفس العائلة (نفس المكوّنات) يستبدل المقاس الموجود بدل ما يضيف سطراً ثانياً؛ المقفول لا يتغير؛ يرجع نسخة جديدة (التراجع = النسخة السابقة)
function w4Fam(b){return (b.ing||[]).map(i=>i.n).sort().join('|')}
function w4AddSized(items,meal){const fam=w4Fam(meal),i=items.findIndex(x=>x.fam===fam)
 if(i>=0&&items[i].lock)return {items,ok:false,why:'المقاس الموجود مقفول'}
 const row={id:meal.id,fam,lock:false},next=items.slice()
 if(i>=0){if(items[i].id===meal.id)return {items,ok:true,same:true};next[i]=row}else next.push(row)
 return {items:next,ok:true,replaced:i>=0}}
if(typeof module!=='undefined'&&module.exports)Object.assign(module.exports,{w4Search,w4Parse,w4AddSized,W4N})

