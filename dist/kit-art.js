import {heroPose} from './weapon-motion.js';
import {TEAM, clamp} from './data.js';
import {drawHero} from './art.js';

const ink = '#28203c';
const cream = '#fff6da';
const tau = 2*Math.PI;
const cels = new Map();

function paint(c,d,fill,color=ink,width=3) {
  if (!cels.has(d)) cels.set(d,new Path2D(d));
  const cel = cels.get(d);
  if (fill) { c.fillStyle = fill; c.fill(cel); }
  if (color) { c.strokeStyle = color; c.lineWidth = width; c.stroke(cel); }
}
function ring(c,x,y,rx,ry,color,width=2) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau);
  c.lineWidth=width; c.strokeStyle=color; c.stroke();
}
function cross(c,x,y,size,color) {
  c.save(); c.translate(x,y); c.scale(size/10,size/10);
  paint(c,'M-3 -11L4 -10 4 -4 11 -4 11 3 4 4 3 11 -4 11 -4 4 -11 3 -10 -4 -3 -4Z',color,ink,1.8);
  c.restore();
}
function chargeUnit(c,color,time) {
  const cycle=Math.sin(time*19);
  for(const side of [-1,1]){
    c.save(); c.translate(side*23,-10); c.rotate(cycle*side*.28);
    paint(c,'M-10 -16 L2 -18 12 -4 7 7 -10 7 -15 3 -6 -5Z','#5f7280',ink,2.5);
    c.restore();
  }
  c.translate(0,-Math.abs(cycle)*3);
  paint(c,'M-42 -17 L-48 -32 -36 -49 -12 -57 26 -52 43 -41 45 -26 24 -16 -15 -13Z',color,ink,3.2);
  paint(c,'M-40 -31 L-26 -48 -5 -51 15 -47 -2 -36Z','#b7c9c8',null);
  paint(c,'M-24 -23 L13 -35 28 -29 20 -20 -14 -16Z','#304959',null);
  paint(c,'M25 -29 L38 -45 58 -57 50 -41 35 -25Z M29 -21 L46 -32 62 -34 54 -23 40 -18Z','#d4ded2',ink,2.6);
  paint(c,'M15 -41 L32 -38 29 -34 13 -37Z','#fff0b6',null);
  paint(c,'M-46 -34 L-65 -27 -48 -28Z M-42 -23 L-74 -15 -48 -18Z','#b6ecdd',null);
}

function proximityMine(c,color,armed,time) {
  paint(c,'M-29 0 L-26 -9 -14 -15 -7 -24 9 -24 16 -16 28 -11 32 -2Z','#526a77',ink,2.8);
  paint(c,'M-17 -13 L-8 -23 8 -23 16 -13 11 -9 -13 -9Z',color,ink,2);
  paint(c,'M-5 -19 H6 L8 -15 H-7Z',armed&&Math.sin(time*12)>0?'#ff954f':'#b3e3d6',null);
  if(armed){
    c.globalAlpha*=.3+.35*(1+Math.sin(time*6))*.5;
    ring(c,0,-2,35,6,color,1.8);
  }
}

function wingDrone(c,color,time,index) {
  c.translate(0,Math.sin(time*6+index)*1.2);
  // Forward-swept twin rotors and a narrow rangefinder.
  paint(c,'M-26 -21 L-12 -26 -5 -19 6 -19 13 -26 27 -23 23 -15 9 -12 5 -4 -6 -4 -11 -12 -25 -15Z',color,ink,2.8);
  paint(c,'M-9 -17 L0 -23 10 -16 6 -7 -5 -7Z','#35475b',ink,2);
  paint(c,'M-4 -15 H5 L3 -12 H-4Z','#d1fff0',null);
  for(const side of [-1,1]){
    const x=side*20;
    ring(c,x,-22,9,3.2,'#293e50',2);
    c.fillStyle='#c8d6d0';
    c.fillRect(x-7,-23,14,1.5);
  }
}

function fieldMedic(c,color,time,area) {
  ring(c,0,-2,205*(area||1),24,'#52b69880',1.8);
  paint(c,'M-23 0 L-18 -10 -13 -13 -17 -32 -9 -43 12 -43 20 -35 15 -12 22 -6 25 0 12 -1 6 -8 -7 -8 -13 -1Z','#586e77',ink,2.6);
  paint(c,'M-14 -29 L-8 -38 10 -38 16 -32 12 -19 -9 -18Z',color,ink,2);
  cross(c,0,-28,6,'#ccffe0');
  c.save();
  const pulse=(time*.9)%1;
  c.globalAlpha*=Math.sin(Math.PI*pulse);
  cross(c,0,-48-pulse*14,4,'#97fbc2');
  c.restore();
}

export function gadget(c,e,t) {
  if (e.type==='decoy') { drawHero(c,{...e,grounded:true},t); return; }
  const color=TEAM[e.team];
  c.save(); c.translate(e.x,e.y); c.lineJoin='bevel'; c.lineCap='round';
  switch (e.type) {
    case 'bull': c.scale((e.face||1)*1.34,1.34); chargeUnit(c,color,t); break;
    case 'mine': proximityMine(c,color,e.arm<=0,t); break;
    case 'drone': wingDrone(c,color,t,e.index||0); break;
    case 'healbot': fieldMedic(c,color,t,e.area); break;
  }
  c.restore();
}
function shockWarning(c,e,t) {
  const r=220*(e.explodeArea||1), progress=clamp(1-e.explodeCharge/(e.explodeStats?.charge||1.5),0,1);
  c.setLineDash([15,10]); ring(c,0,0,r,r,'#cd4444d9',3); c.setLineDash([]);
  for (let i=0;i<6;i++) {
    c.save(); c.rotate(i*tau/6); c.translate(r,0);
    paint(c,'M-9 -4L0 0 -9 4Z','#ffe7a2',ink,1.5); c.restore();
  }
  c.beginPath(); c.arc(0,0,65,-Math.PI/2,-Math.PI/2+tau*progress);
  c.strokeStyle='#ff9552'; c.lineWidth=5; c.stroke();
  c.save(); c.translate(0,-94); c.rotate(Math.sin(t*10)*.04*progress);
  paint(c,'M-28 -10 L-22 -16 H23 L28 -11 V9 L22 14 H-22 L-28 8Z','#ffdf83',ink,3);
  c.fillStyle=ink; c.font='bold italic 17px Trebuchet MS'; c.textAlign='center'; c.textBaseline='middle';
  c.fillText(e.explodeCharge.toFixed(1),0,0); c.restore();
}
function waterspout(c,e,t) {
  const size=e.tornadoArea||1;
  c.scale(size,1);
  // Leave a clear opening at head height; five tapering brush strokes
  // sweep around the sides of the cone, the lowest stroke crosses the feet.
  for(let i=0;i<4;i++) {
    const phase=t*16+i*.9, side=i%2?1:-1;
    c.save(); c.translate(side*(26+10*i)+Math.sin(phase)*7,26-i*25);
    c.scale(side*(.77+.13*i),1); c.rotate(-.28);
    paint(c,'M-19 6Q31 5 30 -18Q48 4 21 13Q7 18-19 6Z','#48d9de',ink,2.2);
    paint(c,'M10 8Q27 3 31 -3Q27 8 10 10Z',cream,null);
    c.restore();
  }
  paint(c,'M-45 19Q-20 43 42 29Q-1 54-35 36Z','#6ee5e2',ink,2);
  c.save(); c.translate(77,-53+Math.sin(t*12)*12);
  paint(c,'M0 -13Q-12 0-8 6Q3 13 4 3Z','#67e1e2',ink,2); c.restore();
}
function slowClock(c,e,t) {
  const r=190*(e.warpArea||1);
  ring(c,0,0,r,r,'#996331b3',2.3);
  for (let i=0;i<12;i++) {
    c.save(); c.rotate(i*tau/12); c.translate(0,-r);
    paint(c,i%3?'M-1 0L2 0 1 7Z':'M-3 0L3 0 1 12 -2 11Z','#ffe7a1',ink,1.1);
    c.restore();
  }
  c.save(); c.translate(0,-r+20); c.rotate(-t*1.4);
  paint(c,'M0 -10L2 0 8 4 6 6 -2 1Z',cream,ink,1.5); c.restore();
}
export function aura(c,e,t) {
  if (!(e.explodeCharge>0||e.tornado>0||e.timewarp>0)) return;
  c.save(); c.translate(e.x,e.y-45); c.lineJoin='round'; c.lineCap='round';
  if (e.explodeCharge>0) shockWarning(c,e,t);
  if (e.timewarp>0) slowClock(c,e,t);
  if (e.tornado>0) waterspout(c,e,t);
  c.restore();
}
export function healthCache(c,p,t) {
  c.save(); c.translate(p.x,p.y); c.lineJoin='round'; c.lineCap='round';
  paint(c,'M-27 24Q-5 17 26 23L20 30 -21 31Z','#448b78',ink,2.4);
  if(p.cooldown<=0) {
    c.translate(0,Math.sin(t*2.8+p.x)*2);
    paint(c,'M-23 -11 L-16 -18 H16 L23 -11 V11 L17 17 H-17 L-23 10Z','#fdf4cb');
    paint(c,'M-13 -17 L-10 -24 H11 L15 -17 H8 L6 -20 H-6 L-8 -17Z','#ed715f');
    cross(c,1,0,11,'#52c48a');
    paint(c,'M22 -21L25 -27M29 -17L35 -17',null,cream,2.8);
  } else {
    c.setLineDash([4,5]); ring(c,0,0,20,19,'#60897e'); c.setLineDash([]);
    c.font='bold 14px Trebuchet MS'; c.textAlign='center'; c.textBaseline='middle';
    c.lineWidth=3; c.strokeStyle=ink; c.strokeText(Math.ceil(p.cooldown)+'s',0,0);
    c.fillStyle=cream; c.fillText(Math.ceil(p.cooldown)+'s',0,0);
  }
  c.restore();
}
function ray(c,f,progress,time) {
  if(!f.end) return;
  const origin=f.source?.alive?heroPose(f.source,time).weapon.muzzle:f;
  const dx=f.end.x-origin.x, dy=f.end.y-origin.y, reach=Math.hypot(dx,dy);
  c.translate(origin.x,origin.y); c.rotate(Math.atan2(dy,dx));
  const grab=f.type==='tongue', healing=f.type==='healRay';
  const width=grab?8:healing?4:5;
  const wave=grab?20*Math.sin(progress*Math.PI):0;
  c.beginPath(); c.moveTo(0,0);
  c.bezierCurveTo(reach*.28,wave,reach*.7,-wave*.8,reach,0);
  c.strokeStyle=ink; c.lineWidth=width+3; c.stroke();
  c.strokeStyle=grab?'#bd87ed':healing?'#75e8a2':'#ffcb49'; c.lineWidth=width; c.stroke();
  c.translate(reach,0);
  if (grab) {
    paint(c,'M-9 -4Q-1 -11 10 -8Q23 -1 11 7Q1 11-9 4Z','#c88deb',ink,2);
    paint(c,'M0 -2Q7 -7 12 -2Q8 3 0 1Z',cream,null);
  } else if(healing) cross(c,0,0,6,cream);
  else paint(c,'M-12 0L-4 -4 -3 -13 2 -5 12 -8 7 -1 14 4 4 4 0 13 -3 4Z',cream,ink,1.5);
}
function bite(c,f,p) {
  c.translate(f.x,f.y); c.scale(f.face||1,1);
  const opening=Math.sin(Math.PI*p);
  for(const side of [-1,1]) {
    c.save(); c.scale(1,side); c.rotate(-.35*opening);
    c.translate(0,-6*opening);
    paint(c,'M-37 0Q-7 -41 39 -12L30 -11 18 -3 20 -13 5 -4 4 -13 -11 -5 -10 -14Z',cream,ink,2.7);
    c.restore();
  }
}
const kitTypes=new Set(['laser','healRay','tongue','bite','smoke','healthPickup']);
export function kitEffect(c,f,t) {
  if(!kitTypes.has(f.type)) return false;
  const progress=clamp(1-f.life/f.maxLife,0,1);
  c.save(); c.lineJoin='round'; c.lineCap='round';
  if(f.type==='bite') bite(c,f,progress);
  else if(f.type==='healthPickup') {
    for(let i=0;i<3;i++) {
      const angle=i*tau/3;
      cross(c,f.x+Math.cos(angle)*progress*30,f.y-34*progress+Math.sin(angle)*progress*20,5,'#8ef7a4');
    }
  } else if(f.type==='smoke') {
    for(let i=0;i<4;i++) {
      const a=i*tau/4+.35, r=f.r*progress*.77;
      c.save(); c.translate(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.75);
      c.rotate(a); c.scale(1-progress*.7,1-progress*.7);
      paint(c,'M-23 4Q-35 -9-16 -12Q-13 -28 3 -19Q16 -24 21 -9Q38 -5 26 6Q11 16 4 12Q-9 23-15 11Z','#c59be4',ink,2.4);
      paint(c,'M-16 -5Q-10 -16 1 -12',null,'#f2d4f2',3);
      c.restore();
    }
  } else ray(c,f,progress,t);
  c.restore(); return true;
}
