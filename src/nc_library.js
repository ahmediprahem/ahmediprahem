// Zenha Coffee • library. Included only in the Pro bundle. Stable category IDs.
var ncLibrary = (function () {
  var kinds='كتاب|بحث|إرشادات|محاضرة|بودكاست|ملخص|خريطة ذهنية|حالة تدريبية|جدول|أداة|بنك أسئلة|مقال'.split('|');
  var areas='التغذية العلاجية|التغذية الرياضية|إدارة الوزن|الأطفال|الحمل والرضاعة|الجهاز الهضمي|الكلى|السكري|العناية الحرجة|السلوك الغذائي|الكيمياء الحيوية|المكملات|التحاليل|إدارة العيادات'.split('|');
  var samples=[
   ['فنّ قراءة الأبحاث',0,0,'قبل ما تبدأ','اكتب سؤالًا محددًا تحاول الإجابة عنه. مين المشاركون؟ إيه التدخل أو العامل اللي الدراسة بتبحثه؟ وإيه النتيجة اللي تهمك؟','اقرأ الجدول الأول','راجع خصائص المشاركين، وعددهم في كل مجموعة. دوّن الفروق التي قد تغيّر تفسير النتائج.','اكتب حدود الاستنتاج','افصل بين ما قاسه الباحثون وما استنتجوه. اختار جملة واحدة من المناقشة وابحث عن الرقم اللي يسندها.'],
   ['يوم في الملعب',0,1,'ارسم اليوم','ابدأ بخط زمني من الاستيقاظ حتى النوم. حدّد الدراسة أو العمل، وقت الانتقال، وفترة التدريب.','اكتشف القيود','اسأل اللاعب عن الوقت المتاح ومكان حفظ الطعام. اختبر هل الخطة قابلة للتنفيذ يوم السفر.'],
   ['ما وراء الميزان',0,2,'افتح الحوار','اسأل الشخص عن التغيّر اللي يهمه في حياته اليومية. دوّن عبارته كما قالها قبل تحديد أي مؤشر.','راجع التجربة','اطلب مثالًا على يوم سهل وآخر صعب. قارن البيئة والوقت المتاح والدعم في اليومين.'],
   ['لغة الطعام',0,9,'وصف بلا أحكام','جرّب تستبدل كلمة «فشلت» بوصف دقيق لما حدث، ومتى وأين حدث.','تدريب ثنائي','زميلك بيلعب دور شخص رجع بعد انقطاع. ابدأ بسؤال مفتوح ولخّص إجابته من غير ما تضيف افتراضات.'],
   ['دفتر العيادة',0,13,'الزيارة الأولى','حضّر ثلاث خانات لموضوع الزيارة، وأولويات الشخص، والأسئلة المفتوحة.','نهاية الزيارة','اتفقوا على خطوة واحدة، وطريقة بسيطة لمتابعتها، وموعد لمراجعة ما حدث.'],
   ['من السؤال للدليل',0,12,'حدّد السؤال','ما المعلومة المطلوبة من التقرير؟ ما تاريخ القياس؟ هل الوحدة وطريقة القياس موضحتان؟','قارن بعناية','عند مراجعة تقريرين دوّن الوحدات والتواريخ والمجال المرجعي لكل مختبر قبل المقارنة.'],
   ['نقد ورقة علمية',9,0,'بطاقة نقد','سجّل تصميم الدراسة، مصدر التمويل، طريقة اختيار العينة، ومدة المتابعة.','نقاش الطاولة','ما البيانات الناقصة؟ وهل العينة تمثّل الفئة التي تهتم بها؟'],
   ['مقابلة لاعب',9,1,'بطاقة مقابلة','نوع التدريب، توقيته، السفر، الأدوات المتاحة، والتفضيلات.','تطبيق','اطلب من زميلك تمثيل يوم مباراة بعيدًا عن البيت. ما الأسئلة الإضافية التي هتسألها؟'],
   ['خريطة العادات',6,9,'قبل العادة','اكتب المكان والتوقيت والشعور اللي سبق السلوك.','بعد العادة','اربط السلوك بالنتيجة اللي لاحظتها واقترح سؤالًا لاختبار تفسيرك.'],
   ['ورديات متغيّرة',7,2,'حالة افتراضية','مريم بتغيّر مواعيد شغلها كل أسبوع وبتقول إن الجدول الثابت مش مناسب. ما أول سؤال هتسأله؟','جلسة النقاش','قارن خطة مرتبطة بالساعة بخطة مرتبطة بترتيب أحداث اليوم. ما المعلومات اللي لسه ناقصة؟'],
   ['حوار مع الأسرة',7,3,'حالة افتراضية','أسرة بتوصف اختلاف روتين الطفل بين البيت والمدرسة. اسأل عن يوم عادي في المكانين.','تمرين','اكتب سؤالًا للطفل وسؤالًا لولي الأمر. تجنّب الأسئلة التي توحي بإجابة محددة.'],
   ['هل تكفي الأرقام؟',10,12,'اختبر نفسك','تقريرين من تاريخين مختلفين فيهم رقمين مختلفين. هل تقدر تستنتج اتجاه التغيّر فورًا؟','ناقش الإجابة','راجع هوية القياس وتاريخه والوحدات وتفاصيل التقريرين قبل تفسير أي اختلاف.']
  ].concat([
   ['متابعة الأم',9,4,'قبل الجلسة','اكتب أهم أسئلة الأم بكلماتها وحدّد المرحلة الزمنية للمناقشة.','بعد الجلسة','ما النقاط التي تحتاج مراجعة مرجع حديث أو الرجوع للفريق المعالج؟'],
   ['مفكرة الأعراض',8,5,'صمّم جدولًا','خصّص أعمدة للتوقيت ووصف ما حدث والظروف المصاحبة من غير افتراض مُسبّب.','راجع السجل','دوّن أي عوامل أخرى تغيّرت في نفس الفترة. ما اللي محتاج تسأل عنه؟'],
   ['جلسة فريق الكلى',7,6,'حالة تدريبية','أُرسلت إحالة غير مكتملة من غير تاريخ واضح. حدّد ما ينقصها قبل مناقشة أي خطة.','توزيع الأدوار','مين هيجمع التقارير؟ مين هيراجع التواريخ؟ اكتب سؤالًا واضحًا للفريق المعالج.'],
   ['قراءة السجل اليومي',8,7,'رتّب الملاحظات','رتّب التوقيت والوحدة وسياق كل قياس في أعمدة مستقلة.','تدريب','علّم الخانات الفارغة بدل تسجيلها كصفر. ناقش أثر الخطأ على قراءة السجل.'],
   ['تسليم الحالة',9,8,'تدريب للفريق','استخدم حالة خيالية. لخّص الموقف والخلفية والمعلومات المؤكدة وما لم يُحسم.','ختام التسليم','اطلب من متلقي الحالة إعادة صياغة المهمة ووقت مراجعتها.'],
   ['خريطة الأيض',6,10,'ابدأ بالرسم','اكتب اسم مسار من محاضرتك في الوسط. حدّد نقطة البداية والنهاية كما وردتا في المصدر.','اربط المفاهيم','ضع بجانب كل سهم سؤالًا عن دوره، ثم ارجع للمحاضرة للتحقق من الإجابة.'],
   ['فكّك الإعلان',10,11,'سؤال','إعلان منتج بيقول إن النتيجة مضمونة. ما المصدر اللي هتطلبه قبل تقييم الادعاء؟','مناقشة','قارن نص الادعاء بما قاسه البحث بالفعل. راجع وصف العينة والتدخل والتمويل.']
  ]);
  var NC_ART='art/',esc=ncEsc, ar=ncAr, demo=false, box, db, state, all, seq=0, current, noticeTimer;
  var shelfNames='كتب قصيرة ومراجع|أبحاث|إرشادات|محاضرات|تسجيلات|ملخصات|خرائط ذهنية|حالات تدريبية|جداول|أدوات الأخصائي|بنوك أسئلة|مقالات زنها'.split('|');      // 3.00: k11 مقالات زنها (محلية فقط، لا تُرسل للخادم)
  var labels={ref:'رابط الناشر',private:'خاص',pending:'قيد المراجعة',rejected:'غير منشور',published:'من المجتمع',seed:'إعداد زنها'};
  function starters(){return (typeof NCArticles!=='undefined'?NCArticles:[]).concat(typeof NCSources!=='undefined'?NCSources:[]).concat(samples.map(function(x,i){return {id:'b'+i,title:x[0],kind:'k'+x[1],subject:'s'+x[2],author:'فريق زنها • تدريب',summary:x[4],pages:x.slice(3),state:'seed'};}));}
  function get(id){return all.filter(function(x){return x.id===id;})[0];}
  function name(x){return kinds[+x.kind.slice(1)];}
  function field(x){return areas[+x.subject.slice(1)];}
  function find(q){return String(q).toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'').trim();}
  function link(s){try{var u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch(e){return '';}}
  function read(k,d){try{return JSON.parse(localStorage.getItem('coffee.lib.'+k))||d;}catch(e){return d;}}
  function write(k,v){try{localStorage.setItem('coffee.lib.'+k,JSON.stringify(v));return true;}catch(e){return false;}}
  function persist(){if(!write(db.account,state))tell('تعذّر الحفظ على الجهاز. التغييرات مؤقتة.');}
  function stat(x){return state.books[x.id]||(state.books[x.id]={notes:[],page:0});}
  function one(q){return box.querySelector(q);}
  function tell(s){var t=one('.zl-toast');if(!t)return;t.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(function(){t.textContent='';},3900);}
  function btn(a,t,c,v){return '<button type="button" data-z="'+a+'" data-id="'+esc(v||'')+'" class="zl-btn '+(c||'')+'">'+t+'</button>';}
  function icon(d){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>';}
  function options(a,p,t){return (t?'<option value="">'+t+'</option>':'')+a.map(function(x,i){return '<option value="'+p+i+'">'+x+'</option>';}).join('');}
  function art(i){
    var z='',n;
    for(n=0;n<12;n++)z+='<ellipse cx="75" cy="54" rx="'+(18+n*.95)+'" ry="49" transform="rotate('+(i%3===0?n*15:n*6+i*14)+' 75 54)"/>';
    return '<svg viewBox="0 0 150 110" width="100%" fill="none" stroke="currentColor" stroke-width=".85" aria-hidden="true">'+(i%3===2?'<circle cx="75" cy="54" r="47"/><path d="M20 95Q72 82 112 16Q103 89 42 87M48 84Q43 38 87 24Q88 56 48 84" stroke-width="2"/>':z)+'<circle cx="75" cy="54" r="4" fill="currentColor"/></svg>';
  }
  function cover(x){
    if(x.img)return '<span class="zl-cover zl-art"><img src="'+NC_ART+esc(x.img)+'_s.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()"><small>'+esc(x.series||'')+'</small><b dir="auto">'+esc(x.title)+'</b><small>'+esc(field(x))+' · '+esc(x.read||'')+'</small></span>';
    var i=x.id.split('').reduce(function(v,c){return v+c.charCodeAt(0);},0)%8;
    return '<span class="zl-cover zl-c'+i+'"><small>ZENHA  ·  '+esc(name(x))+'</small><b dir="auto">'+esc(x.title)+'</b>'+art(i)+'<small>'+esc(field(x))+'</small></span>';
  }
  function hero(){
    return '<div class="zl-hero"><div><small>ZENHA &nbsp; / &nbsp; NUTRITION COFFEE</small><h1>مكتبة زنها العلمية</h1><p>اختار مرجع، دوّن أفكارك، وافتح طاولة مع زملائك.</p><label>'+icon('M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0')+'<input aria-label="ابحث في المكتبة" type="search" placeholder="عنوان، مؤلف، تخصص أو كلمة مفتاحية…" id="zl-q"></label></div><div class="zl-still" aria-hidden="true"><i></i><i></i><i></i><img src="'+NC_CUP+'" alt=""></div></div>';
  }
  var tab,q,kind,subject,view;
  function artOff(){try{return localStorage.getItem('zn_art_off')==='1';}catch(e){return false;}}
  function titlebar(){
    return '<div class="zl-top">'+btn('home','‹ &nbsp; نيوترشن كوفي','zl-link')+'<span></span>'+btn('night',state.night?'إضاءة نهارية':'إضاءة ليلية')+btn('add','＋ ساهم في المكتبة','zl-main')+(artOff()?btn('artOn','اعرض لوحة المقالات في «اليوم»'):'')+'</div>';
  }
  function shell(){
    box.classList.toggle('zl-dark',!!state.night);
    box.innerHTML='<div class="zl-wrap">'+titlebar()+hero()+(demo?'<div class="zl-scope">معاينة محلية · المساهمات على جهازك فقط</div>':'')+'<div class="zl-tabs"></div><div class="zl-filters"><select id="zl-kind" aria-label="نوع المحتوى">'+options(kinds,'k','كل الأنواع')+'</select><select id="zl-sub" aria-label="التخصص">'+options(areas,'s','كل التخصصات')+'</select><span></span><div class="zl-switch"></div></div><div id="zl-results"></div><footer>مواد زنها القصيرة للتدريب فقط · الملاحظات وتقدّم القراءة على هذا الجهاز</footer></div><dialog aria-label="تفاصيل المكتبة"></dialog><div class="zl-toast" role="status"></div>';
    one('#zl-q').value=q;one('#zl-kind').value=kind;one('#zl-sub').value=subject;
    one('#zl-q').oninput=function(){q=this.value;draw();};
    one('#zl-kind').onchange=function(){kind=this.value;draw();};
    one('#zl-sub').onchange=function(){subject=this.value;draw();};
    draw();
  }
  function tile(x){
    var s=stat(x);
    return '<div class="zl-tile">'+btn('info',cover(x)+'<span class="zl-meta"><b>'+esc(x.title)+'</b><small>'+esc(field(x))+' · '+labels[x.state]+'</small></span>','zl-book',x.id)+btn('save',icon('M6 3h12v18l-6-4-6 4z')+'<span>'+(s.saved?'إزالة من رفّي':'حفظ في رفّي')+'</span>','zl-pin'+(s.saved?' zl-saved':''),x.id)+'</div>';
  }
  function draw(){
    var aliases=['','sport performance exercise نشاط رياضي','obesity bmi weight سمنة تخسيس','children pediatric growth طفل نمو','pregnancy lactation breastfeeding حامل رضاعه','ibs gut celiac gastrointestinal هضم قولون','kidney renal ckd dialysis كلي كلى غسيل','diabetes glucose insulin سكر انسولين','icu critical enteral عناية مركزة','eating behavior عادات نهم','metabolism biochemistry ايض تمثيل','supplements minerals فيتامينات معادن','labs tests تحاليل مختبر','clinic management تواصل ادارة'];
    var terms=find(q).split(/\s+/).filter(function(w){return w.length>1&&['عايز','كتاب','مرجع','عن','ممكن','مراجع','ابدا','فين','انا','محتاج','في'].indexOf(w)<0;});
    var tabs=['المكتبة','رفّي','دفتر المعرفة','مساهماتي'];if(db.admin)tabs.push('المراجعة');
    one('.zl-tabs').innerHTML=tabs.map(function(t,i){return btn('tab',t,tab===i?'zl-active':'',String(i));}).join('');
    one('.zl-switch').innerHTML=['أرفف','معرض','قائمة'].map(function(t,i){return btn('view',t,view===i?'zl-active':'',String(i));}).join('');
    var f=all.filter(function(x){
      var s=stat(x);
      var hay=find([aliases[+x.subject.slice(1)],x.title,x.summary,field(x),name(x),x.author,(x.pages||[]).join(' '),(x.html||'').replace(/<[^>]+>/g,' ')].join(' '));return [x.state==='published'||x.state==='seed'||x.state==='ref',s.saved,s.notes.length,x.mine,x.state==='pending'][tab]&&(!kind||x.kind===kind)&&(!subject||x.subject===subject)&&(find([x.title,x.author,x.summary,(x.pages||[]).join(' '),field(x),name(x),tab===2?s.notes.map(function(n){return n.text;}).join(' '):''].join(' ')).indexOf(find(q))>=0||(terms.length&&terms.every(function(w){return hay.indexOf(w.replace(/^ال/,''))>=0;})));
    });
    var last=get(state.last),h='';
    if(!tab&&!q&&!kind&&!subject&&last&&last.pages)h+='<div class="zl-resume"><b>كمّل القراءة</b> '+esc(last.title)+' · '+ar(stat(last).page+1)+' من '+ar(last.pages.length/2)+'<progress value="'+(stat(last).page+1)+'" max="'+last.pages.length/2+'"></progress>'+btn('read','متابعة ←','zl-link',last.id)+'</div>';
    if(!tab&&!kind&&!subject&&!q&&typeof NCSources!=='undefined')h+='<p class="zl-scope">٤٢ رابط ناشر · ١٩ مادة تدريبية · '+ar(typeof NCArticles!=='undefined'?NCArticles.length:0)+' مقال · روابط الفهرس ليست اعتمادًا سريريًا</p>';
    if(q&&f.length&&tab===0)h+='<p class="zl-scope">أمين المكتبة · '+ar(f.length)+' نتيجة من الفهرس والنصوص المتاحة. ابدأ بـ '+btn('info',esc(f[0].title),'zl-link',f[0].id)+'</p>';
    if(!f.length)h+='<div class="zl-empty">'+(kind||subject||q?'مفيش نتائج مطابقة. '+btn('clear','مسح الفلاتر'):[ 'مفيش مراجع متاحة','اضغط علامة الحفظ على أي غلاف عشان تضيفه هنا.','افتح مادة وسجّل ملاحظة عشان تلاقيها هنا.',btn('add','أضف أول مساهمة','zl-main'),'انتهيت من المراجعة.'][tab])+'</div>';
    if(tab===2)h+=f.map(function(x){return '<h2>'+esc(x.title)+'</h2>'+notes(x);}).join('');
    else if(view===0){
      [11,0,1,2,3,4,5,6,7,8,9,10].forEach(function(i){
        var a=f.filter(function(x){return x.kind==='k'+i;});if(!a.length)return;
        h+='<section><div class="zl-heading"><h2>'+shelfNames[i]+' <small>· '+ar(a.length)+'</small></h2>'+btn('scroll','التالي ←','zl-link','shelf'+i)+'</div><div class="zl-rack" id="shelf'+i+'">'+a.map(tile).join('')+'</div></section>';
      });
    }else h+='<div class="'+(view===1?'zl-grid':'zl-list')+'">'+f.map(tile).join('')+'</div>';
    one('#zl-results').innerHTML=h;
    Array.prototype.forEach.call(box.querySelectorAll('.zl-rack'),function(r){r.previousElementSibling.lastChild.hidden=r.scrollWidth<=r.clientWidth;});
  }
  function popup(h){
    var d=one('dialog');d.innerHTML='<div class="zl-close">'+btn('close','إغلاق ×','zl-link')+'</div>'+h;
    if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','');}d.scrollTop=0;
  }
  function close(){var d=one('dialog');if(d.close)d.close();else d.removeAttribute('open');}
  function notes(x){return stat(x).notes.map(function(n,i){return '<div class="zl-note"><p>'+esc(n.text)+'</p>'+btn('goto',x.pages?'صفحة '+ar(n.page+1):'افتح المرجع','zl-link',x.id+':'+i)+btn('del','حذف','',x.id+':'+i)+'</div>';}).join('');}
  function notebook(x){return '<h3>دفتر المعرفة</h3><textarea maxlength="1200" placeholder="اكتب ملاحظة خاصة على جهازك…" aria-label="ملاحظتي"></textarea>'+btn('note','حفظ الملاحظة','zl-main',x.id)+notes(x);}
  function info(x){
    current=x;
    popup('<div class="zl-detail">'+cover(x)+'<div><small>'+esc(name(x))+' · '+esc(field(x))+' · '+labels[x.state]+'</small><h2>'+esc(x.title)+'</h2><b>'+esc(x.author)+'</b><p>'+esc(x.summary)+'</p>'+
    (x.html?btn('article','اقرأ المقال','zl-main',x.id):x.pages?btn('read',stat(x).page?'كمّل القراءة':'اقرأ الآن','zl-main',x.id):'<a class="zl-btn zl-main" target="_blank" rel="noopener noreferrer" href="'+esc(link(x.url))+'">افتح المصدر ↗</a><p dir="ltr">'+esc(x.url)+'</p>')+
    btn('save',stat(x).saved?'إزالة من رفّي':'احفظ في رفّي','',x.id)+btn('room','طاولة نقاش خاصة','',x.id)+(!demo?btn('group','قراءة PDF جماعية','',x.id):'')+
    (x.mine?btn('remove','حذف مساهمتي','',x.id):'')+(db.admin&&!x.mine&&x.state==='pending'?btn('publish','اعتماد الرابط','zl-main',x.id)+btn('reject','رفض','',x.id):'')+(db.admin&&x.state==='published'?btn('hide','سحب من المكتبة','',x.id):'')+'</div></div>'+notebook(x));
  }
  function article(x){      // 3.00: قارئ مقالات زنها — صفحة واحدة بصورة ونص منسّق (المحتوى من ملفاتنا ومُهرَّب عند البناء)
    current=x;var s=stat(x);s.page=0;
    popup('<article class="za"><figure><img src="'+NC_ART+esc(x.img)+'.webp" alt="" width="1600" height="900" decoding="async" onerror="this.parentNode.remove()"></figure><small>'+esc(x.series)+' · '+esc(field(x))+' · '+esc(x.read)+' قراءة</small><h2>'+esc(x.title)+'</h2>'+(x.label?'<p class="za-label">'+esc(x.label)+'</p>':'')+x.html+'</article><div>'+btn('save',s.saved?'إزالة من رفّي':'احفظ في رفّي','',x.id)+btn('room','طاولة نقاش خاصة','',x.id)+'</div>'+notebook(x));
    one('dialog').setAttribute('aria-label',x.title);
    state.last=x.id;s.done=1;persist();try{var r=JSON.parse(localStorage.getItem('zn_art_seen')||'[]');if(r.indexOf(x.id)<0){r.push(x.id);localStorage.setItem('zn_art_seen',JSON.stringify(r));}}catch(e){}
    draw();
  }
  function reader(x){
    current=x;var s=stat(x),i=s.page,n=x.pages.length/2;
    popup('<small>'+esc(x.title)+' · '+ar(i+1)+' / '+ar(n)+'</small><article><h2>'+esc(x.pages[i*2])+'</h2><p>'+esc(x.pages[i*2+1])+'</p></article><div>'+(i?btn('prev','السابق'):'')+btn('quote','حفظ النص المحدد')+(typeof NCStudio!=='undefined'?btn('card','بطاقة مراجعة'):'')+(i<n-1?btn('next','التالي ←','zl-main'):btn('info','رجوع للغلاف','',x.id))+'</div>'+notebook(x));
    one('[data-z="quote"]').onmousedown=function(e){e.preventDefault();};
    state.last=x.id;persist();draw();
  }
  function form(){
    popup('<h2>ساهم في المكتبة</h2><p>أضف رابط المصدر الرسمي. ما تضيفش بيانات مرضى أو روابط دخول خاصة.</p><form><label>العنوان<input required maxlength="110" name="title"></label><label>المؤلف أو الجهة<input required maxlength="80" name="author"></label><label>النوع<select name="kind">'+options(kinds.slice(0,11),'k')+'</select></label><label>التخصص<select name="subject">'+options(areas,'s')+'</select></label><label>الرابط<input dir="ltr" required type="url" name="url" maxlength="1200" placeholder="https://…"></label><label>نبذة<textarea name="summary" maxlength="500"></textarea></label><label>المشاركة<select name="state"><option value="private">خاص بحسابي</option><option value="pending">للمجتمع بعد المراجعة</option></select></label><label><input type="checkbox" name="rights"> لدي حق مشاركة هذا الرابط مع المجتمع</label><p role="alert"></p><button class="zl-btn zl-main">حفظ المرجع</button></form>');
    one('form').onsubmit=function(e){
      e.preventDefault();var d={action:'add'},f=this;
      ['title','author','kind','subject','url','summary','state'].forEach(function(k){d[k]=f.elements.namedItem(k).value.trim();});
      d.rights=f.elements.namedItem('rights').checked;
      if(!d.title||!d.author||!link(d.url)||(!d.rights&&d.state==='pending')){one('form p').textContent='راجع العنوان والمؤلف ورابط HTTPS وحق المشاركة العامة.';return;}
      d.url=link(d.url);
      if(db.items.some(function(x){return x.url===d.url;})){one('form p').textContent='الرابط مضاف بالفعل.';return;}
      mutate(d,f.querySelector('button'));
    };
  }
  function mutate(b,el){
    var s=seq;el.disabled=true;
    if(demo){
      if(b.action==='add'){b.id='d'+Date.now();b.mine=1;db.items.unshift(b);}
      else db.items=db.items.filter(function(x){return x.id!==b.id;});
      if(!write('offline',db.items))tell('التغييرات مؤقتة');done(db);return;
    }
    ncApi('POST','/library',b).then(function(){return ncApi('GET','/library');}).then(done,function(e){el.disabled=false;window.alert(e.message);});
    function done(j){
      if(s!==seq||!box.isConnected||j.account!==db.account)return;
      db=j;all=db.items.concat(starters());if(b.action==='add'){tab=3;q=subject=kind='';}
      close();shell();tell(demo?'التغيير في المعاينة المحلية فقط':'تم تحديث المكتبة');
    }
  }
  function click(e){
    var b=e.target.closest('[data-z]');if(!b)return;
    var a=b.dataset.z,v=b.dataset.id||'',x=get(v.split(':')[0]),s=x&&stat(x),i=+v.split(':')[1],d=one('dialog'),r;
    if(a==='home'){if(typeof NCStudio!=='undefined')return ncGo('#nc');if(demo){popup('<h2>طاولات كوفي</h2><p>في النسخة المتصلة هترجع هنا لصالون زنها. المعاينة بتشتغل على جهازك فقط.</p>');}else ncGo('#nc');return;}
    if(a==='tab'){tab=+v;q=kind=subject='';shell();}
    if(a==='view'){view=state.view=+v;persist();draw();}
    if(a==='clear'){q=kind=subject='';shell();}
    if(a==='night'){state.night=!state.night;persist();shell();}
    if(a==='scroll'){r=one('#'+v);r.scrollBy({left:Math.abs(r.scrollLeft)+r.clientWidth>=r.scrollWidth-3?r.scrollWidth:-r.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
    if(a==='info')info(x);
    if(a==='card'){NCStudio.fromBook(db.account,current.title,stat(current).page+1,one('article p').textContent);}
    if(a==='close')close();
    if(a==='save'){s.saved=!s.saved;persist();draw();if(d.open)info(x);else tell(s.saved?'اتحفظ في رفّي':'اتشال من رفّي');}
    if(a==='read')reader(x);
    if(a==='article')article(x);
    if(a==='artOn'){try{localStorage.removeItem('zn_art_off');}catch(e){}b.remove();tell('اللوحة هترجع في صفحة «اليوم»');}
    if(a==='prev'||a==='next'){stat(current).page+=a==='next'?1:-1;reader(current);}
    if(a==='add')form();
    if(a==='note'||a==='quote'){
      x=current;s=stat(x);var sel=window.getSelection(),txt=a==='note'?one('dialog textarea').value.trim():sel&&one('article').contains(sel.anchorNode)&&one('article').contains(sel.focusNode)?String(sel).trim():'';
      if(!txt){window.alert(a==='note'?'اكتب الملاحظة أولًا':'حدّد جملة من النص أولًا');return;}
      s.notes.unshift({page:s.page,text:txt});persist();if(x.html)article(x);else if(one('article'))reader(x);else info(x);draw();
    }
    if(a==='goto'){s.page=s.notes[i].page;if(x.html)article(x);else if(x.pages)reader(x);else info(x);}
    if(a==='del'&&confirm('تحذف الملاحظة؟')){s.notes.splice(i,1);persist();if(d.open){if(x.html)article(x);else if(one('article'))reader(x);else info(x);}draw();}
    if(['remove','publish','reject','hide'].indexOf(a)>=0&&confirm('تأكيد الإجراء على «'+x.title+'»؟'))mutate({action:a,id:v},b);
    if(a==='group'){
      if(NCX.cw&&!NCX.cw.done&&!confirm('تستبدل مسودة الغرفة الحالية؟'))return;
      NCX.cw={i:4,d:{title:('قراءة • '+x.title).slice(0,70),topic:x.title,book:x.title,type:'book',aud:'pro',priv:'invite',comm:'general',starts:0,dur:60,perms:{speak:'all',draw:'all',note:'all',ai:false}},file:null,rights:false};
      ncGo('#nc/new');return;
    }
    if(a==='room'){
      popup('<h2>طاولة خاصة</h2><p>'+esc(x.title)+'</p><p>هيظهر عنوان المرجع فقط في موضوع الغرفة. شارك الرابط بنفسك لو مسموح.</p>'+btn('start',demo?'جرّب الطاولة':'افتح الطاولة الآن','zl-main',x.id));
    }
    if(a==='start'){
      if(demo){popup('<h2>'+esc(x.title)+'</h2><p>طاولة تجريبية · من غير اتصال أو ميكروفون</p><article><b>سؤال النقاش</b><p>إيه أهم فكرة خرجت بيها من القراءة؟ وإيه الدليل اللي محتاج تراجعه؟</p></article>'+notebook(x));current=x;return;}
      var ticket=seq;b.disabled=true;
      ncApi('POST','/rooms',{title:('نقاش • '+x.title).slice(0,70),topic:x.title,type:'open',aud:'pro',priv:'invite',comm:'general',starts:0,dur:60,book:'',perms:{speak:'all',draw:'all',note:'all',ai:false}}).then(function(j){if(ticket===seq&&box.isConnected&&d.open&&b.isConnected)ncGo('#nc/r/'+j.id+'?k='+j.key);},function(err){b.disabled=false;window.alert(err.message);});
    }
  }
  return function(offline,open){
    var ticket=++seq;demo=offline===true;clearInterval(NCX.poll);if(typeof ncRoomLeave==='function')ncRoomLeave(1);
    NCX.view='library';NCX.root.className='';NCX.root.innerHTML='<div class="zl" dir="rtl"><div class="zl-empty">بنرتب الأرفف…</div></div>';
    box=NCX.root.firstChild;box.onclick=click;
    function ready(j){
      if(ticket!==seq||!box.isConnected)return;
      db=j;state=read(db.account,{books:{}});tab=NCX.libraryNotes?2:0;NCX.libraryNotes=false;q=kind=subject='';view=state.view||0;all=db.items.concat(starters());shell();
      if(open&&get(open)){var o=get(open);if(o.html)article(o);else info(o);}

    }
    if(demo)ready({account:'demo',items:read('offline',[]),admin:false});
    else ncApi('GET','/library').then(ready,function(e){if(ticket===seq&&box.isConnected)box.innerHTML='<div class="zl-empty">'+esc(e.message)+'<br>'+btn('home','الصالون')+'<button class="zl-btn" data-nc="library">إعادة المحاولة</button></div>';});
  };
})();
NCA.library=function(){ncGo('#nc/library');};
