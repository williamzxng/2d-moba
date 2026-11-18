import {MAP, W, TEAM, clamp} from './data.js';
import {ink, paint, oval, panel} from './base-art.js';

const peak='M-26 120 L26 81 71 79 107 44 164 29 190 -13 211 -20 251 -75 274 -82 313 -131 354 -132 377 -153 399 -145 436 -64 474 -41 495 5 532 29 579 35 622 78 681 80 698 300 -26 300Z';
const litPeak='M166 30 L196 -5 218 -7 258 -59 277 -65 319 -120 357 -120 379 -145 347 -89 322 -80 281 -38 251 -33 223 2Z';
const cliffs='M-8 18 L45 2 122 -3 182 -31 225 -40 280 -45 343 -81 370 -87 432 -81 461 -92 518 -66 558 -44 600 -40 649 -15 665 -8 665 225 -8 225Z';
const blade='M-9 -12 L1 -79 9 -94 29 -91 32 -75 15 -19 6 -8Z';

function bands(width,scroll,spacing,draw){
  const start=Math.floor(scroll/spacing)-1;
  for(let i=start;i<=Math.ceil((scroll+width)/spacing);i++) draw(i,i*spacing-scroll);
}

function palette(high,low,t) {
  const rgb=high.map((value,i)=>Math.round(value+(low[i]-value)*t));
  return 'rgb('+rgb.join(',')+')';
}

function antenna(c,x,y,s,color) {
  c.save(); c.translate(x,y); c.scale(s,s);
  paint(c,'M-27 0 L-11 -118 -6 -131 -5 -197 -3 -220 0 -196 2 -129 9 -118 25 0 17 0 6 -76 -2 -43 -16 -8 -17 0Z',color,null);
  paint(c,'M-10 -111 H12 V-102 H-10Z M-20 -84 H22 V-79 H-20Z M-14 -122 L-29 -145 -24 -149 -4 -129Z',color,null);
  c.restore();
}

export function backdrop(c,w,h,camera) {
  const depth=clamp((camera.y-MAP.upper)/(MAP.floor-MAP.upper),0,1);
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,palette([46,131,172],[107,168,181],depth));
  sky.addColorStop(.67,palette([148,212,217],[197,213,194],depth));
  sky.addColorStop(1,'#eddfbd');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  c.save();
  const scale=h/760; c.scale(scale,scale);
  const width=w/scale;
  const horizon=494-depth*170;
  oval(c,width*.74-camera.x*.009,109-depth*90,38,38,'#ffe6b3');
  bands(width,camera.x*.06,630,(i,x)=>{
    c.save(); c.translate(x,145+Math.sin(i*1.7)*55-depth*100);
    paint(c,'M0 0 Q29 -8 58 -7 Q90 -23 118 -16 L145 -20 166 -16 Q191 -16 209 -8 L192 -6 127 -7 83 -2Z','#def0e8',null);
    paint(c,'M-29 10 L8 5 58 6 38 10Z','#d5e8de',null);
    c.restore();
  });
  bands(width,camera.x*.14,676,(i,x)=>{
    c.save(); c.translate(x,horizon+Math.sin(i*1.9)*23);
    paint(c,peak,'#8faeb0',null); paint(c,litPeak,'#bfccc0',null);
    c.restore();
  });
  const shore=horizon+112;
  c.fillStyle='#88bcb9'; c.fillRect(0,shore,width,760-shore);
  bands(width,camera.x*.19,389,(i,x)=>{
    c.save(); c.translate(x,shore+17+(i%3+3)%3*13);
    paint(c,'M12 0 L84 -2 111 0 58 3Z M144 11 L179 9 198 11Z','#c4dace',null);
    c.restore();
  });
  bands(width,camera.x*.26,648,(i,x)=>{
    c.save(); c.translate(x,shore+137-depth*30);
    paint(c,cliffs,'#789b97',null);
    paint(c,'M130 1 L183 -26 226 -35 276 -40 344 -75 373 -80 432 -74 461 -87 474 -79 434 -68 374 -72 349 -63 277 -32 228 -27 183 -19Z','#a7bba7',null);
    if(i%2===0) antenna(c,367,-84,.78,'#799a9c');
    c.restore();
  });
  c.restore();
}

function grating(c,w) {
  panel(c,0,0,w,16,3,'#2b5968',ink,2.5);
  panel(c,2,1,w-4,4,1,'#80e4d2',null);
  for(let x=25;x<w-12;x+=76) {
    c.save(); c.translate(x,8);
    paint(c,'M-9 -2 L-5 -2 0 1 5 -2 9 -2 0 5Z','#b2f2df',null);
    c.restore();
  }
}

export function terrain(c,p) {
  c.save(); c.translate(p.x,p.y);
  if(p.drop) { grating(c,p.w); c.restore(); return; }
  const floor=p.kind==='floor';
  const w=p.w,h=p.h;
  const upland=p.y<=MAP.upper+100;
  panel(c,0,1,w,h-1,3,upland?'#506677':'#856d69',ink,3.5);
  const transform=c.getTransform();
  const left=clamp(-transform.e/transform.a,0,w),right=clamp((c.canvas.width-transform.e)/transform.a,0,w);
  c.save(); c.beginPath(); c.rect(1,3,w-2,h-4); c.clip();
  for(let i=Math.floor(left/320);i<=Math.ceil(right/320);i++) {
    c.save(); c.translate(i*320,0);
    if(upland){
      paint(c,'M0 22 H320 V46 H280 L246 75 H68 L38 46 H0Z','#3c5061',null);
      paint(c,'M30 20 H285 L267 35 H187 L170 49 H67Z','#768e96',null);
      paint(c,'M22 55 L62 89 H90 M202 92 H265 L297 63',null,'#344956',3);
      paint(c,'M228 24 H258 L252 28 H222Z','#bad1ca',null);
    }else{
      paint(c,'M-1 32 L66 23 107 43 155 46 199 31 253 39 287 24 321 25 321 72 294 69 261 87 204 69 132 83 71 58 -1 74Z','#695d65',null);
      paint(c,'M42 37 L68 29 96 44 72 40Z M201 42 L237 44 260 55 224 48Z','#c19681',null);
      if(floor) paint(c,'M0 142 L70 117 131 135 222 125 268 113 320 121 320 155 262 151 221 171 141 174 74 150 0 184Z','#715c61',null);
    }
    c.restore();
  }
  c.restore();
  panel(c,0,0,w,12,2,upland?'#aec3bd':'#b3b8a0',ink,2);
  c.fillStyle=upland?'#f3c17f':'#ead1a2'; c.fillRect(2,1,w-4,3);
  c.restore();
}

function turbine(c,x,y,r,time) {
  c.save(); c.translate(x,y); c.scale(r/100,r/100);
  oval(c,0,0,104,104,'#4f7180','#73949a',7);
  oval(c,0,0,90,90,'#365866','#607c86',3);
  c.rotate(time*.54);
  for(let i=0;i<6;i++) { paint(c,blade,'#82a5a7',null); c.rotate(Math.PI/3); }
  oval(c,0,0,20,20,'#4c7280','#a0bbaf',4); c.restore();
}

function shaft(c,x,t){
  const height=MAP.floor-MAP.upper;
  c.save(); c.translate(x,MAP.upper);
  // The twin hydro conduits descend through the entire playable lift.
  for(const side of [-1,1]){
    c.save(); c.scale(side,1); c.fillStyle='#789799'; c.fillRect(307,0,51,height);
    c.fillStyle='#9bb4ad'; c.fillRect(310,0,9,height);
    c.fillStyle='#557785'; c.fillRect(348,0,8,height);
    for(let y=95;y<height-12;y+=210){
      panel(c,301,y,63,10,2,'#69838c',null);
      c.fillStyle='#c6b795'; c.fillRect(306,y+1,10,4);
    }
    c.restore();
  }
  c.fillStyle='#77959a'; c.fillRect(-317,height*.46,635,15);
  c.fillRect(-317,height*.46+63,635,8);
  c.save(); c.translate(-318,height*.46);
  for(let i=0;i<5;i++){
    paint(c,'M0 14 H10 L65 55 112 14 H125 L67 62 H60Z','#789398',null);
    c.translate(127,0);
  }
  c.restore();
  turbine(c,-338,height*.46+18,97,t);
  turbine(c,335,height-141,105,t);
  c.restore();
}

export function landmarks(c,g,left,right) {
  if(W/2>left-510 && W/2<right+510) shaft(c,W/2,g.time);
  for(const x of MAP.topGates) {
    if(x<left-280 || x>right+280) continue;
    antenna(c,x+(x<W/2?-140:140),MAP.upper,1.4,'#65858d');
  }
  for(const x of MAP.outerGates) {
    if(x<left-260 || x>right+260) continue;
    c.save(); c.translate(x+(x<W/2?-195:195),MAP.floor);
    paint(c,'M-37 0 L-35 -100 -13 -127 80 -127 80 -113 -3 -110 -16 -94 -16 0Z','#729391',null);
    paint(c,'M-26 -84 L-8 -105 76 -105 M-29 -78 L-29 -2',null,'#b0b8a8',4);
    c.restore();
  }
}

function core(c,e,g){
  const color=TEAM[e.team];
  paint(c,'M-92 -3 L-88 -32 -68 -51 -63 -216 -37 -258 -18 -268 26 -268 54 -247 70 -223 73 -48 94 -25 97 -3Z','#576d7b',ink,5);
  paint(c,'M-60 -202 L-61 -217 -33 -251 39 -251 62 -223 60 -204Z',color,ink,3);
  paint(c,'M-49 -191 L-33 -208 H36 L50 -189 52 -78 39 -59 H-34 L-49 -74Z','#203949',ink,4);
  paint(c,'M-35 -183 L-25 -194 H28 L36 -181 V-88 L25 -73 H-23 L-35 -85Z','#417687');
  c.save(); c.translate(0,-133); c.scale(1,1+.045*Math.sin(g.time*3));
  paint(c,'M0 -52 L20 -23 13 20 0 45 -15 18 -19 -24Z','#77e7e3',ink,3);
  paint(c,'M0 -45 L5 -17 0 32 -11 13 -12 -21Z','#d2fdeb',null);
  c.restore();
  paint(c,'M-67 -51 L64 -51 87 -27 H-82Z',color,ink,3);
  paint(c,'M-40 -31 H43 L51 -23 H-50Z','#283f50',null);
  if(g.coreLocked(e)) oval(c,0,-143,114,163,null,color+'80',2.5);
}

function railTurret(c,e){
  const color=TEAM[e.team],f=e.team?-1:1;
  c.save(); c.scale(f,1);
  paint(c,'M-80 -3 L-73 -28 -40 -40 -31 -145 -46 -175 -31 -198 27 -195 43 -165 24 -136 42 -39 74 -27 83 -3Z','#536a79',ink,5);
  paint(c,'M-66 -25 L-38 -37 40 -37 63 -26 47 -18 -58 -17Z',color,ink,3);
  paint(c,'M-26 -138 L-12 -140 -9 -54 -31 -46Z','#adc3bb',null);
  paint(c,'M-18 -107 L17 -125 24 -80 -8 -67Z','#263f51',ink,2);
  paint(c,'M-36 -146 L-44 -192 -26 -223 17 -220 46 -190 41 -158 19 -146Z',color,ink,4);
  paint(c,'M-29 -190 L-16 -210 12 -209 22 -197Z','#c3ddd1',null);
  paint(c,'M-27 -165 L27 -177 31 -162 17 -152 -24 -148Z','#385363',null);
  c.restore();
  const angle=e.target?Math.atan2(e.target.y-e.target.h*.55-e.y+178,e.target.x-e.x):e.team?Math.PI:0;
  c.save(); c.translate(0,-178); c.rotate(angle); c.translate(-Math.max(0,e.anim||0)*23,0);
  paint(c,'M-17 -16 L2 -30 40 -31 53 -22 111 -23 131 -14 129 13 52 17 36 25 -6 24 -19 12Z','#3a5061',ink,4);
  paint(c,'M-9 -17 L3 -25 38 -26 46 -18 107 -19 120 -13 48 -10 20 -14Z','#acbdb8',null);
  paint(c,'M29 -7 H118 V-2 H28Z',color,null);
  paint(c,'M49 8 H116 L108 13 46 15Z','#849b9f',null);
  oval(c,0,0,12,12,'#798e92',ink,3);
  if(e.anim>.09) paint(c,'M131 -5 L145 -9 142 -3 178 0 145 4 151 10 130 6Z','#ffde8d',null);
  c.restore();
}

export function tower(c,e,g) {
  c.save(); c.translate(e.x,e.y); c.lineJoin='bevel';
  oval(c,5,-3,95,8,'#32445042');
  if(!e.alive) paint(c,'M-83 -1 L-68 -18 -49 -15 -58 -45 -40 -41 -24 -19 9 -27 29 -17 58 -33 68 -23 56 -13 76 -9 85 -1Z','#637079',ink,4);
  else if(e.type==='core') core(c,e,g);
  else railTurret(c,e);
  c.restore();
}
