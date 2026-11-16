import {W,TEAM,MAP,clamp} from './data.js';
const INK='#263246',TAU=Math.PI*2,paths=new Map();
function shape(c,d,fill,stroke=INK,lw=2.5){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke(p);}}
function box(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,xx,yy,col,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function curve(c,p,col,width=3){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke();}
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');}
function region(x,a,b,d){const t=clamp(x/W,0,1);return t<.5?mix(a,b,t*2):mix(b,d,(t-.5)*2);}
function biome(x){const east=x>W*.55;return east?{rock:'#775b76',shadow:'#443e5c',moss:'#b18e98',leaf:'#a894ae',flower:'#d6a197',soil:'#9e796d'}:{rock:'#6e7762',shadow:'#3f5256',moss:'#a9b17b',leaf:'#94a47c',flower:'#d6b583',soil:'#ad9971'};}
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

export function backdrop(c,w,h,camera){
 const sky=region(camera.x,'#c5d0ac','#c5bcc0','#c3a9bf'),low=region(camera.x,'#7b9b89','#8b8a9c','#9b7e9a');
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,sky);gradient.addColorStop(.65,mix(sky,low,.58));gradient.addColorStop(1,low);c.fillStyle=gradient;c.fillRect(0,0,w,h);
 const scale=h/760,moonX=w*.77-camera.x*.01,moonY=h*.14-camera.y*.012;oval(c,moonX,moonY,51*scale,51*scale,'#f6dcc2');oval(c,moonX+20*scale,moonY-17*scale,43*scale,42*scale,sky);
 c.save();c.scale(scale,scale);
 for(let k=-1;k<Math.ceil(w/scale/680)+2;k++){const x=k*680-camera.x*.033%680,y=80+(k%3)*43;c.save();c.translate(x,y);shape(c,'M0 8 C42 -2 78 2 119 6 C135 -17 172 -21 196 -10 C226 -23 257 -7 267 8 C315 5 348 11 380 16 C298 24 209 21 145 22 C99 23 40 22 0 8Z','#e5ded449',null);c.restore();}
 c.restore();
 // A continuous, quiet valley silhouette gives the irregular canopy room to breathe.
 c.save();c.translate(-camera.x*.018,h*.63-camera.y*.025);c.scale(w/1400,h/760);shape(c,'M-300 170 C-100 110 -12 149 122 61 C251 -23 306 113 437 77 C593 34 620 -37 761 17 C882 63 998 -9 1153 58 C1290 123 1440 71 1700 129 L1700 550 L-300 550Z',mix(low,sky,.35),null);c.restore();
 for(let layer=0;layer<2;layer++){
  const spacing=(layer?520:650)*scale,offset=camera.x*(layer?.14:.065),start=Math.floor(offset/spacing)-2,end=start+Math.ceil(w/spacing)+4;
  const col=region(camera.x,layer?'#728e7f':'#a6b6a0',layer?'#817f96':'#b3a7b0',layer?'#94798d':'#b69cae');
  for(let k=start;k<end;k++){const x=k*spacing-offset,variation=(Math.sin(k*13.7)+1)*.5,y=h*.74+Math.sin(k*2.7)*32*scale-camera.y*(layer?.06:.03),size=(layer?1.02:.85)*(1+variation*.23)*scale,tint=k%3===0?mix(col,'#c1a582',.23):k%3===1?mix(col,'#ae89a2',.19):col;tree(c,x,y,size,tint,mix(tint,sky,.18),k);}
 }
 // Sparse old pumping arches, half swallowed by the forest, establish the setting.
 const spacing=1450*scale,offset=camera.x*.21,start=Math.floor(offset/spacing)-1;
 for(let k=start;k<start+Math.ceil(w/spacing)+3;k++){const x=k*spacing-offset,yy=h*.9-camera.y*.07;c.save();c.translate(x,yy);c.scale(scale,scale);const col=region(camera.x,'#537786','#756f8b','#637993');shape(c,'M-107 80 L-106 -96 C-106 -183 -43 -220 28 -219 C108 -216 143 -175 148 -116 L164 80 L116 80 L103 -110 C100 -151 69 -175 26 -175 C-20 -176 -58 -152 -60 -98 L-62 80Z',col,null);curve(c,[-88,-91,-85,-230,111,-232,128,-93],mix(col,sky,.13),8);fern(c,116,-100,.9,mix(col,sky,.13),-1);c.restore();}
}

function dropPlatform(c,p){
 const{x,y,w}=p;c.save();c.translate(x,y);
 // Top y=0 is the actual collision plane; open teal trusses mean pass-through.
 box(c,0,0,w,18,8,'#386e7c',INK,3);box(c,6,0,w-12,7,3,'#d4eee0',null);line(c,13,2,w-13,2,'#f7f4cd',2);
 for(let xx=25;xx<w-18;xx+=32){line(c,xx,9,xx+12,15,'#79d4c9',3);line(c,xx+12,15,xx+24,9,'#4f8b96',2);}
 line(c,13,18,w-13,18,'#73eee2',3);for(const xx of[9,w-9])bolt(c,xx,9,4);
 for(let xx=55;xx<w-22;xx+=115){c.save();c.translate(xx,29);shape(c,'M-7 -5 L0 1 L7 -5 M-5 2 L0 7 L5 2',null,'#a7f5e5',2.5);c.restore();}
 c.restore();
}
export function terrain(c,p){
 if(p.drop||(!p.solid&&(p.kind==='float'||p.kind==='bridge'))){dropPlatform(c,p);return;}
 const{x,y,w,h,kind}=p,b=biome(x+w/2),rock=b.rock,shadow=b.shadow,cap=x<W/2?'#d4d0a4':'#d8bbb1';
 const matrix=c.getTransform(),left=clamp((-matrix.e)/matrix.a-x-50,0,w),right=clamp((c.canvas.width-matrix.e)/matrix.a-x+50,0,w);
 c.save();c.translate(x,y);
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,mix(rock,'#b9a79a',.13));gradient.addColorStop(.55,rock);gradient.addColorStop(1,shadow);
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
 // Pale unbroken walking edge and heavy dark underlip show where the rock is solid.
 box(c,0,0,w,15,4,cap,INK,3);line(c,7,3,w-7,3,'#f8edc7',3);line(c,3,17,w-3,17,'#263b4c',5);
 for(let i=Math.floor(left/285);i<Math.ceil(right/285);i++){const xx=i*285+39;c.save();c.translate(xx,16);c.scale(i%2?1.45:1,1);shape(c,'M-25 0 L103 0 C99 11 89 17 77 9 C75 27 61 28 55 13 C49 18 42 17 37 10 C30 39 13 40 9 16 C-3 24 -20 20 -25 0Z',b.moss,null);curve(c,[19,12,20,21,17,27,17,31],mix(b.moss,rock,.35),2);c.restore();}
 if(kind!=='floor'){
  for(const edge of[0,w]){line(c,edge,16,edge,h-5,'#223749',4);line(c,edge+(edge===0?6:-6),24,edge+(edge===0?6:-6),h-12,mix(rock,'#d4c59f',.35),2);bolt(c,edge+(edge===0?9:-9),27,3);}
  for(const edge of[24,w-26]){leaf(c,edge,0,23,b.leaf,edge<w/2?1:-1);leaf(c,edge+7,0,14,b.moss,-1);}
  if(kind==='garden'){shrub(c,70,0,.56,b);fern(c,w-45,0,.63,b.leaf,-1);}
  if(kind==='island'&&w>650){shrub(c,68,0,.65,b);fern(c,141,0,.85,b.leaf);shrub(c,w-85,0,.8,b,1);fern(c,w-172,0,.68,b.leaf,-1);if(w>1200){shrub(c,w*.67,0,.62,b,1);fern(c,w*.67-68,0,.7,b.moss);}}
 }
 c.restore();
}

export function landmarks(c,g,left,right){
 const center=W/2,floor=MAP.floor,jungle=MAP.jungle||735;
 // These two abandoned garden doors are quiet, recognizable destinations on the long lane.
 // Their rounded silhouettes sit in the scenic layer, behind the crisp collision lips.
 for(const x of[2200,6200]){if(x+290<left||x-290>right)continue;const b=biome(x),east=x>center;c.save();c.translate(x,MAP.upper);c.scale(east?-1:1,1);
  shape(c,'M-232 9 C-206 -18 -180 -41 -177 -80 C-174 -132 -157 -163 -119 -174 C-145 -132 -141 -106 -126 -75 C-112 -40 -102 -12 -66 6Z',mix(b.leaf,'#63767b',.5),null);
  shape(c,'M-156 3 C-165 -34 -159 -87 -150 -124 C-135 -185 -94 -219 -34 -226 C25 -240 90 -217 124 -169 C150 -130 151 -65 143 4Z',mix(b.rock,'#a2a49b',.4),mix(b.shadow,'#9ba79e',.3),3);
  shape(c,'M-140 -117 C-132 -170 -99 -204 -51 -212 C-17 -219 11 -216 33 -205 C-15 -208 -65 -182 -73 -152 C-100 -146 -121 -130 -140 -117Z',mix(b.soil,'#cec3a6',.32),null);
  shape(c,'M45 -206 C97 -189 124 -150 129 -103 L127 -8 L104 -3 C119 -73 96 -109 94 -140 C83 -173 65 -193 45 -206Z',mix(b.rock,b.shadow,.25),null);
  // A weathered circular ceramic doorway with a soft recessed interior, not a gameplay pickup.
  oval(c,-12,-91,81,91,mix(b.soil,'#b4ad95',.35),mix(b.shadow,'#a3aaa0',.2),5);
  oval(c,-12,-91,65,75,mix(b.shadow,'#899c96',.14),mix(b.shadow,b.rock,.5),4);
  shape(c,'M-74 -81 C-71 -135 -43 -162 -12 -164 C25 -162 48 -129 49 -103 C15 -123 -31 -117 -74 -81Z',mix(b.shadow,'#9ea394',.23),null);
  curve(c,[-70,-112,-60,-156,-10,-184,28,-145],mix(b.soil,'#e0c9a8',.4),6);
  curve(c,[-1,-157,19,-145,26,-128,24,-115],mix(b.shadow,b.rock,.45),3);
  for(let k=0;k<7;k++){const a=Math.PI*.95+k*Math.PI*1.12/6,cx=-12+Math.cos(a)*74,cy=-91+Math.sin(a)*83;line(c,cx,cy,cx+Math.cos(a)*9,cy+Math.sin(a)*10,mix(b.shadow,b.rock,.55),3);}
  // Moss mats and curling creepers break the old silhouette into an irregular garden.
  shape(c,'M-148 -146 C-127 -197 -89 -217 -50 -224 C-17 -240 37 -226 67 -214 C49 -199 25 -201 10 -208 C-2 -188 -20 -192 -25 -204 C-44 -186 -67 -194 -69 -202 C-88 -185 -103 -190 -111 -175 C-123 -162 -132 -157 -148 -146Z',b.moss,null);
  curve(c,[81,-189,34,-168,104,-116,84,-76],mix(b.leaf,b.shadow,.35),11);curve(c,[83,-188,42,-164,108,-114,85,-78],b.leaf,5);
  leaf(c,78,-160,27,b.leaf,-1);leaf(c,88,-132,25,b.moss);leaf(c,91,-105,21,b.leaf,-1);fern(c,-116,-165,.72,b.leaf,-1);
  shrub(c,-162,0,1.05,b);shrub(c,153,0,.9,b,1);fern(c,218,0,.95,b.leaf,-1);fern(c,-219,0,.72,b.moss);
  mushroom(c,109,-3,.55,b.flower);mushroom(c,87,-1,.33,mix(b.flower,b.moss,.25));c.restore();
 }
 if(center+650>left&&center-650<right){c.save();c.translate(center,floor);
  // The old pumping tree is the map's central landmark. All its surfaces are scenery.
  shape(c,'M-489 5 C-409 -23 -381 -81 -360 -181 C-340 -269 -376 -369 -326 -481 C-303 -533 -265 -567 -208 -601 C-250 -549 -267 -494 -269 -437 C-260 -366 -220 -318 -206 -249 C-193 -173 -186 -99 -119 -39 C-202 -51 -243 -100 -261 -160 C-251 -82 -295 -28 -348 6Z','#526b70',null);
  shape(c,'M108 6 C184 -41 214 -113 226 -196 C241 -296 214 -361 251 -443 C288 -527 363 -556 439 -565 C363 -534 324 -473 319 -408 C313 -345 355 -295 362 -222 C375 -112 410 -40 500 8 L395 16 C338 -28 313 -80 297 -141 C283 -59 247 -10 202 15Z','#526b70',null);
  shape(c,'M-318 -325 C-280 -435 -242 -484 -139 -499 C-64 -508 -39 -549 19 -579 C83 -610 182 -578 232 -525 C265 -490 278 -448 284 -412 C241 -473 189 -508 136 -501 C99 -496 77 -471 34 -451 C-31 -421 -95 -437 -147 -413 C-213 -383 -250 -337 -275 -269Z','#647d7e',null);
  curve(c,[-344,-155,-304,-240,-354,-443,-241,-536],'#7b9390',14);curve(c,[291,-224,274,-327,286,-462,365,-503],'#7b9390',12);
  shape(c,'M-25 -590 C0 -584 23 -598 44 -589 C38 -473 22 -395 38 -292 C50 -203 34 -132 55 -43 C31 -29 -2 -30 -28 -42 C-10 -152 -26 -215 -18 -317 C-12 -406 -29 -488 -25 -590Z','#9ac8bf7a',null);
  shape(c,'M-13 -582 C-3 -576 8 -584 17 -582 C6 -444 9 -329 17 -229 C22 -153 8 -99 22 -43 L5 -39 C-4 -147 4 -226 -7 -325 C-16 -410 -8 -490 -13 -582Z','#c8e7cd80',null);
  for(let k=0;k<4;k++){const yy=-535+((g.time*45+k*129)%481);curve(c,[-14,yy,-7,yy+10,10,yy+9,20,yy+1],'#d5efe147',2);}
  oval(c,6,-20,109,17,'#b2d3be38');oval(c,6,-18,72,9,'#c7e0c044');
  // A brass elbow pipe and large wheel are deliberately distinct from traversable ledges.
  curve(c,[-184,-94,-219,-251,-168,-339,-91,-345],'#3d525d',45);curve(c,[-184,-94,-219,-251,-168,-339,-91,-345],'#9b9077',32);curve(c,[-188,-105,-214,-254,-164,-328,-93,-337],'#c0ae87',7);
  for(const yy of[-142,-224]){c.save();c.translate(-192,yy);c.rotate(-.08);box(c,-25,-7,50,14,5,'#697b7c',null);bolt(c,-18,0);bolt(c,18,0);c.restore();}
  oval(c,-107,-343,40,40,'#596d72','#394e5c',5);oval(c,-107,-343,28,28,null,'#b69c7e',7);for(let i=0;i<5;i++){const a=i*TAU/5;line(c,-107,-343,-107+Math.cos(a)*26,-343+Math.sin(a)*26,'#b69c7e',6);}oval(c,-107,-343,9,9,'#d3b88f');
  mushroom(c,-316,-108,.75,'#a77f92');mushroom(c,347,-86,1.1,'#92919f');fern(c,-345,-42,1.2,'#648b7e');fern(c,387,-20,1.05,'#728b83',-1);fern(c,-199,-483,.8,'#7c9a81');
  c.restore();
 }
 // Small native gardens make the two healing grottos different without decorating every platform.
 const pockets=[{x:3450,col:'#aa8a9d',fern:'#779f87'},{x:4950,col:'#928eb2',fern:'#8596a1'}];
 for(const p of pockets){if(p.x+190<left||p.x-190>right)continue;oval(c,p.x,jungle-3,152,13,'#47637055');mushroom(c,p.x-132,jungle,.65,p.col);mushroom(c,p.x+128,jungle,.83,p.col);mushroom(c,p.x+102,jungle,.37,mix(p.col,'#d3b69a',.15));fern(c,p.x-164,jungle,.72,p.fern);fern(c,p.x+160,jungle,.66,p.fern,-1);}
}

export function tower(c,e,g){
 const team=TEAM[e.team],armor=e.team?'#cb6658':'#559eaf',light=e.team?'#f3ad82':'#a2d6cd',dark=e.team?'#834354':'#38697b',cream='#e0d5b0';
 c.save();c.translate(e.x,e.y);
 if(!e.alive){shape(c,'M-87 0 C-77 -20 -72 -38 -54 -33 L-23 -19 C-13 -37 2 -44 19 -33 L39 -17 C59 -29 75 -25 91 0Z','#4e5868',INK,4);shape(c,'M-42 -11 C-48 -35 -31 -46 -5 -31 L21 -17 C5 -9 -20 -3 -42 -11Z',dark,INK,3);curve(c,[27,-11,24,-41,58,-52,66,-30],'#a3aa9c',7);c.restore();return;}
 if(e.type==='core'){
  shape(c,'M-115 0 C-113 -27 -94 -44 -74 -55 L-51 -58 L54 -58 C91 -54 109 -30 115 0Z','#425a6b',INK,5);
  shape(c,'M-77 -44 C-89 -93 -95 -156 -88 -214 C-82 -270 -57 -298 -17 -301 C33 -309 71 -285 85 -242 C100 -192 91 -103 78 -43 C39 -27 -40 -28 -77 -44Z',armor,INK,5);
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
  shape(c,'M-63 -249 C-44 -273 17 -281 44 -260 C56 -251 64 -241 66 -229 C47 -241 27 -238 8 -237 C-23 -236 -38 -241 -63 -231Z',light,INK,3);
  shape(c,'M-72 -227 C-59 -222 -47 -211 -43 -193 L-45 -158 C-66 -164 -74 -191 -72 -227Z',dark,null);
  curve(c,[-68,-259,-42,-279,13,-283,43,-263],'#f4d4a3',3);
  // Back exhaust curls and ribs provide a distinct silhouette without busy surface noise.
  const side=e.team?1:-1;c.save();c.scale(side,1);curve(c,[51,-180,105,-173,102,-219,83,-229],INK,20);curve(c,[51,-180,105,-173,102,-219,83,-229],'#9aa99d',12);for(let k=0;k<3;k++)line(c,89,-192-k*8,101,-191-k*8,'#465f6a',3);c.restore();
  box(c,-30,-259,61,14,6,'#324958',INK,3);for(let k=0;k<5;k++)box(c,-24+k*11,-255,7,6,2,'#e0ed9a',null);bolt(c,-46,-255,4);bolt(c,47,-252,4);
  oval(c,0,-190,49,47,dark,INK,4);oval(c,0,-190,37,35,cream,INK,4);
  const angle=e.target?Math.atan2(e.target.y-e.target.h*.5-(e.y-178),e.target.x-e.x):e.team?Math.PI:0;
  c.save();c.translate(0,-178);c.rotate(angle);const kick=e.anim>0?Math.sin(e.anim/.2*Math.PI)*8:0;c.translate(-kick,0);
  shape(c,'M4 -27 C26 -37 55 -34 74 -21 L82 -15 L82 18 C60 34 29 35 5 25Z',armor,INK,5);shape(c,'M17 -23 C35 -28 57 -25 68 -17 L63 -10 C47 -17 33 -17 18 -13Z',light,null);
  shape(c,'M65 -21 C87 -24 107 -24 122 -20 L126 20 C103 24 81 24 66 21Z','#344a60',INK,4);
  for(let k=0;k<3;k++){const xx=72+k*16;box(c,xx,-24,8,48,3,cream,INK,2);line(c,xx+2,-19,xx+2,15,'#f9edc9',2);}
  shape(c,'M115 -28 C122 -32 133 -32 140 -25 L142 25 C132 32 123 32 116 27Z',armor,INK,4);oval(c,139,0,7,20,'#ffda8e',INK,2);oval(c,141,0,3,13,'#fff2be');
  if(e.anim>.09){shape(c,'M148 -8 C154 -12 156 -19 169 -24 L164 -9 L185 -2 L165 5 L173 20 C159 18 154 9 148 9Z','#ffedb3',null);shape(c,'M149 -4 L173 0 L149 5Z','#fffce4',null);}c.restore();
  oval(c,-4,-179,25,25,armor,INK,4);oval(c,-4,-179,16,16,'#c48553',INK,2);oval(c,-4,-179,12,12,'#ffe19a',INK,2);oval(c,-8,-184,5,5,'#fff8d2');curve(c,[-19,-191,-11,-203,2,-201,10,-192],light,3);
 }
 if(e.hurt>0)curve(c,[-37,-e.h-6,-17,-e.h-12,18,-e.h-12,38,-e.h-6],'#fff3c6',4);
 c.restore();
}
