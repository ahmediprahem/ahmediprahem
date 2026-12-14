// Offline fixtures. No third-party requests or account access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/../landing/marketing-analytics.js','utf8');
function page({approved=true, referrer="", writeFails=false, removeFails=false, saved=false, origin='https://www.zenhapro.com', pathname='/', search='', hash='', blocked=false, privacy=false, dnt=false, accept=true}={}) {
  let value=saved?'yes':null, loads=0, reloads=0;
  const handlers={};
  const on=(name,cb)=>{ handlers[name]=cb; };
  const button={style:{},addEventListener:(name,cb)=>{handlers.button=cb;}};
  const window={addEventListener:on};
  const document={referrer,
    querySelector:()=>({appendChild(){}}),
    head:{appendChild(){loads++;}},
    createElement:tag=>tag==='button'?button:{},
    addEventListener:on
  };
  const location={origin,pathname,search,hash,reload(){reloads++;}};
  const localStorage={
    getItem:()=>{ if(blocked)throw Error();return value; },
    setItem:(k,v)=>{if(blocked||writeFails)throw Error();value=v;},
    removeItem:()=>{if(removeFails)throw Error();value=null;}
  };
  vm.runInNewContext(approved?source.replace('approved = false','approved = true'):source,
    {URL,window,document,location,localStorage,navigator:{globalPrivacyControl:privacy,doNotTrack:dnt?"1":"0"},confirm:()=>accept,alert(){}});
  function click(href,intent,form=false) {
    const link={getAttribute:()=>href,dataset:{intent},closest:()=>form,textContent:'private'};
    handlers.click({target:{closest:()=>link}});
  }
  return {handlers,window,click,location,localStorage,stats:()=>[loads,reloads,value]};
}
for(const opt of [{approved:false},{pathname:'/calories/'},{pathname:'/bmi/'},{origin:'https://login.zenhapro.com'},{search:'?q=private'},{hash:'#private'},{blocked:true},{privacy:true},{dnt:true},{pathname:'/foods/'},{pathname:'/calories/table/'}]){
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
p.click(ig,'contact');p.click(app,'trial');p.click(app,'registration');p.click('/register/','registration');
p.click(app+'?value=private');p.click(app,null,true);p.click('/bmi/');
p.handlers.button();
p.click(app);
assert.deepEqual(p.stats(),[1,1,'no']);
assert.equal(JSON.stringify(p.window.dataLayer.slice(1)),JSON.stringify(
  ['app','software','pricing','subscription','contact','trial','registration'].map(x=>({event:'marketing_'+x+'_click'}))));
const pricing=page({saved:true});
pricing.click('/dietitian-software/#pricing','pricing');
assert.equal(pricing.window.dataLayer[1].event,'marketing_pricing_click');
const rejected=page({accept:false});
rejected.handlers.button();
assert.deepEqual(rejected.stats(),[0,0,'no']);
const other=page({saved:true});
other.localStorage.setItem('zenha_marketing_v2','no');
other.handlers.storage();
other.click(app);
assert.deepEqual(other.stats(),[1,1,'no']);
assert.equal(other.window.dataLayer.length,1);
const guide=page({pathname:'/dietitian-software/',saved:true});
guide.location.hash='#pricing';
guide.handlers.hashchange();
guide.click(ig,'subscription');
assert.equal(guide.window.dataLayer[1].event,'marketing_subscription_click');
guide.location.hash='#private';
guide.handlers.hashchange();
guide.location.hash='';
guide.click(app);
assert.equal(guide.stats()[1],1);
assert.equal(guide.window.dataLayer.length,2);
const trigger=JSON.parse(fs.readFileSync(__dirname+'/gtm-triggers.json','utf8')).containerVersion.trigger[0];
const allowed=new RegExp(trigger.customEventFilter[0].parameter.find(i=>i.key==='arg1').value);
for(const item of p.window.dataLayer.slice(1))assert(allowed.test(item.event));
for(const name of ['purchase','marketing_registration_success','form_submit','marketing_app_click_extra'])
  assert(!allowed.test(name));
for (const referrer of ['https://www.zenhapro.com/bmi/', 'https://www.zenhapro.com/foods/chia-seeds/',
  'https://login.zenhapro.com/', 'https://www.zenhapro.com/?q=test', 'https://example.org/search?q=test',
  'https://example.org/private/', 'https://example.org/#test', 'invalid']) {
  assert.equal(page({referrer,saved:true}).stats()[0],0);
}
for(const referrer of ['https://www.zenhapro.com/about/','https://example.org/'])
  assert.equal(page({referrer,saved:true}).stats()[0],1);
const full=page({saved:true,writeFails:true});
full.handlers.button();
assert.deepEqual(full.stats(),[1,1,null]);
const denied=page({saved:true,writeFails:true,removeFails:true});
denied.handlers.button();
denied.click(app);
assert.deepEqual(denied.stats(),[1,0,'yes']);
assert.equal(denied.window.dataLayer.length,1);
assert.equal(denied.window['ga-disable-G-WQRNY3KQ5S'],true);
const back=page({saved:true});
back.location.search='?q=synthetic';
back.handlers.popstate();
assert.equal(back.stats()[1],1);
console.log('Offline analytics checks passed');
