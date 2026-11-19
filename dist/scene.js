import {drawShop,drawDroid,drawBaseBoundary} from './base-art.js';
import {HEROES,TEAM,W,H,MAP,PLATFORMS,PADS,clamp} from './data.js';
import {TeamPainter} from './team-art.js';
import {followCamera,WORLD_ZOOM} from './camera.js';
import {backdrop,terrain,landmarks,tower,drawBoss,zoneMarker} from './world-art.js';
import {drawHero} from './art.js';
import {gadget,aura,healthCache,kitEffect} from './kit-art.js';
const INK='#202534',TAU=Math.PI*2;
function poly(c,pts,fill,stroke=INK,lw=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function ell(c,x,y,rx,ry,fill,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function rect(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,Math.max(0,w),h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,xx,yy,col,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function star(c,x,y,r,points,col,phase=0,inner=.48,stroke=INK,lw=2){const pts=[];for(let i=0;i<points*2;i++){const a=i*Math.PI/points+phase,rr=i%2?r*inner:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}poly(c,pts,col,stroke,lw);}
function cross(c,x,y,size,col){line(c,x-size,y,x+size,y,col,4);line(c,x,y-size,x,y+size,col,4);}

function recallChannel(c,e,time,still) {
 const progress=clamp(e.recall/2.4,0,1),rise=e.h+38+progress*90;
 const radius=45,turn=still?0:time*1.65;
 c.save();c.translate(e.x,e.y-2);
 const halo=c.createRadialGradient(0,-e.h*.55,4,0,-e.h*.55,e.h*.92);
 halo.addColorStop(0,'rgba(65,196,255,'+(.32+.25*progress)+')');
 halo.addColorStop(.55,'rgba(37,153,254,.23)');halo.addColorStop(1,'rgba(25,129,255,0)');
 c.fillStyle=halo;c.fillRect(-e.h,-e.h*1.55,e.h*2,e.h*2);
 const light=c.createLinearGradient(0,0,0,-rise);
 light.addColorStop(0,'#24a9ff42');light.addColorStop(.76,'#51ceff14');light.addColorStop(1,'#78dbff00');
 c.fillStyle=light;c.fillRect(-radius,-rise,radius*2,rise);
 // Rising tapered streaks converge above the head as the teleport charges.
 for(let i=0;i<7;i++){
  const phase=still?(i+.5)/7:(e.recall*.94+i*.382)%1;
  const side=i%2===0?1:-1,base=side*(24+(i*13)%28);
  const x=base*(1-phase*.34),y=-phase*rise,length=16+progress*36;
  c.save();c.globalAlpha=.25+.72*Math.sin(Math.PI*phase);
  poly(c,[[x-2,y],[x,y+6],[x+2,y],[x-side*3,y-length]],'#a0f7ff',null);
  c.restore();
 }
 ell(c,0,0,radius,10,'#145f9755','#196eae',4);
 c.beginPath();c.ellipse(0,0,radius,10,0,-Math.PI/2,-Math.PI/2+TAU*progress);
 c.strokeStyle='#9cf4ff';c.lineWidth=3.5;c.stroke();
 for(let i=0;i<4;i++){
  const a=turn+i*Math.PI/2,x=Math.cos(a)*radius,y=Math.sin(a)*10;
  line(c,x,y-2,x,y-8,'#b4f6ff',2.2);
 }
 for(let i=0;i<2;i++){
  const step=still?(i+1)/3:(progress*2.2+i*.5)%1;
  const y=-rise*step,r=radius*(1-.31*step);
  c.beginPath();c.ellipse(0,y,r,8,0,Math.PI*1.06,Math.PI*1.94);
  c.strokeStyle='#6be0ffbb';c.lineWidth=2;c.stroke();
 }
 c.restore();
}
function recallFlash(c,f,p,still) {
 const arrive=f.type==='recallArrive',ease=1-(1-p)*(1-p);
 const r=arrive?20+ease*54:44-ease*37;
 const beam=still?38:arrive?166*(1-ease):166*(1-p*.45);
 c.save();c.translate(f.x,f.y-2);
 const shaft=c.createLinearGradient(0,0,0,-beam);
 shaft.addColorStop(0,arrive?'#2faaff80':'#65dfff80');shaft.addColorStop(.68,'#4ecaff32');shaft.addColorStop(1,'#c8faff00');
 c.fillStyle=shaft;c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.23,-beam);c.lineTo(r*.23,-beam);c.lineTo(r,0);c.closePath();c.fill();
 ell(c,0,0,r,Math.max(2,r*.20),null,'#8ceaff',3.5);
 ell(c,0,-beam*.5,r*.54,Math.max(2,r*.10),null,'#c6faff',2);
 for(let i=0;i<4;i++){
  const a=(i+.25)*Math.PI/2,x=Math.cos(a)*r*.85,y=Math.sin(a)*r*.17;
  line(c,x,y,x*.53,y-beam*.62,'#69d5ff',1.7);
 }
 c.restore();
}

export class Renderer {
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.width=0;this.height=0;this.scale=1;this.offsetX=0;this.offsetY=0;this.dpr=1;this.teamPainter=new TeamPainter();this.motionPreference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');}
 resize(){
  const w=innerWidth,h=innerHeight;
  // Limit the full-screen world raster on 4K and Retina displays. DOM HUD stays native.
  const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(4_150_000/Math.max(1,w*h)));
  if(w===this.width&&h===this.height&&dpr===this.dpr)return;
  this.width=w;this.height=h;this.dpr=dpr;
  this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
  this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';
  this.scale=WORLD_ZOOM*Math.max(w/1524,h/852);
 }
 screenToWorld(x,y){return{x:(x-this.offsetX)/this.scale,y:(y-this.offsetY)/this.scale};}
 background(g){backdrop(this.c,this.width,this.height,g.camera);}
 render(g,dt,menu=false){this.resize();const c=this.c,w=this.width,h=this.height,s=this.scale,t=g.time,e=g.follow,vw=w/s,vh=h/s;
  followCamera(g.camera,e,vw,vh,dt);this.offsetX=w/2-g.camera.x*s;this.offsetY=h/2-g.camera.y*s;
  // Impact offsets are presentation-only: neither followCamera nor the mouse's
  // screenToWorld conversion receives shake, so held aim cannot drift.
  const shake=this.impactOffset(g);
  c.setTransform(this.dpr,0,0,this.dpr,0,0);this.background(g);c.save();c.translate(this.offsetX+shake.x,this.offsetY+shake.y);c.scale(s,s);c.lineJoin='round';c.lineCap='round';const left=g.camera.x-vw/2-250,right=g.camera.x+vw/2+250;
  this.landmarks(g,left,right);
  drawBaseBoundary(c,0,0,-left);
  drawBaseBoundary(c,W,1,right-W);
  for(const p of PLATFORMS)if(p.x+p.w>left&&p.x<right)this.platform(p);
  for(const x of PADS)if(x>left&&x<right)this.pad(x,t,x===W/2);
  for(let team=0;team<2;team++)if(MAP.shops[team]>left&&MAP.shops[team]<right)this.shop(MAP.shops[team],team,t,!g.spectate&&g.player.team===team&&g.player.alive&&g.player.atBase);
  for(const f of g.effects)if(['heal','stasis','afterimage'].includes(f.type))this.effect(f,t);
  for(const p of g.healthPacks)if(p.x>left&&p.x<right)healthCache(c,p,t);
  for(const a of g.entities)if((a.type==='turret'||a.type==='core')&&a.x>left&&a.x<right)this.structure(a,g);
  const live=g.entities.filter(a=>a.alive&&!['turret','core'].includes(a.type)&&a.x>left&&a.x<right).sort((a,b)=>a.y-b.y);
  for(const a of live){if(a.type==='hero'){
    const col=TEAM[a.team===g.player.team?0:1];ell(c,a.x,a.y+2,27,5,col+'90');
    if(a.recall>0)recallChannel(c,a,t,this.motionPreference?.matches);
    this.teamPainter.paint(c,a,t,g.player.team);aura(c,a,t);if(a.shield>0){c.save();c.translate(a.x,a.y-43);for(let k=0;k<3;k++){const ang=t*.8+k*TAU/3,xx=Math.cos(ang)*43,yy=Math.sin(ang)*51;poly(c,[[xx-10,yy-17],[xx+10,yy-17],[xx+15,yy],[xx,yy+20],[xx-15,yy]],'#c3f49a30',a.def===2?'#c3f49a':col,3);}c.restore();}
    if(a.stun>0)for(let k=0;k<3;k++)star(c,a.x-18+k*18,a.y-112+Math.sin(t*10+k)*3,5,4,'#ffed8c',t);
    if(!(a.cloak>0&&a.team!==g.player.team))this.health(a,a.y-[150,138,176,157,165,176][a.def],g);
   }else if(a.type==='droid'){this.droid(a,t);this.health(a,a.y-(a.siege?88:66),g);}else if(a.type==='sentry'){this.sentry(a,t);this.health(a,a.y-76,g);}else if(a.type==='creep'){this.creep(a,t);this.health(a,a.y-60,g);}else if(a.type==='boss'){drawBoss(c,a,t);this.health(a,a.y-a.h-27,g);}else if(a.type==='decoy')this.teamPainter.paint(c,a,t,g.player.team);else gadget(c,a,t);
  }
  for(const p of g.pickups){const bob=Math.sin(t*5+p.x)*3;poly(c,[[p.x,p.y-8+bob],[p.x+6,p.y+bob],[p.x,p.y+8+bob],[p.x-6,p.y+bob]],'#ffe098',INK,2);}
  for(const shot of g.shots)if(shot.x>left&&shot.x<right)this.shot(shot,t);
  for(const f of g.effects)if(!['heal','stasis','afterimage','cast'].includes(f.type)&&f.x+f.r>left&&f.x-f.r<right)this.effect(f,t);
  c.restore();this.combatOverlay(g);
 }
 impactOffset(g){
  if(this.motionPreference?.matches)return{x:0,y:0};
  const impact=g.impact;if(!impact)return{x:0,y:0};
  const outgoing=clamp((impact.outgoing||0)/.18,0,1),incoming=clamp((impact.incoming||0)/.30,0,1),power=clamp(impact.power??.5,.3,1);
  const amplitude=Math.max(outgoing*outgoing*(2.5+3.5*power),incoming*incoming*(4+5*power));
  if(amplitude<=0)return{x:0,y:0};
  return{x:Math.sin(g.time*113)*amplitude,y:Math.cos(g.time*139+.8)*amplitude*.65};
 }
 combatOverlay(g){
  const impact=g.impact;if(!impact)return;const c=this.c,w=this.width,h=this.height;
  c.save();c.lineCap='round';
  const incoming=clamp((impact.incoming||0)/.30,0,1);
  if(incoming>0){
   const side=impact.side===-1?-1:1,edge=side<0?0:w,inside=edge-side*w*.29;
   const fade=incoming*incoming*(.10+.10*clamp(impact.power??.5,.3,1)),gradient=c.createLinearGradient(edge,0,inside,0);
   gradient.addColorStop(0,`rgba(217,41,60,${fade})`);gradient.addColorStop(.45,`rgba(217,41,60,${fade*.35})`);gradient.addColorStop(1,'rgba(217,41,60,0)');c.fillStyle=gradient;c.fillRect(Math.min(edge,inside),0,Math.abs(inside-edge),h);
   c.globalAlpha=incoming*.7;const x=side<0?17:w-17,y=h*.47;line(c,x-side*4,y-12,x,y,'#ff7180',2.5);line(c,x,y,x-side*4,y+12,'#ff7180',2.5);c.globalAlpha=1;
  }
  // The four short strokes confirm real damage; their center stays exactly on
  // the logical reticle while the world has a small, decaying impact offset.
  const outgoing=clamp((impact.outgoing||0)/.18,0,1),e=g.follow;
  if(outgoing>0&&!g.spectate&&e?.alive&&e.aim){
   const x=e.aim.x*this.scale+this.offsetX,y=e.aim.y*this.scale+this.offsetY;
   if(x>10&&x<w-10&&y>10&&y<h-10){c.globalAlpha=Math.min(1,outgoing*2);for(const dx of[-1,1])for(const dy of[-1,1]){line(c,x+dx*11,y+dy*11,x+dx*18,y+dy*18,'#2a2639',4);line(c,x+dx*11,y+dy*11,x+dx*18,y+dy*18,'#ff6374',2.5);}}
  }
  c.restore();
 }
 label(text,x,y,color='#fff1ce',size=12){const c=this.c;c.font=`700 ${size+2}px "Barlow Condensed","Bahnschrift",sans-serif`;c.textAlign='center';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);}
 landmarks(g,left,right){landmarks(this.c,g,left,right);for(const z of MAP.zones)if(z.x>left&&z.x<right)zoneMarker(this.c,z);}
 platform(p){terrain(this.c,p);}
 pad(x,t,central){
  const c=this.c,light=central?'#ffdf80':'#a3f2d5';
  c.save();c.translate(x,MAP.floor);
  rect(c,-46,-11,92,16,6,'#304353',INK,3);
  poly(c,[[-40,-9],[-31,-18],[31,-18],[40,-9]],'#82939a',INK,3);
  poly(c,[[-29,-17],[0,-32],[29,-17],[20,-15],[0,-24],[-20,-15]],light,INK,2.5);
  for(const side of [-1,1])rect(c,side*35-4,-6,8,4,2,light,null);
  const phase=(t*1.4)%1,rise=phase*35;
  c.globalAlpha=.8*(1-phase);
  poly(c,[[-15,-41-rise],[0,-51-rise],[15,-41-rise]],null,light,4);
  c.restore();
 }
 shop(x,team,t,canShop){drawShop(this.c,x,team,t,(...args)=>this.label(...args),canShop);}
 structure(e,g){tower(this.c,e,g);if(e.alive)this.health(e,e.y-e.h-22,g);}
 health(e,y,g){const c=this.c,hero=e.type==='hero',boss=e.type==='boss',structure=['turret','core'].includes(e.type),friendly=e.team===g.player.team;
  const heroLabel=clamp(10/this.scale,12,24);
  const w=boss?194:hero?clamp(46/this.scale,72,110):e.type==='core'?206:structure?158:e.type==='sentry'?52:e.siege?58:44,h=boss?15:hero?7:structure?10:5,ratio=clamp(e.hp/e.maxHp,0,1),segments=boss?20:hero?clamp(Math.ceil(e.maxHp/150),7,14):structure?20:6;
  const fillColor=boss?'#efb340':hero?friendly?'#26b9f5':'#f14860':'#8ed64b',light=boss?'#ffe397':hero?friendly?'#a2eeff':'#ffb0bc':'#d7f798';
  rect(c,e.x-w/2-3,y-3,w+6,h+6,1,INK,boss?'#eed08e':hero?'#e7e4da':'#b7cbb2',hero||boss?1.5:1);
  const gap=2,unit=w/segments;for(let k=0;k<segments;k++){const fill=clamp(ratio*segments-k,0,1),trail=clamp((e.hpTrail??e.hp)/e.maxHp*segments-k,0,1),xx=e.x-w/2+k*unit;rect(c,xx,y,unit-gap,h,0,'#293641',null);if(trail>fill)rect(c,xx,y,(unit-gap)*trail,h,0,boss?'#976c3c':hero?'#a7a5ad':'#4a784b',null);if(fill>0){rect(c,xx,y,(unit-gap)*fill,h,0,fillColor,null);line(c,xx,y+1,xx+(unit-gap)*fill,y+1,light,1);}}
  if(hero){this.label(HEROES[e.def].name,e.x,y-8,e===g.follow?'#fff0b8':friendly?'#b4e8f8':'#ffc0c3',heroLabel);poly(c,[[e.x-w/2-12,y-1],[e.x-w/2-6,y+3],[e.x-w/2-12,y+7]],fillColor,INK,1);if(e===g.follow)poly(c,[[e.x-5,y-heroLabel-18],[e.x+5,y-heroLabel-18],[e.x,y-heroLabel-12]],'#fff0b8',INK,1);}
  if(boss)this.label('QUARRY KING',e.x,y-10,'#ffe1a0',13);
 }
 droid(e,t){drawDroid(this.c,e,t);}
 creep(entity, time) {
  const c = this.c;
  const bob = Math.sin(time * 4 + entity.id) * 1.6;
  c.save();
  c.translate(entity.x, entity.y);
  const size=entity.elite?1.2:1;
  c.scale((entity.face || 1)*size, size);
  const ink = '#353044';
  for (const side of [-1, 1]) {
    ell(c, side * 16, -3, 12, 5, '#96c780', ink, 2.5);
  }
  c.translate(0, bob);
  // The raised brow and lopsided grin keep the wild frog distinct from droids.
  c.beginPath();
  c.moveTo(-25, -15);
  c.bezierCurveTo(-29, -25, -20, -27, -18, -33);
  c.bezierCurveTo(-18, -47, -2, -46, 2, -34);
  c.bezierCurveTo(13, -48, 28, -40, 23, -27);
  c.bezierCurveTo(36, -9, 18, -2, 2, -2);
  c.bezierCurveTo(-12, -2, -23, -5, -25, -15);
  c.closePath();
  c.fillStyle = '#aed668';
  c.fill();
  c.strokeStyle = ink; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#e3f79c';
  c.beginPath(); c.ellipse(-16,-25,4,2,-.5,0,TAU); c.fill();
  ell(c, 2, -10, 14, 6, '#f8e9ae');
  for (const [x,y] of [[-9,-32],[15,-30]]) {
    ell(c, x, y, 6, 5, '#fff4d6', ink, 1.5);
    ell(c, x + 2, y, 2.5, 3.5, ink);
  }
  ell(c,-16,-19,4,2.5,'#ec9b86');
  c.beginPath(); c.moveTo(0,-17); c.quadraticCurveTo(8,-10,16,-18);
  c.strokeStyle=ink; c.lineWidth=2; c.stroke();
  c.restore();
 }
 sentry(e,t){const c=this.c,p=clamp((14-e.life)*4,0,1);c.save();c.translate(e.x,e.y);c.scale(1,.25+.75*p);for(const k of[-1,1])line(c,k*8,-13,k*29,-1,INK,6);rect(c,-23,-43,46,32,6,'#e9b856',INK,4);rect(c,-18,-37,35,13,4,'#35414e',INK,3);ell(c,0,-30,6,6,TEAM[e.team]);line(c,0,-45,7,-60,INK,3);ell(c,7,-62,4,4,'#fff1a7');const a=e.target?Math.atan2(e.target.y-35-(e.y-29),e.target.x-e.x):Math.sin(t)*.3;c.save();c.translate(9,-26);c.rotate(a);rect(c,0,-7,28,14,3,'#7c888b',INK,3);c.restore();c.restore();}
 shot(s,t){const c=this.c,enemy=s.team===1,team=TEAM[s.team]||'#ffdc8f';c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));
  if(s.kind==='dynamite'){c.rotate(t*7);rect(c,-5,-15,10,30,4,'#dd6e50',INK,2);rect(c,-7,-5,14,10,1,'#efd28a',INK,2);line(c,0,-15,4,-23,'#e6d9b2',2);star(c,4,-23,5,4,'#fff3b7',t*14,.4,null);}
  else if(s.kind==='water'){ell(c,0,0,10,6,'#6fdbec',INK,2);ell(c,3,-1,4,2,'#e5fff9');}
  else if(s.kind==='beam'){line(c,-130,0,12,0,INK,12);line(c,-130,0,12,0,'#69e7ff',8);line(c,-120,0,12,0,'#fff9df',3);}
  else if(s.kind==='rocket'){for(let k=0;k<3;k++)ell(c,-38-k*20,Math.sin(t*18+k)*4,12-k*2,8-k,'#d8d4bdaa');poly(c,[[-25,-12],[13,-12],[33,0],[13,12],[-25,12]],'#e9b05b',INK,4);rect(c,-19,-7,31,14,3,team,INK,2);star(c,-32,0,15,4,'#fff09c',t*9,.45,null);}
  else if(s.kind==='grenade'){c.rotate(t*9);ell(c,0,0,12,13,'#ffc35d',INK,3);rect(c,-5,-18,10,8,2,'#738b85',INK,2);star(c,2,-23,5,4,'#fff3ba',t*12,.45,null);}
  else if(s.kind==='orb'){star(c,0,0,18,6,'#ffdc6b',t*4,.72,INK,3);ell(c,0,0,8,8,'#fff6c9');line(c,-28,-3,-18,2,team,3);}
  else if(s.kind==='star'){star(c,0,0,10,4,'#e5c5ff',t*4,.4,INK,2);}
  else{line(c,-14,0,3,0,INK,s.r+5);line(c,-13,0,3,0,team,s.r+1);if(enemy)poly(c,[[5,-4],[12,0],[5,4]],'#ffae87',null);else ell(c,6,0,4,3,'#fff3c3');}
  c.restore();
 }
 effect(f,t){const c=this.c,p=clamp(1-f.life/f.maxLife,0,1),fade=Math.min(1,f.life*5),team=TEAM[f.team]||'#eee1b4';c.save();c.globalAlpha=fade;
  if(kitEffect(c,f,t)){c.restore();return;}
  if(f.type==='contactSpark'){
   c.translate(f.x,f.y);c.rotate(f.angle);c.globalAlpha=1-p;
   star(c,0,0,15*(1-p*.55),5,'#fff6d3',0,.38,'#e87742',2);
   for(const angle of [2.45,3.8]){
    const d=10+11*p;
    line(c,Math.cos(angle)*d,Math.sin(angle)*d,Math.cos(angle)*(d+6),Math.sin(angle)*(d+6),'#ffd37c',2);
   }
  }
  else if(f.type==='trailEnd'){
   c.translate(f.x,f.y);c.rotate(f.angle);
   const radius=f.r*(.65+Math.sin(p*Math.PI)*.4),water=f.kind==='water';
   const ink=water?'#88efff':f.kind==='star'?'#edc6ff':team;
   c.globalAlpha=1-p*p;
   if(p<.72)star(c,0,0,radius*(1-p*.55),4,'#fff5cc',0,.30,ink,2);
   for(let i=-1;i<=1;i++){const a=i*1.1+.24,rr=radius*(.65+p*.8);line(c,Math.cos(a)*rr,Math.sin(a)*rr,Math.cos(a)*(rr+3),Math.sin(a)*(rr+3),ink,2.4);}
  }
  else if(f.type==='quarryTell'){const progress=1-clamp(f.life/(f.maxLife||.8),0,1),r=f.r||110,closing=this.motionPreference?.matches?0:progress;
   c.globalAlpha=Math.min(1,f.life*12);ell(c,f.x,f.y-3,r,16,'#f2bd4320','#ffd378',3);ell(c,f.x,f.y-3,r*.75,10,null,'#c4804260',1.5);
   for(const side of[-1,1]){const xx=f.x+side*(r+30-closing*26);line(c,xx,f.y-13,xx-side*8,f.y-3,'#ffe6aa',3);line(c,xx-side*8,f.y-3,xx,f.y+7,'#ffe6aa',3);}
   this.label('JUMP / DODGE',f.x,f.y-27,'#ffe1a0',10);
  }
  else if(f.type==='bounty'){
   const rise=44*(1-Math.pow(1-p,2));
   c.translate(f.x,f.y-rise);const scale=1+.18*Math.sin(Math.PI*Math.min(1,p*4));c.scale(scale,scale);
   const digits='+'+f.amount;
   c.font='700 22px "Barlow Condensed",sans-serif';const w=c.measureText(digits).width;
   const x=-w/2-8;
   poly(c,[[x,-16],[x+7,-10],[x,-1],[x-7,-10]],'#ffc344','#332537',2.6);
   line(c,x-3,-10,x,-14,'#fff4b2',2);
   this.label(digits,9,0,'#ffdc6a',20);
   if(!f.recipient?.human)this.label(f.recipient?HEROES[f.recipient.def].name:'TEAM',1,14,f.team===0?'#aeeaff':'#ffc4c7',11);
  }
  else if(f.type==='number'){this.label(String(f.text),f.x,f.y-p*32,f.solar?'#ffe58f':f.team===1?'#ffb79b':'#fff4cf',f.crit?17:13);}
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
  else if(f.type==='land'){for(const side of[-1,1])for(let k=0;k<3;k++){const xx=f.x+side*(12+p*f.r+k*9),yy=f.y-3-Math.sin(p*Math.PI)*(6+k*3);ell(c,xx,yy,(7+k)*(1-p)+1,(3+k)*(1-p)+1,'#e9d4b6',null);}}
  else if(f.type==='recallDepart'||f.type==='recallArrive')recallFlash(c,f,p,this.motionPreference?.matches);
  else if(f.type==='jump'||f.type==='arrival'){ell(c,f.x,f.y,f.r*(.4+p*.7),f.r*.18,null,f.type==='jump'?'#eee4c3':team,3*(1-p)+1);}
  c.restore();
 }
 minimap(canvas,g){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,sx=w/W,sy=h/H;
  if(!this.mapTerrain||this.mapTerrain.width!==w||this.mapTerrain.height!==h){
   const terrain=canvas.ownerDocument.createElement('canvas');
   terrain.width=w;terrain.height=h;
   const layer=terrain.getContext('2d'),gradient=layer.createLinearGradient(0,0,w,0);
   gradient.addColorStop(0,'#d59739');gradient.addColorStop(.49,'#ffdb72');gradient.addColorStop(.51,'#f7ce69');gradient.addColorStop(1,'#d89940');
   layer.fillStyle=gradient;layer.fillRect(0,0,w,h);
   for(const p of PLATFORMS){layer.fillStyle=p.drop?'#a3703e':'#755137';layer.fillRect(p.x*sx,p.y*sy,p.w*sx,3);}
   for(const x of PADS){layer.fillStyle='#e8d49a';layer.fillRect(x*sx-1,MAP.floor*sy-5,2,4);}
   this.mapTerrain=terrain;
  }
  c.drawImage(this.mapTerrain,0,0);
  for(const p of g.healthPacks)if(!p.cooldown){c.fillStyle='#285950';c.fillRect(p.x*sx-2,p.y*sy-1,4,2);c.fillRect(p.x*sx-1,p.y*sy-2,2,4);}
  const visible=g.entities.filter(a=>a.alive&&['droid','creep','turret','core','boss','hero'].includes(a.type)&&!(a.cloak>0&&a.team!==g.player.team));
  const priority={droid:0,creep:0,turret:1,core:1,boss:2,hero:3};
  visible.sort((a,b)=>(priority[a.type]+(a===g.follow))-(priority[b.type]+(b===g.follow)));
  for(const a of visible){
   const x=Math.max(7,Math.min(w-7,a.x*sx)),y=(a.y-a.h*.5)*sy,ally=a.team===g.player.team;
   const color=ally?'#46c7fa':'#f35267',edge='#29313b';
   c.save();c.translate(x,y);c.lineJoin='round';
   if(a.type==='hero'){
    if(a===g.follow)ell(c,0,0,9,9,'#192d39','#fffae2',2);
    if(ally)ell(c,0,0,5.8,5.8,color,edge,1.8);
    else poly(c,[[0,-7],[6.5,0],[0,7],[-6.5,0]],color,edge,1.8);
   }else if(a.type==='turret'){
    c.scale(ally?1:-1,1);poly(c,[[-5,5],[-4,1],[-3,0],[-3,-5],[2,-5],[2,-3],[7,-3],[7,0],[2,0],[4,1],[5,5]],color,edge,1.6);
   }else if(a.type==='core')poly(c,[[-7,7],[-6,-2],[-2,-7],[2,-7],[6,-2],[7,7]],color,edge,2);
   else if(a.type==='boss'){poly(c,[[0,-8],[7,0],[0,8],[-7,0]],'#794076',edge,1.8);line(c,0,-3,0,2,'#fff3b8',2);}
   else ell(c,0,0,a.type==='creep'?2.8:2.3,a.type==='creep'?2.8:2.3,a.type==='creep'?'#448150':color,edge,1);
   c.restore();
  }
  c.strokeStyle='#253944b0';c.lineWidth=1;c.strokeRect((g.camera.x-this.width/this.scale/2)*sx,(g.camera.y-this.height/this.scale/2)*sy,this.width/this.scale*sx,this.height/this.scale*sy);
 }
}
