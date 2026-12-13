'use strict'
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const D=require('../src/data.json'),E=require('../src/engine'),X=require('../src/exchange/model')
const c={age:32,sex:'ذكر',weight:80,height:175,goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5,excludedFoods:['تونة معلبة بالماء']}
const initial=X.read(E,D,c,E.eqvPlan(c,D)),boot=structuredClone(initial)
boot.day=0
const nodes={},ctx={boot,document:{getElementById:k=>nodes[k]??={showModal(){this.open=true},close(){this.open=false}},addEventListener(){}},addEventListener(){},clearTimeout(){},setTimeout(){},confirm(){return true},assert}
ctx.window=ctx
vm.createContext(ctx)
for(const file of ['editor','search','v4'])vm.runInContext(fs.readFileSync(__dirname+'/../src/exchange/'+file+'.js','utf8'),ctx)
const run=s=>vm.runInContext(s,ctx)
run(`
assert(!F[19])
assert(boot.bank.some(b=>b.review))
assert(ziRecipeHints().every(b=>!b.review&&v4Fits(b)))
assert($('main').innerHTML.includes('أكمل وبدّل'))
assert($('main').innerHTML.includes('مساعد الأسبوع'))
function valid(){for(const [,s] of $('pop').innerHTML.matchAll(/onclick="([^"]+)"/g))new Function(s)}
ziTools();valid();ziMeal(0);valid()
const original=cp(state)
state.days[0].meals[0].items=[line(0,1)]
state.days[0].meals[0].dish=''
ziSwap(0,0,1)
assert.equal(day().meals[0].items[0].id,0)
ziCommit();assert.equal(day().meals[0].items[0].id,1)
historyGo(true);state=cp(original)
for(const p of state.days){
 p.openPlan=true;p.locks=[];p.goal=zero();p.goal[0]=4;p.goal[9]=1;p.goal[10]=2
 p.meals.forEach(a=>{a.items=[];a.dish='';a.image=''})
 p.meals[0].items=[line(267,1)]
 p.meals[1].items=[line(50,1)]
}
day().meals[0].items[0].lock=true
const first=JSON.stringify(state)
ziPreview('تنويع',ziVariety,true);valid()
assert.equal(JSON.stringify(state),first)
ziCommit()
assert.notEqual(JSON.stringify(state),first)
assert.equal(day().meals[0].items[0].id,267)
for(const p of state.days){
 assert.equal(used(p)[0],1);assert.equal(used(p)[10],1)
 assert(!p.meals.some(a=>a.items.some(x=>x.id===19)))
}
historyGo(true);assert.equal(JSON.stringify(state),first)
ziPreview('موازنة',ziBalance);valid();ziCommit()
assert.equal(day().meals[0].items[0].e,1)
assert(diff(day()).every(n=>n>=-.00001))
assert(diff(day()).every(n=>near(n,0)))
historyGo(true)
let test=cp(day())
test.locks=[9,10];ziBalance(test)
assert.equal(used(test)[9],0);assert.equal(used(test)[10],1)
test=cp(day());test.fixed=true;const before=JSON.stringify(test)
ziBalance(test);ziComplete(test,0);ziSimplify(test);assert.equal(JSON.stringify(test),before)
let rice=day().meals[2];rice.items=[line(0,1.65)]
ziPreview('تبسيط',ziSimplify);ziCommit();assert.equal(day().meals[2].items[0].e*3,5);historyGo(true)
day().meals[2].dish='طبق خاص';ziSimplify(day());assert.equal(day().meals[2].items[0].e,1.65)
day().meals[0].items=[];ziComplete(day(),0);assert(day().meals[0].items.length)
assert(ziNotes([line(17,1),line(23,1)]).length)
assert(ziNotes([line(17,1),line(40,1)]).length===0)
ziPreview('تنويع',ziVariety,true);state.days[1].fixed=true
let changed=JSON.stringify(state);ziCommit();assert.equal(JSON.stringify(state),changed)
state=cp(original)
ziPreview('تنويع',ziVariety,true);ziCommit()
assert(state.days.every((p,k)=>used(p).every((v,g)=>near(v,used(original.days[k])[g]))))
`)
console.log('PASS smart editor preview, locks, day and week invariants, undo, stale guard, rounding, exclusions, coherence')
