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

function ringedMoon(c,x,y) {
  c.save();c.translate(x,y);c.rotate(-.28);
  oval(c,0,0,118,24,null,'#eecfbb',5.4);
  oval(c,0,0,109,21,null,'#f8e5c6',2);
  oval(c,0,0,48,48,'#eed6b7');
  paint(c,'M-40 -25 Q-21 -37 -2 -35 Q12 -33 25 -39 Q39 -29 44 -16 Q28 -19 11 -13 Q-13 -7 -45 -14Z','#e2bba7',null);
  paint(c,'M-43 17 Q-17 28 4 21 Q29 13 45 18 Q37 36 19 43 Q0 39 -12 45 Q-33 37 -43 17Z','#d8ab9f',null);
  c.beginPath();c.ellipse(0,0,118,24,0,0,Math.PI);
  c.strokeStyle='#f5e0b9';c.lineWidth=6;c.stroke();
  c.restore();
}

function relayDishes(c,x,y) {
  c.save();c.translate(x,y);
  for(const [dx,dy,size] of [[-147,8,.52],[125,13,.42],[0,0,1]]){
    c.save();c.translate(dx,dy);c.scale(size,size);
    paint(c,'M-43 8 L-32 -5 -25 -61 -13 -81 2 -76 7 -9 35 -2 42 8Z','#728f9b',null);
    paint(c,'M-15 -66 L-47 -111 -43 -117 -3 -75 22 -107 28 -105 8 -58Z','#799a9e',null);
    c.translate(-4,-89);c.rotate(-.34);
    paint(c,'M-88 -34 Q-3 8 84 -34 Q63 12 11 25 Q-40 30 -74 -8Z','#79949e',null);
    paint(c,'M-88 -34 Q-4 -6 84 -34 Q9 13 -63 -18Z','#c9d0bb',null);
    paint(c,'M-60 -25 L-3 -71 57 -26 M-3 -71 V-15',null,'#8caaa8',3.1);
    oval(c,-3,-70,5,5,'#e6bb8d');c.restore();
  }
  c.restore();
}

function orbitalDock(c,x,y){
  c.save();c.translate(x,y);
  // Civilian tilt-wing freighter moored to an asymmetric elevator gantry.
  paint(c,'M-37 6 H110 L103 -7 68 -18 59 -85 50 -95 48 -155 37 -165 30 -154 28 -81 10 -65 2 -19 -24 -10Z','#79939e',null);
  paint(c,'M37 -143 H43 V-107 H37Z M21 -63 L43 -75 47 -43 36 -48 19 -28Z','#a4b4ae',null);
  paint(c,'M-98 -94 L-75 -96 -56 -106 -37 -107 -19 -134 -8 -139 -12 -108 49 -105 63 -99 88 -94 99 -86 71 -82 51 -84 14 -78 -5 -59 -16 -58 -9 -82 -64 -81 -89 -85Z','#829aa3',null);
  paint(c,'M-82 -92 L-54 -101 -36 -101 -32 -97 40 -99 57 -95 39 -91 -38 -92 -62 -87Z','#c8c8b1',null);
  paint(c,'M-60 -84 L-54 -78 -23 -76 -15 -82Z M16 -83 L36 -82 43 -87 22 -87Z','#677f90',null);
  c.restore();
}

function skyworks(c,width,camera,y) {
  const xAt=x=>width*.5+(x-camera.x)*.24;
  const dishes=xAt(1050),dock=xAt(W-1000);
  // The stations stand on the far shore, with a shelf of bedrock descending
  // behind the waterline; the instruments stay grounded as the camera pans.
  for(const x of [dishes,dock,xAt(W*.5)]){
    if(x<-310||x>width+310)continue;
    c.save();c.translate(x,y);
    paint(c,'M-318 103 L-273 73 -236 66 -211 42 -171 37 -152 14 -92 8 -51 -2 -19 -3 32 2 81 -1 111 6 155 10 189 19 207 43 239 57 269 69 310 102 310 187 H-318Z','#8ea8a6',null);
    paint(c,'M-276 76 L-231 67 -207 46 -165 43 -147 20 -92 15 -46 5 -22 4 -59 18 -128 27 -156 49 -198 56 -226 74Z','#b5beac',null);
    paint(c,'M105 12 L148 18 177 28 182 41 212 60 185 55 163 37 129 28Z','#819b9d',null);
    c.restore();
  }
  if(dishes>-260&&dishes<width+260)relayDishes(c,dishes,y);
  if(dock>-230&&dock<width+230)orbitalDock(c,dock,y-3);
  const station=xAt(W*.5);
  if(station>-260&&station<width+260){
    c.save();c.translate(station,y);
    // An abandoned accelerator crests the far ridge, seen almost edge-on.
    paint(c,'M-130 7 L-107 -9 -83 -28 -76 -65 -59 -83 -49 -83 -54 -29 -37 -20 48 -20 66 -41 63 -72 76 -79 94 -67 103 -24 129 3Z','#849a9f',null);
    c.save();c.translate(5,-94);c.rotate(-.19);
    oval(c,0,0,131,55,null,'#9caca7',13);
    c.beginPath();c.ellipse(0,0,131,55,0,3.1,5.95);
    c.lineWidth=5;c.strokeStyle='#d2d0b4';c.stroke();c.restore();
    c.restore();
  }
}

function cavernPlant(c,width,camera,y) {
  const place=x=>width*.5+(x-camera.x)*.27;
  const garden=place(W/2),mine=place(QUARRY.x),pump=place(W-QUARRY.x);
  if(garden>-240&&garden<width+240){
    c.save();c.translate(garden,y);
    paint(c,'M-198 2 L-145 -4 -83 1 -35 -7 91 -5 143 0 209 -2 193 15 148 21 107 47 74 58 62 102 26 128 14 193 -22 222 -34 174 -49 149 -57 105 -86 85 -95 51 -151 31 -180 27Z','#8aa596',null);
    for(const [x,size] of [[-130,.48],[128,.64],[0,1]]){
      c.save();c.translate(x,0);c.scale(size,size);
      // Remnant specimen vaults, glass bells with a suspended seed and gimbal.
      paint(c,'M-54 -4 V-61 Q-54 -109 -27 -136 L-13 -145 H13 L29 -135 Q54 -104 54 -61 V-4Z','#97b6a5','#819e95',3);
      paint(c,'M-46 -38 V-56 Q-47 -105 -22 -129 Q-36 -100 -35 -59 V-38Z','#b6cbad',null);
      paint(c,'M-3 -112 L12 -85 7 -56 -8 -38 -17 -71Z','#78a497',null);
      paint(c,'M-3 -105 L1 -89 -7 -59 -12 -72Z','#c7d2a4',null);
      oval(c,0,-74,33,10,null,'#84a397',3);
      paint(c,'M-58 -17 H58 L64 -8 82 -1 84 8 H-82 L-80 1 -64 -7Z M-16 -144 L-10 -153 H10 L17 -144Z','#768f89',null);
      c.restore();
    }
    c.restore();
  }
  if(mine>-220&&mine<width+220){
    c.save();c.translate(mine,y);
    paint(c,'M-169 0 L-94 -9 -41 1 65 -13 152 -3 165 3 136 17 100 21 56 53 44 103 29 127 10 131 -8 176 -26 151 -33 110 -59 77 -63 48 -97 36 -145 28Z','#a49a85',null);
    paint(c,'M-143 6 L-117 -23 -90 -33 -62 -91 -39 -99 -31 -130 -14 -140 8 -132 14 -116 37 -104 67 -48 112 -25 139 5Z','#a39989',null);
    c.save();c.translate(-18,-93);c.rotate(-.28);
    oval(c,0,0,39,69,'#afab96','#938f82',7);
    oval(c,0,0,24,49,'#939387','#c3b397',5);
    for(let n=0;n<3;n++){paint(c,'M-3 -43 H3 V-15 L-6 -6Z','#bcb095',null);c.rotate(Math.PI*2/3);}
    c.restore();c.restore();
  }
  if(pump>-200&&pump<width+200){
    c.save();c.translate(pump,y);
    paint(c,'M-147 6 H138 L124 21 103 25 94 50 101 83 78 121 72 168 52 191 20 182 1 124 -6 97 -31 73 -56 58 -69 36 -123 28Z','#839f96',null);
    paint(c,'M-126 8 L-126 -52 Q-126 -84 -100 -85 H-62 Q-39 -83 -39 -104 V-136 H-21 V-102 Q-21 -68 -57 -66 H-94 Q-107 -66 -107 -50 V8Z M16 8 V-99 Q16 -127 42 -127 H87 V-107 H48 Q36 -107 36 -92 V8Z','#829f9c',null);
    paint(c,'M60 8 V-134 L74 -146 H109 L124 -133 V8Z','#89a5a0',null);
    paint(c,'M63 -125 H120 V-113 H63Z M63 -43 H120 V-34 H63Z','#a9bbb0',null);
    c.restore();
  }
}

// Three distances of scenery move at different rates. The open ends of the
// valley retain their sky, while the middle altitude enters a vaulted grotto.
function hollowBackdrop(c,width,camera) {
  const enclosure=ease((camera.y-390)/375)*ease((camera.x-1750)/1200)*ease((W-1750-camera.x)/1200);
  if(enclosure<.005)return;
  const copper=ease(1-Math.abs(camera.x-QUARRY.x)/2000);
  const low=ease((camera.y-1120)/365);
  c.save(); c.globalAlpha=enclosure;
  // The roof belongs to an elevation. A wide view can see the sky above it.
  const roof=clamp(380+(MAP.upper-camera.y)*.59,-220,640);
  c.beginPath();c.moveTo(0,roof);
  for(let x=0;x<=width+80;x+=70){
    const ripple=Math.sin((x+camera.x*.21)*.012)*13+Math.sin((x+camera.x*.21)*.031)*6;
    c.lineTo(x,roof+ripple);
  }
  c.lineTo(width+80,762);c.lineTo(0,762);c.closePath();c.clip();
  const air=c.createLinearGradient(0,roof,0,760);
  air.addColorStop(0,palette([70,108,113],[118,104,102],copper));
  air.addColorStop(.52,palette([150,191,174],[204,174,140],copper));
  air.addColorStop(1,palette([115,152,145],[111,155,162],low));
  c.fillStyle=air;c.fillRect(0,0,width,760);
  const offset=(camera.y-880)*.22;

  bands(width,camera.x*.14,592,(i,x)=>{
    c.save(); c.translate(x,-offset);
    const y=440+Math.sin(i*2)*55;
    c.translate(0,y);
    paint(c,'M-3 320 V44 Q48 18 68 -47 L86 -78 91 -136 Q100 -166 122 -176 L151 -167 166 -144 179 -128 194 -56 219 -18 233 -21 253 -65 280 -75 302 -65 332 -21 342 5 385 14 410 5 434 -48 456 -59 478 -35 508 22 557 37 595 24 V320Z',palette([129,158,149],[164,152,131],copper),null);
    paint(c,'M81 -71 L99 -150 121 -167 145 -161 127 -147 113 -121 110 -94 98 -80Z M253 -58 L274 -72 289 -66 282 -60 268 -56 258 -42Z',palette([158,177,153],[186,168,138],copper),null);
    paint(c,'M147 -153 L165 -138 175 -103 166 -60 174 -27 162 21 168 64 151 108 149 164 134 197 136 149 145 96 141 68 153 22 147 -19 152 -67 147 -90 153 -113Z M307 -52 L329 -15 310 29 316 71 301 121 293 100 301 59 295 32Z',palette([117,149,143],[150,139,125],copper),null);
    c.restore();
  });
  cavernPlant(c,width,camera,Math.max(roof+205,527-offset));

  bands(width,camera.x*.23,760,(i,x)=>{
    c.save();c.translate(x,roof-70-offset*.35+(i%2)*20);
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

function lowerChannel(c,width,camera){
  // The spillway is visible through the jungle long before its water reaches
  // eye level. Its rear wall, waterfalls and nearer bank rise at different rates.
  const distance=MAP.floor-camera.y;
  const waterline=310+distance*.59;
  if(waterline>995)return;
  const fade=ease((990-waterline)/204);
  const copper=ease(1-Math.abs(camera.x-QUARRY.x)/1800);
  c.save(); c.globalAlpha=fade;
  const lowAir=c.createLinearGradient(0,waterline-221,0,waterline+14);
  lowAir.addColorStop(0,'rgba(83,125,134,0)');
  lowAir.addColorStop(.72,'rgba(105,159,163,.65)');
  lowAir.addColorStop(1,'rgba(116,176,176,.92)');
  c.fillStyle=lowAir;c.fillRect(0,waterline-221,width,243);
  const back=309+distance*.37;
  bands(width,camera.x*.235,686,(i,x)=>{
    c.save();c.translate(x,back);
    paint(c,'M-4 104 V-33 L34 -39 62 -55 103 -58 115 -82 158 -87 183 -110 221 -113 247 -91 274 -84 302 -59 351 -44 374 -48 408 -35 442 -46 471 -39 512 -55 571 -58 583 -81 641 -82 683 -101 689 -102 V110Z',palette([111,147,144],[149,148,133],copper),null);
    paint(c,'M52 -40 L71 -49 112 -51 126 -74 156 -76 175 -91 186 -92 170 -70 137 -65 125 -44 88 -39Z M413 -25 L444 -34 469 -28 509 -41 543 -43 513 -36 468 -19 445 -24Z','#a3b7a5',null);
    // Broad cascades sit in recesses, exposing streaks of mineral behind them.
    paint(c,'M291 -61 L307 -55 310 -22 307 -3 313 38 309 81 288 82 291 49 288 11 293 -17Z','#9ebec0',null);
    paint(c,'M297 -55 L302 -52 301 -19 298 2 303 40 300 67 298 42 294 6Z','#bbd3ca',null);
    c.restore();
  });
  const water=c.createLinearGradient(0,waterline,0,waterline+140);
  water.addColorStop(0,'#87c3ba');water.addColorStop(.38,'#6da8af');water.addColorStop(1,'#557e91');
  c.fillStyle=water;c.fillRect(0,waterline,width,Math.max(2,760-waterline));
  bands(width,camera.x*.31,538,(i,x)=>{
    c.save();c.translate(x,waterline);
    paint(c,'M8 6 L74 4 112 6 69 8Z M160 15 L233 12 253 14 199 16Z M351 9 L394 7 419 8 383 10Z M276 42 L330 40 351 42 306 44Z','#bdd5c7',null);
    c.restore();
  });
  c.restore();
}

function paintDistantLandscape(c,w,h,camera) {
  const depth=clamp((camera.y-MAP.upper)/(MAP.floor-MAP.upper),0,1);
  const dusk=ease((camera.x-W*.58)/(W*.36));
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,palette([64+13*depth,126+27*depth,165+11*depth],[116,138,174],dusk));
  sky.addColorStop(.53,palette([147+19*depth,213-5*depth,214-12*depth],[220,191,170],dusk));
  sky.addColorStop(.79,'#e7cfad');
  sky.addColorStop(1,'#f0d1ac');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  c.save();
  const scale=h/760; c.scale(scale,scale);
  const width=w/scale;
  const horizon=494-depth*170;
  ringedMoon(c,width*.8-camera.x*.022,105-depth*27);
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
  skyworks(c,width,camera,horizon+31);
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
  lowerChannel(c,width,camera);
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
  const plateHeight = 246;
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
  // Between plate paints, translate the overscanned bitmap at an average
  // parallax speed. The live camera stays smooth even through a rapid descent.
  if (Math.abs(camera.x-cached.x) >= 32 || Math.abs(camera.y-cached.y) >= 24) {
    paintDistantLandscape(cached.brush, plateWidth, plateHeight, camera);
    cached.brush.fillStyle = 'rgba(211,225,215,.08)';
    cached.brush.fillRect(0,0,plateWidth,plateHeight);
    cached.x = camera.x;
    cached.y = camera.y;
  }
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'medium';
  const scale=height/760,overscan=height*.022;
  const dx=(cached.x-camera.x)*.21*scale,dy=(cached.y-camera.y)*.39*scale;
  c.drawImage(cached.canvas,-overscan+dx,-overscan+dy,width+2*overscan,height+2*overscan);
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

function cutaway(c,left,right){
  // This is the exposed face beneath the lane. A sealed service main runs
  // between the clay and slate beds and continues through the retaining walls.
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

export function terrain(c,p) {
  c.save(); c.translate(p.x,p.y); c.lineJoin='round';
  const transform=c.getTransform();
  const h=p.kind==='floor'?Math.max(1500,p.h):p.h;
  if(transform.f-24*transform.d>c.canvas.height || transform.f+(h+12)*transform.d<0){c.restore();return;}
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
  const w=p.w;
  const face='M0 '+front+' H'+(w-lip)+' L'+w+' '+(back+4)+' V'+(h-14)+' L'+(w-14)+' '+h+' H10 L0 '+(h-9)+'Z';
  const facePath=paint(c,face,metal?'#52697a':nest?'#856b5f':'#826965',ink,3.8);
  c.save(); c.clip(facePath);
  const [left,right]=visibleSpan(c,w);
  if(floor) cutaway(c,left,right);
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

function harborEdge(c,team){
  const blue=team===0;
  c.save();c.translate(blue?0:W,MAP.floor);c.scale(blue?1:-1,1);
  const paintwork=blue?'#70919b':'#aa8b7e';
  // The bedrock ends in a retaining wall. The exterior berth steps away below
  // the playable deck, with a broad water channel separating it from the arena.
  paint(c,'M6 -12 L0 402 H-89 L-106 335 -88 254 -106 218 -90 139 -105 106 -76 64 -63 29 -42 17Z','#6e777a',null);
  paint(c,'M0 -9 L-34 22 -40 87 -60 116 -50 178 -64 214 -49 266 -65 326 -48 400 H3Z','#8e8881',null);
  paint(c,'M-12 40 L-29 55 -34 99 -49 119 -36 118 -24 104Z M-32 243 L-43 271 -35 289 -46 340 -32 325 -23 279Z','#a7a69a',null);
  paint(c,'M-2520 154 H-261 L-231 177 -257 213 -395 223 -475 243 H-2520Z','#7c9598',null);
  paint(c,'M-2520 151 H-279 L-251 160 -281 172 H-2520Z','#a8b5a7',null);
  for(const x of [-1640,-1070,-515]){
    c.save();c.translate(x,0);
    paint(c,'M-51 199 H62 L42 240 34 263 31 442 H-18 L-20 270 -41 246Z','#708992',null);
    paint(c,'M-22 242 L11 255 8 421 H-5 L-7 271Z','#9caaa3',null);
    c.restore();
  }
  c.save();c.translate(-675,154);
  // A moored survey ship seen in profile. Its cockpit and cargo sling sit
  // below combat at spawn, while the docking arm frames the boundary.
  paint(c,'M-339 -20 L-319 -42 -276 -58 -244 -66 -237 -99 -252 -134 -233 -136 -165 -96 -65 -98 -16 -146 21 -161 93 -159 135 -131 162 -105 229 -90 293 -65 334 -43 357 -25 354 -14 300 -6 160 -2 -89 -3 -173 -5 -207 -15 -294 -13Z',paintwork,'#607a83',4);
  paint(c,'M-11 -136 L19 -151 87 -151 115 -132 32 -131 9 -122 -31 -122Z','#c0c9b4',null);
  paint(c,'M47 -125 H112 L143 -105 76 -106 68 -114 43 -114Z','#4e737f',null);
  paint(c,'M-285 -50 L-224 -61 -176 -83 -64 -83 -94 -68 -194 -51 -259 -46Z M179 -88 L233 -76 312 -46 218 -66Z','#aab6ac',null);
  paint(c,'M-227 -40 L-201 -56 -120 -63 -80 -77 -11 -75 -61 -48 -122 -43 -147 -29 -223 -26Z','#8b9d9b','#637d85',3);
  paint(c,'M-204 -24 L-135 -28 -144 -20 -200 -17Z M-303 -33 L-266 -39 -269 -28 -305 -21Z','#627b83',null);
  paint(c,'M-93 -15 H185 L167 -5 139 3 29 7 -41 4Z','#64767b',null);
  paint(c,'M-92 -4 L-72 -7 -81 14 -98 17 -109 14Z M161 -3 L173 -2 186 14 162 14 152 10Z','#607780',null);
  c.restore();
  c.save();c.translate(-1080,151);
  paint(c,'M-68 0 L-60 -21 -28 -38 -22 -199 -41 -222 -30 -257 -7 -274 9 -267 29 -245 25 -205 11 -190 24 -38 66 -10 70 0Z','#738a92',null);
  paint(c,'M-17 -238 L-20 -259 9 -278 277 -321 302 -311 297 -292 15 -224Z','#82969a','#73878b',3);
  paint(c,'M11 -261 L47 -269 32 -251Z M65 -270 L106 -278 86 -262Z M121 -279 L164 -287 142 -270Z M180 -289 L229 -297 198 -280Z','#bec3ad',null);
  paint(c,'M279 -301 V-196 M288 -301 V-196',null,'#819596',3);
  paint(c,'M269 -199 H299 L302 -186 292 -176 288 -160 276 -156 269 -164 277 -166 280 -177 268 -185Z',paintwork,null);
  c.restore();c.restore();
}

export function landmarks(c,g,left,right) {
  if(left<20) harborEdge(c,0);
  if(right>W-20) harborEdge(c,1);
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
  const color=TEAM[e.team],light=e.team?'#ffb5a5':'#a5f1fb';
  // Recessed power spine between two load-bearing heat exchangers.
  paint(c,'M-102 -57 L-99 -255 -84 -297 -64 -315 -54 -342 -34 -357 H33 L54 -342 64 -315 86 -296 102 -247 104 -54 80 -31 H-76Z','#4e6572',ink,6);
  paint(c,'M-50 -333 L-31 -351 H31 L48 -336 39 -321 H-40Z','#9eb2b2',ink,3);
  paint(c,'M-39 -333 H40 L33 -325 H-33Z',color,null);
  paint(c,'M-77 -288 L-57 -315 H59 L79 -286 60 -262 H-62Z','#283e4c',ink,4);
  paint(c,'M-60 -293 L-49 -307 H49 L61 -293Z','#81999e',null);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    paint(c,'M45 -29 L55 -268 70 -307 95 -319 123 -299 132 -265 128 -157 148 -123 155 -38 137 -16Z','#677d86',ink,5);
    paint(c,'M70 -277 L78 -298 95 -308 113 -294 119 -275 109 -261 68 -260Z',color,ink,3);
    paint(c,'M77 -286 L83 -298 96 -302 111 -294 94 -293Z',light,null);
    paint(c,'M81 -246 L118 -253 117 -164 104 -132 78 -139Z','#293f4d',ink,3);
    for(let n=0;n<4;n++){
      c.save();c.translate(0,n*18);paint(c,'M83 -239 L115 -245 113 -236 85 -230Z','#9db0af',null);c.restore();
    }
    paint(c,'M74 -122 L98 -111 115 -143 135 -112 140 -57 122 -47 76 -61Z','#83979c',ink,4);
    paint(c,'M85 -109 L104 -99 115 -113 110 -77 87 -72Z','#526773',null);
    c.restore();
  }
  paint(c,'M-72 -247 L-49 -271 H48 L73 -248 68 -108 42 -75 H-42 L-68 -101Z','#283d4c',ink,5);
  paint(c,'M-56 -232 L-39 -252 H38 L53 -233 50 -116 32 -94 H-32 L-51 -114Z','#567c86',ink,3);
  c.save();c.translate(0,-e.mountHeight);
  oval(c,0,0,55,63,'#344f60',ink,4);
  oval(c,0,0,44,50,color,'#809a9e',4);
  c.save();c.rotate(Math.sin(g.time*.65)*.12);
  paint(c,'M-4 -41 L24 -16 20 17 2 43 -24 20 -29 -8Z','#449aa7',ink,3);
  paint(c,'M-4 -35 L11 -8 1 31 -18 13 -20 -6Z','#b9f9ee',null);
  paint(c,'M11 -8 L20 -14 16 12 3 30Z',color,null);c.restore();
  if(!g.coreLocked(e)){
    c.rotate(e.aimAngle);c.translate(e.barrelReach,0);
    oval(c,0,0,6,8,light,ink,2);
    if(e.anim>.1)paint(c,'M1 -6 L18 -5 31 0 17 4 3 7Z','#fff1af',null);
  }
  c.restore();
  paint(c,'M-146 -51 L-124 -59 -69 -54 -51 -70 H51 L70 -54 128 -58 149 -44 161 -17 155 -4 H-155 L-160 -17Z','#435b6a',ink,5);
  paint(c,'M-148 -38 L-123 -51 -69 -46 -51 -58 H49 L65 -46 126 -51 144 -39 121 -28 H-121Z',color,ink,3);
  paint(c,'M-53 -35 H53 L41 -17 H-42Z','#354958',ink,3);
  paint(c,'M-18 -28 H20 L16 -23 H-21Z','#f3cd8a',null);
  if(g.coreLocked(e)){
    c.save();c.setLineDash([31,9,6,9]);
    oval(c,0,-179,170,181,null,color+'85',3);c.restore();
  }
}

function railTurret(c,e){
  const color=TEAM[e.team],light=e.team?'#ffa993':'#a5ecf5';
  c.save();c.scale(e.team?-1:1,1);
  // Splayed hydraulic feet support the magazine and thick armored turntable.
  paint(c,'M-109 -4 L-105 -33 -84 -52 -74 -75 -53 -90 -47 -168 -67 -179 -64 -236 -38 -268 -12 -277 28 -272 53 -242 60 -203 46 -170 50 -87 73 -74 86 -49 103 -35 112 -6Z','#526978',ink,5);
  paint(c,'M-102 -25 L-77 -48 -48 -56 H42 L73 -47 100 -28 91 -15 -90 -15Z','#879aa0',ink,3.5);
  paint(c,'M-54 -61 L-38 -158 -18 -158 -25 -66Z','#a2b4b1',ink,3);
  paint(c,'M-9 -64 L-3 -149 30 -158 36 -77 25 -66Z','#2c4352',ink,3);
  paint(c,'M-51 -56 L-36 -73 36 -77 56 -59 46 -47 H-40Z',color,ink,3);
  paint(c,'M-77 -25 H-45 L-50 -18 H-83Z M56 -25 H83 L89 -18 H50Z','#e7c68a',null);
  paint(c,'M-64 -231 L-41 -258 -16 -273 24 -268 49 -238 50 -194 29 -171 H-33 L-58 -187Z',color,ink,5);
  paint(c,'M-49 -234 L-30 -253 -12 -262 17 -258 28 -247 -11 -251 -37 -231Z',light,null);
  paint(c,'M-51 -195 L-18 -188 40 -202 29 -180 -28 -177Z','#405562',null);
  paint(c,'M-69 -224 L-55 -240 -39 -236 -41 -194 -63 -188 -71 -198Z','#83979b',ink,3);
  c.restore();
  c.save();c.translate(0,-e.mountHeight);c.rotate(e.aimAngle);
  // The carriage traverses around a vertical axle, keeping the armored visor on top.
  if(Math.cos(e.aimAngle)<0)c.scale(1,-1);
  c.scale(Math.max(.01,e.barrelReach/e.barrelLength),1);
  // Recoil compresses the slide into its armored breech; the flash stays at the bore.
  const kick=clamp((e.anim||0)/.2,0,1)*8;
  c.save();c.translate(-kick,0);
  paint(c,'M-33 -18 L-15 -39 31 -43 57 -30 82 -29 97 -20 140 -23 151 -14 151 14 137 21 95 18 76 30 40 31 27 39 -9 37 -30 22Z','#435a69',ink,5);
  paint(c,'M-19 -21 L-6 -33 29 -35 51 -25 77 -22 69 -14 27 -17Z','#acbdb9',null);
  paint(c,'M29 -13 H81 L91 -8 140 -9 V-3 H31Z',color,null);
  paint(c,'M88 1 H147 V11 L137 15 H91Z','#869b9f',null);
  paint(c,'M50 6 L77 10 71 18 46 19 39 26 H20Z','#293e50',null);
  paint(c,'M132 -24 L145 -25 152 -16 152 15 142 21 132 19Z','#769398',ink,3);
  paint(c,'M146 -11 L152 -12 V11 L146 10Z',e.anim>.10?'#fff2ab':'#253a45',null);
  c.restore();
  oval(c,0,0,21,21,'#607a85',ink,3.5);
  oval(c,0,0,12,12,'#304955','#a2b5b0',2);
  if(e.anim>.09)paint(c,'M145 -6 L166 -12 164 -5 198 0 164 6 172 14 145 7Z','#ffe195',null);
  c.restore();
}

export function tower(c,e,g) {
  c.save();c.translate(e.x,e.y);c.lineJoin='round';
  const coreType=e.type==='core';
  oval(c,3,-2,coreType?162:109,coreType?11:8,'#293c494d');
  if(!e.alive){
    c.scale(coreType?1.6:1.12,coreType?1.4:1);
    paint(c,'M-83 -1 L-78 -13 -60 -28 -48 -21 -54 -47 -41 -43 -31 -26 -13 -19 0 -31 25 -33 31 -21 57 -37 69 -26 58 -17 79 -10 84 -2Z','#637782',ink,4);
    paint(c,'M-69 -11 L-55 -19 -39 -15 -24 -10Z M32 -21 L56 -32 51 -25 41 -19Z',TEAM[e.team],null);
  }else if(coreType)core(c,e,g);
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
