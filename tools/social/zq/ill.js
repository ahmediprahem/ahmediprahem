// رسومات «اقتباسات زنها» الأصلية: خط حبر رفيع مهزوز شوية زي الرسم باليد، وخدود وألوان مائية.
// الرموز {ink} {bg} {a1} {a2} {soft} بتتبدّل بألوان اللوحة وقت الرسم (SOC.svgSrc).
const WOB = (s) => `<filter id="w" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${s}"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>`;
const W = (vw, vh, body, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}"><defs>${WOB(o.seed || 3)}${o.defs || ''}</defs><g filter="url(#w)" fill="none" stroke="{ink}" stroke-width="${o.sw || 2.4}" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
// مسطّح (ورق مقصوص): بدون خط
const F = (vw, vh, body, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}"><defs>${o.defs || ''}</defs><g stroke="none">${body}</g></svg>`;
const wash = (c, op = 0.85) => `fill="${c}" stroke="none" opacity="${op}"`;
const cheeks = (x1, y1, x2, y2, r = 9) => `<circle cx="${x1}" cy="${y1}" r="${r}" ${wash('{a1}')}/><circle cx="${x2}" cy="${y2}" r="${r}" ${wash('{a1}')}/>`;
const eyesC = (x1, x2, y, w = 18) => `<path d="M${x1 - w / 2} ${y} q${w / 2} ${w * 0.38} ${w} 0"/><path d="M${x2 - w / 2} ${y} q${w / 2} ${w * 0.38} ${w} 0"/>`;
const eyesO = (x1, x2, y, r = 3.6) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="{ink}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="{ink}"/>`;
const smile = (x, y, w = 20) => `<path d="M${x - w / 2} ${y} q${w / 2} ${w * 0.35} ${w} 0"/>`;
const ground = (x1, x2, y) => `<path d="M${x1} ${y} C${x1 + (x2 - x1) * 0.3} ${y - 2} ${x1 + (x2 - x1) * 0.7} ${y + 2} ${x2} ${y}"/>`;
// رأس بنت (مركز cx,cy) وتسريحات
function head(cx, cy, hair, face) {
  const H = `<path d="M${cx} ${cy - 62} C${cx + 38} ${cy - 62} ${cx + 58} ${cy - 32} ${cx + 58} ${cy + 4} C${cx + 58} ${cy + 42} ${cx + 32} ${cy + 62} ${cx} ${cy + 62} C${cx - 32} ${cy + 62} ${cx - 58} ${cy + 42} ${cx - 58} ${cy + 4} C${cx - 58} ${cy - 32} ${cx - 38} ${cy - 62} ${cx} ${cy - 62} Z" fill="{bg}"/>`;
  let h = '';
  if (hair === 'bun') h = `<path d="M${cx} ${cy - 62} C${cx - 14} ${cy - 48} ${cx - 36} ${cy - 36} ${cx - 54} ${cy - 8}"/><path d="M${cx} ${cy - 62} C${cx + 14} ${cy - 48} ${cx + 36} ${cy - 36} ${cx + 54} ${cy - 8}"/><path d="M${cx - 4} ${cy - 60} C${cx - 20} ${cy - 44} ${cx - 38} ${cy - 30} ${cx - 50} ${cy - 18}"/><path d="M${cx + 4} ${cy - 60} C${cx + 22} ${cy - 46} ${cx + 40} ${cy - 30} ${cx + 50} ${cy - 18}"/>
    <path d="M${cx} ${cy - 60} C${cx - 26} ${cy - 64} ${cx - 24} ${cy - 96} ${cx} ${cy - 96} C${cx + 24} ${cy - 96} ${cx + 26} ${cy - 66} ${cx + 4} ${cy - 64} C${cx - 12} ${cy - 62} ${cx - 16} ${cy - 84} ${cx - 2} ${cy - 86} C${cx + 12} ${cy - 88} ${cx + 16} ${cy - 72} ${cx + 6} ${cy - 70}"/><path d="M${cx - 14} ${cy - 92} l-8 -12"/><path d="M${cx + 14} ${cy - 92} l9 -12"/><path d="M${cx + 1} ${cy - 96} l0 -13"/>`;
  if (hair === 'short') h = `<path d="M${cx - 58} ${cy + 10} C${cx - 66} ${cy - 50} ${cx - 30} ${cy - 70} ${cx} ${cy - 66} C${cx + 34} ${cy - 70} ${cx + 66} ${cy - 50} ${cx + 58} ${cy + 10} C${cx + 46} ${cy - 20} ${cx + 30} ${cy - 30} ${cx + 8} ${cy - 34} C${cx - 4} ${cy - 22} ${cx - 30} ${cy - 18} ${cx - 58} ${cy + 10} Z" fill="{ink}"/>`;
  if (hair === 'pony') h = `<path d="M${cx - 56} ${cy - 6} C${cx - 52} ${cy - 50} ${cx - 24} ${cy - 66} ${cx + 6} ${cy - 64} C${cx + 40} ${cy - 60} ${cx + 58} ${cy - 34} ${cx + 57} ${cy - 6}"/><path d="M${cx - 50} ${cy - 22} C${cx - 30} ${cy - 40} ${cx} ${cy - 46} ${cx + 20} ${cy - 62}"/><path d="M${cx - 40} ${cy - 40} C${cx - 20} ${cy - 50} ${cx} ${cy - 56} ${cx + 10} ${cy - 64}"/>
    <path d="M${cx + 50} ${cy - 40} C${cx + 82} ${cy - 50} ${cx + 96} ${cy - 20} ${cx + 88} ${cy + 20} C${cx + 84} ${cy + 40} ${cx + 92} ${cy + 52} ${cx + 98} ${cy + 58} C${cx + 76} ${cy + 56} ${cx + 70} ${cy + 30} ${cx + 74} ${cy + 6}"/><circle cx="${cx + 54}" cy="${cy - 40}" r="6" ${wash('{a1}', 0.9)}/>`;
  if (hair === 'scarf') h = `<path d="M${cx - 64} ${cy + 30} C${cx - 74} ${cy - 50} ${cx - 34} ${cy - 76} ${cx} ${cy - 74} C${cx + 34} ${cy - 76} ${cx + 74} ${cy - 50} ${cx + 64} ${cy + 30} C${cx + 60} ${cy + 66} ${cx + 30} ${cy + 80} ${cx} ${cy + 80} C${cx - 30} ${cy + 80} ${cx - 60} ${cy + 66} ${cx - 64} ${cy + 30} Z" ${wash('{a2}', 0.75)}/><path d="M${cx - 64} ${cy + 30} C${cx - 74} ${cy - 50} ${cx - 34} ${cy - 76} ${cx} ${cy - 74} C${cx + 34} ${cy - 76} ${cx + 74} ${cy - 50} ${cx + 64} ${cy + 30} C${cx + 60} ${cy + 66} ${cx + 30} ${cy + 80} ${cx} ${cy + 80} C${cx - 30} ${cy + 80} ${cx - 60} ${cy + 66} ${cx - 64} ${cy + 30} Z"/>`;
  const face2 = `<path d="M${cx} ${cy + 8} q-6 10 2 13"/>` + cheeks(cx - 32, cy + 22, cx + 32, cy + 22) + (face === 'open' ? eyesO(cx - 22, cx + 22, cy) : eyesC(cx - 22, cx + 22, cy)) + smile(cx, cy + 34, face === 'grin' ? 26 : 20);
  const faceShape = hair === 'scarf' ? `<path d="M${cx} ${cy - 50} C${cx + 34} ${cy - 50} ${cx + 48} ${cy - 22} ${cx + 48} ${cy + 8} C${cx + 48} ${cy + 40} ${cx + 28} ${cy + 58} ${cx} ${cy + 58} C${cx - 28} ${cy + 58} ${cx - 48} ${cy + 40} ${cx - 48} ${cy + 8} C${cx - 48} ${cy - 22} ${cx - 34} ${cy - 50} ${cx} ${cy - 50} Z" fill="{bg}"/>` : '';
  return hair === 'scarf' ? h + faceShape + face2 : H + h + face2;
}
// بلوزة مقلمة
function sweater(cx, top, bot, half, id) {
  const p = `M${cx - half} ${bot} C${cx - half} ${top + 40} ${cx - half + 22} ${top + 4} ${cx} ${top} C${cx + half - 22} ${top + 4} ${cx + half} ${top + 40} ${cx + half} ${bot} Z`;
  let st = ''; for (let y = top + 22; y < bot; y += 36) st += `<rect x="${cx - half - 4}" y="${y}" width="${2 * half + 8}" height="17" fill="{a2}" opacity=".8"/>`;
  return { defs: `<clipPath id="${id}"><path d="${p}"/></clipPath>`, body: `<path d="${p}" fill="{bg}"/><g clip-path="url(#${id})" stroke="none">${st}</g><path d="${p}"/>` };
}

const ILL = {};
// 1 بنت بكوباية شاي
(() => { const s = sweater(200, 250, 356, 84, 'c1');
  ILL.girl_tea = W(400, 380, `${s.body}<path d="M184 250 q16 10 32 0"/><path d="M190 208 v42"/><path d="M210 208 v42"/>${head(200, 150, 'bun', 'closed')}
  <path d="M172 288 h56 v44 q0 14 -14 14 h-28 q-14 0 -14 -14 z" fill="{bg}"/><path d="M228 298 q22 0 22 17 q0 17 -22 17"/>
  <path d="M215 290 q9 -12 3 -26"/><rect x="210" y="250" width="15" height="15" rx="2" ${wash('{a1}', 0.9)}/><rect x="210" y="250" width="15" height="15" rx="2"/>
  <path d="M192 280 q-7 -9 0 -18 q7 -9 0 -18" stroke-width="1.8"/><ellipse cx="170" cy="318" rx="12" ry="16" fill="{bg}"/><ellipse cx="232" cy="320" rx="11" ry="14" fill="{bg}"/>
  <path d="M140 296 C150 330 158 334 166 332"/><path d="M262 296 C254 330 246 334 238 334"/>${ground(90, 310, 358)}`, { defs: s.defs, seed: 3 }); })();
// 2 دبدوب نايم على إيديه
ILL.bear_nap = W(440, 330, `<path d="M96 290 C84 222 150 196 230 200 C312 196 366 226 352 290 Z" fill="{bg}"/>
  <circle cx="122" cy="178" r="23" fill="{bg}"/><circle cx="122" cy="178" r="12" ${wash('{a1}')}/><circle cx="216" cy="172" r="23" fill="{bg}"/><circle cx="216" cy="172" r="12" ${wash('{a1}')}/>
  <circle cx="170" cy="226" r="62" fill="{bg}"/>${eyesC(148, 192, 226, 18)}<ellipse cx="172" cy="252" rx="19" ry="13" fill="{bg}"/><ellipse cx="172" cy="246" rx="7" ry="5" fill="{ink}"/>${cheeks(136, 250, 208, 248, 9)}
  <path d="M128 292 q0 -20 25 -20 q25 0 25 20" fill="{bg}"/><path d="M178 292 q0 -20 25 -20 q25 0 25 20" fill="{bg}"/>${ground(50, 390, 292)}
  <path d="M268 150 h18 l-18 20 h18"/><path d="M300 118 h13 l-13 15 h13"/><path d="M324 94 h9 l-9 11 h9"/>`, { seed: 5 });
// 3 قطة قدام التلاجة
ILL.cat_fridge = W(400, 420, `<rect x="226" y="40" width="124" height="352" rx="16" fill="{bg}"/><path d="M226 156 h124"/><path d="M244 96 v36"/><path d="M244 182 v56"/>
  <path d="M300 74 c-6 -8 -18 -2 -10 8 l10 9 l10 -9 c8 -10 -4 -16 -10 -8z" ${wash('{a1}', 0.95)}/><rect x="310" y="190" width="22" height="16" rx="3" ${wash('{soft}', 0.9)}/>
  <path d="M88 392 C66 330 88 272 130 264 C172 272 190 330 170 392 Z" fill="{bg}"/><path d="M88 390 C40 384 44 330 70 338"/>
  <path d="M114 216 l2 -32 l22 18" fill="{bg}"/><path d="M148 202 l22 -18 l2 32" fill="{bg}"/><circle cx="142" cy="232" r="36" fill="{bg}"/>
  <circle cx="156" cy="222" r="3.8" fill="{ink}"/><circle cx="134" cy="226" r="3.8" fill="{ink}"/><circle cx="160" cy="244" r="7" ${wash('{a1}')}/><path d="M146 240 l4 3 l4 -3"/>
  <path d="M118 360 v30"/><path d="M146 362 v30"/><path d="M196 18 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" stroke-width="1.6"/>${ground(30, 380, 393)}`, { seed: 7 });
// 4 بنت حاضنة زجاجة مية
(() => { const s = sweater(200, 252, 380, 80, 'c4');
  ILL.girl_water = W(400, 400, `${s.body}<path d="M190 208 v44"/><path d="M210 208 v44"/>${head(200, 150, 'pony', 'closed')}
  <rect x="172" y="232" width="56" height="150" rx="16" fill="{bg}"/><path d="M174 290 q13 -8 26 0 t26 0 v76 q0 14 -14 14 h-24 q-14 0 -14 -14z" ${wash('{soft}', 0.8)}/><rect x="172" y="232" width="56" height="150" rx="16"/><rect x="184" y="216" width="32" height="18" rx="4" fill="{bg}"/>
  <path d="M130 300 C150 330 160 332 176 326"/><path d="M270 300 C250 330 240 332 224 326"/><ellipse cx="176" cy="326" rx="10" ry="12" fill="{bg}"/><ellipse cx="224" cy="326" rx="10" ry="12" fill="{bg}"/>
  <path d="M286 150 c-6 -8 -18 -2 -10 8 l10 9 l10 -9 c8 -10 -4 -16 -10 -8z" ${wash('{a1}', 0.9)}/><path d="M314 118 c-4 -6 -12 -1 -7 5 l7 6 l7 -6 c5 -6 -3 -11 -7 -5z" ${wash('{a1}', 0.9)}/>${ground(90, 310, 382)}`, { defs: s.defs, seed: 11 }); })();
// 5 جزرة بتجري
ILL.carrot_run = W(420, 420, `<path d="M226 40 C214 70 206 90 204 110"/><path d="M204 110 C186 84 160 76 142 74" stroke="#5E9B4A"/><path d="M204 110 C204 80 214 60 230 46" stroke="#5E9B4A"/><path d="M204 110 C222 90 248 84 268 84" stroke="#5E9B4A"/>
  <path d="M204 110 C246 110 260 150 246 214 L218 316 C214 330 198 330 194 316 L164 214 C150 150 162 110 204 110Z" ${wash('#F08A3C', 0.9)}/><path d="M204 110 C246 110 260 150 246 214 L218 316 C214 330 198 330 194 316 L164 214 C150 150 162 110 204 110Z"/>
  <path d="M176 226 h16"/><path d="M226 254 h14"/><path d="M186 282 h12"/>${eyesO(190, 220, 166)}${smile(205, 188, 22)}<circle cx="180" cy="184" r="7" ${wash('{a1}')}/><circle cx="232" cy="182" r="7" ${wash('{a1}')}/>
  <path d="M166 200 L120 236 L102 222"/><path d="M244 196 L288 172 L300 190"/><path d="M196 322 L170 368 L140 370"/><path d="M214 322 L246 362 L262 388"/>
  <path d="M126 372 c-18 0 -24 -14 -6 -14 h18z" ${wash('{soft}', 0.9)}/><path d="M126 372 c-18 0 -24 -14 -6 -14 h18z"/><path d="M262 388 c4 14 22 16 22 2 l-10 -10z" ${wash('{soft}', 0.9)}/><path d="M262 388 c4 14 22 16 22 2 l-10 -10z"/>
  <path d="M300 250 h40"/><path d="M310 280 h50"/><path d="M296 310 h30"/>${ground(40, 380, 398)}`, { seed: 13 });
// 6 نصين أفوكادو
ILL.avocado = W(440, 380, `<g transform="translate(-10 10)"><path d="M150 90 C190 90 206 140 212 192 C220 254 192 296 150 296 C108 296 80 254 88 192 C94 140 110 90 150 90Z" ${wash('#7FA650', 0.9)}/><path d="M150 112 C180 112 192 150 196 194 C202 244 182 278 150 278 C118 278 98 244 104 194 C108 150 120 112 150 112Z" ${wash('#E7EBA6', 1)}/><path d="M150 90 C190 90 206 140 212 192 C220 254 192 296 150 296 C108 296 80 254 88 192 C94 140 110 90 150 90Z"/>
  <circle cx="150" cy="222" r="30" ${wash('#9A6A44', 0.95)}/><circle cx="150" cy="222" r="30"/>${eyesC(134, 166, 168, 14)}<path d="M143 190 q7 5 14 0"/>${cheeks(124, 186, 176, 186, 7)}</g>
  <g transform="translate(150 -4)"><path d="M150 110 C188 110 204 156 210 206 C218 266 190 306 150 306 C110 306 82 266 90 206 C96 156 112 110 150 110Z" ${wash('#7FA650', 0.9)}/><path d="M150 132 C178 132 190 168 194 208 C200 256 180 288 150 288 C120 288 100 256 106 208 C110 168 122 132 150 132Z" ${wash('#E7EBA6', 1)}/><path d="M150 110 C188 110 204 156 210 206 C218 266 190 306 150 306 C110 306 82 266 90 206 C96 156 112 110 150 110Z"/>
  <circle cx="150" cy="236" r="18" fill="none"/>${eyesO(136, 164, 186, 3.2)}${smile(150, 204, 16)}${cheeks(124, 200, 176, 200, 7)}</g>
  <path d="M220 66 c-6 -8 -18 -2 -10 8 l10 9 l10 -9 c8 -10 -4 -16 -10 -8z" ${wash('{a1}', 0.9)}/>${ground(60, 380, 340)}`, { seed: 17 });
// 7 حلزونة بتاكل خسّة على مهلها
ILL.snail = W(440, 320, `<path d="M70 270 C90 236 130 232 170 238 L310 242 C340 244 350 262 340 272 Z" fill="{bg}"/>
  <path d="M300 244 C300 210 312 190 322 172"/><path d="M318 246 C326 214 344 198 356 186"/><circle cx="322" cy="170" r="5" fill="{ink}"/><circle cx="357" cy="184" r="5" fill="{ink}"/><circle cx="324" cy="256" r="6" ${wash('{a1}')}/><path d="M330 236 q6 4 12 0"/>
  <path d="M230 244 C180 250 132 220 136 174 C140 128 196 112 226 140 C252 164 236 200 206 198 C182 196 180 166 200 162 C214 160 218 176 208 180" ${wash('#F2C48D', 0.0)}/>
  <circle cx="190" cy="180" r="66" ${wash('#F2C48D', 0.85)}/><path d="M236 236 C196 262 130 236 128 182 C126 128 192 102 230 140 C258 168 240 210 204 208 C178 206 172 172 194 164 C210 160 218 180 206 186"/>
  <path d="M366 270 C372 234 396 214 420 214 C424 244 404 270 366 270Z" ${wash('#8DBE63', 0.9)}/><path d="M366 270 C372 234 396 214 420 214 C424 244 404 270 366 270Z"/><path d="M372 262 C386 248 398 236 412 224"/>${ground(30, 430, 274)}`, { seed: 19 });
// 8 طبق شوربة بيطلع بخار
ILL.soup = W(420, 340, `<path d="M70 170 h280 C350 250 300 300 210 300 C120 300 70 250 70 170Z" fill="{bg}"/><path d="M76 176 h268 C338 230 300 250 210 250 C120 250 82 230 76 176Z" ${wash('#F2B25C', 0.85)}/><path d="M70 170 h280 C350 250 300 300 210 300 C120 300 70 250 70 170Z"/>
  <rect x="160" y="300" width="100" height="14" rx="6" fill="{bg}"/><circle cx="140" cy="194" r="8" ${wash('#E2663E')}/><circle cx="250" cy="200" r="7" ${wash('#E2663E')}/><path d="M190 196 l14 -6 l2 12z" ${wash('#7FB069')}/><path d="M290 188 l12 -2 l-2 12z" ${wash('#7FB069')}/>
  <path d="M300 80 L260 186" stroke-width="5"/><ellipse cx="258" cy="190" rx="18" ry="10" fill="{bg}"/>
  <path d="M150 150 q-12 -16 0 -32 q12 -16 0 -32"/><path d="M200 146 q-12 -18 0 -36 q12 -18 0 -36"/><path d="M240 150 q-10 -14 0 -28 q10 -14 0 -28"/>${eyesC(186, 234, 274, 16)}${cheeks(166, 282, 254, 282, 8)}`, { seed: 23 });
// 9 كوباية مية بلمونة
ILL.water_glass = W(360, 400, `<path d="M100 80 L120 350 h120 L260 80" fill="{bg}"/><path d="M106 150 q37 -10 74 0 t74 0 L240 346 h-118z" ${wash('{soft}', 0.75)}/><path d="M100 80 L120 350 h120 L260 80"/><path d="M100 80 h160"/>
  <circle cx="246" cy="86" r="38" ${wash('#F7D44C', 0.9)}/><circle cx="246" cy="86" r="38"/><circle cx="246" cy="86" r="28"/><path d="M246 58 v56 M218 86 h56 M226 66 l40 40 M266 66 l-40 40" stroke-width="1.6"/>
  <path d="M138 52 C150 30 170 30 172 46 C160 48 148 50 138 52Z" ${wash('#6DAE5B', 0.9)}/><path d="M156 82 L154 50"/>${eyesC(160, 200, 224, 16)}${smile(180, 248, 20)}${cheeks(144, 240, 216, 240, 8)}
  <path d="M84 200 q-6 10 0 14 q6 -4 0 -14z" ${wash('{soft}', 0.9)}/><path d="M282 240 q-5 9 0 12 q5 -3 0 -12z" ${wash('{soft}', 0.9)}/>${ground(50, 310, 352)}`, { seed: 29 });
// 10 رغيف عيش بلدي مبسوط
ILL.bread = W(420, 320, `<path d="M70 210 C60 130 140 96 210 96 C280 96 360 130 350 210 C346 252 300 270 210 270 C120 270 74 252 70 210Z" ${wash('#E4B57A', 0.85)}/><path d="M70 210 C60 130 140 96 210 96 C280 96 360 130 350 210 C346 252 300 270 210 270 C120 270 74 252 70 210Z"/>
  <path d="M120 140 q10 -6 18 0"/><path d="M270 130 q10 -4 16 4"/><path d="M300 200 q8 -4 14 2"/><circle cx="110" cy="200" r="3" fill="{ink}"/><circle cx="160" cy="236" r="3" fill="{ink}"/><circle cx="288" cy="236" r="3" fill="{ink}"/><circle cx="250" cy="118" r="3" fill="{ink}"/>
  ${eyesC(186, 234, 176, 20)}${smile(210, 204, 26)}${cheeks(160, 196, 260, 196, 10)}${ground(40, 380, 280)}`, { seed: 31 });
// 11 ميزان نايم تحت بطانية
ILL.scale_nap = W(420, 320, `<rect x="110" y="120" width="200" height="160" rx="30" fill="{bg}"/><rect x="150" y="146" width="120" height="50" rx="10" fill="{bg}"/>${eyesC(190, 230, 170, 16)}
  <path d="M90 230 C140 210 280 210 330 230 L330 286 C280 296 140 296 90 286Z" ${wash('{a2}', 0.85)}/><path d="M90 230 C140 210 280 210 330 230 L330 286 C280 296 140 296 90 286Z"/><path d="M120 240 v40 M160 232 v52 M200 230 v56 M240 230 v56 M280 232 v52 M310 236 v46" stroke-width="1.4"/>
  ${cheeks(162, 208, 258, 208, 8)}<path d="M300 96 h16 l-16 18 h16"/><path d="M330 68 h11 l-11 13 h11"/>${ground(50, 370, 292)}`, { seed: 37 });
// 12 كوتشي ماشي
ILL.sneaker = W(440, 300, `<path d="M90 220 C90 170 120 140 160 130 L200 120 C220 150 250 160 290 162 C340 166 370 190 372 222 Z" fill="{bg}"/><path d="M86 220 h290 v18 q0 14 -14 14 h-262 q-14 0 -14 -14z" ${wash('{a1}', 0.85)}/><path d="M86 220 h290 v18 q0 14 -14 14 h-262 q-14 0 -14 -14z"/>
  <path d="M90 220 C90 170 120 140 160 130 L200 120 C220 150 250 160 290 162 C340 166 370 190 372 222"/><path d="M196 140 l24 -10 M206 154 l26 -10 M220 166 l26 -10"/><path d="M110 180 q30 10 60 -4" stroke-width="1.6"/>
  <path d="M40 160 h36"/><path d="M24 190 h50"/><path d="M44 220 h26"/>${ground(30, 420, 256)}`, { seed: 41 });
// 13 قمر نايم على سحابة
ILL.moon = W(400, 360, `<path d="M220 60 C170 70 140 120 150 170 C160 220 210 250 260 236 C220 230 190 196 190 150 C190 108 206 76 220 60Z" ${wash('#F4D46A', 0.9)}/><path d="M220 60 C170 70 140 120 150 170 C160 220 210 250 260 236 C220 230 190 196 190 150 C190 108 206 76 220 60Z"/>
  <path d="M164 150 q8 6 16 0"/><circle cx="178" cy="176" r="7" ${wash('{a1}')}/>
  <path d="M90 300 C60 300 56 260 86 254 C86 226 122 214 140 236 C150 210 196 210 204 240 C232 230 260 250 250 276 C270 280 268 304 246 304Z" fill="{bg}"/>
  <path d="M300 90 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" stroke-width="1.6"/><path d="M330 170 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" stroke-width="1.4"/><path d="M100 110 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" stroke-width="1.4"/>
  <path d="M280 220 h14 l-14 16 h14"/><path d="M306 196 h10 l-10 12 h10"/>`, { seed: 43 });
// 14 براد شاي وكوبايتين
ILL.teapot = W(440, 340, `<path d="M110 290 C70 290 60 220 90 180 C110 156 200 156 220 180 C250 220 240 290 200 290Z" fill="{bg}"/><path d="M106 182 q50 -16 100 0"/><path d="M140 160 q15 -16 30 0"/><circle cx="155" cy="148" r="8" fill="{bg}"/>
  <path d="M90 200 C60 190 44 170 40 150" stroke-width="3"/><path d="M222 196 C256 196 262 250 226 256"/>${eyesC(136, 176, 228, 14)}${cheeks(120, 244, 192, 244, 8)}
  <path d="M280 220 l8 70 h36 l8 -70z" fill="{bg}"/><path d="M283 240 h46 l-5 48 h-36z" ${wash('#C9773D', 0.8)}/><path d="M280 220 l8 70 h36 l8 -70z"/>
  <path d="M350 230 l7 60 h32 l7 -60z" fill="{bg}"/><path d="M352 246 h42 l-5 42 h-32z" ${wash('#C9773D', 0.8)}/><path d="M350 230 l7 60 h32 l7 -60z"/>
  <path d="M304 210 C296 196 304 184 314 180 C316 194 312 204 304 210Z" ${wash('#6DAE5B')}/><path d="M298 206 q-8 -14 0 -26" stroke-width="1.6"/>${ground(40, 420, 292)}`, { seed: 47 });
// 15 زرعة بتكبر في أصيص
ILL.sprout = W(360, 380, `<path d="M110 240 h140 l-16 100 h-108z" ${wash('#D98B5F', 0.85)}/><path d="M110 240 h140 l-16 100 h-108z"/><path d="M100 226 h160 v18 h-160z" fill="{bg}"/>
  <path d="M180 226 C180 180 176 150 180 110"/><path d="M180 150 C150 150 128 130 124 100 C156 98 178 120 180 150Z" ${wash('#7FB069', 0.9)}/><path d="M180 150 C150 150 128 130 124 100 C156 98 178 120 180 150Z"/>
  <path d="M180 120 C206 118 232 96 236 66 C204 66 182 90 180 120Z" ${wash('#7FB069', 0.9)}/><path d="M180 120 C206 118 232 96 236 66 C204 66 182 90 180 120Z"/>${eyesC(160, 200, 284, 14)}${smile(180, 306, 16)}${cheeks(146, 300, 214, 300, 7)}
  <path d="M260 120 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" stroke-width="1.4"/>${ground(50, 310, 342)}`, { seed: 53 });
// 16 طبق تمر وفانوس
ILL.dates = W(440, 340, `<path d="M70 230 h220 C290 280 250 300 180 300 C110 300 70 280 70 230Z" fill="{bg}"/>
  ${[[110, 214], [150, 206], [190, 210], [230, 212], [130, 186], [176, 184], [214, 190]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="13" transform="rotate(-14 ${x} ${y})" ${wash('#8A4B2A', 0.9)}/><ellipse cx="${x}" cy="${y}" rx="22" ry="13" transform="rotate(-14 ${x} ${y})"/>`).join('')}
  <path d="M70 230 h220 C290 280 250 300 180 300 C110 300 70 280 70 230Z"/><path d="M340 60 v24"/><path d="M320 84 h40 l10 30 h-60z" fill="{bg}"/><path d="M316 114 h68 l-8 110 h-52z" fill="{bg}"/><path d="M330 130 h40 l-6 80 h-28z" ${wash('#F4C95D', 0.9)}/><path d="M316 114 h68 l-8 110 h-52z"/><path d="M324 224 h52 v14 h-52z" fill="{bg}"/>
  <path d="M350 136 C340 150 340 170 350 190"/><path d="M110 96 C90 104 82 126 92 144 C80 130 84 104 110 96Z" ${wash('#F4D46A')}/>${ground(40, 420, 302)}`, { seed: 59 });
// 17 تفاحة بتسلّم
ILL.apple = W(380, 360, `<path d="M190 110 C150 84 90 100 90 170 C90 240 140 300 190 290 C240 300 290 240 290 170 C290 100 230 84 190 110Z" ${wash('#E2574C', 0.85)}/><path d="M190 110 C150 84 90 100 90 170 C90 240 140 300 190 290 C240 300 290 240 290 170 C290 100 230 84 190 110Z"/>
  <path d="M190 110 C190 90 196 74 206 62"/><path d="M200 84 C220 60 250 62 262 70 C246 92 220 94 200 84Z" ${wash('#6DAE5B')}/><path d="M200 84 C220 60 250 62 262 70 C246 92 220 94 200 84Z"/>
  <path d="M120 140 q10 -14 26 -16" stroke="{bg}" stroke-width="5"/>${eyesO(170, 212, 180)}${smile(191, 204, 22)}<circle cx="154" cy="202" r="8" fill="{bg}" opacity=".5" stroke="none"/><circle cx="230" cy="202" r="8" fill="{bg}" opacity=".5" stroke="none"/>
  <path d="M288 190 C310 170 318 150 322 128"/><path d="M314 126 l8 -10 M322 120 l10 -4 M318 132 l12 2"/><path d="M92 200 C70 214 64 232 66 250"/>${ground(50, 330, 300)}`, { seed: 61 });
// 18 إيد ماسكة شوكة فيها بروكلي
ILL.fork_broc = W(360, 420, `<path d="M160 400 C150 340 150 300 170 280 L200 280 C220 300 220 340 210 400" fill="{bg}"/><path d="M150 300 q-14 -6 -10 -22 q20 -6 34 6" fill="{bg}"/><path d="M164 286 h48 q10 0 10 10 q0 10 -10 10 h-40" fill="{bg}"/><path d="M168 304 h44 q10 0 10 10 q0 10 -10 10 h-38"/>
  <path d="M190 280 L190 150" stroke-width="7"/><path d="M174 150 v-40 M186 150 v-44 M198 150 v-44 M210 150 v-40" stroke-width="3"/><path d="M172 150 h40 q0 14 -20 16 q-20 -2 -20 -16" fill="{bg}"/>
  <path d="M192 110 v-30" stroke-width="10" stroke="#7FB069"/><circle cx="170" cy="64" r="26" ${wash('#4E9A4B', 0.9)}/><circle cx="214" cy="60" r="28" ${wash('#4E9A4B', 0.9)}/><circle cx="192" cy="40" r="26" ${wash('#4E9A4B', 0.9)}/>
  <path d="M150 74 C136 50 156 26 176 34 C182 12 214 10 222 28 C246 26 252 60 236 72 C220 88 168 90 150 74Z"/>${eyesO(180, 206, 62)}${smile(193, 76, 14)}<path d="M244 140 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" stroke-width="1.6"/>`, { seed: 67 });
// 19 طبق من فوق: نصه خضار
ILL.plate = W(400, 400, `<circle cx="200" cy="200" r="150" fill="{bg}"/><circle cx="200" cy="200" r="150"/><circle cx="200" cy="200" r="118"/>
  <path d="M200 82 A118 118 0 0 0 200 318 Z" ${wash('#9CCB6E', 0.75)}/><path d="M200 200 L200 318 A118 118 0 0 0 318 200Z" ${wash('#F2C48D', 0.8)}/><path d="M200 200 L318 200 A118 118 0 0 0 200 82Z" ${wash('#E8896B', 0.75)}/>
  <path d="M200 82 V318 M200 200 H318"/><circle cx="140" cy="160" r="14"/><circle cx="130" cy="230" r="12"/><path d="M150 270 l14 -10 l6 16z"/><path d="M250 150 q20 -16 36 4"/><path d="M240 250 h40 M246 270 h30"/>
  <path d="M30 120 v160 M22 120 v40 q8 14 16 0 v-40"/><path d="M370 120 c14 30 14 70 0 90 v70"/>`, { seed: 71 });
// 20 لانش بوكس
ILL.lunchbox = W(420, 320, `<rect x="80" y="120" width="260" height="160" rx="22" fill="{bg}"/><rect x="80" y="120" width="260" height="160" rx="22" ${wash('{soft}', 0.45)}/><rect x="80" y="120" width="260" height="160" rx="22"/><path d="M210 132 v136"/>
  <circle cx="130" cy="170" r="18" ${wash('#E2574C')}/><circle cx="160" cy="226" r="16" ${wash('#7FB069')}/><path d="M110 250 C120 220 150 214 170 196" stroke="#F08A3C" stroke-width="10"/>
  <path d="M230 160 h90 v40 h-90z" ${wash('#E4B57A', 0.9)}/><path d="M230 160 h90 v40 h-90z"/><path d="M232 214 h86 v44 h-86z" ${wash('#F7EBC5', 1)}/><path d="M232 214 h86 v44 h-86z"/>${eyesC(256, 296, 234, 12)}
  <path d="M170 120 v-30 q40 -24 80 0 v30"/>${ground(40, 380, 282)}`, { seed: 73 });
// 21 بيضة مسترخية في الطاسة
ILL.egg = W(440, 300, `<ellipse cx="200" cy="180" rx="150" ry="72" fill="{bg}"/><ellipse cx="200" cy="180" rx="150" ry="72"/><path d="M350 176 h80" stroke-width="10"/>
  <path d="M120 180 C110 140 170 124 200 140 C230 120 300 140 286 180 C300 220 240 236 200 220 C160 236 110 220 120 180Z" fill="#FFFDF6"/><path d="M120 180 C110 140 170 124 200 140 C230 120 300 140 286 180 C300 220 240 236 200 220 C160 236 110 220 120 180Z"/>
  <circle cx="204" cy="176" r="32" ${wash('#F6B73C', 0.95)}/><circle cx="204" cy="176" r="32"/>${eyesC(192, 218, 172, 12)}${smile(205, 188, 12)}<circle cx="184" cy="186" r="5" ${wash('{a1}')}/><circle cx="226" cy="186" r="5" ${wash('{a1}')}/>
  <path d="M300 70 l16 0 M308 62 v16" stroke-width="1.6"/><path d="M110 90 c0 -16 26 -16 26 0" stroke-width="1.6"/>`, { seed: 79 });
// 22 موزة بتتمطّى
ILL.banana = W(420, 360, `<path d="M90 230 C120 290 250 300 320 220 C340 196 344 160 336 140 C320 190 270 236 200 236 C150 236 112 222 90 230Z" ${wash('#F7D44C', 0.95)}/><path d="M90 230 C120 290 250 300 320 220 C340 196 344 160 336 140 C320 190 270 236 200 236 C150 236 112 222 90 230Z"/>
  <path d="M336 140 l8 -18 l6 4 l-6 18"/><path d="M92 230 l-14 4 l2 8 l16 -4"/>${eyesC(196, 234, 252, 14)}${smile(216, 268, 14)}
  <path d="M120 236 L80 170 L70 150"/><path d="M310 230 L360 280"/><path d="M180 290 L168 330 h-18"/><path d="M250 286 L270 324 h18"/>${ground(40, 400, 334)}`, { seed: 83 });
// 23 قطعة كيك بشمعة
ILL.cake = W(380, 360, `<path d="M90 220 L290 170 L290 290 L90 300Z" fill="{bg}"/><path d="M90 220 L290 170 L290 200 L90 250Z" ${wash('{a2}', 0.85)}/><path d="M90 220 L290 170 L290 290 L90 300Z"/><path d="M90 250 L290 200"/><path d="M90 272 L290 236" ${wash('#C9773D', 0)}/>
  <path d="M90 220 C120 200 200 160 290 170" /><path d="M110 216 q10 16 20 0 q10 16 20 0 q10 16 20 0 q10 16 20 0" ${wash('#FFFFFF', 0)}/>
  <rect x="180" y="110" width="12" height="70" ${wash('{soft}', 0.9)}/><rect x="180" y="110" width="12" height="70"/><path d="M186 104 C176 92 182 76 186 70 C192 80 198 92 186 104Z" ${wash('#F6B73C')}/>
  ${eyesC(160, 216, 254, 14)}${smile(190, 270, 16)}<circle cx="146" cy="268" r="7" ${wash('{a1}')}/><circle cx="232" cy="262" r="7" ${wash('{a1}')}/>${ground(50, 330, 302)}`, { seed: 89 });
// 24 بنت بطرحة بتقرا ملصق علبة
(() => { const s = sweater(200, 256, 380, 84, 'c24');
  ILL.girl_label = W(400, 400, `${s.body}${head(200, 150, 'scarf', 'open')}
  <rect x="230" y="250" width="70" height="96" rx="8" fill="{bg}"/><rect x="230" y="250" width="70" height="20" rx="6" ${wash('{a1}', 0.8)}/><rect x="230" y="250" width="70" height="96" rx="8"/><path d="M242 290 h46 M242 304 h40 M242 318 h46 M242 332 h30" stroke-width="1.6"/>
  <ellipse cx="236" cy="320" rx="11" ry="14" fill="{bg}"/><path d="M150 300 C170 330 200 330 226 322"/><path d="M296 236 q10 -8 14 -18" stroke-width="1.6"/><path d="M312 250 q14 -4 20 -14" stroke-width="1.6"/>${ground(90, 330, 382)}`, { defs: s.defs, seed: 97 }); })();
// 25 بنت نايمة على مخدة
ILL.girl_sleep = W(440, 300, `<path d="M60 250 C60 200 110 190 160 196 L380 200 C410 204 414 250 380 256 Z" ${wash('{a2}', 0.6)}/><path d="M60 250 C60 200 110 190 160 196 L380 200 C410 204 414 250 380 256 Z"/>
  <path d="M90 200 C70 160 90 120 140 120 C190 120 200 160 180 196" fill="{bg}"/><path d="M80 186 C60 120 120 90 170 110 C190 120 200 140 196 160 C170 140 120 140 80 186Z" fill="{ink}"/>
  ${eyesC(128, 166, 170, 14)}<circle cx="116" cy="186" r="7" ${wash('{a1}')}/><circle cx="176" cy="184" r="7" ${wash('{a1}')}/><path d="M140 192 q8 4 14 0"/>
  <path d="M180 200 C230 170 330 176 380 200" /><path d="M200 220 C240 210 300 210 360 220" stroke-width="1.6"/><path d="M270 110 h16 l-16 18 h16"/><path d="M300 80 h11 l-11 13 h11"/>`, { seed: 101 });

// ---------- عناصر المشاهد (مش شخصيات)
ILL.quote_marks = F(240, 160, `<g fill="{a1}" opacity=".9"><path d="M30 150 C10 120 10 60 60 20 L80 36 C56 60 52 82 58 96 C80 90 104 104 104 128 C104 150 84 162 64 160 C48 158 38 156 30 150Z"/><path d="M140 150 C120 120 120 60 170 20 L190 36 C166 60 162 82 168 96 C190 90 214 104 214 128 C214 150 194 162 174 160 C158 158 148 156 140 150Z"/></g><g stroke="{bg}" stroke-width="3" opacity=".55">${Array.from({ length: 14 }, (_, i) => `<path d="M${10 + i * 15} 164 L${40 + i * 15} 10"/>`).join('')}</g>`);
ILL.spiral = W(70, 1000, Array.from({ length: 20 }, (_, i) => `<path d="M60 ${30 + i * 48} C10 ${18 + i * 48} 4 ${44 + i * 48} 30 ${50 + i * 48} C44 ${52 + i * 48} 58 ${46 + i * 48} 62 ${42 + i * 48}" stroke="#8E8A84" stroke-width="5"/>`).join(''), { seed: 2 });
ILL.marker = F(80, 560, `<rect x="16" y="40" width="48" height="430" rx="20" fill="#1D1D1F"/><rect x="20" y="40" width="10" height="430" rx="5" fill="#fff" opacity=".12"/><rect x="22" y="0" width="36" height="60" rx="10" fill="#2A2A2C"/><rect x="34" y="60" width="8" height="120" rx="4" fill="#3A3A3C"/><rect x="24" y="470" width="32" height="40" rx="6" fill="#2A2A2C"/><path d="M28 510 h24 l-4 30 h-16z" fill="{a1}"/><text x="40" y="300" fill="#ddd" font-size="13" font-family="sans-serif" transform="rotate(-90 40 300)" text-anchor="middle" letter-spacing="2">NUTRITION</text>`);
ILL.pen = F(560, 60, `<rect x="40" y="16" width="440" height="28" rx="14" fill="#2B3A55"/><path d="M480 18 L540 30 L480 42Z" fill="#C9B27C"/><path d="M528 28 l12 2 l-12 2z" fill="#1D1D1F"/><rect x="60" y="10" width="150" height="8" rx="4" fill="#C9B27C"/><rect x="40" y="16" width="440" height="8" rx="4" fill="#fff" opacity=".15"/>`);
ILL.keyboard = F(700, 220, `<rect x="0" y="0" width="700" height="220" rx="30" fill="#2A2C31"/>${Array.from({ length: 3 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<rect x="${24 + c * 56}" y="${24 + r * 60}" width="48" height="50" rx="8" fill="#3A3D44"/>`).join('')).join('')}`);
ILL.tape = F(220, 70, `<path d="M6 10 L214 4 L210 20 L216 34 L212 50 L214 66 L8 62 L12 48 L4 34 L10 20Z" fill="#F3E4B5" opacity=".85"/>`);
ILL.hands = W(900, 260, `<g transform="translate(70 0)"><path d="M10 250 C14 190 30 150 60 120 L118 100 C134 96 146 108 138 120 L110 140 L150 130 C166 126 174 144 160 152 L126 168 L156 166 C170 166 172 184 158 188 L124 198 C150 200 150 216 136 220 L80 234 L60 260" fill="#C98E64"/><path d="M10 250 C14 190 30 150 60 120 L118 100 C134 96 146 108 138 120 L110 140 L150 130 C166 126 174 144 160 152 L126 168 L156 166 C170 166 172 184 158 188 L124 198 C150 200 150 216 136 220 L80 234 L60 260"/></g>
  <g transform="translate(830 0) scale(-1 1)"><path d="M10 250 C14 190 30 150 60 120 L118 100 C134 96 146 108 138 120 L110 140 L150 130 C166 126 174 144 160 152 L126 168 L156 166 C170 166 172 184 158 188 L124 198 C150 200 150 216 136 220 L80 234 L60 260" fill="#C98E64"/><path d="M10 250 C14 190 30 150 60 120 L118 100 C134 96 146 108 138 120 L110 140 L150 130 C166 126 174 144 160 152 L126 168 L156 166 C170 166 172 184 158 188 L124 198 C150 200 150 216 136 220 L80 234 L60 260"/></g>`, { sw: 2, seed: 4 });
ILL.sky = F(1080, 1350, `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8DC"/><stop offset=".55" stop-color="#BBD7EE"/><stop offset=".62" stop-color="#D9CBB2"/><stop offset="1" stop-color="#B9A486"/></linearGradient><rect width="1080" height="1350" fill="url(#s)"/>
  <g fill="#fff" opacity=".55"><ellipse cx="200" cy="200" rx="160" ry="30"/><ellipse cx="820" cy="140" rx="200" ry="26"/><ellipse cx="620" cy="320" rx="140" ry="20"/></g><g fill="#A8936F" opacity=".5"><circle cx="120" cy="1200" r="6"/><circle cx="900" cy="1100" r="5"/><circle cx="500" cy="1280" r="4"/><circle cx="300" cy="1000" r="3"/></g>`);
ILL.cup_top = F(420, 420, `<radialGradient id="cf" cx=".45" cy=".45" r=".6"><stop offset="0" stop-color="#3A2418"/><stop offset=".8" stop-color="#1B100A"/><stop offset="1" stop-color="#6B4A33"/></radialGradient>
  <circle cx="200" cy="216" r="190" fill="#000" opacity=".25"/><circle cx="200" cy="200" r="186" fill="#F5F1EA"/><circle cx="200" cy="200" r="150" fill="#E8E2D8"/><circle cx="200" cy="200" r="128" fill="#FBF8F3"/><circle cx="200" cy="200" r="108" fill="url(#cf)"/><ellipse cx="170" cy="168" rx="30" ry="14" fill="#fff" opacity=".18"/><path d="M326 186 h70 a14 14 0 0 1 0 28 h-70z" fill="#FBF8F3"/>`);
ILL.postcard = F(520, 360, `<rect x="10" y="14" width="500" height="336" fill="#000" opacity=".22"/><rect x="0" y="0" width="500" height="336" fill="#EFE6D2"/><path d="M250 30 v276" stroke="#C9BBA0" stroke-width="2"/><g stroke="#C9BBA0" stroke-width="2"><path d="M280 190 h190 M280 230 h190 M280 270 h190"/></g><rect x="400" y="30" width="70" height="84" fill="none" stroke="#C47A6A" stroke-width="3" stroke-dasharray="6 5"/><text x="40" y="58" font-family="serif" font-size="22" fill="#B0584A" letter-spacing="3">CARTOLINA</text><path d="M40 90 h170 M40 110 h140" stroke="#D8CBB2" stroke-width="2"/>`);
ILL.oldphoto = F(520, 380, `<rect x="12" y="14" width="500" height="360" fill="#000" opacity=".22"/><rect x="0" y="0" width="500" height="360" fill="#F2ECE0"/><rect x="20" y="20" width="460" height="300" fill="#9D968A"/><rect x="20" y="200" width="460" height="120" fill="#7E776C"/><path d="M60 200 v-90 h80 v-30 h120 v30 h80 v90" fill="#BDB6A8"/><g fill="#8C857A">${Array.from({ length: 9 }, (_, i) => `<rect x="${78 + i * 32}" y="130" width="14" height="60"/>`).join('')}</g><rect x="20" y="20" width="460" height="300" fill="#C9A86A" opacity=".18"/>`);
ILL.frame_shadow = F(10, 10, '');
// ورد مقصوص ورق (مسطّح) للإطار الأخضر
ILL.fl_daisy = F(200, 200, `${Array.from({ length: 12 }, (_, i) => `<ellipse cx="100" cy="46" rx="16" ry="40" fill="#FFFFFF" transform="rotate(${i * 30} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="28" fill="#F6B73C"/><circle cx="100" cy="100" r="28" fill="#E39B21" opacity=".35"/>`);
ILL.fl_coral = F(200, 200, `${Array.from({ length: 5 }, (_, i) => `<circle cx="100" cy="52" r="44" fill="#F49B8B" transform="rotate(${i * 72} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="22" fill="#F7C7BC"/>${Array.from({ length: 10 }, (_, i) => `<path d="M100 100 L100 62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 36} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="7" fill="#fff"/>`);
ILL.fl_tulip = F(160, 300, `<path d="M80 300 C80 240 78 200 80 150" stroke="#2F6E4A" stroke-width="7" fill="none"/><path d="M80 260 C40 250 26 210 30 180 C60 190 78 220 80 260Z" fill="#3E8A5B"/><path d="M30 60 C30 120 50 150 80 150 C110 150 130 120 130 60 L105 85 L80 50 L55 85Z" fill="#F7B6C2"/><path d="M80 50 L105 85 L130 60 C130 120 110 150 80 150Z" fill="#EE9AAD"/>`);
ILL.fl_bell = F(220, 300, `<path d="M30 300 C40 200 90 120 180 60" stroke="#2F6E4A" stroke-width="6" fill="none"/>${[[70, 160], [110, 110], [160, 76]].map(([x, y]) => `<path d="M${x} ${y} v16" stroke="#2F6E4A" stroke-width="4"/><path d="M${x - 22} ${y + 56} C${x - 22} ${y + 20} ${x - 14} ${y + 14} ${x} ${y + 14} C${x + 14} ${y + 14} ${x + 22} ${y + 20} ${x + 22} ${y + 56} L${x + 12} ${y + 48} L${x} ${y + 58} L${x - 12} ${y + 48}Z" fill="#FFFFFF"/>`).join('')}<path d="M40 290 C10 250 10 200 30 170 C50 210 52 250 40 290Z" fill="#3E8A5B"/>`);
ILL.fl_hydra = F(220, 220, `${[[70, 70], [130, 60], [100, 110], [50, 130], [150, 120], [90, 160], [140, 170]].map(([x, y], j) => `<g transform="translate(${x} ${y}) rotate(${j * 17})">${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-17" rx="13" ry="18" fill="${j % 2 ? '#7EA6E0' : '#93B8EC'}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#4B6FB3"/></g>`).join('')}`);
ILL.fl_lilac = F(200, 200, `${Array.from({ length: 8 }, (_, i) => `<ellipse cx="100" cy="48" rx="20" ry="42" fill="#C9B8E8" transform="rotate(${i * 45} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="22" fill="#7C6BB8"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="100" cy="64" r="5" fill="#7C6BB8" transform="rotate(${i * 45 + 22} 100 100)"/>`).join('')}`);
ILL.fl_yellow = F(180, 180, `${Array.from({ length: 6 }, (_, i) => `<circle cx="90" cy="50" r="30" fill="#F7D46A" transform="rotate(${i * 60} 90 90)"/>`).join('')}<circle cx="90" cy="90" r="20" fill="#F2B33D"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="90" cy="76" r="4" fill="#C98A1E" transform="rotate(${i * 60} 90 90)"/>`).join('')}`);
ILL.fl_leaf = F(140, 260, `<path d="M70 260 C70 180 70 120 70 30" stroke="#2F6E4A" stroke-width="6" fill="none"/>${[[70, 200, -1], [70, 150, 1], [70, 100, -1], [70, 60, 1]].map(([x, y, s]) => `<path d="M${x} ${y} C${x + s * 30} ${y - 10} ${x + s * 60} ${y - 40} ${x + s * 62} ${y - 60} C${x + s * 30} ${y - 54} ${x + s * 8} ${y - 30} ${x} ${y}Z" fill="#3E8A5B"/>`).join('')}`);
// أشياء مركزية مسطّحة (مكان الحجر في المرجع)
ILL.ob_pomegranate = F(360, 300, `<ellipse cx="180" cy="280" rx="120" ry="14" fill="#000" opacity=".12"/><path d="M180 60 C260 60 310 120 300 190 C290 250 240 280 180 280 C120 280 70 250 60 190 C50 120 100 60 180 60Z" fill="#C8434A"/><path d="M180 60 C260 60 310 120 300 190 C296 214 284 236 266 252 C280 200 260 110 180 80Z" fill="#A93038" opacity=".7"/><path d="M150 66 L156 30 L170 50 L180 24 L190 50 L204 30 L210 66Z" fill="#A93038"/><ellipse cx="130" cy="130" rx="26" ry="14" fill="#fff" opacity=".25" transform="rotate(-30 130 130)"/>`);
ILL.ob_lemon = F(360, 300, `<ellipse cx="180" cy="280" rx="120" ry="14" fill="#000" opacity=".12"/><path d="M40 170 C40 100 110 60 180 60 C250 60 320 100 320 170 C320 240 250 270 180 270 C110 270 40 240 40 170Z" fill="#F4D04A"/><path d="M20 170 C30 160 40 160 46 170 C40 180 30 180 20 170Z M314 170 C320 160 330 160 340 170 C330 180 320 180 314 170Z" fill="#E5BC2E"/><path d="M60 200 C90 250 250 260 300 200 C270 240 110 250 60 200Z" fill="#E0B52A"/><ellipse cx="120" cy="120" rx="34" ry="14" fill="#fff" opacity=".35" transform="rotate(-20 120 120)"/><path d="M200 66 C220 30 260 30 280 40 C260 66 230 70 200 66Z" fill="#3E8A5B"/>`);
ILL.ob_bowl = F(380, 300, `<ellipse cx="190" cy="284" rx="130" ry="12" fill="#000" opacity=".12"/>${[[100, 120, '#4E9A4B', 50], [170, 100, '#7FB069', 56], [250, 120, '#4E9A4B', 50], [140, 150, '#E2574C', 26], [220, 146, '#F6B73C', 24], [190, 130, '#E8896B', 22]].map(([x, y, c, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}<path d="M30 150 h320 C350 240 280 280 190 280 C100 280 30 240 30 150Z" fill="#F2EEE6"/><path d="M30 150 h320 C346 190 330 220 300 244 C320 200 320 170 300 150Z" fill="#D9D2C5"/><path d="M60 190 C120 210 260 210 320 190" stroke="#8CC3E8" stroke-width="10" fill="none"/>`);
ILL.ob_jug = F(300, 340, `<ellipse cx="150" cy="324" rx="100" ry="12" fill="#000" opacity=".12"/><path d="M80 40 h140 l-10 40 C250 120 250 260 220 320 H80 C50 260 50 120 90 80Z" fill="#BFE0F2" opacity=".9"/><path d="M74 150 C110 140 190 160 228 150 C244 220 238 280 220 320 H80 C60 280 56 220 74 150Z" fill="#8CC3E8"/><path d="M220 110 C280 110 290 220 228 240" stroke="#BFE0F2" stroke-width="16" fill="none"/><circle cx="130" cy="220" r="22" fill="#F4D04A"/><circle cx="170" cy="260" r="18" fill="#F4D04A"/><path d="M120 150 C130 130 150 130 160 150Z" fill="#3E8A5B"/><rect x="100" y="60" width="16" height="200" rx="8" fill="#fff" opacity=".4"/>`);
ILL.ob_bread = F(380, 300, `<ellipse cx="190" cy="284" rx="140" ry="12" fill="#000" opacity=".12"/><ellipse cx="190" cy="180" rx="160" ry="90" fill="#D9A066"/><ellipse cx="190" cy="168" rx="140" ry="74" fill="#E8B97E"/><ellipse cx="150" cy="140" rx="40" ry="16" fill="#F3D3A2" opacity=".7"/><g fill="#B87D45"><circle cx="120" cy="190" r="5"/><circle cx="230" cy="150" r="4"/><circle cx="260" cy="200" r="5"/><circle cx="180" cy="210" r="4"/></g>`);
module.exports = { ILL };
