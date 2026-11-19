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

// The collision boundary is the inner face of each base's retaining wall.
// Mirror the same cross-section at the far base, including the buried conduit.
export function drawBaseBoundary(c, edge, team, extent) {
  if (extent <= 0) return;
  c.save();
  c.translate(edge, MAP.floor);
  c.scale(team === 0 ? 1 : -1, 1);
  const span = Math.max(240, extent + 40);
  // Behind the gate the quarry rises in terraces, closing the horizon.
  paint(c,'M-1350 -1760 H-697 L-637 -1708 -601 -1447 -520 -1390 -507 -1154 -402 -1114 -375 -852 -298 -804 -264 -560 -168 -512 -143 -320 -86 -286 -67 -118 H-1350Z','#78888a',null);
  paint(c,'M-635 -1652 L-611 -1435 -535 -1374 -526 -1112 -469 -1098 -540 -1075 -563 -1314 -630 -1377Z M-367 -815 L-314 -790 -292 -530 -195 -493 -178 -347 -229 -456 -320 -490Z','#93a29a',null);
  c.fillStyle = '#465464';
  c.fillRect(-span, -124, span + 2, 1680);
  c.fillStyle = '#363f4c';
  c.fillRect(-span, 336, span + 2, 1220);
  for (let x = -4; x > -span - 180; x -= 168) {
    c.save(); c.translate(x, 0);
    paint(c,'M-168 -123 H0 V10 L-22 32 H-154 L-168 21Z','#72828a',ink,3);
    paint(c,'M-165 -119 H-6 L-16 -109 H-165Z','#a6b9b8',null);
    paint(c,'M-144 -87 H-39 L-26 -75 V-30 L-37 -20 H-145Z','#4d616e','#394c59',3);
    for (let y=-74;y<=-43;y+=14) {
      c.fillStyle='#324653';c.fillRect(-130,y,83,6);
    }
    paint(c,'M-167 45 H-24 L-9 62 V280 L-25 297 H-167Z','#525f69','#394551',3);
    c.restore();
  }
  c.fillStyle='#737979';c.fillRect(-span,307,span+4,10);
  // The armored gatepost seals the deck seam and marks the playable limit.
  paint(c,'M-100 -143 H-68 V-263 L-54 -282 H-18 L-3 -265 V-32 L10 -10 V25 H-102Z',hull,ink,4);
  paint(c,'M-58 -257 L-49 -269 H-23 L-14 -257 V-47 H-58Z','#354956',ink,3);
  paint(c,'M-46 -248 H-24 V-210 H-46Z',TEAM[team],null);
  paint(c,'M-43 -242 H-37 V-216 H-43Z','#d9f5df',null);
  for (let y=-176;y<=-96;y+=28) {
    c.fillStyle='#798b90';c.fillRect(-47,y,23,4);
  }
  paint(c,'M-85 -47 H-58 L-46 -23 H-17 L2 -7 V7 H-85Z','#a8b9b3',ink,3);
  paint(c,'M-80 33 H0 V305 H-27 L-48 284 V68 L-80 57Z','#64717a','#35424f',3);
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
