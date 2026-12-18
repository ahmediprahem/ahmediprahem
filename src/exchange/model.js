// محوّل محرر الحصص. لا يخزّن رقم فهرس الصنف في الخطة أو في المفضلات.
var ZenExchange = (function () {
  'use strict';
  var copy = function (x) { return JSON.parse(JSON.stringify(x)); };
  function requireValue(test, message) { if (!test) throw Error(message); }
  // Exclude pending recipes from proactive suggestions only. Keep manual access unchanged.
  var pendingReview=["M003", "M005", "M007", "M008", "M009", "M014", "M015", "M018", "M022", "M028", "M030", "M032", "M033", "M035", "M039", "M040", "M046", "M047", "M051", "M052", "M054", "M055", "M059", "M071", "M072"];
  function allowed(f, cx) { return f && f.on && !f.w4p && f.upe > 0 && f.gpe > 0 && cx.ok(f) && !cx.avoid[f.n]; }
  function sameTarget(E, D, client, plan) {
    var t = E.targets(client, D);
    return !t.lowBlock && ['kcal', 'pro', 'fat', 'cho'].every(function (k) {
      return Math.abs(t[k] - plan.targets[k]) < 0.000001;
    });
  }
  function read(E, D, client, plan) {
    requireValue(client.kind !== 'athlete' && plan && plan.method === 'eqv' && plan.days.length === 7, 'ولّد أسبوع حصص أولًا');
    requireValue(sameTarget(E, D, client, plan), 'تغيّر الاحتياج. حدّث الخطة من خطوة الوجبات أولًا.');
    var cx = E.ctx(client, D), map = Object.create(null);
    var foods = D.foods.map(function (f, i) {
      if (!allowed(f, cx)) return null;
      map[f.n] = i;
      return { n:f.n, g:f.g, gpe:f.gpe, upe:f.upe, us:f.us, up:f.up, m:f.m, mx:f.mx, st:f.st, cooked:f.cooked, region:f.cz, cost:f.cost, prep:f.prep, role:f.r };
    });
    var days = plan.days.map(function (day) {
      var meta = day.exchangeStudio || {}, goal = meta.goal || day.counts || day.req;
      requireValue(goal && goal.length === 13 && day.slots.length, 'راجع توزيع حصص اليوم قبل فتح الاستوديو');
      return { layout:day.slots.map(s=>s.si),openPlan:!!meta.free,goal:goal.slice(), locks:meta.locks || [], fixed:!!meta.fixed,
        meals:day.slots.map(function (slot) {
          return { image:slot.exchangePhoto||"",title:slot.exchangeName||"",dish:slot.mealLabel||slot.meal||"",fixed:!!slot.exchangeFixed, items:slot.lines.map(function (l, pos) {
            var id = map[l.name];
            requireValue(!l.missing && id != null && foods[id].g === l.g && l.e > 0,
              'راجع '+day.name+' • '+slot.name+' — صنف ناقص أو مستبعد: '+(l.name || D.groups[l.g]));
            return { id:id, e:+l.e, lock:!!l.exchangeLock, source:pos };
          }) };
        }) };
    });
    var prefs = client.exchangePrefs || {}, recipes = [];
    (prefs.recipes || []).forEach(function (r) {
      if (r.items.every(function (x) { return map[x.name] != null; }))
        recipes.push({name:r.name,items:r.items.map(function (x) {return {id:map[x.name],e:x.e,lock:false};})});
    });
    var bank=(D.bank||[]).filter(b=>b.on&&!b.w4p&&!E.mealHeld(b)&&b.ing.length&&!cx.isExcluded(b.n)&&!(client.excludedMeals||[]).includes(b.n)&&b.ing.every(i=>map[i.n]!=null&&i.e>0)).map(b=>({review:pendingReview.includes(b.id),name:b.n,types:b.m,items:b.ing.map(i=>({id:map[i.n],e:i.e}))}));
    var layouts=[3,4,5,6].map(n=>E.slots(n,D).filter(s=>s.active).map(s=>({si:s.i,type:s.type,name:s.name,time:D.times[s.i],pct:s.pct})));
    return { layouts:layouts,bank:bank,foods:foods, ex:D.EX, groups:D.groups, week:plan.days.map(function (dy) {
      return {name:dy.name, slots:dy.slots.map(function (s) {return {name:s.name,time:s.time||'',type:s.type};})};
    }), state:{days:days, fav:(prefs.fav || client.love || []).map(function (name) {return map[name];}).filter(function (id) {return id!=null;}), recipes:recipes} };
  }
  function stage(E,D,client,plan,state,original) {
    var live = read(E,D,client,plan), next = copy(plan), changed = 0;
    var same = function (x,y) {return JSON.stringify(x)===JSON.stringify(y);};
    requireValue(same(live,original), 'تغيّرت بيانات الخطة أو الأصناف. أعد فتح الاستوديو.');
    requireValue(state && Array.isArray(state.days) && state.days.length === 7, 'الأسبوع غير مكتمل');
    function food(x) {
      var f = D.foods[x.id];
      requireValue(Number.isInteger(x.id) && live.foods[x.id] && f && Number.isFinite(x.e) && x.e>0 && x.e<=100,'صنف غير متاح أو كمية غير صالحة');
      return f;
    }
    state.days.forEach(function (d,di) {
      var dy = next.days[di], base=live.state.days[di];
      if(d.layout&&!same(d.layout,base.layout)){
        var layout=live.layouts.find(ls=>same(ls.map(s=>s.si),d.layout));
        requireValue(layout&&d.openPlan,'توزيع غير صالح');
        var originals=dy.slots;
        dy.slots=layout.map(function(t){
          var old=originals.find(s=>s.si===t.si);
          return old?Object.assign(old,{pct:t.pct}):Object.assign({lines:[],target:Array(13).fill(0)},t); // 2.93: الحر بلا هدف سعرات لكل وجبة
        });
        var prev=base;
        base={meals:d.layout.map(si=>prev.meals[prev.layout.indexOf(si)]||{title:'',dish:'',items:[]})};
        dy.edited=true;
      }
      requireValue(d.meals.length===dy.slots.length && d.goal.length===13 && d.goal.every(function (v) {return Number.isFinite(v)&&v>=0&&v<=100;}) && d.goal.some(Boolean),'راجع محفظة '+dy.name);
      requireValue(d.locks.every(function(g){return Number.isInteger(g)&&g>=0&&g<13;}),'تثبيت غير صالح');
      dy.exchangeStudio={free:!!d.openPlan,goal:d.goal.slice(),locks:d.locks.slice(),fixed:!!d.fixed};
      dy.slots.forEach(function (slot,j) {
        var a=d.meals[j];
        requireValue(a.items.length>0,dy.name+' • '+slot.name+' فارغة');
        slot.exchangeFixed=!!a.fixed;
        if(a.link&&a.link!==JSON.stringify(a.items.map(x=>[x.id,x.e])))a=Object.assign({},a,{dish:''});
        var title=String(a.title||'').trim(), dish=String(a.dish||'').trim();
        requireValue([title,dish].every(s=>s.length<=90&&!/[<>\x00-\x1f]/.test(s)),'راجع اسم الوجبة');
        if(title!==base.meals[j].title || dish!==base.meals[j].dish) {
          changed++; delete slot.exchangePhoto; slot.exchangeName=title; slot.mealLabel=dish; if(!dish)slot.meal='';
        }
        if (same(a.items,base.meals[j].items)) return;
        var originalLines=slot.lines, edited=false;
        slot.lines=a.items.map(function(x,k){
          var f=food(x), old=Number.isInteger(x.source)?originalLines[x.source]:null;
          var keep=old && old.name===f.n && old.g===f.g && Math.abs(old.e-x.e)<1e-8;
          if (!keep || k!==x.source) edited=true;
          var l=keep?copy(old):{name:f.n,g:f.g,e:x.e,text:E.lineText(f,x.e,client.alias),manual:true,eqv:1,bank:false};
          l.exchangeLock=!!x.lock;
          return l;
        });
        if (edited || originalLines.length!==slot.lines.length) {
          changed++;
          delete slot.exchangePhoto; slot.edited=true; slot.meal=''; if(dish && (dish!==base.meals[j].dish || a.named)) slot.mealLabel=dish; else delete slot.mealLabel; delete slot.fav;
          slot.lines.forEach(function(l){l.bank=false;});
          slot.target=E.slotReq(slot); slot.kcal=Math.round(E.countsVals(slot.target,D).k);
          dy.edited=true;
        }
      });
      E.syncCounts(dy); E.dayStats(dy,next.targets,D);
      dy.counts=dy.got.slice();
      if (dy.solver) dy.solver.counts=dy.counts.slice();
    });
    var check=E.checkPlan(next,D);
    requireValue(check.st!=='block','يوجد مانع في مراجعة الخطة. راجع '+next.days.filter(function(d,i){return check.days[i].st==='block';}).map(function(d){return d.name;}).join('، '));
    var prefs={fav:state.fav.map(function(id){return food({id:id,e:1}).n;}),recipes:state.recipes.map(function(r){
      return {name:String(r.name).slice(0,55),items:r.items.map(function(x){return {name:food(x).n,e:x.e};})};
    })};
    next.exchangeEdited=true;
    return {plan:next, prefs:prefs, changed:changed, check:check};
  }
  // 2.95: مسار الحصص الكامل. compose يبني خطة حصص جديدة من مسودة المسار (أيام مستقلة: عدد ومواعيد ونسب ومحفظة لكل يوم)
  // فوق هيكل E.eqvPlan نفسه، ثم يمر بنفس حسابات المحرك (slotReq/syncCounts/dayStats/checkPlan). toFlow يعكس التحويل لإعادة الفتح.
  function flowFoods(D) {
    return D.foods.map(function (f) {
      return f && f.on && !f.w4p && f.upe > 0 && f.gpe > 0 ? { n:f.n, g:f.g, gpe:f.gpe, upe:f.upe, us:f.us, up:f.up, m:f.m, mx:f.mx, st:f.st, cooked:f.cooked, region:f.cz, cost:f.cost, prep:f.prep, role:f.r } : null;
    });
  }
  function compose(E,D,client,state) {
    requireValue(client.kind !== 'athlete', 'مسار الحصص لغير الرياضيين');
    requireValue(state && Array.isArray(state.days) && state.days.length === 7, 'الأسبوع غير مكتمل');
    var T = E.targets(client, D);
    requireValue(!T.lowBlock, 'السعرات اليدوية أقل من الحد الآمن. راجع الاحتياج.');
    var cx = E.ctx(client, D), input = copy(client);
    input.meals = 5; input.baseCounts = state.days[0].goal.slice();
    ['eqvDays','dayCounts','mealDist','eqvPicks','eqvBank','eqvWeek'].forEach(function (k) { delete input[k]; });
    var plan = E.eqvPlan(input, D);
    plan.days.forEach(function (dy, di) {
      var f = state.days[di], tpl = dy.slots;
      requireValue(f && Array.isArray(f.slots) && f.slots.length >= 3 && f.slots.length <= 6 && f.meals.length === f.slots.length, 'راجع وجبات '+dy.name);
      requireValue(f.goal && f.goal.length === 13 && f.goal.every(function (v) { return Number.isFinite(v) && v >= 0 && v <= 100; }) && f.goal.some(Boolean), 'راجع محفظة '+dy.name);
      requireValue((f.locks || []).every(function (g) { return Number.isInteger(g) && g >= 0 && g < 13; }), 'تثبيت غير صالح');
      dy.slots = f.slots.map(function (s, j) {
        var a = f.meals[j], base = tpl.filter(function (t) { return t.si === s.si; })[0] || tpl[0], o = copy(base);
        var name = String(s.name || '').trim(), time = String(s.time || '').trim(), title = String(a.title || '').trim(), dish = String(a.dish || '').trim();
        requireValue(name && [name,title,dish].every(function (t) { return t.length <= 90 && !/[<>\x00-\x1f]/.test(t); }) && /^\d\d:\d\d$/.test(time) && ['B','L','D','S'].indexOf(s.type) >= 0 && Number.isInteger(s.si), 'راجع اسم أو موعد '+dy.name);
        requireValue(a.items.length > 0, dy.name+' • '+name+' فارغة');
        o.si = s.si; o.name = name; o.time = time; o.type = s.type; o.pct = f.openPlan ? 0 : (+s.pct || 0) / 100;
        o.lines = a.items.map(function (x) {
          var food = D.foods[x.id];
          requireValue(Number.isInteger(x.id) && food && food.on && food.upe > 0 && food.gpe > 0 && cx.ok(food) && !cx.avoid[food.n] && Number.isFinite(x.e) && x.e > 0 && x.e <= 100, 'صنف مستبعد أو كمية غير صالحة في '+dy.name);
          return { g:food.g, name:food.n, e:x.e, text:E.lineText(food, x.e, client.alias), manual:true, eqv:1, bank:false, exchangeLock:!!x.lock };
        });
        o.meal = ''; delete o.fav; delete o.mealLabel; delete o.targetKcal; delete o.deltaKcal;
        if (title) o.exchangeName = title; if (dish) o.mealLabel = dish;
        o.exchangeFixed = !!a.fixed; o.edited = true;
        o.target = E.slotReq(o); o.kcal = Math.round(E.countsVals(o.target, D).k);
        return o;
      });
      dy.exchangeStudio = { free:!!f.openPlan, goal:f.goal.slice(), locks:(f.locks || []).slice(), fixed:!!f.fixed, flow:{ kind:f.kind || 0, k:+f.k || 0 } };
      dy.short = []; dy.edited = true;
      E.syncCounts(dy); E.dayStats(dy, plan.targets, D);
      dy.counts = dy.got.slice(); if (dy.solver) dy.solver.counts = dy.counts.slice();
    });
    plan.exchangeEdited = true; plan.flow295 = 1;
    var check = E.checkPlan(plan, D);
    requireValue(check.st !== 'block', 'يوجد مانع في مراجعة الخطة. راجع '+plan.days.filter(function (d, i) { return check.days[i].st === 'block'; }).map(function (d) { return d.name; }).join('، '));
    var map = Object.create(null); D.foods.forEach(function (f, i) { map[f.n] = i; });
    var prefs = { fav:(state.fav || []).filter(function (id) { return D.foods[id]; }).map(function (id) { return D.foods[id].n; }), recipes:(state.recipes || []).map(function (r) {
      return { name:String(r.name).slice(0,55), items:r.items.filter(function (x) { return D.foods[x.id]; }).map(function (x) { return { name:D.foods[x.id].n, e:x.e }; }) };
    }) };
    return { plan:plan, prefs:prefs, check:check };
  }
  // بنك الوجبات للمسار: نفس شروط read بلا تصفية الاستبعاد (تُطبَّق داخل المسار حسب الاحتياج الحالي)
  function flowBank(E,D,client) {
    var map = Object.create(null); flowFoods(D).forEach(function (f, i) { if (f) map[f.n] = i; });
    return (D.bank||[]).filter(b=>b.on&&!b.w4p&&!E.mealHeld(b)&&b.ing.length&&!(client.excludedMeals||[]).includes(b.n)&&b.ing.every(i=>map[i.n]!=null&&i.e>0)).map(b=>({review:pendingReview.includes(b.id),name:b.n,types:b.m,items:b.ing.map(i=>({id:map[i.n],e:i.e}))}));
  }
  function toFlow(E,D,client,plan) {
    requireValue(plan && plan.method === 'eqv' && plan.days.length === 7, 'لا توجد خطة حصص');
    var map = Object.create(null); D.foods.forEach(function (f, i) { map[f.n] = i; });
    return plan.days.map(function (dy) {
      var meta = dy.exchangeStudio || {}, fl = meta.flow || {}, free = !!meta.free, goal = (meta.goal || dy.counts || dy.req).slice();
      return { slots:dy.slots.map(function (s) { return { si:s.si, name:s.name, type:s.type, time:s.time || '', pct:free ? 0 : Math.round((+s.pct || 0) * 100) }; }),
        kind:fl.kind || 0, k:fl.k || 0, goal:goal, locks:(meta.locks || []).slice(), fixed:!!meta.fixed, manual:false, openPlan:free,
        meals:dy.slots.map(function (s) {
          return { fixed:!!s.exchangeFixed, title:s.exchangeName || '', dish:s.mealLabel || '', image:s.exchangePhoto || '', items:s.lines.filter(function (l) { return !l.missing && map[l.name] != null; }).map(function (l) { return { id:map[l.name], e:+l.e, lock:!!l.exchangeLock }; }) };
        }) };
    });
  }
  return {read:read, stage:stage, sameTarget:sameTarget, compose:compose, toFlow:toFlow, flowFoods:flowFoods, flowBank:flowBank};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=ZenExchange;
