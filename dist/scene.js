import {HEROES,TEAM,W,H,MAP,PLATFORMS,PADS,clamp} from './data.js';
import {drawHero} from './art.js';
const INK='#202534',TAU=Math.PI*2;
function poly(c,pts,fill,stroke=INK,lw=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function ell(c,x,y,rx,ry,fill,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function rect(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,Math.max(0,w),h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,xx,yy,col,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function star(c,x,y,r,points,col,phase=0,inner=.48,stroke=INK,lw=2){const pts=[];for(let i=0;i<points*2;i++){const a=i*Math.PI/points+phase,rr=i%2?r*inner:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}poly(c,pts,col,stroke,lw);}
function cross(c,x,y,size,col){line(c,x-size,y,x+size,y,col,4);line(c,x,y-size,x,y+size,col,4);}

export class Renderer {
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.width=0;this.height=0;this.scale=1;this.offsetX=0;this.offsetY=0;this.dpr=1;}
 resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);if(w===this.width&&h===this.height&&dpr===this.dpr)return;this.width=w;this.height=h;this.dpr=dpr;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';this.scale=w>=h?Math.max(w/1120,h/650):w/820;}
 screenToWorld(x,y){return{x:(x-this.offsetX)/this.scale,y:(y-this.offsetY)/this.scale};}
 background(g){const c=this.c,w=this.width,h=this.height;c.fillStyle='#849b9d';c.fillRect(0,0,w,h);
  // Three quiet, flat-color depth layers. Only playable objects have dark outlines.
  const horizon=h*.38-g.camera.y*.035;ell(c,w*.78-g.camera.x*.025,horizon-65,83,83,'#b5c3b1');
  for(let layer=0;layer<2;layer++){const unit=layer?430:620,offset=g.camera.x*(layer?.12:.045);c.fillStyle=layer?'#55747d':'#708c90';for(let i=-1;i<w/unit+2;i++){const x=i*unit-offset%unit,y=horizon+(layer?30:-45);poly(c,[[x-140,h],[x-80,y+130],[x-50,y-65],[x-4,y-90],[x+28,y+120],[x+120,h]],c.fillStyle,null);ell(c,x-15,y-65,160,64,c.fillStyle);ell(c,x+120,y-35,130,53,c.fillStyle);}}
  c.fillStyle='#3e5d6a';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+100;x+=100)c.lineTo(x,h*.77+Math.sin(x*.006+g.camera.x*.0003)*35);c.lineTo(w,h);c.fill();
 }
 render(g,dt,menu=false){this.resize();const c=this.c,w=this.width,h=this.height,s=this.scale,t=g.time,e=g.follow,vw=w/s,vh=h/s;
  const lead=clamp((e.aim.x-e.x)*.12,-100,100),tx=clamp(e.x+lead,vw/2,W-vw/2),ty=clamp(e.y-175,vh/2,H-vh/2);
  g.camera.x+=(tx-g.camera.x)*Math.min(1,dt*6);g.camera.y+=(ty-g.camera.y)*Math.min(1,dt*5);this.offsetX=w/2-g.camera.x*s;this.offsetY=h/2-g.camera.y*s;
  c.setTransform(this.dpr,0,0,this.dpr,0,0);this.background(g);c.save();c.translate(this.offsetX,this.offsetY);c.scale(s,s);c.lineJoin='round';c.lineCap='round';const left=g.camera.x-vw/2-250,right=g.camera.x+vw/2+250;
  this.landmarks(g,left,right);
  for(const p of PLATFORMS)if(p.x+p.w>left&&p.x<right)this.platform(p);
  for(const x of PADS)if(x>left&&x<right)this.pad(x,t,x===2100);
  for(let team=0;team<2;team++)if(MAP.shops[team]>left&&MAP.shops[team]<right)this.shop(MAP.shops[team],team,t);
  for(const f of g.effects)if(['heal','stasis','afterimage'].includes(f.type))this.effect(f,t);
  for(const a of g.entities)if((a.type==='turret'||a.type==='core')&&a.x>left&&a.x<right)this.structure(a,g);
  const live=g.entities.filter(a=>a.alive&&!['turret','core'].includes(a.type)&&a.x>left&&a.x<right).sort((a,b)=>a.y-b.y);
  for(const a of live){if(a.type==='hero'){
    const col=TEAM[a.team];ell(c,a.x,a.y+2,27,5,col+'90');
    if(a.recall>0){const p=a.recall/2.4;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.ellipse(a.x,a.y-5,45,14,0,-Math.PI/2,-Math.PI/2+TAU*p);c.stroke();for(let k=0;k<3;k++)line(c,a.x-22+k*22,a.y-10,a.x-22+k*22,a.y-10-p*95,col+'80',2);}
    drawHero(c,a,t);if(a.shield>0){c.save();c.translate(a.x,a.y-43);for(let k=0;k<3;k++){const ang=t*.8+k*TAU/3,xx=Math.cos(ang)*43,yy=Math.sin(ang)*51;poly(c,[[xx-10,yy-17],[xx+10,yy-17],[xx+15,yy],[xx,yy+20],[xx-15,yy]],'#c3f49a30',a.def===2?'#c3f49a':col,3);}c.restore();}
    if(a.safe>0)ell(c,a.x,a.y-43,42,58,null,'#fff3d078',2);
    if(a.stun>0)for(let k=0;k<3;k++)star(c,a.x-18+k*18,a.y-112+Math.sin(t*10+k)*3,5,4,'#ffed8c',t);
    this.health(a,a.y-110,g);
   }else if(a.type==='droid')this.droid(a,t);else if(a.type==='sentry')this.sentry(a,t);else if(a.type==='creep')this.creep(a,t);
  }
  for(const p of g.pickups){const bob=Math.sin(t*5+p.x)*3;poly(c,[[p.x,p.y-8+bob],[p.x+6,p.y+bob],[p.x,p.y+8+bob],[p.x-6,p.y+bob]],'#ffe098',INK,2);}
  for(const shot of g.shots)if(shot.x>left&&shot.x<right)this.shot(shot,t);
  for(const f of g.effects)if(!['heal','stasis','afterimage','cast'].includes(f.type)&&f.x+f.r>left&&f.x-f.r<right)this.effect(f,t);
  c.restore();
 }
 label(text,x,y,color='#fff1ce',size=12){const c=this.c;c.font=`900 ${size}px "Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);}
 landmarks(g,left,right){const c=this.c;
  // Jungle walls make two enclosed pockets; the unfilled center is the vertical launch route.
  for(const x of [1590,2250]){if(x+360<left||x>right)continue;poly(c,[[x,600],[x+360,600],[x+360,716],[x+300,735],[x+65,735],[x,705]],'#3b4e59',null);for(const side of[35,325]){line(c,x+side,601,x+side-12,700,'#506e6c',9);ell(c,x+side-5,642,18,7,'#608274');}this.label('JUNGLE',x+180,647,'#839a8d',12);}
  if(2100>left&&2100<right){for(const x of[2035,2165]){line(c,x,905,x,634,'#aec8b127',3);}this.label('UPDRAFT',2100,862,'#d5d4a9',11);}
 }
 platform(p){const c=this.c,{x,y,w,h,kind}=p;
  if(kind==='bridge'){rect(c,x,y,w,17,2,'#705e52',INK,4);rect(c,x+2,y-5,w-4,8,1,'#e7d6a5',null);for(let k=18;k<w;k+=70)line(c,x+k,y+9,x+k+30,y+9,'#3d3a41',3);return;}
  if(kind==='float'){poly(c,[[x,y],[x+w,y],[x+w-18,y+25],[x+20,y+25]],'#4d4149',INK,4);rect(c,x+2,y-6,w-4,12,4,'#eee0b9',INK,3);return;}
  const bottom=kind==='floor'?y+h:y+h;poly(c,[[x,y],[x+w,y],[x+w-16,bottom-20],[x+w*.78,bottom+9],[x+w*.52,bottom-2],[x+w*.22,bottom+14],[x+14,bottom-8]],'#413641',INK,5);
  poly(c,[[x+8,y+23],[x+w-8,y+23],[x+w-27,bottom-26],[x+w*.5,bottom-20],[x+25,bottom-24]],'#51414a',null);
  // Sparse rock facets, always lower contrast than the playable edge.
  for(let xx=x+90;xx<x+w-40;xx+=260){poly(c,[[xx,y+38],[xx+60,y+35],[xx+79,y+61],[xx+22,y+73]],'#5d4c52',null);}
  poly(c,[[x,y-7],[x+w,y-7],[x+w-5,y+10],[x+w-50,y+12],[x+40,y+15],[x+5,y+9]],'#e9d6a7',INK,4);
  line(c,x+12,y-2,x+w-12,y-2,'#fff0cb',3);
  if(kind==='garden'){for(const edge of[x+25,x+w-30]){poly(c,[[edge-20,y-8],[edge-12,y-26],[edge,y-13],[edge+12,y-29],[edge+20,y-7]],'#87925d',INK,2);}}
 }
 pad(x,t,central){const c=this.c,y=920;rect(c,x-37,y-8,74,14,5,'#2d3e4c',INK,3);poly(c,[[x-25,y-10],[x,y-27],[x+25,y-10]],central?'#ffe386':'#bdcda1',INK,3);const phase=(t*1.4)%1;c.globalAlpha=(1-phase)*.75;poly(c,[[x-13,y-37-phase*40],[x,y-47-phase*40],[x+13,y-37-phase*40]],null,central?'#fff0b2':'#d5e3bc',3);c.globalAlpha=1;}
 shop(x,team,t){const c=this.c,y=920,col=TEAM[team];c.save();c.translate(x,y);
  rect(c,-119,-164,238,161,14,'#c4b68c',INK,5);rect(c,-103,-144,206,133,7,'#5a6663',INK,4);rect(c,-52,-120,104,115,13,'#243b45',INK,5);
  rect(c,-40,-108,80,98,8,'#efdba3',null);rect(c,-33,-99,66,88,5,'#d5bf87',null);rect(c,-101,-115,43,57,5,'#273b49',INK,3);cross(c,-80,-86,11,'#b1e494');
  // Shopkeeper with a clear face and waving antenna.
  ell(c,76,-85,28,30,'#ebbd6c',INK,4);ell(c,68,-91,7,9,'#fff1c4',INK,2);ell(c,86,-91,7,9,'#fff1c4',INK,2);ell(c,70,-90,2,4,INK);ell(c,88,-90,2,4,INK);line(c,67,-72,85,-72,INK,3);line(c,75,-114,82,-132+Math.sin(t*3)*3,INK,3);ell(c,82,-134+Math.sin(t*3)*3,4,4,col);
  rect(c,47,-59,57,45,6,'#af7451',INK,3);rect(c,-126,-166,252,21,3,'#f5dfad',INK,4);
  for(let k=0;k<7;k++)poly(c,[[-123+k*35,-163],[-88+k*35,-163],[-83+k*35,-132],[-128+k*35,-132]],k%2?'#f5dfad':team?'#bd6b53':'#4b8292',INK,2);
  rect(c,-90,-213,180,42,8,'#f5e2b3',INK,5);this.label('THE PIT STOP',0,-186,'#fff1bc',19);
  rect(c,-128,-12,256,15,4,'#778273',INK,4);line(c,-43,-2,43,-2,'#b0e6ad',6);this.label('SHOP  [Q]  +  HEAL',0,-232,'#fff1ce',12);c.restore();
 }
 structure(e,g){const c=this.c,col=TEAM[e.team];c.save();c.translate(e.x,e.y);
  if(!e.alive){poly(c,[[-60,0],[-52,-25],[-22,-40],[4,-18],[30,-38],[59,0]],'#514c52',INK,4);rect(c,-27,-20,43,15,3,'#7e7c70');c.restore();return;}
  if(e.type==='core'){
   rect(c,-90,-27,180,27,6,'#738388',INK,5);poly(c,[[-78,-27],[-68,-188],[-38,-226],[38,-226],[68,-188],[78,-27]],'#b6b9a7',INK,6);
   rect(c,-53,-189,106,145,20,'#304a59',INK,5);const pulse=1+Math.sin(g.time*3)*.05;star(c,0,-115,46*pulse,4,col,Math.PI/2,.42,'#f4f7d6',4);rect(c,-25,-223,50,23,5,col,INK,4);
   for(const side of[-1,1]){rect(c,side*66-14,-168,28,110,7,'#697f87',INK,4);rect(c,side*66-7,-148,14,68,3,col,null);}
   if(g.coreLocked(e)){ell(c,0,-118,101,133,null,col+'80',3);this.label('SHIELDED',0,-285,col,12);}else this.label('CORE EXPOSED',0,-285,'#ffecac',12);
  }else{
   poly(c,[[-65,0],[-58,-24],[-31,-39],[31,-39],[58,-24],[65,0]],'#6f7f84',INK,5);rect(c,-33,-100,66,69,8,'#526978',INK,5);rect(c,-45,-153,90,67,15,'#c0c4ad',INK,5);rect(c,-36,-148,72,14,5,col,INK,3);
   const angle=e.target?Math.atan2(e.target.y-e.target.h*.5-(e.y-116),e.target.x-e.x):e.team?Math.PI:0;c.save();c.translate(0,-116);c.rotate(angle);rect(c,3,-18,66,36,6,'#3f596a',INK,5);rect(c,59,-23,20,46,4,'#b0b9ac',INK,4);rect(c,67,-15,7,30,2,col,null);if(e.anim>.07)star(c,95,0,23,5,'#fff2c5',g.time, .4,INK,2);c.restore();
   ell(c,0,-111,17,17,col,INK,4);ell(c,0,-111,7,7,'#f4f3d3');for(let k=-1;k<=1;k++)rect(c,k*17-5,-73,10,20,2,col,null);
   this.label(e.y===510?'UPPER GATE':'LOWER GATE',0,-213,'#ece4c3',11);
  }c.restore();this.health(e,e.y-e.h-31,g);
 }
 health(e,y,g){const c=this.c,hero=e.type==='hero',w=hero?73:e.type==='core'?132:105,h=hero?8:10,col=TEAM[e.team];rect(c,e.x-w/2-2,y-2,w+4,h+4,2,INK,'#fff0c3',1);rect(c,e.x-w/2,y,w*clamp(e.hp/e.maxHp,0,1),h,1,col,null);
  if(hero){this.label(e===g.follow?'▼ '+HEROES[e.def].name:HEROES[e.def].name,e.x,y-8,e===g.follow?'#fff0a9':'#f2edd5',11);if(e.team===1)poly(c,[[e.x-w/2-12,y],[e.x-w/2-6,y+4],[e.x-w/2-12,y+8]],col,null);}
 }
 droid(e,t){const c=this.c;c.save();c.translate(e.x,e.y);c.scale(e.face*(e.siege?1.17:1),e.siege?1.17:1);for(const k of[-1,1]){ell(c,k*14,-5,10,10,'#343d48',INK,3);line(c,k*14-4,-5,k*14+4,-5,'#8a9c9d',2);}rect(c,-22,-32,44,25,8,e.team?'#9c6b60':'#5a8191',INK,3);rect(c,-16,-29,31,9,3,TEAM[e.team],null);rect(c,12,-22,20,10,3,'#aeb5a6',INK,2);if(e.siege)rect(c,-14,-48,43,16,4,'#82918e',INK,3);c.restore();if(e.hp<e.maxHp*.95){line(c,e.x-16,e.y-44,e.x+16,e.y-44,INK,5);line(c,e.x-16,e.y-44,e.x-16+32*e.hp/e.maxHp,e.y-44,TEAM[e.team],3);}}
 creep(e,t){const c=this.c;c.save();c.translate(e.x,e.y);const bob=Math.sin(t*4+e.id)*2;ell(c,0,-18+bob,23,21,'#b1b66f',INK,3);for(const k of[-1,1]){ell(c,k*14,-33+bob,9,9,'#d4d890',INK,3);ell(c,k*14+2,-33+bob,3,5,INK);ell(c,k*20,-3,11,5,'#7d985f',INK,2);}line(c,-8,-12+bob,10,-12+bob,INK,3);c.restore();}
 sentry(e,t){const c=this.c,p=clamp((14-e.life)*4,0,1);c.save();c.translate(e.x,e.y);c.scale(1,.25+.75*p);for(const k of[-1,1])line(c,k*8,-13,k*29,-1,INK,6);rect(c,-23,-43,46,32,6,'#e9b856',INK,4);rect(c,-18,-37,35,13,4,'#35414e',INK,3);ell(c,0,-30,6,6,TEAM[e.team]);line(c,0,-45,7,-60,INK,3);ell(c,7,-62,4,4,'#fff1a7');const a=e.target?Math.atan2(e.target.y-35-(e.y-29),e.target.x-e.x):Math.sin(t)*.3;c.save();c.translate(9,-26);c.rotate(a);rect(c,0,-7,28,14,3,'#7c888b',INK,3);c.restore();c.restore();}
 shot(s,t){const c=this.c,enemy=s.team===1,team=TEAM[s.team]||'#ffdc8f';c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));
  if(s.kind==='beam'){line(c,-130,0,12,0,INK,12);line(c,-130,0,12,0,'#69e7ff',8);line(c,-120,0,12,0,'#fff9df',3);}
  else if(s.kind==='rocket'){for(let k=0;k<3;k++)ell(c,-38-k*20,Math.sin(t*18+k)*4,12-k*2,8-k,'#d8d4bdaa');poly(c,[[-25,-12],[13,-12],[33,0],[13,12],[-25,12]],'#e9b05b',INK,4);rect(c,-19,-7,31,14,3,team,INK,2);star(c,-32,0,15,4,'#fff09c',t*9,.45,null);}
  else if(s.kind==='grenade'){c.rotate(t*9);ell(c,0,0,12,13,'#ffc35d',INK,3);rect(c,-5,-18,10,8,2,'#738b85',INK,2);star(c,2,-23,5,4,'#fff3ba',t*12,.45,null);}
  else if(s.kind==='orb'){star(c,0,0,18,6,'#ffdc6b',t*4,.72,INK,3);ell(c,0,0,8,8,'#fff6c9');line(c,-28,-3,-18,2,team,3);}
  else if(s.kind==='star'){star(c,0,0,10,4,'#e5c5ff',t*4,.4,INK,2);}
  else{line(c,-14,0,3,0,INK,s.r+5);line(c,-13,0,3,0,team,s.r+1);if(enemy)poly(c,[[5,-4],[12,0],[5,4]],'#ffae87',null);else ell(c,6,0,4,3,'#fff3c3');}
  c.restore();
 }
 effect(f,t){const c=this.c,p=clamp(1-f.life/f.maxLife,0,1),fade=Math.min(1,f.life*5),team=TEAM[f.team]||'#eee1b4';c.save();c.globalAlpha=fade;
  if(f.type==='number'){this.label(String(f.text),f.x,f.y-p*32,f.solar?'#ffe58f':f.team===1?'#ffb79b':'#fff4cf',f.crit?17:13);}
  else if(f.type==='afterimage'){c.globalAlpha=(1-p)*.3;drawHero(c,{...f,x:f.x,y:f.y,id:0,vx:600,dash:1,grounded:false,aim:{x:f.x+f.face*100,y:f.y-30}},t);}
  else if(f.type==='heal'){const r=f.r;ell(c,f.x,f.y,r,r*.45,'#b8ff8b0b','#bdf99b80',3);for(let k=0;k<4;k++){const phase=(t*.6+k*.25)%1,xx=f.x+(k-1.5)*r*.36,yy=f.y+15-phase*80;c.globalAlpha=fade*(1-phase)*.9;cross(c,xx,yy,6,'#c2ff9d');}c.globalAlpha=fade;for(const side of[-1,1]){poly(c,[[f.x+side*r*.8,f.y+30],[f.x+side*r*.92,f.y+8],[f.x+side*r*.64,f.y+17]],'#8ac686',INK,2);}}
  else if(f.type==='stasis'){c.save();c.translate(f.x,f.y);const pts=[];for(let k=0;k<6;k++){const a=k*TAU/6;pts.push([Math.cos(a)*f.r,Math.sin(a)*f.r*.65]);}poly(c,pts,'#72d7ff0c','#8ee2ff',3);for(let k=-1;k<=1;k++)line(c,-f.r*.7,k*f.r*.23,f.r*.7,k*f.r*.23,'#8ee2ff30',1);for(let k=0;k<3;k++){const a=t*.8+k*TAU/3;star(c,Math.cos(a)*f.r,Math.sin(a)*f.r*.65,9,4,'#a9eaff',a,.5,INK,2);}c.restore();}
  else if(f.type==='meteor'){if(!f.done){ell(c,f.x,f.y,f.r*.7,13,null,'#f2c5ff',3);line(c,f.x-7,f.y,f.x+7,f.y,'#fff5b8',3);const progress=clamp(1-f.delay/.35,0,1),yy=f.y-(1-progress)*290;c.globalAlpha=fade*.8;poly(c,[[f.x-45,yy-140],[f.x+13,yy-15],[f.x-9,yy]],'#d4afffaa',null);star(c,f.x,yy,22,5,'#fff0a6',-Math.PI/2,.45,INK,3);}}
  else if(f.type==='bloom'){const r=f.r*(.35+p*.65);for(let k=0;k<6;k++){const a=k*TAU/6+p*3;c.save();c.translate(f.x+Math.cos(a)*r*.7,f.y+Math.sin(a)*r*.6);c.rotate(a+Math.PI/2);poly(c,[[-28,0],[10,-13],[33,0],[8,6]],'#fff0e6',INK,3);line(c,-28,4,14,8,'#fb80b5',5);c.restore();}}
  else if(f.type==='slam'){const r=f.r*Math.min(1,p*2+.2);ell(c,f.x,f.y,r,13,null,'#ffe1a1',5*(1-p)+1);for(let k=-3;k<=3;k++){const xx=f.x+k*r/3,hh=Math.sin(Math.PI*p)*((3-Math.abs(k))*12+20);poly(c,[[xx-18,f.y],[xx-8,f.y-hh],[xx+2,f.y-hh*.7],[xx+17,f.y]],'#c5b882',INK,3);}for(let k=0;k<5;k++){const a=k*2.2;rect(c,f.x+Math.cos(a)*r*.7,f.y-Math.sin(p*Math.PI)*70-Math.abs(Math.sin(a))*25,9,9,1,'#d1c397',INK,2);}}
  else if(f.type==='shield'){for(let k=0;k<6;k++){const a=k*TAU/6,r=40+p*45;poly(c,[[f.x+Math.cos(a)*r,f.y+Math.sin(a)*r],[f.x+Math.cos(a+.2)*(r+13),f.y+Math.sin(a+.2)*(r+13)],[f.x+Math.cos(a+.35)*r,f.y+Math.sin(a+.35)*r]],'#c3f49a',INK,2);}}
  else if(f.type==='railFlash'){c.translate(f.x,f.y);c.rotate(f.angle);if(p<.45){c.globalAlpha=(1-p/.45)*.8;line(c,0,0,f.r,0,'#c9f9ff',6*(1-p)+1);}star(c,25,0,30*(1-p),4,'#e9ffff',Math.PI/4,.2,null);}
  else if(f.type==='shock'){const r=f.r*(.3+p*.7);for(let k=0;k<7;k++){const a=k*TAU/7;const pts=[];for(let j=0;j<5;j++){const rr=r*j/4,aa=a+(j%2?.15:-.1);pts.push([f.x+Math.cos(aa)*rr,f.y+Math.sin(aa)*rr*.7]);}c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=INK;c.lineWidth=6;c.stroke();c.strokeStyle='#ffe59b';c.lineWidth=3;c.stroke();}}
  else if(f.type==='starburst'){star(c,f.x,f.y,f.r*(.35+p*.6),8,'#d6a6fa',p*.2,.35,INK,3);star(c,f.x,f.y,f.r*(.3+p*.3),5,'#fff0b9',-.4,.4,null);}
  else if(f.type==='explosion'){const r=f.r*(.3+Math.sin(p*Math.PI*.7)*.6);star(c,f.x,f.y,r,9,p<.35?'#ffd16c':'#eab179',.2,.68,INK,3);star(c,f.x,f.y,r*.63,7,'#fff0bd',-.1,.55,null);for(let k=0;k<4;k++){const a=k*1.7;ell(c,f.x+Math.cos(a)*r*1.1,f.y+Math.sin(a)*r*.8,6*(1-p)+1,4*(1-p)+1,'#ead5b0',INK,1);}}
  else if(f.type==='deploy'){for(let k=0;k<6;k++){const a=k*TAU/6;rect(c,f.x+Math.cos(a)*f.r*p-5,f.y+Math.sin(a)*f.r*p-5,10,10,2,'#ffe08b',INK,2);}}
  else if(f.type==='slash'){c.translate(f.x,f.y);c.rotate(p*1.3-.65);poly(c,[[10,-f.r*.48],[f.r*.65,-10],[f.r*.6,15],[15,f.r*.45],[f.r*.4,0]],'#fff0d4',INK,2);}
  else if(f.type==='dash'){for(let k=0;k<3;k++)line(c,f.x-65,f.y-18+k*18,f.x+65*(1-p),f.y-18+k*18,'#fba1c2',3);}
  else if(f.type==='jump'||f.type==='arrival'){ell(c,f.x,f.y,f.r*(.4+p*.7),f.r*.18,null,f.type==='jump'?'#eee4c3':team,3*(1-p)+1);}
  c.restore();
 }
 minimap(canvas,g){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,sx=w/W,sy=h/1100;c.clearRect(0,0,w,h);c.fillStyle='#253745';c.fillRect(0,0,w,h);for(const p of PLATFORMS){c.fillStyle=p.kind==='floor'?'#c1b28c':'#8a968b';c.fillRect(p.x*sx,p.y*sy,p.w*sx,3);}for(const x of PADS){c.fillStyle='#e8d49a';c.fillRect(x*sx-1,920*sy-5,2,4);}for(const a of g.entities){if(!a.alive||a.type==='sentry'||a.type==='creep')continue;const x=a.x*sx,y=(a.y-a.h*.5)*sy;c.fillStyle=TEAM[a.team];if(a.type==='core')c.fillRect(x-4,y-5,8,10);else if(a.type==='turret')c.fillRect(x-3,y-3,6,6);else{c.beginPath();c.arc(x,y,a.type==='hero'?3.5:1,0,TAU);c.fill();if(a===g.follow){c.strokeStyle='#fff4cd';c.lineWidth=2;c.beginPath();c.arc(x,y,6,0,TAU);c.stroke();}}}c.strokeStyle='#ffffff50';c.lineWidth=1;c.strokeRect((g.camera.x-this.width/this.scale/2)*sx,(g.camera.y-this.height/this.scale/2)*sy,this.width/this.scale*sx,this.height/this.scale*sy);}
}
