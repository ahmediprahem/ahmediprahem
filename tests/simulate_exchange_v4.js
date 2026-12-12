const D=require('../src/data.json'),E=require('../src/engine'),assert=require('node:assert/strict')
let plans=0,days=0,slots=0,empty=0,blocked=0,missing=0,deltas=0
for(let i=0;i<1000;i++){
 const c={age:21+(i%42),sex:i%7<3?'ذكر':'أنثى',weight:65+i%35,height:160+i%25,goal:D.settings.goals[i%3][0],activity:D.settings.activity[i%3][0],meals:3+i%4}
 const p=E.eqvPlan(c,D,{seed:i})
 plans++;assert.equal(p.days.length,7)
 if(E.checkPlan(p,D).st==='block')blocked++
 for(const day of p.days){
  days++;assert.equal(day.slots.length,c.meals)
  for(const s of day.slots){
   slots++
   if(!s.lines.length)empty++
   if(s.lines.some(l=>l.missing))missing++
   if(Math.abs(s.deltaKcal)>=100)deltas++
   assert.equal(s.kcal,Math.round(E.countsVals(E.slotReq(s),D).k))
  }
 }
}
console.log({plans,days,slots,empty,missing,blocked,deltas})
assert.equal(empty,0)
