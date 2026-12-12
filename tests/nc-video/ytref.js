// 2.84 خطأ يوتيوب 153: إطار يوتيوب لازم يبعت مصدر الصفحة (الدومين بس) رغم إن الموقع no-referrer. محتاج نت ليوتيوب الحقيقي.
const {chromium}=require('playwright'),ck=require('./cookie.js'),B='http://127.0.0.1:8799',sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const H=ck('host@x.com');const id=(await (await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'ref',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})})).json()).id;
const b=await chromium.launch();const c=await b.newContext();await c.addCookies(H.split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));
await c.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:'{"ok":true,"via":"mesh","ice":[]}'}));
const p=await c.newPage();const seen=[];p.on('request',r=>{if(/youtube-nocookie\.com\/embed/.test(r.url()))seen.push({u:r.url().slice(0,80),ref:r.headers()['referer']||'(none)'});});
await p.goto(B+'/#nc/r/'+id);await p.waitForSelector('#ncroom',{timeout:20000});
await p.evaluate(()=>ncVidT.send({t:'vid',op:'load',kind:'yt',ref:'M7lc1UVf-VE',title:'YT API demo'}));await sleep(12000);
const fr=await p.evaluate(()=>{const f=document.querySelector('iframe[src*="youtube"]');return f?{rp:f.getAttribute('referrerpolicy'),src:f.src.slice(0,60)}:null;});
console.log('iframe',JSON.stringify(fr));console.log('requests',JSON.stringify(seen));
const ov=await p.evaluate(()=>{const o=document.querySelector('#ncvov');return o?o.textContent.slice(0,80):''});console.log('overlay',ov);
const rd=await p.evaluate(()=>{const a=ncVidT.nv()&&ncVidT.nv().a;return a?a.ready:null});const okk=fr&&fr.rp==='strict-origin-when-cross-origin'&&seen.length&&seen[0].ref===B+'/'&&rd===1;console.log((okk?'PASS':'FAIL')+' إطار يوتيوب بيبعت الدومين بس والفيديو جاهز');if(!okk)process.exitCode=1;await b.close();})();
