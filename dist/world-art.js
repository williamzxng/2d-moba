import {MAP, W, TEAM, QUARRY, MID_CAMPS, clamp} from './data.js';
import {ink, paint, oval, panel} from './base-art.js';

export const wayfindingFamily='"Barlow Condensed", Bahnschrift, "Arial Narrow", sans-serif';

export function zoneMarker(c,zone) {
  c.save();
  c.translate(zone.x,zone.y);
  c.font='700 15px '+wayfindingFamily;
  c.letterSpacing='.9px';
  c.textAlign='center';c.textBaseline='middle';
  const half=Math.ceil(c.measureText(zone.title).width/2)+11;
  c.beginPath();c.moveTo(-half,-11);c.lineTo(half-5,-11);c.lineTo(half,-6);
  c.lineTo(half,10);c.lineTo(-half+5,10);c.lineTo(-half,5);c.closePath();
  c.fillStyle='rgba(39,57,63,.86)';c.fill();
  c.fillStyle='#bdc5a7';c.fillRect(-half, -11, Math.min(19,half/2),2);
  c.fillStyle='#f1e7ca';c.fillText(zone.title,0,0);
  c.restore();
}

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

function ease(value) {
  const t=clamp(value,0,1); return t*t*(3-2*t);
}

// Three distances of scenery move at different rates. The open ends of the
// valley retain their sky, while the middle altitude enters a vaulted grotto.
function hollowBackdrop(c,width,camera) {
  const enclosure=ease((camera.y-390)/375)*ease((camera.x-1750)/1200)*ease((W-1750-camera.x)/1200);
  if(enclosure<.005)return;
  const copper=ease(1-Math.abs(camera.x-QUARRY.x)/2000);
  const low=ease((camera.y-1120)/365);
  c.save(); c.globalAlpha=enclosure;
  const air=c.createLinearGradient(0,0,0,760);
  air.addColorStop(0,palette([65,94,102],[108,100,96],copper));
  air.addColorStop(.52,palette([157,187,169],[199,178,145],copper));
  air.addColorStop(1,palette([115,152,145],[111,155,162],low));
  c.fillStyle=air;c.fillRect(0,0,width,760);
  const offset=(camera.y-880)*.09;

  bands(width,camera.x*.14,592,(i,x)=>{
    c.save(); c.translate(x,-offset);
    const y=440+Math.sin(i*2)*55;
    c.translate(0,y);
    paint(c,'M-3 320 V44 Q48 18 68 -47 L86 -78 91 -136 Q100 -166 122 -176 L151 -167 166 -144 179 -128 194 -56 219 -18 233 -21 253 -65 280 -75 302 -65 332 -21 342 5 385 14 410 5 434 -48 456 -59 478 -35 508 22 557 37 595 24 V320Z',palette([129,158,149],[164,152,131],copper),null);
    paint(c,'M81 -71 L99 -150 121 -167 145 -161 127 -147 113 -121 110 -94 98 -80Z M253 -58 L274 -72 289 -66 282 -60 268 -56 258 -42Z',palette([158,177,153],[186,168,138],copper),null);
    c.restore();
  });

  bands(width,camera.x*.23,760,(i,x)=>{
    c.save();c.translate(x,-offset*1.7+(i%2)*26);
    const canopy=palette([75,109,109],[109,106,96],copper);
    paint(c,'M-3 -200 H763 V56 Q715 66 691 107 L663 124 648 161 641 122 622 107 607 116 585 105 559 125 537 117 Q505 99 471 119 L450 135 432 131 420 145 398 129 375 125 348 153 338 178 328 156 307 175 290 168 270 192 260 164 242 135 214 144 203 131 174 148 161 134 146 144 125 122 109 129 94 101 70 99 54 80 34 84 17 69 -3 73Z',canopy,null);
    paint(c,'M47 76 Q81 36 105 35 Q141 31 160 5 Q172 -19 186 -34 Q177 0 166 20 Q155 41 118 47 Q85 52 70 87Z M626 110 Q665 72 667 43 Q672 3 696 -22 L682 40 Q681 80 650 119Z',palette([101,132,123],[136,124,107],copper),null);
    // Slack lianas end above the middle of the fighting space.
    paint(c,'M184 129 Q191 203 211 206 Q232 206 237 137 M238 126 Q241 187 251 201',null,'#729284',3.3);
    c.restore();
  });
  bands(width,camera.x*.34,910,(i,x)=>{
    c.save();c.translate(x,705-offset*2+Math.sin(i*1.4)*18);
    paint(c,'M-3 65 L-3 26 42 36 68 17 76 -5 101 -7 123 -31 142 -35 151 -59 177 -65 198 -81 237 -78 261 -62 286 -59 304 -36 337 -29 360 -11 419 0 446 -11 489 -9 520 -24 546 -18 582 3 618 8 642 3 662 -18 686 -22 705 -44 730 -46 750 -41 769 -48 809 -20 839 -27 875 8 913 19 V200 H-3Z',palette([96,134,128],[139,133,112],copper),null);
    c.restore();
  });
  c.restore();
}

function paintDistantLandscape(c,w,h,camera) {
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
  hollowBackdrop(c,width,camera);
  c.restore();
}

// Paint distant shapes into a small plate; resampling it softens the far bank
// while the foreground and characters retain their full device resolution.
const landscapePlates = new WeakMap();

function createPlate(canvas, width, height) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(width, height);
  const plate = canvas.ownerDocument?.createElement('canvas');
  if (!plate) return null;
  plate.width = width;
  plate.height = height;
  return plate;
}

export function backdrop(c, width, height, camera) {
  const plateHeight = 145;
  const plateWidth = Math.max(1, Math.ceil(width * plateHeight / height));
  let cached = landscapePlates.get(c);
  if (!cached || cached.width !== plateWidth) {
    const canvas = createPlate(c.canvas, plateWidth, plateHeight);
    const brush = canvas?.getContext('2d', {alpha:false});
    if (!brush) {
      paintDistantLandscape(c, width, height, camera);
      return;
    }
    cached = {canvas, brush, width:plateWidth, x:Infinity, y:Infinity};
    landscapePlates.set(c, cached);
  }
  // Hysteresis keeps a quiet camera from repeatedly dirtying the plate.
  if (Math.abs(camera.x-cached.x) >= 4 || Math.abs(camera.y-cached.y) >= 3) {
    paintDistantLandscape(cached.brush, plateWidth, plateHeight, camera);
    cached.brush.fillStyle = 'rgba(211,225,215,.14)';
    cached.brush.fillRect(0,0,plateWidth,plateHeight);
    cached.x = camera.x;
    cached.y = camera.y;
  }
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'medium';
  c.drawImage(cached.canvas,0,0,width,height);
  c.restore();
}

function visibleSpan(c,width) {
  const transform=c.getTransform();
  return [
    clamp(-transform.e/transform.a-30,0,width),
    clamp((c.canvas.width-transform.e)/transform.a+30,0,width)
  ];
}

function grate(c,width) {
  const rail = 9, back = -6, front = 7;
  const [left,right] = visibleSpan(c,width);
  // An open, tilted lattice distinguishes these from the plated solid decks.
  const top = 'M3 '+front+' L'+rail+' '+back+' H'+(width-3)+' L'+(width-rail)+' '+front+'Z';
  paint(c,top,'#59b7ae80','#267177',1.5);
  for(let x=Math.max(14,Math.floor((left-14)/40)*40+14);x<Math.min(width-16,right);x+=40) {
    c.save(); c.translate(x,0);
    paint(c,'M0 6 L9 -5 H13 L5 6Z','#9be5cc',null);
    c.restore();
  }
  panel(c,9,-8,width-12,4,1.8,'#b4f5da','#466d73',1);
  panel(c,1,6,width-9,9,4,'#315e6b',ink,2.2);
  c.fillStyle='#96f0d8'; c.fillRect(5,7,width-18,2);
  const cap=(x)=>{
    oval(c,x,10,5,5,'#91b8a9',ink,1.8);
    oval(c,x,10,2,2,'#3c6570');
  };
  cap(6); cap(width-12);
  for(let x=Math.max(36,Math.floor((left-36)/106)*106+36);x<Math.min(width-19,right);x+=106) {
    c.save(); c.translate(x,8);
    paint(c,'M-9 -1 H-5 L0 2 5 -1 H9 L0 6Z','#ceffdf',null);
    c.restore();
  }
}

function solidTop(c,p,front,back,lip) {
  const w=p.w;
  const natural=p.kind==='nest'||p.kind==='garden';
  const leftCorner=Math.min(lip,w/6);
  const tint=natural?'#bdac84':p.kind==='floor'?'#afaaa0':'#aec3c5';
  const top='M0 '+front+' L'+leftCorner+' '+back+' H'+(w-6)+' Q'+w+' '+back+' '+w+' '+(back+4)+' L'+(w-leftCorner)+' '+front+'Z';
  const topPath=paint(c,top,tint,ink,2.7);
  c.save(); c.clip(topPath);
  const [left,right]=visibleSpan(c,w);
  const interval=p.kind==='floor'?200:154;
  for(let x=Math.floor(left/interval)*interval;x<right+interval;x+=interval){
    c.save(); c.translate(x,0);
    if(natural) {
      paint(c,'M21 -6 L32 -9 59 -8 47 -4Z M86 4 L101 2 120 5 105 7Z','#d1bc90',null);
    } else {
      c.beginPath(); c.moveTo(30+lip,back); c.lineTo(30,front);
      c.strokeStyle='#798d92'; c.lineWidth=2; c.stroke();
      c.beginPath(); c.moveTo(33+lip,back); c.lineTo(33,front);
      c.strokeStyle='#c9dad4'; c.lineWidth=1.3; c.stroke();
      if(p.kind!=='floor') paint(c,'M70 0 H92 L96 -4 H74Z','#d4dfd6',null);
    }
    c.restore();
  }
  c.restore();
  // Pale far lip and dark, projected edge on the viewer's side.
  c.fillStyle=natural?'#dec895':'#d9dfd0';
  c.fillRect(leftCorner+1,back+1,w-leftCorner-9,2);
  panel(c,1,front,w-leftCorner,7,2, natural?'#937b60':'#677a83',ink,1.8);
  c.fillStyle=natural?'#e3bc86':'#e7c58f';
  c.fillRect(3,front+1,w-leftCorner-5,2);
  paint(c,'M'+(w-leftCorner)+' '+front+' L'+w+' '+(back+4)+' V'+(back+13)+' L'+(w-leftCorner)+' '+(front+7)+'Z','#475966',ink,1.5);
}

export function terrain(c,p) {
  c.save(); c.translate(p.x,p.y); c.lineJoin='round';
  if(p.drop){
    grate(c,p.w);
    if(p.kind==='well'){
      for(const x of [23,p.w/2,p.w-28]){
        c.save();c.translate(x,10);
        paint(c,'M-11 -4 L0 2 11 -4 V2 L0 9 -11 2Z','#e9db9f',ink,1.7);
        c.restore();
      }
    }
    c.restore();return;
  }
  const floor=p.kind==='floor', nest=p.kind==='nest'||p.kind==='garden';
  const metal=!nest && p.y<=MAP.upper+100;
  const back=floor?-20:nest?-12:-11;
  const front=floor?17:10;
  const lip=floor?30:19;
  const w=p.w,h=p.h;
  const face='M0 '+front+' H'+(w-lip)+' L'+w+' '+(back+4)+' V'+(h-14)+' L'+(w-14)+' '+h+' H10 L0 '+(h-9)+'Z';
  const facePath=paint(c,face,metal?'#52697a':nest?'#856b5f':'#826965',ink,3.8);
  c.save(); c.clip(facePath);
  const [left,right]=visibleSpan(c,w);
  for(let i=Math.floor(left/320);i<=Math.ceil(right/320);i++){
    c.save(); c.translate(i*320,front);
    if(metal) {
      paint(c,'M0 3 H320 V24 H273 L242 48 H75 L49 28 H0Z','#30495b',null);
      paint(c,'M28 15 H280 L256 31 H194 L169 47 H67Z','#799099',null);
      paint(c,'M10 47 L52 79 H92 M210 79 H266 L301 53',null,'#354c5d',3);
      paint(c,'M93 22 H130 L124 26 H87Z','#d3c49f',null);
    } else {
      paint(c,'M0 23 L58 12 110 33 157 37 201 20 254 29 291 16 321 18 321 55 276 70 237 55 170 63 128 56 86 58 41 48 0 58Z',nest?'#695b52':'#695962',null);
      paint(c,'M42 30 L66 23 94 38 72 34Z M207 34 L236 34 262 47 225 40Z',nest?'#d5ae78':'#be8e75',null);
      if(p.kind==='nest'){
        paint(c,'M118 22 L142 14 170 20 180 31 163 25 146 20 124 25Z M127 31 L146 23 163 30 151 29 135 34Z','#ceaa7e',null);
      }
      if(p.kind==='garden'){
        paint(c,'M-1 6 H320 V13 L281 12 253 18 215 15 181 19 117 13 82 18 42 13 14 17 -1 14Z','#557a68',null);
        paint(c,'M68 13 Q73 27 68 31 Q61 36 63 42 M76 14 Q83 28 76 40 M222 13 Q227 25 223 30',null,'#628270',2.5);
      }
      if(floor) paint(c,'M0 142 L70 117 131 135 222 125 268 113 320 121 320 155 262 151 221 171 141 174 74 150 0 184Z','#705d64',null);
    }
    c.restore();
  }
  c.restore();
  solidTop(c,p,front,back,lip);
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

function quarryWorks(c) {
  c.save(); c.translate(QUARRY.x,QUARRY.y);
  // Old extraction cuts climb up the far wall. Keep the center low and open.
  paint(c,'M-450 28 V-105 L-422 -116 -412 -190 -378 -198 -352 -269 -298 -274 -266 -218 -224 -211 -207 -157 -173 -151 -158 -94 -82 -83 -66 -49 82 -47 122 -73 174 -82 195 -147 240 -157 259 -216 295 -222 313 -256 355 -261 378 -218 405 -211 423 -147 450 -138 V33Z','#a4a39a',null);
  paint(c,'M-412 -179 L-370 -187 -352 -255 -331 -258 -352 -177 -395 -165 -407 -112 -430 -104Z M177 -80 L199 -138 246 -148 265 -203 286 -209 272 -140 216 -129 194 -83Z','#bcbaaa',null);
  paint(c,'M-440 -63 L-381 -81 -342 -74 -281 -97 -198 -108 -201 -98 -279 -84 -341 -65 -381 -70Z M212 -103 L266 -120 323 -116 379 -138 407 -132 375 -127 323 -106 269 -108Z','#8d918d',null);
  paint(c,'M290 -71 L302 -88 324 -92 319 -83 310 -81 304 -68Z M330 -99 L338 -110 348 -112 341 -101Z','#c7c59d',null);
  paint(c,'M299 -77 L305 -87 318 -89 311 -85 305 -83Z M337 -104 L340 -108 345 -110Z','#f2da9b',null);
  // A braced cable crane and suspended split bucket silhouette the west lip.
  c.translate(-313,0);
  paint(c,'M-49 -4 L-45 -32 -26 -39 -18 -223 -27 -233 -18 -249 0 -252 13 -238 3 -221 20 -39 37 -32 43 -4Z','#526f78','#49636d',3);
  paint(c,'M-15 -194 L-10 -201 -5 -167 -18 -174Z M-15 -164 L-4 -153 -15 -134Z M-13 -122 L-1 -139 3 -107Z M-16 -109 L1 -95 -18 -72Z M-17 -61 L3 -84 7 -48Z','#9eaa9e',null);
  paint(c,'M-66 -218 L-54 -246 -11 -257 123 -303 140 -298 144 -288 0 -223 -29 -205Z','#5b7580','#4f6870',3);
  paint(c,'M7 -247 L27 -254 15 -239Z M32 -256 L47 -260 32 -246Z M57 -265 L77 -271 56 -256Z M84 -275 L108 -282 83 -266Z','#aab5aa',null);
  paint(c,'M-63 -227 L-59 -250 -25 -255 -30 -231Z','#9f8c72','#596d72',3);
  paint(c,'M-52 -246 L-45 -247 -48 -233 -55 -232Z','#c5b68e',null);
  oval(c,-10,-238,10,10,'#86958d','#506971',3);
  paint(c,'M131 -290 V-180 M137 -290 V-180',null,'#5c7479',2);
  paint(c,'M123 -181 H145 L148 -169 137 -160 155 -146 151 -136 139 -147 132 -152 126 -147 115 -134 110 -142 123 -160 117 -169Z','#748984','#536971',3);
  c.restore();
}

function reedBed(c,x,y,side,size) {
  c.save(); c.translate(x,y); c.scale(side*size,size);
  paint(c,'M-19 4 Q-56 -33 -67 -79 Q-41 -72 -17 -28 Q-35 -76 -28 -113 Q-5 -73 0 -21 Q1 -90 24 -141 Q26 -91 11 -28 Q33 -70 61 -83 Q52 -49 27 -17 L15 5Z','#73978a',null);
  paint(c,'M-22 3 Q-41 -55 -57 -116 M-5 2 Q-7 -66 -1 -152 M4 1 Q27 -61 43 -105',null,'#64877d',3);
  paint(c,'M-61 -115 Q-69 -130 -66 -143 Q-54 -141 -51 -124 Q-49 -113 -53 -107Z M-7 -144 Q-13 -163 -2 -179 Q7 -173 6 -157 L2 -144Z M39 -104 Q42 -123 55 -131 Q60 -119 48 -103Z','#7b8c80',null);
  paint(c,'M-65 -135 L-60 -136 -55 -124 -58 -124Z M-4 -168 L1 -172 2 -164 -3 -160Z M48 -117 L53 -122 54 -118 48 -112Z','#c2b787',null);
  paint(c,'M-32 4 Q-44 -14 -49 -36 Q-29 -25 -20 -12 Q-24 -49 -16 -65 Q-3 -34 -3 -10 Q10 -37 29 -53 Q24 -27 10 -10 L27 -15 38 -17 23 3Z','#547e73',null);
  c.restore();
}

function shelfFootings(c,x,y,width,side) {
  const rise=MAP.floor-y;
  c.save();c.translate(x,y);c.scale(side,1);
  // Recessed rock columns meet the valley floor, with a light arch cut out
  // behind the lower combat lane. These silhouettes are behind walkable lips.
  c.save();c.scale(width/900,rise/550);
  paint(c,'M-450 15 H450 L414 82 375 98 354 157 325 170 319 276 340 344 345 445 370 489 396 551 H176 L210 484 215 411 194 364 201 258 182 206 126 158 52 135 -38 149 -101 169 -146 202 -165 266 -151 331 -173 378 -176 462 -145 550 H-428 L-389 486 -383 427 -369 386 -377 318 -359 251 -370 193 -407 151 -418 85Z','#728c88',null);
  paint(c,'M-411 61 L-376 96 -350 99 -340 163 -310 203 -324 260 -321 332 -342 383 -335 465 -359 522 -376 548 -391 548 -363 473 -365 390 -349 328 -351 269 -335 210 -367 161 -381 112Z M222 207 L251 169 314 154 329 119 370 101 349 140 321 169 268 186 239 218 229 263Z','#94a49a',null);
  paint(c,'M-152 545 L-178 492 -168 427 -184 381 -170 346 M311 448 L310 392 292 357 290 322',null,'#617e7e',4);
  c.restore();c.restore();
}

function waterworks(c) {
  c.save(); c.translate(W-QUARRY.x,QUARRY.y);
  // Flood-control sentinels and the curved header pipe frame the treatment bay.
  for(const [x,size] of [[-335,.72],[247,1]]){
    c.save(); c.translate(x,0); c.scale(size,size);
    paint(c,'M-56 0 V-160 Q-64 -178 -49 -191 L-25 -211 H25 L51 -191 Q63 -180 55 -158 V0Z','#728e93','#59757d',3);
    paint(c,'M-53 -161 Q1 -146 54 -161 V-146 Q0 -130 -53 -148Z M-52 -45 Q0 -32 53 -44 V-29 Q0 -16 -52 -29Z','#9daea0',null);
    paint(c,'M-40 -163 V-179 L-24 -195 H-12 L-21 -176 V-163Z M-39 -140 L-25 -138 V-52 L-39 -55Z','#a0b5aa',null);
    paint(c,'M19 -134 L41 -138 V-61 L19 -57Z','#5e7c83',null);
    c.restore();
  }
  paint(c,'M145 0 V-83 Q145 -118 176 -118 H224 V-97 H181 Q166 -97 166 -80 V0Z','#64858c','#526e78',3);
  paint(c,'M152 -85 Q152 -107 176 -109 H218',null,'#a6b9a8',3);
  c.restore();
}

function hangingRoots(c,x,y,side) {
  c.save(); c.translate(x,y);c.scale(side,1);
  paint(c,'M-290 0 H144 L118 30 89 37 61 65 28 76 11 98 5 129 -2 156 -8 136 -1 102 10 78 42 58 57 40 35 43 3 64 -18 69 -44 98 -37 72 -19 52 8 35 -38 43 -63 54 -96 57 -120 73 -132 104 -136 77 -126 58 -108 43 -158 46 -181 61 -212 64 -190 46 -157 30 -226 35 -242 44 -269 40Z','#72958a',null);
  paint(c,'M-226 23 Q-96 25 -29 11 M-77 46 Q-41 26 5 21 M76 31 Q57 57 25 70',null,'#92aa94',3);
  c.restore();
}

export function landmarks(c,g,left,right) {
  if(QUARRY.x>left-480 && QUARRY.x<right+480){
    shelfFootings(c,QUARRY.x,QUARRY.y,900,1);quarryWorks(c);
  }
  const worksX=W-QUARRY.x;
  if(worksX>left-480 && worksX<right+480){
    shelfFootings(c,worksX,QUARRY.y,900,-1);waterworks(c);
  }
  for(let i=0;i<MID_CAMPS.length;i+=2) {
    const side=i===0?1:-1;
    const outer=i===0?MID_CAMPS[i]:MID_CAMPS[i+1];
    const x=outer.x-side*165;
    if(x<left-850 || x>right+850) continue;
    const grotto=side===1?5915:W-5915;
    shelfFootings(c,grotto,MAP.jungle,380,side);
    hangingRoots(c,grotto-side*235,MAP.upper+82,side);
    reedBed(c,x,outer.y,side,1.06);
    reedBed(c,x+side*87,outer.y,-side,.58);
  }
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

function crusherClaw(c, side, charge, slam) {
  c.save();
  c.scale(side,1);
  c.translate(38,-58);
  c.rotate(.16-charge*.97+slam*.52);
  paint(c,'M-4 -10 Q8 -19 21 -11 L39 -4 35 10 17 11 -1 5Z','#895342',ink,4);
  oval(c,24,-3,8,8,'#b58c64',ink,2.5);
  c.translate(33,1);
  if(side<0) c.scale(.82,.82);
  paint(c,'M-10 -11 Q-4 -32 15 -33 Q34 -34 51 -20 L60 -9 38 -12 28 -7 13 0 6 11 -6 8Z','#cf713b',ink,4);
  paint(c,'M-5 -13 Q2 -31 16 -30 Q33 -30 43 -21 L20 -24 5 -18Z','#ffc071',null);
  paint(c,'M-9 2 Q-7 18 7 23 Q28 28 50 11 L55 3 32 9 17 6 13 -2Z','#ae5734',ink,4);
  paint(c,'M14 -2 L27 -10 35 -10 32 -5 26 -4 23 0 19 0Z','#ffe6ad',null);
  c.restore();
}

export function drawBoss(c,e,time) {
  const charge=e.windup>0?1-.8*clamp(e.windup/.8,0,1):0;
  const slam=clamp((e.anim||0)/.32,0,1);
  const bob=Math.sin(time*2.8)*1.8;
  c.save();
  c.translate(e.x,e.y);
  c.scale(e.face||1,1);
  c.lineJoin='round';
  oval(c,0,0,76,8,'#22303e48');
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    for(let i=0;i<3;i++){
      c.save(); c.translate(14-i*13,0);
      c.rotate(Math.sin(time*2.8+i*.9)*.022);
      paint(c,'M22 -53 L46 -47 66 -33 72 -7 70 -1 64 -4 53 -24 34 -29 16 -36Z',i===0?'#755344':'#aa754f',ink,3.3);
      paint(c,'M49 -40 L61 -32 67 -17 57 -28Z','#d39860',null);
      c.restore();
    }
    c.restore();
  }
  c.translate(0,bob-charge*7+slam*14);
  crusherClaw(c,-1,charge,slam);
  paint(c,'M-53 -54 Q-58 -70 -40 -83 L-17 -91 19 -89 45 -76 58 -55 42 -30 19 -20 -20 -23 -44 -34Z','#76493e',ink,5);
  // The shelved plates follow the vaulted shell and cast a dark overhang.
  paint(c,'M-57 -54 Q-59 -70 -46 -82 L-34 -85 -28 -97 -17 -94 -6 -104 6 -96 21 -98 29 -90 43 -90 46 -79 Q59 -70 61 -54 L45 -49 25 -55 7 -48 -12 -53 -34 -47Z','#db7e42',ink,4);
  paint(c,'M-46 -73 L-32 -82 -26 -91 -15 -88 -6 -98 8 -89 22 -91 30 -82 41 -83 46 -75 31 -75 18 -80 1 -75 -12 -80 -31 -69Z','#ffc477',null);
  paint(c,'M-48 -57 L-36 -60 -18 -73 -14 -66 -27 -54 -35 -51Z M14 -55 L27 -66 40 -66 47 -57 35 -55 26 -59Z','#a75b3b',null);
  paint(c,'M-20 -42 L-6 -45 5 -39 16 -44 31 -44 24 -30 10 -26 -10 -30Z','#3d4144',ink,2.5);
  paint(c,'M-13 -39 L-5 -41 0 -37 -4 -34Z M11 -36 L17 -41 25 -41 20 -35Z',charge?'#fff4b3':'#ffb34f',null);
  paint(c,'M-5 -29 L1 -26 4 -19 7 -28 13 -30 10 -18 3 -14 -6 -21Z','#e0ae77',ink,2);
  crusherClaw(c,1,charge,slam);
  c.restore();
}
