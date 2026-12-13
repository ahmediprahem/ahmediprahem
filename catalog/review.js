// Offline candidate queue. Nothing in the app imports this file.
const fs=require('fs'),path=require('path'),D=require('../src/data.json'),E=require('../src/engine'),assert=require('node:assert/strict')
const foods=[],meals=[],seen=new Set(D.bank.map(b=>b.ing.map(x=>x.n).sort().join('|')))
let category
for(const row of fs.readFileSync(path.join(__dirname,'foods-ar.txt'),'utf8').trim().split('\n')){
 if(row.startsWith('#')){category=row.slice(2);continue}
 for(const n of row.split('|')){
  assert(!foods.some(f=>f.n===n)&&!D.foods.some(f=>f.n===n),n)
  foods.push({id:'V4F'+(1001+foods.length),category,n,on:0,gpe:null,upe:null,source:null,status:'needs_match'})
 }
}
function batch(tag,count,base,side,veg,extra=[],type='L'){
 const rows=[]
 for(const i of base)for(const j of side)for(const k of veg)for(const t of extra.length?extra:[null]){
  const ids=[i,j,k,t].filter(x=>x!=null)
  if(new Set(ids).size!==ids.length)continue
  const ingredients=ids.map(id=>D.foods[id])
  assert(ingredients.every(f=>f.on&&f.gpe&&f.upe))
  const key=ingredients.map(f=>f.n).sort().join('|')
  let rank=2166136261
  for(const c of key+tag)rank=Math.imul(rank^c.charCodeAt(0),16777619)>>>0
  rows.push({key,rank,ingredients})
 }
 let n=0
 for(const {key,ingredients} of rows.sort((a,b)=>a.rank-b.rank)){
  if(seen.has(key))continue
  seen.add(key)
  const amounts=Array(13).fill(0)
  const ing=ingredients.map(f=>{
   const e=type==='L'&&[0,2,3].includes(f.g)?2:1
   amounts[f.g]+=e
   return {n:f.n,e,grams:f.gpe*e,state:f.cooked||null}
  })
  const flags=D.allergens.filter(a=>a.kw.some(w=>key.includes(w))).map(a=>a.label)
  meals.push({id:'V4M'+(1001+meals.length),tag,type,n:ing.map(x=>x.n).join(' + '),ing,
   nominal:E.countsVals(amounts,D),possibleAllergens:flags,costTier:Math.max(...ingredients.map(f=>f.cost||0)),
   prepTier:Math.max(...ingredients.map(f=>f.prep||0)),status:'needs_recipe_review',on:0})
  if(++n===count)break
 }
 assert.equal(n,count,tag)
}
batch('مصر',60,[267,268,298],[14,286,24,283,302,284],[39,40,42,287,43],[],'B')
batch('مصر',80,[0,273,267,5,7],[282,278,279,21,304],[70,71,45,49,287,288])
batch('الخليج',80,[272,74,0,8],[281,280,18,25,282,31],[287,40,45,49,44,70])
batch('الخليج',40,[269,270,271],[188,286,225,14,19],[39,40,42,287],[],'B')
batch('الشام',60,[105,102,3,8],[13,285,188,282,304,301],[39,40,287,42],[59,239],'D')
batch('عالمي',50,[9,79,274,1,5],[23,19,17,25,227],[44,45,47,174,288])
batch('رياضة',40,[4,83,86,2],[33,36,35],[52,56,57,310,50],[],'B')
batch('نباتي',30,[9,8,0,1],[13,12,15,300],[44,45,39,43,48],[59])
batch('سناك',40,[36,33,38],[50,56,57,58,310,54],[61,62,295,296],[],'S')
batch('رمضان',20,[267,3,271],[14,24,286],[40,287,39],[36,187],'B')
assert.equal(meals.length,500)
assert.ok(foods.length+D.foods.length>=600)
const audit={foods:D.foods.map(f=>({name:f.n,enabled:!!f.on,missing:!(f.gpe>0&&f.upe>0&&f.mac?.length===4)})),meals:D.bank.map(b=>({id:b.id,name:b.n,hold:E.mealHeld(b),book:E.bookTagged(b),missing:b.ing.filter(i=>!D.foods.some(f=>f.n===i.n&&f.on)).map(i=>i.n)}))}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({audit,foods,meals},null,2))
console.log({baseFoods:audit.foods.length,enabled:audit.foods.filter(f=>f.enabled).length,missing:audit.foods.filter(f=>f.missing).length,baseMeals:audit.meals.length,hold:audit.meals.filter(b=>b.hold).length,unavailable:audit.meals.filter(b=>b.missing.length).length,foods:foods.length,meals:meals.length})
