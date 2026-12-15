
// Keep approved additions out of the global auto-planner. Older plans retain a frozen lookup.
function g3Restore(c) {
  var by=Ath.index(AD);
  ((c.plan&&c.plan.g3Foods)||[]).forEach(function(f){if(/^Z[a-f0-9-]{36}$/.test(f.id))by[f.id]=f;});
}
function g3Stage(c,data,extra) {
  function requireOk(v){if(!v)throw Error('راجع الأهداف والمكونات والمثبتات والاستبعادات');}
  // 3.03: الاستوديو مكان «الاحتياج والفحص» (بيانات الجسم تُعدَّل من ملف العميل فقط)، وتأكيد المراجعة صار في رسالة الحفظ
  var b=typeof g3First==='function'&&g3First(c);
  requireOk((b?genBodyOk(c):gsReady(c))&&Number.isInteger(data.phase)&&AD.phases[data.phase]&&Array.isArray(data.days)&&data.days.length===7);
  var used={},by=Ath.index(AD),ctx=athCtx(c);
  var updated=Object.assign({},c,{gen:Object.assign({},genOf(c)),phase:AD.phases[data.phase].n,trainLink:false,carbMethod:'remainder',planSrc:'',updated:Date.now()});
  updated.dayOv=data.days.map(function(d){
    var t=d.t;requireOk([t.kcal,t.p,t.f].every(function(x){return Number.isFinite(x)&&x>0&&x<20000;})&&t.kcal>4*t.p+9*t.f);
    return {kcal:t.kcal,p:t.p,f:t.f};
  });
  var x=athCalc(updated);x.xIds=Ath.blockedIds(AD,x,ctx);
  var plan=Ath.planWeek(x,AD);
  plan.days.forEach(function(d,i){
    var meals=data.days[i].meals;requireOk(meals.length>=1&&meals.length<=8);
    d.meals=meals.map(function(m,j){
      requireOk(m.items.length&&m.items.length<=100&&typeof m.name==='string'&&m.name.trim()&&!/[<>]/.test(m.name));
      var name=m.name.slice(0,55);
      var o={si:j,i:j,name:name,type:Ath.mealType(name),time:/^\d\d:\d\d$/.test(m.time)?m.time:'',lock:!!m.lock,edited:true,items:[],target:{p:d.t.p/meals.length,c:d.t.c/meals.length,f:d.t.f/meals.length}};
      if(m.dish&&typeof m.dish.t==='string'&&m.dish.t.trim()&&/^[-_A-Za-z0-9]{11}$/.test(m.dish.v||''))o.dish={t:m.dish.t.replace(/[<>]/g,'').slice(0,90),v:m.dish.v,n:String(m.dish.n||'').replace(/[<>]/g,'').slice(0,160)};      // 3.07: طبق «مطبخ الورقة» وفيديو يوتيوب بتاعه
      return o;
    });
    meals.forEach(function(m,j){m.items.forEach(function(it){
      var f=by[it.id];
      requireOk(f&&!f.draft&&data.avoid.indexOf(it.id)<0&&x.xIds.indexOf(it.id)<0);
      if(/^Z/.test(it.id)){requireOk(extra.some(function(a){return a.id===it.id;}));used[it.id]=f;}
      requireOk(Ath.addItem(plan,AD,i,j,it.id,it.g,x,ctx).ok);
      var items=d.meals[j].items;items[items.length-1].lock=!!it.lock;
    });});Ath.dayStats(d);
  });
  plan.g3Foods=Object.values(used);plan.g3=true;
  updated.g3Prefs=data.prefs;
  var check=Ath.validatePlan(x,plan,AD,{ctx:ctx,check:athCheckT,reviewOk:true});
  requireOk(check.complete&&!check.blocking.some(function(e){return e.code!=='OFF_TARGET';}));
  updated.plan=plan;
  var gen=genOf(updated);if(b){gen.rev=Date.now();gen.revSig=gsRevSig(updated);}gsSetStep(gen,3);gen.gsView='ed';gen.revSig=gsRevSig(updated);
  return updated;
}
Object.assign(A,{gsPaper3:async function(){
 var c=cur();if(!gsOn(c)||!(g3First(c)?genBodyOk(c):gsReady(c)))return toast(g3First(c)?'أكمل الاسم والجنس والعمر والوزن والطول أولًا':'أكمل بيانات العميل وأكّد الفحص في الاحتياج أولًا');
 if(document.getElementById('g3shell'))return;
 var sig=JSON.stringify([c.plan,gsRevSig(c),Ath.targetSignature(c)]),frame=document.createElement('iframe'),shell=document.createElement('div'),busy=false;
 function check(){if(cur()!==c||!(g3First(c)?genBodyOk(c):gsReady(c))||sig!==JSON.stringify([c.plan,gsRevSig(c),Ath.targetSignature(c)]))throw Error('تغيّر الملف. أعد فتح الورقة');}
 function end(){window.removeEventListener('message',receive);shell.remove();document.body.style.overflow=old;GS.g3open=0;}
 function reply(obj){frame.contentWindow.postMessage(obj,'*');}
 var old=document.body.style.overflow;
 async function catalog(){
  var r=await fetch('/api/grams-foods',{cache:'no-store'});if(!r.ok)throw Error('تعذّر تحميل الأغذية');
  var a=(await r.json()).foods,ctx=athCtx(c);
  return a.filter(function(f){return /^Z[a-f0-9-]{36}$/.test(f.id)&&!c.diet&&!ctx.rules.length&&!ctx.allergens.length&&!(c.allergens||[]).length&&!Ath.blockedIds({foods:[f]},athCalc(c),ctx).length;});
 }
 async function receive(e){
  if(e.source!==frame.contentWindow||!e.data||!e.data.g3||busy)return;
  var data=e.data;busy=true;
  try{
   check();
   if(data.g3==='recipe'||data.g3==='photo'){
     var dish=String(data.dish||'').trim().slice(0,120);
     if(!dish||typeof rcpLinked!=='function'||!rcpLinked())throw Error('أدخل اسم الطبق وتأكد من ربط المساعد');
     if(!confirm('إرسال اسم الطبق إلى خدمة زنها؟ قد يستهلك رصيدًا. لا تُرسل بيانات العميل.'))return;
     if(data.g3==='photo'){
       var pic=await hxFetch('POST','/v1/ai/recipe-img',{prompt:dish},true);
       if(!pic||!pic.ok)throw Error('تعذّر إعداد الصورة');
       var img=await rcpShrink(pic.img,pic.mime);
       if(!/^data:image\/(webp|jpeg|png);base64,/.test(img))throw Error('صيغة غير مدعومة');
       check();reply({image:img});return;
     }
     var j=await hxFetch('POST','/v1/ai/food',{mode:'recipe',dish:dish,meal:'وجبة',foods:AD.foods.filter(function(f){return !f.draft;}).slice(0,80).map(function(f){return f.n+' — جم';})},true);
     if(!j||!j.ok||!Array.isArray(j.ingredients)||!j.ingredients.length)throw Error('تعذّر اقتراح الطبق');
     check();reply({lines:j.ingredients.slice(0,25).map(function(t){return String(t).slice(0,170);}),meal:data.meal});return;
   }
   if(data.g3!=='save')return;
   var extras=extra.length?await catalog():[];
   check();var next=g3Stage(c,data,extras);
   if(!confirm('راجعت بيانات العميل والمرحلة والأهداف والاستبعادات؟ ستُحفظ مسودة الأسبوع بأهداف يومية مستقلة عن التدريب، وتُؤرشف الخطة السابقة إن وجدت، دون إرسال.'))return;
   if(c.plan&&!(await arSave(c,'manual')))throw Error('تعذّر أرشفة الخطة السابقة');
   check();
   if(saveC===c){clearTimeout(saveT);saveT=0;}
   var written=saveQ.then(function(){check();return dbPut('clients',next);});
   saveQ=written.catch(function(){});await written;Object.assign(c,next);end();S.page=0;S.athDay=0;main();toast('حُفظت المسودة. راجع الخطة قبل الإرسال');
  }catch(err){reply({error:err.message||'تعذر إتمام العملية'});}finally{busy=false;}
 }
 try{
  var res=await fetch('/grams-v3.html',{cache:'no-store'}),html=await res.text();if(!res.ok||html.indexOf('/*G3BOOT*/')<0)throw Error('نسخة الورقة غير متاحة');
  var extra=[];try{extra=await catalog();}catch(ignore){toast('القاعدة الأساسية فقط. تعذّر جلب الإضافات');}
  check();if(document.getElementById('g3shell'))return;
  extra.forEach(function(f){Ath.index(AD)[f.id]=f;});
  var x=athCalc(c),avoid=Ath.blockedIds(AD,x,athCtx(c)).filter(function(id){return !Ath.index(AD)[id].draft;});
  var state={age:+c.age,sex:c.sex,weight:+c.weight,height:+c.height,activity:AD.activity.findIndex(function(a){return a[0]===c.activity;}),phase:AD.phases.findIndex(function(p){return p.n===c.phase;}),avoid:avoid};
  if(state.activity<0)state.activity=2;if(state.phase<0)state.phase=2;
  if(c.plan&&c.plan.g3&&c.plan.days.every(function(d){return d.meals.every(function(m){return m.items.every(function(it){return extra.concat(AD.foods).some(function(f){return !f.draft&&f.id===it.id;});});});})){
    var p=c.g3Prefs||{};
    if(p.manual){state.manual=p.manual;state.cycle=p.cycle;state.offset=p.offset;state.custom=p.custom;state.stars=p.stars;state.faves=(p.faves||[]).filter(function(m){return m.items.every(function(it){return AD.foods.concat(extra).some(function(f){return f.id===it.id&&!f.draft;});});});
      state.avoid=Array.from(new Set(avoid.concat((p.avoid||[]).filter(function(id){return AD.foods.concat(extra).some(function(f){return !f.draft&&f.id===id;});}))));}
    state.days=c.plan.days;state.counts=state.days.map(function(d){return d.meals.length;});state.page=2;
  }
  var payload={state:state,extra:extra,context:{bf:c.bf,bmrF:c.bmrF},smartKitchen:g3Smart()};      // 3.06: «مطبخ الورقة» تجريبي: شغّال في المعاينة والنسخة المحلية بس
  shell.id='g3shell';shell.style.cssText='position:fixed;inset:0;z-index:2147483646;background:white;display:flex;flex-direction:column';
  var close=document.createElement('button');close.textContent='× إغلاق الورقة والعودة للملف';close.onclick=function(){if(!busy&&confirm('إغلاق الورقة دون حفظ التعديلات المفتوحة؟')){end();if(g3First(c)&&!gsHas(c)&&A.genExit)A.genExit();}};
  frame.setAttribute('sandbox','allow-scripts allow-modals allow-popups allow-popups-to-escape-sandbox');frame.title='الورقة الذكية';frame.style.cssText='width:100%;flex:1;border:0';
  window.addEventListener('message',receive);frame.srcdoc=html.replace('/*G3BOOT*/',function(){return 'window.GRAMS_BOOT='+JSON.stringify(payload).replace(/</g,'\\u003c')+';';});
  shell.zsEnd=function(){end();main();};      // 3.09: الجلسة بتقفل نسخة العضو لما المحاضر يقفل
  GS.g3open=1;shell.append(close,frame);document.body.appendChild(shell);document.body.style.overflow='hidden';
 }catch(err){toast(err.message);}
}});
function g3Smart(){try{if(localStorage.getItem('zk-smart')==='0')return false;}catch(e){}return true;}      // 3.07: شغّال في الأصلي بطلب المالك (zk-smart=0 يرجّع المطبخ القديم)
