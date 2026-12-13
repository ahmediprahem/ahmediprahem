'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const D=require('../src/data.json'),E=require('../src/engine'),X=require('../src/exchange/model')
const c={age:32,sex:'ذكر',weight:80,height:175,goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5,excludedFoods:['تونة معلبة بالماء']}
const boot=X.read(E,D,c,E.eqvPlan(c,D));boot.day=0
const handlers={},nodes={},ctx={boot,assert,innerHeight:900,document:{
 getElementById:k=>nodes[k]??={showModal(){this.open=true},close(){this.open=false}},
 addEventListener:(n,f)=>handlers[n]=f},addEventListener(){},clearTimeout(){},setTimeout(){},confirm(){return true},handlers}
ctx.window=ctx;vm.createContext(ctx)
for(const f of ['editor','search','v4'])vm.runInContext(fs.readFileSync(__dirname+'/../src/exchange/'+f+'.js','utf8'),ctx)
vm.runInContext(`
 const saved=cp(state)
 function reset(){
   state=cp(saved);d=0;m=0;stack=[];future=[];day().openPlan=true;day().goal=G.map(()=>5)
   for(const a of day().meals){a.items=[];a.dish='';a.image=''}
   draw()
 }
 function valid(){for(const [,s] of ($('main').innerHTML+$('pop').innerHTML).matchAll(/onclick="([^"]+)"/g))new Function(s)}
 reset()
 for(const s of ['zhbar','أكمل وجبتي','وازن يومي','نوّع الأسبوع','بسّط المقادير','الذوق والميزانية','أطباق تناسب المتبقي'])assert($('main').innerHTML.includes(s))
 valid()
 for(const [k,i] of [['eg',267],['sa',272],['lev',105]]){
  const before=JSON.stringify(state)
  zhSettings();$('zhRegion').value=k;$('zhBudget').checked=false;$('zhSpeed').checked=false;zhSavePrefs()
  assert(zhTaste(i)>0);assert.equal(JSON.stringify(state),before)
 }
 zhPrefs={region:'both',budget:1,speed:false};assert(zhTaste(0)>zhTaste(1))
 zhPrefs={region:'both',budget:0,speed:true};assert(zhTaste(2)>zhTaste(0))
 const p=zhPicks(0);assert(p.length&&p.every(b=>v4Fits(b)&&b.items.every(x=>x.id!==19)))
 zhMeals(0);valid();zhUse(0);valid();assert.equal(meal().items.length,0)
 ziCommit();assert(meal().items.length>=2);assert(meal().dish);historyGo(true);assert.equal(meal().items.length,0)
 day().goal=zero();assert.equal(zhPicks(0).length,0);reset()
 day().locks=[0];assert(zhPicks(0).every(b=>!b.items.some(x=>group(x.id)===0)))
 reset();meal().items=[line(267,1)];draw();assert($('main').innerHTML.includes('بديل سريع'))
 zhComplete(0);assert.equal(meal().items.length,1);ziCommit();assert(meal().items.length>1)
 reset();meal().items=[line(17,1),line(23,1)];draw();assert(zhState(0).includes('راجع التجانس'))
 meal().items=[line(267,1),line(40,1)];draw();assert(!zhState(0).includes('راجع التجانس'))
 const el={dataset:{zhFrom:'0,0'},classList:{add(){},remove(){}},addEventListener(){},closest(){return this}}
 const event={isPrimary:true,button:0,target:el,pointerId:5,clientX:50,clientY:300}
 const target={dataset:{zhTo:2},classList:el.classList,closest(){return this}}
 document.elementFromPoint=()=>target
 const simulateDrag=()=>{handlers.pointerdown(event);handlers.pointermove({...event,clientY:400});handlers.pointerup(event)}
 day().meals[2].fixed=true;closeD();simulateDrag();assert(!$('pop').open)
 day().meals[2].fixed=false;simulateDrag();assert($('pop').innerHTML.includes('نقل حصص'))
 $('part').value='0.5';$('dest').value=2;const sum=used(day());commitMove();assert.deepEqual(sum,used(day()));assert.equal(day().meals[2].items[0].e,.5)
 historyGo(true);assert(!day().meals[2].items.length)
 reset();day().fixed=true;const prior=JSON.stringify(day());ziBalance(day());ziSimplify(day());ziComplete(day(),1);assert.equal(JSON.stringify(day()),prior)
 reset();day().meals[0].items=[line(0,1.65)];ziPreview('تقريب',ziSimplify);ziCommit();assert.equal(meal().items[0].e*3,5)
 reset();day().meals[0].items=[line(50,1)];ziPreview('موازنة',ziBalance);day().goal[0]++;const snapshot=JSON.stringify(state);ziCommit();assert.equal(JSON.stringify(state),snapshot)
`,ctx)
console.log('PASS 2.94 direct controls, three cuisines, cost and preparation, full dishes, guardrails, live checks, pointer movement, undo and stale preview')
