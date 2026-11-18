import {TEAM,clamp} from './data.js';
import {drawHero} from './art.js';

const ink='#382837',tau=Math.PI*2;
const oval=(c,x,y,rx,ry,fill,stroke=ink,width=3)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,tau);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}};
const path=(c,d,fill,stroke=ink,width=3)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}};
const line=(c,x,y,xx,yy,color,width=3)=>{c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const plus=(c,x,y,size,color)=>{const w=size*.42;path(c,`M${x-w} ${y-size}h${w*2}v${size-w}h${size-w}v${w*2}h${w-size}v${size-w}h${-w*2}v${w-size}h${w-size}v${-w*2}h${size-w}Z`,color,ink,Math.max(1.4,size*.2));};
// Gadgets share the characters' raised brass borders and broad enamel cells.
const brass = '#e7b670';
const ivory = '#fff1ce';

// Only static die outlines enter this cache. Coordinates and animation belong
// to the canvas transform, so each stamp is cut once and reused at every pose.
const dies = new Map();
function enamel(c, outline, fill) {
  let die = dies.get(outline);
  if (!die) {
    die = new Path2D(outline);
    dies.set(outline, die);
  }
  c.fillStyle = fill;
  c.fill(die);
  c.lineWidth = 5;
  c.strokeStyle = ink;
  c.stroke(die);
  c.lineWidth = 1.7;
  c.strokeStyle = brass;
  c.stroke(die);
}

function bull(c, e, t, col) {
  c.scale(e.face || 1, 1);
  const stride = t * 19;
  c.translate(0, -Math.abs(Math.sin(stride)) * 3);
  for (const [x, phase] of [[-31, 0], [28, Math.PI]]) {
    c.save();
    c.translate(x, -23);
    c.rotate(Math.sin(stride + phase) * .49);
    enamel(c, 'M-10 -4 Q0 -10 9 -3 L11 14 Q17 22 8 22 H-7 Q-14 19 -9 12Z', '#734654');
    c.restore();
  }
  path(c, 'M-50 -45 Q-74 -42 -72 -59 Q-69 -71 -62 -65 Q-56 -59 -64 -58', null, ink, 4);
  enamel(c, 'M-57 -37 C-71 -64 -46 -88 -15 -86 Q0 -96 16 -81 Q40 -84 54 -63 Q78 -62 79 -45 Q81 -28 62 -25 L40 -23 Q12 -9 -22 -18 Q-46 -18 -57 -37Z', '#ef824f');
  path(c, 'M-52 -64 Q-40 -78 -28 -76', null, ivory, 4);
  enamel(c, 'M17 -70 Q3 -80 7 -93 Q28 -90 33 -72Z', '#ffca77');
  enamel(c, 'M41 -36 Q58 -31 59 -56 Q72 -41 63 -30 Q53 -19 41 -25Z', ivory);
  path(c, 'M34 -61 Q46 -54 54 -60 Q45 -47 37 -50Z', ink, null);
  oval(c, 69, -45, 3, 4, ink, null);
  enamel(c, 'M-40 -69 Q-16 -77 4 -68 Q2 -50 -11 -44 Q-28 -39 -40 -53Z', col);
  path(c, 'M-20 -65 L-16 -57 -8 -55 -15 -50 -16 -45 -21 -53 -29 -55 -23 -59Z', ivory, null);
}

function mine(c, e, t, col) {
  const armed = e.arm <= 0;
  path(c, 'M-12 -8 L-24 -1 M13 -8 L25 -1', null, ink, 6);
  enamel(c, 'M-24 -11 Q-21 -36 0 -38 Q20 -38 24 -11 Q22 -1 0 -2 Q-24 -2 -24 -11Z', '#f4b842');
  path(c, 'M0 -36 V-8', null, ink, 2.5);
  oval(c, -11, -21, 5, 5, col, ink, 2);
  oval(c, 11, -21, 5, 5, col, ink, 2);
  enamel(c, 'M-13 -9 Q-13 -18 0 -18 Q12 -18 13 -9 Q12 -2 0 -2 Q-13 -2 -13 -9Z', '#433947');
  const lamp = armed && Math.sin(t * 6) > -.25 ? '#fff1b3' : '#bda5aa';
  line(c, -7, -10, -4, -10, lamp, 3);
  line(c, 4, -10, 7, -10, lamp, 3);
  path(c, 'M-16 -29 Q-13 -33 -9 -33', null, ivory, 2.5);
}

function drone(c, e, t, col) {
  const flight = t * 12 + (e.index || 0);
  c.rotate(Math.sin(flight * .35) * .07);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.rotate(Math.sin(flight) * .13);
    enamel(c, 'M6 -15 Q16 -42 28 -35 Q39 -28 16 -12 Q35 -19 33 -9 Q29 2 8 -7Z', '#bea0ec');
    c.restore();
  }
  enamel(c, 'M-15 -14 Q-13 -29 2 -28 Q17 -26 16 -12 Q14 0 0 5 Q-14 2 -15 -14Z', '#f3c263');
  oval(c, 1, -14, 9, 9, col, ink, 2.5);
  oval(c, 3, -13, 3, 4, ink, null);
  oval(c, -2, -18, 2.5, 2.5, ivory, null);
}

function healbot(c, e, t, col) {
  const sway = Math.sin(t * 3) * .08;
  path(c, 'M-12 -8 L-18 -2 H-23 M12 -8 L18 -2 H23', null, ink, 5);
  c.save();
  c.translate(0, -39);
  c.rotate(sway);
  enamel(c, 'M0 3 Q-19 0 -18 -15 Q-4 -18 1 -3 Q3 -21 19 -21 Q22 -6 0 3Z', '#aeda72');
  c.restore();
  enamel(c, 'M-19 -42 Q0 -47 19 -42 Q27 -39 24 -32 L20 -12 Q17 -4 4 -4 H-5 Q-18 -4 -21 -14 L-24 -33 Q-27 -39 -19 -42Z', '#8bcdb3');
  line(c, -17, -37, 17, -37, col, 4);
  plus(c, 0, -21, 9, ivory);
  oval(c, -14, -23, 2, 3, ink, null);
  oval(c, 14, -23, 2, 3, ink, null);
}

export function gadget(c,e,t){
 if(e.type==='decoy'){drawHero(c,{...e,grounded:true},t);return;}
 c.save();c.translate(e.x,e.y);c.lineJoin='round';c.lineCap='round';
 const col=TEAM[e.team]||'#5ff7e2';
 if(e.type==='bull')bull(c,e,t,col);
 else if(e.type==='mine')mine(c,e,t,col);
 else if(e.type==='drone')drone(c,e,t,col);
 else if(e.type==='healbot')healbot(c,e,t,col);
 c.restore();
 if(e.type==='healbot'){
  c.save();const r=205*(e.area||1);
  // Thin ground boundary plus one rising medical glyph conveys continuous healing.
  oval(c,e.x,e.y-6,r,35,null,'#49ec9570',2);
  const f=(t*.65)%1;c.globalAlpha*=Math.sin(f*Math.PI)*.8;
  plus(c,e.x,e.y-76-f*21,5,'#a9ff8b');c.restore();
 }
}

function waterEdge(c,x,y,rx,ry,start,end){
 c.beginPath();c.ellipse(x,y,rx,ry,-.08,start,end);
 c.strokeStyle=ink;c.lineWidth=9;c.stroke();
 c.strokeStyle='#0bb8df';c.lineWidth=6.5;c.stroke();
 c.strokeStyle='#c8fff1';c.lineWidth=2;c.stroke();
}

export function aura(c,e,t){
 c.save();c.lineJoin='round';c.lineCap='round';const x=e.x,y=e.y-45;
 if(e.explodeCharge>0){
  const p=clamp(1-e.explodeCharge/1.5,0,1),r=220*(e.explodeArea||1);
  // The outer radius is the truthful hit boundary; the inner arc is the fuse.
  c.setLineDash([14,9]);oval(c,x,y,r,r,null,'#ff7330bb',2.5);c.setLineDash([]);
  for(let n=0;n<4;n++){
   const a=n*tau/4,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;
   c.save();c.translate(xx,yy);c.rotate(a);
   path(c,'M-10 -7 1 0-10 7',null,'#fff09a',3);c.restore();
  }
  const rr=63;oval(c,x,y,rr,rr,null,'#36253790',5);
  c.beginPath();c.arc(x,y,rr,-Math.PI/2,-Math.PI/2+tau*p);
  c.strokeStyle=p>.78?'#fff3bd':'#ffab35';c.lineWidth=5;c.stroke();
  const yy=y-91;
  path(c,`M${x-30} ${yy-14}h60l5 14-5 14h-60l-5-14Z`,'#392337',ink,2.5);
  path(c,`M${x-25} ${yy-8}l-6 8 6 8M${x+25} ${yy-8}l6 8-6 8`,null,'#ff8c36',2.5);
  c.font='900 17px Trebuchet MS';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#fff4ba';c.fillText(e.explodeCharge.toFixed(1),x,yy+1);
 }
 if(e.tornado>0){
  const area=e.tornadoArea||1,spin=t*17;
  c.save();c.translate(x,y);c.scale(area,1);
  // Opaque shaped water only along the outer edge; torso and face remain open.
  path(c,'M-29 44Q-83 1-85 -64L-68 -72Q-75 -16-20 40Z','#128db7',ink,3);
  path(c,'M-81 -62-74 -65Q-71 -7-27 38L-31 35Q-77 -9-81 -62Z','#5cf4ef',null);
  path(c,'M27 43Q77 4 87 -67L73 -74Q72 -12 20 40Z','#0bbfe0',ink,3);
  path(c,'M81 -65 76 -67Q73 -15 35 28L29 32Q69 -18 81 -65Z','#d6fff3',null);
  for(let n=0;n<4;n++){
   const yy=30-n*28,rx=35+n*17,phase=Math.sin(spin+n*1.7)*.24;
   waterEdge(c,Math.sin(spin+n)*3,yy,rx,12,Math.PI-.65+phase,Math.PI+.6+phase);
   waterEdge(c,Math.sin(spin+n)*3,yy,rx,12,-.6+phase,.7+phase);
  }
  // A single fine foreground curl joins the rotating edges at the feet.
  path(c,'M-30 36Q0 50 33 32',null,'#a8fff0',3);
  for(let n=0;n<2;n++){
   const side=n?1:-1,yy=-59+Math.sin(spin*.6+n)*17;
   c.save();c.translate(side*96,yy);c.rotate(side*.6);
   path(c,'M0 -9Q-8 0-3 4Q6 9 6 0Z','#87fff0',ink,1.7);c.restore();
  }c.restore();
 }
 if(e.timewarp>0){
  const r=190*(e.warpArea||1);
  oval(c,x,y,r,r,null,'#e5b34890',2);
  for(let n=0;n<12;n++){
   const a=n*tau/12,rr=r-(n%3?7:13);
   line(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr,x+Math.cos(a)*r,y+Math.sin(a)*r,n%3?'#ffd669aa':'#fff0b0',n%3?2:3);
  }
  c.save();c.translate(x,y-r+21);c.rotate(-t*.7);
  oval(c,0,0,12,12,'#483955','#ffce67',2);
  path(c,'M0 -7V0L5 3',null,'#fff2bb',2.4);c.restore();
 }
 c.restore();
}

export function healthCache(c,p,t){
 c.save();c.translate(p.x,p.y);c.lineJoin='round';c.lineCap='round';
 const ready=p.cooldown<=0;
 path(c,'M-26 24-18 18H18L26 24 23 32H-23Z','#3c4861',ink,3);
 path(c,'M-20 24-14 21H14L20 24 15 27H-15Z',ready?'#41dd73':'#69798a',null);
 for(const side of[-1,1])line(c,side*20,26,side*15,28,ready?'#e1ff99':'#8a92a2',2);
 if(ready){
  c.translate(0,Math.sin(t*2.5+p.x)*2.3);
  path(c,'M-10 -16V-24Q-10 -30 -4 -30H4Q10 -30 10 -24V-16',null,ink,5);
  path(c,'M-10 -16V-24Q-10 -30 -4 -30H4Q10 -30 10 -24V-16',null,brass,2);
  enamel(c,'M-16 -20Q0 -24 16 -20Q23 -19 23 -12V9Q23 18 15 19Q0 22 -16 19Q-23 18 -23 10V-12Q-23 -18 -16 -20Z','#48ba8d');
  plus(c,0,0,12,ivory);
  path(c,'M-16 -13Q-14 -16 -8 -16',null,'#e1ffdc',2.5);
  path(c,'M29 -23L31 -18 36 -16 31 -14 29 -9 27 -14 22 -16 27 -18Z',ivory,ink,1.3);
 }else{
  c.setLineDash([4,4]);oval(c,0,-1,19,23,null,'#9bbdb6',2);c.setLineDash([]);
  c.font='900 14px Trebuchet MS';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=3;c.strokeStyle=ink;c.strokeText(Math.ceil(p.cooldown)+'s',0,1);
  c.fillStyle='#dfedce';c.fillText(Math.ceil(p.cooldown)+'s',0,1);
 }
 c.restore();
}

export function kitEffect(c,f,t){
 if(!['laser','healRay','tongue','bite','smoke','healthPickup'].includes(f.type))return false;
 const p=clamp(1-f.life/f.maxLife,0,1);c.save();c.lineCap='round';c.lineJoin='round';
 if(['laser','healRay','tongue'].includes(f.type)){
  const heal=f.type==='healRay',tongue=f.type==='tongue',end=f.end;
  if(end){
   c.beginPath();c.moveTo(f.x,f.y);
   if(tongue)c.quadraticCurveTo((f.x+end.x)/2,(f.y+end.y)/2+Math.sin(p*Math.PI)*25,end.x,end.y);
   else c.lineTo(end.x,end.y);
   c.strokeStyle=ink;c.lineWidth=tongue?11:8;c.stroke();
   c.strokeStyle=tongue?'#e23791':heal?'#31dc8a':'#ffae25';c.lineWidth=tongue?7:5;c.stroke();
   c.strokeStyle=tongue?'#ffa9d0':heal?'#dcffc7':'#fff7b9';c.lineWidth=2;c.stroke();
   if(tongue){
    c.save();c.translate(end.x,end.y);c.rotate(Math.atan2(end.y-f.y,end.x-f.x));
    path(c,'M-9 -4Q4 -11 12 -3Q17 3 8 7L-8 4Z','#f35ca6',ink,2);
    path(c,'M-6 -3Q4 -7 10 -2',null,'#ffbed3',2);c.restore();
   }else{
    c.save();c.translate(end.x,end.y);c.rotate(t*4);
    path(c,'M0 -10 3 -3 10 0 3 3 0 10-3 3-10 0-3 -3Z',heal?'#b3ff92':'#fff3a4',ink,1.4);
    oval(c,0,0,3,3,'#fffbe1',null);c.restore();
   }
  }
 }else if(f.type==='bite'){
  c.translate(f.x,f.y);c.scale(f.face||1,1);const open=Math.sin(p*Math.PI);
  for(const side of[-1,1]){
   c.save();c.scale(1,side);
   path(c,`M-36 -7Q0 ${-49*open-10} 38 -7L29 -8 21 ${-19*open-9} 11 -7 1 ${-20*open-9}-10 -7-23 ${-17*open-9}Z`,'#fff0bc',ink,2.5);
   path(c,`M-31 -10Q0 ${-43*open-10} 32 -10`,null,'#f9a951',2);c.restore();
  }
  if(p>.45&&p<.8){path(c,'M-7 -2 0 -11 6 -2 16 2 5 5 0 14-5 5-16 2Z','#ffb736',ink,1.5);}
 }else if(f.type==='smoke'){
  c.globalAlpha*=.75;
  for(let n=0;n<4;n++){
   const a=n*tau/4+.3,r=f.r*p*.75;
   c.save();c.translate(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.7);c.scale(1-p*.6,1-p*.6);
   path(c,'M-20 5Q-28 -9-15 -14Q-12 -29 3 -22Q19 -28 24 -11Q37 -4 25 10Q10 23-1 15Q-18 20-20 5Z','#9a5cac','#412b5b',2);
   path(c,'M-19 -8Q-15 -17-6 -15Q1 -23 11 -16',null,'#e4a2db',2.5);c.restore();
  }
 }else if(f.type==='healthPickup'){
  for(let n=0;n<3;n++){
   const a=n*tau/3;plus(c,f.x+Math.cos(a)*p*31,f.y-35*p+Math.sin(a)*p*24,5,'#98ff87');
  }
 }
 c.restore();return true;
}
