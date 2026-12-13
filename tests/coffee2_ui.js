// Run after loading the standalone preview in a fresh disposable profile.
setTimeout(async function(){
 var n=0,q=function(s){return document.querySelector(s);};
 function ok(v){if(!v)throw Error('assertion '+n);n++;}
 function hit(a,v){var s='[data-cs="'+a+'"]'+(v===undefined?'':'[data-arg="'+v+'"]');if(!q(s))throw Error(s);q(s).click();}
 function put(s,t){var el=q(s);el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));}
 async function go(t){ncGo('#nc/desk/'+t);await Promise.resolve();ok(q('.cs-panel'));ok(q('#cs-work').scrollWidth<=q('#cs-work').clientWidth+2);}
 try{
  ok(q('[data-nc=library]'));ok(NCSources.length===42&&new Set(NCSources.map(function(x){return x.url;})).size===42);
  ncGo('#nc/library');ok(document.querySelectorAll('.zl-tile').length===61);
  q('[data-z="info"][data-id="b0"]').click();q('[data-z=read]').click();q('[data-z=next]').click();ok(q('article').textContent.indexOf('الجدول')>=0);
  q('[data-z=close]').click();
  await go('study');hit('timer',5);ok(q('#cs-time').textContent.indexOf('٥')>=0);
  put('#cs-text','WEBVTT\n\n00:00:03.000 --> 00:00:04.000\nاختبار أول\n\n00:00:09.000 --> 00:00:10.000\nAnother line');
  hit('parse');ok(document.querySelectorAll('[data-cs=clip]').length===2);
  put('#cs-search','another');ok(document.querySelectorAll('[data-cs=clip]').length===1);
  hit('clip',1);hit('excerpt',1);window.prompt=function(){return 'سؤال التمرين';};hit('flash',1);
  await go('cards');ok(q('.cs-entry').textContent.indexOf('Another line')>=0);hit('rate',1);ok(!q('[data-cs=rate]'));
  await go('clinic');hit('step',1);hit('step',2);put('[data-field=c0pc]','50');put('[data-field=c0pp]','20');put('[data-field=c0pf]','30');ok(q('#cs-grams').textContent.indexOf('جرام')>=0);put('[data-field=c0m0]','١٩٠٠');ok(q('#cs-total').textContent.indexOf('اكتمل')>=0);put('[data-field=c0plan]','وجبات تناسب الدوام');hit('step',3);hit('step',4);hit('finish');
  await go('lab');put('[data-field=r0v0]','ورقة أ');put('[data-field=r1v0]','ورقة ب');hit('compare');
  await go('club');hit('request');await Promise.resolve();ok(q('#cs-community').textContent.indexOf('سؤال التمرين')>=0);
  await go('daily');put('[data-field]','إجابة');hit('daily');
  await go('cards');ok(document.querySelectorAll('.cs-entry').length>=4);
  ncGo('#nc/new');NCA.cwSet('type:case');ok(NCX.cw.d.priv==='invite'&&!NCX.cw.d.perms.ai);
  await go('clinic');hit('step',1);hit('step',2);ok(q('[data-field=c0plan]').value==='وجبات تناسب الدوام');
  window.confirm=function(){return true;};hit('demoBudget');hit('generate');ok(document.querySelectorAll('#cs-training section').length===2);ok(document.querySelectorAll('#cs-training details').length===8);ok(document.querySelectorAll('#cs-training li').length>8);
  put('[data-field=c0plan]','تغيّر النص');ok(q('#cs-training li'));put('[data-field=c0m0]','350');ok(!q('#cs-training li'));
  ncGo('#nc/library');put('#zl-q','renal');q('#zl-q').oninput();ok(q('.zl-meta').textContent.indexOf('الكلى')>=0);
  document.title='PASS '+n;
 }catch(e){document.title='FAIL '+n+' '+e.message;}
},1500);
