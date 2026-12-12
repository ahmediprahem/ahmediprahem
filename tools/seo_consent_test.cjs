// Offline fixtures. No third-party requests or account access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/../landing/marketing-analytics.js','utf8');
function page({approved=true, saved=false, origin='https://www.zenhapro.com', pathname='/', search='', hash='', blocked=false, privacy=false}={}) {
  let value=saved?'yes':null, loads=0, reloads=0;
  const handlers={};
  const on=(name,cb)=>{ handlers[name]=cb; };
  const button={style:{},addEventListener:(name,cb)=>{handlers.button=cb;}};
  const window={addEventListener:on};
  const document={
    querySelector:()=>({appendChild(){}}),
    head:{appendChild(){loads++;}},
    createElement:tag=>tag==='button'?button:{},
    addEventListener:on
  };
  const location={origin,pathname,search,hash,reload(){reloads++;}};
  const localStorage={
    getItem:()=>{ if(blocked)throw Error();return value; },
    setItem:(k,v)=>{if(blocked)throw Error();value=v;}
  };
  vm.runInNewContext(approved?source.replace('approved = false','approved = true'):source,
    {window,document,location,localStorage,navigator:{globalPrivacyControl:privacy},confirm:()=>true,alert(){}});
  function click(href,intent,form=false) {
    const link={getAttribute:()=>href,dataset:{intent},closest:()=>form,textContent:'private'};
    handlers.click({target:{closest:()=>link}});
  }
  return {handlers,window,click,stats:()=>[loads,reloads,value]};
}
for(const opt of [{approved:false},{pathname:'/calories/'},{pathname:'/bmi/'},{origin:'https://login.zenhapro.com'},{search:'?q=private'},{hash:'#private'},{blocked:true},{privacy:true}]){
  const p=page({...opt,saved:true});
  assert.equal(p.stats()[0],0);
}
const p=page();
assert.equal(p.stats()[0],0);
p.handlers.button();
p.handlers.pageshow();
assert.deepEqual(p.stats(),[1,0,'yes']);
const app='https://login.zenhapro.com/', ig='https://www.instagram.com/zenha.pro/';
p.click(app);p.click('/dietitian-software/');p.click('#pricing');p.click(ig,'subscription');
p.click(ig,'contact');p.click(app,'trial');p.click('/register/','registration');
p.click(app+'?value=private');p.click(app,null,true);p.click('/bmi/');
p.handlers.button();
p.click(app);
assert.deepEqual(p.stats(),[1,1,'no']);
assert.equal(JSON.stringify(p.window.dataLayer.slice(1)),JSON.stringify(
  ['app','software','pricing','subscription','contact','trial','registration'].map(x=>({event:'marketing_'+x+'_click'}))));
console.log('Offline analytics checks passed');
