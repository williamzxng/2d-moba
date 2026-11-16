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
 eye:'M2 16S7 6 16 6s14 10 14 10-5 10-14 10S2 16 2 16Zm19 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
 bull:'M10 9C4 10 2 6 4 2c0 5 4 3 7 4m10 3c7 1 9-3 7-7 0 5-4 3-7 4M10 7h12l4 10-5 11H11L6 17Zm0 8 4 2m8-2-4 2m-6 7h8m-7-5h.1m5 0h.1',
 blade:'m6 24 5-5M3 24l5 5m-1-9 5 5m-2-5L25 4l4-2-2 8-15 14m1-6 11-9',
 tongue:'M3 10q5-7 13 0l-2 8H5Zm3 4h8m-5 4v7c0 5 8 6 9 1l1-7c1-6 8-5 9-1m-2-4 2 4-5 1',
 bite:'M4 7q12-7 24 0l-3 9-5-7-4 7-4-7-5 7Zm0 18q12 7 24 0l-3-8-5 7-4-7-4 7-5-7Z',
 water:'M14 3C12 10 4 14 5 21c2 10 17 10 19 0 1-7-6-11-10-18Zm-4 17q-1 6 5 6m9-19c0 4 5 4 5 0l-3-5Zm2 20h4',
 tornado:'M4 5c-7 5 27 5 24 0M5 11c-5 4 25 4 22 0M7 17c-3 4 20 4 18 0M11 23c-1 3 12 3 11 0m-7 6h4',
 mine:'M5 20h22l3 6H2ZM8 20v-5a8 8 0 0 1 16 0v5M16 4V1M5 9 2 6m25 3 3-3M12 12l8 5m-8 0 8-5',
 drone:'M9 10h14l4 8-6 7H11l-6-7Zm7 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M3 5h8m10 0h8M7 3v7m18-7v7M3 17H1m30 0h-2M11 27l-3 3m13-3 3 3',
 healbot:'M7 10h18v16H7Zm5-7h8v7M4 13H1v9h3m24-9h3v9h-3M11 29v2m10-2v2M16 14v8m-4-4h8M13 3V1m6 2V1'
};
export function icon(name){return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]||ICONS.star}"/></svg>`;}
// Hand-authored curved silhouettes. Cached vector paths keep the character rigs light
// enough for six heroes, menu portraits and transient decoys in the same frame.
const paths=new Map();
function P(c,svg,fill,stroke=INK,width=2){let p=paths.get(svg);if(!p){p=new Path2D(svg);paths.set(svg,p);}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}}
function E(c,x,y,rx,ry,fill,stroke=INK,width=2){c.beginPath();c.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function L(c,x,y,xx,yy,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function eye(c,x,y,rx,ry,iris,look,blink=1){E(c,x,y,rx,ry*blink,'#fff6d7',INK,1.4);if(blink>.3){E(c,x+look,y+.3,rx*.46,ry*.64*blink,iris,null);E(c,x+look+.6,y+.4,rx*.23,ry*.51*blink,INK,null);E(c,x+look-.7,y-ry*.28,1.1,1.5,'#ffffff',null);}}
function buckle(c,x,y,col='#edc97e'){E(c,x,y,5,4,col,INK,1.4);E(c,x,y,2,1.8,'#456372',null);}
function flash(c,x,y,time,col='#ffe6a0'){c.save();c.translate(x,y);c.rotate(Math.sin(time*80)*.1);P(c,'M0-5 Q12-7 18-14 L15-5 31 0 15 5 18 13 Q7 8 0 5Z',col,INK,1.3);P(c,'M1-2 L14-4 20 0 12 3 1 2Z','#fff9dd',null);c.restore();}
function boot(c,x,y,angle,kind,front){c.save();c.translate(x,y);c.rotate(angle);
 if(kind==='nova'){
  P(c,'M-9-8 Q-2-13 6-8 L10-3 Q20-5 22 0 Q19 5 10 4 L-11 3 Q-14 0-9-8Z',front?'#dfb777':'#947e62');
  P(c,'M-9-7 Q-1-11 6-6 L7-1 Q1 3-9 1Z',front?'#f4d894':'#b69e78',null);P(c,'M-11 2 Q4 7 21 1',null,INK,2.2);L(c,-3,-5,5,-3,'#656564',1.5);L(c,-4,-2,5,0,'#656564',1.5);
 }else if(kind==='luma'){
  P(c,'M-5-9 Q0-13 4-7 L6-1 Q12-2 14 1 Q7 5-3 3 Q-8 1-5-9Z',front?'#c7b7e0':'#726c9e',INK,1.6);P(c,'M0-8 Q4-5 4 0',null,'#eee2ef',1.5);
 }else if(kind==='bront'){
  P(c,'M-12-12 Q-4-17 8-12 L10-5 Q22-4 22 2 Q13 7-13 4 Q-18 1-12-12Z',front?'#54786d':'#344e4f',INK,2.5);P(c,'M-9-11 Q2-15 8-8 L6-4-9-4Z','#829c7e',null);P(c,'M-13 2 Q4 6 21 1',null,'#152d39',3);for(let k=0;k<3;k++)L(c,7+k*5,-4,7+k*5,1,'#b2c7a2',1.5);
 }else{
  P(c,'M-7-11 Q-2-14 6-10 L7-4 Q17-5 19 1 Q16 5 2 4 L-10 3 Q-12-1-7-11Z',front?(kind==='rook'?'#835347':'#415263'):'#303f53',INK,2);
  P(c,'M-6-9 Q0-12 5-8 L4-3 Q0-1-6-3Z',front?(kind==='rook'?'#b57d58':'#7b8095'):'#596278',null);P(c,'M-9 2 Q5 7 18 1',null,INK,2.5);L(c,-4,-5,4,-5,'#d6bc89',1.3);L(c,10,-1,14,0,'#d6bc89',1.2);
 }
 c.restore();}
function legs(c,m,id){const floating=(id==='mox'&&m.flying)||(id==='luma'&&m.air),hipY=id==='bront'?-27:id==='luma'?-22:-25;
 for(let side=0;side<2;side++){const front=side===1,offset=front?1:-1,p=m.phase+side*Math.PI,dir=m.velocity*m.face<0?-1:1;
  let footX=offset*(id==='bront'?15:9),lift=0;
  if(m.moving&&!m.air){footX+=Math.sin(p)*(id==='bront'?13:18)*m.pace*dir;lift=Math.max(0,Math.cos(p))*11*m.pace;}
  if(m.air){footX+=offset*(m.rising?8:4);lift=m.rising?(front?15:8):(front?2:7);}
  if(floating){footX+=offset*5+Math.sin(m.time*4+side)*3;lift=5+(front?3:0);}
  const hipX=offset*(id==='bront'?13:8),kneeX=(hipX+footX)*.5+7,kneeY=-14-lift*.65,skin=id==='nova'?(front?'#55b6c0':'#377c91'):id==='bront'?(front?'#779b69':'#547452'):id==='vex'?(front?'#bb607e':'#6e4269'):(front?'#636c78':'#41495e');
  c.beginPath();c.moveTo(hipX,hipY);c.quadraticCurveTo(kneeX-3,kneeY-7,kneeX,kneeY);c.quadraticCurveTo(kneeX+4,kneeY+5,footX,-5-lift);c.strokeStyle=INK;c.lineWidth=id==='bront'?16:id==='luma'?8:12;c.stroke();c.strokeStyle=skin;c.lineWidth=id==='bront'?11:id==='luma'?5:8;c.stroke();
  if(id!=='luma'){E(c,kneeX,kneeY,id==='bront'?6:4.4,id==='bront'?5:4,front?'#b6b78f':'#6e7e7c',INK,1.2);L(c,kneeX-2,kneeY-2,kneeX+1,kneeY-2,'#e4d4ac',1.3);}
  boot(c,footX,-lift,m.air?offset*.18:m.moving?Math.max(0,Math.cos(p))*.22*dir:0,id,front);
 }
}
function rearArm(c,m,skin,sleeve){const swing=m.air?-9:Math.sin(m.phase)*11*m.pace;c.save();c.translate(-17,-42);c.rotate(swing*.026-m.cast*.5);
 P(c,'M-4-3 Q-14-5-17 5 L-12 22 Q-8 27-2 22 L1 7Z',sleeve,INK,2);P(c,'M-12 17 Q-16 19-13 25 Q-10 30-5 28 L0 26 Q3 23 0 20 L-3 17Z',skin,INK,1.8);P(c,'M-11 22 L-9 25 M-6 21 L-4 25',null,INK,1);c.restore();}

function rook(c,m){
 // A real cloth scarf and bent hat brim carry the outlaw silhouette.
 c.save();c.translate(-10,-48);c.rotate(-m.pace*.18+Math.sin(m.time*7)*.07);
 P(c,'M4 1 Q-16-4-28 5 Q-39 11-48 4 Q-46 15-35 17 L-43 23 Q-22 25-9 14 L7 10Z','#bc5448');P(c,'M-8 7 Q-29 20-42 12',null,'#f19b65',2);c.restore();
 rearArm(c,m,'#e9ad68','#9b5a40');
 P(c,'M-23-42 Q-19-53-9-54 L12-51 Q23-45 24-31 L19-16 Q0-11-22-18 L-25-29Z','#c77843',INK,2.5);
 P(c,'M-21-43 Q-13-45-8-36 L-7-17 Q-17-15-22-20Z','#98503e',null);P(c,'M4-48 Q15-48 19-35 L17-19 2-17 Q8-30 4-48Z','#e5a356',null);
 P(c,'M-14-47 L-2-39 10-48 15-42 7-33-4-35-17-41Z','#f4c378',INK,1.5);P(c,'M-3-39 L-1-18',null,'#70423b',1.2);
 P(c,'M-17-45 Q-8-37 17-26 L15-20 Q-4-29-20-40Z','#66505b',INK,1.5);
 for(let k=0;k<3;k++){c.save();c.translate(-13+k*9,-38+k*5);c.rotate(-.7);P(c,'M-2-5 Q0-7 2-5 L2 5-2 5Z','#e9c583',INK,1);L(c,-1,-3,1,-3,'#fff0bb',1);c.restore();}
 P(c,'M-22-20 Q0-15 21-21 L22-15 Q0-9-22-15Z','#59494b',INK,1.5);buckle(c,3,-16);
 c.save();c.translate(1,-52);c.rotate(m.aim*.1-m.hit*.12);
 // Orange fur, rounded muzzle and a lopsided grin, rather than a visor rectangle.
 P(c,'M-20-19 Q-17-33-3-34 Q17-34 24-20 L22-12 Q31-8 28-2 Q22 6 9 7 Q-10 7-19-5 L-25-10-19-12Z','#dc9852',INK,2.2);
 P(c,'M-19-17 Q-13-30-1-30 Q10-31 16-25 Q2-27-4-16 L-7 4 Q-15 1-19-7Z','#efb96a',null);
 P(c,'M4-13 Q15-17 24-10 L29-4 Q25 4 11 5 Q3 3 1-2Z','#f6d59b',INK,1.3);
 E(c,24,-10,5,3.7,'#704b46',INK,1.1);E(c,25,-11,2,1,'#c38b66',null);
 eye(c,5,-18,7,7,'#3c988a',m.look,m.blink);P(c,'M-4-24 Q4-29 13-23',null,'#6e453d',2.8);
 P(c,'M8-1 Q17 3 23-2',null,'#765043',1.6);P(c,'M12 0 L12 3 16 3 17 0Z','#fff2d1',INK,.8);
 L(c,-11,-6,-7,-5,'#b77949',1);E(c,-10,-11,1.3,1,'#b77949',null);
 // Tilted cloth crown, swept brim and a little brass star.
 P(c,'M-28-29 Q-22-34-16-33 Q-12-43-13-48 Q-9-53-1-48 Q6-42 12-46 Q18-45 18-35 Q28-36 33-32 Q24-23 7-25 Q-14-23-28-29Z','#b66f3f',INK,2.3);
 P(c,'M-14-34 Q1-31 18-35 L17-29 Q1-25-17-29Z','#694b46',INK,1.2);
 P(c,'M-10-44 Q-6-48-1-44 Q7-38 13-41',null,'#e8b36a',2);P(c,'M-24-29 Q-4-23 25-30',null,'#f0c17a',1.7);
 P(c,'M10-34 L12-31 16-31 13-28 14-25 10-27 7-25 8-29 5-31 9-31Z','#f2d68f',INK,.9);
 c.restore();
 c.save();c.translate(13,-39);c.rotate(m.aim);c.translate(-m.recoil*5,0);
 P(c,'M-4-6 Q4-11 10-3 L14 6 Q9 12 2 8 L-5 2Z','#f0b871',INK,1.8);
 P(c,'M7-3 Q13-7 18-2 L18 8 Q13 12 7 7Z','#9b5e42',INK,1.7);L(c,10,1,14,1,'#e0ac74',1.4);
 P(c,'M14-8 Q22-15 33-10 L54-9 Q60-8 60-2 L58 5 27 8 15 3Z','#416175',INK,2.2);
 P(c,'M22-10 Q31-15 39-8 L36 4 Q27 8 22 1Z','#ba986c',INK,1.4);E(c,30,-3,6,6,'#566c76',INK,1.2);
 P(c,'M40-8 L56-7 56-2 38-2Z','#a7bfbd',null);L(c,41,3,53,3,'#719da4',1.4);
 P(c,'M56-10 Q64-11 64-3 Q64 4 57 5Z','#d4c296',INK,1.7);E(c,61,-2,2,4,'#273f53',null);
 if(m.firing)flash(c,65,-2,m.time);c.restore();
 if(m.casting&&m.slot===0){c.save();c.translate(-22-m.cast*6,-39-m.cast*20);c.rotate(-.5-m.cast*.5);P(c,'M-6-13 Q-3-17 1-13 L1 8-6 8Z M1-14 Q4-18 8-14 L8 8 1 8Z','#e67453',INK,1.6);L(c,-5,-3,7,-3,'#edc88f',4);P(c,'M3-14 Q14-23 13-16',null,'#edd4a0',1.4);E(c,13,-17,2.5,2.5,'#fff2ac',null);c.restore();}
}

function vex(c,m){
 // A broad curling tail reads at gameplay scale; the inner curl is not noise.
 c.save();c.translate(-14,-24);c.rotate(Math.sin(m.time*5)*.08-m.pace*.12);
 P(c,'M4-1 Q-17 10-31 3 Q-46-5-42-17 Q-39-30-29-25 Q-20-19-28-14 Q-32-12-32-18 Q-38-17-34-10 Q-26 1-8-8Z','#995275',INK,2.3);
 P(c,'M-5-3 Q-19 6-30-1 Q-41-8-37-19',null,'#e395aa',2.7);c.restore();
 rearArm(c,m,'#cf839e','#594b72');
 P(c,'M-15-47 Q-4-53 10-47 Q14-36 23-24 L15-14 Q-1-15-18-20 Q-24-34-15-47Z','#52516c',INK,2.1);
 P(c,'M-7-47 Q-1-38 7-36 L16-20 5-17-9-25Z','#db7d9b',null);P(c,'M-15-42 Q-17-32-13-22',null,'#8b7798',1.7);
 P(c,'M-16-24 Q-2-18 16-23 L20-17 Q4-12-16-17Z','#9c6d61',INK,1.5);buckle(c,6,-18,'#d6c697');
 c.save();c.translate(-8,-47);c.rotate(-m.pace*.18+Math.sin(m.time*7)*.08);
 P(c,'M5-5 Q-6-13-16-6 Q-24-1-37-5 L-50-14 Q-48 3-30 7 L-42 13 Q-23 19-9 9 L7 4Z','#d8c9b2',INK,1.8);P(c,'M-13 2 Q-31 9-44-5',null,'#f6e9ca',2);c.restore();
 c.save();c.translate(1,-50);c.rotate(m.aim*.1);
 P(c,'M-23-16 Q-28-27-22-42 Q-13-39-8-29 Q1-34 10-30 Q17-42 25-40 Q29-23 22-13 Q30-8 25-1 Q18 9 2 7 Q-12 8-21-4 L-27-5-22-11Z','#c87598',INK,2.1);
 P(c,'M-19-36 Q-14-33-12-25 L-21-23Z','#753f70',null);P(c,'M21-34 Q17-30 16-23 L23-24Z','#753f70',null);
 P(c,'M-17-18 Q-8-24 0-19 Q11-24 21-17 L18-6 Q9-2-2-5 L-18-8Z','#594265',INK,1.2);
 P(c,'M-22-15 Q-21-6-10 0 L-15-1-9 5 Q-20 3-24-5Z','#e9a1b8',null);
 eye(c,10,-15,7,5,'#6cbea4',m.look,m.blink);P(c,'M1-22 Q10-22 18-19',null,'#f2b7c8',2.2);
 P(c,'M10-4 Q18-8 24-4 L22 2 Q16 5 9 1Z','#e7b5bc',INK,1.1);E(c,22,-4,3.5,2.3,'#713e68',INK,.8);
 P(c,'M9 1 Q16 4 20 0',null,'#813f65',1.4);L(c,-14,-4,-20,-2,'#773f65',1);L(c,-13,-1,-18,2,'#773f65',1);
 c.restore();
 c.save();c.translate(12,-35);c.rotate(-.1-m.recoil*1.05-m.cast*.35);
 P(c,'M-2-6 Q7-10 11-2 L19 5 Q18 12 12 12 L1 4Z','#c77c99',INK,1.7);
 P(c,'M14 0 Q20-3 23 4 L21 11 14 11 11 7Z','#a7a4ac',INK,1.5);
 P(c,'M17 5 Q25 7 29 1 L31 5 Q28 12 18 12Z','#d6b985',INK,1.4);
 P(c,'M25 6 Q42 4 53-12 Q57-17 59-26 Q63-5 53 9 Q44 20 27 13Z','#b3dacf',INK,1.8);
 P(c,'M28 9 Q46 11 58-17 Q52 7 43 12 Q35 15 29 12Z','#f4f4dc',null);L(c,18,11,16,18,'#6c5d73',3);
 c.restore();
 if(m.casting&&m.slot===1){P(c,'M-22-46 Q-33-16-22-2 Q0 14 26-9',null,'#d7b9e766',3);}
}

function bront(c,m){
 const pressure=clamp((m.explode?1.5-m.explode:0)/1.5,0,1),swell=Math.sin(m.time*32)*pressure*.6;
 // Patched boiler backpack, exhaust stack and curved shoulder shell.
 P(c,'M-36-30 Q-50-46-43-69 Q-39-82-22-82 Q-9-80-13-62 L-14-28Z','#576f65',INK,2.5);
 P(c,'M-39-70 Q-34-79-25-77 L-24-36-37-36Z','#839681',null);P(c,'M-38-78 L-39-91 Q-34-97-25-93 L-24-80Z','#43566a',INK,2);P(c,'M-40-91 Q-32-97-23-91',null,'#bac5aa',3);
 for(let k=0;k<3;k++)P(c,`M-42 ${-62+k*12} Q-30 ${-58+k*12}-16 ${-62+k*12}`,null,'#263f4a',2);
 c.save();c.translate(0,swell);
 P(c,'M-30-58 Q-27-72-7-73 Q22-74 36-54 Q46-32 30-15 Q9-7-25-16 Q-43-31-30-58Z','#73985e',INK,2.7);
 P(c,'M-25-59 Q-13-70 8-65 Q30-59 31-39 Q26-26 10-24 Q-10-24-25-36Z','#a7c77a',null);
 P(c,'M-28-41 Q-16-26 12-27 Q31-28 37-39 Q40-22 29-15 Q7-6-25-17Z','#4d7057',null);
 P(c,'M-29-47 Q-10-37 17-45 L19-18 Q-3-10-26-21Z','#7c7560',INK,1.8);
 P(c,'M-22-38 Q-7-33 9-38 L11-23 Q-3-18-22-26Z','#b3aa7c',INK,1.3);for(let k=0;k<3;k++)L(c,-15+k*8,-34,-14+k*8,-25,'#5f6856',2);
 P(c,'M-32-45 Q-44-50-46-38 L-43-21 Q-37-12-26-20 L-23-30Z','#63855b',INK,2.3);P(c,'M-44-38 Q-35-39-30-33 L-30-22 Q-39-18-42-25Z','#93b56b',null);
 E(c,-36,-23,7,7,'#b4c68a',INK,1.7);L(c,-39,-25,-35,-22,'#e1dba8',1.4);
 c.save();c.translate(2,-55);c.rotate(-.03+m.aim*.04);
 P(c,'M-23-17 Q-25-31-9-34 Q2-42 14-32 Q27-32 29-17 L27-8 Q39-3 32 8 Q19 20-2 14 Q-23 12-26-1Z','#99bc6f',INK,2.4);
 P(c,'M-22-17 Q-15-30 1-29 Q11-34 17-24 Q3-22-1-9 L-20-5Z','#c0d98d',null);
 P(c,'M-18-27 Q-17-40-9-44 L-8-34 Q2-43 9-39 L5-29Z','#5d8761',INK,1.7);
 eye(c,13,-18,8,7,'#bf8a4d',m.look,m.blink);P(c,'M3-26 Q14-30 23-22',null,'#557454',3);
 E(c,28,-5,5.5,4,'#709255',INK,1.2);E(c,29,-6,1.7,1,'#c6d88d',null);
 const biting=m.casting&&m.slot===0;
 c.save();c.translate(0,biting?m.cast*5:0);
 P(c,'M-10-2 Q10 3 29-1 Q32 12 17 15 Q2 18-10 9Z','#374644',INK,1.7);
 P(c,'M-6 0 L-5 7 0 8 2 2 M6 3 L7 10 12 10 14 3 M19 2 L20 8 25 7 27 1','#f1e5b5',INK,1);
 P(c,'M-7 10 Q8 20 26 9 Q23 22 8 22 Q-7 21-12 12Z','#739a5d',INK,1.6);P(c,'M-2 17 Q8 22 18 16',null,'#bbd486',1.4);c.restore();
 E(c,-11,-9,2,1.6,'#789759',null);E(c,-16,-5,1.5,1.3,'#789759',null);c.restore();
 // Curved shoulder-carried missile pod; it no longer shares the light heroes' pistol.
 c.save();c.translate(29,-40);c.rotate(m.aim*.7);c.translate(-m.recoil*7,0);
 P(c,'M-9-10 Q-1-20 17-17 L37-14 Q46-11 46 0 Q47 12 36 14 L10 17 Q-8 18-12 5Z','#647b73',INK,2.4);
 P(c,'M-4-10 Q10-18 34-10 L37-4 0-2Z','#a5b99c',null);P(c,'M4 5 Q18 11 39 4 L37 12 10 15Z','#3e5e60',null);
 E(c,37,0,11,14,'#c3c4a0',INK,2);E(c,39,0,7,10,'#344e5e',INK,1.2);E(c,41,-1,3,5,'#e4a86b',null);
 for(let k=0;k<2;k++)P(c,`M${8+k*10}-13 Q${4+k*10}0 ${8+k*10}14`,null,'#334b55',2);
 if(m.firing)flash(c,48,0,m.time,'#d9ef9c');c.restore();
 if(pressure>0){const col=pressure>.65?'#ffb06c':'#ffe4a2';E(c,2,-38,7+pressure*2,7+pressure*2,col,INK,1.4);P(c,'M-8-70 Q-19-80-14-89 M1-73 Q-5-88 1-96',null,'#f8e5bc99',2);}
 c.restore();
}

function nova(c,m){
 // Finned amphibian courier: round eyes, webbed feet and a water-filled blaster.
 c.save();c.translate(-17,-43);c.rotate(Math.sin(m.time*7)*.1-m.pace*.25);
 P(c,'M1-4 Q-13-19-26-15 Q-21-8-17-5 Q-25-5-30 1 Q-16 7-1 9Z','#4683a0',INK,1.8);P(c,'M-4 1 Q-13-5-22-10',null,'#80ced1',1.6);c.restore();
 rearArm(c,m,'#75c3c5','#d5a56b');
 P(c,'M-17-44 Q-14-56 0-54 Q17-51 21-37 L22-21 Q11-11-13-17 Q-25-25-17-44Z','#527c94',INK,2.1);
 P(c,'M-12-43 Q-2-47 10-41 L15-23 Q5-17-7-22Z','#9ad4ce',null);
 P(c,'M-16-44 L-5-37-6-17-18-19 Q-22-30-16-44Z','#dfad6b',INK,1.5);P(c,'M10-45 L18-41 22-22 14-18 9-30Z','#d6975e',INK,1.5);L(c,-14,-33,-8,-31,'#f1d293',1.4);
 P(c,'M-19-18 Q0-12 22-21 L21-14 Q1-6-18-13Z','#53616c',INK,1.3);buckle(c,4,-14,'#e8c685');
 c.save();c.translate(0,-49);c.rotate(m.aim*.14-m.recoil*.04);
 P(c,'M-26-14 Q-29-31-18-35 Q-18-45-7-44 Q3-43 6-34 Q18-42 27-31 Q34-19 26-7 Q20 8 1 10 Q-19 12-25-3Z','#5db7bd',INK,2.2);
 P(c,'M-22-16 Q-26-31-15-32 Q-10-41-2-33 Q-5-21-16-13Z','#95d9cf',null);
 P(c,'M-21-3 Q-11-12 7-9 Q23-10 26-3 Q26 10 6 14 Q-12 15-21 5Z','#c5e4c5',INK,1.4);
 // Separate goggle lenses frame the eyes without flattening the whole face into a visor.
 E(c,-9,-23,11,12,'#bb8a59',INK,1.7);E(c,14,-22,12,12,'#d0a771',INK,1.7);
 eye(c,-8,-23,8,9,'#547aa1',m.look,m.blink);eye(c,15,-22,8.5,9,'#4b829e',m.look,m.blink);L(c,2,-22,3,-22,'#6b6365',4);
 P(c,'M-23-27 L-26-22-23-18 M26-26 L29-21 26-17',null,'#685966',2.5);
 P(c,'M-15-35 Q-9-40-2-35 M8-34 Q16-40 23-33',null,'#357e92',2.2);
 P(c,'M-11 0 Q4 9 19-1',null,'#476c72',1.7);P(c,'M2 5 L3 9 9 8 10 4Z','#fff5d1',INK,.8);
 E(c,20,-5,2,1.1,'#6a9d93',null);E(c,-16,-2,2.2,1.4,'#7ea997',null);E(c,-20,-6,1.5,1.2,'#7ea997',null);
 c.restore();
 c.save();c.translate(14,-34);c.rotate(m.aim);c.translate(-m.recoil*4,0);
 P(c,'M-3-6 Q5-12 11-4 L19 1 Q21 7 15 10 L4 7-5 2Z','#8aceca',INK,1.7);P(c,'M12 0 Q20-3 22 3 L19 10 13 9Z','#d7c899',INK,1.4);
 P(c,'M18-9 Q22-18 33-17 Q43-17 47-8 L47 3 Q38 12 22 8Z','#416b83',INK,2);E(c,33,-5,10,11,'#9ad5d1',INK,1.6);E(c,33,-4,6.5,8,'#52b6ce',null);P(c,'M30-11 Q26-5 30-1',null,'#dbf2d5',2);
 P(c,'M42-7 Q52-10 56-5 L57 4 Q51 9 44 5Z','#c5a576',INK,1.7);E(c,54,-.5,3,4,'#39586e',null);L(c,19,-12,23,-14,'#e7c280',2);
 if(m.firing){P(c,'M59-3 Q69-10 76-3 Q80 3 71 6 L61 4Z','#a2eff1',INK,1.2);E(c,81,-4,2.5,2.5,'#d0fbf1',null);}c.restore();
 if(m.tornado){P(c,'M-39-18 Q-13-34 34-19 M-35-8 Q4-22 39-8 M-26 3 Q7-8 29 2',null,'#d9f7ecaa',2.5);}
}

function mox(c,m){
 // Uneven brass jetpack tanks, a flexible air hose and an aviator silhouette.
 c.save();c.translate(-23,-43);c.rotate(-.08-m.pace*.06);
 P(c,'M-12-24 Q-17-36-6-38 Q5-38 7-26 L9 14 Q4 21-8 16Z','#8f7663',INK,2.2);
 P(c,'M-10-28 Q-5-34 2-27 L3 8 Q-1 14-7 10Z','#ccaa77',null);
 P(c,'M-10-5 Q-1 0 8-5 M-12-23 Q-2-17 7-23',null,'#4a5864',3);P(c,'M-8 13 L7 13 6 22-6 22Z','#526d7a',INK,1.5);
 if(m.flying||m.air){const flame=12+Math.round(Math.sin(m.time*36)*5);P(c,`M-6 23 Q-10 ${30+flame*.4} 0 ${30+flame} Q8 ${29+flame*.3} 6 23Z`,'#6adddd',INK,1.1);P(c,`M-2 24 Q-5 32 0 ${29+flame*.5} Q4 30 3 24Z`,'#f7eab0',null);}
 c.restore();
 P(c,'M-20-31 Q-36-47-21-58',null,INK,6);P(c,'M-20-31 Q-36-47-21-58',null,'#b5a285',3);
 rearArm(c,m,'#e6bd7e','#8b7670');
 P(c,'M-23-44 Q-14-53 8-48 Q20-44 23-27 L18-15 Q3-7-19-17 Q-27-30-23-44Z','#aa7c58',INK,2.1);
 P(c,'M-15-45 Q-4-46 12-39 L15-21 Q2-14-13-22Z','#e4bf7a',null);
 P(c,'M-17-44 Q-8-26-12-16 L-19-19 Q-22-33-21-42Z','#626877',INK,1.4);P(c,'M10-45 Q8-27 17-16 L21-22 Q17-32 17-40Z','#626877',INK,1.4);
 P(c,'M-21-22 Q-5-14 19-24 L21-17 Q1-8-21-16Z','#5e5360',INK,1.4);buckle(c,2,-17,'#c2d3bb');
 c.save();c.translate(1,-50);c.rotate(m.aim*.08);
 P(c,'M-28-17 Q-31-34-17-39 Q-5-44 10-40 Q29-37 30-21 L29-10 Q34-1 23 8 Q6 19-13 10 Q-27 6-28-9Z','#dfb567',INK,2.2);
 P(c,'M-25-19 Q-23-34-12-34 Q-18-18-9 4 Q-18 6-23-3Z','#edcb83',null);
 P(c,'M22-29 Q31-22 27-7 L19 5 Q11 12-1 10 Q17 7 20-6Z','#bf8b53',null);
 // Three staggered eyes, all of which turn toward the cursor.
 eye(c,-16,-19,6.5,8,'#8e7a67',m.look*.7,m.blink);eye(c,0,-23,8,10,'#557e76',m.look,m.blink);eye(c,17,-18,7.5,9,'#7d6a80',m.look,m.blink);
 P(c,'M-23-29 Q-17-33-11-29 M-7-36 Q1-40 8-35 M10-30 Q18-33 25-27',null,'#8b6251',2);
 P(c,'M-8 2 Q4 10 17 0 Q12 14-2 11Z','#73544e',INK,1.2);P(c,'M-4 4 L-2 8 8 8 11 4Z','#f2e6bc',null);E(c,4,-6,4,2.8,'#b98450',null);
 P(c,'M-29-30 Q-27-46-10-46 Q6-53 21-44 Q28-42 30-32 L22-29 Q9-35-7-33 L-22-26Z','#6b6170',INK,2.1);
 P(c,'M-25-34 Q-18-44-9-42 L-11-36Z','#a99387',null);P(c,'M-2-43 Q11-47 23-37',null,'#a99387',2);
 P(c,'M-24-29 L-26-15 Q-21-10-17-16 L-17-28Z','#7f6c70',INK,1.5);E(c,-23,-21,4,6,'#ab947c',INK,1.1);
 P(c,'M-15-45 Q-25-50-20-55',null,'#4c6671',2);E(c,-19,-56,3.6,3.6,'#91e5ca',INK,1.4);E(c,-20,-57,1.2,1.2,'#f5f4cc',null);
 c.restore();
 c.save();c.translate(16,-34);c.rotate(m.aim);
 P(c,'M-5-5 Q4-12 10-4 L19 0 Q22 7 15 11 L4 9-5 2Z','#e4bb77',INK,1.7);P(c,'M15-1 Q20-4 24 1 L23 9 15 10Z','#7c7370',INK,1.5);
 P(c,'M19-9 Q32-18 44-10 L46 6 Q34 15 21 7Z','#8c8e7a',INK,2);P(c,'M25-10 Q31-14 37-10 L36 8 26 6Z','#d4c595',null);
 P(c,'M40-17 Q51-14 53-2 Q52 12 41 15 L37 9 Q46 0 38-10Z','#5c7c84',INK,1.7);
 E(c,46,-1,5,9,'#81c9c8',INK,1.5);E(c,48,-3,2,4,'#e5f3cd',null);
 P(c,'M25-9 L21-17 30-18 32-12',null,'#4f626e',2);E(c,25,-18,2.3,2.3,'#dcce98',INK,1);
 if(m.firing){E(c,54,-1,5,5,'#d6f8db',null);P(c,'M55-1 L67-1',null,'#8eebd6',3);}c.restore();
}

function luma(c,m){
 // Four scalloped translucent wing lobes with broad, legible vein patterns.
 const flutter=Math.sin(m.time*(m.air?14:5))*.12;
 for(const side of[-1,1]){c.save();c.translate(side*6,-43);c.scale(side,1);c.rotate(flutter*side-(m.air?.13:0));
  P(c,'M0 3 Q9-24 29-35 Q44-43 46-25 Q47-7 30 8 Q44 11 37 26 Q27 37 13 26 Q3 19 0 3Z',side===1?'#b89bd1':'#897da8',INK,1.9);
  P(c,'M6 3 Q16-20 34-28 Q39-19 31-7 Q21 1 6 3Z',side===1?'#dec8e7':'#b2a4ce',null);
  P(c,'M9 10 Q26 6 32 17 Q26 27 15 21Z','#dbb6d5',null);
  P(c,'M4 5 Q24-2 38-27 M8 10 Q22 15 30 22',null,'#725e97',1.3);E(c,32,-19,4.5,6,'#f1d9df',null);c.restore();}
 rearArm(c,m,'#d9bbdb','#7f76ad');
 P(c,'M-14-43 Q-4-52 10-43 Q14-24 22-10 Q21-2 13-6 Q7 1 1-5 Q-7 2-12-6 Q-22-4-21-11 Q-16-25-14-43Z','#796a9e',INK,2.2);
 P(c,'M-9-42 Q-3-47 5-40 Q6-23 13-8 Q5-3 0-9 Q-7-3-12-10 Q-9-25-9-42Z','#c3a9d5',null);
 P(c,'M-12-34 Q-1-26 12-35 L13-27 Q1-20-13-27Z','#8e9d9c',INK,1.4);E(c,1,-30,5.5,6,'#f3dc8b',INK,1.4);E(c,0,-32,2,2.5,'#fff2c4',null);
 P(c,'M-7-23 Q-10-14-6-7 M4-22 Q4-13 8-8',null,'#efcfe2',1.4);
 c.save();c.translate(0,-48);c.rotate(m.aim*.12);
 P(c,'M-19-17 Q-25-32-11-40 Q4-45 18-34 Q28-23 20-9 Q15 7 1 9 Q-13 9-19-3Z','#c8a5d6',INK,2);
 P(c,'M-9-28 Q6-31 17-22 L20-9 Q16 5 4 6 Q-10 5-12-7Z','#e3c4df',null);
 P(c,'M-21-16 Q-29-29-19-41 Q-8-51 6-45 Q20-47 25-33 Q30-23 21-13 L14-22 Q11-32 3-28 Q-8-22-13-10 L-18-4Z','#6d648e',INK,2.1);
 P(c,'M-19-32 Q-14-43-3-41 Q9-43 17-35 Q4-38-5-31 Q-13-25-16-17Z','#a58cb5',null);
 eye(c,9,-14,6,7,'#8e729f',m.look*.65,m.blink);P(c,'M1-22 Q9-26 16-21',null,'#78628e',2);P(c,'M14-19 L19-20 M14-17 L19-17',null,'#78628e',1.1);
 E(c,19,-7,3.7,2.3,'#bb95c3',null);P(c,'M7-1 Q13 3 18-2',null,'#8d688d',1.3);E(c,0,-6,3,1.5,'#d79bb7',null);
 P(c,'M-11-42 Q-25-53-21-60 M7-44 Q10-60 18-62',null,'#8a7ca7',2);
 E(c,-21,-60,3.5,4,'#f4dda0',INK,1.1);E(c,18,-62,3.5,4,'#f4dda0',INK,1.1);E(c,-22,-61,1.3,1.3,'#fff9d7',null);E(c,17,-63,1.3,1.3,'#fff9d7',null);
 c.restore();
 c.save();c.translate(13,-36);c.rotate(m.aim*.6-m.cast*.25);
 P(c,'M-4-5 Q1-10 8-5 L17 1 Q19 6 15 10 L7 7-3 2Z','#c8b0d7',INK,1.7);
 P(c,'M12 3 Q18-1 23 3 Q30 2 29 7 L23 11 16 10Z','#e6c9df',INK,1.4);P(c,'M21 3 L22 8 M25 3 L26 7',null,'#9b7ca5',.9);
 // A living healing focus, held in an open palm instead of another firearm.
 const pulse=1+Math.sin(m.time*5)*.05;E(c,29,-9,11*pulse,12*pulse,'#95d5be',INK,1.6);E(c,28,-11,7,8,'#c8efd4',null);E(c,25,-14,2.5,3,'#fff8d4',null);
 P(c,'M17-8 Q13-3 18 2 Q24 7 32 2 Q39-1 40-8 L34-4 29-1 23-3Z','#a38f9d',INK,1.4);P(c,'M23-23 Q30-28 36-20 L30-21Z','#d6c399',INK,1.2);
 if(m.firing){P(c,'M43-10 Q51-18 57-10 Q52-13 49-7Z','#d9f5c7',null);E(c,47,-18,2,2,'#f5edbc',null);}c.restore();
}

export function drawHero(c,e,time=0,scale=1,portrait=false){
 const d=HEROES[e.def];if(!d)return;const f=e.face||1,speed=Math.abs(e.vx||0),air=e.grounded===false&&!portrait;
 const phase=e.runPhase??time*10,pace=clamp(speed/(d.speed||280),0,1),moving=speed>18&&!portrait;
 const land=Math.sin(Math.PI*clamp((e.landTime||0)/.24,0,1))*(e.landPower||0),takeoff=Math.sin(Math.PI*clamp((e.jumpTime||0)/.22,0,1));
 const hit=Math.sin(Math.PI*clamp((e.hitTime||0)/.25,0,1))*(e.hitPower||0),casting=(e.castTime||0)>0,progress=casting?1-e.castTime/(e.castDuration||.56):1,cast=casting?Math.sin(progress*Math.PI):0;
 const aim=portrait?-.1:clamp(Math.atan2((e.aim?.y??e.y-40)-(e.y-40),((e.aim?.x??e.x+100)-e.x)*f),-1.15,1.15),recoil=Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI);
 const blink=e.hurt>0?.6:Math.sin(time*.85+(e.id||0)*1.7)>.997?.16:1;
 const m={time,face:f,velocity:e.vx||0,phase,pace,moving,air,rising:(e.vy||0)<-80,flying:!!e.flying,land,hit,cast,casting,slot:e.castSlot,aim,recoil,firing:(e.attackAnim||0)>.045,look:clamp(aim*1.5,-2,2)+1,blink,explode:e.explodeCharge||0,tornado:e.tornado||0};
 c.save();c.translate(e.x,e.y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
 E(c,0,2,d.id==='bront'?36:air?20:27,air?4:5.5,'#18374b40',null);
 if(e.cloak>0&&!portrait)c.globalAlpha*=.42;
 c.scale(f,1);
 if(!portrait){c.translate(hit*(e.hitDir||1)*f*6,0);c.rotate((e.lean||0)*.7+hit*(e.hitDir||1)*f*.13);c.scale(1+land*.15-takeoff*.045,1-land*.16+takeoff*.065);}
 const floating=(d.id==='mox'&&e.flying)||(d.id==='luma'&&air),bob=floating?Math.sin(time*5)*2-4:air?-2:moving?-Math.abs(Math.cos(phase))*2.5*pace:Math.sin(time*3+(e.id||0))*.8;
 c.translate(0,bob);
 if(!portrait&&e.dash>0){c.rotate(.14);c.scale(1.15,.9);}else if(!portrait&&casting){c.rotate((d.id==='bront'?-.07:d.id==='vex'?.08:.04)*cast);}
 if(d.id==='bront')c.scale(1.06,1);if(d.id==='nova')c.scale(.97,1);if(d.id==='luma')c.scale(.95,1);
 legs(c,m,d.id);
 if(d.id==='rook')rook(c,m);else if(d.id==='vex')vex(c,m);else if(d.id==='bront')bront(c,m);else if(d.id==='nova')nova(c,m);else if(d.id==='mox')mox(c,m);else luma(c,m);
 if(e.hurt>0){const side=-(e.hitDir||1)*f;for(let k=0;k<3;k++)L(c,side*33,-66+k*12,side*(41+k%2*4),-70+k*13,'#fff1bd',1.6);}
 c.restore();
}
