
window.confirm=()=>true;
setTimeout(async()=>{try{
 let hit=k=>document.querySelector(`[data-f3="${k}"]`).click(),wait=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
 hit('catalog');if(G3CAT.rows.length!==3000)throw Error('rows');hit('audit');hit('edit0');let f=document.querySelector('#foods3 form');
 f.elements.n.value='أرز للاختبار';f.elements.source.value='test';f.elements.allergy.value='اختبار';hit('save');await wait();hit('edit0');hit('approve');await wait();if(!ZC.S.foods.rows.some(x=>x.status==="active"))throw Error("not active");hit('active');hit('edit0');hit('retire');await wait();if(!ZC.S.foods.rows.some(x=>x.status==='off'))throw Error('status');
 hit('catalog');scrollTo(0,0);document.title=(document.documentElement.scrollWidth<=innerWidth?'PASS':'OVERFLOW')+' admin '+innerWidth
}catch(e){console.error(e.stack);document.title='FAIL '+e.message}},1500);
