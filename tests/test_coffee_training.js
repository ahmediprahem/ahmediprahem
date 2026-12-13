const assert=require('node:assert/strict'),run=require('../src/nc_training'),E=require('../src/engine'),A=require('../src/athlete'),D=require('../src/data.json'),AD=require('../src/athlete.json');
const original=JSON.stringify([D,AD]);
[[500,300,700,400],[500,300,700,300,600],[600,800,600]].forEach((rows,i)=>{
 const r=run(i,[50,20,30],rows,E,A,D,AD);
 for(const group of [r.grams,r.exchanges]){
  assert.equal(group.length,rows.length);
  assert(group.every(m=>Number.isFinite(m.k)&&m.k>0&&m.items.length>0));
  console.log(i,group.map(m=>Math.round(m.k)));
 }
 assert.throws(()=>run(i,[40,20,30],rows,E,A,D,AD));
 assert.throws(()=>run(i,[50,20,30],rows.slice(1),E,A,D,AD));
});
assert.equal(JSON.stringify([D,AD]),original);
console.log('Training engines OK');
