const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),E=require('../src/engine'),D=require('../src/data.json'),X=require('../src/exchange/model')
let c={age:32,sex:'ذكر',weight:80,height:175,goal:D.settings.goals[2][0],activity:D.settings.activity[2][0],meals:5}
let plan=E.eqvPlan(c,D),boot=X.read(E,D,c,plan)
boot.day=0;boot.ai=false
boot.state.days.forEach((p,k)=>{
 p.openPlan=true
 p.meals.forEach(a=>{a.dish='';a.image=''})
 if(!k){
  p.meals[0].items=[{id:267,e:1,lock:false}]
  p.meals[1].items=[{id:50,e:1,lock:false}]
  p.meals[2].items=[{id:0,e:1.65,lock:false},{id:17,e:2,lock:true}]
  p.meals[3].items=[{id:50,e:1,lock:false}]
  p.meals[4].items=[{id:286,e:1,lock:false}]
  p.goal=[6,1,4,1,1,0,0,2,0,3,2,3,0]
 }
})
boot.state.fav=[40,14,50,36,286]
let source=read('src/exchange/view.html')
let js=['editor','search','v4'].map(f=>read('src/exchange/'+f+'.js')).join('\n;\n')
js+=`
;submitDraft=function(){v4Client()}
requestClose=function(){if(confirm('تبدأ تجربة جديدة؟'))location.reload()}
`
source=source.replace('/*HOST_FONTS*/',()=>process.argv[3]?read(process.argv[3]):'').replace('__ICON__',fs.readFileSync('assets/zenhapro/icon-192.png').toString('base64')).replace('__BOOT__',()=>JSON.stringify(boot).replace(/</g,'\\u003c')).replace('/*EDITOR*/',()=>js).replace('حفظ في الخطة','عرض يوم العميل').replace('>إغلاق<','>إعادة التجربة<').replace('>مسودة<','>تجربة محلية<').replace('<main class=wrap','<aside class=wrap style="background:#0e1440;color:white;padding:16px;border-radius:16px;margin:12px auto"><strong style="color:#62efbd">استوديو ٢٫٩٤  •  جرّب مساعد الأسبوع</strong>　ابدأ بإكمال الإفطار، وراجع تقريب الأرز في الغداء، ثم جرّب تنويع الأسبوع. بيانات تجريبية بلا حفظ أو إرسال أو اتصال بالمساعد الخارجي.</aside><main class=wrap')
fs.writeFileSync(process.argv[2]||'Zenha-Studio-294.html',source)
