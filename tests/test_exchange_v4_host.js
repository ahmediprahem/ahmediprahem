'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const E=require('../src/engine'),D=require('../src/data.json'),ZenExchange=require('../src/exchange/model')
const c={name:'test-only',age:32,sex:'ذكر',weight:80,height:175,goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5,gen:{rev:1}}
let listener,frame,reply,record,closed=false
const doc={querySelectorAll:()=>[],body:{appendChild(){},classList:{contains:c=>false}},      /* 3.09: zsShow يسأل عن ns-session */createElement(tag){
 return tag==='dialog'?{style:{},setAttribute(){},addEventListener(){},appendChild(){},showModal(){},close(){closed=true},remove(){}}:(frame={style:{},setAttribute(){},contentWindow:{postMessage(x){reply=x}}})
}}
let requests=[]
const ctx={A:{},S:{},window:{addEventListener(n,f){listener=f},removeEventListener(){}},E,D,ZenExchange,
 document:doc,TextDecoder,atob,cur:()=>c,ec:structuredClone,genOf:c=>c.gen,genCounts:c=>({cn:E.baseSuggestion(c,D).counts}),
 genDist:c=>E.suggestDist(E.baseSuggestion(c,D).counts,c.meals,D),confirm:()=>true,f246Pages(){},main(){},toast(t){if(!closed)throw Error(t)},
 rcpLinked:()=>true,rcpFoods:()=>['تفاح'],rcpCalc:()=>({rows:[{food:'تفاح',eR:1,include:true,status:'ok'}]}),
 hxFetch:async(method,path,payload,signed)=>{assert(signed);assert(!JSON.stringify(payload).includes(c.name));requests.push(path);return {ok:true,title:'تفاح',ingredients:['تفاحة'],img:'sample'}},
 rcpShrink:async()=>'data:image/webp;base64,QUJD',saveC:null,saveQ:Promise.resolve(),dbPut:async(t,x)=>{record=x}}
const code=fs.readFileSync(__dirname+'/../src/exchange/host.js','utf8').replace('__VIEW64__',Buffer.from('__BOOT__').toString('base64'))
vm.runInNewContext(code,ctx)
ctx.A.exStudioOpen('new')
let boot=JSON.parse(frame.srcdoc)
assert(!c.plan&&boot.state.days.every(day=>day.openPlan&&day.meals.every(a=>!a.items.length)))
const send=async data=>{listener({source:frame.contentWindow,data});await new Promise(resolve=>setImmediate(resolve))}
;(async()=>{
 await send({event:'zen-v4-ai',token:1,dish:'تفاح'})
 assert.equal(reply.items[0].id,50)
 await send({event:'zen-v4-ai',token:2,photo:1})
 assert(reply.image.startsWith('data:image/webp'))
 assert.deepEqual(requests,['/v1/ai/food','/v1/ai/recipe-img'])
 await send({event:'zen-ex-save',state:boot.state})
 assert(!record&&!c.plan&&!closed)
 const ref=ZenExchange.read(E,D,c,E.eqvPlan(c,D))
 boot.state.days.forEach((day,i)=>day.meals=ref.state.days[i].meals)
 await send({event:'zen-ex-save',state:boot.state,day:0})
 assert(record&&c.plan&&closed,reply.message)
 assert(c.plan.days.every(d=>d.exchangeStudio.free))
 console.log('PASS empty start, explicit save, mocked signed AI / image bridge and no client identity in mock payload')
})().catch(e=>{console.error(e);process.exitCode=1})
