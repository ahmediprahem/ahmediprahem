
window.confirm=()=>true;
setTimeout(()=>{try{
 const check=(b,n)=>{if(!b)throw Error(n)};
 S=init();go(1);setCounts(0);build('demo');
 check(all('[data-macro]').length===3,'macros');check(!match('').some(f=>f.draft),'draft');
 check(day().meals.length===3&&S.days[1].meals.length===5,'variable days');
 measure('P042');$('#mn').value=2;$('#mn').oninput();check(+$('#mg').value===100,'egg');useUnit();
 measure('P063');$('#mg').value=66.8;$('#mg').oninput();snapUnit(1);check(+$('#mg').value===67.5,'oil');useUnit();
 check(day().meals[0].items.slice(-1)[0].g===67.5,'insert');
 measure('P063');$('#customG').value=9;personal();check(+$('#mu').value===9,'custom');closeBox();
 (typeof legacyDishes==='function'?legacyDishes:dishes)();check(all('#dr button').length===500,'catalog');dish(0);$('#yieldN').value=2;applyDish();
 check(day().meals[0].items.slice(-3)[0].g===32.5,'serving');undo();
 for(let i=0;i<7;i++)check(guide(i).includes('pubmed.ncbi'),'guide');
 go(3);go(4);go(2);S=init();go(1);setCounts(0);build('demo');setCategory('p');scrollTo(0,0);clearTimeout(timer);$('#toast').textContent='';
 check(document.documentElement.scrollWidth<=innerWidth,'width');document.title='PASS '+innerWidth;
}catch(e){console.error(e.stack);document.title='FAIL '+e.message}},1450)
