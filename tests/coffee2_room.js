window.onerror=function(m,s,l,c,e){console.error(String(l)+String(e.stack));};
// Isolated UI harness, for the local preview ONLY. No live session.
setTimeout(async function(){
 var n=0,posted;
 function check(t){if(!t)throw Error('assertion '+n);n++;}
 try{
  if(!NCX.preview)throw Error('use isolated preview only');
  NCX.preview=false;
  ncApi=function(m,p,b){if(p==='/rooms'&&m==='POST'){posted=b;return Promise.resolve({id:'abc123def4',key:'private'});}return Promise.resolve({account:'qa',items:[],rooms:[]});};
  var go=ncGo,routed;
  ncGo=function(h){if(h.indexOf('#nc/r/')===0)routed=h;else go(h);};
  ncOpen('#nc');NCX.root.querySelector('[data-nc=csQuick]').click();await Promise.resolve();check(posted.priv==='invite'&&routed==='#nc/r/abc123def4?k=private');
  ncGo('#nc/library');await Promise.resolve();
  NCX.root.querySelector('[data-z=info]').click();NCX.root.querySelector('[data-z=group]').click();check(NCX.cw.i===4&&NCX.cw.d.priv==='invite'&&!NCX.cw.rights);
  var sent,ops;
  ncSend=function(x){sent=x;};
  NR={room:{title:'room'},id:'mock',me:{host:true,id:'mine'},state:{},notes:[{by:'mine',txt:'mine'},{by:'other',txt:'other'},{by:'mine',k:'tr',txt:'voice'}],hls:{},polls:[]};
  NCA.coffeeStartPulse();check(sent.op==='new'&&sent.opts.length===4);
  NCA.coffeePulse();nvOnPoll({id:'one',q:'test',opts:['a','b'],n:2,c:[1,1],open:true});check(NCX.root.querySelectorAll('progress').length===2);
  NBD={W:600,H:400,can:true};ncS2W=function(){return {x:0,y:0};};ncBoardSend=function(x){ops=x;};
  Object.keys(ncNutritionTemplates).forEach(function(k){ncBoardTplMake(k);check(ops.length===4&&new Set(ops.map(function(x){return x.v.id;})).size===4);});
  NBD=null;ncLS('desk2.qa',null);NCStudio.archive();await Promise.resolve();await Promise.resolve();check(ncLS('desk2.qa').notes.length===1&&ncLS('desk2.qa').notes[0].text==='mine');
  document.title='PASS rooms '+n;
 }catch(e){document.title='FAIL '+n+' '+e.message;}
},1500);
