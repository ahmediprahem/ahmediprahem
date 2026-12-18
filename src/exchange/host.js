// Additional editor for a generated exchange week. All save decisions live in the parent.
(function () {
  var active = false;
  function eligible(c) {
    return c && c.kind !== 'athlete' && c.plan && c.plan.method === 'eqv' &&
      c.plan.days && c.plan.days.length === 7 && planOf(c).src === 'engine';
  }
  var pages = f246Pages;
  f246Pages = function (c) {
    var original = pages.apply(this, arguments);
    if (!eligible(c)) return original;
    return '<section class="ucard"><div class="row">'+(c.plan.flow295?'<button data-a="exFlowOpen" data-v="edit">فتح مسار الحصص</button>':'')+'<button data-a="exStudioOpen">فتح استوديو الحصص</button><button class="sec" data-a="exStudioOpen" data-v="free">توزيع حر</button></div><small>انقل الحصص أو قسّمها أو بدّل الأصناف. الحفظ يخص أيام هذا الأسبوع، وإعادة التوليد من القوالب تستبدل التعديلات.</small></section>' + original;
  };
  function inputs(c) {
    var data = ec(c);
    delete data.plan;
    return data;
  }
  function guard(c) {
    if (!eligible(c) || cur() !== c) throw Error('ارجع لملف العميل الصحيح');
    if (!genOf(c).rev) throw Error('اعتمد فحص السلامة أولًا');
    if (f246Stale(c)) throw Error('القائمة تغيّرت. حدّث الخطة من الوجبات قبل فتح الاستوديو.');
    if (!ZenExchange.sameTarget(E,D,inputs(c),c.plan)) throw Error('الاحتياج تغيّر. راجع الأهداف وأعد توليد الخطة.');
  }
  var send = A.hxSendPlan;
  if (send) A.hxSendPlan = function () {
    var c=cur();
    if (eligible(c) && c.plan.exchangeEdited) {
      try {
        guard(c);
        ZenExchange.read(E,D,inputs(c),c.plan);
        if (E.checkPlan(c.plan,D).st==='block' || c.plan.days.some(function(d){return d.slots.some(function(s){return !s.lines.length;});}))
          throw Error('راجع الأيام الممنوعة أو الوجبات الفارغة قبل الإرسال');
      } catch (e) { toast(e.message); return; }
    }
    return send.apply(this,arguments);
  };
  A.exStudioOpen = function (mode) {
    if (active) return;
    var c=cur(), initial, original, plan;
    try {
      var fresh=mode==='new', previous=c.plan;
      original=JSON.stringify(previous);
      if(fresh){
        if(!c.name||!c.sex||c.kind==='athlete'||!genOf(c).rev)throw Error('أكمل البيانات وفحص السلامة');
        var input=inputs(c);
        input.baseCounts=genCounts(c).cn.slice();
        delete input.eqvDays;delete input.dayCounts;delete input.mealDist;delete input.eqvPicks;delete input.eqvBank;
        plan=E.eqvPlan(input,D);
        plan.eqv.dist=genDist(c);
        var signature=typeof f246Sig==='function'?f246Sig(c):null;
        plan.days.forEach(function(day){
          day.exchangeStudio={free:true,goal:input.baseCounts.slice()};
          day.slots.forEach(function(s){s.lines=[];s.meal='';delete s.fav;delete s.mealLabel;});
        });
      }else{guard(c);plan=c.plan;}
      initial=ZenExchange.read(E,D,inputs(c),plan);
    } catch (e) {toast(e.message);return;}
    var shell=document.createElement('dialog'), frame=document.createElement('iframe'), busy=false;
    frame.title='استوديو الحصص';
    frame.setAttribute('sandbox','allow-scripts allow-modals');
    shell.setAttribute('aria-label',frame.title);
    shell.style.cssText='width:100vw!important;max-width:none!important;height:100%!important;max-height:none!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;overflow:hidden!important';
    frame.style.cssText='width:100%;height:100%;display:block;border:none;background:#f3f7f8';
    var fonts=Array.from(document.querySelectorAll('style')).map(function(s){
      return (s.textContent.match(/@font-face[^}]+}/g)||[]).filter(function(x){return /Hissa Plex|Zenha Head/.test(x);}).join('');
    }).join('');
    var boot=Object.assign({free:mode==='free',ai:typeof rcpLinked==='function'&&!!rcpLinked(),day:typeof S.page==='number'&&S.page>=0&&S.page<7?S.page:0},initial);
    var html=new TextDecoder().decode(Uint8Array.from(atob('__VIEW64__'),function(x){return x.charCodeAt(0);}));
    frame.srcdoc=html.replace('/*HOST_FONTS*/',function(){return fonts;}).replace('__BOOT__',function(){
      return JSON.stringify(boot).replace(/</g,'\\u003c');
    });
    function end() {
      active=false; window.removeEventListener('message',receive);
      shell.close(); shell.remove();
    }
    function cancel() { if (!busy && confirm('تغلق الاستوديو من غير حفظ التعديلات؟')) end(); }
    function fail(message) {
      busy=false;
      frame.contentWindow.postMessage({event:'zen-ex-result',message:message},'*');
    }
    function current() {
      if(!fresh)guard(c);
      else if(cur()!==c||!genOf(c).rev||(signature!==null&&signature!==f246Sig(c)))throw Error('راجع الملف وفحص السلامة');
      if (previous!==c.plan || original!==JSON.stringify(c.plan)) throw Error('تغيّرت الخطة أثناء التعديل. أعد فتح الاستوديو.');
    }
    var pending=false, suggestions=new Map();
    async function assist(data){
      function reply(value){ if(frame.contentWindow)frame.contentWindow.postMessage(Object.assign({event:'zen-v4-response',token:data.token},value),'*'); }
      if(pending)return reply({error:'انتظر انتهاء الطلب السابق'});
      pending=true;
      try{
        current();
        if(!boot.ai||!rcpLinked())throw Error('اربط المساعد من إعدادات زنها');
        if(data.photo){
          var recipe=suggestions.get(data.photo);
          if(!recipe)throw Error('اطلب وصفة أولًا');
          if(!confirm('توليد صورة بالاتصال بخدمة زنها؟'))throw Error('أُلغي الطلب');
          var pic=await hxFetch('POST','/v1/ai/recipe-img',{prompt:recipe.prompt},true);
          if(!pic||!pic.ok)throw Error('لم تتوفر صورة');
          recipe.image=await rcpShrink(pic.img,pic.mime);
          if(!/^data:image\/(webp|jpeg|png);base64,/.test(recipe.image))throw Error('صورة غير صالحة');
          current();reply({image:recipe.image});return;
        }
        var dish=String(data.dish||'').trim().slice(0,80);
        if(!dish)throw Error('أدخل اسم الطبق');
        if(!confirm('إرسال اسم الطبق فقط مع قائمة الأصناف إلى مساعد زنها؟'))throw Error('أُلغي الطلب');
        var j=await hxFetch('POST','/v1/ai/food',{mode:'recipe',dish:dish,meal:'وجبة',foods:rcpFoods(dish)},true);
        if(!j||!j.ok||!Array.isArray(j.ingredients)||!j.ingredients.length)throw Error('تعذّر إعداد الوصفة');
        var calc=rcpCalc({ingredients:j.ingredients});
        if(calc.rows.length!==j.ingredients.length)throw Error('تعذّر مطابقة كل المكونات');
        var items=calc.rows.map(function(x){
          var id=initial.foods.findIndex(f=>f&&f.n===x.food);
          if(id<0||!x.include||x.status!=='ok'||!(x.eR>0&&x.eR<=100))throw Error('مكوّن مستبعد أو يحتاج مراجعة يدوية');
          return {id:id,e:x.eR};
        });
        current();
        var name=String(j.title||dish).slice(0,80);
        suggestions.set(data.token,{prompt:String(j.img||name).slice(0,500),items:items,name:name});
        reply({name:name,items:items});
      }catch(err){reply({error:err.message||'تعذّر الاتصال'});}finally{pending=false;}
    }
    function attachImages(result,state){
      result.plan.days.forEach(function(day,i){day.slots.forEach(function(s,j){
        var a=state.days[i].meals[j], r=suggestions.get(a.photo);
        if(r&&r.image&&a.dish===r.name&&JSON.stringify(r.items.map(x=>[x.id,x.e]))===JSON.stringify(a.items.map(x=>[x.id,x.e])))s.exchangePhoto=r.image;
      });});
    }
    function receive(e) {
      if (busy || e.source!==frame.contentWindow || !e.data) return;
      var data=e.data;
      if (data.event==='zen-ex-video') { zxVideo(data);return; }
      if (data.event==='zen-ex-close') { if(data.dirty)cancel();else end();return; }
      if(data.event==='zen-v4-ai'){assist(data);return;}
      if (data.event!=='zen-ex-save') return;
      busy=true;
      try {
        current();
        var staged=ZenExchange.stage(E,D,inputs(c),plan,data.state,initial);
        var message='تعديل '+staged.changed+' وجبة في الأسبوع الحالي. سيتم حفظ نسخة سابقة في الأرشيف. لا يتم إرسال الخطة.';
        if(fresh)message=previous?'استبدال الأسبوع الحالي بعد أرشفته؟':'حفظ أسبوع جديد في الملف دون إرسال؟';
        if (data.residual) message+='\nاختلاف عن المحفظة في '+data.residual+' يوم.';
        if (staged.check.warn) message+='\nأيام تحتاج مراجعة: '+staged.check.warn;
        if (!confirm(message+'\nحفظ التعديلات؟')) {fail('');return;}
        (previous?arSave(c,'manual'):Promise.resolve(true)).then(function(archive){
          if (!archive) throw Error('تعذّر حفظ النسخة السابقة. لم تتغير الخطة.');
          current();
          var result=ZenExchange.stage(E,D,inputs(c),plan,data.state,initial);
          attachImages(result,data.state);
          var updated=Object.assign({},c,{plan:result.plan, exchangePrefs:result.prefs,updated:Date.now()});
          if(fresh){
            updated.planSrc=''; updated.gen=Object.assign({},c.gen,{step:5,es:5});
            if(typeof f246Sig==='function')updated.plan.f246sig=f246Sig(updated);
          }
          if (saveC===c) { clearTimeout(saveT); saveT=0; }
          saveQ=saveQ.then(function(){current();return dbPut('clients',updated);});
          var written=saveQ;
          saveQ=written.catch(function(){});
          return written.then(function(){
            if(fresh){c.planSrc='';c.gen=updated.gen;} c.plan=result.plan; c.exchangePrefs=result.prefs; c.updated=updated.updated;
            end();
            if (cur()===c) {S.page=Number.isInteger(data.day)&&data.day>=0&&data.day<7?data.day:0;main();toast('حُفظت تعديلات الأسبوع. راجع الخطة قبل الإرسال.');}
          });
        }).catch(function(err){fail(err.message||'تعذّر الحفظ. حاول مرة أخرى.');});
      } catch(err) {fail(err.message||'تعذّر تطبيق التعديلات');}
    }
    shell.addEventListener('cancel',function(e){e.preventDefault();cancel();});
    shell.appendChild(frame);document.body.appendChild(shell);
    window.addEventListener('message',receive);active=true;zsShow(shell);
  };
  // ---------- 2.95 مسار الحصص الكامل: «خطة جديدة» من ملف العميل تبدأ بالاحتياج داخل نفس إطار الاستوديو
  function frameShell(title){
    var shell=document.createElement('dialog'), frame=document.createElement('iframe');
    frame.title=title;
    frame.setAttribute('sandbox','allow-scripts allow-modals allow-downloads');
    shell.setAttribute('aria-label',title);
    shell.className='exflow';
    shell.style.cssText='width:100vw!important;max-width:none!important;height:100%!important;max-height:none!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;overflow:hidden!important';
    frame.style.cssText='width:100%;height:100%;display:block;border:none;background:#f4f7fa';
    var fonts=Array.from(document.querySelectorAll('style')).map(function(s){
      return (s.textContent.match(/@font-face[^}]+}/g)||[]).filter(function(x){return /Hissa Plex|Zenha Head/.test(x);}).join('');
    }).join('');
    return {shell:shell,frame:frame,fonts:fonts};
  }
  var PROFILE=['bmrF','n48','age','weight','height','sex','activity','goal','kcalManual','macroMode','choPct','proPct','fatPct','allergens'];
  function flowClient(c,cfg){
    var x=inputs(c); delete x.flowDraft;
    if(!cfg)return x;
    var acts=D.settings.activity.map(function(a){return a[0];}), goals=D.settings.goals.map(function(g){return g[0];});
    if(!(cfg.age>=18&&cfg.age<=100&&cfg.w>=35&&cfg.w<=250&&cfg.h>=120&&cfg.h<=225&&acts[cfg.act]&&goals[cfg.goal]))throw Error('راجع بيانات الاحتياج');
    if(!Array.isArray(cfg.p)||cfg.p.length!==3||cfg.p.some(function(v){return !(v>=5&&v<=90);})||cfg.p[0]+cfg.p[1]+cfg.p[2]!==100)throw Error('مجموع الماكروز لا يساوي 100٪');
    if(!Array.isArray(cfg.exclude)||cfg.exclude.some(function(i){return !D.allergens[i];}))throw Error('استثناء غير صالح');
    if(!cfg.chosen||!cfg.chosen.bmrF||!cfg.chosen.act||!cfg.chosen.goal||!E.BMRF.some(function(q){return q[0]===cfg.bmrF;}))throw Error('اختر المعادلة والنشاط والهدف');
    Object.assign(x,{bmrF:cfg.bmrF,n48:Object.assign({},x.n48,{bmrF:1,activity:1,goal:1}),age:+cfg.age,weight:+cfg.w,height:+cfg.h,sex:cfg.sex?'أنثى':'ذكر',activity:acts[cfg.act],goal:goals[cfg.goal],kcalManual:+cfg.k>0?+cfg.k:0,allergens:cfg.exclude.map(function(i){return D.allergens[i].label;})});
    if(cfg.touched)Object.assign(x,{macroMode:'manual',choPct:cfg.p[0]/100,proPct:cfg.p[1]/100,fatPct:cfg.p[2]/100});
    else x.macroMode=cfg.mode||x.macroMode;
    return x;
  }
  // 3.09: جوه «جلسة الخطة» النافذة بتتفتح تحت شريط الجلسة (المايك والإيد والرجوع للغرفة يفضلوا ظاهرين)
  // 3.17 فيديو «مطبخ الورقة»: الاستوديو في إطار مقفول (sandbox) فيوتيوب مايشتغلش جواه، فبيطلب من الصفحة تشغله في نافذة فوقه
  function zxVideo(d){
    var id=String(d.v||'');if(!/^[-_a-zA-Z0-9]{11}$/.test(id))return;
    var old=document.getElementById('zxvideo');if(old)old.remove();
    var t=String(d.t||'').replace(/[<>&"]/g,'').slice(0,90),dl=document.createElement('dialog');dl.id='zxvideo';dl.setAttribute('aria-label','فيديو '+t);
    dl.style.cssText='width:min(960px,94vw)!important;max-width:none!important;padding:0!important;border:0!important;border-radius:16px!important;background:#0c1f1b!important;overflow:hidden!important';
    dl.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;color:#fff"><b style="flex:1;font-size:15px;color:#fff!important">'+t+'</b><a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer" style="color:#cfe9e2!important;font-size:13px">افتح على يوتيوب ↗</a><button type="button" aria-label="إغلاق" style="background:#ffffff26!important;color:#fff!important;border:0!important;border-radius:50%!important;width:34px!important;height:34px!important;min-height:0!important;padding:0!important;font-size:18px!important;box-shadow:none!important;cursor:pointer">×</button></div><div style="aspect-ratio:16/9;background:#000"><iframe title="'+t+'" src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="width:100%;height:100%;border:0;display:block"></iframe></div>';
    dl.querySelector('button').onclick=function(){dl.close();};dl.addEventListener('close',function(){dl.remove();});
    dl.addEventListener('click',function(e){if(e.target===dl)dl.close();});
    document.body.appendChild(dl);dl.showModal();
  }
  function zsShow(shell){
    if(!document.body.classList.contains('ns-session')){shell.showModal();return;}
    shell.classList.add('zsx');['position:fixed','top:var(--nsh,56px)','bottom:0','inset-inline:0','height:auto','max-height:none','z-index:2147482995','margin:0'].forEach(function(r){var i=r.indexOf(':');shell.style.setProperty(r.slice(0,i),r.slice(i+1),'important');});
    shell.show();
  }
  A.exFlowOpen = function (mode) {
    if (active) return;
    var c=cur(), boot, edit=mode==='edit', original;
    try{
      if(!c||!c.name)throw Error('اكتب اسم العميل أولًا');
      if(c.kind==='athlete')throw Error('خطة الرياضي من استوديو الجرامات');
      if(edit&&!(eligible(c)&&c.plan.flow295))throw Error('افتح الخطة من مكانها المعتاد');
      original=JSON.stringify(c.plan||null);
      var x=flowClient(c), prefs=c.exchangePrefs||{}, foods=ZenExchange.flowFoods(D), map=Object.create(null);
      foods.forEach(function(f,i){if(f)map[f.n]=i;});
      boot={flow:true,D:D,client:x,foods:foods,groups:D.groups,ex:D.EX,week:D.days.map(function(n){return {name:n};}),layouts:[],bank:ZenExchange.flowBank(E,D,x),
        state:{days:[],fav:(prefs.fav||c.love||[]).map(function(n){return map[n];}).filter(function(i){return i!=null;}),recipes:(prefs.recipes||[]).filter(function(r){return r.items.every(function(i){return map[i.name]!=null;});}).map(function(r){return {name:r.name,items:r.items.map(function(i){return {id:map[i.name],e:i.e,lock:false};})};})},
        day:0,ai:typeof rcpLinked==='function'&&!!rcpLinked(),rev:!!genOf(c).rev,draft:edit?null:(c.flowDraft||null),base:original.length+':'+(c.updated||0),
        plan:edit?ZenExchange.toFlow(E,D,x,c.plan):null,w4:!!E.W4};      // مراجعة Wave4: نفس مفتاح الكمية الموحّدة داخل الاستوديو
    }catch(e){toast(e.message);return;}
    var o=frameShell('مسار الحصص'), shell=o.shell, frame=o.frame, busy=false, suggestions=new Map(), pending=false;
    var html=new TextDecoder().decode(Uint8Array.from(atob('__VIEW64__'),function(x){return x.charCodeAt(0);}));
    frame.srcdoc=html.replace('/*HOST_FONTS*/',function(){return o.fonts;}).replace('__BOOT__',function(){return JSON.stringify(boot).replace(/</g,'\\u003c');});
    function post(v){if(frame.contentWindow)frame.contentWindow.postMessage(v,'*');}
    // زر الرجوع في المتصفح/الجوال: مدخل حارس في السجل بنفس العنوان؛ الرجوع ينقل مرحلة للخلف داخل المسار، ومن الاحتياج يغلقه
    var guard=false, popAfter=null;
    function pushGuard(){try{history.pushState({zflow:1},'',location.href);guard=true;}catch(e){guard=false;}}
    function onPop(){
      if(popAfter){var f=popAfter;popAfter=null;f();return;}
      if(!active)return;
      pushGuard(); if(!busy)post({event:'zen-flow-back'});
    }
    function end(after){
      active=false;window.removeEventListener('message',receive);shell.close();shell.remove();
      var done=false, fin=function(){if(done)return;done=true;popAfter=null;window.removeEventListener('popstate',onPop);if(after)after();};
      if(!guard)return fin();
      guard=false;popAfter=fin;setTimeout(fin,600);try{history.back();}catch(e){fin();}
    }
    function same(){if(cur()!==c)throw Error('ارجع لملف العميل الصحيح');if(original!==JSON.stringify(c.plan||null))throw Error('تغيّرت خطة العميل أثناء العمل. أغلق المسار وافتحه من جديد.');}
    function persist(){
      if (saveC===c) { clearTimeout(saveT); saveT=0; }
      var updated=Object.assign({},c);
      saveQ=saveQ.then(function(){return dbPut('clients',updated);});
      var written=saveQ; saveQ=written.catch(function(){}); return written;
    }
    function draft(d){
      if(!d||d.client!==(c.code||'')||cur()!==c)return;
      c.flowDraft=Object.assign({},d,{at:Date.now()});
      persist().then(function(){post({event:'zen-flow-ack',message:'✓ محفوظ كمسودة'});}).catch(function(){post({event:'zen-flow-ack',message:'تعذّر حفظ المسودة'});});
    }
    async function assist(data){
      function reply(value){post(Object.assign({event:'zen-v4-response',token:data.token},value));}
      if(pending)return reply({error:'انتظر انتهاء الطلب السابق'});
      pending=true;
      try{
        if(cur()!==c)throw Error('ارجع لملف العميل الصحيح');
        if(!boot.ai||!rcpLinked())throw Error('اربط المساعد من إعدادات زنها');
        if(data.photo){
          var recipe=suggestions.get(data.photo);
          if(!recipe)throw Error('اطلب وصفة أولًا');
          if(!confirm('توليد صورة بالاتصال بخدمة زنها؟'))throw Error('أُلغي الطلب');
          var pic=await hxFetch('POST','/v1/ai/recipe-img',{prompt:recipe.prompt},true);
          if(!pic||!pic.ok)throw Error('لم تتوفر صورة');
          recipe.image=await rcpShrink(pic.img,pic.mime);
          if(!/^data:image\/(webp|jpeg|png);base64,/.test(recipe.image))throw Error('صورة غير صالحة');
          if(cur()!==c)throw Error('ارجع لملف العميل الصحيح');
          reply({image:recipe.image});return;
        }
        var dish=String(data.dish||'').trim().slice(0,80);
        if(!dish)throw Error('أدخل اسم الطبق');
        if(!confirm('إرسال اسم الطبق فقط مع قائمة الأصناف إلى مساعد زنها؟'))throw Error('أُلغي الطلب');
        var j=await hxFetch('POST','/v1/ai/food',{mode:'recipe',dish:dish,meal:'وجبة',foods:rcpFoods(dish)},true);
        if(!j||!j.ok||!Array.isArray(j.ingredients)||!j.ingredients.length)throw Error('تعذّر إعداد الوصفة');
        var calc=rcpCalc({ingredients:j.ingredients});
        if(calc.rows.length!==j.ingredients.length)throw Error('تعذّر مطابقة كل المكونات');
        var items=calc.rows.map(function(x){
          var id=boot.foods.findIndex(function(f){return f&&f.n===x.food;});
          if(id<0||!x.include||x.status!=='ok'||!(x.eR>0&&x.eR<=100))throw Error('مكوّن مستبعد أو يحتاج مراجعة يدوية');
          return {id:id,e:x.eR};
        });
        if(cur()!==c)throw Error('ارجع لملف العميل الصحيح');
        var name=String(j.title||dish).slice(0,80);
        suggestions.set(data.token,{prompt:String(j.img||name).slice(0,500),items:items,name:name});
        reply({name:name,items:items});
      }catch(err){reply({error:err.message||'تعذّر الاتصال'});}finally{pending=false;}
    }
    function saveFlow(d){
      busy=true;
      var cfg=d&&d.config, result, profile;
      try{
        same();
        if(!d||d.client!==(c.code||''))throw Error('المسودة لا تخص هذا العميل');
        profile=flowClient(c,cfg);
        result=ZenExchange.compose(E,D,profile,d.state);
        var msgx=(c.plan?'استبدال الخطة الحالية بعد أرشفتها؟':'حفظ الخطة الجديدة في ملف العميل دون إرسال؟')+(result.check.warn?'\nأيام تحتاج مراجعة: '+result.check.warn:'');
        if(!confirm(msgx+'\nحفظ الخطة؟')){busy=false;post({event:'zen-flow-result'});return;}
      }catch(err){busy=false;post({event:'zen-flow-result',message:err.message||'تعذّر الحفظ'});return;}
      (c.plan?arSave(c,'manual'):Promise.resolve(true)).then(function(archived){
        if(!archived)throw Error('تعذّر حفظ النسخة السابقة. لم تتغير الخطة.');
        same();
        PROFILE.forEach(function(k){if(profile[k]===undefined)delete c[k];else c[k]=profile[k];});
        c.flowEconomy=!!cfg.economy;
        // صور الوصفات المقترحة تُرفق فقط إذا بقيت مكوّنات الطبق كما اقتُرحت
        result.plan.days.forEach(function(day,i){day.slots.forEach(function(s,j){
          var a=d.state.days[i].meals[j], r=suggestions.get(a.photo);
          if(r&&r.image&&a.dish===r.name&&JSON.stringify(r.items.map(function(x){return [x.id,x.e];}))===JSON.stringify(a.items.map(function(x){return [x.id,x.e];})))s.exchangePhoto=r.image;
          else if(a.image&&/^data:image\/(webp|jpeg|png);base64,/.test(a.image)&&a.dish&&(!a.link||a.link===JSON.stringify(a.items.map(function(x){return [x.id,x.e];}))))s.exchangePhoto=a.image;
        });});
        c.plan=result.plan; c.exchangePrefs=result.prefs; c.planSrc=''; c.need48=1;
        c.gen=Object.assign({},c.gen,{step:5,es:5,rev:genOf(c).rev||(cfg.rev?Date.now():null)});
        if(typeof genCounts==='function'){try{c.plan.eqv.counts=genCounts(c).cn.slice();c.plan.eqv.dist=genDist(c);}catch(e){}}
        if(typeof f246Sig==='function')c.plan.f246sig=f246Sig(c);
        delete c.flowDraft; c.updated=Date.now();
        original=JSON.stringify(c.plan);
        return persist();
      }).then(function(){busy=false;post({event:'zen-flow-result',saved:true,message:'✓ حُفظت الخطة في ملف العميل وأُرشفت السابقة. لم تُرسل بعد.'});})
        .catch(function(err){busy=false;post({event:'zen-flow-result',message:err.message||'تعذّر الحفظ. حاول مرة أخرى.'});});
    }
    function receive(e){
      if(e.source!==frame.contentWindow||!e.data)return;
      var data=e.data;
      if(data.event==='zen-ex-video'){zxVideo(data);return;}
      if(data.event==='zen-flow-draft'){if(!busy)draft(data.draft);return;}
      if(data.event==='zen-v4-ai'){assist(data);return;}
      if(busy)return;
      if(data.event==='zen-flow-close'){end(function(){if(cur()===c)main();});return;}
      if(data.event==='zen-flow-discard'||data.event==='zen-flow-cancel'){delete c.flowDraft;persist();if(data.event==='zen-flow-cancel'){end(function(){main();toast('أُلغيت الخطة الجديدة. الخطة المعتمدة لم تتغير.');});}return;}
      if(data.event==='zen-flow-save'){saveFlow(data.draft);return;}
      if(data.event==='zen-flow-send'){
        try{same();if(!eligible(c)||!c.plan.flow295)throw Error('احفظ الخطة أولًا');}catch(err){post({event:'zen-flow-result',message:err.message});return;}
        end(function(){main();if(A.hxSendPlan)A.hxSendPlan();});return;
      }
    }
    shell.addEventListener('cancel',function(e){e.preventDefault();end(main);});
    shell.zsEnd=function(){end(main);};
    shell.appendChild(frame);document.body.appendChild(shell);
    window.addEventListener('message',receive);active=true;zsShow(shell);
    window.addEventListener('popstate',onPop);pushGuard();
  };
  // المدخل الرئيسي: «خطة جديدة ← تلقائي بالمحرك» لعميل الحصص يفتح المسار الكامل (الرياضي يبقى على استوديو الجرامات)
  var go=A.st170go;
  if(go)A.st170go=function(v){
    var c=cur();
    if(v==='auto'&&c&&c.kind!=='athlete'){A.st170x();return A.exFlowOpen('new');}
    return go.apply(this,arguments);
  };
  // ---------- 2.97 (طلب المالك 2026-12-13): في «توليد الخطة» نظام الحصص يبدأ بالمسار الكامل، وبيانات العميل تُكتب مرة واحدة
  // نموذج بيانات العميل (الاسم والجنس والعمر والوزن والطول والحالة والحساسية) يُحفظ في ملفه، والمسار يقرؤها منه فلا تُكتب مرتين؛
  // المعادلة والنشاط والهدف تُختار مرة واحدة داخل «الاحتياج» وتُحفظ في الملف مع الخطة. الخطوات السابقة تبقى رابطًا ثانويًا،
  // وعملاء الخطط القديمة (قبل المسار) يبقون على مسارهم.
  var OLD297={};
  function flowFirst(c){
    if(!c||typeof f246On!=='function'||!f246On(c)||OLD297[c.code])return false;
    try{if(localStorage.getItem('zp_f297')==='0')return false;}catch(e){}
    if(c.plan&&c.plan.days)return !!c.plan.flow295;
    return !c.need48;      // بدأ الخطوات السابقة واعتمد احتياجها قبل 2.97: يكمل عليها
  }
  A.f297Old=function(){var c=cur();if(!c)return;OLD297[c.code]=1;main();toast('الخطوات السابقة: ابدأ بـ«الاحتياج»');};
  A.f297New=function(){var c=cur();if(!c)return;delete OLD297[c.code];main();};
  A.f297Go=function(){
    var c=cur();if(!c)return;
    if(!c.name){toast('اكتب اسم العميل أولًا');return;}
    if(!genBodyOk(c)){genOf(c).miss=1;main();toast('أكمل بيانات العميل المطلوبة أولًا');return;}
    var g=genOf(c);g.miss=0;GENX.edit=null;save();main();
    A.exFlowOpen(c.plan&&c.plan.flow295?'edit':'new');
  };
  if(typeof genClient==='function')genClient=(function(f){return function(c,g){
    var h=f.apply(this,arguments);if(!flowFirst(c))return h;
    if(h.indexOf('data-a="genEditData"')>=0&&h.indexOf('data-a="genStep" data-v="2"')<0)return h;      // الملخص: «الاحتياج» تحته يصبح بطاقة المسار
    var kinds=c.plan?'':'<div class="f297kind" style="margin-top:18px">'+genKindCards(c).replace(/^<h3>[^<]*<\/h3>/,'<h3>النظام</h3>').replace(/(data-v="ex"[\s\S]*?<small>)[^<]*/,'$1مسار الحصص: الاحتياج ← الأسبوع ← الحصص ← الاستوديو ← المراجعة')+'</div>';
    return h.replace(/<p class="genfoot"><button data-a="genStep" data-v="2">[^<]*<\/button><\/p>/,kinds+'<p class="genfoot"><button data-a="f297Go">التالي: مسار الحصص ‹</button></p>')
      .replace(/<button data-a="genStep" data-v="2">التالي: النظام ‹<\/button>/,'<button data-a="f297Go">التالي: مسار الحصص ‹</button>');
  };})(genClient);
  if(typeof g171Need==='function')g171Need=(function(f){return function(c){
    if(!flowFirst(c))return f.apply(this,arguments);
    var edit=!!(c.plan&&c.plan.flow295), dr=!edit&&c.flowDraft&&c.flowDraft.state;
    var known=[c.sex,+c.age?c.age+' سنة':'',+c.weight?c.weight+' كجم':'',+c.height?c.height+' سم':''].filter(Boolean).join(' • ');
    return '<section class="ucard f297card"><h3>مسار الحصص</h3>'
      +'<p>الاحتياج ← الأسبوع ← الحصص ← الاستوديو ← المراجعة، في شاشة واحدة.</p>'
      +'<p class="small">بيانات العميل تنتقل للمسار تلقائيًا'+(known?' ('+esc(known)+')':'')+'، فلا تكتبها مرة ثانية. داخل «الاحتياج» تختار المعادلة والنشاط والهدف مرة واحدة، وتُحفظ في ملف العميل مع الخطة.</p>'
      +'<p class="genfoot"><button data-a="f297Go">'+(edit?'فتح مسار الحصص ‹':dr?'أكمل المسودة في مسار الحصص ‹':'افتح مسار الحصص ‹')+'</button></p>'
      +'<p class="small"><button class="link" data-a="f297Old">أو استخدم الخطوات السابقة</button></p></section>';
  };})(g171Need);
  if(typeof genStepper==='function')genStepper=(function(f){return function(c,g){return flowFirst(c)&&(g.step||1)<=1?'':f.apply(this,arguments);};})(genStepper);
})();
