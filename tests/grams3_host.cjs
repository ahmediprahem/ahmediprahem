
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const AD=require('../src/athlete.json'),Ath=require('../src/athlete.js');AD.activity=require('../src/data.json').settings.activity;
const c=Object.assign(Ath.newAthlete(AD),{age:29,height:178,weight:78,activity:AD.activity[2][0],gen:{rev:true},avoid:['صدر دجاج بلا جلد مشوي']});
const sc={A:{},AD,Ath,gsReady:c=>c.gen.rev,genOf:c=>c.gen,gsSetStep:(g,s)=>g.gs=s,gsRevSig:()=>'',athCalc:Ath.createCalculationSnapshot,athCtx:()=>({}),athCheckT:()=>({st:'ok'})};
vm.runInNewContext(fs.readFileSync(__dirname+'/../src/grams3/host.js','utf8'),sc);
let days=Ath.planWeek(c,AD).days;days.forEach((d,i)=>d.meals=Array.from({length:i%2?5:3},(_,j)=>({name:'غداء'+j,time:'15:00',items:[{id:'P042',g:100,k:0}]})));
let input={days,phase:2,avoid:[]},start=JSON.stringify(c),result=sc.g3Stage(c,input,[]);
assert.equal(JSON.stringify(c),start);assert.equal(result.plan.days[0].meals[0].items[0].k,155);
assert.equal(result.plan.days[1].meals.length,5);assert.equal(result.gen.gs,3);
assert.ok(Ath.validatePlan(result,result.plan,AD).canSend);
for(let bad of [{id:'P035',g:100},{id:'P042',g:-30},{id:'L001',g:1},{id:'P999',g:5}]){
 days[0].meals[0].items=[bad];assert.throws(()=>sc.g3Stage(c,input,[]))}
assert.equal(JSON.stringify(c),start);console.log('PASS stage, recompute, eligibility, unchanged original')
