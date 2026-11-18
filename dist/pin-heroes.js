// Original hard-enamel mascot drawings. The silhouette gets a dark casting edge
// and a thin brass lip; interior features use a single dark engraved line.
const ink = '#33242d';
const brass = '#e0b77d';
const cream = '#fff2ce';
const paths = new Map();

function path(data) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
  return paths.get(data);
}

function pin(c, data, color) {
  const p = path(data);
  c.fillStyle = color;
  c.fill(p);
  c.strokeStyle = ink;
  c.lineWidth = 3.7;
  c.stroke(p);
  c.strokeStyle = brass;
  c.lineWidth = 1.05;
  c.stroke(p);
}

function fill(c, data, color) {
  c.fillStyle = color;
  c.fill(path(data));
}

function line(c, data, color = ink, width = 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(path(data));
}

function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function eye(c, x, y, mood, blink) {
  c.save();
  c.translate(x, y);
  c.scale(1, blink < .3 ? .18 : 1);
  const shape = mood === 'sly' ? 'M-7 -4 Q0 -2 7 -8 Q10 5 2 6 Q-4 7 -7 -4Z'
    : mood === 'fierce' ? 'M-7 -7 L8 -1 Q5 8 -2 6 Q-7 4 -7 -7Z'
    : 'M-6 1 Q-7 -8 1 -9 Q8 -9 8 -1 Q8 6 2 6 Q-4 7 -6 1Z';
  fill(c,shape,'#fff4d8');
  line(c,shape,ink,1.6);
  oval(c,4,0,2.6,4,ink);
  oval(c,4.7,-1.7,.9,1,'white');
  c.restore();
}

function shoes(c, m, color, width = 17, leap = 1) {
  for (const side of [-1, 1]) {
    const phase = m.phase + (side > 0 ? 0 : Math.PI);
    const walking = m.moving ? m.pace : 0;
    const stride = Math.sin(phase) * walking * leap;
    c.save();
    c.translate(side * width + stride * 10, -4 - Math.max(0, Math.cos(phase)) * walking * 9);
    if (m.air) c.translate(side * (m.rising ? 5 : 3), side > 0 ? -10 : -4);
    c.rotate(stride * .32 + (m.air ? side * .22 : 0));
    pin(c,'M-8 -22 Q-1 -25 6 -20 L6 -8 Q18 -10 19 -4 Q20 1 11 2 L-5 2 Q-11 1 -10 -6Z',color);
    line(c,'M1 -4 Q7 -6 11 -5',cream,1.6);
    c.restore();
  }
}

function muzzle(c, m, pose, draw) {
  c.save();
  // On the tray the hero rests the weapon at their side. In battle the
  // barrel keeps its simulation pivot while the face overlaps the near hand.
  const lift = m.portrait ? pose.y * .57 : pose.y;
  c.translate(pose.x, -lift);
  c.rotate(m.portrait ? .17 : m.aim);
  c.translate(-2.5 * m.recoil, 0);
  draw(c);
  if (m.firing) {
    c.translate(pose.length,0);
    fill(c,'M0 -4 L11 -8 L8 -3 L22 0 L9 3 L12 9 L0 4Z','#ffed86');
    fill(c,'M0 -2 L12 0 L0 2Z','#fff9e3');
  }
  c.restore();
}

function rook(c, m, pose) {
  shoes(c,m,'#964d44',14);
  pin(c,'M-14 -45 Q-40 -30 -49 -58 Q-54 -80 -65 -73 Q-77 -60 -60 -33 Q-43 -11 -16 -24Z','#ef8751');
  fill(c,'M-50 -60 Q-55 -78 -65 -71 Q-71 -66 -66 -53 L-62 -58 L-58 -52 L-56 -59Z','#633a4f');
  pin(c,'M-21 -68 Q-37 -51 -34 -19 L-20 -24 Q-8 -12 9 -15 L27 -12 Q31 -32 17 -66Z','#c25f44');
  fill(c,'M-12 -56 Q7 -52 13 -57 L14 -26 Q2 -19 -11 -27Z','#fff0c9');
  muzzle(c,m,pose,ctx => {
    pin(ctx,'M7 2 Q7 -8 17 -8 L48 -8 Q53 -8 53 -3 L53 4 L26 5 L19 17 L10 16 L13 6Z','#459c9d');
    pin(ctx,'M20 -7 Q28 -11 32 -4 Q34 3 27 6 Q17 7 17 0Z','#ecb75f');
    pin(ctx,'M-6 7 Q-2 -1 8 1 L16 4 Q21 13 13 16 Q1 18 -5 14Z','#f0a95e');
    line(ctx,'M36 -5 H49',cream,1.8);
  });
  pin(c,'M-33 -100 Q-46 -122 -33 -125 Q-20 -127 -13 -112 Q0 -118 14 -109 Q23 -103 25 -90 L44 -84 Q43 -70 26 -68 Q17 -57 -3 -59 Q-26 -61 -34 -76 L-39 -79 L-34 -84Z','#ed9851');
  fill(c,'M-31 -91 Q-22 -97 -18 -103 Q-18 -83 -5 -74 Q1 -79 17 -81 L41 -84 Q38 -72 25 -71 Q15 -61 0 -62 Q-19 -65 -26 -78 L-32 -77Z',cream);
  fill(c,'M30 -85 Q35 -91 45 -86 Q46 -79 39 -77Z',ink);
  eye(c,-11,-91,'sly',m.blink);
  eye(c,10,-92,'sly',m.blink);
  line(c,'M-18 -97 Q-13 -101 -8 -99',ink,1.7);
  fill(c,'M3 -74 Q15 -67 31 -78 Q23 -61 12 -65 Q5 -67 3 -74Z',ink);
  fill(c,'M12 -68 Q15 -73 22 -71 Q18 -65 12 -68Z','#ee928a');
  line(c,'M-13 -77 L-10 -76 M-17 -73 L-14 -72','#bc7253',1.4);
  pin(c,'M-47 -104 Q-34 -99 -24 -104 L-19 -124 Q-16 -132 -7 -125 Q-1 -120 8 -125 Q14 -127 17 -119 L20 -105 Q31 -102 41 -113 Q42 -95 17 -96 Q-25 -91 -47 -104Z','#935945');
  fill(c,'M-23 -107 Q-4 -102 18 -110 L20 -104 Q0 -98 -25 -102Z','#f5bd65');
  line(c,'M-14 -121 Q-12 -126 -8 -122',cream,2);
  pin(c,'M-27 -66 Q-4 -57 19 -68 Q16 -55 1 -52 L-13 -39 L-16 -53 L-30 -54Z','#f26459');

}

function vex(c, m, pose) {
  shoes(c,m,'#a463bb',17);
  c.save();
  c.rotate(Math.sin(m.time * 3) * .025);
  pin(c,'M-13 -32 Q-43 -12 -60 -26 Q-81 -42 -67 -61 Q-55 -75 -43 -66 Q-30 -55 -40 -45 Q-49 -36 -57 -46 Q-51 -43 -48 -49 Q-45 -56 -53 -57 Q-62 -58 -63 -48 Q-63 -28 -39 -33 L-18 -48Z','#bd7ad8');
  line(c,'M-68 -48 Q-69 -61 -57 -65','#edc6f3',2.5);
  c.restore();
  pin(c,'M-32 -48 Q-43 -25 -20 -17 Q1 -9 20 -20 Q28 -28 23 -48Z','#bb7dd4');
  fill(c,'M-12 -36 Q5 -39 18 -47 Q21 -28 4 -23 Q-10 -20 -12 -36Z','#f6c3d4');
  pin(c,'M-35 -53 Q-45 -65 -34 -82 Q-29 -92 -31 -103 Q-22 -103 -17 -95 Q-9 -107 -9 -113 Q2 -107 3 -99 Q16 -103 27 -93 Q34 -86 34 -76 L45 -69 Q50 -61 39 -56 Q24 -45 8 -45 Q-16 -38 -35 -53Z','#ca82db');
  fill(c,'M-26 -56 Q-17 -51 -7 -55 Q11 -67 43 -67 Q46 -58 28 -52 Q0 -38 -26 -56Z','#f9c8d2');
  eye(c,19,-78,'sly',m.blink);
  line(c,'M-3 -58 Q17 -51 33 -61',ink,2.4);
  oval(c,37,-69,1.7,1.3,ink);
  line(c,'M-30 -76 Q-28 -85 -23 -87','#f8c9ea',3);
  pin(c,'M-31 -47 Q-7 -36 11 -46 L6 -39 Q-3 -36 -10 -37 L-32 -28 L-28 -36 L-43 -36Z','#456078');
  muzzle(c,m,pose,ctx => {
    pin(ctx,'M8 17 Q15 8 14 1 L31 -7 Q39 -10 46 -17 Q42 -3 20 8 L17 16Z','#98dbbd');
    line(ctx,'M21 3 L39 -9',cream,1.5);
    pin(ctx,'M-7 7 Q-5 1 3 2 L12 4 Q18 9 12 15 Q6 20 -3 17Z','#cb87dc');
  });
}

function bront(c, m, pose) {
  shoes(c,m,'#625578',24,.65);
  pin(c,'M-44 -61 L-50 -88 Q-52 -96 -43 -97 L-27 -98 L-23 -107 Q-20 -115 -12 -113 L-2 -107 L6 -89 L14 -63Z','#53617b');
  pin(c,'M-46 -88 L-47 -98 Q-46 -105 -40 -109 Q-34 -106 -32 -98 L-33 -89Z','#ff855e');
  pin(c,'M-43 -60 Q-52 -36 -38 -17 Q-10 -6 23 -16 Q47 -21 45 -50 L34 -77Z','#74867a');
  pin(c,'M-21 -51 Q-5 -65 15 -58 Q31 -48 28 -29 Q4 -17 -16 -29Z','#ffd07a');
  line(c,'M-10 -48 L-8 -34 M0 -51 L1 -33 M10 -51 L12 -35',ink,3);
  muzzle(c,m,pose,ctx => {
    pin(ctx,'M16 -8 L37 -9 Q46 -8 48 -2 L48 5 L30 7 L22 13 L12 7Z','#677a78');
    line(ctx,'M30 -5 H41',cream,2);
    pin(ctx,'M-4 7 Q3 0 15 2 Q23 7 21 15 L16 22 Q4 26 -5 18Z','#c09c77');
  });
  pin(c,'M-29 -90 L-37 -106 Q-38 -112 -31 -112 L-11 -104 Q-2 -115 17 -106 Q26 -103 30 -94 L43 -83 L41 -62 Q34 -49 12 -50 Q-11 -48 -27 -60 Q-36 -69 -29 -90Z','#b1bc61');
  fill(c,'M-29 -105 L-22 -101 L-26 -94Z','#e38d78');
  eye(c,-9,-89,'fierce',m.blink);
  eye(c,13,-92,'fierce',m.blink);
  pin(c,'M8 -74 Q23 -85 37 -81 Q49 -79 46 -70 Q43 -59 25 -59 Q9 -58 6 -66 Q4 -71 8 -74Z','#f4b599');
  oval(c,24,-69,3.5,4.6,ink); oval(c,37,-72,3.2,4.4,ink);
  line(c,'M16 -77 Q21 -80 27 -79','#ffe8be',2.2);
  pin(c,'M1 -66 Q-10 -63 -13 -79 Q-18 -65 -10 -57 Q-2 -51 5 -59Z',cream);
  pin(c,'M38 -64 Q47 -63 51 -77 Q55 -61 45 -55Z',cream);
  pin(c,'M-45 -53 Q-56 -77 -39 -85 Q-19 -95 -10 -76 L-9 -61 Q-27 -55 -45 -53Z','#a8b779');
  line(c,'M-44 -71 Q-40 -80 -31 -81',cream,3);
  pin(c,'M-40 -62 Q-50 -61 -49 -45 L-46 -36 Q-34 -29 -17 -36 L-12 -47 Q-12 -59 -23 -64Z','#aa8b72');

}

function nova(c, m, pose) {
  shoes(c,m,'#eca34f',21,1.45);
  pin(c,'M-2 -43 Q-25 -48 -35 -33 Q-48 -18 -35 -14 Q-28 -11 -16 -18 L3 -27Z','#249c9b');
  pin(c,'M-16 -73 Q-34 -64 -33 -44 Q-32 -29 -16 -23 Q5 -18 21 -30 Q31 -41 26 -58Z','#3ac6bc');
  fill(c,'M0 -52 Q15 -56 24 -62 Q31 -40 14 -29 Q0 -23 -13 -32Z','#faf0b0');
  muzzle(c,m,pose,ctx => {
    pin(ctx,'M7 4 Q4 -7 15 -9 Q21 -11 26 -5 L40 -6 Q46 -6 46 0 L44 5 L24 6 L20 16 L12 16Z','#50b7c5');
    pin(ctx,'M19 -6 Q22 -10 27 -7 Q32 -2 28 5 L21 6Z','#fcca68');
    pin(ctx,'M-9 9 Q-5 2 3 3 L14 5 Q19 9 13 15 Q5 19 -5 16Z','#49cbbb');
    line(ctx,'M32 -3 H41',cream,1.8);
  });
  pin(c,'M-28 -91 Q-45 -95 -50 -108 Q-37 -109 -25 -104 Q-24 -118 -16 -122 Q-9 -115 -4 -109 Q6 -120 20 -117 Q36 -114 34 -96 Q51 -89 40 -77 Q33 -66 13 -65 Q-11 -61 -28 -73 Q-36 -79 -28 -91Z','#3ccac4');
  fill(c,'M-24 -81 Q-11 -84 -2 -85 Q13 -77 41 -88 Q45 -73 22 -69 Q-4 -61 -24 -81Z','#ffefb9');
  pin(c,'M-29 -96 Q-16 -106 -7 -105 Q0 -115 14 -116 Q27 -117 31 -109 Q35 -97 24 -91 Q11 -86 3 -92 L-25 -86Z','#ecad55');
  pin(c,'M4 -105 Q12 -113 23 -110 Q30 -108 27 -101 Q23 -94 14 -94 Q5 -94 4 -105Z','#a8ecdb');
  oval(c,20,-101,3.5,4.2,ink);
  line(c,'M11 -103 Q16 -108 20 -107','#d9ffff',2.6);
  line(c,'M9 -78 Q21 -71 30 -82',ink,2.4);
  oval(c,35,-88,1.5,1.2,ink);
  pin(c,'M-26 -70 Q-8 -60 10 -66 Q3 -54 -11 -56 L-30 -46 L-27 -55 L-44 -56Z','#fb9460');

}

function jet(c,x,y,m) {
  c.save();
  c.translate(x,y);
  if (m.flying || m.air) {
    const flare = .85 + Math.sin(m.time * 27) * .13;
    c.save(); c.scale(1,flare);
    fill(c,'M-7 15 Q-11 31 -4 44 L0 36 L4 48 Q11 32 6 15Z','#ffab4e');
    fill(c,'M-3 16 Q-6 29 1 36 Q5 26 3 16Z',cream);
    c.restore();
  }
  pin(c,'M-12 -23 Q-11 -40 -1 -44 Q12 -38 14 -20 L13 10 L7 20 L-8 20 L-13 10Z','#478e95');
  pin(c,'M-14 -9 Q-1 -13 14 -8 L14 2 Q0 -1 -13 4Z','#f2ab55');
  line(c,'M-8 -25 Q-8 -32 -3 -35','#d1f7df',2.8);
  c.restore();
}

function mox(c, m, pose) {
  shoes(c,m,'#7a5476',12);
  jet(c,-32,-69,m);
  jet(c,19,-71,m);
  pin(c,'M-21 -66 Q-30 -44 -18 -24 Q-6 -12 8 -18 Q25 -24 24 -52 L13 -68Z','#886492');
  pin(c,'M-15 -42 Q-4 -36 14 -42 L15 -35 Q0 -27 -16 -35Z','#54b6ac');
  muzzle(c,m,pose,ctx => {
    pin(ctx,'M6 6 Q4 -6 17 -7 L25 -6 L32 -10 L37 -6 L36 6 L30 9 L23 5 L16 12Z','#80bab5');
    line(ctx,'M28 -5 L33 -6',cream,2);
    pin(ctx,'M-6 11 Q-4 3 5 4 L15 8 Q19 15 11 18 Q0 21 -6 16Z','#ffce77');
  });
  pin(c,'M-27 -81 Q-39 -89 -33 -106 Q-24 -125 -6 -124 Q6 -133 15 -125 Q30 -122 35 -109 Q47 -83 27 -70 Q6 -56 -16 -67 Q-26 -72 -27 -81Z','#f7c464');
  fill(c,'M-26 -86 Q-19 -65 1 -65 Q17 -64 30 -79 Q19 -74 8 -76 Q-4 -80 -9 -85Z','#ed9f5e');
  eye(c,5,-111,'wide',m.blink);
  eye(c,-10,-94,'sly',m.blink);
  eye(c,20,-95,'sly',m.blink);
  line(c,'M-1 -79 Q6 -73 15 -83',ink,2.4);
  line(c,'M-27 -105 Q-25 -112 -20 -114',cream,3.1);
  pin(c,'M-24 -68 Q-2 -57 20 -69 L21 -60 Q-2 -49 -24 -60Z','#5bbbb5');

}

function luma(c, m, pose) {
  const flap = Math.sin(m.time * (m.air ? 9 : 3.8)) * .07;
  for (const sign of [-1,1]) {
    c.save();
    c.translate(-3,-74); c.scale(sign,1); c.rotate(flap);
    pin(c,'M0 7 Q10 -25 30 -36 Q53 -51 58 -35 Q62 -12 46 -1 Q60 16 42 29 Q26 41 8 32 Q1 38 -3 53 Q-10 33 0 7Z','#be87d4');
    fill(c,'M12 9 Q25 -18 46 -29 Q52 -15 42 -7 Q27 -4 12 9Z','#efa0a4');
    fill(c,'M13 15 Q31 4 44 8 Q44 23 31 26 Q21 25 13 15Z','#9771bf');
    fill(c,'M32 -23 Q34 -12 42 -13 Q33 -10 33 -4 Q29 -13 24 -12 Q32 -17 32 -23Z','#ffe7a5');
    line(c,'M44 -35 Q50 -40 53 -35',cream,2.5);
    c.restore();
  }
  pin(c,'M-9 -64 Q-19 -47 -17 -35 Q-15 -18 -5 -11 L0 -4 Q4 -12 9 -15 Q26 -32 16 -63Z','#a374ab');
  for (const y of [-46,-34,-23]) {
    c.save(); c.translate(0,y);
    line(c,'M-9 0 Q-1 4 9 -1','#f8d2bd',2.7); c.restore();
  }
  pin(c,'M-16 -100 Q-27 -109 -33 -119 Q-37 -124 -34 -129 Q-30 -131 -27 -125 L-23 -123 L-25 -131 Q-21 -130 -18 -121 L-15 -123 L-14 -110 L-8 -102Z','#d7a5d7');
  pin(c,'M3 -104 Q7 -119 15 -130 Q17 -136 20 -134 Q23 -132 21 -127 L27 -132 L26 -126 L22 -121 L27 -122 Q23 -115 17 -114 L9 -102Z','#d7a5d7');
  pin(c,'M-24 -90 Q-32 -103 -19 -109 Q-11 -114 0 -109 Q10 -116 22 -109 Q34 -105 33 -93 Q42 -84 31 -73 Q22 -64 11 -67 Q2 -60 -7 -67 Q-18 -62 -24 -71 Q-34 -77 -24 -90Z','#f1d2d3');
  eye(c,-8,-91,'sly',m.blink); eye(c,16,-92,'sly',m.blink);
  fill(c,'M-1 -81 Q5 -78 12 -84 Q9 -71 4 -73 Q0 -74 -1 -81Z',ink);
  pin(c,'M-21 -67 Q-14 -61 -7 -64 Q1 -58 9 -64 Q19 -61 25 -70 Q28 -57 17 -54 Q5 -44 -2 -54 Q-16 -48 -20 -57 Q-28 -59 -21 -67Z',cream);
  const focusX = pose.x + Math.cos(m.aim) * pose.length;
  const focusY = -pose.y + Math.sin(m.aim) * pose.length;
  c.beginPath(); c.moveTo(17,-62); c.quadraticCurveTo(40,-58,focusX,focusY+13);
  c.strokeStyle=ink; c.lineWidth=8; c.stroke();
  c.strokeStyle='#edc6c7'; c.lineWidth=4.5; c.stroke();
  c.save(); c.translate(focusX,focusY);
  pin(c,'M-11 -2 Q-11 -10 -3 -13 Q7 -17 12 -6 Q17 3 7 11 Q1 14 -6 10 Q-12 6 -11 -2Z','#61c9a3');
  fill(c,'M-2 -8 H3 V-3 H8 V2 H3 V7 H-2 V2 H-7 V-3 H-2Z','#fff6cc');
  if(m.firing) line(c,'M-14 2 Q-15 -13 -2 -16 M16 -4 Q20 8 8 15','#e4ffd4',2);
  c.restore();
}

const artists = [rook,vex,bront,nova,mox,luma];

export function paintPinHero(context, hero, motion, weaponPose) {
  artists[hero](context,motion,weaponPose);
}
