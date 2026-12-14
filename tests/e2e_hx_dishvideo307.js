// 3.07: وصفة بفيديو جاية من «مطبخ الورقة» (لقطة hxSnapG sys:'g' فيها recipes[meal].yt) → «زنها» يعرض زر الوصفة ويشغّل الفيديو مدمج من youtube-nocookie
const linked=require('./hx_link_helper'),fs=require('fs'),path=require('path'),assert=require('assert');
const SNAP=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
(async()=>{const errs=[];
 const snap=SNAP||{sys:'g',kcal:2400,pro:180,cho:250,fat:70,water:3,groups:['بروتين'],dayNames:['اليوم 1'],days:[{type:'',kcal:2400,p:180,c:250,f:70,water:3,slots:[{name:'الغداء',type:'lunch',time:'',kcal:800,meal:'فول بالطحينة • بروتين 47 • كارب 99 • دهون 23 جم',lines:[[0,'فول','200 جم فول',[]]]}]}],recipes:{'فول بالطحينة • بروتين 47 • كارب 99 • دهون 23 جم':{steps:[],mins:0,img:'',yt:'FtnnRw1i8qA',tip:'فيديو «فول بالطحينة» لطريقة التحضير بس. المقادير والأوزان من خطتك.'}}};
 const key=Object.keys(snap.recipes)[0],id=snap.recipes[key].yt;
 const L=await linked('dv307',errs,{afterApprove:async(d)=>{await d.evaluate(s=>{const c=DPApp.S.clients.find(x=>x.code===DPApp.S.cur);c.rawSnap=s},snap)}});
 const {m,close}=L;
 const st=await m.evaluate(()=>{const S=window.HissatiApp.state();return {sys:S.pm&&S.pm.sys,rec:S.pm&&S.pm.recipes}});
 assert.ok(st.rec&&st.rec[key]&&st.rec[key].yt===id,'الوصفة وصلت للعميل: '+JSON.stringify(st).slice(0,200));
 await m.evaluate(()=>{const A=window.HissatiApp,S=A.state();S.tab='today';A.render()});await m.waitForTimeout(300);
 let b=await m.$('[data-act="rcp"]');if(!b){await m.evaluate(()=>{const A=window.HissatiApp,S=A.state();S.tab='plan';S.gate=null;S.day=0;A.render()});await m.waitForTimeout(300);b=await m.$('[data-act="rcp"]');}
 if(!b)console.log('DBG',await m.evaluate(()=>{const S=window.HissatiApp.state();return JSON.stringify({tab:S.tab,day:S.day,gate:S.gate,meals:(S.plan[0].slots||[]).map(x=>x.meal)}).slice(0,400)}));
 assert.ok(b,'زر الوصفة ظاهر في خطة العميل');await b.click();await m.waitForSelector('.rcpyt iframe',{timeout:5000});
 const src=await m.getAttribute('.rcpyt iframe','src');assert.ok(src.indexOf('https://www.youtube-nocookie.com/embed/'+id)===0,src);
 const tip=await m.evaluate(()=>document.body.innerText.indexOf('المقادير والأوزان من خطتك')>=0);assert.ok(tip,'تنبيه المقادير');
 await m.screenshot({path:'/tmp/claude-0/s/795438803969/scratchpad/hx307_video.png'});
 assert.deepStrictEqual(errs.filter(e=>!/net::|Failed to load|youtube/i.test(e)),[]);
 console.log('PASS زنها: الوصفة بالفيديو بتتعرض مدمجة',src);await close();})().catch(e=>{console.error('FAIL',e.message||e);process.exit(1)});
