// Smoke test the exact production bundle, including the isolated frame and failure paths.
const assert=require('assert').strict,fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');
const E=require('../src/engine'),D=require('../src/data.json');
const bundle=cp.execFileSync('python3',['-c',`import pathlib
p=pathlib.Path("build_web.py").resolve()
src=p.read_text(encoding='utf-8')
scope={"__file__":str(p)}
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()): exec(src.split("def build(mode, tpl):")[0],scope)
print(scope['dw'](scope['exchange_js']()))`],{cwd:path.join(__dirname,'..'),encoding:'utf8'});
async function scenario(test){
 let c={code:'Cdemo',age:32,sex:'ذكر',weight:80,height:175,name:'private-test',goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5};
 c.plan=E.eqvPlan({...c},D);const original=JSON.stringify(c.plan);
 let callback,frame,err,closed=false,actions=[];
 const doc={querySelectorAll:()=>[],createElement:tag=>tag==='dialog'?{style:{},setAttribute(){},addEventListener(){},appendChild(){},showModal(){},close(){closed=true},remove(){}}:(frame={style:{},setAttribute(){},contentWindow:{postMessage(r){err=r.message}}}),body:{appendChild(){},classList:{contains:c=>false}}};      // 3.09: zsShow يسأل عن ns-session (جلسة كوفي)
 let ctx={document:doc,E,D,TextDecoder,atob,saveT:0,saveC:null,saveQ:Promise.resolve(),S:{page:1},A:{hxSendPlan:()=>actions.push('send')},cur:()=>c,ec:structuredClone,genOf:()=>({rev:1}),f246Stale:()=>false,planOf:()=>({src:'engine'}),confirm:()=>true,main(){},toast(){},f246Pages:()=>'<section/>',window:{addEventListener:(n,fn)=>callback=fn,removeEventListener(){}},
 arSave:async()=>{actions.push('archive');return test!=='archive-fail'},dbPut:async(t,v)=>{assert.equal(t,'clients');actions.push('write');if(test==='db-fail')throw Error('disk');assert(v.plan.exchangeEdited)}};
 vm.runInNewContext(bundle,ctx);
 assert(ctx.f246Pages(c).includes('exStudioOpen'));
 assert(!ctx.f246Pages({...c,kind:'athlete'}).includes('exStudioOpen'));
 ctx.A.exStudioOpen();
 assert(!frame.srcdoc.includes(c.name));assert(!frame.srcdoc.includes('__BOOT__'));
 let script=frame.srcdoc.split('<script>')[1].split('</script>')[0];
 const elements={};
 let child={parent:{postMessage:data=>callback({source:frame.contentWindow,data})},addEventListener(){},document:{getElementById:k=>elements[k]??={value:'',checked:false},addEventListener(){}}};
 child.window=child;
 vm.runInNewContext(script,child);
 assert(elements.main.innerHTML.includes('استوديو الحصص'));
 callback({source:{},data:{event:'zen-ex-save'}});assert.equal(actions.length,0);
 if(test==='stale')c.weight=55;
 vm.runInNewContext('pinItem(0,0);submitDraft()',child);
 await new Promise(resolve=>setImmediate(resolve));
 if(test==='save'){
  assert.deepEqual(actions,['archive','write']);assert(closed);assert(c.plan.days[1].slots[0].lines[0].exchangeLock);
  c.weight=55;ctx.A.hxSendPlan();assert(!actions.includes('send'));
 }else{
  assert(err);assert(!closed);assert.equal(JSON.stringify(c.plan),original);
  if(test!=='db-fail')assert(!actions.includes('write'));
 }
}
(async()=>{for(let t of ['save','archive-fail','db-fail','stale'])await scenario(t);console.log('PASS: packaged editor, source isolation, snapshot/stage, save and rollback guards')})().catch(e=>{console.error(e);process.exitCode=1});
