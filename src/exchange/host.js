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
    return '<section class="ucard"><div class="row"><button data-a="exStudioOpen">فتح استوديو الحصص</button></div><small>انقل الحصص أو قسّمها أو بدّل الأصناف. الحفظ يخص أيام هذا الأسبوع، وإعادة التوليد من القوالب تستبدل التعديلات.</small></section>' + original;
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
  A.exStudioOpen = function () {
    if (active) return;
    var c=cur(), initial, original, plan;
    try {
      guard(c); plan=c.plan; original=JSON.stringify(plan);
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
    var boot=Object.assign({day:typeof S.page==='number'&&S.page>=0&&S.page<7?S.page:0},initial);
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
      guard(c);
      if (plan!==c.plan || original!==JSON.stringify(c.plan)) throw Error('تغيّرت الخطة أثناء التعديل. أعد فتح الاستوديو.');
    }
    function receive(e) {
      if (busy || e.source!==frame.contentWindow || !e.data) return;
      var data=e.data;
      if (data.event==='zen-ex-close') { if(data.dirty)cancel();else end();return; }
      if (data.event!=='zen-ex-save') return;
      busy=true;
      try {
        current();
        var staged=ZenExchange.stage(E,D,inputs(c),plan,data.state,initial);
        var message='تعديل '+staged.changed+' وجبة في الأسبوع الحالي. سيتم حفظ نسخة سابقة في الأرشيف. لا يتم إرسال الخطة.';
        if (data.residual) message+='\nاختلاف عن المحفظة في '+data.residual+' يوم.';
        if (staged.check.warn) message+='\nأيام تحتاج مراجعة: '+staged.check.warn;
        if (!confirm(message+'\nحفظ التعديلات؟')) {fail('');return;}
        arSave(c,'manual').then(function(archive){
          if (!archive) throw Error('تعذّر حفظ النسخة السابقة. لم تتغير الخطة.');
          current();
          var result=ZenExchange.stage(E,D,inputs(c),plan,data.state,initial);
          var updated=Object.assign({},c,{plan:result.plan, exchangePrefs:result.prefs,updated:Date.now()});
          if (saveC===c) { clearTimeout(saveT); saveT=0; }
          saveQ=saveQ.then(function(){current();return dbPut('clients',updated);});
          var written=saveQ;
          saveQ=written.catch(function(){});
          return written.then(function(){
            c.plan=result.plan; c.exchangePrefs=result.prefs; c.updated=updated.updated;
            end();
            if (cur()===c) {S.page=Number.isInteger(data.day)&&data.day>=0&&data.day<7?data.day:0;main();toast('حُفظت تعديلات الأسبوع. راجع الخطة قبل الإرسال.');}
          });
        }).catch(function(err){fail(err.message||'تعذّر الحفظ. حاول مرة أخرى.');});
      } catch(err) {fail(err.message||'تعذّر تطبيق التعديلات');}
    }
    shell.addEventListener('cancel',function(e){e.preventDefault();cancel();});
    shell.appendChild(frame);document.body.appendChild(shell);
    window.addEventListener('message',receive);active=true;shell.showModal();
  };
})();
