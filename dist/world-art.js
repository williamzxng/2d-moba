import {W,TEAM,MAP,PLATFORMS,clamp} from './data.js';
const INK='#292445',TAU=Math.PI*2,paths=new Map();
function shape(c,d,fill,stroke=INK,lw=2.5){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke(p);}}
function box(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,xx,yy,col,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function curve(c,p,col,width=3){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke();}
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');}
function region(x,a,b,d){const t=clamp(x/W,0,1);return t<.5?mix(a,b,t*2):mix(b,d,(t-.5)*2);}
function biome(x){const east=x>W*.55;return east?{rock:'#6953a4',shadow:'#34305c',moss:'#b5d93b',leaf:'#258d83',flower:'#fa718b',soil:'#a16b8c'}:{rock:'#5255a0',shadow:'#292e5c',moss:'#c1df37',leaf:'#27996d',flower:'#ff7865',soil:'#9d728b'};}
function shrub(c,x,y,s,b,variant=0){c.save();c.translate(x,y);c.scale(s*(variant%2?-1:1),s);shape(c,'M-78 0 C-90 -10 -83 -27 -67 -29 C-78 -45 -66 -58 -48 -50 C-48 -73 -27 -76 -14 -59 C-2 -86 25 -77 31 -55 C52 -64 67 -43 53 -30 C83 -38 91 -14 72 0Z',b.leaf,null);shape(c,'M-58 -17 C-61 -32 -47 -39 -35 -30 C-42 -49 -19 -58 -8 -44 C8 -60 27 -53 28 -37 C46 -39 54 -25 44 -16 C20 -26 -2 -19 -20 -15Z',mix(b.leaf,b.moss,.5),null);curve(c,[1,0,4,-21,-9,-40,-23,-53],mix(b.leaf,'#415c60',.35),3);curve(c,[0,-11,16,-19,25,-28,35,-40],mix(b.leaf,'#415c60',.3),2);for(const p of[[-43,-34],[-17,-53],[35,-35]]){c.save();c.translate(...p);shape(c,'M-8 0 C-11 -8 -2 -12 1 -5 C7 -13 14 -6 8 1 C13 9 3 12 -1 5 C-9 10 -14 3 -8 0Z',b.flower,null);oval(c,0,0,2.5,2.5,'#e6d4a1');c.restore();}c.restore();}
function leaf(c,x,y,s,col,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);shape(c,'M0 0 C-.2 -.5 .12 -1.04 1.04 -1.12 C.89 -.47 .51 .12 0 0Z',col,null);curve(c,[0,0,.24,-.24,.52,-.57,.83,-.86],mix(col,'#e7d8a7',.25),.045);c.restore();}
function fern(c,x,y,s,col,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);curve(c,[0,0,-7,-27,1,-53,21,-65],col,3);for(let i=0;i<5;i++){const yy=-12-i*10,xx=i*i*.6;leaf(c,xx,yy,17-i*2,col,-1);leaf(c,xx+1,yy-4,20-i*2,mix(col,'#c5d28d',.16),1);}c.restore();}
function bolt(c,x,y,r=3){oval(c,x,y,r,r,'#cbd3bd',INK,1.2);line(c,x-r*.45,y-r*.3,x+r*.45,y+r*.3,'#6c817e',1);}
function mushroom(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);shape(c,'M-8 0 C-3 -16 -9 -35 -2 -54 L8 -55 C1 -31 10 -15 13 -2 C7 3 -2 3 -8 0Z','#a9b9a4',null);shape(c,'M-49 -47 C-40 -64 -31 -84 -7 -86 C12 -91 36 -76 48 -56 C57 -43 18 -40 2 -42 C-13 -41 -36 -35 -49 -47Z',col,null);shape(c,'M-40 -50 C-16 -65 12 -68 36 -54 C20 -81 -9 -89 -29 -66Z',mix(col,'#f1d4ac',.28),null);curve(c,[-41,-45,-13,-33,24,-36,46,-49],mix(col,'#465b65',.35),4);oval(c,-11,-69,6,3,mix(col,'#f5dbb9',.55));oval(c,18,-62,3,2,mix(col,'#f5dbb9',.5));c.restore();}
function tree(c,x,y,s,col,light,variant=0){c.save();c.translate(x,y);c.scale(s*(variant%2?-1:1),s);
 shape(c,'M-104 212 C-68 163 -56 115 -57 54 C-61 1 -83 -38 -89 -101 C-94 -141 -84 -169 -72 -184 C-73 -126 -50 -95 -40 -66 C-32 -115 -11 -147 13 -167 C-8 -128 -15 -75 -12 -22 C-5 34 28 102 84 150 C104 170 130 189 152 207 C92 203 64 171 32 137 C10 111 -5 87 -17 60 C-10 126 9 173 37 212Z',col,null);
 shape(c,'M-51 177 C-31 137 -31 76 -40 19 C-44 -23 -59 -59 -63 -96 C-39 -56 -22 -10 -21 37 C-20 89 -14 135 1 174Z',light,null);
 shape(c,'M-227 -154 C-247 -178 -213 -210 -184 -209 C-184 -251 -139 -260 -107 -246 C-89 -275 -33 -276 -3 -250 C33 -267 78 -251 85 -220 C125 -221 157 -192 146 -165 C181 -144 159 -117 127 -113 C89 -99 58 -102 30 -108 C-6 -86 -52 -94 -78 -111 C-119 -92 -164 -102 -181 -123 C-207 -116 -232 -133 -227 -154Z',col,null);
 shape(c,'M-209 -171 C-186 -200 -159 -196 -143 -190 C-141 -227 -102 -235 -77 -213 C-56 -244 -9 -236 6 -217 C35 -228 75 -209 78 -184 C104 -186 129 -171 125 -155 C83 -172 51 -160 20 -166 C-25 -181 -64 -174 -91 -165 C-130 -181 -168 -165 -209 -171Z',light,null);
 c.restore();}

function waterfall(c,x,y,width,height,time=0,alpha=1){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(width/90,height/560);const water=c.createLinearGradient(-45,0,45,0);water.addColorStop(0,'#38aec8');water.addColorStop(.22,'#59e5e7');water.addColorStop(.44,'#cffff7');water.addColorStop(.65,'#77eee3');water.addColorStop(1,'#25bbd2');
 shape(c,'M-45 0 C-20 8 12 9 44 0 C34 92 42 164 33 240 C29 330 41 436 49 555 C18 564 -20 565 -49 553 C-32 466 -42 377 -34 288 C-29 173 -41 91 -45 0Z',water,null);
 shape(c,'M-34 4 C-18 87 -30 155 -23 227 C-12 309 -26 381 -18 461 L-26 553 L-10 557 C-4 465 5 420 -4 326 C-10 243 5 187 -10 103 L-12 7Z','#d8fffa',null);
 shape(c,'M20 8 C7 118 23 205 15 316 C8 408 24 485 13 558 L28 555 C39 461 19 382 31 278 C36 197 25 84 33 5Z','#b6fff1',null);
 for(let k=0;k<7;k++){const yy=25+((time*130+k*79)%510),xx=-28+(k%3)*17;curve(c,[xx,yy,xx+7,yy+11,xx+3,yy+22,xx+8,yy+34],'#effffb',2.2);}c.restore();
}
function brokenArch(c,x,y,size,front=false){
 c.save();c.translate(x,y);c.scale(size,size);const dark=front?'#79669e':'#71bed0',body=front?'#d7a64c':'#a0d6d5',light=front?'#ffe49a':'#d0f2df';
 shape(c,'M-176 8 C-183 -45 -180 -132 -149 -197 C-112 -277 -21 -311 57 -285 L42 -249 C-18 -266 -88 -237 -116 -179 C-142 -125 -135 -49 -133 8Z',body,null);
 shape(c,'M110 -252 L140 -267 C183 -233 209 -176 212 -119 C212 -68 194 -24 186 12 L147 11 C158 -36 175 -72 170 -125 C168 -177 149 -214 110 -252Z',body,null);
 shape(c,'M-151 5 C-162 -82 -161 -144 -119 -205 C-79 -261 -19 -280 50 -267 L42 -249 C-18 -266 -88 -237 -116 -179 C-142 -125 -135 -49 -133 8Z',dark,null);
 shape(c,'M123 -252 L140 -267 C170 -241 190 -210 200 -176 L178 -181 C166 -211 148 -232 123 -252Z',light,null);curve(c,[-169,-72,-179,-221,-64,-304,48,-280],light,7);
 for(let k=0;k<9;k++){const a=Math.PI*.93+k*Math.PI*.62/8,xx=Math.cos(a)*168,yy=-90+Math.sin(a)*184;line(c,xx,yy,xx+Math.cos(a)*24,yy+Math.sin(a)*27,dark,3);}
 shape(c,'M110 -252 L123 -230 L118 -207 L103 -229Z',dark,null);shape(c,'M42 -249 L29 -229 L30 -211 L18 -244Z',dark,null);c.restore();
}
export function backdrop(c,w,h,camera){
 const sky=region(camera.x,'#28bce4','#3bc9e7','#47b9e2'),gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,sky);gradient.addColorStop(.6,'#84e0e7');gradient.addColorStop(1,'#b1eee2');c.fillStyle=gradient;c.fillRect(0,0,w,h);const scale=h/760;
 // Luminous turquoise air separates saturated scenery from the dark actor outlines.
 for(let k=-1;k<Math.ceil(w/(650*scale))+2;k++){c.save();c.translate(k*650*scale-camera.x*.035%(650*scale),80*scale-camera.y*.035+(k%3)*39*scale);c.scale(scale,scale);shape(c,'M-40 36 C-54 18 -30 0 -11 9 C-18 -16 7 -31 27 -15 C35 -47 78 -52 97 -25 C113 -41 144 -27 144 -5 C172 -14 192 0 192 15 C230 3 266 14 280 34 C223 46 159 37 107 40 C50 42 2 45 -40 36Z','#d9fff4',null);shape(c,'M-29 36 C13 23 35 31 63 28 C95 12 122 20 135 27 C179 15 225 25 255 34 C167 46 61 43 -29 36Z','#abefe9',null);c.restore();}
 const spacing=790*scale,offset=camera.x*.075,start=Math.floor(offset/spacing)-2;
 for(let k=start;k<start+Math.ceil(w/spacing)+5;k++){const xx=k*spacing-offset,yy=h*.74-camera.y*.035+Math.sin(k*2.9)*60*scale;c.save();c.translate(xx,yy);c.scale(scale,scale);
  shape(c,'M-310 370 C-290 207 -272 88 -272 -42 C-239 -70 -226 -57 -204 -82 C-164 -72 -148 -101 -117 -86 C-88 -104 -52 -79 -21 -92 C-2 -56 21 -29 31 33 L64 367Z','#6bbccb',null);shape(c,'M-269 -42 C-224 -61 -188 -70 -149 -75 L-174 32 C-196 67 -196 122 -218 149 C-225 81 -250 35 -269 -42Z','#a0d7c6',null);
  waterfall(c,-120,-78,46,435,0,.7);waterfall(c,-242,-39,20,354,0,.66);shape(c,'M-282 -38 C-267 -63 -248 -52 -236 -65 C-216 -82 -205 -66 -183 -78 C-155 -97 -140 -79 -116 -90 C-87 -98 -54 -89 -22 -91 L-16 -77 C-76 -65 -101 -62 -147 -57 C-203 -41 -238 -38 -282 -38Z','#8ecb8f',null);if(k%2===0)brokenArch(c,210,72,.8,false);c.restore();}
 const ts=530*scale,to=camera.x*.14,st=Math.floor(to/ts)-2;
 for(let k=st;k<st+Math.ceil(w/ts)+5;k++){const xx=k*ts-to,yy=h*.9-camera.y*.075+Math.sin(k*2.7)*26*scale,col=k%3===0?'#4fbd9b':k%3===1?'#409e9a':'#61bd96';tree(c,xx,yy,(.88+(Math.sin(k*13.7)+1)*.1)*scale,col,k%3===1?'#8ad5a1':'#acdc83',k);}
 const ns=1700*scale,no=camera.x*.25,nst=Math.floor(no/ns)-1;
 for(let k=nst;k<nst+Math.ceil(w/ns)+3;k++){const xx=k*ns-no;c.save();c.translate(xx,h*.99-camera.y*.045);c.scale(scale,scale);shape(c,'M-120 118 C-141 -15 -96 -149 -132 -268 C-147 -309 -145 -345 -123 -372 C-129 -301 -83 -267 -73 -215 C-48 -259 -17 -289 39 -299 C-16 -264 -30 -223 -33 -184 C-39 -85 -1 -2 40 114Z','#487b8d',null);curve(c,[-82,88,-121,-64,-67,-170,-115,-277],'#65a299',10);fern(c,-78,30,1.8,'#2b897e');fern(c,11,45,1.5,'#54aa77',-1);c.restore();}
}

function dropPlatform(c,p){
 const{x,y,w}=p;c.save();c.translate(x,y);
 // Top y=0 is the actual collision plane; open teal trusses mean pass-through.
 box(c,0,0,w,18,8,'#176e86',INK,3);box(c,6,0,w-12,7,3,'#83f6dc',null);line(c,13,2,w-13,2,'#e2fff1',2);
 for(let xx=25;xx<w-18;xx+=32){line(c,xx,9,xx+12,15,'#56dcca',3);line(c,xx+12,15,xx+24,9,'#328caa',2);}
 line(c,13,18,w-13,18,'#5ffff0',3);for(const xx of[9,w-9])bolt(c,xx,9,4);
 for(let xx=55;xx<w-22;xx+=115){c.save();c.translate(xx,29);shape(c,'M-7 -5 L0 1 L7 -5 M-5 2 L0 7 L5 2',null,'#a7f5e5',2.5);c.restore();}
 c.restore();
}
export function terrain(c,p){
 if(p.drop||(!p.solid&&(p.kind==='float'||p.kind==='bridge'))){dropPlatform(c,p);return;}
 const{x,y,w,h,kind}=p,b=biome(x+w/2),rock=b.rock,shadow=b.shadow,cap=x<W/2?'#edb047':'#f0a64a';
 const matrix=c.getTransform(),left=clamp((-matrix.e)/matrix.a-x-50,0,w),right=clamp((c.canvas.width-matrix.e)/matrix.a-x+50,0,w);
 c.save();c.translate(x,y);
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,mix(rock,'#b892b4',.2));gradient.addColorStop(.55,rock);gradient.addColorStop(1,shadow);
 box(c,0,0,w,h,kind==='floor'?2:7,gradient,INK,4);
 c.save();c.beginPath();c.rect(2,14,w-4,h-16);c.clip();
 // Deeply scalloped banks are carved INSIDE the exact collision volume. Three broad,
 // asymmetrical compositions interrupt the bar silhouette without fake walkable edges.
 for(let i=Math.floor(left/470);i<Math.ceil(right/470);i++){const xx=i*470,variant=(i+Math.round(x/100))%3;c.save();c.translate(xx,0);c.scale(1,h/140);
  shape(c,'M-35 23 C27 16 44 35 93 28 C137 17 170 36 214 27 C277 9 308 36 350 24 C391 10 438 27 491 17 L491 65 C460 87 423 71 404 91 C385 119 352 121 332 100 C306 125 268 124 250 102 C214 127 181 102 152 113 C120 130 83 119 72 94 C37 105 6 89 -4 67 L-35 72Z',mix(rock,b.soil,.38),null);
  if(variant===0){shape(c,'M-29 37 C20 20 69 27 79 55 C111 38 143 49 151 74 C177 65 204 75 209 96 C193 120 152 120 133 100 C108 113 74 106 65 87 C29 106 -15 85 -29 64Z',mix(rock,b.soil,.67),shadow,2);curve(c,[-14,43,19,26,57,35,67,53],mix(b.soil,'#e3cba4',.27),4);shape(c,'M237 29 C260 43 247 69 275 79 C298 88 315 64 337 79 C359 96 367 98 393 92 L413 117 C368 137 340 113 315 107 C280 120 248 113 239 86 C215 59 223 42 237 29Z',shadow,null);curve(c,[244,34,211,92,307,111,325,92],mix(rock,b.soil,.75),7);}
  else if(variant===1){shape(c,'M-20 19 C24 23 34 50 25 72 C16 99 54 106 76 87 C99 65 114 45 153 42 C197 39 231 67 227 96 C199 73 177 76 164 99 C139 135 92 133 74 113 C33 139 -14 117 -20 87Z',shadow,null);curve(c,[-3,24,47,67,-14,106,55,109],mix(rock,b.soil,.75),9);shape(c,'M265 33 C303 17 350 28 361 55 C393 39 436 51 448 75 C473 73 489 83 500 96 C476 121 441 112 423 98 C393 116 362 112 349 92 C320 108 281 97 273 76 C253 65 246 46 265 33Z',mix(rock,b.soil,.55),shadow,2);curve(c,[280,39,309,24,339,34,349,50],mix(b.soil,'#e0c59f',.27),4);}
  else{shape(c,'M-21 40 C7 22 45 32 56 53 C85 30 122 36 132 58 C163 44 194 57 200 81 C191 106 162 112 141 98 C115 124 81 114 69 96 C28 108 5 87 -21 84Z',mix(rock,b.soil,.6),shadow,2);shape(c,'M291 17 C295 58 250 65 246 96 C247 121 272 127 283 139 L344 144 C295 120 279 109 290 90 C304 75 333 62 332 27Z',shadow,null);curve(c,[307,21,326,72,239,87,288,121],mix(rock,b.soil,.8),10);curve(c,[3,43,24,33,45,40,50,51],mix(b.soil,'#e0c59f',.22),4);}
  // Sparse seam cracks support the big shapes; no high-frequency texture behind combat.
  curve(c,[154,37,174,33,174,51,196,46],mix(shadow,rock,.3),2);curve(c,[381,51,362,61,380,75,364,84],mix(shadow,rock,.35),2);c.restore();
 }
 for(let i=Math.floor(left/940);i<Math.ceil(right/940);i++){const xx=i*940+302;c.save();c.translate(xx,19);shape(c,'M-17 0 C-9 24 -17 63 -30 80 L-8 93 C14 69 15 27 7 0Z','#485c61',INK,2);curve(c,[-9,8,-4,27,-7,58,-20,75],'#9caa99',4);bolt(c,-5,11);bolt(c,-21,77);c.restore();}
 c.restore();
 // Golden cut stone forms one exact flat collision top; purple faces recede underneath.
 box(c,0,0,w,18,3,cap,INK,3);line(c,7,3,w-7,3,'#fff1a4',3);line(c,3,20,w-3,20,'#643d5f',4);
 for(let i=Math.floor(left/95);i<Math.ceil(right/95);i++){const xx=i*95+32;if(xx>w-4)continue;curve(c,[xx,1,xx-5,6,xx+8,9,xx+4,18],'#9b5e56',2);line(c,xx+8,4,Math.min(xx+58,w-3),4,'#ffd879',2);}
 c.save();c.beginPath();c.rect(1,16,w-2,h-17);c.clip();
 for(let i=Math.floor(left/285);i<Math.ceil(right/285);i++){const xx=i*285+39;c.save();c.translate(xx,16);c.scale(i%2?1.45:1,1);shape(c,'M-25 0 L103 0 C99 11 89 17 77 9 C75 27 61 28 55 13 C49 18 42 17 37 10 C30 39 13 40 9 16 C-3 24 -20 20 -25 0Z',b.moss,null);curve(c,[19,12,20,21,17,27,17,31],mix(b.moss,rock,.35),2);c.restore();}
 c.restore();
 if(kind!=='floor'){
  for(const edge of[0,w]){line(c,edge,18,edge,h-5,'#302c54',3);c.save();c.translate(edge,19);c.scale(edge===0?1:-1,(h-22)/100);shape(c,'M0 0 C18 12 7 29 24 39 C11 60 23 69 10 90 L0 99Z','#8c70af',null);curve(c,[4,4,17,25,9,43,15,57],'#bf8ea9',2.5);c.restore();}
  for(const edge of[24,w-26]){leaf(c,edge,0,23,b.leaf,edge<w/2?1:-1);leaf(c,edge+7,0,14,b.moss,-1);}
  if(kind==='garden'){shrub(c,70,0,.56,b);fern(c,w-45,0,.63,b.leaf,-1);}
  if(kind==='island'&&w>450){shrub(c,68,0,.65,b);fern(c,141,0,.85,b.moss);coralPlant(c,w-85,0,.54,-1);fern(c,w-155,0,.68,b.leaf,-1);if(w>900){shrub(c,w*.67,0,.52,b,1);fern(c,w*.67-68,0,.55,b.moss);}}
 }
 c.restore();
}

function coralPlant(c,x,y,size,flip=1){c.save();c.translate(x,y);c.scale(size*flip,size);for(const [angle,len,col]of[[-1.08,65,'#af366d'],[-.6,76,'#ed536a'],[-.13,99,'#ff806b'],[.38,79,'#d94c75'],[.85,64,'#fc766f']]){c.save();c.rotate(angle);c.scale(1,len/88);shape(c,'M0 0 C-19 -26 -28 -63 -12 -97 C-2 -78 14 -48 0 0Z',col,'#62385c',1.5);shape(c,'M0 0 C-6 -30 -15 -62 -12 -97 C-17 -57 -11 -28 0 0Z','#ffc17e',null);c.restore();}fern(c,-14,0,.6,'#b5d93b',-1);fern(c,16,0,.7,'#5fae55');c.restore();}
function scenicSpire(c,x,floor,height,flip=1){c.save();c.translate(x,floor);c.scale(flip,height/850);
 shape(c,'M-175 20 C-125 -78 -146 -189 -111 -286 C-81 -373 -107 -434 -86 -512 C-61 -609 -90 -717 -43 -810 L12 -850 L5 -757 C36 -679 88 -617 72 -519 C52 -415 93 -373 90 -280 C89 -163 145 -55 182 20Z','#6684a3',null);
 shape(c,'M-175 20 C-125 -78 -146 -189 -111 -286 C-81 -373 -107 -434 -86 -512 C-61 -609 -90 -717 -43 -810 L-21 -789 C-49 -677 -32 -619 -50 -523 C-62 -414 -32 -374 -64 -285 C-103 -190 -75 -97 -107 20Z','#4f6595',null);
 shape(c,'M-24 -794 C-29 -702 24 -655 32 -580 C42 -501 2 -450 24 -365 C62 -257 35 -162 88 -74 C27 -91 18 -165 1 -218 C-24 -298 -58 -325 -49 -395 C-38 -474 -12 -507 -23 -585 C-35 -662 -56 -733 -24 -794Z','#8c9cb2',null);
 shape(c,'M-89 -515 C-66 -524 -44 -508 -28 -490 C-43 -450 -19 -422 -36 -392 C-60 -375 -74 -386 -89 -397 C-71 -438 -103 -467 -89 -515Z','#b6979b',null);
 curve(c,[-89,-229,-63,-298,-94,-347,-57,-404],'#95b7b5',7);curve(c,[37,-505,22,-596,11,-651,-15,-705],'#b4c4b8',7);
 for(const [yy,dir]of[[-198,1],[-387,-1],[-609,1]]){fern(c,dir*51,yy,1.1,'#58ab7b',dir);fern(c,dir*66,yy+10,.7,'#a4ce62',-dir);}
 c.restore();}
export function landmarks(c,g,left,right){
 const center=W/2,floor=MAP.floor,jungle=MAP.jungle,high=MAP.upper;
 // Use actual island anchors: no legacy coordinates survive a topology resize.
 const islands=PLATFORMS.filter(p=>p.kind==='island'&&p.solid),anchors=[W*.18,W*.82].map(target=>islands.reduce((best,p)=>!best||Math.abs(p.x+p.w*.5-target)<Math.abs(best.x+best.w*.5-target)?p:best,null)).filter(Boolean);
 for(const p of anchors){const x=p.x+p.w*.28,flip=x<center?1:-1;if(x+600<left||x-600>right)continue;
  scenicSpire(c,x+flip*175,floor,floor-high+290,flip);
  waterfall(c,x-flip*144,high-176,88,floor-high+151,g.time,.72);
  c.save();c.translate(x,high-2);c.scale(flip,1);brokenArch(c,0,0,.93,true);
  // Gold masonry, cool chipped faces, lime creepers and coral leaves echo the concept sheet.
  shape(c,'M-166 -70 C-153 -74 -142 -75 -135 -65 L-131 -16 L-143 4 L-167 4Z','#edb94e','#77617e',2);line(c,-160,-65,-154,-21,'#ffe698',4);
  shape(c,'M-157 -190 C-139 -215 -119 -233 -100 -244 C-107 -218 -131 -209 -135 -192 C-144 -179 -146 -166 -158 -161Z','#bada32',null);
  curve(c,[-127,-215,-91,-216,-135,-167,-112,-139],'#4b9e63',10);curve(c,[-125,-215,-94,-214,-134,-165,-112,-139],'#d0e34b',4);
  fern(c,-154,-173,.87,'#91c83f',-1);fern(c,145,-159,.76,'#85c541');shrub(c,-181,0,.7,biome(x));coralPlant(c,180,0,.65,-1);c.restore();
 }
 // The central cataract spans both battle levels, framed by curving blue stone pillars.
 if(center+720>left&&center-720<right){const top=Math.max(90,high-260);scenicSpire(c,center-415,floor,floor-top-50,1);scenicSpire(c,center+385,floor,floor-top-15,-1);
  waterfall(c,center-85,top,122,floor-top-25,g.time,.76);waterfall(c,center+75,top+49,58,floor-top-75,g.time+.9,.65);
  brokenArch(c,center+15,high+86,1.52,false);
  oval(c,center-60,floor-12,161,14,'#96e9e255');oval(c,center-45,floor-14,100,6,'#ddfff760');
  for(let k=0;k<6;k++){const xx=center-115+Math.sin(k*3.7)*65,yy=top+95+((g.time*44+k*139)%(floor-top-160)),radius=2+Math.sin(g.time*3+k);c.save();c.translate(xx,yy);c.scale(radius/2,radius/2);shape(c,'M0 -5 Q1 -1 5 0 Q1 1 0 5 Q-1 1 -5 0 Q-1 -1 0 -5Z','#ddfff7',null);c.restore();}
  coralPlant(c,center-347,floor,.9);coralPlant(c,center+370,floor,.82,-1);
 }
 const groves=(MAP.health||[]).filter(p=>p.id.startsWith('grove'));
 for(const p of groves){if(p.x+220<left||p.x-220>right)continue;const b=biome(p.x);oval(c,p.x,jungle-3,167,13,'#3c567c33');coralPlant(c,p.x-160,jungle,.6);shrub(c,p.x+154,jungle,.78,b,1);fern(c,p.x-194,jungle,.84,b.moss);fern(c,p.x+202,jungle,.7,b.leaf,-1);}
 // Small ruin fragments at the lower approaches give the long run specific visual landmarks.
 for(const p of(MAP.health||[]).filter(p=>p.id.startsWith('approach'))){const x=p.x+(p.x<center?275:-275);if(x+300<left||x-300>right)continue;brokenArch(c,x,floor,.66,true);coralPlant(c,x-119,floor,.65);fern(c,x+107,floor,1.1,'#b1d93d',-1);}
}

export function tower(c,e,g){
 const team=TEAM[e.team],armor=e.team?'#de4656':'#267ed0',light=e.team?'#ffae79':'#82ddfa',dark=e.team?'#792a50':'#303b7c',cream='#f1cf85';
 c.save();c.translate(e.x,e.y);
 if(!e.alive){shape(c,'M-87 0 C-77 -20 -72 -38 -54 -33 L-23 -19 C-13 -37 2 -44 19 -33 L39 -17 C59 -29 75 -25 91 0Z','#4e5868',INK,4);shape(c,'M-42 -11 C-48 -35 -31 -46 -5 -31 L21 -17 C5 -9 -20 -3 -42 -11Z',dark,INK,3);curve(c,[27,-11,24,-41,58,-52,66,-30],'#a3aa9c',7);c.restore();return;}
 if(e.type==='core'){
  shape(c,'M-115 0 C-113 -27 -94 -44 -74 -55 L-51 -58 L54 -58 C91 -54 109 -30 115 0Z','#425a6b',INK,5);
  shape(c,'M-77 -44 C-89 -93 -95 -156 -88 -214 C-82 -270 -57 -298 -17 -301 C33 -309 71 -285 85 -242 C100 -192 91 -103 78 -43 C39 -27 -40 -28 -77 -44Z',armor,INK,5);
  shape(c,'M41 -292 C66 -283 82 -264 87 -236 C99 -185 90 -104 78 -43 L48 -36 C68 -102 74 -177 66 -220 C61 -251 54 -276 41 -292Z',dark,null);
  curve(c,[-79,-204,-85,-249,-62,-281,-37,-290],light,5);
  shape(c,'M-69 -218 C-65 -259 -44 -285 -12 -286 C29 -294 60 -270 70 -235 C45 -244 22 -254 -3 -250 C-25 -247 -45 -232 -69 -218Z',light,INK,3);
  shape(c,'M-57 -210 C-40 -233 38 -235 58 -207 C73 -172 64 -103 43 -72 C20 -58 -21 -58 -45 -73 C-65 -105 -72 -176 -57 -210Z','#293f52',INK,5);
  shape(c,'M-45 -199 C-27 -217 25 -221 44 -199 C56 -165 49 -118 34 -91 C17 -80 -19 -79 -34 -91 C-50 -122 -55 -163 -45 -199Z',dark,null);
  c.save();c.translate(0,-150);const pulse=1+Math.sin(g.time*2.5)*.035;c.scale(pulse,pulse);
  shape(c,'M-2 -60 C15 -40 39 -25 32 8 C29 33 10 47 0 59 C-14 43 -34 29 -34 4 C-38 -28 -18 -39 -2 -60Z',team,'#d9edc5',3);
  shape(c,'M-2 -60 C-8 -28 5 -22 -5 2 C-15 26 -6 44 0 59 C-14 43 -34 29 -34 4 C-38 -28 -18 -39 -2 -60Z',light,null);
  shape(c,'M2 -39 C23 -16 16 -1 4 17 C-7 1 -12 -15 2 -39Z','#ecffe0',null);c.restore();
  curve(c,[-39,-200,-53,-173,-49,-130,-37,-111],'#d4f4db',4);
  for(const side of[-1,1]){c.save();c.scale(side,1);shape(c,'M67 -231 C84 -236 102 -215 103 -190 L97 -92 C94 -73 81 -63 68 -65 L62 -86 C77 -133 81 -185 67 -231Z','#425c6d',INK,4);curve(c,[82,-207,91,-180,82,-132,81,-101],team,9);curve(c,[87,-206,94,-174,84,-140,86,-113],cream,2);for(let k=0;k<3;k++)line(c,69,-96+k*10,91,-94+k*10,'#a9b6ab',4);shape(c,'M57 -58 C73 -62 87 -51 89 -32 L98 -8 C75 -3 55 -8 46 -21Z',light,INK,4);bolt(c,72,-32,5);c.restore();}
  shape(c,'M-47 -287 C-47 -305 -30 -313 0 -312 C30 -314 46 -306 47 -289 C16 -283 -17 -284 -47 -287Z',cream,INK,4);line(c,-27,-297,27,-297,team,5);
  if(g.coreLocked(e))oval(c,0,-154,119,167,null,team+'65',2);
 }else{
  // Broad sculpted feet and exposed hydraulics make the turret feel heavy before it fires.
  for(const side of[-1,1]){c.save();c.scale(side,1);curve(c,[23,-103,49,-92,51,-47,70,-28],INK,26);curve(c,[23,-103,49,-92,51,-47,70,-28],'#bcc4ac',16);curve(c,[28,-96,47,-88,51,-53,65,-38],'#f2dbab',5);oval(c,38,-81,11,11,dark,INK,3);bolt(c,38,-81,4);shape(c,'M33 -38 C47 -58 74 -55 88 -35 C97 -21 95 -12 101 -3 C82 6 51 4 31 -2 C27 -15 26 -28 33 -38Z',armor,INK,4);shape(c,'M39 -32 C54 -45 76 -41 84 -27 C67 -31 51 -28 37 -22Z',light,null);oval(c,65,-17,12,12,cream,INK,3);oval(c,65,-17,6,6,team,INK,1.5);c.restore();}
  shape(c,'M-31 -145 L32 -145 C38 -109 34 -74 26 -43 C10 -34 -12 -34 -28 -43 C-34 -77 -38 -115 -31 -145Z','#344e60',INK,4);
  for(let k=0;k<5;k++){c.save();c.translate(0,-117+k*12);shape(c,'M-25 -4 C-12 1 10 1 25 -4 L24 2 C11 8 -12 8 -24 2Z','#91b4ac',INK,1.3);c.restore();}
  shape(c,'M-45 -90 C-20 -80 20 -81 44 -92 L38 -51 C16 -40 -17 -42 -38 -51Z',dark,INK,3);
  // The asymmetrical boiler reads as a rounded cartoon machine, with hand-shaped armour plates.
  shape(c,'M-73 -180 C-91 -205 -83 -255 -57 -272 C-31 -289 17 -288 42 -278 C68 -268 82 -245 76 -215 L66 -168 C45 -143 -37 -139 -60 -155Z',armor,INK,5);
  shape(c,'M40 -278 C68 -268 82 -245 76 -215 L66 -168 C44 -149 9 -147 -22 -150 L-27 -166 C16 -159 46 -179 50 -208 C55 -239 51 -262 40 -278Z',dark,null);
  shape(c,'M-63 -249 C-44 -273 17 -281 44 -260 C56 -251 64 -241 66 -229 C47 -241 27 -238 8 -237 C-23 -236 -38 -241 -63 -231Z',light,INK,3);
  shape(c,'M-72 -227 C-59 -222 -47 -211 -43 -193 L-45 -158 C-66 -164 -74 -191 -72 -227Z',dark,null);
  curve(c,[-68,-259,-42,-279,13,-283,43,-263],'#f4d4a3',3);
  // Back exhaust curls and ribs provide a distinct silhouette without busy surface noise.
  const side=e.team?1:-1;c.save();c.scale(side,1);curve(c,[51,-180,105,-173,102,-219,83,-229],INK,20);curve(c,[51,-180,105,-173,102,-219,83,-229],'#9aa99d',12);for(let k=0;k<3;k++)line(c,89,-192-k*8,101,-191-k*8,'#465f6a',3);c.restore();
  box(c,-30,-259,61,14,6,'#324958',INK,3);for(let k=0;k<5;k++)box(c,-24+k*11,-255,7,6,2,'#e0ed9a',null);bolt(c,-46,-255,4);bolt(c,47,-252,4);
  oval(c,0,-190,49,47,dark,INK,4);oval(c,0,-190,37,35,cream,INK,4);
  const angle=e.target?Math.atan2(e.target.y-e.target.h*.5-(e.y-178),e.target.x-e.x):e.team?Math.PI:0;
  c.save();c.translate(0,-178);c.rotate(angle);const kick=e.anim>0?Math.sin(e.anim/.2*Math.PI)*8:0;c.translate(-kick,0);
  shape(c,'M4 -27 C26 -37 55 -34 74 -21 L82 -15 L82 18 C60 34 29 35 5 25Z',armor,INK,5);shape(c,'M5 12 C29 20 61 15 82 6 L82 18 C60 34 29 35 5 25Z',dark,null);shape(c,'M17 -23 C35 -28 57 -25 68 -17 L63 -10 C47 -17 33 -17 18 -13Z',light,null);curve(c,[15,-28,29,-33,47,-32,62,-25],'#d9eff4',2);
  shape(c,'M65 -21 C87 -24 107 -24 122 -20 L126 20 C103 24 81 24 66 21Z','#344a60',INK,4);
  for(let k=0;k<3;k++){const xx=72+k*16;box(c,xx,-24,8,48,3,cream,INK,2);line(c,xx+2,-19,xx+2,15,'#f9edc9',2);}
  shape(c,'M115 -28 C122 -32 133 -32 140 -25 L142 25 C132 32 123 32 116 27Z',armor,INK,4);oval(c,139,0,7,20,'#ffda8e',INK,2);oval(c,141,0,3,13,'#fff2be');
  if(e.anim>.09){shape(c,'M148 -8 C154 -12 156 -19 169 -24 L164 -9 L185 -2 L165 5 L173 20 C159 18 154 9 148 9Z','#ffedb3',null);shape(c,'M149 -4 L173 0 L149 5Z','#fffce4',null);}c.restore();
  oval(c,-4,-179,25,25,armor,INK,4);oval(c,-4,-179,16,16,'#c48553',INK,2);oval(c,-4,-179,12,12,'#ffe19a',INK,2);oval(c,-8,-184,5,5,'#fff8d2');curve(c,[-19,-191,-11,-203,2,-201,10,-192],light,3);
 }
 if(e.hurt>0)curve(c,[-37,-e.h-6,-17,-e.h-12,18,-e.h-12,38,-e.h-6],'#fff3c6',4);
 c.restore();
}
