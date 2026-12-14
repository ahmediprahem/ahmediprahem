// Authenticated specialists only. Metadata and links, no file proxy or remote fetch.
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error,status=400)=>reply({ok:false,error},status);
async function reviewer(env,email,minimum){
 try {
  const {results}=await env.ADB.prepare('SELECT level FROM nc_reviewers WHERE email=?').bind(email).all();
  if(results.length)return results[0].level>=minimum;
  return String(env.NC_LIBRARY_REVIEWERS||'').toLowerCase().split(',').map(x=>x.trim()).includes(email);
 } catch { return false; }
}
export async function library(req,env,who){
 const email=String(who?.email||'').trim().toLowerCase();
 if(!email)return fail('سجّل دخولك بحساب الأخصائي',401);
 const admin=await reviewer(env,email,1);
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

export async function coffee(req,env,who){
 const email=String(who?.email||'').trim().toLowerCase();
 if(!email)return fail('سجّل الدخول',401);
 const admin=await reviewer(env,email,2);
 const query=(sql,...args)=>env.ADB.prepare(sql).bind(...args);
 if(req.method==='GET'){
  const posts=await query("SELECT id,title,body,kind,status,owner=? AS mine FROM nc_coffee_posts WHERE owner=? OR status='live' OR (?=1 AND status='pending') ORDER BY created DESC LIMIT 250",email,email,+admin).all();
  return reply({ok:true,admin,posts:posts.results});
 }
 if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return fail('طلب غير صالح',403);
 const text=await req.text();if(text.length>440000)return fail('النسخة كبيرة جدًا',413);
 let b;try{b=JSON.parse(text)}catch{return fail('طلب غير صالح')}
 const a=b?.action;
 if(['newCircle','submitCase','listCase','closeCircle'].includes(a))return trainingCircle(query,email,b);
 if(a==='backup'){
  if(typeof b.payload!=='string'||b.payload.length>350000)return fail('الدفتر كبير جدًا للنسخ',413);
  try{const data=JSON.parse(b.payload);if(!Array.isArray(data.desk.notes)||!Array.isArray(data.desk.cards)||!data.desk.docs||data.books&&!JSON.parse(data.books).books)return fail('نسخة غير صالحة');}catch{return fail('نسخة غير صالحة')}
  await query('INSERT INTO nc_coffee_backup(owner,payload) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET payload=excluded.payload',email,b.payload).run();
  return reply({ok:true});
 }
 if(a==='restore'){
  const r=await query('SELECT payload FROM nc_coffee_backup WHERE owner=?',email).all();
  return r.results[0]?reply({ok:true,payload:r.results[0].payload}):fail('لم تحفظ نسخة بعد',404);
 }
 if(a==='erase'){await query('DELETE FROM nc_coffee_backup WHERE owner=?',email).run();return reply({ok:true});}
 if(a==='request'||a==='shelf'){
  if(typeof b.title!=='string'||!b.title.trim()||b.title.length>100||typeof b.body!=='string'||!b.body.trim()||b.body.length>1000)return fail('اكتب عنوانًا حتى ١٠٠ حرف ووصفًا حتى ١٠٠٠ حرف');
  const r=await query("INSERT INTO nc_coffee_posts SELECT ?,?,?,?,?,'pending',? WHERE (SELECT count(*) FROM nc_coffee_posts WHERE owner=? AND created>?)<10",crypto.randomUUID(),email,b.title.trim(),b.body.trim(),a,Date.now(),email,Date.now()-86400000).run();
  return r.meta.changes?reply({ok:true}):fail('وصلت للحد اليومي',429);
 }
 if(typeof b?.id!=='string')return fail('طلب غير صالح');
 let r;
 if(a==='deletePost')r=await query('DELETE FROM nc_coffee_posts WHERE id=? AND owner=?',b.id,email).run();
 else if(admin&&a==='accept')r=await query("UPDATE nc_coffee_posts SET status='live' WHERE id=? AND owner<>? AND status='pending'",b.id,email).run();
 else if(admin&&a==='hide')r=await query("UPDATE nc_coffee_posts SET status='hidden' WHERE id=? AND owner<>?",b.id,email).run();
 else return fail('غير مسموح',403);
 return r.meta.changes?reply({ok:true}):fail('راجع حالة المشاركة',409);
}

// Invitation codes are bearer tokens. Persist the digest only. No patient records.
async function trainingCircle(query,email,b){
 const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
 const now=Date.now();
 await query('DELETE FROM nc_coffee_circle WHERE expires<=?',now).run();
 if(b.action==='newCircle'){
  const code=crypto.randomUUID(),id=await hash(code);
  const r=await query('INSERT INTO nc_coffee_circle SELECT ?,?,? WHERE (SELECT count(*) FROM nc_coffee_circle WHERE owner=?)<10',id,email,now+604800000,email).run();
  return r.meta.changes?reply({ok:true,code}):fail('اقفل مجموعة قديمة أولًا',429);
 }
 if(typeof b.code!=='string'||!/^[a-f0-9-]{36}$/.test(b.code))return fail('راجع كود المجموعة');
 const id=await hash(b.code),member=await hash(id+':'+email);
 if(b.action==='closeCircle'){
  const r=await query('DELETE FROM nc_coffee_circle WHERE owner=? AND id=?',email,id).run();
  return r.meta.changes?reply({ok:true}):fail('منشئ المجموعة فقط يقدر يقفلها',403);
 }
 const c=b.caseId;
 if(!Number.isInteger(c)||c<0||c>2)return fail('راجع الحالة');
 if(!(await query('SELECT 1 FROM nc_coffee_circle WHERE id=? AND expires>?',id,now).all()).results.length)return fail('الكود غير صحيح أو انتهت صلاحيته',404);
 if(b.action==='submitCase'){
  const valid=(a,len,total)=>Array.isArray(a)&&a.length===len&&a.every(x=>Number.isFinite(x)&&x>0)&&Math.abs(a.reduce((n,x)=>n+x,0)-total)<.001;
  if(!valid(b.meals,[4,5,3][c],[1900,2400,2000][c])||!b.meals.every(Number.isInteger)||!valid(b.pct,3,100))return fail('راجع السعرات والماكروز');
  await query('INSERT INTO nc_coffee_entry VALUES(?,?,?,?,?) ON CONFLICT(circle,scenario,member) DO UPDATE SET meals=excluded.meals,pct=excluded.pct',id,c,member,JSON.stringify(b.meals),JSON.stringify(b.pct)).run();
 }
 const r=await query('SELECT meals,pct,member=? AS mine FROM nc_coffee_entry WHERE circle=? AND scenario=? ORDER BY member LIMIT 100',member,id,c).all();
 return reply({ok:true,entries:r.results.map(row=>({mine:row.mine,meals:JSON.parse(row.meals),pct:JSON.parse(row.pct)}))});
}
