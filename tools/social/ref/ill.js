// زنها — مكتبة رسومات أكل أصلية (SVG) — كل عنصر مرسوم داخل مربع -100..100
var ILL = (function () {
  var uid = 0; function id(p) { return p + (++uid); }
  function sh(r, o) { return '<ellipse cx="0" cy="' + (r * .12) + '" rx="' + r + '" ry="' + r + '" fill="rgba(40,30,20,' + (o || .16) + ')" filter="url(#blur8)"/>'; }
  var D = {};
  D.defs = '<defs><filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="blur3"><feGaussianBlur stdDeviation="2"/></filter>' +
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0"/></filter></defs>';
  function plate(r, inner) {
    var g = id('pl');
    return sh(r, .2) + '<radialGradient id="' + g + '" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".8" stop-color="#f3efe8"/><stop offset="1" stop-color="#e2dbd0"/></radialGradient>' +
      '<circle r="' + r + '" fill="url(#' + g + ')"/><circle r="' + (r * .78) + '" fill="none" stroke="#e6dfd4" stroke-width="2"/>' + (inner || '');
  }
  D.plate = function (inner, r) { return plate(r || 100, inner); };
  function bowl(r, fill, extra, rim) {
    var g = id('bw');
    return sh(r, .22) + '<radialGradient id="' + g + '" cx=".5" cy=".45" r=".6"><stop offset=".7" stop-color="' + (rim || '#fbf7f0') + '"/><stop offset="1" stop-color="#d9cfc0"/></radialGradient>' +
      '<circle r="' + r + '" fill="url(#' + g + ')"/><circle r="' + (r * .8) + '" fill="' + fill + '"/><circle r="' + (r * .8) + '" fill="url(#sheen)" opacity=".55"/>' + (extra || '');
  }
  D.sheenDef = '<radialGradient id="sheen" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  function dots(n, R, col, rr, seed) {
    var s = ''; seed = seed || 1;
    for (var i = 0; i < n; i++) { var a = (i * 137.5 + seed * 31) * Math.PI / 180, d = R * Math.sqrt((i + .5) / n); s += '<circle cx="' + (Math.cos(a) * d).toFixed(1) + '" cy="' + (Math.sin(a) * d).toFixed(1) + '" r="' + (rr * (0.7 + ((i * 7) % 5) / 10)).toFixed(1) + '" fill="' + col + '"/>'; }
    return s;
  }
  function leaves(n, R, col, seed) {
    var s = ''; for (var i = 0; i < n; i++) { var a = (i * 97 + (seed || 0) * 41) % 360, d = R * (.3 + ((i * 3) % 7) / 10); s += '<g transform="rotate(' + a + ') translate(' + d + ',0) rotate(' + (i * 50) + ')"><path d="M0 0 q5 -7 11 0 q-5 7 -11 0z" fill="' + col + '"/></g>'; }
    return s;
  }
  D.lentilSoup = function () { return bowl(100, '#e9932f', '<path d="M-40 -10 q20 -18 40 0 t40 0" stroke="#f6c27a" stroke-width="5" fill="none" opacity=".8"/>' + leaves(9, 55, '#3f8f3a', 2) + dots(6, 40, '#f8e0a8', 5, 3) + '<g transform="translate(52,40) rotate(-20)"><path d="M0 0 a22 22 0 0 1 44 0z" fill="#f4e36b" stroke="#d6c23a" stroke-width="3"/><path d="M22 0 v-18 M8 -4 l10 -14 M36 -4 l-10 -14" stroke="#fff8c4" stroke-width="2"/></g>'); };
  D.ful = function () { return bowl(100, '#7a4a2a', dots(46, 70, '#a8683c', 6.5, 4) + dots(20, 66, '#5c341c', 5, 9) + '<path d="M-50 -20 q30 -12 60 4 q20 10 34 -6" stroke="#e0b62a" stroke-width="7" fill="none" opacity=".85" stroke-linecap="round"/>' + dots(14, 45, '#c9772d', 2.2, 7) + leaves(6, 40, '#4a9a3f', 5) + '<g transform="translate(-35,30)"><circle r="16" fill="#f7f2d8" stroke="#e0d9a8" stroke-width="2"/><circle r="8" fill="#e9d45a"/></g>', '#f6efe2'); };
  D.oats = function () { return bowl(100, '#efe1c6', dots(60, 72, '#e3cfa6', 5, 2) + '<g transform="translate(-28,-18)">' + banana(.55) + '</g>' + berries(6, 30, 22) + '<path d="M-60 30 q40 20 80 0" stroke="#b8772f" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>' + dots(10, 30, '#8a5a2b', 3, 11)); };
  function berries(n, x, y) { var s = ''; for (var i = 0; i < n; i++) { s += '<circle cx="' + (x + (i % 3) * 13) + '" cy="' + (y + Math.floor(i / 3) * 13) + '" r="7" fill="#d23a4e"/><circle cx="' + (x + (i % 3) * 13 - 2) + '" cy="' + (y + Math.floor(i / 3) * 13 - 2) + '" r="2" fill="#fff" opacity=".5"/>'; } return s; }
  function banana(s) { return '<g transform="scale(' + s + ')">' + [0, 1, 2, 3].map(function (i) { return '<g transform="translate(' + (i * 26) + ',' + (i * 4) + ')"><circle r="15" fill="#f8eec0" stroke="#e8d68a" stroke-width="3"/><circle r="4" fill="#d9c27a"/></g>'; }).join('') + '</g>'; }
  D.salad = function () { return bowl(100, '#7fbf4d', leaves(30, 70, '#4e9a35', 1) + leaves(20, 60, '#9ad35e', 4) + tomatoes(5) + cucumbers(6, 42) + dots(6, 40, '#f3f0e8', 6, 8)); };
  function tomatoes(n) { var s = ''; for (var i = 0; i < n; i++) { var a = i * 72 * Math.PI / 180; s += '<g transform="translate(' + (Math.cos(a) * 45).toFixed(1) + ',' + (Math.sin(a) * 45).toFixed(1) + ')"><circle r="14" fill="#e2412f"/><circle r="9" fill="#f26a4f"/><circle cx="-3" cy="2" r="2" fill="#ffd98a"/><circle cx="3" cy="-3" r="2" fill="#ffd98a"/></g>'; } return s; }
  function cucumbers(n, R) { var s = ''; for (var i = 0; i < n; i++) { var a = (i * 60 + 30) * Math.PI / 180; s += '<g transform="translate(' + (Math.cos(a) * R).toFixed(1) + ',' + (Math.sin(a) * R).toFixed(1) + ')"><circle r="13" fill="#4f8a35"/><circle r="10.5" fill="#d6ecb0"/>' + dots(5, 5, '#a8c97a', 1.4, i) + '</g>'; } return s; }
  D.tomato = function () { return sh(60) + '<circle r="60" fill="#e2412f"/><circle cx="-18" cy="-20" r="16" fill="#fff" opacity=".25"/><path d="M0 -58 l8 -14 M0 -58 l-14 -6 M0 -58 l14 -6 M0 -58 l-6 12 M0 -58 l8 10" stroke="#3f7f2b" stroke-width="6" stroke-linecap="round"/>'; };
  D.orange = function () { return sh(60) + '<circle r="60" fill="#f29422"/><circle r="52" fill="#fbc35b"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M0 0 L' + (Math.cos(i * Math.PI / 4) * 48).toFixed(1) + ' ' + (Math.sin(i * Math.PI / 4) * 48).toFixed(1) + '" stroke="#fde6a8" stroke-width="3"/>'; }).join('') + '<circle r="6" fill="#fde6a8"/>'; };
  D.apple = function () { return sh(60) + '<path d="M0 -40 C-50 -70 -75 -10 -55 30 C-40 65 -15 70 0 58 C15 70 40 65 55 30 C75 -10 50 -70 0 -40z" fill="#d9353a"/><path d="M-30 -30 q-15 15 -10 40" stroke="#fff" stroke-opacity=".35" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 -40 q-2 -20 8 -32" stroke="#6b4423" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M6 -55 q25 -20 40 -8 q-20 18 -40 8z" fill="#4e9a35"/>'; };
  D.dates = function () { var s = sh(70); for (var i = 0; i < 5; i++) { s += '<g transform="translate(' + ((i - 2) * 28) + ',' + ((i % 2) * 18 - 9) + ') rotate(' + (i * 25 - 50) + ')"><ellipse rx="16" ry="30" fill="#6a2e17"/><ellipse rx="16" ry="30" fill="url(#sheen)"/><path d="M-4 -20 q-4 20 0 40" stroke="#4a1e0c" stroke-width="2" fill="none"/></g>'; } return s; };
  D.egg = function () { return sh(55) + '<ellipse rx="48" ry="58" fill="#fffdf7" stroke="#eee3cf" stroke-width="3"/><circle cy="6" r="27" fill="#f5b820"/><circle cy="6" r="27" fill="url(#sheen)"/><circle cx="-8" cy="-2" r="6" fill="#fff" opacity=".5"/>'; };
  D.eggs = function () { return '<g transform="translate(-40,0) rotate(-12)">' + D.egg() + '</g><g transform="translate(45,10) rotate(10) scale(.9)">' + D.egg() + '</g>'; };
  D.bread = function () { var g = id('br'); return sh(90) + '<radialGradient id="' + g + '" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#e8b878"/><stop offset=".85" stop-color="#c98a45"/><stop offset="1" stop-color="#a86a2e"/></radialGradient><circle r="90" fill="url(#' + g + ')"/>' + dots(40, 80, '#f5e7cf', 2.4, 6) + dots(12, 70, '#8a5422', 2, 3); };
  D.yogurt = function () { return sh(55) + '<path d="M-48 -40 L-38 55 Q0 66 38 55 L48 -40z" fill="#fff" stroke="#e5e0d6" stroke-width="3"/><ellipse cy="-40" rx="48" ry="14" fill="#f7f4ec" stroke="#e5e0d6" stroke-width="3"/><rect x="-44" y="0" width="88" height="20" fill="#7fd1ae"/><path d="M-10 -42 q12 -10 22 0" stroke="#e5e0d6" stroke-width="4" fill="none"/>'; };
  D.water = function () { return sh(40) + '<path d="M-36 -70 L-30 70 Q0 80 30 70 L36 -70z" fill="#d8f1fb" stroke="#9fd6ee" stroke-width="4"/><path d="M-33 -20 L-30 70 Q0 80 30 70 L33 -20 Q0 -10 -33 -20z" fill="#7cc8ea" opacity=".75"/><ellipse cy="-70" rx="36" ry="9" fill="#eaf8fd" stroke="#9fd6ee" stroke-width="4"/><path d="M-18 -50 v100" stroke="#fff" stroke-width="7" opacity=".6" stroke-linecap="round"/><circle cx="10" cy="20" r="5" fill="#fff" opacity=".7"/><circle cx="0" cy="40" r="3" fill="#fff" opacity=".7"/>'; };
  D.bottle = function () { return sh(40) + '<rect x="-16" y="-96" width="32" height="20" rx="6" fill="#3aa0e8"/><path d="M-30 -70 q0 -8 10 -8 h40 q10 0 10 8 v150 q0 14 -14 14 h-32 q-14 0 -14 -14z" fill="#e6f6fd" stroke="#9fd6ee" stroke-width="4"/><path d="M-26 -10 h52 v78 q0 12 -12 12 h-28 q-12 0 -12 -12z" fill="#7cc8ea" opacity=".7"/><path d="M-30 -40 h60" stroke="#9fd6ee" stroke-width="3"/>'; };
  D.chicken = function () { return '<path d="M-60 -10 C-60 -50 10 -60 50 -30 C80 -8 60 40 10 42 C-30 44 -60 30 -60 -10z" fill="#c9843e"/><path d="M-40 -20 l70 -10 M-45 0 l80 -8 M-40 20 l70 -6" stroke="#8a4f1c" stroke-width="7" stroke-linecap="round" opacity=".75"/>'; };
  D.rice = function () { return '<ellipse rx="62" ry="46" fill="#fbf8f0"/>' + dots(70, 56, '#efe8d8', 3.2, 2) + leaves(4, 30, '#4e9a35', 6); };
  D.carrots = function () { var s = ''; for (var i = 0; i < 5; i++) s += '<rect x="' + (-45 + i * 20) + '" y="-50" width="12" height="100" rx="6" fill="#f08a24" transform="rotate(' + (i * 6 - 12) + ')"/>'; return s; };
  D.cucumber = function () { return cucumbers(6, 30) + '<circle r="13" fill="#4f8a35"/><circle r="10.5" fill="#d6ecb0"/>'; };
  D.cheese = function () { return '<path d="M-55 30 L55 30 L55 -10 L-55 -40z" fill="#f6d36b"/><path d="M-55 -40 L55 -10 L45 -30z" fill="#fbe7a1"/><circle cx="-20" cy="5" r="8" fill="#e8bb3f"/><circle cx="20" cy="14" r="5" fill="#e8bb3f"/>'; };
  D.lunchbox = function (items) {
    items = items || ['rice', 'chicken', 'salad'];
    var s = sh(95, .25) + '<rect x="-98" y="-74" width="196" height="148" rx="26" fill="#2f9f86"/><rect x="-88" y="-64" width="176" height="128" rx="18" fill="#fbf8f2"/><path d="M8 -64 v128 M8 0 h80" stroke="#e3dccf" stroke-width="5"/>';
    s += '<g transform="translate(-40,0) scale(.62)">' + (D[items[0]] ? D[items[0]]().replace(/<ellipse cx="0" cy="[^"]*" rx="[^"]*" ry="[^"]*" fill="rgba[^>]*\/>/, '') : '') + '</g>';
    s += '<g transform="translate(48,-32) scale(.36)">' + strip(D[items[1]]()) + '</g><g transform="translate(48,32) scale(.36)">' + strip(D[items[2]]()) + '</g>';
    return s;
  };
  function strip(x) { return x.replace(/<ellipse cx="0" cy="[^"]*" rx="[^"]*" ry="[^"]*" fill="rgba[^>]*\/>/g, ''); }
  D.mealPlate = function () { return plate(100, '<g transform="translate(-28,-22) scale(.55)">' + D.rice() + '</g><g transform="translate(30,-20) scale(.5)">' + D.chicken() + '</g><g transform="translate(0,40) scale(.42)">' + strip(D.salad()) + '</g>'); };
  D.platePortion = function () { return plate(100, '<path d="M0 0 L0 -74 A74 74 0 0 1 0 74z" fill="#8fcf63" opacity=".9"/><path d="M0 0 L0 74 A74 74 0 0 1 -74 0z" fill="#f2d7a6"/><path d="M0 0 L-74 0 A74 74 0 0 1 0 -74z" fill="#e5a06a"/>' + leaves(10, 40, '#4e9a35', 3).replace(/<g transform="rotate\((\d+)/g, function (m, a) { return '<g transform="translate(30,0) rotate(' + a; })); };
  D.soupPot = function () { return sh(90) + '<ellipse cy="40" rx="92" ry="30" fill="#b6452c"/><path d="M-92 -20 v60 a92 30 0 0 0 184 0 v-60z" fill="#d1553a"/><ellipse cy="-20" rx="92" ry="30" fill="#e9932f"/><ellipse cy="-20" rx="80" ry="24" fill="#f0a84a"/><rect x="-118" y="-12" width="30" height="12" rx="6" fill="#8a2f1d"/><rect x="88" y="-12" width="30" height="12" rx="6" fill="#8a2f1d"/>' + leaves(6, 40, '#3f8f3a', 1).replace(/rotate\(/, 'translate(0,-20) rotate('); };
  D.fish = function () { return '<path d="M-70 0 C-40 -40 40 -40 60 0 C40 40 -40 40 -70 0z" fill="#c0c9d6"/><path d="M60 0 l30 -24 v48z" fill="#a9b4c4"/><circle cx="-45" cy="-6" r="6" fill="#26324a"/><path d="M-20 -20 q10 20 0 40 M5 -24 q10 24 0 48 M30 -20 q10 20 0 40" stroke="#8d99ab" stroke-width="4" fill="none"/><g transform="translate(-10,40)"><path d="M0 0 a18 18 0 0 1 36 0z" fill="#f4e36b"/></g>'; };
  D.foulCart = D.ful;
  D.fino = function () { var g = id('fn'); return sh(80) + '<radialGradient id="' + g + '" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#f3d3a0"/><stop offset="1" stop-color="#d79b55"/></radialGradient><rect x="-95" y="-38" width="190" height="76" rx="38" fill="url(#' + g + ')" transform="rotate(-20)"/><path d="M-50 -10 l14 -22 M-10 -24 l14 -22 M30 -38 l14 -22" stroke="#fbe8c6" stroke-width="7" stroke-linecap="round" transform="translate(0,20) rotate(-20)"/>'; };
  D.sweetPotato = function () { return sh(70) + '<path d="M-90 10 C-80 -40 40 -50 90 -10 C100 20 60 45 0 40 C-50 38 -95 40 -90 10z" fill="#b5532f"/><path d="M-40 -10 q20 10 50 0 M10 20 q20 -6 40 2" stroke="#8a3a1c" stroke-width="4" fill="none"/><g transform="translate(40,40) rotate(10)"><ellipse rx="34" ry="24" fill="#f39b45"/><ellipse rx="34" ry="24" fill="url(#sheen)"/></g>'; };
  D.sandwich = function () { return sh(80) + '<path d="M-90 20 a90 60 0 0 1 180 0z" fill="#d9a066"/><rect x="-92" y="16" width="184" height="18" rx="9" fill="#7fbf4d"/><rect x="-88" y="30" width="176" height="14" rx="7" fill="#e2412f"/><rect x="-90" y="42" width="180" height="28" rx="12" fill="#c98a45"/>' + '<g transform="translate(0,-10)">' + dots(14, 60, '#f5e7cf', 2.4, 3) + '</g>'; };
  D.popcorn = function () { return sh(60) + '<g transform="translate(0,-40) scale(1,.55)">' + dots(18, 52, '#fff6dc', 17, 2) + dots(8, 40, '#f3e2b0', 10, 5) + '</g><path d="M-50 -20 L-36 80 h72 L50 -20z" fill="#fff"/><path d="M-30 -20 l6 100 M0 -20 v100 M30 -20 l-6 100" stroke="#e2412f" stroke-width="10"/>'; };
  D.lupini = function () { return bowl(80, '#f4e7a6', dots(40, 58, '#f0d86a', 7.5, 3) + dots(10, 50, '#d8bb3d', 2.5, 7)); };
  D.milk = function () { return sh(45) + '<path d="M-40 -40 l20 -30 h40 l20 30 v110 h-80z" fill="#fff" stroke="#dcd6ca" stroke-width="4"/><path d="M-40 -40 h80" stroke="#dcd6ca" stroke-width="4"/><rect x="-40" y="0" width="80" height="40" fill="#3aa0e8"/>'; };
  D.guava = function () { return sh(55) + '<ellipse rx="58" ry="52" fill="#a8cf5a"/><ellipse cx="18" cy="6" rx="36" ry="32" fill="#f6a2a0"/><g transform="translate(18,6)">' + dots(10, 22, '#f7e3c0', 3, 2) + '</g>'; };
  D.cup = function () { return sh(50) + '<path d="M-50 -40 h100 l-10 80 q-2 14 -16 14 h-48 q-14 0 -16 -14z" fill="#fff" stroke="#e5e0d6" stroke-width="3"/><path d="M50 -20 q30 0 28 24 q-2 22 -32 20" stroke="#e5e0d6" stroke-width="8" fill="none"/><ellipse cy="-40" rx="50" ry="10" fill="#8a5a2b"/><path d="M-15 -60 q-8 -12 0 -24 M10 -62 q-8 -12 0 -24" stroke="#c9bfae" stroke-width="4" fill="none" stroke-linecap="round"/>'; };
  D.lemon = function () { return '<path d="M0 0 a40 40 0 0 1 80 0z" fill="#f4e36b" stroke="#d6c23a" stroke-width="4" transform="translate(-40,10)"/>'; };
  D.nuts = function () { var s = ''; for (var i = 0; i < 9; i++) s += '<ellipse cx="' + ((i % 3) * 30 - 30) + '" cy="' + (Math.floor(i / 3) * 24 - 24) + '" rx="14" ry="10" fill="#b9814a" transform="rotate(' + (i * 40) + ' ' + ((i % 3) * 30 - 30) + ' ' + (Math.floor(i / 3) * 24 - 24) + ')"/>'; return s; };
  D.chickpeas = function () { return bowl(90, '#f2dca6', dots(40, 64, '#e2c279', 8, 2) + dots(12, 50, '#c69a49', 2, 5) + '<path d="M-40 -10 q30 -14 60 0" stroke="#d8a52a" stroke-width="6" fill="none"/>' + leaves(5, 30, '#4e9a35', 2)); };
  D.foodPack = function () { return sh(85, .22) + '<rect x="-80" y="-100" width="160" height="200" rx="14" fill="#f6e7c8"/><rect x="-80" y="-100" width="160" height="56" rx="14" fill="#e9693b"/><rect x="-60" y="-20" width="120" height="100" rx="6" fill="#fff"/><path d="M-50 -2 h100 M-50 16 h70 M-50 34 h100 M-50 52 h50" stroke="#c9bfae" stroke-width="6"/>'; };
  D.icon = function (n, c) {
    c = c || 'currentColor';
    var P = {
      check: '<path d="M-40 0 l25 25 l55 -55" stroke="' + c + '" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      x: '<path d="M-32 -32 l64 64 M32 -32 l-64 64" stroke="' + c + '" stroke-width="16" stroke-linecap="round"/>',
      clock: '<circle r="60" fill="none" stroke="' + c + '" stroke-width="12"/><path d="M0 -34 v34 l24 16" stroke="' + c + '" stroke-width="12" fill="none" stroke-linecap="round"/>',
      cal: '<rect x="-60" y="-50" width="120" height="110" rx="16" fill="none" stroke="' + c + '" stroke-width="12"/><path d="M-60 -14 h120 M-30 -66 v28 M30 -66 v28" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/>',
      moon: '<path d="M20 -60 a60 60 0 1 0 40 100 a48 48 0 1 1 -40 -100z" fill="' + c + '"/>',
      sun: '<circle r="30" fill="' + c + '"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M0 -46 v-20" stroke="' + c + '" stroke-width="10" stroke-linecap="round" transform="rotate(' + (i * 45) + ')"/>'; }).join(''),
      snow: [0, 1, 2].map(function (i) { return '<path d="M0 -60 v120 M-14 -46 l14 12 l14 -12 M-14 46 l14 -12 l14 12" stroke="' + c + '" stroke-width="10" fill="none" stroke-linecap="round" transform="rotate(' + (i * 60) + ')"/>'; }).join(''),
      bag: '<rect x="-56" y="-30" width="112" height="90" rx="18" fill="none" stroke="' + c + '" stroke-width="12"/><path d="M-26 -30 v-14 a26 26 0 0 1 52 0 v14 M-56 10 h112" stroke="' + c + '" stroke-width="12" fill="none"/>',
      cart: '<path d="M-70 -50 h22 l18 80 h70 l16 -56 h-96" stroke="' + c + '" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-20" cy="52" r="10" fill="' + c + '"/><circle cx="34" cy="52" r="10" fill="' + c + '"/>',
      star: '<path d="M0 -60 l18 38 l42 5 l-31 29 l8 42 l-37 -21 l-37 21 l8 -42 l-31 -29 l42 -5z" fill="' + c + '"/>',
      heart: '<path d="M0 50 C-70 0 -60 -55 -25 -55 C-8 -55 0 -40 0 -30 C0 -40 8 -55 25 -55 C60 -55 70 0 0 50z" fill="' + c + '"/>',
      save: '<path d="M-40 -60 h80 v120 l-40 -30 l-40 30z" fill="none" stroke="' + c + '" stroke-width="12" stroke-linejoin="round"/>',
      share: '<path d="M-50 10 v40 h100 v-40 M0 30 v-90 M-30 -34 l30 -30 l30 30" stroke="' + c + '" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      fridge: '<rect x="-45" y="-70" width="90" height="140" rx="14" fill="none" stroke="' + c + '" stroke-width="12"/><path d="M-45 -15 h90 M-25 -50 v20 M-25 5 v30" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/>',
      fire: '<path d="M0 -64 C30 -30 50 -10 40 25 C32 55 -32 55 -40 25 C-46 0 -25 -10 -20 -30 C-8 -10 0 -20 0 -64z" fill="' + c + '"/>',
      plane: '<path d="M-70 10 l140 -60 l-40 110 l-20 -40z M10 20 l60 -70" stroke="' + c + '" stroke-width="10" fill="none" stroke-linejoin="round"/>',
      lantern: '<path d="M-6 -78 h12 M0 -78 v14 M-30 -64 h60 l-10 18 h-40z M-34 -46 h68 q8 50 -14 90 h-40 q-22 -40 -14 -90z M-20 44 h40 l-6 16 h-28z" stroke="' + c + '" stroke-width="9" fill="none" stroke-linejoin="round"/>',
      scale: '<rect x="-60" y="-50" width="120" height="110" rx="24" fill="none" stroke="' + c + '" stroke-width="12"/><path d="M-30 -18 a30 30 0 0 1 60 0z" fill="none" stroke="' + c + '" stroke-width="10"/><path d="M0 -18 l12 -18" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>',
      phone: '<rect x="-36" y="-66" width="72" height="132" rx="16" fill="none" stroke="' + c + '" stroke-width="12"/><circle cy="44" r="7" fill="' + c + '"/>',
      fist: '<path d="M-40 -20 q0 -24 22 -24 h40 q24 0 24 24 v30 q0 34 -34 34 h-20 q-32 0 -32 -34z" fill="none" stroke="' + c + '" stroke-width="11"/><path d="M-18 -44 v30 M4 -44 v30 M26 -40 v26" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/>',
      palm: '<path d="M-40 60 v-70 q0 -14 12 -14 q12 0 12 14 v-30 q0 -14 12 -14 q12 0 12 14 v-6 q0 -14 12 -14 q12 0 12 14 v26 q0 -12 12 -12 q12 0 12 12 v40 q0 40 -40 40 h-10 q-36 0 -46 -10z" fill="none" stroke="' + c + '" stroke-width="10" stroke-linejoin="round"/>',
      thumb: '<path d="M-34 60 v-60 l24 -48 q14 -10 18 8 l-6 30 h40 q18 0 14 18 l-12 46 q-4 10 -16 10z" fill="none" stroke="' + c + '" stroke-width="10" stroke-linejoin="round"/>',
      cupped: '<path d="M-60 -10 q60 60 120 0 q-10 60 -60 60 q-50 0 -60 -60z" fill="none" stroke="' + c + '" stroke-width="11" stroke-linejoin="round"/>',
      walk: '<circle cx="6" cy="-56" r="14" fill="' + c + '"/><path d="M0 -34 l-8 44 l-22 40 M-8 10 l28 40 M-2 -26 l-30 22 M0 -26 l30 18" stroke="' + c + '" stroke-width="11" fill="none" stroke-linecap="round"/>',
      sleep: '<path d="M10 -60 a60 60 0 1 0 50 90 a48 48 0 1 1 -50 -90z" fill="' + c + '"/><path d="M30 -60 h24 l-24 26 h24" stroke="' + c + '" stroke-width="7" fill="none"/>',
      drop: '<path d="M0 -64 C24 -30 44 -6 44 18 a44 44 0 0 1 -88 0 C-44 -6 -24 -30 0 -64z" fill="' + c + '"/>',
      qmark: '<text y="40" font-size="130" font-weight="800" text-anchor="middle" fill="' + c + '" font-family="Alexandria">؟</text>',
      pin: '<path d="M0 64 C-40 20 -50 0 -50 -20 a50 50 0 0 1 100 0 C50 0 40 20 0 64z" fill="none" stroke="' + c + '" stroke-width="11"/><circle cy="-20" r="16" fill="' + c + '"/>',
      list: '<path d="M-20 -40 h70 M-20 0 h70 M-20 40 h70" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/><circle cx="-50" cy="-40" r="9" fill="' + c + '"/><circle cx="-50" cy="0" r="9" fill="' + c + '"/><circle cx="-50" cy="40" r="9" fill="' + c + '"/>',
      trophy: '<path d="M-36 -56 h72 v30 a36 36 0 0 1 -72 0z M-36 -44 h-20 q0 34 26 34 M36 -44 h20 q0 34 -26 34 M0 10 v26 M-26 50 h52 l-6 -14 h-40z" stroke="' + c + '" stroke-width="10" fill="none" stroke-linejoin="round"/>',
      school: '<path d="M-70 -20 l70 -34 l70 34 l-70 34z M-40 -4 v40 q40 24 80 0 v-40" stroke="' + c + '" stroke-width="10" fill="none" stroke-linejoin="round"/>',
      leaf: '<path d="M-50 50 C-50 -40 20 -60 60 -60 C60 0 30 60 -50 50z M-50 50 L30 -30" stroke="' + c + '" stroke-width="10" fill="none" stroke-linejoin="round"/>',
      money: '<rect x="-66" y="-40" width="132" height="80" rx="12" fill="none" stroke="' + c + '" stroke-width="11"/><circle r="20" fill="none" stroke="' + c + '" stroke-width="10"/>',
      chat: '<path d="M-60 -40 q0 -14 14 -14 h92 q14 0 14 14 v60 q0 14 -14 14 h-50 l-34 26 v-26 h-8 q-14 0 -14 -14z" fill="none" stroke="' + c + '" stroke-width="11" stroke-linejoin="round"/>'
    };
    return P[n] || '';
  };
  return D;
})();
function svgItem(name, size, extra) {
  var body = typeof name === 'function' ? name() : (ILL[name] ? ILL[name]() : '');
  return '<svg viewBox="-130 -130 260 260" width="' + size + '" height="' + size + '" ' + (extra || '') + '>' + ILL.defs.replace('</defs>', ILL.sheenDef + '</defs>') + body + '</svg>';
}
function svgIcon(n, size, color, extra) {
  return '<svg viewBox="-80 -80 160 160" width="' + size + '" height="' + size + '" ' + (extra || '') + '>' + ILL.icon(n, color) + '</svg>';
}
