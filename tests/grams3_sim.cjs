
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const D=require('../src/athlete.json'),Ath=require('../src/athlete.js');D.activity=require('../src/data.json').settings.activity;
const read=f=>fs.readFileSync(__dirname+'/../src/grams3/'+f+'.js','utf8');
const code=read('tools')+'\n'+read('kitchen')+'\n'+read('paper').split('let desktop=')[0].replace('SCREEN_DATA','[]');
const result=vm.runInNewContext(code+`
if(recipes.length!==500||new Set(recipes.map(r=>r.ids.join())).size!==500)throw Error('recipes');
for(let [s,g] of [['٢ بيضة',100],['١ ملعقة صغيرة زيت زيتون',4.5],['٢ ملعقة كبيرة زيت زيتون',27]])assert.equal(parse(s).g,g,s);
assert.equal(rounded(food('P063'),66.8),67.5);
let days=0,empty=0,total=0;
for(let i=0;i<1000;i++){
 S=init();S.weight=55+i%50;S.height=156+i%32;S.age=21+i%37;S.phase=i%6;S.activity=i%D.activity.length;S.sex=i%2?'ذكر':'أنثى';S.cycle=i%3===0;S.counts=S.counts.map((_,j)=>1+(i+j)%8);S.avoid=['P035'];
 let a=fresh('auto');assert.equal(a.length,7);
 a.forEach((d,j)=>{days++;assert.equal(d.meals.length,S.counts[j]);assert.ok(Number.isFinite(sum(d).k));d.meals.forEach(m=>{total++;if(!m.items.length)empty++;m.items.forEach(x=>assert.ok(x.g>0&&Number.isFinite(x.k)&&x.id!=='P035'&&!food(x.id).draft))})})
}
;({days,empty,total})`,{D,Ath,assert,window:{},document:{},location:{},innerWidth:1280,console});
console.log(result);assert.equal(result.days,7000);assert.equal(result.empty,0)
