import {MAP, W, TEAM, clamp} from './data.js';
import {ink, paint, oval, panel} from './base-art.js';

const cloud = 'M-118 10 Q-147 6 -122 -2 Q-111 -18 -82 -14 Q-74 -34 -48 -24 Q-31 -73 3 -68 Q34 -66 38 -39 Q59 -45 72 -24 Q102 -30 110 -12 Q144 -11 150 0 Q127 9 97 9 Q36 12 -118 10Z';
const ridge = 'M-4 67 Q46 48 83 43 L135 2 169 7 198 -44 225 -42 257 -106 281 -104 299 -131 331 -127 350 -82 378 -73 394 -29 445 -37 487 25 534 13 580 49 644 62 644 270 -4 270Z';
const treeCrown = 'M-168 -10 Q-193 -27 -158 -44 Q-178 -77 -127 -82 Q-133 -115 -83 -104 Q-60 -147 -22 -119 Q10 -153 38 -122 Q78 -144 91 -104 Q141 -115 131 -85 Q176 -85 157 -57 Q201 -42 163 -25 Q146 3 94 -8 Q61 19 19 -1 Q-29 20 -67 3 Q-122 17 -168 -10Z';
const bush = 'M-55 0 Q-83 -12 -65 -25 Q-75 -42 -47 -41 Q-44 -69 -20 -48 Q0 -81 17 -49 Q46 -68 44 -36 Q76 -47 66 -24 Q84 -13 59 1Z';

function willow(c,x,y,s,flip,shadow,leaf) {
  c.save(); c.translate(x,y); c.scale(s*flip,s);
  paint(c,'M-44 0 Q-11 -62 -4 -140 Q-46 -153 -67 -185 Q-33 -161 3 -161 Q24 -209 0 -276 Q41 -247 36 -199 Q64 -203 91 -236 Q80 -188 37 -175 Q24 -74 50 0Z',shadow,null);
  c.save(); c.translate(19,-211); c.rotate(-.09);
  paint(c,treeCrown,leaf,null);
  paint(c,'M-151 -44 Q-109 -25 -79 -40 Q-53 -25 -21 -37 Q1 -13 48 -38 Q92 -24 117 -54 Q149 -46 154 -63 Q180 -38 153 -26 Q122 3 94 -8 Q61 19 19 -1 Q-29 20 -67 3 Q-129 12 -151 -9Z',shadow,null);
  c.restore(); c.restore();
}

function skyBand(c,width,scroll,interval,draw) {
  const start=Math.floor(scroll/interval)-1;
  for(let i=start;i<=Math.ceil((scroll+width)/interval)+1;i++) draw(i,i*interval-scroll);
}

export function backdrop(c,w,h,camera) {
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#59c7db'); sky.addColorStop(.58,'#b2e6d4'); sky.addColorStop(1,'#ffe6b4');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  c.save(); const s=h/760; c.scale(s,s);
  const width=w/s, low=clamp((camera.y-MAP.upper)/(MAP.floor-MAP.upper),0,1);
  const height=494-low*165;
  const sunX=width*.65-camera.x*.009;
  oval(c,sunX,90-low*34,48,48,'#fff0af');
  skyBand(c,width,camera.x*.065,555,(i,x)=>{
    c.save(); c.translate(x+110,142+Math.sin(i*2.7)*57-low*42);
    const scale=.55+(i%3+3)%3*.23; c.scale(scale,scale);
    paint(c,cloud,'#fff5d8',null);
    paint(c,'M-114 3 Q-50 7 -21 -5 Q22 5 38 -10 Q65 -2 89 -12 Q119 -4 149 0 Q128 13 -115 10Z','#d4eae1',null);
    c.restore();
  });
  // Sunset sandstone bluffs sit well behind the playable banks.
  skyBand(c,width,camera.x*.115,636,(i,x)=>{
    c.save(); c.translate(x,height+Math.sin(i*2.9)*25); paint(c,ridge,'#abc8bc',null);
    paint(c,'M166 11 L207 -28 223 -29 257 -95 280 -96 300 -124 331 -123 314 -107 300 -104 288 -77 262 -70 237 -18 209 -13 190 17Z','#d3d6b9',null);
    c.restore();
  });
  const riverY=height+96;
  c.fillStyle='#7ec9be'; c.fillRect(0,riverY,width,760-riverY);
  skyBand(c,width,camera.x*.17,305,(i,x)=>{
    c.save(); c.translate(x,riverY+23+(i%3+3)%3*17);
    paint(c,'M0 0 Q36 -5 81 0 L51 5Z M102 11 Q126 8 147 11 L126 14Z','#c6e7cb',null);
    c.restore();
  });
  skyBand(c,width,camera.x*.235,653,(i,x)=>{
    c.save(); c.translate(x,riverY+92);
    paint(c,'M-5 24 Q77 -17 142 -2 Q222 -48 292 -20 Q378 -51 426 -28 Q529 -53 660 16 L660 302 -5 302Z','#82b4a1',null);
    willow(c,102,20,.72+(i%2+2)%2*.27,i%2?-1:1,'#72a79b','#8abda2');
    c.restore();
  });
  c.restore();
}

function grating(c,w) {
  panel(c,0,0,w,15,5,'#286e76',ink,3);
  panel(c,4,1,w-8,4,2,'#9df1cc',null);
  for(let x=25;x<w-12;x+=72){
    c.save(); c.translate(x,8); paint(c,'M-7 -2 L0 3 7 -2',null,'#d2ffe3',2.8); c.restore();
  }
}

export function terrain(c,p) {
  c.save(); c.translate(p.x,p.y);
  if(p.drop) { grating(c,p.w); c.restore(); return; }
  const floor=p.kind==='floor', east=p.x>W/2;
  const clay=east?'#ab6874':'#ac705f', shade=east?'#8d586f':'#875563';
  const w=p.w,h=p.h;
  panel(c,0,1,w,h-1,5,clay,ink,4);
  const matrix=c.getTransform();
  const left=clamp(-matrix.e/matrix.a-8,0,w), right=clamp((c.canvas.width-matrix.e)/matrix.a+8,0,w);
  c.save(); c.beginPath(); c.rect(1,3,w-2,h-5); c.clip();
  for(let i=Math.floor(left/350)-1;i<=Math.ceil(right/350);i++) {
    c.save(); c.translate(i*350,0);
    paint(c,'M0 34 Q36 24 74 38 L104 55 145 44 Q185 46 208 29 L252 38 279 61 318 45 352 46 352 91 Q310 91 271 99 L240 76 179 80 141 88 92 69 52 73 0 62Z',shade,null);
    paint(c,'M24 46 L60 43 91 51 59 49Z M218 48 L246 49 264 61Z','#d89877',null);
    paint(c,'M0 2 H350 V19 Q329 22 302 16 L293 23 283 17 Q258 24 230 20 L215 34 203 22 Q167 30 146 21 Q116 28 92 21 L83 28 76 22 Q31 32 0 21Z',east?'#78b66c':'#6cb277','#425d50',2);
    if(floor) {
      paint(c,'M-12 127 Q77 101 137 122 Q206 147 267 136 L350 122 353 167 270 183 213 171 152 171 86 147 0 163Z',shade,null);
      paint(c,'M65 104 Q88 95 106 104 L85 108Z M252 205 L277 191 310 195 280 207Z','#ce9277',null);
    }
    c.restore();
  }
  c.restore();
  panel(c,0,0,w,7,3,'#d3e98a','#486650',1.5);
  c.restore();
}

function riverMill(c,x,y,t) {
  c.save(); c.translate(x,y);
  paint(c,'M-128 0 L-121 -148 -108 -138 -95 -7Z M86 0 L99 -151 117 -159 109 0Z','#7d9986',null);
  paint(c,'M-155 -138 L111 -165 143 -155 -121 -121Z','#94ab90',null);
  c.translate(-20,-113); c.rotate(t*.2);
  oval(c,0,0,91,91,null,'#739e96',9);
  for(let i=0;i<8;i++) {
    c.rotate(Math.PI/4);
    paint(c,'M-2 0 L-5 -91 -15 -100 13 -101 6 -88 2 0Z','#739e96',null);
  }
  oval(c,0,0,12,12,'#608a84'); c.restore();
}

function reed(c,x,y,flip) {
  c.save(); c.translate(x,y); c.scale(flip,1);
  paint(c,'M0 0 Q-16 -17 -40 -20 Q-22 -24 -9 -15 Q-27 -48 -22 -55 Q-8 -41 -2 -14 Q2 -44 16 -56 Q10 -32 9 -17 Q22 -37 36 -35 Q25 -18 12 0Z','#508c67',null);
  c.restore();
}

export function landmarks(c,g,left,right) {
  const mid=W/2;
  if(mid>=left-680 && mid<=right+680) {
    c.save(); c.translate(mid,MAP.upper);
    // Water drops continuously through the center shaft, joining the two lanes.
    for(const side of [-1,1]){
      c.save(); c.scale(side,1);
      paint(c,'M304 -108 Q326 -66 314 -7 C283 180 341 274 316 437 Q294 625 330 784 L403 789 C370 578 416 468 385 280 Q365 96 387 -7 Q392 -79 360 -108Z','#95dacf',null);
      paint(c,'M324 -51 Q336 -21 323 70 Q308 184 324 257 M357 355 Q371 400 357 484 M343 553 Q334 619 349 703',null,'#c5efdb',6);
      c.restore();
    }
    riverMill(c,440,MAP.floor-MAP.upper,g.time);
    c.restore();
  }
  for(const cache of MAP.health){
    if(cache.id.startsWith('crown') || cache.x<left-150 || cache.x>right+150) continue;
    const side=cache.x<mid?-1:1;
    c.save(); c.translate(cache.x+side*103,cache.y+34);
    reed(c,0,0,side);
    c.scale(.6,.6); paint(c,'M-4 -13 Q13 -46 10 -84',null,'#668957',4);
    oval(c,11,-88,6,15,'#a96951'); c.restore();
  }
}

function transmitter(c,e,g) {
  const color=e.team?'#ec5a63':'#309fcb';
  // The core is the station's on-air transmitter, with a pulsing glass tube.
  paint(c,'M-92 -6 L-84 -38 -57 -51 -60 -212 Q-66 -236 -37 -248 L-22 -272 16 -274 35 -252 Q64 -247 69 -225 L76 -51 95 -29 103 -5Z',color,ink,6);
  paint(c,'M-78 -34 L77 -45 91 -29 -83 -18Z','#fff0ae',ink,3);
  paint(c,'M-46 -206 Q-42 -229 -22 -229 L24 -230 Q46 -230 51 -207 L56 -79 -50 -71Z','#27394d',ink,4);
  paint(c,'M-35 -196 Q-30 -211 -10 -212 L20 -212 Q36 -210 37 -195 L40 -93 -37 -88Z','#65b7bd',ink,3);
  const pulse=(Math.sin(g.time*3)+1)/2;
  c.save(); c.translate(1,-149); c.scale(.83+pulse*.12,.83+pulse*.12);
  paint(c,'M10 -47 L-27 2 -5 0 -13 43 29 -11 8 -7Z','#ffda62',ink,4);
  c.restore();
  paint(c,'M-49 -64 L58 -71 M-45 -55 L59 -62',null,ink,4);
  paint(c,'M-14 -272 L-2 -312 4 -274Z','#e3c988',ink,4);
  oval(c,-1,-316,9,9,pulse>.4?'#ff8a68':'#e35c5a',ink,3);
  if(g.coreLocked(e)) oval(c,0,-148,120,174,null,TEAM[e.team]+'90',3);
}

function relay(c,e) {
  const teamColor=e.team?'#e65658':'#289ed9';
  const dark=e.team?'#9e465a':'#3a688f';
  const face=e.team?-1:1;
  c.save(); c.scale(face,1);
  paint(c,'M-72 -4 L-36 -169 -19 -180 -46 -6Z M43 -4 L7 -168 27 -162 70 -5Z',dark,ink,5);
  paint(c,'M-52 -45 L31 -116 M42 -56 L-25 -119 M-30 -129 L18 -161',null,ink,10);
  paint(c,'M-52 -45 L31 -116 M42 -56 L-25 -119 M-30 -129 L18 -161',null,'#e7b975',4);
  paint(c,'M-84 -2 L-78 -27 -42 -34 59 -31 81 -15 85 -2Z',teamColor,ink,5);
  // Crooked air vane and a hanging call lamp give the tower an asymmetrical read.
  paint(c,'M-29 -195 L-44 -263',null,ink,7);
  paint(c,'M-44 -258 Q-61 -268 -82 -251 Q-74 -247 -67 -247 L-77 -234 Q-60 -247 -42 -243Z','#ffd37d',ink,3);
  oval(c,-43,-264,5,5,'#f58057',ink);
  paint(c,'M-57 -159 L-58 -195 Q-60 -214 -44 -220 L16 -228 49 -213 60 -176 31 -152Z',teamColor,ink,5);
  paint(c,'M-55 -177 L47 -189 56 -176 27 -158 -53 -162Z',dark,null);
  paint(c,'M-39 -204 L11 -213 0 -204 -35 -198Z','#e9f6ce',null);
  c.restore();
  const angle=e.target?Math.atan2(e.target.y-e.target.h*.55-e.y+178,e.target.x-e.x):e.team?Math.PI:0;
  c.save(); c.translate(0,-178); c.rotate(angle); c.translate(-Math.max(0,e.anim||0)*23,0);
  paint(c,'M-14 -17 Q3 -31 20 -19 L32 -11 Q65 -11 101 -40 Q109 -44 117 -35 L126 31 Q120 42 106 35 Q71 13 31 14 L18 23 Q1 29 -14 15Z','#f4a454',ink,5);
  paint(c,'M27 5 Q65 6 105 24 L111 32 Q70 13 31 12Z','#d16f4b',null);
  paint(c,'M106 -37 Q119 -51 128 -28 Q140 0 133 31 Q128 47 118 33 Q101 7 106 -37Z','#753e48',ink,4);
  paint(c,'M114 -23 Q130 -5 125 21 Q117 10 114 -23Z','#37293b',null);
  oval(c,0,0,14,14,'#ffdf91',ink,4);
  if(e.anim>.09) paint(c,'M135 -6 L156 -16 152 -5 178 -2 153 6 159 18 136 7Z','#ffdf75',ink,2.5);
  c.restore();
}

export function tower(c,e,g) {
  c.save(); c.translate(e.x,e.y); c.lineJoin=c.lineCap='round';
  oval(c,5,-3,95,8,'#56395242');
  if(e.alive) {
    if(e.type==='core') transmitter(c,e,g);
    else relay(c,e);
  } else {
    paint(c,'M-83 -1 L-66 -21 -51 -17 -60 -47 -44 -41 -29 -18 -5 -25 12 -15 40 -33 57 -25 52 -16 72 -12 86 -1Z','#826368',ink,4);
    paint(c,'M-45 -18 L-24 -28 -12 -24 -28 -13Z','#d79a72',null);
  }
  c.restore();
}
