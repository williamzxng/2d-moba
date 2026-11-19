import {MAP, TEAM} from './data.js';

export const ink = '#223041';
const shapes = new Map();

// Scenic paths are static. Transforms animate the inked artwork without rebuilding it.
export function paint(c, outline, color, edge = ink, width = 3) {
  if (!shapes.has(outline)) shapes.set(outline, new Path2D(outline));
  const path = shapes.get(outline);
  if (color) { c.fillStyle = color; c.fill(path); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(path); }
  return path;
}

export function oval(c, x, y, rx, ry, fill, edge = null, width = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
}

export function panel(c, x, y, w, h, r, fill, edge = ink, width = 3) {
  c.beginPath(); c.roundRect(x,y,w,h,r);
  c.fillStyle = fill; c.fill();
  if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(); }
}

const plate = '#b9cbc7';
const hull = '#566875';
const recess = '#293d50';
const marker = '#f6b463';

export function drawSubsurface(c,left,right){
  // This is the exposed face beneath the lane. A sealed service main runs
  // between the clay and slate beds and continues through the retaining walls.
  c.fillStyle='#826965';c.fillRect(left,17,right-left,1490);
  for(let x=Math.floor(left/320)*320;x<right;x+=320){
    c.save();c.translate(x,17);
    paint(c,'M0 23 L58 12 110 33 157 37 201 20 254 29 291 16 321 18 321 55 276 70 237 55 170 63 128 56 86 58 41 48 0 58Z','#695962',null);
    paint(c,'M42 30 L66 23 94 38 72 34Z M207 34 L236 34 262 47 225 40Z','#be8e75',null);
    c.restore();
  }
  const start=Math.floor(left/640),end=Math.ceil(right/640);
  c.fillStyle='#4d515e';c.fillRect(left,182,right-left,1240);
  for(let i=start;i<end;i++){
    c.save();c.translate(i*640,0);
    if(i%2){c.translate(640,0);c.scale(-1,1);}
    paint(c,'M-1 148 L70 129 118 133 184 162 244 165 309 146 393 153 443 129 488 115 555 130 603 113 641 117 V234 L578 241 504 229 449 242 407 270 340 267 304 277 245 261 186 265 118 233 61 225 -1 241Z','#685d64',null);
    paint(c,'M-1 178 L74 153 122 159 183 180 233 181 259 175 239 188 180 194 109 170 75 166 -1 190Z M398 174 L459 145 488 136 534 144 506 147 488 144 456 157 423 177Z','#937569',null);
    paint(c,'M-1 303 L63 286 108 292 132 278 201 293 262 291 318 304 367 297 401 272 463 256 504 260 551 245 595 258 641 250 V349 L574 362 525 350 455 367 411 386 348 388 298 403 214 381 169 389 88 357 42 358 -1 373Z','#50525d',null);
    paint(c,'M-1 449 L50 431 118 439 193 420 244 424 294 402 339 415 374 409 416 435 465 440 521 428 584 442 641 427 V1150 H-1Z','#3e4855',null);
    paint(c,'M-1 488 L79 472 119 483 191 463 244 472 268 461 295 453 315 459 275 480 244 489 189 480 132 500 83 487 -1 508Z M370 446 L405 457 440 455 465 465 438 468 402 468Z','#505663',null);
    // A few fractured joints break across the bedding rather than tiling as a grid.
    paint(c,'M130 136 L141 161 133 182 147 209 143 241 M371 298 L346 323 347 338 325 359 M499 442 L516 466 511 486 539 523',null,'#58535b',3);
    c.restore();
  }
  c.fillStyle='#3e4855';c.fillRect(left,1110,right-left,400);
  c.fillStyle='#434a56';c.fillRect(left,302,right-left,26);
  c.fillStyle='#737979';c.fillRect(left,307,right-left,10);
  c.fillStyle='#8b8b80';c.fillRect(left,307,right-left,2);
  for(let x=Math.floor(left/420)*420;x<right+24;x+=420){
    c.save();c.translate(x,311);
    paint(c,'M-12 -8 L10 -8 15 -3 V10 L9 13 H-10 L-15 8 V-3Z','#525e65','#3b444f',2.5);
    paint(c,'M-7 -5 H7 V-2 H-7Z','#a09c86',null);
    c.restore();
  }
}

// The playable limit is marked by one gatepost against a natural earth bank.
export function drawBaseBoundary(c,edge,team,extent) {
  if(extent<=0)return;
  const span=Math.max(240,extent+40),left=team?edge-3:edge-span,right=team?edge+span:edge+3;
  c.save();c.translate(0,MAP.floor);
  c.save();c.translate(edge,0);c.scale(team?-1:1,1);
  // The bank grows out of the deck level and rises away from the arena.
  // Its three shoulders have independent silhouettes and warm mineral faces.
  c.fillStyle='#b39b85';c.fillRect(-span,-650,Math.max(0,span-1500),690);
  paint(c,'M-1510 -654 L-1374 -671 -1311 -632 -1234 -619 -1178 -552 -1124 -540 -1043 -467 -984 -451 -947 -407 -875 -399 -825 -351 -754 -329 -687 -265 -603 -249 -549 -199 -502 -196 -427 -130 -350 -104 -273 -59 -213 -41 -139 -3 -82 12 H-1510Z','#b39b85',null);
  paint(c,'M-1365 -640 L-1317 -612 -1256 -602 -1212 -558 -1195 -526 -1237 -550 -1266 -581 -1333 -595Z M-1031 -445 L-974 -420 -946 -384 -889 -378 -927 -365 -967 -381 -995 -411Z','#c9ae91',null);
  c.fillStyle='#997d6e';c.fillRect(-span,-371,Math.max(0,span-1300),410);
  paint(c,'M-1310 -375 L-1170 -389 -1120 -355 -1042 -330 -990 -290 -941 -283 -890 -241 -831 -229 -778 -191 -699 -177 -629 -137 -565 -132 -489 -99 -418 -92 -352 -65 -260 -54 -184 -18 -91 5 V32 H-1310Z','#997d6e',null);
  paint(c,'M-1010 -307 L-990 -292 -942 -281 -908 -258 -952 -265 -982 -271Z M-791 -192 L-715 -176 -674 -157 -627 -143 -570 -138 -612 -131 -675 -146 -727 -166Z','#b59a80',null);
  c.fillStyle='#826965';c.fillRect(-span,-204,Math.max(0,span-1150),240);
  paint(c,'M-1160 -209 L-1029 -216 -948 -199 -866 -199 -789 -171 -714 -167 -658 -143 -581 -143 -507 -120 -418 -116 -334 -83 -273 -84 -212 -62 -143 -58 -107 -36 -67 -34 -40 -18 -23 -15 2 -5 V40 H-1160Z','#826965',null);
  paint(c,'M-1144 -188 L-1011 -199 -950 -186 -868 -186 -794 -159 -713 -155 -658 -131 -578 -131 -512 -113 -442 -107 -500 -105 -588 -119 -666 -121 -728 -143 -809 -148 -884 -171 -955 -174 -1023 -185Z M-403 -98 L-330 -75 -272 -74 -207 -53 -146 -50 -111 -32 -156 -39 -219 -43 -278 -63 -337 -64Z','#b18b78',null);
  paint(c,'M-1001 -117 L-928 -138 -849 -120 -804 -124 -729 -102 -657 -105 -581 -85 -530 -85 -487 -68 -541 -72 -594 -69 -666 -86 -735 -82 -811 -103 -858 -99 -929 -117Z M-398 -48 L-344 -57 -284 -38 -242 -42 -183 -25 -153 -26 -117 -9 -171 -13 -191 -11 -250 -26 -293 -23Z','#705b5d',null);
  c.restore();
  // Use the lane's world-space geology on both sides of the joins, including
  // its pipe and slate bed. The outside banks have no separate vertical face.
  c.save();c.beginPath();c.rect(left,17,right-left,1483);c.clip();
  drawSubsurface(c,left,right);c.restore();
  c.translate(edge,0);c.scale(team?-1:1,1);
  paint(c,'M-43 0 L-39 -22 -30 -29 -30 -115 -21 -130 -9 -129 -3 -119 -3 -21 3 -10 3 3Z','#655c58',ink,3);
  paint(c,'M-24 -110 L-19 -119 -10 -118 V-77 H-24Z',TEAM[team],ink,2);
  paint(c,'M-21 -108 H-18 V-84 H-21Z','#e2ead5',null);
  paint(c,'M-36 -16 L-25 -26 -10 -25 -3 -12 -9 -11 -16 -17Z','#af947b',null);
  c.restore();
}

export function drawShop(c, x, team, t, label, canShop=false) {
  const stripe = TEAM[team];
  c.save();
  c.translate(x, MAP.floor);
  c.lineJoin = 'bevel';
  oval(c, 3, -2, 147, 9, '#20354635');
  // Chamfered drop-in service module with a recessed access hatch.
  paint(c,'M-138 0 L-138 -107 -116 -158 -87 -173 90 -173 124 -141 138 -20 130 0Z',plate,ink,5);
  paint(c,'M74 -169 L89 -169 122 -140 132 -22 106 -16 91 -113 69 -133Z',hull,null);
  paint(c,'M-128 -110 L-108 -149 -80 -159 65 -159 83 -136 79 -127 -93 -128 -107 -99Z',stripe);
  paint(c,'M-89 -115 H63 L78 -101 81 -16 H-100 V-99Z',recess,ink,4);
  paint(c,'M-86 -104 H-24 L-37 -26 H-90Z','#426975',null);
  paint(c,'M-35 -99 L-25 -100 -38 -32 -48 -32Z','#91bfb9',null);
  paint(c,'M-12 -95 H47 L59 -83 V-34 H-23Z','#253b4c');
  panel(c,0,-84,40,30,3,'#8eb7aa',ink,2);
  paint(c,'M16 -80 H23 V-73 H30 V-66 H23 V-59 H16 V-66 H9 V-73 H16Z','#edfff0',null);
  paint(c,'M-126 -26 L111 -26 131 -13 127 -2 -131 -2Z',hull);
  paint(c,'M-130 -13 H-87 L-92 -7 H-130Z M92 -16 H123 L128 -11 H93Z',marker,null);
  paint(c,'M-77 -171 V-205 H-68 V-171Z M51 -173 V-204 H61 V-173Z',hull,ink,2);
  paint(c,'M-101 -201 L-80 -228 H70 L90 -205 77 -196 H-103Z',ink);
  label(canShop?'[ E ]   SHOP':'SHOP',-2,-204,canShop?'#ffe184':'#edf0d7',19);
  c.fillStyle = Math.sin(t*2)>0 ? '#8effd3':'#5acba3';
  c.fillRect(90,-123,5,19);
  c.restore();
}

export function drawDroid(c, e, t) {
  const team = TEAM[e.team];
  const size = e.siege ? 1.22 : 1;
  c.save();
  c.translate(e.x,e.y);
  c.scale((e.face||1)*size,size);
  c.lineJoin = 'bevel';
  const stride=Math.sin(t*10+e.id);
  for(const side of [-1,1]){
    c.save();
    c.translate(side*13 + side*stride*4, Math.min(0,side*stride*3));
    paint(c,'M-3 -27 L6 -25 1 -13 7 -6 13 -5 12 -1 -8 -1 -7 -6 -3 -10 -8 -16Z',hull,ink,2.3);
    c.restore();
  }
  c.translate(0,-Math.abs(stride)*1.2);
  paint(c,'M-32 -26 L-25 -42 -10 -48 15 -46 26 -34 22 -21 10 -15 -23 -17Z',team,ink,3);
  paint(c,'M-25 -25 L8 -29 17 -24 11 -18 -18 -18Z',recess,null);
  paint(c,'M-22 -39 L-9 -45 13 -43 17 -39 -7 -39Z',plate,null);
  paint(c,'M6 -36 L24 -35 28 -31 24 -28 7 -30Z',ink,null);
  paint(c,'M12 -34 H23 L24 -32 H13Z','#b2ffef',null);
  paint(c,'M15 -27 L35 -28 39 -25 39 -21 16 -20Z',hull,ink,2.2);
  if(e.siege){
    paint(c,'M-19 -45 L-16 -64 -9 -68 20 -66 29 -58 29 -49 12 -45Z',hull,ink,2.5);
    paint(c,'M13 -61 L25 -60 26 -54 14 -54Z',marker,null);
  }
  c.restore();
}
