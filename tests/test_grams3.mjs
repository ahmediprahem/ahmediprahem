import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import d1 from './d1_shim.js';
import admin,{_test} from '../worker/admin/index.mjs';
const DB=d1(), raw=DB._raw, owner='owner@example.org', email='reader@example.org';
const env={DB,ADB:DB,OWNER_EMAIL:owner};
raw.exec(readFileSync(new URL('../worker/admin/grams.sql',import.meta.url),'utf8'));
_test.setVerifier(req=>({email:req.headers.get('actor')}));
const api=async(body,actor=owner,origin='https://console.test')=>admin.fetch(new Request('https://console.test/api/grams-foods',{
 method:body?'POST':'GET',headers:{actor,origin,'content-type':'application/json'},body:JSON.stringify(body)
}),env);

const save={action:'save',food:{n:'اختبار مصدر',st:'مطبوخ',g:'نشويات وحبوب',k:130,p:2.69,c:28.2,f:.28,fi:.4,na:1,unit:'كوب',grams:158,source:'fixture',allergy:'بيانات تجريبية'}};
assert.equal((await api()).status,200);
raw.exec("INSERT INTO members(email,role,perms,disabled) VALUES('member@example.org','member','[]',0),('admin@example.org','admin','[]',0)");
assert.equal((await api(save,'member@example.org')).status,403);
assert.equal((await api(save,owner,'https://other.test')).status,403);
assert.equal((await api({...save,food:{...save.food,k:-2}})).status,400);
const {id}=await (await api(save)).json();assert.ok(id);
assert.equal((await api({...save,id,rev:1})).status,200);
const approve={action:'approve',id,rev:2,checked:true};
assert.equal((await api({...approve,rev:1})).status,409);
assert.equal((await api(approve,'admin@example.org')).status,403);
assert.equal((await api({...approve,checked:false})).status,403);
const {default:site,_test:st}=await import('../worker/site/index.mjs');
const get=async actor=>{st.setVerifier(()=>actor?{email:actor}:null);return site.fetch(new Request('https://site.test/api/grams-foods'),env)};
raw.prepare("INSERT INTO specialists(email,name,status,lic,exp) VALUES(?,'Test','active','lic',0)").run(email);
assert.equal((await get('nobody@example.org')).status,403);
assert.equal((await (await get(email)).json()).foods.length,0);
assert.equal((await api(approve)).status,200);
assert.equal((await (await get(email)).json()).foods[0].id,id);
assert.equal((await api({...save,id,rev:3})).status,409);
assert.equal((await api({action:'retire',id,rev:3})).status,200);
assert.equal((await (await get(email)).json()).foods.length,0);
assert.equal(raw.prepare("SELECT count(*) n FROM audit WHERE action LIKE 'grams.%'").get().n,4);
console.log('PASS food lifecycle, permissions, concurrency, audit and site visibility')
