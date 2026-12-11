// ================= 2.55 عناصر وصور إضافية لمحرر التصميم
// خطوط أفقية ورأسية وفواصل زخرفية، أشكال وأيقونات (Tabler Icons — MIT)، إطارات صور (أشكال قص وإطارات جاهزة)،
// و«صور مجانية»: صور أكل وصحة برخصة CC0 من ويكيميديا كومنز (المصور ورابط الصفحة مع كل صورة).
// الصور مش متخزنة عندنا: المصغّرات بتتجاب وقت فتح اللوحة، ولما الأخصائي يختار صورة بتتحوّل لنسخة جوه التصميم نفسه (زي الصور المرفوعة)، فالتصدير مايعتمدش على الإنترنت بعدها.
var SOC_PH_CATS = [['all', 'الكل'], ['salad', 'سلطات وخضار'], ['fruit', 'فواكه'], ['bf', 'فطار وشوفان'], ['prot', 'فراخ وسمك'], ['soup', 'شوربة وبقوليات'], ['nuts', 'مكسرات وعسل'], ['drink', 'مياه ومشروبات']];
// [القسم، الوصف، المسار في ويكيميديا، العرض، الطول، المصوّر، curid]
var SOC_PHOTOS = [
  ['salad', 'سلطة كاتشومبر', '1/12/Kachumber_Salad.JPG', 1880, 1884, 'Miansari66', 17601078], ['salad', 'خضار وورقيات طازة', 'c/ce/Salad_greens_and_vegetables_-_Cambridge%2C_MA.jpg', 4032, 2894, 'Daderot', 85820528],
  ['salad', 'سلطة واكامي', '5/59/Salade_wakame_%28Paris%29.JPG', 2448, 2456, 'Benoît Prieur', 41078330], ['salad', 'سلطة فراخ', '8/8f/Chicken_salad_on_striped_tablecloth.jpg', 3305, 2342, 'Kotivalo', 71067537],
  ['salad', 'سلطة فول', '3/30/Bean_salad.jpg', 3994, 2995, 'PPD', 141121489], ['salad', 'سلطة فواكه وخضار', '2/2e/Salade_hawa%C3%AFenne_005.jpg', 2048, 1536, 'Arnaud 25', 149187167],
  ['salad', 'خضار ورقي', '2/2e/Chinese_vegetable_027.jpg', 2624, 3427, 'Anna Frodesiak', 17835760], ['salad', 'سلطة خيار وطماطم وأفوكادو', 'f/f0/Cucumber%2C_Tomato_and_Avocado_Salad_-_50409856177.jpg', 3984, 2610, 'Alabama Extension', 102658213],
  ['salad', 'سلطة خيار وطماطم وأفوكادو ٢', 'a/a2/Cucumber%2C_Tomato_and_Avocado_Salad.jpg', 4288, 2848, 'Alabama Extension', 102658209], ['salad', 'سلطة خضرا بالأفوكادو', 'e/ef/Cold_chicken_sausage%2C_avocado%2C_and_bell_peppers_on_mixed_greens%2C_with_black_pepper%2C_grated_cheddar_cheese%2C_and_dressing_of_mustard%2C_olive_oil%2C_and_vinegar_-_Massachusetts.jpg', 2046, 2046, 'Daderot', 134688867],
  ['fruit', 'توت', 'e/e4/Rubus_mesogaeus_%28fruits_s3%29_-_cropped.jpg', 1600, 1600, 'Alpsdake', 160651169], ['fruit', 'فواكه وفطار صحي', '3/32/Food-healthy-fruits-breakfast_%2823958947859%29.jpg', 5472, 3648, 'Pixel.la', 51439442],
  ['fruit', 'أفوكادو على الشجرة', '5/5d/Avocado_On_Tree.jpg', 3984, 2656, 'safaritravelplus', 115583270], ['fruit', 'تفاح وبرقوق وزبادي', '3/3c/Apples%2Cplums_and_yogurt.jpg', 3024, 4032, 'Chandapiwa Malema', 164455956],
  ['bf', 'عيش وفطار صحي', '5/58/Bread-food-healthy-breakfast_%2824244213301%29.jpg', 5184, 3456, 'Pixel.la', 51439522], ['bf', 'فطار صحي', '6/63/Healthy_Breakfast_%28Unsplash%29.jpg', 3000, 4000, 'Federica Diliberto', 61661539],
  ['bf', 'فطار بيض', '7/77/Tasty_Food_%28232263443%29.jpeg', 2048, 1152, 'Costin Costan', 71349165], ['bf', 'طبق فطار', '4/4c/Tasty_Food_%28232263461%29.jpeg', 2048, 1152, 'Costin Costan', 71349431],
  ['bf', 'برطمان شوفان', '4/4c/Cereals-spelt-flakes-oatmeal-jar.jpg', 4928, 3264, 'congerdesign', 93324979], ['bf', 'شوفان بالكريز', 'e/e8/Oatmeal_with_a_cherry_compote.jpg', 3024, 4032, 'Chandapiwa Malema', 162223957],
  ['bf', 'شوفان بالخوخ', 'c/c1/Oatmeal_and_yellow_peach_mochi.jpg', 4000, 3000, 'Fumikas Sagisavas', 152273677], ['bf', 'توست أفوكادو', '0/09/Mand%27s_avocado_tartine_-_Hello_My_Moon_2024-04-07.jpg', 4032, 3024, 'Andy Li', 147178887],
  ['bf', 'سموذي بول', '3/37/Smoothie_bowlin_%28Unsplash%29.jpg', 3840, 2560, 'Ben Neale', 62336578],
  ['prot', 'صدر فراخ مشوي', 'b/b0/Grilled_chicken_breast%2C_Santo_Domingo%2C_La_Palma.jpg', 2907, 2907, 'Gerda Arendt', 145083096], ['prot', 'فراخ مشوية', '4/41/Grilled_chicken_meat.jpg', 3024, 4032, 'Fatimah Bello', 187042060],
  ['prot', 'بول فراخ وبيض ومشروم', 'd/d2/Grilled_chicken_and_egg_bowl_with_Four_kinds_of_mushrooms_of_Nakau.jpg', 2934, 2572, '毒島みるく', 110260517], ['prot', 'تونة وأفوكادو', '9/99/Tuna_steak_and_avocado%2C_with_diced_tomatoes_and_corn%2C_olive_oil%2C_and_black_pepper_-_Massachusetts.jpg', 2118, 2119, 'Daderot', 166078301],
  ['prot', 'أطباق سمك', '6/69/Fish_dishes_at_Ebiman_near_Shirahama_2.jpg', 4032, 3024, 'Syced', 122110231], ['prot', 'سمك طازة', 'b/b1/Fish_dishes_at_Ebiman_near_Shirahama_4.jpg', 4032, 3024, 'Syced', 122110259],
  ['soup', 'شوربة عدس', '6/6e/Homemade_Lentil_Soup_-_Lavash_2025-02-10.jpg', 4080, 3072, 'Andy Li', 159539240], ['soup', 'شوربة عدس ٢', '3/3a/Aux_Quatre_%C3%89pices_%28Pamplemousses%29_-_soupe_de_lentilles.jpg', 4032, 2689, 'Benoît Prieur', 87639819],
  ['soup', 'شوربة بقوليات', 'b/bb/La_Marmite_Mauricienne_%28Flic-en-Flac%29_-_Soupe_de_grains_%28lentilles%29.jpg', 4032, 3024, 'Benoît Prieur', 87740241], ['soup', 'بقوليات متنوعة', '8/83/16_bean_soup_mix_08.jpg', 6000, 4000, 'Bean appreciator', 155924657],
  ['nuts', 'مكسرات متنوعة', 'c/c3/Pecans%2C_hazelnuts%2C_walnuts%2C_almonds%2C_Brazil_nuts_on_a_table_with_logs_4.jpg', 4272, 2848, 'Baileynorwood', 54580990], ['nuts', 'مكسرات ٢', '5/54/Pecans%2C_hazelnuts%2C_walnuts%2C_almonds%2C_Brazil_nuts_on_a_table_with_logs_5.jpg', 4272, 2848, 'Baileynorwood', 54580989],
  ['nuts', 'مكسرات ٣', '3/36/Pecans%2C_hazelnuts%2C_walnuts%2C_almonds%2C_Brazil_nuts_on_a_table_with_logs_6.jpg', 4272, 2848, 'Baileynorwood', 54580988], ['nuts', 'عسل', 'e/e1/Crystallized_honey_with_close-up.jpg', 3217, 2521, 'Zaereth', 18947171],
  ['nuts', 'نحل وخلية', '1/1f/Kin_selection%2C_Honey_bees.jpg', 1920, 1281, 'PollyDot', 64634052],
  ['drink', 'كوباية مياه', '0/01/Glass_of_water_ouside.jpg', 4608, 3456, 'Kurt Kaiser', 105399729], ['drink', 'كوباية مياه ٢', '5/55/Glass_of_water_ouside_2.jpg', 4608, 3456, 'Kurt Kaiser', 105399732],
  ['drink', 'كوباية مياه ٣', 'd/d2/Glass_of_Water_%2850838445027%29.jpg', 2720, 3156, 'Alabama Extension', 165949376], ['drink', 'سموذي كيوي', '0/0c/Kiwi_Smoothie.jpg', 3663, 3486, 'rawpixel.com', 122615036]];
function socPhThumb(p, w) { var f = p[2].split('/').pop(); return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + p[2] + '/' + Math.min(w, p[3]) + 'px-' + f; }
function socPhPage(p) { return 'https://commons.wikimedia.org/w/index.php?curid=' + p[6]; }
var SOCPH = { cat: 'all', blobs: {} };
// CSP البرنامج بيسمح بصور data:/blob: بس، فالمصغّر بيتجاب بـ fetch ويتعرض كـ blob
function socPhBlob(u) { if (SOCPH.blobs[u]) return SOCPH.blobs[u]; SOCPH.blobs[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error('img ' + r.status); return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }); SOCPH.blobs[u].catch(function () { delete SOCPH.blobs[u]; }); return SOCPH.blobs[u]; }
function socPhLoadThumbs() { [].forEach.call(document.querySelectorAll('#sedpanel img[data-phsrc]'), function (im) { var u = im.getAttribute('data-phsrc'); im.removeAttribute('data-phsrc'); socPhBlob(u).then(function (b) { im.src = b; im.parentNode.classList.add('ok'); }, function () { im.parentNode.classList.add('bad'); }); }); }
// النسخة اللي بتدخل التصميم: ١٢٨٠ بكسل بحد أقصى، JPG جوه التصميم
function socPhData(p) { return socPhBlob(socPhThumb(p, 1280)).then(function (b) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ src: c.toDataURL('image/jpeg', 0.86), w: c.width, h: c.height }); }; im.onerror = rej; im.src = b; }); }); }

var SOC_FRAMES = [['frm', 'polaroid', 'بولارويد'], ['frm', 'card', 'كارت أبيض'], ['frm', 'stamp', 'طابع بريد'], ['frm', 'tape', 'صورة بشريط لاصق'], ['frm', 'torn', 'ورق مقطوع'], ['frm', 'film', 'شريط فيلم'], ['frm', 'phone', 'موبايل'], ['frm', 'tablet', 'تابلت'], ['frm', 'browser', 'متصفح'],
  ['mask', 'circle', 'دائرة'], ['mask', 'arch', 'قوس'], ['mask', 'pill', 'كبسولة'], ['mask', 'heart', 'قلب'], ['mask', 'star', 'نجمة'], ['mask', 'hex', 'سداسي'], ['mask', 'diamond', 'معيّن'], ['mask', 'oct', 'ثماني'], ['mask', 'drop', 'نقطة'], ['mask', 'leaf', 'ورقة'], ['mask', 'cloud', 'سحابة'], ['mask', 'blob1', 'بقعة'], ['mask', 'blob2', 'بقعة ٢'], ['mask', 'tri', 'مثلث']];
var SOC_LINE_LAB = { solid: 'خط', dash: 'متقطع', dot: 'نقط', dashdot: 'شرطة ونقطة', double: 'مزدوج', wave: 'موجة', zig: 'زجزاج', arrow: 'سهم', arrow2: 'سهم من الناحيتين', fade: 'متلاشي', round: 'خط بأطراف مدورة' };
function sedXSize(svg, base) { var m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), r = m ? +m[2] / +m[1] : 1; return r >= 1 ? [Math.round(base / r), base] : [base, Math.round(base * r)]; }
function sedPrev(kind, v) { return '<canvas width="120" height="120" data-xprev="' + kind + '|' + v + '"></canvas>'; }
function sedPrevDraw() { [].forEach.call(document.querySelectorAll('#sedpanel canvas[data-xprev]'), function (c) { var p = c.getAttribute('data-xprev').split('|'), P = socPalOf(ED.d), L, g = c.getContext('2d'); g.clearRect(0, 0, 120, 120);
  if (p[0] === 'ln') L = p[2] === 'v' ? { k: 'line', ln: p[1], x: 50, y: 8, w: 20, h: 104, lw: 6 } : { k: 'line', ln: p[1], x: 8, y: 50, w: 104, h: 20, lw: 6 };
  else L = { k: 'img', x: 14, y: 14, w: 92, h: 92 }; if (p[0] === 'frm') L.frm = p[1]; if (p[0] === 'mask') L.mask = p[1]; if (p[1] === 'film' || p[1] === 'browser') { L.y = 26; L.h = 68; } if (p[1] === 'phone') { L.x = 34; L.w = 52; }
  SOC.drawLayer(g, L, { pal: P, k: 1, guides: 0 }); }); }
var sedPanelEl0 = sedPanelEl;
sedPanelEl = function () { var P = socPalOf(ED.d), X = SOC_XEL_DATA, xb = function (e, cls) { return '<button type="button" data-a="sedAddX" data-v="' + e[0] + '" aria-label="' + e[1] + '" title="' + e[1] + '"><img alt="" src="' + SOC.svgSrc('x:' + e[0], P) + '" loading="lazy"' + (cls ? ' class="' + cls + '"' : '') + '></button>'; };
  var lines = SOC.LINES.map(function (s) { return '<button type="button" data-a="sedAddLine" data-v="' + s + '|h" aria-label="' + SOC_LINE_LAB[s] + ' أفقي" title="' + SOC_LINE_LAB[s] + ' أفقي">' + sedPrev('ln', s + '|h') + '</button>'; }).join('')
    + ['solid', 'dash', 'dot', 'double', 'wave', 'zig', 'arrow', 'fade'].map(function (s) { return '<button type="button" data-a="sedAddLine" data-v="' + s + '|v" aria-label="' + SOC_LINE_LAB[s] + ' رأسي" title="' + SOC_LINE_LAB[s] + ' رأسي">' + sedPrev('ln', s + '|v') + '</button>'; }).join('');
  var h = '<div class="sedf"><label class="sedsrch"><input type="search" data-sedels="1" placeholder="ابحث في العناصر (قلب، سهم، مياه…)" aria-label="ابحث في العناصر"></label></div>'
    + '<div class="sedf" data-xsec="1"><b>خطوط وفواصل</b><p class="sedhint">أفقي ورأسي. غيّر اللون والسُمك والشكل من «الألوان».</p><div class="sedgridel ln">' + lines + '</div><div class="sedgridel orn">' + X.orn.map(function (e) { return xb(e); }).join('') + '</div></div>'
    + '<div class="sedf" data-xsec="1"><b>إطارات للصور</b><p class="sedhint">حط الإطار، وبعدين اختار له صورة من «صور».</p><div class="sedgridel">' + SOC_FRAMES.map(function (f) { return '<button type="button" data-a="sedAddFrame" data-v="' + f[0] + '|' + f[1] + '" aria-label="إطار ' + f[2] + '" title="' + f[2] + '">' + sedPrev(f[0], f[1]) + '</button>'; }).join('') + '</div></div>'
    + '<div class="sedf" data-xsec="1"><b>أشكال أكتر</b><div class="sedgridel">' + X.sh.map(function (e) { return xb(e); }).join('') + '</div></div>'
    + '<div class="sedf" data-xsec="1"><b>أيقونات أكل وصحة ورياضة</b><div class="sedgridel ic">' + X.ic.map(function (e) { return xb(e); }).join('') + '</div></div>';
  return h + sedPanelEl0() + '<p class="sedhint">أيقونات وأشكال Tabler Icons برخصة MIT.</p>'; };
var sedPanelImg0 = sedPanelImg;
sedPanelImg = function () { var L = ED.sel && sedL(ED.sel), h = sedPanelImg0();
  if (L && L.k === 'img') h += '<div class="sedf"><b>شكل الإطار</b><div class="sedgridel">' + [['none', '', 'بدون']].concat(SOC_FRAMES).map(function (f) { var on = f[0] === 'none' ? !L.frm && !L.mask : L[f[0]] === f[1]; return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-a="sedSetFrame" data-v="' + f[0] + '|' + f[1] + '" aria-label="' + f[2] + '" title="' + f[2] + '">' + (f[0] === 'none' ? '<i class="shp"></i>' : sedPrev(f[0], f[1])) + '</button>'; }).join('') + '</div></div>';
  var list = SOC_PHOTOS.filter(function (p) { return SOCPH.cat === 'all' || p[0] === SOCPH.cat; });
  h += '<div class="sedf"><b>صور مجانية</b><p class="sedhint">صور أكل وصحة برخصة CC0 (ملكية عامة) من ويكيميديا كومنز: مسموح استخدامها وتعديلها تجاريًا من غير إذن. ' + (L && L.k === 'img' ? 'الصورة هتدخل في الإطار المحدد.' : 'حدد إطار الأول لو عايز الصورة جواه.') + '</p>'
    + '<div class="sedchips" role="group" aria-label="أقسام الصور">' + SOC_PH_CATS.map(function (c) { var on = SOCPH.cat === c[0]; return '<button type="button" class="sedchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-a="sedPhCat" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>'
    + '<div class="sedgridel ph">' + list.map(function (p) { var i = SOC_PHOTOS.indexOf(p); return '<button type="button" data-a="sedAddPhoto" data-v="' + i + '" aria-label="' + esc(p[1]) + ' — تصوير ' + esc(p[5]) + '" title="' + esc(p[1]) + ' — تصوير ' + esc(p[5]) + ' (CC0)"><img alt="" data-phsrc="' + esc(socPhThumb(p, 330)) + '"></button>'; }).join('') + '</div>'
    + (L && L.k === 'img' && L.credit ? '<p class="sedhint">الصورة: تصوير ' + esc(L.credit.by) + '، CC0 — <a href="' + esc(L.credit.url) + '" target="_blank" rel="noopener">صفحتها على ويكيميديا</a></p>' : '') + '</div>';
  return h; };
var sedPanelCol0 = sedPanelCol;
sedPanelCol = function () { var L = ED.sel && sedL(ED.sel), h = '';
  if (L && L.k === 'line') h += '<div class="sedf"><b>الخط</b>' + sedSw(1, L.c || '@a1', 'c') + sedRng('السُمك', 'lw', L.lw || 8, 1, 60, 1)
    + '<div class="sedgridel ln">' + SOC.LINES.map(function (s) { var on = (L.ln || 'solid') === s; return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-a="sedSet" data-v="ln|' + s + '" aria-label="' + SOC_LINE_LAB[s] + '" title="' + SOC_LINE_LAB[s] + '">' + sedPrev('ln', s + '|h') + '</button>'; }).join('') + '</div></div>';
  if (L && L.k === 'svg' && typeof L.svg === 'string') h += '<div class="sedf"><b>لون العنصر</b>' + sedSw(1, L.c || '@a1', 'c') + '</div>';
  return h + sedPanelCol0(); };
var sedPanel0 = sedPanel;
sedPanel = function () { sedPanel0(); if (!ED || !$('#sedpanel')) return; sedPrevDraw(); socPhLoadThumbs(); };
var sedLabel0 = sedLabel;
sedLabel = function (L) { if (L.k === 'line') return 'خط'; if (L.k === 'img' && !L.src) return 'إطار صورة'; return sedLabel0(L); };
Object.assign(A, {
  sedAddLine: function (v) { var p = v.split('|'), W = ED.d.size[0], H = ED.d.size[1]; sedCenterAdd(p[1] === 'v' ? { k: 'line', ln: p[0], x: W / 2 - 20, y: H * 0.25, w: 40, h: H * 0.5, lw: 8, c: '@a1' } : { k: 'line', ln: p[0], x: W * 0.2, y: H / 2 - 20, w: W * 0.6, h: 40, lw: 8, c: '@a1' }); },
  sedAddX: function (v) { var sz = sedXSize(SOC.XEL[v] || '', /^orn-/.test(v) ? 700 : 300); sedCenterAdd({ k: 'svg', svg: 'x:' + v, w: sz[0], h: sz[1] }); },
  sedAddFrame: function (v) { var p = v.split('|'), W = ED.d.size[0], L = { k: 'img', w: W * 0.5, h: W * 0.5 }; L[p[0]] = p[1]; if (p[1] === 'polaroid') L.h = W * 0.58; if (p[1] === 'film' || p[1] === 'browser') { L.w = W * 0.7; L.h = W * 0.5; } if (p[1] === 'phone') { L.w = W * 0.32; L.h = W * 0.64; } if (p[1] === 'tablet') { L.w = W * 0.5; L.h = W * 0.66; } if (p[1] === 'pill') L.h = W * 0.3;
    sedCenterAdd(L); if (ED.tool !== 'img') A.sedTool('img'); else sedPanel(); },
  sedSetFrame: function (v) { sedFlush(); var L = ED.sel && sedL(ED.sel), p = v.split('|'); if (!L || L.k !== 'img') return; delete L.frm; delete L.mask; if (p[0] !== 'none') L[p[0]] = p[1]; sedChanged(); sedPanel(); },
  sedPhCat: function (v) { SOCPH.cat = v; sedPanel(); },
  sedAddPhoto: function (v) { var p = SOC_PHOTOS[+v]; if (!p) return; sedMsg('بتتحمّل الصورة…'); socPhData(p).then(function (r) { if (!ED) return; var L = ED.sel && sedL(ED.sel), cr = { by: p[5], url: socPhPage(p), lic: 'CC0' }, m = $('#sedmsg');
      if (L && (L.k === 'img' || L.k === 'svg')) { L.k = 'img'; L.src = r.src; delete L.svg; L.crop = { z: 1, ox: 0.5, oy: 0.5 }; L.rights = 'cc0'; L.credit = cr; sedChanged(); sedPanel(); }
      else { var W = ED.d.size[0] * 0.6; sedCenterAdd({ k: 'img', src: r.src, w: W, h: W * r.h / r.w, crop: { z: 1, ox: 0.5, oy: 0.5 }, rights: 'cc0', credit: cr }); sedPanel(); }
      if (m && !m.classList.contains('bad')) m.hidden = true; }, function () { sedMsg('⚠ تعذّر تحميل الصورة. اتأكد من الاتصال وجرّب تاني', 1); }); }
});
document.addEventListener('input', function (e) { var t = e.target; if (!ED || !t.getAttribute || !t.getAttribute('data-sedels')) return; var q = t.value.trim();
  [].forEach.call(document.querySelectorAll('#sedpanel .sedgridel button'), function (b) { b.hidden = !!q && (b.getAttribute('aria-label') || '').indexOf(q) < 0; });
  [].forEach.call(document.querySelectorAll('#sedpanel .sedf'), function (s) { if (!s.querySelector('.sedgridel')) return; s.hidden = !!q && !s.querySelector('.sedgridel button:not([hidden])'); }); });
