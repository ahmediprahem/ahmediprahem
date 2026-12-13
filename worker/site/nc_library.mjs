// Authenticated specialists only. Metadata and links, no file proxy or remote fetch.
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error,status=400)=>reply({ok:false,error},status);
export async function library(req,env,who){
 const email=String(who?.email||'').trim().toLowerCase();
 if(!email)return fail('سجّل دخولك بحساب الأخصائي',401);
 const admin=String(env.NC_LIBRARY_REVIEWERS||'').toLowerCase().split(',').map(x=>x.trim()).includes(email);
 const db=env.ADB, query=(q,...args)=>db.prepare(q).bind(...args);
 if(req.method==='GET'){
  const data=await query(`SELECT id,title,author,kind,subject,url,summary,state,created,owner=? AS mine
   FROM nc_library WHERE owner=? OR state='published' OR (?=1 AND state='pending') ORDER BY created DESC`,email,email,+admin).all();
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ncl:'+email));
  return reply({ok:true,admin,account:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''),items:data.results});
 }
 if(req.method!=='POST')return fail('طلب غير مدعوم',405);
 if(req.headers.get('origin')!==new URL(req.url).origin||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return fail('طلب غير صالح',403);
 const raw=await req.text(); if(raw.length>6000)return fail('البيانات طويلة',413);
 let b;try{b=JSON.parse(raw)}catch{return fail('طلب غير صالح')}
 if(!b||typeof b!=='object')return fail('طلب غير صالح');
 try{
  if(b.action==='add'){
   const fields=['title','author','kind','subject','url','summary'];
   if(fields.some((k,i)=>typeof b[k]!=='string'||b[k].length>[110,80,24,24,1200,500][i]))return fail('راجع الحقول');
   const [title,author,kind,subject,link,summary]=fields.map(k=>b[k].trim());
   let u;try{u=new URL(link)}catch{return fail('راجع الرابط')}
   if(!title||!author||!/^k([0-9]|10)$/.test(kind)||!/^s([0-9]|1[0-3])$/.test(subject)||u.protocol!=='https:'||u.username||u.password)return fail('راجع بيانات المرجع ورابط HTTPS');
   if(!['pending','private'].includes(b.state)||b.state==='pending'&&b.rights!==true)return fail('أكّد حق مشاركة الرابط');
   const id=crypto.randomUUID();
   const r=await query(`INSERT INTO nc_library(id,owner,title,author,kind,subject,url,summary,state,created)
    SELECT ?,?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM nc_library WHERE owner=? AND created>?)<30`,
    id,email,title,author,kind,subject,u.href,summary,b.state,Date.now(),email,Date.now()-86400000).run();
   if(!r.meta.changes)return fail('وصلت للحد اليومي للمساهمات',429);
   return reply({ok:true,id});
  }
  if(typeof b.id!=='string')return fail('معرّف غير صالح');
  let r;
  if(b.action==='remove')r=await query('DELETE FROM nc_library WHERE id=? AND owner=?',b.id,email).run();
  else if(admin&&['publish','reject'].includes(b.action))r=await query("UPDATE nc_library SET state=? WHERE id=? AND state='pending' AND owner<>?",b.action==='publish'?'published':'rejected',b.id,email).run();
  else if(admin&&b.action==='hide')r=await query("UPDATE nc_library SET state='rejected' WHERE id=? AND state='published'",b.id).run();
  else return fail('ليس لديك الصلاحية',403);
  return r.meta.changes?reply({ok:true}):fail('تعذّر تعديل المرجع',409);
 }catch(e){if(/unique constraint/i.test(String(e)))return fail('الرابط مضاف بالفعل أو قيد المراجعة',409);throw e}
}
