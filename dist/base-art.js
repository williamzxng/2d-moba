import {MAP, TEAM} from './data.js';

const paths = new Map();
export const ink = '#38293b';
export const brass = '#dca866';
export const glint = '#ffefba';

export function paint(c, outline, fill, edge = ink, width = 2.5) {
  if (!paths.has(outline)) paths.set(outline, new Path2D(outline));
  const path = paths.get(outline);
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(path);
  }
}

// Enamel sits slightly below a narrow band of plated metal.
export function pin(c, outline, fill, width = 5) {
  paint(c, outline, fill, ink, width);
  paint(c, outline, null, brass, width * 0.38);
}

export function oval(c, x, y, rx, ry, fill, edge = null, width = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
}

export function panel(c, x, y, w, h, r, fill, edge = ink, width = 3) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
}

export function drawShop(c, x, team, t, label) {
  c.save();
  c.translate(x, MAP.floor);
  c.lineJoin = c.lineCap = 'round';
  const roof = team ? '#ee665e' : '#3d9fce';
  const shade = team ? '#a34656' : '#376686';
  // A traveling haberdashery with a shuttered counter and scalloped canvas.
  oval(c, 6, -3, 148, 9, '#51355044');
  pin(c, 'M-120 -11 L-116 -129 Q-113 -160 -89 -168 L82 -168 Q115 -161 119 -131 L125 -11 Q95 0 -116 -5Z', '#edb75f');
  panel(c, -102,-135,202,99,12,'#4a4058');
  panel(c, -85,-115,56,63,8,'#628e87');
  paint(c,'M-73 -86 H-63 V-96 H-54 V-86 H-44 V-77 H-54 V-67 H-63 V-77 H-73Z','#fcf4c8',null);
  // The little shopkeeper blinks between purchases.
  pin(c,'M3 -55 Q-6 -75 5 -90 Q-6 -105 3 -112 Q12 -115 23 -101 Q37 -108 47 -98 Q59 -115 70 -105 Q79 -96 68 -85 Q78 -64 61 -52Z','#dc865b',3);
  paint(c,'M13 -70 Q28 -82 35 -69 Q50 -80 62 -70 Q59 -53 39 -50 Q19 -50 13 -70Z','#ffe6b2',null);
  const blink = Math.sin(t * 2.6) > .985 ? 1 : 3;
  oval(c,23,-80,3,blink,ink); oval(c,52,-81,3,blink,ink);
  oval(c,38,-71,4,3,ink);
  panel(c,-116,-51,231,14,6,brass);
  pin(c,'M-119 -151 Q-114 -183 -83 -192 Q0 -213 83 -193 Q113 -187 121 -154 L130 -125 Q118 -110 103 -125 Q88 -109 73 -125 Q56 -111 40 -125 Q22 -110 7 -125 Q-10 -110 -27 -125 Q-42 -111 -59 -125 Q-76 -109 -91 -125 Q-109 -111 -128 -125Z',roof,6);
  for(const xx of [-90,-33,27,86]){
    c.save(); c.translate(xx,0);
    paint(c,'M-9 -174 Q1 -180 9 -180 L4 -139 Q-3 -132 -16 -137Z','#fff0c9',null);
    c.restore();
  }
  paint(c,'M-114 -150 Q-58 -166 33 -156',null,glint,3);
  panel(c,-88,-204,176,35,14,'#ffdf9e',ink,4);
  label('THE PIT STOP',0,-181,'#fff3dc',16);
  panel(c,-119,-17,243,13,5,shade);
  c.restore();
}

export function drawDroid(c, e, t) {
  const shell = e.team ? '#f15d68' : '#329fda';
  c.save(); c.translate(e.x,e.y);
  c.scale(e.face * (e.siege ? 1.22 : 1), e.siege ? 1.22 : 1);
  c.lineJoin = c.lineCap = 'round';
  for(const x of [-17,0,16]){
    const step = Math.sin(t * 13 + x) * 3;
    c.save(); c.translate(x + step,0);
    paint(c,'M0 -16 Q-5 -13 -5 -4 L-10 -2',null,ink,4);
    c.restore();
  }
  pin(c,'M-28 -15 C-32 -35 -17 -49 1 -48 C22 -49 32 -36 31 -19 Q15 -10 -25 -12Z',shell,4);
  paint(c,'M-25 -24 Q-15 -45 3 -43',null,'#ffebce',3);
  paint(c,'M-3 -44 Q-1 -28 12 -16',null,ink,2);
  oval(c,-14,-26,4,5,ink);
  panel(c,12,-31,28,15,6,'#4b4358',ink,2);
  panel(c,16,-28,15,5,2,'#fff0ac',null);
  if(e.siege){
    pin(c,'M-15 -45 L-14 -57 Q0 -65 23 -60 L25 -49 Q8 -42 -15 -45Z','#e8af66',3);
    paint(c,'M0 -55 L18 -56',null,glint,2);
  }
  c.restore();
  if(e.hp<e.maxHp*.95){
    const y=e.y-(e.siege?87:59);
    panel(c,e.x-19,y,38,6,2,ink,null);
    c.fillStyle=TEAM[e.team]; c.fillRect(e.x-17,y+1,34*Math.max(0,e.hp/e.maxHp),3);
  }
}
