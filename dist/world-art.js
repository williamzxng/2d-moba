import {W, TEAM, MAP, clamp} from './data.js';
import {ink, brass, glint, paint, pin, panel, oval} from './base-art.js';

const leaf = 'M0 0 C-25 -7 -41 -35 -38 -62 C-13 -56 9 -26 0 0Z';
const bud = 'M0 0 C-25 -8 -31 -32 -21 -44 Q-10 -40 -7 -31 Q-6 -55 5 -61 Q17 -51 13 -33 Q22 -43 31 -41 Q34 -16 0 0Z';
const petal = 'M0 -5 C-16 -10 -21 -33 -9 -40 Q7 -52 16 -34 Q24 -15 0 -5Z';
const feltTiles = new WeakMap();

function felt(c) {
  if (feltTiles.has(c)) return feltTiles.get(c);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 168;
  const brush = tile.getContext('2d');
  let seed = 9243;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  for(let i=0;i<2700;i++){
    const x = random()*168, y = random()*168;
    const dx = (random()-.5)*5, dy = (random()-.5)*4;
    brush.strokeStyle = i%2 ? '#fff5ed38' : '#784d8120';
    brush.lineWidth = .45 + random()*.75;
    brush.beginPath(); brush.moveTo(x,y); brush.lineTo(x+dx,y+dy); brush.stroke();
  }
  const pattern = c.createPattern(tile,'repeat');
  feltTiles.set(c,pattern);
  return pattern;
}

function blossom(c,x,y,scale,color,flat=false) {
  c.save(); c.translate(x,y); c.scale(scale,scale);
  for(let i=0;i<5;i++){
    c.save(); c.rotate(i*Math.PI*2/5);
    if(flat) paint(c,petal,color,null); else pin(c,petal,color,3);
    c.restore();
  }
  oval(c,0,0,10,10,flat?color:'#efba62',flat?null:ink,1.8);
  if(!flat) oval(c,-2,-3,3.5,2,glint);
  c.restore();
}

function sprig(c,x,y,size,flip,color,flat=false) {
  c.save(); c.translate(x,y); c.scale(size*flip,size);
  const stem = 'M-26 0 Q-3 -28 8 -74';
  paint(c,stem,null,flat?color:ink,flat?4:6);
  if(!flat) paint(c,stem,null,brass,2.4);
  for(const [xx,yy,s,a] of [[-18,-8,.62,-.52],[-3,-38,.62,.19],[3,-55,.68,1.24]]){
    c.save(); c.translate(xx,yy); c.rotate(a); c.scale(s,s);
    if(flat) paint(c,leaf,color,null); else {
      pin(c,leaf,color,3.7);
      paint(c,'M-3 -7 Q-16 -28 -27 -42',null,'#f5edbf',2);
    }
    c.restore();
  }
  c.restore();
}

export function backdrop(c,w,h,camera) {
  c.save();
  const sky=c.createLinearGradient(0,0,w*.32,h);
  sky.addColorStop(0,'#debae2'); sky.addColorStop(.52,'#e8cce3'); sky.addColorStop(1,'#f1dace');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  const scale=h/760;
  c.scale(scale,scale);
  const width=w/scale;
  const drift=camera.x*.075;
  const left=Math.floor(drift/820)-1;
  // Botanical silhouettes are pressed into the backing fabric, with quiet gaps over the lanes.
  for(let i=left; i<left+Math.ceil(width/820)+3; i++){
    const x=i*820-drift, y=590-camera.y*.075+Math.sin(i*2.3)*38;
    c.save(); c.translate(x,y);
    paint(c,'M-390 320 Q-300 100 -178 136 Q-143 5 -28 47 Q50 -56 144 52 Q257 12 312 132 Q410 141 480 320Z','#c8abc9',null);
    sprig(c,70,94,2.3,-1,'#c7a7c5',true);
    blossom(c,50,-73,1.5,'#c7a7c5',true);
    c.restore();
  }
  const near=camera.x*.15, start=Math.floor(near/650)-1;
  for(let i=start;i<start+Math.ceil(width/650)+3;i++){
    c.save(); c.translate(i*650-near,660-camera.y*.07+Math.sin(i*1.7)*24);
    paint(c,'M-380 250 Q-291 25 -187 52 Q-137 -67 -36 -15 Q63 -98 148 -21 Q227 -33 280 27 Q363 2 432 151 L432 301 -380 301Z','#b0a0b7',null);
    sprig(c,144,24,1.15,1,'#a798b0',true);
    c.restore();
  }
  c.restore();
  const texture=felt(c);
  if(texture){ c.fillStyle=texture; c.fillRect(0,0,w,h); }
}

function walkway(c,w) {
  panel(c,0,1,w,15,7,'#388e95',ink,3.5);
  panel(c,5,2,w-10,3,1,'#bdf6df',null);
  for(let x=35;x<w-18;x+=69){
    c.save(); c.translate(x,7);
    paint(c,'M-6 0 L0 5 L6 0',null,'#d0ffeb',2.4);
    c.restore();
  }
  for(const x of [9,w-9]) oval(c,x,8,3,3,brass,ink,1);
}

export function terrain(c,p) {
  c.save(); c.translate(p.x,p.y);
  if(p.drop || (!p.solid && ['float','bridge'].includes(p.kind))){
    walkway(c,p.w); c.restore(); return;
  }
  const {w,h}=p;
  const floor=p.kind==='floor', east=p.x>W/2;
  const bank=east?'#62756c':'#557669';
  const matrix=c.getTransform();
  const left=clamp(-matrix.e/matrix.a-40,0,w), right=clamp((c.canvas.width-matrix.e)/matrix.a+40,0,w);
  panel(c,3,7,w,h,10,'#58455638',null);
  panel(c,0,1,w,h-1,8,bank,ink,4);
  // Hand-stitched scallops and pressed leaves sit below the collision edge.
  c.save(); c.beginPath(); c.rect(2,14,w-4,h-17); c.clip();
  for(let i=Math.floor(left/220)-1;i<=Math.ceil(right/220);i++){
    c.save(); c.translate(i*220,14);
    paint(c,'M0 0 H220 V21 Q206 42 184 30 Q156 60 131 39 Q102 62 79 38 Q57 56 34 29 Q14 40 0 22Z',east?'#93ad84':'#8fb38e',null);
    paint(c,'M0 21 Q15 38 34 29 Q57 56 79 38 Q102 62 131 39 Q156 60 184 30 Q206 42 220 21',null,'#344e4d',2);
    if(floor){
      sprig(c,80,133,.66,1,'#739284',true);
      c.save(); c.translate(160,88); c.rotate(-.6); paint(c,leaf,'#688a79',null); c.restore();
    }
    c.restore();
  }
  c.restore();
  panel(c,0,1,w,12,5,'#d7a866',ink,3);
  panel(c,5,2,w-10,3,1,glint,null);
  if(!floor && p.kind!=='cover'){
    sprig(c,42,0,.65,1,'#60ae8a');
    if(w>550) {
      sprig(c,w-65,0,.76,-1,'#80b58d');
      blossom(c,w-53,-48,.38,east?'#f69d98':'#f4b87d');
    }
  }
  c.restore();
}

function seedhead(c,x,y,size,flip) {
  c.save(); c.translate(x,y); c.scale(size*flip,size);
  paint(c,'M0 0 C-8 -86 48 -115 40 -220',null,'#816f89',7);
  paint(c,'M0 0 C-8 -86 48 -115 40 -220',null,'#b899a5',2);
  c.save(); c.translate(40,-210); paint(c,bud,'#bc92a6','#977e94',2); c.restore();
  sprig(c,10,-57,1,-1,'#a5a1ab',true);
  c.restore();
}

export function landmarks(c,g,left,right) {
  for(const cache of MAP.health){
    if(cache.x<left-240 || cache.x>right+240 || cache.id.startsWith('crown')) continue;
    const side=cache.x<W/2?-1:1;
    seedhead(c,cache.x+side*152,cache.y+35,.76,side);
  }
  const mid=W/2;
  if(mid+650<left || mid-650>right) return;
  c.save(); c.translate(mid,MAP.upper);
  // The crown is backed by a large woven floral medallion and two falling silk ribbons.
  const rise=MAP.floor-MAP.upper;
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    c.beginPath(); c.moveTo(245,-160);
    c.bezierCurveTo(170,70,320,300,230,rise);
    c.bezierCurveTo(280,rise,318,rise,330,rise);
    c.bezierCurveTo(366,330,240,85,300,-160);
    c.closePath(); c.fillStyle='#a9c1c3'; c.fill();
    paint(c,'M274 -156 Q235 -12 269 153',null,'#d2d4cf',3);
    seedhead(c,410,rise,1.24,-1);
    c.restore();
  }
  blossom(c,0,-170,4.3,'#c3a1bb',true);
  c.restore();
}

function cannon(c,e) {
  const teamColor=e.team?'#ee6969':'#448fc8';
  pin(c,'M-81 -10 Q-73 -36 -40 -48 L-32 -103 Q-55 -134 -55 -179 Q-68 -214 -45 -244 Q-40 -265 -11 -264 Q13 -287 50 -262 Q71 -247 76 -217 L61 -170 Q44 -140 31 -133 L39 -51 Q74 -39 86 -9 Q57 3 -81 -1Z',teamColor,7);
  // The bird's enamel wing doubles as the cannon's armored chest.
  pin(c,'M-39 -163 Q-68 -168 -79 -188 Q-75 -135 -57 -106 Q-53 -90 -61 -61 Q-26 -66 -11 -101 Q1 -140 -8 -166Z',e.team?'#a74763':'#42648b',4);
  paint(c,'M-56 -153 Q-45 -134 -46 -104 M-47 -149 Q-33 -124 -37 -110',null,brass,2);
  paint(c,'M-40 -234 Q-34 -253 -14 -253',null,glint,5);
  pin(c,'M-5 -230 Q27 -254 64 -230 Q65 -211 48 -204 Q27 -193 0 -209Z','#fff1ca',4);
  oval(c,39,-220,7,11,ink);
  paint(c,'M-2 -229 Q27 -248 64 -227',null,ink,4);
  paint(c,'M-20 -48 Q-12 -62 3 -52 L11 -29 Q29 -43 43 -29 L46 -19 L-30 -19Z','#efb45d',ink,3);
}

function core(c,e,g) {
  const color=e.team?'#ed6965':'#4794cb';
  pin(c,'M-80 -13 Q-74 -31 -43 -42 C-115 -96 -108 -203 -63 -245 Q-39 -276 -12 -276 Q-19 -300 -4 -315 Q7 -316 15 -308 Q2 -291 10 -280 Q67 -278 87 -217 Q120 -114 44 -42 Q80 -31 85 -10 Q41 3 -80 -4Z',color,7);
  pin(c,'M-80 -208 Q-72 -272 -19 -280 Q30 -297 67 -254 Q79 -240 88 -207 Q68 -213 52 -201 Q32 -214 13 -200 Q-9 -212 -32 -199 Q-57 -214 -80 -201Z', e.team?'#9b4d69':'#4b6688',5);
  paint(c,'M-61 -240 Q-41 -266 -17 -267',null,glint,4);
  const bob=Math.sin(g.time*2)*2;
  c.save(); c.translate(0,-144+bob);
  pin(c,'M0 -39 C14 -20 31 -14 36 -1 Q36 16 20 18 Q10 28 0 42 Q-10 27 -25 18 Q-48 8 -31 -9 Q-10 -24 0 -39Z','#ffce7b',4);
  paint(c,'M-13 -8 L-2 -23',null,'#fff5cf',3);
  c.restore();
  if(g.coreLocked(e)) oval(c,0,-153,115,164,null,TEAM[e.team]+'78',3);
}

export function tower(c,e,g) {
  c.save(); c.translate(e.x,e.y); c.lineJoin=c.lineCap='round';
  oval(c,5,-4,100,9,'#53365340');
  if(!e.alive){
    pin(c,'M-82 -2 Q-76 -26 -50 -27 L-24 -12 L-12 -36 Q15 -44 28 -20 L48 -28 Q71 -28 86 -2Z','#85727f',4);
  }else if(e.type==='core'){
    core(c,e,g);
  }else{
    // The base and face point down the lane; only the beak swivels with the target.
    const side=e.team?-1:1;
    c.save(); c.scale(side,1); cannon(c,e); c.restore();
    const angle=e.target?Math.atan2(e.target.y-e.target.h*.55-e.y+178,e.target.x-e.x):e.team?Math.PI:0;
    c.save(); c.translate(0,-178); c.rotate(angle);
    const recoil=Math.max(0,e.anim||0)*26;
    c.translate(-recoil,0);
    pin(c,'M-7 -18 Q17 -38 60 -36 Q110 -35 135 -9 Q142 0 134 10 Q95 20 56 24 Q20 28 -7 14Z','#f2ae59',6);
    paint(c,'M13 6 Q73 12 125 0 Q119 14 83 18 L32 22Z','#d58458',null);
    paint(c,'M21 -23 Q54 -32 85 -24',null,glint,4);
    pin(c,'M115 -22 Q139 -15 141 -6 Q147 7 135 14 L119 16 Q124 -5 115 -22Z','#52465b',3.5);
    if(e.anim>.09) paint(c,'M143 -5 L158 -15 L156 -6 L172 0 L155 5 L158 14 L143 7Z','#ffe597',ink,2);
    c.restore();
    oval(c,0,-178,14,14,brass,ink,3); oval(c,-3,-182,4,3,glint);
  }
  c.restore();
}
