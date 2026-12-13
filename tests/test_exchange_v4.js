'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const E=require('../src/engine'),D=require('../src/data.json'),X=require('../src/exchange/model'),search=require('../src/exchange/search')
const c={age:32,sex:'ذكر',weight:80,height:175,goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5}
const plan=E.eqvPlan(c,D),initial=X.read(E,D,c,plan)
assert.equal(D.bank.filter(E.bookTagged).length,41)          // 2.93: وسم «الكتيّب» لا يعطّل
assert.equal(D.bank.filter(E.mealHeld).length,11)            // العزل للأخطاء المؤكدة فقط (docs/MEALS_REVIEW.md)
assert(D.bank.filter(E.bookTagged).every(b=>b.on))
assert.equal(initial.bank.length,136)
assert(!E.mealHeld(Object.assign({},D.bank.find(b=>b.id==='M003'),{edited:1})))   // التصحيح من البنك يرفع العزل
const forms=new Set(D.foods.flatMap(search))
assert(forms.size>=1500)
assert(search(D.foods[39]).includes('بندورة'))
const boot=structuredClone(initial);boot.day=0
const nodes={}
const frame={boot,document:{getElementById:k=>nodes[k]??={showModal(){this.open=true},close(){this.open=false}},addEventListener(){}},addEventListener(){},clearTimeout(){},setTimeout(){},confirm(){return true}}
frame.window=frame
vm.createContext(frame)
for(const file of ['editor','search','v4'])vm.runInContext(fs.readFileSync(__dirname+'/../src/exchange/'+file+'.js','utf8'),frame)
const run=s=>vm.runInContext(s,frame)
assert(run("amount(0,1.65).includes('5 ملاعق')"))
assert(!run("amount(0,1.65).includes('4.95')"))
run('v4Mode();v4Table()')
assert(nodes.pop.innerHTML.includes('v4Cell'))
run('v4Resize(6)')
assert.equal(run('day().meals.length'),6)
assert.equal(run('times[5]'),'22:00')
run('v4Rename(5)')
nodes.v4name={value:'قبل النوم'};nodes.v4dish={value:'تفاح'}
run('v4NameSave(5);activate(5,false);quick(50)')
let state=JSON.parse(run('JSON.stringify(state)'))
let updated=X.stage(E,D,c,plan,state,initial).plan
assert.equal(updated.days[0].slots.length,6)
assert.equal(updated.days[0].slots[5].exchangeName,'قبل النوم')
assert.equal(updated.days[0].slots[5].mealLabel,'تفاح')
assert.equal(updated.days[1].slots.length,5)
assert.equal(updated.days[0].exchangeStudio.free,true)
assert.equal(plan.days[0].slots.length,5)
const hx=fs.readFileSync(__dirname+'/../src/hissati_ui.js','utf8').split('function hxSnap(c)')[1].split('\n}')[0]
const snap=vm.runInNewContext('(function(c)'+hx+'\n})({plan})',{E,D,plan:updated,dayName:(_,i)=>D.days[i],mealNm:(_,s)=>s.exchangeName||s.name})
assert(snap.days[0].slots.every(s=>s.lines.every(l=>l[3].length===0)))
assert.equal(snap.days[0].slots[5].name,'قبل النوم')
assert(!JSON.stringify(snap).includes('exchangeStudio'))
state.days[0].meals[5].title='<unsafe>'
assert.throws(()=>X.stage(E,D,c,plan,state,initial))
run('v4Pick(0);v4Preview(0)')
assert(nodes.pop.innerHTML.includes('v4Apply'))
for(let n=3;n<=6;n++){
 const t=E.eqvPlan({...c,meals:n},D)
 for(const day of t.days){
  assert.equal(day.slots.length,n)
  for(const s of day.slots){
   assert(s.lines.length>0)
   assert.equal(s.kcal,Math.round(E.countsVals(E.slotReq(s),D).k))
  }
 }
}
console.log('PASS V4 grid, layout, names, bank, rounding, client snapshot, calories and '+forms.size+' query forms')
