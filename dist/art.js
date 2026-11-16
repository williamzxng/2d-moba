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
export function drawHero(c,e,time=0,scale=1,portrait=false){
 const d=HEROES[e.def],f=e.face||1,speed=Math.abs(e.vx||0),move=speed>18&&!portrait,air=e.grounded===false&&!portrait;
 const phase=e.runPhase??time*10,pace=clamp(speed/d.speed,0,1),land=Math.sin(Math.PI*clamp((e.landTime||0)/.24,0,1))*(e.landPower||0),takeoff=Math.sin(Math.PI*clamp((e.jumpTime||0)/.22,0,1));
 const hit=Math.sin(Math.PI*clamp((e.hitTime||0)/.25,0,1))*(e.hitPower||0),bob=air?-2:move?-Math.abs(Math.cos(phase))*3*pace:Math.sin(time*3+e.id)*1.1;
 c.save();c.translate(e.x,e.y);c.scale(scale,scale);ell(c,0,2,air?20:29,air?4:6,'#102c3b55',null);c.scale(f,1);c.lineJoin='round';c.lineCap='round';
 if(!portrait){c.translate(hit*(e.hitDir||1)*f*7,0);c.rotate((e.lean||0)+hit*(e.hitDir||1)*f*.14);c.scale(1+land*.18-takeoff*.055,1-land*.18+takeoff*.07);}
 c.translate(0,bob);
 const casting=(e.castTime||0)>0,progress=casting?1-e.castTime/(e.castDuration||.56):1,punch=casting?Math.sin(progress*Math.PI):0;
 if(!portrait){if(e.dash>0){c.scale(1.22,.84);c.rotate(.18);}else if(casting){const lean=d.id==='bront'?-.12:d.id==='vex'?.22:d.id==='nova'?-.12:.08;c.rotate(lean*punch);c.scale(1+punch*.06,1-punch*.07);c.translate(0,-punch*(d.id==='luma'?12:3));}}
 const color=d.color,dark=d.dark,muzzle=(e.attackAnim||0)>.05||(casting&&progress>.18&&progress<.4&&((d.id==='rook'&&e.castSlot===1)||(d.id==='nova'&&e.castSlot===0)||(d.id==='mox'&&e.castSlot===1)));
 if(d.id==='bront')c.scale(1.14,1.03);if(d.id==='nova')c.scale(.88,1.08);if(d.id==='mox')c.scale(1.08,.94);
 if(d.id==='luma'){c.save();c.translate(0,-42);const flap=Math.sin(time*6)*.14;c.rotate(flap);poly(c,[[-8,7],[-43,-26],[-42,14],[-25,24]],'#9982c9');poly(c,[[5,7],[41,-32],[46,13],[22,26]],'#d8b9ff');poly(c,[[16,4],[33,-12],[29,12]],'#f6d7ff',null);c.restore();}
 if(d.id==='vex'){c.save();c.rotate(Math.sin(time*7)*.11-(air?.22:pace*.19));poly(c,[[-10,-23],[-35,-13],[-47,-25],[-39,-2],[-18,-3]],dark);c.restore();}
 if(d.id==='rook'||d.id==='mox'||d.id==='nova'){rect(c,-28,-54,20,34,6,dark);rect(c,-25,-48,12,18,3,'#6c8391');line(c,-23,-44,-17,-44,'#b9edeb',3);}
 // Two joint leg rig: planted feet push back while the recovering leg lifts.
 for(let side=0;side<2;side++){
  const offset=side?1:-1,p=phase+side*Math.PI,dir=(e.vx||1)*f<0?-1:1;
  let footX=offset*9+(move&&!air?Math.sin(p)*19*pace*dir:0),lift=move&&!air?Math.max(0,Math.cos(p))*12*pace:0;
  if(air){const rising=(e.vy||0)<-80;footX=offset*(rising?16:11)+(side?5:-4);lift=rising?(side?17:9):(side?3:8);}
  const hipX=offset*8,hipY=-23,kneeX=(hipX+footX)*.5+7,kneeY=-12-lift*.6;
  line(c,hipX,hipY,kneeX,kneeY,INK,13);line(c,kneeX,kneeY,footX,-5-lift,INK,12);
  line(c,hipX,hipY,kneeX,kneeY,side?d.dark:'#314253',8);line(c,kneeX,kneeY,footX,-5-lift,side?d.color:d.dark,7);
  ell(c,kneeX,kneeY,5,5,side?d.color:d.dark,INK,2);
  c.save();c.translate(footX,-lift);c.rotate(air?offset*.28:move?Math.max(0,Math.cos(p))*.25*dir:0);
  poly(c,[[-9,-8],[5,-10],[13,-5],[14,2],[-10,2]],d.id==='bront'?'#456b50':'#354b60',INK,2.5);line(c,-7,-5,5,-6,'#a5babb',2);line(c,-7,1,11,1,'#172d3c',3);c.restore();
 }
 // The free arm counters the stride. Weapons and casting arms animate separately.
 if(!['bront','luma'].includes(d.id)){const swing=air?-12:Math.sin(phase)*12*pace;line(c,-16,-39,-24-swing*.5,-23+Math.abs(swing)*.25,INK,13);line(c,-16,-39,-24-swing*.5,-23+Math.abs(swing)*.25,d.dark,8);ell(c,-24-swing*.5,-22+Math.abs(swing)*.25,7,7,d.color,INK,2.5);}
 if(d.id==='bront'){
  poly(c,[[-33,-49],[-21,-72],[18,-72],[37,-45],[29,-15],[-25,-15]],dark);ell(c,0,-39,28,25,color);poly(c,[[-25,-49],[-35,-65],[-18,-67],[-10,-50]],'#6d8f60');poly(c,[[17,-50],[30,-67],[39,-48],[28,-35]],'#c5eb83');ell(c,-7,-62,21,17,color);poly(c,[[-24,-65],[-27,-82],[-10,-72],[0,-81],[12,-68]],'#759854');ell(c,3,-64,7,7,'#f5f6cc');ell(c,5,-63,3,4,INK,null);line(c,0,-52,15,-50,INK,3);rect(c,20+Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI)*18,-38-Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI)*9,27,25,8,'#b0d777');line(c,-15,-30,8,-27,'#d9ed9c',5);poly(c,[[-28,-43],[-41,-34],[-36,-12],[-19,-14]],'#6d9f5d');
 } else if(d.id==='rook'){
  rect(c,-22,-45,43,30,10,color);rect(c,-15,-40,26,20,5,'#e58737');poly(c,[[-20,-55],[-16,-75],[12,-80],[29,-62],[21,-43],[-13,-43]],color);poly(c,[[-16,-71],[9,-77],[25,-66],[23,-56],[-18,-56]],'#ffc568');rect(c,-11,-61,34,13,5,'#29485a');rect(c,2,-59,17,7,3,'#95f7ed',null);poly(c,[[-14,-73],[-18,-87],[-5,-82],[0,-75]],'#e68334');rect(c,-26,-39,17,18,5,'#ffe18a');rect(c,-4,-27,18,8,3,'#253a49');ell(c,6,-23,3,3,'#70f2e1',null);
 } else if(d.id==='vex'){
  poly(c,[[-18,-46],[13,-49],[21,-18],[-18,-18]],dark);poly(c,[[-19,-45],[-7,-39],[8,-43],[18,-23],[-13,-27]],color);poly(c,[[-22,-65],[-24,-88],[-6,-77],[12,-80],[28,-89],[24,-56],[13,-43],[-13,-48]],color);poly(c,[[-19,-78],[-17,-65],[-9,-73]],dark,null);poly(c,[[17,-74],[23,-81],[20,-65]],dark,null);poly(c,[[-13,-63],[1,-57],[20,-65],[18,-51],[-10,-52]],'#373c61');ell(c,12,-59,5,2,'#c1ffdd',null);line(c,-7,-39,-35,-43,'#f0b3c7',8);poly(c,[[-32,-43],[-57,-35],[-45,-50]],'#ff95b2');c.save();c.translate(13,-30);c.rotate(-Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI)*.9);poly(c,[[0,-5],[22,-3],[34,-14],[26,8],[5,8]],'#c9f7f2');c.restore();
 } else if(d.id==='nova'){
  poly(c,[[-16,-43],[17,-43],[21,-18],[-18,-18]],'#426e87');rect(c,-13,-42,28,19,5,color);poly(c,[[-20,-65],[-7,-80],[17,-76],[24,-62],[18,-44],[-16,-46]],'#b4dfe6');poly(c,[[-18,-64],[23,-66],[19,-52],[-14,-52]],'#284056');rect(c,0,-61,19,5,2,'#66e8ff',null);line(c,-9,-77,-16,-91,'#5da0af',4);ell(c,-17,-93,4,4,color);poly(c,[[-15,-42],[-30,-12],[-5,-16]],'#456d9d');rect(c,-25,-40,15,16,6,'#88c6d5');
 } else if(d.id==='mox'){
  rect(c,-23,-44,46,29,10,'#db9d40');poly(c,[[-17,-30],[14,-30],[21,-15],[-21,-15]],'#fff0ac');ell(c,0,-60,27,24,color);poly(c,[[-25,-67],[-19,-83],[17,-83],[28,-66]],'#8d6972');rect(c,-25,-70,52,9,4,'#bd8f71');for(let k=0;k<3;k++){ell(c,-13+k*13,-57,7,9,'#f5f9d7');ell(c,-10+k*13,-56,3,5,INK,null);}line(c,-9,-82,-14,-97,INK,3);ell(c,-15,-99,4,4,'#83e6d5');rect(c,-25,-39,16,23,5,'#876d59');
 } else {
  poly(c,[[-17,-43],[14,-43],[24,-9],[0,-16],[-23,-9]],dark);poly(c,[[-12,-41],[9,-41],[15,-20],[-10,-20]],color);ell(c,0,-61,20,22,'#d6bcff');poly(c,[[-21,-61],[-14,-82],[5,-87],[22,-67],[17,-50],[9,-64],[-8,-64],[-17,-50]],'#7e65a5');ell(c,8,-60,5,6,'#fff9d4');ell(c,10,-60,2,4,INK,null);line(c,-12,-80,-19,-96,'#cbb6f7',3);line(c,6,-84,12,-100,'#cbb6f7',3);ell(c,-20,-98,4,4,'#ffe8a6',null);ell(c,13,-102,4,4,'#ffe8a6',null);ell(c,0,-31,6,7,'#ffe6a5');
 }
 if(d.shotSpeed>0){let ang=portrait?-.14:Math.atan2((e.aim?.y??e.y-40)-(e.y-40),((e.aim?.x??e.x+100)-e.x)*f);ang=clamp(ang,-1.4,1.4);c.save();c.translate(12,-36);c.rotate(ang);c.translate(-Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI)*7,0);rect(c,-5,-9,22,16,7,color);const gun=d.id==='nova'?50:d.id==='rook'?40:28;rect(c,12,-11,gun,19,5,'#38566a');rect(c,18,-13,gun-11,8,3,'#8aaeb3');rect(c,gun+7,-8,10,13,3,d.id==='mox'?'#ffd778':'#7c9eab');ell(c,gun+18,-2,4,6,color);line(c,23,2,gun+8,2,d.color,3);if(muzzle){c.shadowBlur=14;c.shadowColor=color;poly(c,[[gun+22,-2],[gun+36,-10],[gun+32,-2],[gun+47,0],[gun+31,5],[gun+25,8]],'#fff0b0',null);}c.restore();}
 if(casting&&!portrait){
  if(d.id==='bront'){const lift=e.castSlot===0?Math.sin(Math.min(1,progress*2)*Math.PI)*43:18*punch;for(const side of[-1,1])rect(c,side*32-13,-37-lift,30,29,7,'#c6ed81',INK,4);}
  if(d.id==='rook'&&e.castSlot===0&&progress<.18){const x=-20+progress*110,y=-65-Math.sin(progress*5)*28;line(c,-18,-37,x,y,d.color,12);ell(c,x,y,9,10,'#ffcf54',INK,3);line(c,x,y-10,x+5,y-17,'#fff0a3',3);}
  if(d.id==='mox'){line(c,-20,-34,-38,-60-punch*15,d.color,10);rect(c,-46,-76-punch*15,17,15,3,'#f7d76a');}
  if(d.id==='luma'){for(const side of[-1,1]){line(c,side*13,-38,side*33,-56-punch*20,'#e2caff',8);ell(c,side*34,-60-punch*20,5,5,e.castSlot===0?'#b9ff86':'#fff0a0',null);}}
  if(d.id==='vex'&&e.castSlot===1){c.save();c.translate(0,-40);c.rotate(progress*8);poly(c,[[25,-4],[65,-10],[39,10]],'#fff1e6',INK,3);poly(c,[[-25,4],[-65,10],[-39,-10]],'#fff1e6',INK,3);c.restore();}
 }
 if(e.hurt>0){const side=-(e.hitDir||1)*f;for(let k=0;k<3;k++)line(c,side*31,-59+k*12,side*(39+k%2*5),-63+k*13,'#fff2b5',2.5);}
 // A small lid movement gives idle faces life without hiding their silhouette.
 if(!portrait&&Math.sin(time*.8+e.id)> .997)line(c,d.id==='bront'?-1:3,-60,d.id==='bront'?10:18,-60,d.dark,3);
 c.restore();
}
