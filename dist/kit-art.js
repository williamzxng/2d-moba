import {TEAM,clamp} from './data.js';
import {drawHero} from './art.js';

// Original articulated Canvas art: warm key light, violet shadow planes, cool rims.
// Effects keep their centers clear; the silhouette carries their readable energy.
const ink='#221c38',tau=Math.PI*2;
const oval=(c,x,y,rx,ry,fill,stroke=ink,width=3)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,tau);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}};
const path=(c,d,fill,stroke=ink,width=3)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}};
const line=(c,x,y,xx,yy,color,width=3)=>{c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const plus=(c,x,y,size,color)=>{const w=size*.42;path(c,`M${x-w} ${y-size}h${w*2}v${size-w}h${size-w}v${w*2}h${w-size}v${size-w}h${-w*2}v${w-size}h${w-size}v${-w*2}h${size-w}Z`,color,ink,Math.max(1.4,size*.2));};
const rivet=(c,x,y,r=2)=>{oval(c,x,y,r,r,'#ecd295',ink,1.1);line(c,x-r*.4,y,x+r*.4,y,'#765262',.8);};
const vent=(c,x,y,w=5,h=12)=>{path(c,`M${x} ${y}l${w} -2v${h}l${-w} 2Z`,'#322a45',null);line(c,x,y+h,x+w,y+h-2,'#e7b26c',1);};

function boarLeg(c,x,phase,back){
 c.save();c.translate(x,-30);c.rotate(Math.sin(phase)*.46);
 path(c,'M-9 -10Q1 -16 11 -8L10 9 3 17-10 9Z',back?'#544361':'#b26e3b',ink,3.5);
 path(c,'M-7 -9 1 -12 4 7-7 10Z',back?'#776479':'#f3b852',null);
 oval(c,1,9,7,7,back?'#604967':'#40566b',ink,2.5);
 oval(c,1,9,3,3,back?'#918299':'#86dfdd',null);
 c.translate(0,10);c.rotate(-Math.sin(phase)*.35);
 path(c,'M-5 0 7 -2 11 12 20 16 18 21-12 21-13 13Z',back?'#3b304e':'#475b70',ink,3.5);
 path(c,'M-10 13 10 12 15 16-9 17Z',back?'#766079':'#8da5a3',null);
 line(c,-1,15,-1,21,ink,2);c.restore();
}

function bull(c,e,t,col){
 c.scale(e.face||1,1);const run=t*24,bob=Math.abs(Math.sin(run))*3;
 c.translate(0,-bob);
 // Far legs and the exhaust tail sit behind the broad armored body.
 boarLeg(c,-37,run+Math.PI,true);boarLeg(c,32,run,true);
 path(c,'M-59 -44Q-87 -44-79 -65Q-71 -75-68 -64',null,ink,8);
 path(c,'M-59 -44Q-87 -44-79 -65Q-71 -75-68 -64',null,'#b57b52',4);
 path(c,'M-70 -68-61 -72-62 -59-72 -58Z','#647c82',ink,2.5);
 // Three major value planes, with individually fitted shoulder and flank plates.
 path(c,'M-64 -44Q-74 -79-41 -91Q-8 -101 27 -80L50 -74Q70 -61 65 -34L45 -22-40 -24Z','#a45d32',ink,5);
 path(c,'M-65 -56Q-64 -86-38 -91Q-7 -96 20 -80L16 -65-31 -47Z','#eea83e',null);
 path(c,'M-59 -40-29 -48 19 -57 50 -50 52 -25-40 -24Z','#5e3c53',null);
 path(c,'M-52 -79Q-28 -95-4 -85L4 -62-20 -46-49 -53Z','#d28632',ink,3.3);
 path(c,'M-48 -78Q-29 -89-12 -84L-8 -75-41 -63Z','#ffd36b',null);
 path(c,'M-19 -47-6 -57-4 -78 4 -62Z','#8b4350',null);
 path(c,'M-40 -50-18 -39 14 -42 20 -55-8 -59Z','#364258',ink,3);
 for(let n=0;n<4;n++)vent(c,-34+n*10,-48,5,10);
 path(c,'M-10 -87 8 -92 25 -83 21 -65 3 -61Z','#47516a',ink,3);
 path(c,'M-5 -85 8 -88 20 -82 16 -76 1 -73Z',col,null);
 line(c,0,-84,10,-86,'#edffe7',2);
 path(c,'M15 -77Q36 -90 55 -72L58 -48 37 -31 16 -42Z','#cf8538',ink,4);
 path(c,'M20 -75Q37 -85 49 -72L46 -60 24 -53Z','#ffcb61',null);
 path(c,'M47 -73 55 -72 58 -48 37 -31 35 -48Z','#795064',null);
 oval(c,31,-52,14,16,'#4c5369',ink,3);
 oval(c,31,-52,9,11,col,ink,2);
 oval(c,28,-55,3,5,'#e7fff6',null);
 for(const [x,y] of[[-45,-76],[-14,-79],[-45,-55],[19,-72],[48,-48]])rivet(c,x,y,2.3);
 // Lowered boar face: a forward wedge, cutting tusks, and a narrow angry optic.
 path(c,'M39 -63 61 -68 76 -51 78 -31 67 -19 44 -23 31 -42Z','#4a4055',ink,4);
 path(c,'M42 -59 59 -63 69 -52 55 -47 40 -48Z','#d6a763',null);
 path(c,'M51 -44 73 -47 79 -35 73 -23 54 -23 47 -32Z','#aa6a45',ink,3);
 path(c,'M55 -41 71 -42 75 -34 70 -30 53 -31Z','#e6aa65',null);
 path(c,'M43 -53 58 -53 54 -45 44 -45Z',col,ink,2);
 line(c,45,-51,54,-51,'#fff9ce',1.7);
 oval(c,66,-35,3.4,4.3,ink,null);oval(c,74,-34,2.4,3.7,ink,null);
 path(c,'M53 -28Q71 -26 69 -57Q91 -34 66 -16Z','#fff0bd',ink,3.5);
 path(c,'M67 -18Q81 -29 72 -47Q76 -27 62 -23Z','#c38c69',null);
 path(c,'M34 -49Q19 -62 28 -81Q29 -63 47 -57Z','#e8cc97',ink,3);
 path(c,'M32 -51Q22 -63 28 -76L31 -61 41 -56Z','#fff4ce',null);
 boarLeg(c,-39,run,false);boarLeg(c,27,run+Math.PI,false);
 line(c,-55,-76,-43,-83,'#fff1a0',2.2);
 line(c,-61,-40,-54,-33,'#58d3da',2.2);
}

function mine(c,e,t,col){
 for(const side of[-1,1]){
  path(c,`M${side*12} -13L${side*26} -9 ${side*29} -2 ${side*15} -3 ${side*5} -9Z`,'#4b4562',ink,3);
  line(c,side*17,-9,side*24,-6,'#b1c9c5',2);
 }
 oval(c,0,-11,24,8,'#657387',ink,3);
 path(c,'M-21 -15Q-25 -38 0 -40Q25 -37 21 -15Z','#eab243',ink,3.5);
 path(c,'M-19 -23Q-17 -37-1 -38L-2 -25-12 -16Z','#ffe28a',null);
 path(c,'M2 -39Q23 -36 21 -15L5 -13Z','#9b5a47',null);
 path(c,'M-23 -16-16 -21 17 -21 23 -16 20 -9-20 -9Z','#687c8c',ink,2.5);
 line(c,-16,-18,13,-18,'#cee4c6',1.7);
 for(const side of[-1,1]){
  path(c,`M${side*11} -34L${side*17} -43 ${side*21} -42 ${side*17} -29Z`,'#4f5d75',ink,2);
  line(c,side*15,-35,side*18,-40,'#cfedda',1.5);
 }
 oval(c,0,-27,10,10,'#3c334e',ink,2.5);
 const armed=e.arm<=0;
 oval(c,0,-27,6.5,6.5,armed?col:'#756681',null);
 if(armed){oval(c,-1,-28,3.5,3.5,'#efffed',null);line(c,-4,-27,4,-27,'#fffbe0',1.5);}
 // One small status lamp, rather than a full flashing mine silhouette.
 oval(c,16,-14,2,2,armed&&Math.sin(t*6)>0?'#ff663b':'#ffe073',null);
 rivet(c,-17,-13,1.8);rivet(c,8,-13,1.8);
}

function drone(c,e,t,col){
 c.rotate(Math.sin(t*4+(e.index||0))*.08);
 for(const side of[-1,1]){
  c.save();c.scale(side,1);
  path(c,'M9 -20 19 -31 32 -27 34 -12 23 -6 10 -9Z','#7655ac',ink,3);
  path(c,'M16 -23 20 -28 29 -25 28 -17 21 -15Z','#dcb1ee',null);
  path(c,'M28 -17 34 -23 34 -12 23 -6 21 -15Z','#3e3864',null);
  oval(c,24,-13,6,9,'#26374e',ink,2);
  oval(c,24,-13,3.4,5.5,'#38e9e3',null);
  path(c,`M21 -4Q24 ${8+Math.sin(t*22)*2} 27 -4Z`,'#72f6ed',null);
  line(c,20,-27,26,-26,'#fff2ce',1.7);c.restore();
 }
 path(c,'M-14 -23 0 -29 15 -22 17 -7 8 3-8 3-17 -7Z','#ece4bd',ink,3.4);
 path(c,'M2 -28 15 -22 17 -7 8 3 0 1 5 -11Z','#ae86be',null);
 path(c,'M-10 -23 0 -25 7 -21 3 -18-11 -18Z','#fff9df',null);
 path(c,'M-12 -15Q0 -22 12 -15L10 -4-10 -4Z','#38364e',ink,2);
 oval(c,0,-11,7,8,col,ink,1.7);
 oval(c,-1.5,-13,3.5,4,'#e1fff5',null);
 path(c,'M-5 1H5L4 8-4 8Z','#576c84',ink,2);
 line(c,-2,5,2,5,'#ffd664',2);
 rivet(c,-11,-20,1.6);rivet(c,10,-1,1.6);
}

function healbot(c,e,t,col){
 // A stable field station with folding legs and a broad medical crest.
 path(c,'M-17 -15-28 -6-29 0-11 0-5 -9H5L11 0H29L28 -6 17 -15Z','#4a4669',ink,3.5);
 path(c,'M-25 -6-17 -10-11 -4-25 -3ZM11 -4 17 -10 25 -6 25 -3Z','#91a8b6',null);
 for(const side of[-1,1]){
  c.save();c.scale(side,1);
  path(c,'M17 -37 29 -32 33 -16 27 -11 23 -27 16 -29Z','#8b69ae',ink,3);
  path(c,'M20 -35 26 -32 29 -22 25 -21 23 -28 19 -29Z','#dfb1ea',null);
  oval(c,28,-15,4,5,'#c4edb5',ink,2);c.restore();
 }
 path(c,'M-20 -9-22 -36-13 -47H13L22 -36 20 -9 9 -3H-9Z','#dcd4c2',ink,4);
 path(c,'M-18 -35-11 -43H0L-2 -9-10 -6-17 -12Z','#fff5d4',null);
 path(c,'M5 -45 13 -47 22 -36 20 -9 9 -3 3 -9Z','#8b75a7',null);
 path(c,'M-22 -36-14 -46H13L22 -36 16 -29H-16Z','#7853ac',ink,3);
 path(c,'M-17 -37-10 -42H10L15 -37Z','#bb89e6',null);
 path(c,'M-11 -35H11L8 -29H-8Z','#2b304c',ink,1.6);
 line(c,-6,-32,-3,-32,'#77fff0',2.5);line(c,3,-32,6,-32,'#77fff0',2.5);
 path(c,'M-13 -24-1 -28 12 -24 12 -11-1 -7-13 -11Z','#2fa878',ink,2.5);
 path(c,'M-10 -23-1 -25 8 -22 7 -20-10 -20Z','#60ed8b',null);
 plus(c,-1,-17,7,'#f4ffdd');
 path(c,'M-7 -47-8 -53H8L7 -47Z','#687d9b',ink,2);
 line(c,0,-53,0,-62,ink,5);line(c,0,-53,0,-62,'#aa9ecc',2.5);
 oval(c,0,-63,5.5,5.5,'#31ec9a',ink,2);
 oval(c,-1,-64,2,2,'#ecffbf',null);
 for(const x of[-16,16])rivet(c,x,-12,1.7);
 // Team ownership is a small material accent; root owns the outer team outline.
 line(c,-12,-44,11,-44,col,2);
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
  // White enamel, saturated green band, and one dark plane read as a health kit.
  path(c,'M-10 -20V-27Q0 -33 10 -27V-20',null,ink,5);
  path(c,'M-9 -21V-27Q0 -31 9 -27V-21',null,'#b2e6c4',2.5);
  path(c,'M-18 -21Q0 -27 18 -21L21 -15 21 11 14 19H-14L-21 11V-15Z','#ecf7d5',ink,3.7);
  path(c,'M2 -24 18 -21 21 -15V11L14 19H3L7 9Z','#85b9a7',null);
  path(c,'M-18 -17-12 -21H-2L-4 -12H-18Z','#ffffed',null);
  path(c,'M-21 -9H21V9L14 14H-14L-21 9Z','#28c763',ink,2.5);
  path(c,'M5 -8H20V9L14 13H4Z','#168b71',null);
  line(c,-18,-6,-8,-6,'#aaffaa',2);
  plus(c,0,1,11,'#f7ffdd');
  rivet(c,-15,-16,1.6);rivet(c,15,15,1.6);
  // One crisp hovering spark rather than a cloud of particles.
  path(c,'M27 -22 29 -18 33 -16 29 -14 27 -10 25 -14 21 -16 25 -18Z','#c4ff9a',ink,1.3);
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
