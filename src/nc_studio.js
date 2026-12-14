// Pro-only study workspace. No client records. Offline demo never posts.
var NCStudio=(function(){
 var localFile=null;
 var E=ncEsc,A=ncAr,root,key,S,tab,idx=0,step=0,clock,media,rows=[],url='',file='',page=0,pdf,busy=false;
 var menu=[['study','استوديو المذاكرة','book','اقرأ نصًّا أو راجع محاضرة'],['clinic','العيادة التدريبية','notes','حلّ حالة من أول زيارة للمتابعة'],['lab','نادي الأبحاث','mind','قارن ورقتين وراجع الدليل'],['cards','دفتر المعرفة','mark','ملاحظاتك وبطاقات المراجعة'],['club','مجتمعي','users','خطط القراءة وطلبات المراجع']];
 var tips=[
 ['إزاي تقرأ بحث في خمس دقايق؟','ابدأ بسؤال الدراسة، دوّن العيّنة والنتيجة الأساسية، ثم دور على قيد واحد يخليك تتأنّى قبل التعميم.','إيه الفرق بين النتيجة وتفسير الباحث؟'],
 ['اسأل قبل ما تخطّط','اطلب وصف آخر يوم عمل، ثم ناقش لحظة واحدة كان تنفيذ الخطة فيها صعب.','إيه السؤال المفتوح اللي ممكن تبدأ بيه؟'],
 ['رقم من غير سياق','اختار رقمًا من جدول بحثي. حدّد الوحدة والفترة والمجموعة اللي اتقاس عليها قبل تفسيره.','هل المقياس نفسه مستخدم في المجموعتين؟'],
 ['خلّي المعلومة تعيش','اقفل المصدر واكتب اللي فاكره في جملة، بعدين ارجع للنص وصحّحها.','إيه أهم كلمة فاتتك؟']];
 var cases=[
 ['ورديات متغيّرة','مريم، ٣٤ سنة، دوامها بيتغيّر كل أسبوع.','بتصحى قبل الشغل بساعتين، مفيش تلاجة ومتاح استراحة واحدة.','بعد أسبوعين نجحت الخطة في أيام الصبح فقط. إيه اللي هتغيّره في الوردية المسائية؟',1900,4],
 ['يوم المباراة','عمر، ٢٥ سنة، بيسافر مع الفريق.','التحرك الساعة ٧ والرجوع متأخر. يقدر يجهّز شنطة من الليلة السابقة.','اتأخر الباص وتغيّر موعد التدريب. اقترح بديلًا مناسبًا لظروف السفر.',2400,5],
 ['رجوع للدراسة','سلمى، ٢٢ سنة، محاضرات متتالية.','ميزانية محدودة وبتشارك الأسرة وجبة المساء.','فترة الامتحانات غيّرت روتينها. إيه أقل تعديل قابل للاستمرار؟',2000,3]];
 function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
 function tip(){return tips[Math.floor(Date.now()/86400000)%tips.length];}
 function route(id,t,cls){return '<button class="cs-btn '+(cls||'')+'" data-nc="csOpen" data-v="'+id+'">'+t+'</button>';}
 function hero(n,loading){
  return '<div class="cs"><div class="cs-hero"><section><small>NUTRITION COFFEE &nbsp; / &nbsp; 02</small><h1>قهوة، كتاب، وفكرة جديدة.</h1><p>'+(NCX.preview?'جولة تفاعلية على جهازك · الغرف والخدمات الخارجية غير متصلة':loading?'بنجهّز الطاولات…':n?A(n)+' حاضر في الصالون':'ابدأ مذاكرتك أو افتح طاولة لزمايلك')+'</p><button class="cs-btn gold" data-nc="library">'+nci('book')+' المكتبة العلمية</button><button class="cs-btn glass" data-nc="csQuick">'+nci('plus')+' طاولة خاصة</button>'+(NCX.preview?'':'<button class="cs-btn glass" data-nc="csMic">اختبر المايك</button>')+'</section><div class="cs-art"><div class="cs-desk"></div><img alt="" src="'+NC_CUP+'"></div></div><div class="cs-grid">'+menu.map(function(m){return route(m[0],'<i>'+nci(m[2])+'</i><b>'+m[1]+'</b><span>'+m[3]+'</span>','cs-tile');}).join('')+'</div><div class="cs-daily"><div><small>فنجان اليوم</small><h2>'+tip()[0]+'</h2></div>'+route('daily','ابدأ في دقيقة ←')+'</div></div>';
 }
 function read(k){var d=ncLS('desk2.'+k);return d&&Array.isArray(d.cards)?d:{cards:[],notes:[],docs:{},days:[],goals:[],shelves:[]};}
 function save(){if(ncLS('desk2.'+key,S)===null)ncToast('مساحة الجهاز غير كافية. صدّر دفترك قبل الخروج.','err');}
 function account(){return NCX.preview?Promise.resolve('demo'):ncApi('GET','/library').then(function(j){if(!j.account)throw Error('سجّل الدخول أولًا');return j.account;});}
 function flash(t){ncToast(t,'');}
 function q(s){return root.querySelector(s);}
 function btn(a,t,v){return '<button class="cs-btn" data-cs="'+a+'" data-arg="'+E(v==null?'':v)+'">'+t+'</button>';}
 function field(id,t,large){return '<label>'+t+(large?'<textarea rows="4"':'<input type="text"')+' maxlength="'+(large?6000:220)+'" data-field="'+id+'" '+(large?'>'+E(S.docs[id]||'')+'</textarea>':'value="'+E(S.docs[id]||'')+'">')+'</label>';}
 function note(t,source){if(!t.trim())return flash('اكتب ملاحظتك الأول');S.notes.unshift({text:t,src:source,date:today()});save();flash('اتحفظت في دفتر المعرفة');}
 function card(k,question,answer,src){var d=read(k);d.cards.unshift({q:question,a:answer,src:src,due:0,level:0});if(ncLS('desk2.'+k,d)===null)return false;if(key===k)S=d;return true;}
 function fromBook(k,title,p,t){var a=prompt('سؤال البطاقة','إيه أهم فكرة في '+title+'؟');if(a&&a.trim())alert(card(k,a,t,title+' · ص '+p)?'اتحفظت في دفتر المعرفة':'تعذّر الحفظ');}
 function cleanup(){localFile=null;clearInterval(clock);if(url)URL.revokeObjectURL(url);url='';if(pdf)pdf.destroy();pdf=null;busy=false;rows=[];file='';page=0;}
 function open(t){
  cleanup();ncRoomLeave(1);clearInterval(NCX.poll);NCX.view='desk';NCX.root.className='';
  NCX.root.innerHTML='<div class="ncscroll"><div class="ncwrap cs" id="cs-work">بنجهّز مكتبك…</div></div><div class="ntoasts" aria-live="polite"></div>';
  var el=NCX.root.querySelector('#cs-work');account().then(function(k){
   if(!el.isConnected)return;root=el;key=k;S=read(k);tab=t;step=idx=0;
   root.onclick=act;root.onchange=files;root.oninput=function(e){var f=e.target.dataset.field;if(f){S.docs[f]=e.target.value;save();if(tab==='clinic'&&/^c[0-2](m[0-4]|p[cpf])$/.test(f))calc();}if(e.target.id==='cs-search')filter();if(e.target.id==='cs-find')Array.prototype.forEach.call(root.querySelectorAll('.cs-entry'),function(x){x.hidden=x.textContent.toLowerCase().indexOf(e.target.value.toLowerCase())<0;});};
   render();clock=setInterval(function(){if(!el.isConnected){if(root===el)cleanup();return;}tick();},1000);
  },function(e){el.innerHTML=E(e.message)+' <button class="cs-btn" data-nc="home">رجوع</button>';});
 }
 function render(){
  var h=tab==='study'?study():tab==='clinic'?clinic():tab==='lab'?lab():tab==='club'?club():tab==='cards'?cards():daily();
  root.innerHTML='<div class="cs-nav"><button class="cs-btn" data-nc="home">‹ الصالون</button><button class="cs-btn" data-nc="library">المكتبة</button>'+menu.map(function(m){return route(m[0],m[1],tab===m[0]?'sel':'');}).join('')+'</div><div class="cs-panel">'+h+'</div><p class="cs-fine">مسوداتك وملاحظاتك على الجهاز ده. استخدم حالات افتراضية فقط.</p>';
  if(tab==='clinic')calc();if(tab==='club')community();tick();
 }
 function daily(){return '<small>فنجان اليوم · '+E(today())+'</small><h1>'+tip()[0]+'</h1><p>'+tip()[1]+'</p>'+field('day'+today(),tip()[2],true)+btn('daily','سجّل إجابتي')+route('cards','راجع دفترك');}
 function study(){return '<div class="cs-row"><div><small>FOCUS STUDIO</small><h1>استوديو المذاكرة</h1></div><div class="cs-timer"><b id="cs-time"></b>'+btn('timer','٢٥ دقيقة',25)+btn('timer','٥ دقائق',5)+btn('timer','إيقاف',0)+'</div></div><div class="cs-split"><section><h2>مصدر المذاكرة</h2><p>افتح تفريغًا أو الصق نصًا. أضف فيديو من جهازك للقفز للتوقيتات.</p><label>نص أو ترجمة'+(NCX.preview?'':' أو PDF')+'<input id="cs-file" type="file" accept=".txt,.vtt,.srt'+(NCX.preview?'':',.pdf')+'"></label><label>فيديو أو صوت<input id="cs-media" type="file" accept="audio/*,video/*"></label><div id="cs-player"></div>'+btn('keep','حفظ الملف على الجهاز')+btn('files','ملفاتي')+'<div id="cs-stored"></div><textarea id="cs-text" maxlength="150000" rows="6" aria-label="النص">'+E(tip()[1])+'</textarea>'+btn('parse','افتح النص')+'<div id="cs-pager"></div></section><section><h2>اقرأ وراجع</h2><input id="cs-search" placeholder="ابحث في النص المفتوح" aria-label="بحث"><div id="cs-lines">افتح النص لاختيار جملة.</div><div id="cs-clip"></div></section></div>'+field('scratch','ملاحظاتي',true)+btn('scratch','أضف للدفتر');}
 function tick(){var el=q('#cs-time');if(!el)return;var n=Math.max(0,Math.ceil(((S.end||0)-Date.now())/1000));el.textContent=n?A(Math.floor(n/60)+':'+('0'+n%60).slice(-2)):S.end?'انتهى الوقت':'وقت التركيز';}
 function parse(){var text=q('#cs-text').value;if(text.indexOf('-->')<0)text=text.replace(/([^\n]{390})/g,'$1\n');rows=stParse(text,'',0);q('#cs-clip').innerHTML='';q('#cs-search').value='';filter();}
 function filter(){var term=q('#cs-search').value.toLowerCase(),n=0;q('#cs-lines').innerHTML=rows.map(function(r,i){if(r.x.toLowerCase().indexOf(term)<0||++n>150)return '';return btn('clip',(r.est?'':E(ntTs(r.t))+' · ')+E(r.x),i);}).join('')||'لا توجد نتائج';if(n>150)q('#cs-lines').insertAdjacentHTML('beforeend','أول ١٥٠ نتيجة · ضيّق البحث لعرض الباقي');}
 function clip(i){var r=rows[i];if(!r)return;var v=q('video');if(v&&!r.est&&isFinite(v.duration))v.currentTime=Math.min(v.duration,r.t);
  q('#cs-clip').innerHTML='<blockquote>'+E(r.x)+'</blockquote>'+btn('excerpt','اقتباس',i)+btn('flash','بطاقة',i)+(NCX.preview?'':btn('ask','اسأل النص',i)+btn('explain','اشرح',i)+btn('questions','اختبرني',i))+'<p id="cs-answer"></p>';}
 function origin(i){return (file||'نص المذاكرة')+(pdf?' · ص '+page:rows[i]&&!rows[i].est?' · '+ntTs(rows[i].t):'');}
 function ask(a,i){
  if(ncAiReady())return flash('اربط محطة زنها في الإعدادات أولًا');
  var qn=a==='ask'?prompt('سؤالك عن المقطع'):'';
  if(a==='ask'&&!qn||!confirm('إرسال المقطع المحدد وسؤالك فقط لمحطة زنها؟ تأكد من خلوّه من بيانات شخصية.'))return;
  var target=q('#cs-answer');target.textContent='جارٍ التحضير…';
  hxFetch('POST','/v1/ai/food',{mode:{ask:'ncask',explain:'ncexp',questions:'ncq'}[a],text:rows[i].x,q:rows[i].x,p:page||1,question:qn,level:'beg'},true).then(function(j){target.textContent=j.reason||j.answer||j.explain||(j.qs||[]).map(function(x){return x.q;}).join(' • ')||'لم أجد إجابة في النص';},function(){target.textContent='تعذّر الاتصال بالمساعد';});
 }
 function pdfPage(n){var doc=pdf,el=q('#cs-text');if(!doc||n<1||n>doc.numPages)return;
  page=n;doc.getPage(n).then(function(p){return p.getTextContent();}).then(function(t){if(!el.isConnected||page!==n||doc!==pdf)return;
   el.value=t.items.map(function(x){return x.str;}).join(' ').replace(/([.؟!])\s+/g,'$1\n');q('#cs-pager').innerHTML=btn('page','السابق',n-1)+A(n+' / '+doc.numPages)+btn('page','التالي',n+1);parse();if(!el.value.trim())flash('الصفحة بدون طبقة نص');},function(){flash('تعذّرت قراءة الصفحة');});}
 function files(e){var f=e.target.files&&e.target.files[0],el=e.target;if(!f)return;
  if(el.id==='cs-media'){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);q('#cs-player').innerHTML='<video controls playsinline></video>';q('video').src=url;return;}
  if(el.id!=='cs-file'||f.size>25*1048576)return flash('حد الملف ٢٥ ميجابايت');
  localFile=f;if(pdf)pdf.destroy();pdf=null;page=0;file=f.name;q('#cs-pager').innerHTML='';
  var rd=new FileReader(),isPdf=/\.pdf$/i.test(file);
  rd.onload=function(){if(!el.isConnected||el.files[0]!==f||localFile!==f)return;
   if(!isPdf){q('#cs-text').value=String(rd.result);parse();return;}
   if(NCX.preview)return flash('قارئ PDF متاح داخل زنها');
   ncScript(ncVendor()+'pdf.min.js',function(){return !!window.pdfjsLib;}).then(function(){pdfjsLib.GlobalWorkerOptions.workerSrc=ncVendor()+'pdf.worker.min.js';return pdfjsLib.getDocument({data:new Uint8Array(rd.result),isEvalSupported:false}).promise;}).then(function(d){if(!el.isConnected||el.files[0]!==f||localFile!==f)return d.destroy();pdf=d;pdfPage(1);},function(){flash('تعذّر فتح PDF');});
  };if(isPdf)rd.readAsArrayBuffer(f);else rd.readAsText(f);
 }
 function fileDB(a,v){
  if(!window.indexedDB)return flash('التخزين المحلي غير متاح');
  if(a==='keep'&&!localFile)return flash('اختار ملف نص أو ترجمة أو PDF أولًا');
  var owner=key,src=localFile,target=q('#cs-stored'),req=indexedDB.open('zenha-coffee2',1);
  req.onupgradeneeded=function(){req.result.createObjectStore('docs');};
  req.onerror=function(){flash('تعذّر فتح الملفات');};
  req.onsuccess=function(){
   var db=req.result,tx=db.transaction('docs','readwrite'),store=tx.objectStore('docs'),prefix=owner+'|';
   tx.onabort=function(){flash('تعذّر حفظ الملف');};
   tx.oncomplete=function(){db.close();};
   if(a==='keep')store.put(src,prefix+src.name);
   if(a==='deleteFile')store.delete(prefix+v);
   if(a==='loadFile'){
    var g=store.get(prefix+v);g.onsuccess=function(){if(!target.isConnected||!g.result)return;files({target:{id:'cs-file',files:[g.result],isConnected:true}});};return;
   }
   var request=store.getAllKeys();request.onsuccess=function(){
    if(!target.isConnected)return;
    target.innerHTML=request.result.filter(function(x){return x.indexOf(prefix)===0;}).map(function(x){var name=x.slice(prefix.length);return '<div>'+btn('loadFile',E(name),name)+btn('deleteFile','حذف',name)+'</div>';}).join('')||'مفيش ملفات محفوظة.';
   };
  };
 }
 function trainingInput(){
  var prefix='c'+idx;
  function val(k){return Number(String(S.docs[prefix+k]||0).replace(/[٠-٩]/g,function(t){return '٠١٢٣٤٥٦٧٨٩'.indexOf(t);}));}
  return {caseId:idx,pct:['pc','pp','pf'].map(val),meals:Array.from({length:cases[idx][5]},function(_,i){return val('m'+i);})};
 }
 function compareTraining(){
  var out=q('#cs-training'),d=trainingInput();
  try{
   var result=window.ncTraining(idx,d.pct,d.meals,window.DPEngine,window.Ath,window.DATA,window.ATHLETE);
   out.innerHTML='<p>اقتراحان للحالة الخيالية فقط. قارن الكميات بالمستهدف وراجع ملاءمة الأطعمة بنفسك.</p><div class="cs-split">'+['grams','exchanges'].map(function(group){
    var list=result[group],total=Math.round(list.reduce(function(n,m){return n+m.k;},0));
    return '<section><h2>'+(group==='grams'?'الجرامات':'الحصص')+' · '+A(total)+'</h2><small>الفرق عن الهدف '+A(total-result.target)+'</small>'+list.map(function(m,j){return '<details><summary>'+E(m.name)+' · '+A(Math.round(m.k))+' / '+A(d.meals[j])+'</summary><ul>'+m.items.map(function(x){return '<li>'+E(x)+'</li>';}).join('')+'</ul></details>';}).join('')+'</section>';
   }).join('')+'</div>';
  }catch(err){out.textContent=err.message;}
 }
 function circle(a){
  var code=q('#cs-code'),target=q('#cs-peers'),d=trainingInput(),k=key,scenario=idx;
  var b={action:a,code:code.value.trim(),caseId:idx};
  if(a==='submitCase'){
   if(!confirm('مشاركة أرقام توزيع الوجبات والماكروز فقط مع أعضاء المجموعة؟'))return;
   b.meals=d.meals;b.pct=d.pct;
  }
  ncApi('POST','/coffee',b).then(function(j){
   if(!target.isConnected||key!==k||scenario!==idx)return;
   if(j.code){code.value=j.code;target.textContent='شارك الكود مع زملائك فقط. ينتهي بعد ٧ أيام.';return;}
   if(a==='closeCircle'){code.value='';target.textContent='اتقفلت المجموعة واتحذفت الأرقام.';return;}
   var h=(j.entries||[]).map(function(x,i){return '<p><b>'+(x.mine?'توزيعك':'مشارك '+A(i+1))+'</b> · الوجبات '+E(x.meals.join(' / '))+' · كربوهيدرات، بروتين، دهون ٪ '+E(x.pct.join(' / '))+'</p>';}).join('');
   target.innerHTML=h||'لسه مفيش توزيعات للحالة دي.';
  },function(e){target.textContent=e.message;});
 }
 function clinic(){
  var c=cases[idx],k='c'+idx,body=[
   field(k+'ask','هتسأل إيه في أول مقابلة؟',true),
   '<blockquote>'+c[2]+'</blockquote>'+field(k+'bar','العائق اللي اكتشفته والبيانات اللي لسه ناقصة',true),
   '<p>ميزانية تدريبية مفترضة '+A(c[4])+' سعرة. وزّعها على الوجبات، واكتب تصورك بالجرامات أو بالحصص.</p><div class="cs-meals">'+Array.from({length:c[5]},function(_,i){return field(k+'m'+i,(c[5]===3?['الإفطار','الغداء','العشاء']:c[5]===4?['الإفطار','الغداء','سناك','العشاء']:['الإفطار','سناك ١','الغداء','سناك ٢','العشاء'])[i]);}).join('')+'</div><strong id="cs-total"></strong><details><summary>جرّب توزيع الماكروز</summary><p>أدخل نسب اختيارك من الطاقة التدريبية. الحساب بالجرامات على أساس ٤ و٤ و٩.</p><div class="cs-meals">'+field(k+'pc','كربوهيدرات ٪')+field(k+'pp','بروتين ٪')+field(k+'pf','دهون ٪')+'</div><b id="cs-grams"></b></details>'+btn('demoBudget','ملء مثال تدريبي')+btn('generate','قارن الجرامات والحصص')+'<div id="cs-training" aria-live="polite"></div>'+(NCX.preview?'':'<details><summary>مقارنة مع زملائك</summary><label>كود المجموعة<input id="cs-code" dir="ltr"></label>'+btn('newCircle','مجموعة خاصة جديدة')+btn('submitCase','شارك توزيعي')+btn('listCase','عرض المشاركات')+btn('closeCircle','إنهاء المجموعة')+'<div id="cs-peers"></div></details>')+field(k+'plan','الخطة وأسباب الاختيار',true),
   '<blockquote>'+c[3]+'</blockquote>'+field(k+'follow','عدّل قرارك بعد المتابعة',true),
   '<h2>القرار قبل وبعد</h2><p>'+E(S.docs[k+'plan']||'—')+'</p><blockquote>'+E(S.docs[k+'follow']||'—')+'</blockquote>'+btn('finish','احفظ الحالة في الدفتر')+btn('discuss','ناقش الحالة على طاولة خاصة')
  ];
  return '<small>حالات خيالية · تدريب على اتخاذ القرار</small><h1>العيادة التدريبية</h1>'+cases.map(function(x,i){return btn('case',(idx===i?'✓ ':'')+x[0],i);}).join('')+'<div class="cs-case"><small>المرحلة '+A(step+1)+' من ٥</small><progress max="5" value="'+(step+1)+'"></progress><h2>'+c[1]+'</h2>'+body[step]+'</div>'+(step?btn('step','السابق',step-1):'')+(step<4?btn('step','التالي ←',step+1):'');
 }
 function calc(){if(q('#cs-training'))q('#cs-training').innerHTML='';var el=q('#cs-total');if(!el)return;var c=cases[idx],n=0;
  var grams=q('#cs-grams'),m=['pc','pp','pf'].map(function(p){return Number(String(S.docs['c'+idx+p]||0).replace(/[٠-٩]/g,function(t){return '٠١٢٣٤٥٦٧٨٩'.indexOf(t);}));});
  grams.textContent=m.some(function(x){return !(x>=0&&x<=100);})||Math.abs(m[0]+m[1]+m[2]-100)>.001?'لازم المجموع يساوي ١٠٠٪':m.map(function(x,i){return ['كربوهيدرات','بروتين','دهون'][i]+' '+A(Math.round(x*c[4]/(i===2?900:400)))+' جرام';}).join(' · ');
  for(var i=0;i<c[5];i++){
  var v=String(S.docs['c'+idx+'m'+i]||0).replace(/[٠-٩]/g,function(t){return '٠١٢٣٤٥٦٧٨٩'.indexOf(t);});if(!/^\d{1,5}$/.test(v)){el.textContent='أدخل أعدادًا صحيحة موجبة أو صفرًا';return;}n+=Number(v);}
  el.textContent='المجموع '+A(n)+' · '+(n===c[4]?'اكتمل التوزيع':(n>c[4]?'زيادة ':'المتبقي ')+A(Math.abs(c[4]-n)));
 }
 var labs=['المرجع أو DOI','تصميم الدراسة','P · المشاركون وحجم العينة','I · التدخل أو التعرض','C · المقارنة','O · النتيجة ومقياسها','القيود واحتمالات التحيز','قابلية التطبيق والدليل من النص'];
 function lab(){return '<small>JOURNAL CLUB</small><h1>نادي الأبحاث</h1><p>حلّل المصدرين جنبًا إلى جنب. اكتب «لا ينطبق» لأي عنصر غير مناسب للتصميم.</p><div class="cs-split">'+[0,1].map(function(j){return '<section><h2>الورقة '+A(j+1)+'</h2>'+labs.map(function(l,i){return field('r'+j+'v'+i,l,i>4);}).join('')+'</section>';}).join('')+'</div>'+field('verdict','نقاط الاتفاق والاختلاف وحكمك المبدئي',true)+btn('compare','حفظ المقارنة')+btn('discuss','طاولة مناظرة خاصة');}
 function due(){return S.cards.filter(function(c){return c.due<=Date.now();});}
 function badges(){
  var tags=[];
  if(S.days.length>=3)tags.push('٣ أيام معرفة');
  if(S.notes.length)tags.push('أول ملاحظة');
  if(S.cards.some(function(x){return x.level>=2;}))tags.push('مراجعة منتظمة');
  if(S.goals.some(function(g){return g.read>=g.pages;}))tags.push('أنهيت مرجعًا');
  if(S.notes.some(function(n){return n.src==='مقارنة بحثين';}))tags.push('قارئ ناقد');
  return tags.length?'<div class="cs-badges">'+tags.map(function(t){return '<span>✦ '+t+'</span>';}).join('')+'</div>':'';
 }
 function cards(){var c=due()[0];return badges()+ '<small>MY NOTEBOOK</small><h1>دفتر المعرفة</h1><p>'+A(S.days.length)+' أيام مشاركة في فنجان اليوم · '+A(S.cards.length)+' بطاقات · '+A(due().length)+' للمراجعة الآن</p>'+
 (c?'<div class="cs-case"><small>'+E(c.src)+'</small><h2>'+E(c.q)+'</h2><details><summary>اكشف الإجابة</summary><blockquote>'+E(c.a)+'</blockquote>'+btn('rate','راجع بعد ١٠ دقائق',0)+btn('rate','عرفتها',1)+'</details></div>':'<p>مفيش مراجعات مستحقة. اختار جملة من الاستوديو أو أضف بطاقة بنفسك.</p>')+
 btn('new','＋ بطاقة')+btn('export','تنزيل الدفتر')+btn('libraryNotes','ملاحظات الكتب')+(NCX.preview?'':btn('backup','نسخة خاصة على الحساب')+btn('restore','استرجاع من الحساب')+btn('erase','حذف النسخة السحابية'))+
 '<input placeholder="ابحث في ملاحظاتك" id="cs-find" aria-label="ابحث في ملاحظاتك">'+S.notes.map(function(n,i){return '<section class="cs-entry"><small>'+E(n.src)+' · '+E(n.date)+'</small><p>'+E(n.text)+'</p>'+btn('remove','حذف',i)+'</section>';}).join('');}
 function club(){return '<small>COFFEE CLUB</small><h1>مجتمعي</h1><div class="cs-split"><section><h2>تحدّي القراءة</h2><p>قسّم مرجعًا على أيام وراجع تقدمك.</p>'+btn('goal','＋ خطة قراءة')+S.goals.map(function(g,i){return '<div class="cs-entry"><b>'+E(g.title)+'</b><progress max="'+Number(g.pages)+'" value="'+Number(g.read)+'"></progress><p>'+A(Number(g.read))+' / '+A(Number(g.pages))+' · '+(g.read>=g.pages?'أنجزت التحدي ✓':A(Math.ceil(g.pages/g.days))+' صفحة يوميًا')+'</p>'+btn('advance','تسجيل صفحات',i)+btn('drop','حذف',i)+'</div>';}).join('')+'</section><section><h2>رفوف وطلبات المجتمع</h2><p>اطلب مرجعًا أو شارك قائمة مصادر بعد مراجعتها. لا تضف معلومات شخصية.</p>'+btn('request','اطلب مرجع')+btn('shelf','رف جديد')+'<div id="cs-community"></div></section></div>'+btn('discuss','ابدأ مجموعة قراءة خاصة')+'<button data-nc="create" class="cs-btn">جدولة لقاء</button>';}
 function community(){var el=q('#cs-community');if(!el)return;
  (NCX.preview?Promise.resolve({posts:S.demoPosts||[]}):ncApi('GET','/coffee')).then(function(j){if(!el.isConnected)return;var follow=S.follow||[];el.innerHTML=j.posts.sort(function(x,y){return Number(follow.indexOf(y.id)>=0)-Number(follow.indexOf(x.id)>=0);}).map(function(p){
   return '<div class="cs-entry"><small>'+(p.kind==='request'?'طلب مرجع':'رف مقترح')+' · '+(p.status==='live'?'متاح':p.status==='pending'?'في انتظار المراجعة':'مسحوب')+'</small><h3>'+E(p.title)+'</h3><p>'+E(p.body)+'</p>'+(p.kind==='shelf'&&p.status==='live'?btn('follow',follow.indexOf(p.id)>=0?'✓ مثبّت · إلغاء':'تابع الرف',p.id):'')+(p.mine?btn('deletePost','حذف',p.id):j.admin&&p.status!=='hidden'?((p.status==='pending'?btn('accept','اعتماد',p.id):'')+btn('hide','سحب',p.id)):'')+'</div>';
  }).join('')||'<p>لسه مفيش طلبات.</p>';},function(e){el.textContent=e.message;});}
 function post(a,v){
  var b={action:a,id:v};if(a==='request'||a==='shelf'){b.title=prompt(a==='request'?'اسم المرجع المطلوب':'اسم الرف');if(!b.title||!b.title.trim())return;b.body=prompt(a==='request'?'المؤلف أو الطبعة':'عناوين المراجع المختارة، كل عنوان مفصول بفاصلة');if(!b.body)return;}
  else if(!confirm('تأكيد الإجراء؟'))return;
  if(NCX.preview){S.demoPosts=S.demoPosts||[];if(a==='deletePost')S.demoPosts=S.demoPosts.filter(function(x){return x.id!==v;});else S.demoPosts.push({kind:a,title:b.title,body:b.body,id:String(Date.now()),status:'pending',mine:true});save();community();return;}
  ncApi('POST','/coffee',b).then(community,function(e){flash(e.message);});
 }
 function room(title,type,b){
  if(NCX.preview)return flash('الغرف الحية متاحة في زنها. المعاينة محلية.');
  if(busy)return;busy=true;b.disabled=true;var parent=NCX.root.firstChild;
  ncApi('POST','/rooms',{title:title,type:type,topic:'جلسة تعليمية خاصة',priv:'invite',aud:'pro',comm:'general',starts:0,dur:45,book:'',perms:{speak:'all',note:'all',draw:'all',ai:false}}).then(function(j){busy=false;if(parent.isConnected)ncGo('#nc/r/'+j.id+'?k='+j.key);},function(e){busy=false;b.disabled=false;flash(e.message);});
 }
 function act(e){
  var b=e.target.closest('[data-cs]');if(!b)return;var a=b.dataset.cs,v=b.dataset.arg,i=+v,t,k,r;
  if(a==='timer'){S.end=i?Date.now()+i*60000:0;save();tick();}
  if(['keep','files','loadFile','deleteFile'].indexOf(a)>=0){if(a==='deleteFile'&&!confirm('تحذف الملف من الجهاز؟'))return;fileDB(a,v);}
  if(a==='parse')parse();
  if(a==='page')pdfPage(i);
  if(a==='clip')clip(i);
  if(a==='excerpt')note(rows[i].x,origin(i));
  if(['ask','explain','questions'].indexOf(a)>=0)ask(a,i);
  if(a==='flash'||a==='new'){t=prompt('السؤال');if(!t)return;r=a==='flash'?rows[i].x:prompt('الإجابة');if(r){flash(card(key,t,r,a==='flash'?origin(i):'بطاقة شخصية')?'اتحفظت البطاقة':'تعذّر الحفظ');if(tab==='cards')render();}}
  if(a==='scratch')note(S.docs.scratch||'',file||'الاستوديو');
  if(a==='daily'){t=S.docs['day'+today()];if(!t||!t.trim())return flash('اكتب إجابتك الأول');if(S.days.indexOf(today())<0)S.days.push(today());note(t,tip()[0]);}
  if(a==='demoBudget'){
   var prefix='c'+idx,example=[[500,700,300,400],[500,300,700,300,600],[600,800,600]][idx];
   if(trainingInput().meals.concat(trainingInput().pct).some(Boolean)&&!confirm('استبدال أرقام التدريب الحالية بمثال؟'))return;
   example.forEach(function(x,j){S.docs[prefix+'m'+j]=String(x);});
   ['pc','pp','pf'].forEach(function(x,j){S.docs[prefix+x]=String([50,20,30][j]);});save();render();q('#cs-grams').parentNode.open=true;
  }
  if(a==='generate')compareTraining();
  if(['newCircle','submitCase','listCase','closeCircle'].indexOf(a)>=0){if(a!=='closeCircle'||confirm('إنهاء المجموعة وحذف توزيعات الجميع؟'))circle(a);}
  if(a==='case'){idx=i;step=0;render();}
  if(a==='step'){step=i;render();root.parentNode.scrollTop=0;}
  if(a==='finish'){k='c'+idx;note(['ask','bar','plan','follow'].concat(Array.from({length:cases[idx][5]},function(_,j){return 'm'+j;})).map(function(x){return x[0]==='m'?'وجبة '+A(+x[1]+1)+' · '+(S.docs[k+x]||'—'):(S.docs[k+x]||'');}).join('\n'),cases[idx][0]);}
  if(a==='compare'){if(!S.docs.r0v0||!S.docs.r1v0)return flash('اكتب اسم الورقتين');note(labs.map(function(l,j){return l+' — '+(S.docs['r0v'+j]||'…')+' / '+(S.docs['r1v'+j]||'…');}).join('\n')+'\n'+(S.docs.verdict||''),'مقارنة بحثين');}
  if(a==='discuss')room(tab==='clinic'?cases[idx][0]:tab==='lab'?'مناقشة بحثين':'مجموعة القراءة',tab==='clinic'?'case':tab==='lab'?'journal':'open',b);
  if(a==='rate'){r=due()[0];if(!r)return;r.level=i?Math.min(6,r.level+1):0;r.due=Date.now()+(i?Math.pow(2,r.level-1)*86400000:600000);save();render();}
  if(a==='remove'&&confirm('حذف الملاحظة؟')){S.notes.splice(i,1);save();render();}
  if(a==='libraryNotes'){NCX.libraryNotes=true;ncGo('#nc/library');}
  if(a==='export'){var el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify({notes:S.notes,cards:S.cards},null,2)],{type:'application/json'}));el.download='Zenha-Notes.json';el.click();setTimeout(function(){URL.revokeObjectURL(el.href);},2000);}
  if(a==='follow'){S.follow=S.follow||[];var pos=S.follow.indexOf(v);if(pos<0)S.follow.push(v);else S.follow.splice(pos,1);save();community();}
  if(a==='goal'){t=prompt('اسم المرجع');if(!t)return;var p=+prompt('عدد الصفحات'),d=+prompt('عدد الأيام');if(!(p>0&&p<100000&&d>0&&d<4000&&p%1===0&&d%1===0))return flash('راجع عدد الصفحات والأيام');S.goals.push({title:t,pages:p,days:d,read:0});save();render();}
  if(a==='advance'){r=S.goals[i];t=+prompt('عدد الصفحات الإضافية');if(t>0&&t%1===0)r.read=Math.min(r.pages,r.read+t);save();render();}
  if(a==='drop'&&confirm('تحذف الخطة؟')){S.goals.splice(i,1);save();render();}
  if(['request','shelf','accept','hide','deletePost'].indexOf(a)>=0)post(a,v);
  if(a==='backup'||a==='restore')sync(a);if(a==='erase'&&confirm('حذف نسخة الحساب فقط؟'))ncApi('POST','/coffee',{action:'erase'}).then(function(){flash('اتحذفت النسخة');},function(e){flash(e.message);});
 }
 function sync(a){
  if(!confirm(a==='backup'?'هتستبدل نسخة حسابك بملاحظاتك وبطاقاتك ومسودات التدريب وتقدّم القراءة. بدون ملفات.':'استبدال بيانات المذاكرة المحلية بنسخة حسابك؟'))return;
  var k=key,el=root;
  ncApi('POST','/coffee',{action:a,payload:a==='backup'?JSON.stringify({desk:S,books:localStorage.getItem('coffee.lib.'+k)}):''}).then(function(j){
   if(el!==root||!el.isConnected||key!==k)return;
   if(a==='restore'){var d=JSON.parse(j.payload);if(!d.desk||!Array.isArray(d.desk.notes))throw Error('نسخة غير صالحة');if(d.books) localStorage.setItem('coffee.lib.'+k,d.books);else localStorage.removeItem('coffee.lib.'+k);S=d.desk;save();render();}
   flash('تمت العملية');
  }).catch(function(e){flash(e.message);});
 }
 function archive(){
  var r=NR||NV_LAST;if(!r||!r.me||NCX.guest)return;var uid=r.me.id,title=r.room.title,items=kNoteItems(r).filter(function(x){return x.by===uid&&!x.ai&&x.txt;});
  if(!items.length)return flash('مفيش ملاحظات شخصية للحفظ');
  account().then(function(k){var d=read(k);items.forEach(function(x){var src=title+(x.p?' · ص '+x.p:'');if(!d.notes.some(function(y){return y.src===src&&y.text===x.txt;}))d.notes.unshift({text:x.txt,src:src,date:today()});});flash(ncLS('desk2.'+k,d)?'اتحفظت ملاحظاتك الشخصية':'تعذّر الحفظ');},function(e){flash(e.message);});
 }
 return {hero:hero,open:open,cleanup:cleanup,archive:archive,fromBook:fromBook,quick:function(b){room('طاولة مذاكرة خاصة','open',b);},files:files,community:community};
})();
NCA.csOpen=function(t){ncGo('#nc/desk/'+t);};
NCA.csQuick=function(v,b){NCStudio.quick(b);};
NCA.myArchive=NCStudio.archive;
NCA.csMic=function(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return ncToast('المايك غير متاح في المتصفح ده','err');
 var modal=ncModal('اختبار المايك','<p>اتكلم لمدة ٥ ثواني. الصوت مش بيتسجل أو يتبعت.</p><progress max="100" value="0"></progress><p id="cs-mic-msg">في انتظار إذن المايك…</p>'),msg=modal.querySelector('#cs-mic-msg'),meter=modal.querySelector('progress'),ac,stream,id,peak=0;
 function stop(){clearInterval(id);if(stream)stream.getTracks().forEach(function(t){t.stop();});if(ac)ac.close();stream=ac=null;}
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
  stream=s;if(!modal.isConnected)return stop();
  ac=new (window.AudioContext||window.webkitAudioContext)();var a=ac.createAnalyser();a.fftSize=512;ac.createMediaStreamSource(s).connect(a);var data=new Uint8Array(a.fftSize),start=Date.now();
  msg.textContent='اتكلم دلوقتي…';id=setInterval(function(){
   if(!modal.isConnected||Date.now()-start>5000){stop();msg.textContent=peak>5?'وصل صوتك. المايك اتقفل.':'الإشارة ضعيفة. راجع مصدر الصوت.';return;}
   a.getByteTimeDomainData(data);var n=0;for(var i=0;i<data.length;i++)n+=Math.pow(data[i]-128,2);meter.value=Math.min(100,Math.sqrt(n/data.length)*5);peak=Math.max(peak,meter.value);
  },80);
 }).catch(function(){stop();msg.textContent='تعذّر تشغيل المايك. راجع الإذن وجرب تاني.';});
};
