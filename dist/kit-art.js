import {TEAM, clamp} from './data.js';
import {drawHero} from './art.js';
import {drawGadgetCel} from './icons.js';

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
function stamp(c,name,color,x,y,scaleX,scaleY) {
  c.save(); c.translate(x,y); c.scale(scaleX,scaleY); c.translate(-32,-56);
  drawGadgetCel(c,name,color); c.restore();
}
function groundStreak(c) {
  paint(c,'M-69 -18Q-53 -20-37 -15L-62 -12ZM-83 -6Q-63 -10-51 -6L-76 -3Z',cream,null);
}
export function gadget(c,e,t) {
  if (e.type==='decoy') { drawHero(c,{...e,grounded:true},t); return; }
  const color=TEAM[e.team];
  c.save(); c.translate(e.x,e.y); c.lineJoin='round'; c.lineCap='round';
  switch (e.type) {
    case 'bull': {
      c.scale(e.face||1,1);
      const spring=Math.sin(t*21);
      groundStreak(c);
      for (const [x,phase] of [[-26,0],[26,Math.PI]]) {
        c.save(); c.translate(x,-17); c.rotate(.66*Math.sin(t*21+phase));
        paint(c,'M-8 -6Q1 -9 8 -5L7 8Q15 10 14 15L-9 15Z','#6c4966');
        c.restore();
      }
      stamp(c,'bull',color,0,-4-Math.abs(spring)*4,2.25+.08*spring,1.98-.07*spring);
      break;
    }
    case 'mine': {
      const armed=e.arm<=0;
      const ringClock=armed?Math.sin(t*18)*.08:0;
      c.rotate(ringClock);
      stamp(c,'mine',color,0,0,1.03,armed?.87:.65);
      if (armed) paint(c,'M-23 -43L-29 -48M18 -45L22 -51',null,'#ed575f',2.5);
      break;
    }
    case 'drone': {
      const wing=Math.sin(t*15+(e.index||0));
      c.rotate(.08*wing);
      stamp(c,'drone',color,0,-1,1+wing*.09,.89-wing*.06);
      break;
    }
    case 'healbot': {
      const pulse=(t*.78)%1;
      ring(c,0,-2,205*(e.area||1),24,'#48ac8780');
      stamp(c,'healbot',color,0,0,1.04,1.06+.035*Math.cos(t*4));
      c.globalAlpha*=Math.sin(Math.PI*pulse);
      cross(c,6,-63-pulse*18,5,'#adffac');
      break;
    }
  }
  c.restore();
}

function shockWarning(c,e,t) {
  const r=220*(e.explodeArea||1), progress=clamp(1-e.explodeCharge/1.5,0,1);
  c.setLineDash([15,10]); ring(c,0,0,r,r,'#cd4444d9',3); c.setLineDash([]);
  for (let i=0;i<6;i++) {
    c.save(); c.rotate(i*tau/6); c.translate(r,0);
    paint(c,'M-9 -4L0 0 -9 4Z','#ffe7a2',ink,1.5); c.restore();
  }
  c.beginPath(); c.arc(0,0,65,-Math.PI/2,-Math.PI/2+tau*progress);
  c.strokeStyle='#ff9552'; c.lineWidth=5; c.stroke();
  c.save(); c.translate(0,-94); c.rotate(Math.sin(t*10)*.04*progress);
  paint(c,'M-27 -11Q0 -19 27 -13L23 10 4 12 -4 21 -4 12 -28 15Z','#ffdf83',ink,3);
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
    paint(c,'M-22 -13L16 -19 25 10 19 16 -16 20 -25 -6Z','#fdf4cb');
    paint(c,'M-22 -13L-18 -22Q0 -28 14 -25L16 -19Z','#ed715f');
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
function ray(c,f,progress) {
  if(!f.end) return;
  const dx=f.end.x-f.x, dy=f.end.y-f.y, reach=Math.hypot(dx,dy);
  c.translate(f.x,f.y); c.rotate(Math.atan2(dy,dx));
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
  } else ray(c,f,progress);
  c.restore(); return true;
}
