// Run in the standalone preview with an isolated browser profile.
(function(){
 var n=0;
 function check(ok){if(!ok)throw Error('step '+(n+1));n++;}
 function q(s){return document.querySelector('.zl '+s);}
 function click(a,id){q('[data-z="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).click();}
 function change(s,v){var el=q(s);el.value=v;(el.oninput||el.onchange).call(el);}
 try{
  if(!document.querySelector('.zl')&&NCX.preview)ncGo('#nc/library');
  check(document.querySelector('.zl').scrollWidth<=document.querySelector('.zl').clientWidth);
  check(document.querySelectorAll('.zl-tile').length===(typeof NCSources==='undefined'?19:61));
  change('#zl-sub','s6');check(document.querySelectorAll('.zl-tile').length===(typeof NCSources==='undefined'?1:4));
  change('#zl-kind','k0');check(q('.zl-empty'));click('clear');
  change('#zl-q','ورديات');check(q('.zl-meta').textContent.indexOf('ورديات')>=0);
  click('tab','0');click('view','1');check(q('.zl-grid'));click('view','2');check(q('.zl-list'));
  click('view','0');click('save','b0');click('tab','1');check(document.querySelectorAll('.zl-tile').length===1);
  click('info','b0');check(q('dialog').open);click('read');click('next');
  q('textarea').value='مراجعة <b>النتائج</b>';click('note');check(!q('.zl-note b'));
  click('close');click('tab','2');click('goto');check(q('article h2').textContent==='اقرأ الجدول الأول');
  click('close');click('add');
  var f=q('form');f.elements.namedItem('title').value='اختبار';f.elements.namedItem('author').value='فريق';f.elements.namedItem('url').value='https://example.org/test/'+Date.now();
  f.querySelector('button').click();check(q('.zl-meta').textContent.indexOf('اختبار')>=0);
  click('night');check(document.querySelector('.zl-dark'));
  click('tab','0');click('info','b0');click('room');click('start');check(q('article'));
  click('close');click('info','b0');document.title='PASS '+n;
 }catch(e){document.title='FAIL '+n+' '+e.message;}
})();
