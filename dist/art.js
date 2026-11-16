import {HEROES,TEAM,W,H,PLATFORMS,PADS,clamp} from './data.js';
const INK='#162a37';
export const ICONS={
 bomb:'M13 8a9 9 0 1 0 11 11M20 6l4-4m-3 6 5-1M18 9l4 4M12 15l-2 4',
 rocket:'M11 20 5 22l2-7L20 3l7-1-1 7-12 13-3-2Zm5-8 4 4M7 24l-4 4m7-2-2 3',
 dash:'M3 9h11M1 16h9M4 23h10M19 4l8 12-8 12M13 9l6 7-6 7',
 star:'m16 2 4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1Z',
 fist:'M6 16V9a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v3-4a2 2 0 0 1 4 0v4-2a2 2 0 0 1 4 0v10l3-4 3 2-6 12H10L5 19Z',
 shield:'m16 3 11 4v9c0 6-11 13-11 13S5 22 5 16V7Zm-5 13 4 4 7-9',
 crosshair:'M16 1v7m0 16v7M1 16h7m16 0h7M25 16a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-2v4m-2-2h4',
 field:'M8 6h16l6 10-6 10H8L2 16Zm8-2v24M4 11l24 10M4 21l24-10',
 turret:'M8 21h16l3 7H5Zm2-2V9h12v10M16 9V3h12v5H16M7 15h18',
 bolt:'m18 2-13 17h10l-2 11 14-18H17Z',
 heart:'M16 27 4 15C-3 4 10 0 16 9 22 0 35 4 28 15Z',
 comet:'m28 3-10 6m13 2-7 3M24 3l-8 9M20 22a8 8 0 1 1-16-3 8 8 0 0 1 16 3Z',
 burst:'m16 1 3 9 9-5-5 10 8 3-10 3 5 9-10-5-7 6 1-10-9-4 10-3-3-9 8 5Z',
 clock:'M27 16A11 11 0 1 1 16 5m0-4v7m-5-6h10M16 10v7l6 3',
 home:'m3 15 13-11 13 11M7 12v16h7v-8h5v8h6V12',
 jump:'M5 26h22M16 23V4m-8 9 8-9 8 9',
 sound:'M3 12h7l8-7v22l-8-7H3Zm19-4c6 5 6 11 0 16m3-20c10 7 10 17 0 24',
 pause:'M10 5v22M22 5v22',
 full:'M3 12V3h9m8 0h9v9M3 20v9h9m8 0h9v-9',
 play:'m9 3 19 13L9 29Z',
 crystal:'m16 2 11 9-11 19L5 11Zm-11 9h22M16 2v28',
 eye:'M2 16S7 6 16 6s14 10 14 10-5 10-14 10S2 16 2 16Zm19 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z'
};
export function icon(name){return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]||ICONS.star}"/></svg>`;}
function poly(c,pts,fill,stroke=INK,lw=3){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function ell(c,x,y,rx,ry,fill,stroke=INK,lw=3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function rect(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}}
function line(c,x,y,xx,yy,color,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function glow(c,x,y,r,color){const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);}
export function drawHero(c,e,time=0,scale=1,portrait=false){const d=HEROES[e.def],f=e.face||1,move=Math.abs(e.vx||0)>25,walk=move?Math.sin(time*13+e.id)*7:0,bob=(e.grounded===false?-2:Math.sin(time*3+e.id)*1.5);c.save();c.translate(e.x,e.y);c.scale(scale,scale);ell(c,0,1,29,7,'#102c3b65',null);c.scale(f,1);c.translate(0,bob);c.lineJoin='round';
 const color=d.color,dark=d.dark;
 if(d.id==='luma'){c.save();c.translate(0,-42);const flap=Math.sin(time*6)*.14;c.rotate(flap);poly(c,[[-8,7],[-43,-26],[-42,14],[-25,24]],'#9982c9');poly(c,[[5,7],[41,-32],[46,13],[22,26]],'#d8b9ff');poly(c,[[16,4],[33,-12],[29,12]],'#f6d7ff',null);c.restore();}
 if(d.id==='vex'){c.save();c.rotate(Math.sin(time*5)*.1);poly(c,[[-10,-23],[-35,-13],[-47,-25],[-39,-2],[-18,-3]],dark);c.restore();}
 if(d.id==='rook'||d.id==='mox'||d.id==='nova'){rect(c,-28,-54,20,34,6,dark);rect(c,-25,-48,12,18,3,'#6c8391');line(c,-23,-44,-17,-44,'#b9edeb',3);}
 // Articulated boots and legs.
 for(let side=0;side<2;side++){let lx=side?10:-10,dy=side?walk:-walk;poly(c,[[lx-7,-20],[lx+7,-20],[lx+10+dy,-2],[lx-7+dy,-2]],dark);rect(c,lx-9+dy,-8,23,12,5,d.id==='bront'?'#445f4a':'#344a5a');line(c,lx-3+dy,-3,lx+9+dy,-3,'#91a5a6',2);}
 if(d.id==='bront'){
  poly(c,[[-33,-49],[-21,-72],[18,-72],[37,-45],[29,-15],[-25,-15]],dark);ell(c,0,-39,28,25,color);poly(c,[[-25,-49],[-35,-65],[-18,-67],[-10,-50]],'#6d8f60');poly(c,[[17,-50],[30,-67],[39,-48],[28,-35]],'#c5eb83');ell(c,-7,-62,21,17,color);poly(c,[[-24,-65],[-27,-82],[-10,-72],[0,-81],[12,-68]],'#759854');ell(c,3,-64,7,7,'#f5f6cc');ell(c,5,-63,3,4,INK,null);line(c,0,-52,15,-50,INK,3);rect(c,20,-38,27,25,8,'#b0d777');line(c,-15,-30,8,-27,'#d9ed9c',5);poly(c,[[-28,-43],[-41,-34],[-36,-12],[-19,-14]],'#6d9f5d');
 } else if(d.id==='rook'){
  rect(c,-22,-45,43,30,10,color);rect(c,-15,-40,26,20,5,'#e58737');poly(c,[[-20,-55],[-16,-75],[12,-80],[29,-62],[21,-43],[-13,-43]],color);poly(c,[[-16,-71],[9,-77],[25,-66],[23,-56],[-18,-56]],'#ffc568');rect(c,-11,-61,34,13,5,'#29485a');rect(c,2,-59,17,7,3,'#95f7ed',null);poly(c,[[-14,-73],[-18,-87],[-5,-82],[0,-75]],'#e68334');rect(c,-26,-39,17,18,5,'#ffe18a');rect(c,-4,-27,18,8,3,'#253a49');ell(c,6,-23,3,3,'#70f2e1',null);
 } else if(d.id==='vex'){
  poly(c,[[-18,-46],[13,-49],[21,-18],[-18,-18]],dark);poly(c,[[-19,-45],[-7,-39],[8,-43],[18,-23],[-13,-27]],color);poly(c,[[-22,-65],[-24,-88],[-6,-77],[12,-80],[28,-89],[24,-56],[13,-43],[-13,-48]],color);poly(c,[[-19,-78],[-17,-65],[-9,-73]],dark,null);poly(c,[[17,-74],[23,-81],[20,-65]],dark,null);poly(c,[[-13,-63],[1,-57],[20,-65],[18,-51],[-10,-52]],'#373c61');ell(c,12,-59,5,2,'#c1ffdd',null);line(c,-7,-39,-35,-43,'#f0b3c7',8);poly(c,[[-32,-43],[-57,-35],[-45,-50]],'#ff95b2');poly(c,[[13,-35],[35,-33],[47,-44],[39,-22],[18,-22]],'#c9f7f2');
 } else if(d.id==='nova'){
  poly(c,[[-16,-43],[17,-43],[21,-18],[-18,-18]],'#426e87');rect(c,-13,-42,28,19,5,color);poly(c,[[-20,-65],[-7,-80],[17,-76],[24,-62],[18,-44],[-16,-46]],'#b4dfe6');poly(c,[[-18,-64],[23,-66],[19,-52],[-14,-52]],'#284056');rect(c,0,-61,19,5,2,'#66e8ff',null);line(c,-9,-77,-16,-91,'#5da0af',4);ell(c,-17,-93,4,4,color);poly(c,[[-15,-42],[-30,-12],[-5,-16]],'#456d9d');rect(c,-25,-40,15,16,6,'#88c6d5');
 } else if(d.id==='mox'){
  rect(c,-23,-44,46,29,10,'#db9d40');poly(c,[[-17,-30],[14,-30],[21,-15],[-21,-15]],'#fff0ac');ell(c,0,-60,27,24,color);poly(c,[[-25,-67],[-19,-83],[17,-83],[28,-66]],'#8d6972');rect(c,-25,-70,52,9,4,'#bd8f71');for(let k=0;k<3;k++){ell(c,-13+k*13,-57,7,9,'#f5f9d7');ell(c,-10+k*13,-56,3,5,INK,null);}line(c,-9,-82,-14,-97,INK,3);ell(c,-15,-99,4,4,'#83e6d5');rect(c,-25,-39,16,23,5,'#876d59');
 } else {
  poly(c,[[-17,-43],[14,-43],[24,-9],[0,-16],[-23,-9]],dark);poly(c,[[-12,-41],[9,-41],[15,-20],[-10,-20]],color);ell(c,0,-61,20,22,'#d6bcff');poly(c,[[-21,-61],[-14,-82],[5,-87],[22,-67],[17,-50],[9,-64],[-8,-64],[-17,-50]],'#7e65a5');ell(c,8,-60,5,6,'#fff9d4');ell(c,10,-60,2,4,INK,null);line(c,-12,-80,-19,-96,'#cbb6f7',3);line(c,6,-84,12,-100,'#cbb6f7',3);ell(c,-20,-98,4,4,'#ffe8a6',null);ell(c,13,-102,4,4,'#ffe8a6',null);ell(c,0,-31,6,7,'#ffe6a5');
 }
 if(d.shotSpeed>0){let ang=portrait?-.14:Math.atan2((e.aim?.y??e.y-40)-(e.y-40),((e.aim?.x??e.x+100)-e.x)*f);ang=clamp(ang,-1.4,1.4);c.save();c.translate(12,-36);c.rotate(ang);c.translate(e.anim>0?-4:0,0);rect(c,-5,-9,22,16,7,color);const gun=d.id==='nova'?50:d.id==='rook'?40:28;rect(c,12,-11,gun,19,5,'#38566a');rect(c,18,-13,gun-11,8,3,'#8aaeb3');rect(c,gun+7,-8,10,13,3,d.id==='mox'?'#ffd778':'#7c9eab');ell(c,gun+18,-2,4,6,color);line(c,23,2,gun+8,2,d.color,3);if(e.anim>.05){c.shadowBlur=14;c.shadowColor=color;poly(c,[[gun+22,-2],[gun+36,-10],[gun+32,-2],[gun+47,0],[gun+31,5],[gun+25,8]],'#fff0b0',null);}c.restore();}
 if(e.hurt>0){c.strokeStyle='#fff5c4aa';c.lineWidth=2;c.beginPath();c.ellipse(0,-40,27,34,0,0,Math.PI*2);c.stroke();}
 c.restore();
}
export class Renderer {
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.bg=new Image();this.bg.src='assets/verdant-foundry.png';this.width=0;this.height=0;this.scale=1;this.offsetX=0;this.offsetY=0;this.shake=0;this.dpr=1;}
 resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);if(this.width===w&&this.height===h&&this.dpr===dpr)return;this.width=w;this.height=h;this.dpr=dpr;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';this.scale=Math.max(w/1500,h/850);}
 screenToWorld(x,y){return{x:(x-this.offsetX)/this.scale,y:(y-this.offsetY)/this.scale};}
 render(g,dt,menu=false){this.resize();const c=this.c,w=this.width,h=this.height,s=this.scale,t=g.time,follow=g.follow;const vw=w/s,vh=h/s;
  const targetX=clamp(follow.x+(follow.aim.x-follow.x)*.12,vw/2,W-vw/2),targetY=clamp(follow.y-140,vh/2,H-vh/2);
  g.camera.x+=(targetX-g.camera.x)*Math.min(1,dt*5);g.camera.y+=(targetY-g.camera.y)*Math.min(1,dt*4);this.offsetX=w/2-g.camera.x*s;this.offsetY=h/2-g.camera.y*s;
  c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle='#34394f';c.fillRect(0,0,w,h);
  if(this.bg.complete&&this.bg.naturalWidth){const bh=h*1.18,bw=bh*this.bg.width/this.bg.height,px=(g.camera.x/W)*(bw-w);c.drawImage(this.bg,-px,-h*.12+(g.camera.y/H)*h*.05,bw,bh);}else{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d99182');gr.addColorStop(.5,'#6d6683');gr.addColorStop(1,'#173f4f');c.fillStyle=gr;c.fillRect(0,0,w,h);}
  c.fillStyle='#102c4130';c.fillRect(0,0,w,h);
  // Atmospheric particles move independently of the simulation camera.
  for(let i=0;i<22;i++){const px=((i*173+t*(8+i%3))%w),py=(i*127+Math.sin(t*.5+i)*20)%h;ell(c,px,py,1.5,1.5,'#ffe4ac65',null);}
  c.save();c.translate(this.offsetX,this.offsetY);c.scale(s,s);const left=g.camera.x-vw/2-200,right=g.camera.x+vw/2+200;
  // Foundry conduits and hanging roots behind the playable geometry.
  for(let x=660;x<W;x+=560){if(x<left||x>right)continue;line(c,x,550,x+50,900,'#133f4c70',22);line(c,x+10,570,x+57,905,'#4e8a8770',5);}
  for(const p of PLATFORMS)if(p.x+p.w>left&&p.x<right)this.platform(p,t);
  for(const x of PADS)if(x>left&&x<right){glow(c,x,914,70,'#6ce4d350');rect(c,x-30,912,60,9,3,'#304657');for(let k=0;k<3;k++){const yy=887-k*16-((t*25)%16);c.globalAlpha=(1-k*.25)*.6;poly(c,[[x-13,yy+8],[x,yy],[x+13,yy+8],[x,yy+3]],'#c0fff0',null);}c.globalAlpha=1;}
  for(const x of [270,3930]){const team=x<500?0:1;glow(c,x,850,170,team===0?'#54ead72b':'#ff9c6b2b');rect(c,x-65,879,130,40,8,'#243f48');rect(c,x-52,852,104,33,8,'#608d83');line(c,x-40,865,x+40,865,TEAM[team],6);this.label('UPGRADE STATION',x,840,'#d8efe5',11);}
  for(const e of g.entities)if((e.type==='core'||e.type==='turret')&&e.x>left&&e.x<right)this.structure(e,g);
  for(const f of g.effects)if(f.type==='stasis'||f.type==='heal')this.effect(f,t);
  const live=g.entities.filter(e=>e.alive&&e.type!=='core'&&e.type!=='turret'&&e.x>left&&e.x<right).sort((a,b)=>a.y-b.y);
  for(const e of live){if(e.type==='hero'){if(e.recall>0){glow(c,e.x,e.y-30,95,'#a4eaff4d');c.save();c.strokeStyle=TEAM[e.team];c.lineWidth=3;c.beginPath();c.ellipse(e.x,e.y-35,47,70,0,0,Math.PI*2*e.recall/2.4);c.stroke();c.restore();}drawHero(c,e,t);if(e.shield>0||e.safe>0){c.strokeStyle=e.safe>0?'#ffffff80':TEAM[e.team];c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y-42,48,58,0,0,Math.PI*2);c.stroke();}this.health(e,e.y-e.h-30,g);}
   else if(e.type==='droid')this.droid(e,t);else if(e.type==='creep')this.creep(e,t);else if(e.type==='sentry')this.sentry(e,t);
  }
  for(const p of g.pickups){c.save();c.translate(p.x,p.y);c.rotate(t*1.7);glow(c,0,0,25,'#ffd06050');poly(c,[[0,-10],[8,0],[0,10],[-8,0]],'#ffdb7e','#fff0c5',2);c.restore();}
  for(const shot of g.shots)this.shot(shot,t);
  for(const f of g.effects)if(f.type!=='stasis'&&f.type!=='heal')this.effect(f,t);
  if(!follow.alive){const p=clamp(1-follow.respawn/10,0,1),x=follow.x,y=follow.y-350*(1-p);glow(c,x,y,90,'#ffe6ad40');poly(c,[[x-22,y-55],[x+22,y-55],[x+29,y-8],[x,y+10],[x-29,y-8]],'#526e7d');rect(c,x-13,y-40,26,26,7,TEAM[follow.team]);}
  c.restore();
  const vignette=c.createRadialGradient(w*.5,h*.45,h*.25,w*.5,h*.45,w*.72);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#071e3760');c.fillStyle=vignette;c.fillRect(0,0,w,h);
 }
 label(text,x,y,color='#fff0cc',size=12){const c=this.c;c.font=`700 ${size}px "Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#142d3ce0';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);}
 platform(p,t){const c=this.c,x=p.x,y=p.y,w=p.w,h=p.h;
  if(p.kind==='float'){glow(c,x+w/2,y+12,w*.6,'#5ddbca12');poly(c,[[x,y],[x+w,y],[x+w-12,y+18],[x+12,y+18]],'#3b6470');rect(c,x+8,y-4,w-16,7,2,'#a3dac2',null);line(c,x+22,y+10,x+w-22,y+10,'#75d6d080',2);for(const xx of[x+9,x+w-9])ell(c,xx,y+7,6,7,'#829c91');return;}
  if(p.kind==='bridge'){rect(c,x,y,w,16,4,'#536568');rect(c,x,y-4,w,6,2,'#efd292',null);for(let k=0;k<w;k+=60){line(c,x+k,y+15,x+k+30,y+30,'#314b59',6);line(c,x+k+30,y+30,x+k+60,y+15,'#314b59',6);}return;}
  const pts=[[x,y],[x+w,y],[x+w-10,y+h*.7]];for(let k=0;k<=Math.ceil(w/100);k++){const xx=x+w-k*100;pts.push([Math.max(x,xx),y+h+Math.sin(k*8+x)*25]);}pts.push([x,y+18]);poly(c,pts,p.kind==='floor'?'#244451':'#294b58','#18333f',5);
  for(let k=0;k<w;k+=75){const yy=y+24+Math.abs(Math.sin(k+x))*25;poly(c,[[x+k+6,yy],[x+k+45,yy-6],[x+k+68,yy+20],[x+k+44,yy+48],[x+k+9,yy+36]],k%3?'#345867':'#416271','#23424f',2);}
  poly(c,[[x,y],[x+w,y],[x+w-10,y+14],[x+15,y+17]],'#6b9f8c',INK,3);rect(c,x+6,y-5,w-12,9,3,'#b5c798',null);
  for(let k=13;k<w-10;k+=47){const xx=x+k;poly(c,[[xx,y-3],[xx-9,y-14],[xx+2,y-8],[xx+7,y-20],[xx+12,y-7],[xx+21,y-12],[xx+18,y+1]],'#6aaf8f',null);}
  if(p.kind!=='floor'){for(let k=35;k<w;k+=160){const xx=x+k,tail=35+Math.abs(Math.sin(k))*60;c.beginPath();c.moveTo(xx,y+h-10);c.quadraticCurveTo(xx+30,y+h+30,xx+6,y+h+tail);c.strokeStyle='#285a54';c.lineWidth=8;c.stroke();ell(c,xx+13,y+h+26,13,6,'#488b71',null);ell(c,xx+10,y+h+47,11,5,'#367c67',null);}}
 }
 structure(e,g){const c=this.c,col=TEAM[e.team],x=e.x,y=e.y;c.save();c.translate(x,y);if(!e.alive){poly(c,[[-55,0],[-48,-23],[-19,-32],[-9,-19],[17,-40],[45,-21],[59,0]],'#334856');rect(c,-30,-20,38,15,3,'#59696a');c.restore();return;}
  if(e.type==='core'){
   glow(c,0,-95,180,e.team===0?'#51e4dc45':'#ff936b45');poly(c,[[-72,0],[-63,-30],[-50,-150],[-20,-180],[20,-180],[50,-150],[63,-30],[72,0]],'#304b5b');poly(c,[[-55,-28],[-44,-143],[-21,-164],[18,-164],[44,-143],[55,-28]],'#6b7f82');rect(c,-35,-139,70,107,20,'#183c50');glow(c,0,-90,85,e.team===0?'#76f5ed88':'#ffa08188');poly(c,[[0,-142],[25,-95],[0,-43],[-25,-95]],col,'#f5ffe1',3);poly(c,[[0,-127],[10,-93],[0,-63],[-10,-93]],'#f0ffe1',null);for(const side of[-1,1]){rect(c,side*57-8,-137,16,106,5,'#365c6c');line(c,side*57,-117,side*57,-53,col,5);}rect(c,-80,-14,160,15,4,'#7e9390');this.label(e.team===0?'AURORA CORE':'EMBER CORE',0,-204,'#fff5d8',12);if(g.coreLocked(e)){c.strokeStyle=col+'66';c.lineWidth=3;c.beginPath();c.ellipse(0,-95,91,123,0,0,Math.PI*2);c.stroke();this.label('SHIELDED',0,-182,col,10);}
  }else{
   ell(c,0,-2,58,12,'#102c3b55',null);poly(c,[[-51,0],[-44,-21],[-23,-31],[23,-31],[44,-21],[51,0]],'#344c59');poly(c,[[-25,-22],[-31,-67],[31,-67],[25,-22]],'#52747b');rect(c,-40,-104,80,49,12,'#72928c');rect(c,-36,-105,72,12,5,e.team===0?'#a2c7b5':'#be9c85');rect(c,-25,-92,50,24,6,e.team===0?'#36828b':'#af5e58');ell(c,0,-80,13,13,col);ell(c,0,-80,7,7,'#e9ffde');c.save();let a=e.target?Math.atan2(e.target.y-e.target.h*.5-(e.y-77),e.target.x-e.x):e.team?Math.PI:0;c.translate(0,-78);c.rotate(a);rect(c,8,-13,55,25,5,'#344b5a');rect(c,20,-11,30,6,2,'#96aaa8');rect(c,53,-16,13,31,4,'#5a7882');line(c,57,-10,57,10,col,3);if(e.anim>.04){glow(c,70,0,38,col+'80');poly(c,[[67,-10],[91,0],[67,10]],'#fff2c2',null);}c.restore();for(let k=-1;k<=1;k++)rect(c,k*15-5,-46,9,13,2,col,null);
  }c.restore();this.health(e,e.y-e.h-45,g);
 }
 health(e,y,g){const c=this.c,w=e.type==='hero'?66:e.type==='core'?128:94,h=e.type==='hero'?7:9;rect(c,e.x-w/2-2,y-2,w+4,h+4,3,'#172e3c','#d8dbb780',1);const col=e.team===0?'#96e3ac':'#ff9a82';rect(c,e.x-w/2,y,w*clamp(e.hp/e.maxHp,0,1),h,1,col,null);if(e.shield>0){c.fillStyle='#9ce9ff';c.fillRect(e.x-w/2,y+h+4,w*Math.min(1,e.shield/e.maxHp),3);}if(e.type==='hero'){this.label(e.player?'YOU':HEROES[e.def].name,e.x,y-7,e.player?'#fff0b0':'#e8e9d5',10);if(e.player){poly(c,[[e.x-6,y-28],[e.x+6,y-28],[e.x,y-21]],'#ffe5a4',null);}}
 }
 droid(e,t){const c=this.c;c.save();c.translate(e.x,e.y);c.scale(e.face,1);const sz=e.siege?1.25:1;c.scale(sz,sz);ell(c,0,1,23,6,'#16334465',null);for(let k=-1;k<=1;k+=2){ell(c,k*13,-5,9,9,'#253e4e');ell(c,k*13,-5,4,4,'#77969c',null);line(c,k*13,-5,k*13+Math.sin(t*9)*5,Math.cos(t*9)*5-5,'#b4c5bc',2);}rect(c,-19,-28,36,22,9,e.team===0?'#52a4b0':'#c77764');rect(c,-12,-26,27,10,4,TEAM[e.team]);ell(c,12,-19,6,7,'#223d4e');ell(c,14,-20,2.5,3,'#ffe6a8',null);if(e.siege)rect(c,-10,-40,38,12,4,'#6f8f95');else{c.save();c.translate(25,-12);c.rotate(t*8);for(let k=0;k<8;k++){c.rotate(Math.PI/4);poly(c,[[0,0],[10,-3],[14,3],[4,6]],'#b0bdb2',INK,1);}ell(c,0,0,5,5,TEAM[e.team]);c.restore();}c.restore();c.fillStyle='#163440';c.fillRect(e.x-18,e.y-e.h-14,36,4);c.fillStyle=TEAM[e.team];c.fillRect(e.x-18,e.y-e.h-14,36*e.hp/e.maxHp,4);}
 creep(e,t){const c=this.c;c.save();c.translate(e.x,e.y);ell(c,0,0,23,6,'#152e3a55',null);ell(c,0,-17,22,19,'#87b298');for(let i=-1;i<2;i++)poly(c,[[i*12-8,-27],[i*13,-46],[i*12+8,-25]],'#bbd894');ell(c,4,-20,9,10,'#f0eabb');ell(c,6,-20,3,5,'#354956',null);line(c,-8,-6,9,-5,'#366a60',3);c.restore();}
 sentry(e,t){const c=this.c;ell(c,e.x,e.y-5,26,7,'#1f3e4d');rect(c,e.x-18,e.y-40,36,31,7,'#bdae7f');ell(c,e.x,e.y-29,12,12,TEAM[e.team]);line(c,e.x,e.y-49,e.x+Math.sin(t*3)*10,e.y-61,'#c6d5b0');ell(c,e.x+Math.sin(t*3)*10,e.y-63,4,4,'#ffe2a0',null);}
 shot(s,t){const c=this.c,col=s.kind==='grenade'?'#ffce73':TEAM[s.team]||'#ffe6b0';c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));c.shadowColor=col;c.shadowBlur=12;
  if(s.kind==='beam'){line(c,-160,0,15,0,col,8);line(c,-150,0,15,0,'#f7ffe7',3);}else if(s.kind==='rocket'){poly(c,[[-22,-13],[18,-13],[35,0],[18,13],[-22,13]],'#e3b888');rect(c,-15,-6,29,12,3,col);poly(c,[[-23,-10],[-50,0],[-23,10]],'#ffdc8d',null);}else if(s.kind==='grenade'){ell(c,0,0,12,12,'#ffbc62');rect(c,-4,-15,8,6,2,'#667e74');}else if(s.kind==='orb'||s.kind==='star'){ell(c,0,0,s.r,s.r,col,'#f7ffda',2);line(c,-23,0,-9,0,col,3);}else{line(c,-s.r*4,0,s.r,0,col,s.r*1.5);line(c,-s.r*3,0,s.r,0,'#fff6c8',2);}c.restore();}
 effect(f,t){const c=this.c,p=1-f.life/f.maxLife,col=TEAM[f.team]||'#d7efb9';c.save();c.globalAlpha=Math.min(1,f.life*4);
  if(f.type==='number'){this.label(String(f.text),f.x,f.y-p*45,f.solar?'#ffe293':f.crit?'#fff0b7':'#fff7de',f.crit?19:14);}
  else if(f.type==='heal'||f.type==='stasis'){const hue=f.type==='heal'?'#a9edb7':'#a9acff';glow(c,f.x,f.y,f.r,hue+'30');c.strokeStyle=hue+'99';c.lineWidth=2;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.6,0,0,Math.PI*2);c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6+t,r=f.r*.8;const x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r*.6;line(c,x-4,y,x+4,y,hue,2);line(c,x,y-4,x,y+4,hue,2);}}
  else if(f.type==='meteor'){if(!f.done){c.globalAlpha=.6;c.strokeStyle='#dfc4ff';c.lineWidth=2;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.3,0,0,Math.PI*2);c.stroke();line(c,f.x-70,f.y-280,f.x,f.y,'#f5d4ff',5);}}
  else {const radius=f.r*(.3+p*.8);if(f.type==='explosion'||f.type==='bloom'||f.type==='slam'){glow(c,f.x,f.y,radius*1.2,f.type==='bloom'?'#f7a6d85a':'#ffd28166');for(let k=0;k<9;k++){const a=k*2.4+f.x;const x=f.x+Math.cos(a)*radius,y=f.y+Math.sin(a)*radius*.7;ell(c,x,y,(1-p)*12+2,(1-p)*7+1,k%2?'#fff0b2':col,null);}}
   c.strokeStyle=f.type==='slash'?'#fff2bd':col;c.lineWidth=5*(1-p)+1;c.beginPath();if(f.type==='slash'){c.arc(f.x,f.y,radius*.55,-1.5,1.5);}else c.ellipse(f.x,f.y,radius,f.type==='jump'||f.type==='slam'?radius*.23:radius*.7,0,0,Math.PI*2);c.stroke();}
  c.restore();}
 minimap(canvas,g){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.fillStyle='#18343e';c.fillRect(0,0,w,h);const sx=w/W,sy=h/1100;c.strokeStyle='#668a7d';c.lineWidth=2;for(const p of PLATFORMS){c.fillStyle=p.kind==='floor'?'#66867a':'#527b76';c.fillRect(p.x*sx,p.y*sy,p.w*sx,4);}for(const e of g.entities){if(!e.alive||e.type==='creep'||e.type==='sentry')continue;c.fillStyle=TEAM[e.team];const x=e.x*sx,y=(e.y-e.h/2)*sy;if(e.type==='core'){c.fillRect(x-4,y-5,8,10);}else if(e.type==='turret'){c.fillRect(x-3,y-3,6,6);}else{c.beginPath();c.arc(x,y,e.type==='hero'?3:1.5,0,Math.PI*2);c.fill();if(e.player){c.strokeStyle='#fff3c9';c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.stroke();}}}const vw=this.width/this.scale,vh=this.height/this.scale;c.strokeStyle='#ffffff40';c.lineWidth=1;c.strokeRect((g.camera.x-vw/2)*sx,(g.camera.y-vh/2)*sy,vw*sx,vh*sy);}
}
