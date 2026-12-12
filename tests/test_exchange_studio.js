// Integration of the actual exchange engine and editor. All clients are synthetic.
const assert=require('assert').strict, fs=require('fs'), vm=require('vm'), path=require('path');
const E=require('../src/engine'), X=require('../src/exchange/model'), D=require('../src/data.json');
const file=n=>fs.readFileSync(path.join(__dirname,'../src/exchange/',n),'utf8');
function fixture(meals,mode){
 const c={code:'test',name:'تجربة',sex:'ذكر',age:32,height:175,weight:80,activity:D.settings.activity[2][0],goal:D.settings.goals[2][0],meals};
 const p=E.eqvPlan(c,D,{seed:1});E.applyWeek(p,mode,1,D);
 return {c,p,boot:X.read(E,D,c,p)};
}
function editor(boot){
 const nodes={}, send=[];
 const ctx=vm.createContext({boot:{...boot,day:0},document:{addEventListener(){},getElementById:k=>nodes[k]??={value:'',checked:false,showModal(){this.open=true},close(){this.open=false},querySelector(){return {}},checkValidity:()=>true}},addEventListener(){},parent:{postMessage:m=>send.push(m)},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:false})});
 ctx.window=ctx;
 const run=s=>vm.runInContext(s,ctx);
 run(file('editor.js'));
 return {run,send,nodes};
}
for(const n of [3,4,5,6])for(const mode of ['fixed','var','fast']){
 const {c,p,boot}=fixture(n,mode),original=JSON.stringify(p);
 const {run,send,nodes}=editor(boot);
 for(let i=0;i<7;i++){
   run('switchDay('+i+')');
   assert.equal(run('M.length'),p.days[i].slots.length);
   assert(!/NaN|undefined/.test(nodes.main.innerHTML));
 }
 run('switchDay(0);pinItem(0,0);historyGo(true);historyGo(false);submitDraft()');
 const next=X.stage(E,D,c,p,send[0].state,boot);
 assert(next.plan.days[0].slots[0].lines[0].exchangeLock);
 assert.equal(next.plan.days[0].nominal.join(),p.days[0].nominal.join());
 assert.equal(JSON.stringify(p),original);
 assert(X.read(E,D,c,next.plan).state.days[0].meals[0].items[0].lock);
 if(mode==='fast') assert(!run('canCopy(1,-1)'));
}
const {c,p,boot}=fixture(5,'var');
const {run,nodes,send}=editor(boot);
const old=run('day().meals[0].items[0]'),alt=boot.foods.findIndex((x,i)=>x&&x.g===boot.foods[old.id].g&&i!==old.id);
assert(alt>=0);
run('swapToFood(0,0,'+alt+')');nodes.part.value=old.e/2;run('updateSwap();applySwap();submitDraft()');
const changed=X.stage(E,D,c,p,send[0].state,boot);
assert.equal(changed.changed,1);
assert.equal(changed.plan.days[0].slots[0].lines[0].name,D.foods[alt].n);
assert.equal(changed.plan.days[0].nominal.join(),p.days[0].nominal.join());
assert.equal(changed.plan.days[0].slots[0].lines[0].text,E.lineText(D.foods[alt],old.e/2,c.alias));
assert.throws(()=>X.read(E,D,{...c,kind:'athlete'},p));
assert.throws(()=>X.read(E,D,{...c,weight:55},p));
assert.throws(()=>X.stage(E,D,{...c,avoid:[D.foods[alt].n]},p,send[0].state,boot));
for(const value of [0,-1,NaN,Infinity]){
 const bad=structuredClone(boot.state);bad.days[0].meals[0].items[0].e=value;
 assert.throws(()=>X.stage(E,D,c,p,bad,boot));
}
const empty=structuredClone(boot.state);empty.days[0].meals[0].items=[];
assert.throws(()=>X.stage(E,D,c,p,empty,boot));
const restricted=X.read(E,D,{...c,excludedFoods:['غير موجود']},p);
assert.equal(restricted.state.days.length,7);
console.log('PASS: 12 week configurations, 84 day renders, lock/undo/redo, split, nominal totals, exclusions, stale targets, invalid quantities and empty meals');
