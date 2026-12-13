// Only anonymous fixture parameters enter either production engine.
(function(root){
 function generate(i,pct,meals,E,A,D,AD){
  var config=[[34,70,162,'أنثى',1900,4],[25,79,179,'ذكر',2400,5],[22,64,164,'أنثى',2000,3]][i];
  if(!config||!E||!A||!D||!AD)throw Error('محرك التدريب غير متاح');
  var kcal=config[4],count=config[5],sum=function(arr){return arr.reduce(function(a,b){return a+b;},0);};
  if(pct.length!==3||pct.some(function(n){return !isFinite(n)||n<=0;})||Math.abs(sum(pct)-100)>.001)throw Error('أدخل ٣ نسب موجبة مجموعها ١٠٠٪');
  if(meals.length!==count||meals.some(function(n){return !(n>0)||n%1!==0;})||sum(meals)!==kcal)throw Error('وزّع كامل الميزانية على كل الوجبات أولًا');
  var client={code:'COFFEE'+i,name:'تدريب',age:config[0],weight:config[1],height:config[2],sex:config[3],meals:count,kcalManual:kcal,macroMode:'manual',choPct:pct[0]/100,proPct:pct[1]/100,fatPct:pct[2]/100,allergens:[],love:[],avoid:[],keywords:[]};
  var d=JSON.parse(JSON.stringify(D)),ad=JSON.parse(JSON.stringify(AD));
  var ath=Object.assign(A.newAthlete(ad),client,{tmLink:false,kcalMode:'fixed',kcalTrain:kcal,kcalRest:kcal,pMode:'pct',fMode:'pct',pVal:pct[1],fVal:pct[2]});
  var indices=count===3?[0,2,4]:count===4?[0,2,3,4]:[0,1,2,3,4];
  d.settings.pct[String(count)]=d.settings.pct[String(count)].map(function(_,i){var j=indices.indexOf(i);return j<0?0:meals[j]/kcal;});
  ath.athMeals=indices.map(function(n,j){var m=ad.meals[n],p=meals[j]/kcal;return {on:true,n:m.n,t:m.t,train:[p,p,p],rest:[p,p,p]};});
  var gr=A.planWeek(ath,ad,{seed:77}).days[0].meals;
  var ex=E.eqvPlan(client,d,{seed:77}).days[0].slots;
  if(gr.length!==count||ex.length!==count)throw Error('راجع عدد الوجبات في إعدادات المحرك');
  return {target:kcal,grams:gr.map(function(m){return {name:m.name.split(' / ')[0],items:m.items.map(function(x){return x.n+' · '+x.g+' جم';}),k:sum(m.items.map(function(x){return x.k;}))};}),exchanges:ex.map(function(m){return {name:m.name,items:m.lines.map(function(x){return x.text+' ('+x.e+' حصة)';}),k:Number(m.kcal)};})};
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=generate;else root.ncTraining=generate;
})(typeof window==='undefined'?this:window);
