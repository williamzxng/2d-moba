import {MAP, TEAM} from './data.js';

export const ink = '#302739';
const shapes = new Map();

// Scenic paths are static. Transforms animate the inked artwork without rebuilding it.
export function paint(c, outline, color, edge = ink, width = 3) {
  if (!shapes.has(outline)) shapes.set(outline, new Path2D(outline));
  const path = shapes.get(outline);
  if (color) { c.fillStyle = color; c.fill(path); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(path); }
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

export function drawShop(c, x, team, t, label) {
  const roof = team ? '#ec5a51' : '#278bbd';
  c.save(); c.translate(x,MAP.floor);
  c.lineJoin=c.lineCap='round';
  // An old riverside diner converted to a repair booth.
  oval(c,6,-3,147,9,'#61436944');
  paint(c,'M-120 -4 L-116 -139 Q-115 -155 -96 -157 L81 -169 Q101 -170 106 -152 L126 -4Z','#f9bf67',ink,5);
  paint(c,'M73 -156 L98 -158 121 -9 92 -8Z','#de7954',null);
  paint(c,'M-105 -126 L73 -134 80 -52 -107 -45Z','#354759',ink,4);
  paint(c,'M-97 -122 L-51 -124 -78 -53 -101 -51Z','#47707b',null);
  // Proprietor leans on the sill with a headset and a chipped front tooth.
  c.save(); c.translate(20,-62+Math.sin(t*2)*1.3);
  paint(c,'M-29 15 Q-38 -2 -30 -22 Q-50 -41 -37 -51 Q-29 -58 -15 -37 Q-2 -46 10 -39 Q23 -58 33 -46 Q40 -38 27 -24 Q46 -7 31 13Z','#cb7757');
  paint(c,'M-24 -7 Q-9 -21 3 -10 Q23 -20 31 -4 Q31 14 8 15 Q-14 20 -24 -7Z','#ffe2a4',null);
  oval(c,-13,-21,7,9,'#fff7d7',ink); oval(c,3,-22,7,9,'#fff7d7',ink);
  oval(c,-9,-20,2.8,4,ink); oval(c,6,-21,2.8,4,ink);
  oval(c,9,-8,6,4,ink); paint(c,'M-5 1 Q5 12 19 1',null,ink,2.5);
  paint(c,'M3 6 L9 6 8 11 4 11Z','#fff3ca',ink,1);
  paint(c,'M-31 -23 Q-29 -57 1 -46',null,ink,5); oval(c,-29,-19,6,12,'#619d97',ink);
  c.restore();
  paint(c,'M-123 -48 L94 -55 113 -40 -125 -31Z','#fff2bd',ink,4);
  paint(c,'M-115 -29 L110 -37 119 -8 -117 -4Z',roof,ink,3);
  paint(c,'M-137 -140 L-109 -176 85 -188 125 -163 128 -149 -126 -126Z',roof,ink,5);
  paint(c,'M-126 -143 L125 -165 121 -155 -127 -133Z','#fff4c5',null);
  paint(c,'M-72 -167 L-67 -194 62 -201 80 -182 68 -163Z','#fff0b7',ink,4);
  label('PIT STOP',1,-175,'#fff4c9',16);
  panel(c,-96,-110,36,41,5,'#57bc94',ink,3);
  paint(c,'M-83 -103 H-75 V-96 H-69 V-88 H-75 V-80 H-83 V-88 H-90 V-96 H-83Z','#fff6d0',null);
  c.restore();
}

export function drawDroid(c, e, t) {
  const color = e.team ? '#f85b61' : '#32a0e3';
  const step = Math.sin(t*11+e.id);
  c.save(); c.translate(e.x,e.y);
  const size=e.siege?1.22:1;
  c.scale((e.face||1)*size,size);
  c.lineJoin=c.lineCap='round';
  // Wind-up news runners carry compact cameras on spring legs.
  for(const side of [-1,1]) {
    c.save(); c.translate(side*13+step*side*5,Math.min(0,step*side*4));
    paint(c,'M-3 -18 L3 -13 -4 -8 1 -5',null,ink,3);
    paint(c,'M-5 -7 Q0 -11 5 -6 L14 -4 Q18 1 9 2 L-7 1Z','#c37b54',ink,2.5);
    c.restore();
  }
  c.translate(0,-Math.abs(step)*1.5);
  paint(c,'M-25 -17 L-28 -35 Q-29 -46 -15 -47 L16 -45 24 -36 23 -18 Q7 -13 -25 -17Z',color,ink,3.5);
  paint(c,'M-20 -39 L6 -40 5 -34 -16 -32Z','#fff1bd',null);
  paint(c,'M-18 -18 L-18 -28 2 -26 3 -18Z','#35415a',null);
  oval(c,14,-33,9,10,'#fff7dc',ink,2.5);
  oval(c,18,-33,4,5,ink);
  paint(c,'M23 -31 L38 -35 40 -23 24 -24Z','#5d6681',ink,2.5);
  paint(c,'M-16 -44 L-23 -57',null,ink,2.5);
  oval(c,-23,-57,3.5,3.5,'#ffe16d',ink,1.7);
  if(e.siege) {
    paint(c,'M-15 -44 L-17 -57 -8 -65 29 -59 31 -48 12 -44Z','#d58b52',ink,3);
    paint(c,'M18 -58 L27 -57 28 -50 19 -50Z','#394052');
  }
  c.restore();
  if(e.hp<e.maxHp*.95) {
    const y=e.y-(e.siege?87:63);
    panel(c,e.x-19,y,38,6,2,ink,null);
    c.fillStyle=TEAM[e.team];
    c.fillRect(e.x-17,y+1,34*Math.max(0,e.hp/e.maxHp),3);
  }
}
