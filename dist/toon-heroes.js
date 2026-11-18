// Foot-relative rigs shared by world and character select. Animation uses distance
// travelled so the planted segment of each gait follows the actual ground speed.
const INK = '#192435', SUIT = '#29374a', LIGHT = '#efefe0', STEEL = '#697d89';
const TAU = Math.PI * 2;
const outlines = new Map();
function shape(c, d, color, stroke = INK, width = 2.6) {
  let path = outlines.get(d);
  if (!path) { path = new Path2D(d); outlines.set(d, path); }
  if (color) { c.fillStyle = color; c.fill(path); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(path); }
}
function oval(c, x, y, rx, ry, color, angle = 0) {
  c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); c.fillStyle=color; c.fill();
}
function segment(c, ax, ay, bx, by, width, color) {
  c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by);
  c.strokeStyle=INK; c.lineWidth=width+3; c.stroke();
  c.strokeStyle=color; c.lineWidth=width; c.stroke();
}
function chrome(c,x,y,r,fill) {
  oval(c,x,y,r,r,INK); oval(c,x,y,r-1.7,r-1.7,fill);
}
function jointedLeg(c,hx,hy,kx,ky,fx,fy,tint,weight,foot,tilt) {
  segment(c,hx,hy,kx,ky,weight+3,tint);
  segment(c,kx,ky,fx,fy-4,weight,SUIT);
  chrome(c,kx,ky,weight*.6,STEEL);
  c.save(); c.translate(fx,fy); c.rotate(tilt); c.scale(foot,foot);
  shape(c,'M-7 -12 L2 -13 6 -7 17 -5 22 -1 18 2 -8 2 -10 -2Z',tint);
  shape(c,'M-8 -2 L19 -2 18 1 -8 1Z',INK,null); c.restore();
}
function eyes(c,x,y,m,color=LIGHT) {
  c.save(); c.translate(x,y);
  if (m.blink < .3 || m.hit>.85) shape(c,'M-11 -1 L-2 1 M3 -1 L11 -4',null,INK,2);
  else {
    shape(c,'M-13 -6 L-1 -3 0 2 -5 4 -10 2Z M3 -3 L13 -7 11 0 6 2 3 1Z',color,INK,1.4);
    oval(c,-3,-.6,1.8,2.2,INK); oval(c,9,-2.4,1.6,1.9,INK);
    shape(c,'M-14 -7 L-1 -4 M2 -4 L14 -8',null,INK,2.3);
  }
  c.restore();
}
function gait(m, kind) {
  const rates=[1.3,1.12,.96,1.18,1.0,1.05];
  const phase=m.phase*rates[kind], step=(phase/TAU)%1;
  const run=m.moving && !m.air ? m.pace : 0;
  let x=0, y=0, lean=0, squash=0;
  const breath=Math.sin(m.time*[3.1,2.1,1.65,2.7,4.2,2.8][kind]+kind);
  switch(kind) {
    case 0: y=-Math.abs(Math.cos(phase))*5*run; lean=.12*run; break;
    case 1: x=(Math.sin(phase-.7)*7)*run; y=(Math.cos(phase)*3-2)*run; lean=.07*Math.cos(phase)*run; break;
    case 2: y=(Math.abs(Math.sin(phase))*4-1)*run; lean=Math.sin(phase)*.055*run; break;
    case 3: {
      const flight=step<.45 ? 0 : Math.sin(Math.PI*(step-.45)/.55);
      const compression=step<.45 ? Math.sin(Math.PI*step/.45) : 0;
      y=(compression*7-flight*23)*run; squash=(compression*.09-flight*.038)*run;
      lean=(compression*.15-flight*.12)*run;
      break;
    }
    case 4: y=-4-breath*(m.flying?3:1.5)-3*run; lean=.125*run; break;
    case 5: y=-3-breath*(m.air?3:1.7)-3*run; lean=.09*run; break;
  }
  if (kind < 4) y+=breath*(1-run)*.8;
  const attack=m.recoil, a=m.cast*(m.slot===0?1:0), b=m.cast*(m.slot===1?1:0);
  // Each release has a different line of action, including simultaneous primary fire.
  const attacks=[
    [-4,-.06, -8,-.18,  7,.14],  [8,.17, 10,.22, -7,-.21],
    [-8,-.09, 12,.19, -3,-.12],  [-3,-.10,12,.23, 0,-.20],
    [-4,-.08,-6,-.16,  4,.10],   [3,.07, -4,-.14, 7,.19]
  ][kind];
  x+=attack*attacks[0]+a*attacks[2]+b*attacks[4];
  lean+=attack*attacks[1]+a*attacks[3]+b*attacks[5];
  y+=m.land*8+(kind===2?b*7:0);
  squash+=m.land*.055;
  return {phase,step,run,x,y,lean,squash,a,b,attack};
}
function feet(c,m,g,kind) {
  const tint=['#ce5346',null,'#8aa351','#5ac2bb','#d6a344','#cd8c83'][kind];
  for(const side of [-1,1]) {
    const ph=g.phase+(side<0?Math.PI:0), direction=m.backwards?-1:1;
    let hx=side*9+g.x,hy=-38+g.y,fx=side*13,fy=-3,kx,ky,tilt=0;
    let kneeLead=11,weight=7,foot=1;
    if(kind===3) {
      // Both hind legs compress during contact, drive backwards at toe-off,
      // then tuck and reach ahead for the next landing.
      const s=(g.step+(side<0?.055:0))%1;
      const flight=s>.45?Math.sin((s-.45)/.55*Math.PI):0;
      const travel=s<.45 ? 28-58*s/.45 : -30+58*(s-.45)/.55;
      fx+=direction*travel*g.run; fy-=flight*30*g.run;
      hx-=9; hy-=7; kneeLead=21+flight*10; weight=8;foot=1.18;
      tilt=(s<.45?-.05:.4*Math.sin((s-.45)/.55*TAU))*g.run;
    } else if(kind===4 || kind===5) {
      fy-=4+g.run*(5+4*Math.sin(ph)); fx+=g.run*(side*8-19)*direction;
      if(kind===4){hx-=4;hy=-34+g.y;fy-=m.flying?9:0;} else {weight=5;kneeLead=3;hy=-35+g.y;}
      tilt=g.run*.28;
    } else {
      const heavy=kind===2;
      fx+=Math.sin(ph)*(heavy?23:35)*g.run*direction;
      fy-=Math.max(0,Math.cos(ph))*(heavy?13:24)*g.run;
      if(heavy){hx+=side*7;fx+=side*7;weight=13;foot=1.13;hy=-30+g.y;kneeLead=5;}
      tilt=Math.cos(ph)*g.run*.32;
    }
    if(m.air) { fx+=side*(m.rising?16:11); fy-=side>0?17:8; tilt+=side*.2; }
    if(kind===2)fx+=side*g.b*5;
    kx=hx+(fx-hx)*.45+kneeLead; ky=(hy+fy)*.5-2;
    jointedLeg(c,hx,hy,kx,ky,fx,fy,side<0?STEEL:tint,weight,foot,tilt);
  }
}
function tentacles(c,m,g) {
  for(let i=0;i<4;i++) {
    const phase=(g.phase/TAU+i*.25)%1;
    const side=i-1.5,rootX=g.x+side*8,rootY=-34+g.y;
    const planted=phase<.56, swing=(phase-.56)/.44;
    const target=planted ? 35-phase*67/.56 : -32+67*swing;
    const lift=planted?0:Math.sin(swing*Math.PI)*22;
    const endX=side*15+(m.backwards?-1:1)*target*g.run;
    const endY=-3-lift*g.run-(m.air?12+i*3:0);
    const bend=planted?9:-13;
    const middleX=(rootX+endX)*.5+bend, middleY=(rootY+endY)*.5-5;
    c.beginPath();c.moveTo(rootX,rootY);
    c.bezierCurveTo(rootX-4,rootY+9,middleX-6,middleY-6,middleX,middleY);
    c.bezierCurveTo(middleX+6,middleY+9,endX-11,endY+1,endX,endY);
    c.strokeStyle=INK;c.lineWidth=12;c.stroke();
    c.strokeStyle=i<2?'#705c91':'#af83cc';c.lineWidth=8;c.stroke();
    oval(c,endX-1,endY,5,2.5,'#dabbe2');
  }
}
function chest(c,color,w=1) {
  c.save();c.scale(w,1);
  shape(c,'M-18 -84 Q-9 -92 4 -88 L19 -82 14 -63 11 -45 -2 -35 -17 -41 -23 -65Z',SUIT);
  shape(c,'M-22 -79 L-10 -88 11 -84 17 -76 11 -64 -5 -60 -20 -67Z',color);
  shape(c,'M-21 -65 L-6 -58 10 -62 7 -52 -4 -48 -17 -52Z',STEEL);
  shape(c,'M-17 -43 L10 -47 11 -40 -1 -34 -19 -38Z','#414959');
  shape(c,'M-11 -78 L5 -78 0 -74 -10 -75Z','#d9f4e3',null);c.restore();
}
function zip(c,m,g) {
  shape(c,'M-10 -55 L-42 -47 -29 -56 -52 -58 -34 -63 -47 -70 -9 -67Z','#88464e');
  chest(c,'#df594f');
  shape(c,'M-15 -84 L-10 -85 12 -48 5 -44Z','#b19b79',INK,1.8);
  shape(c,'M-36 -68 L-23 -72 -16 -65 -19 -44 -32 -42 -38 -47Z','#43666d');
  c.save();c.translate(-10,-95);c.rotate(-g.attack*.10-g.a*.10);
  shape(c,'M-22 -6 L-39 -17 -26 -17 -44 -30 -20 -26 -34 -45 -7 -36 -15 -51 7 -42 Q24 -38 29 -26 L35 -17 28 -4 10 3 -10 5Z','#df584f');
  shape(c,'M-23 -21 L-9 -20 -12 -29 Q8 -29 27 -23 L28 -9 7 1 -6 0Z','#ead9b7',null);
  eyes(c,12,-18,m);
  shape(c,'M18 -9 L48 -15 43 -8 25 0 16 -2Z','#e9a84e');
  shape(c,'M24 -5 L43 -11',null,INK,1.7);c.restore();
  if(g.a) {segment(c,-14,-76,-30,-92-g.a*9,8,'#df594f');shape(c,'M-36 -113 L-27 -115 -23 -99 -32 -96Z','#f4804b');}
  else {segment(c,-15,-77,-27-10*g.run,-53+8*Math.sin(g.phase)*g.run,8,'#b34c4c');}
  if(g.b) segment(c,-12,-75,34,-86-g.b*8,7,'#df594f');
}
function inky(c,m,g) {
  chest(c,'#9278bf',.84);
  shape(c,'M-21 -72 L-32 -42 -25 -39 -10 -57Z','#65567e');
  c.save();c.translate(g.a*5,-84-g.b*4);c.rotate(-.1+g.attack*.08);
  shape(c,'M-24 -8 Q-23 -32 -6 -45 L14 -57 Q5 -43 17 -31 Q30 -19 20 -4 L9 8 -13 8Z','#ad85d0');
  shape(c,'M-18 -22 L-3 -40 6 -45 -4 -28Z','#d0afe0',null);
  shape(c,'M-24 -15 L0 -20 21 -17 24 -9 10 0 -19 1Z','#413b59');
  eyes(c,0,-10,m,'#dfd2ff');
  shape(c,'M-18 0 L6 2 18 -3 17 6 -3 15 -17 11Z','#655478');c.restore();
  if(g.a){segment(c,-13,-70,-31,-79,7,'#a987cd');segment(c,-31,-79,40*g.a,-70,6,'#bb94d9');}
  else segment(c,-12,-73,-24,-43-g.b*30,8,'#8769a7');
}
function chomp(c,m,g) {
  shape(c,'M-42 -27 Q-58 -48 -51 -76 L-43 -98 -34 -100 -31 -112 -14 -104 Q-3 -102 8 -84 L6 -29Z','#446e65');
  shape(c,'M-46 -71 L-39 -93 -26 -99 -15 -88 -24 -71Z','#91ab65');
  shape(c,'M-46 -66 L-24 -67 -17 -52 -26 -39 -43 -42Z','#739467');
  chest(c,'#a6b36b',1.3);
  segment(c,-11,-75,-26,-45+g.b*13,16,'#839556');
  shape(c,'M-38 -50 L-23 -57 -12 -43 -22 -34 -37 -36Z',STEEL);
  c.save();c.translate(8+g.a*11,-80);c.rotate(-g.a*.18+g.b*.15);
  shape(c,'M-23 -17 Q-22 -38 -2 -41 L14 -37 21 -27 42 -24 46 -19 41 -9 23 -2 -8 4 -24 -3Z','#9cab69');
  eyes(c,1,-24,m,'#fff0ac');
  shape(c,'M15 -24 L37 -21 38 -16 10 -12Z','#c3c889',null);
  c.save();c.translate(-6,-4);c.rotate(g.a*.62);
  shape(c,'M-11 -6 L20 -7 47 -14 40 -1 21 8 -2 9 -12 4Z','#c5b981');
  shape(c,'M28 -7 L32 -15 36 -9Z M6 -5 L10 -11 13 -6Z',LIGHT,INK,1.3);c.restore();c.restore();
}
function skip(c,m,g) {
  oval(c,-25,-49,9,8,'#d2dfd2');
  chest(c,'#52bbb4',.85);
  segment(c,-14,-74,-23-g.run*14,-48+g.run*9+g.b*12,6,'#5badad');
  c.save();c.translate(-3,-88);c.rotate(-g.a*.23+g.b*.12);
  c.save();c.translate(-13,-14);c.rotate(-.24-g.run*.26+Math.cos(g.phase)*g.run*.18);
  shape(c,'M-2 2 Q-19 -12 -27 -43 Q-31 -54 -27 -54 Q-10 -51 -2 -27 Q5 -10 5 -1Z','#48a39e');
  shape(c,'M-5 -10 Q-17 -27 -24 -45 Q-13 -40 -5 -22Z','#e2ac97',null);c.restore();
  c.save();c.translate(2,-18);c.rotate(-.15-g.run*.28+Math.sin(g.phase)*g.run*.13);
  shape(c,'M-6 1 Q-13 -14 -13 -40 Q-14 -55 -7 -57 Q3 -55 6 -38 Q10 -14 3 1Z','#6dcebf');
  shape(c,'M-5 -6 Q-9 -27 -7 -46 Q1 -37 0 -23Z','#e6b19d',null);c.restore();
  shape(c,'M-22 -9 L-19 -21 -9 -31 Q5 -38 16 -26 L20 -16 33 -12 35 -7 22 4 -2 9 -19 1 -28 -4Z','#62c9bf');
  shape(c,'M-19 -20 L-4 -26 17 -23 23 -16 12 -11 -16 -9Z','#335463');
  eyes(c,4,-17,m,'#c5ffe6');
  shape(c,'M7 -5 L24 -10 33 -10 29 -4 19 2 2 5Z','#d5e8d4',null);
  shape(c,'M25 -12 L34 -12 32 -8 28 -7Z',INK,null);
  shape(c,'M9 1 L18 0 24 -3',null,INK,1.4);c.restore();
}
function wick(c,m,g) {
  const flick=Math.sin(m.time*13)*.1;
  c.save();c.translate(-16,-65);c.rotate(flick+g.b*.2);
  shape(c,'M1 -14 Q-17 -27 -40 -16 L-60 -25 Q-55 -11 -43 -6 Q-61 -4 -71 -12 Q-65 10 -39 13 L-43 19 Q-18 21 2 3Z','#e08b43');
  shape(c,'M-1 -8 Q-19 -14 -39 -9 L-30 -1 -45 1 Q-19 12 0 0Z','#ffd36a',null);c.restore();
  shape(c,'M-33 -84 L-21 -91 -13 -83 -17 -48 -28 -43 -36 -50Z',STEEL);
  if(m.flying||g.run>.1)shape(c,'M-31 -46 L-26 -28 -22 -44Z','#94f8fa',null);
  chest(c,'#d9a643',.85);
  c.save();c.translate(-5,-89);c.rotate(-g.attack*.14);
  shape(c,'M-23 -5 Q-32 -13 -32 -31 L-20 -24 Q-26 -39 -19 -52 Q-16 -39 -4 -38 L1 -47 Q3 -36 16 -30 Q29 -19 22 -4 L12 8 -7 8Z','#f6c94f');
  shape(c,'M-23 -14 L-20 -23 -3 -28 20 -22 25 -15 18 -6 -4 -8 -14 -6Z','#474d62');
  shape(c,'M-16 -17 L-4 -20 15 -18 17 -15 8 -12 -6 -14Z','#8de0db',INK,1.3);
  shape(c,'M0 1 L10 0 16 -4',null,INK,1.6);c.restore();
  segment(c,-16,-74,-28-g.a*4,-46+g.a*20-g.b*35,7,'#957247');
  if(g.a)chrome(c,-29,-24,6,'#fbba54');
}
function piper(c,m,g) {
  const wingBeat=Math.sin(m.time*(m.air?8:4)+g.phase*.38);
  for(const side of [-1,1]) {
    c.save();c.translate(-5,-76);c.scale(side,1);
    c.rotate(-wingBeat*(m.air?.28:.13)-g.a*.38+g.b*.39);
    shape(c,'M-5 4 L20 -27 40 -41 38 -33 69 -49 63 -19 Q53 -23 43 -11 L36 2 Q29 -7 15 11 L3 22Z','#8e657b');
    shape(c,'M9 3 L37 -30 30 -13Z M28 -8 L60 -39 47 -16Z','#c58e93',null);
    shape(c,'M3 6 L20 -22 36 -34 M20 -22 L55 -39',null,'#554353',2.1);c.restore();
  }
  chest(c,'#d99584',.86);
  shape(c,'M-13 -72 H-7 V-78 H-2 V-72 H4 V-66 H-2 V-61 H-7 V-66 H-13Z','#e2f8eb',null);
  c.save();c.translate(-2,-91);c.rotate(-g.a*.09+g.b*.13);
  shape(c,'M-23 -10 Q-36 -24 -35 -42 L-34 -49 Q-17 -45 -9 -27 L8 -28 Q17 -41 28 -47 L29 -37 23 -17 26 -7 16 6 -5 9 -23 2 -28 -3Z','#d99887');
  shape(c,'M-27 -22 L-31 -40 -17 -28Z M15 -22 L25 -38 22 -22Z','#925e74',null);
  eyes(c,0,-12,m,'#eaffee');
  shape(c,'M-11 -2 L-3 -5 6 -3 12 -5 20 -5 14 4 -2 8 -14 4Z','#e7c0a9',null);
  shape(c,'M-4 -4 L3 -6 7 -3 3 0Z',INK,null);
  shape(c,'M3 4 L12 1',null,INK,1.5);c.restore();
  segment(c,-15,-71,-27-g.a*17,-49-g.a*21+g.b*17,6,'#ac7780');
}
const drawBody=[zip,inky,chomp,skip,wick,piper];
function drawWeapon(c,m,g,id,pose) {
  // Gun ports stay at the simulation's aim pivot during live fire. The
  // shoulder and forearm bridge to that fixed point while the body moves.
  const rest=m.portrait, centerX=rest?10:pose.x, centerY=rest?-59:-pose.y;
  const shoulderX=g.x+(id===2?8:4), shoulderY=-75+g.y;
  const armored=['#bd5048','#a582ba','#829562','#58b6b1','#b78e4c','#b77d79'][id];
  const reach=id===1?g.attack*11:0;
  let angle=rest?.16:m.aim;
  if(id===1)angle+=m.firing ? -.95+g.attack*1.65 : -.2;
  const recoil=[7,0,10,5,2,2][id]*g.attack;
  const gripX=centerX+(reach-recoil)*Math.cos(angle);
  const gripY=centerY+(reach-recoil)*Math.sin(angle);
  const elbowX=Math.min(shoulderX,gripX)-12+(id===2?3:0), elbowY=Math.max(shoulderY,gripY)+12;
  segment(c,shoulderX,shoulderY,elbowX,elbowY,id===2?12:6,armored);
  segment(c,elbowX,elbowY,gripX+5,gripY+3,id===2?11:6,STEEL);
  c.save();c.translate(gripX,gripY);c.rotate(angle);
  switch(id){
    case 0:
      shape(c,'M-5 -6 L5 -10 22 -9 28 -5 52 -5 54 2 40 6 20 6 11 17 4 14 6 5 -5 4Z','#435970');
      shape(c,'M19 -5 H44 L40 -2 H17Z','#99eee2',null);
      break;
    case 1:
      shape(c,'M-4 2 L5 -2 9 0 25 -17 47 -27 37 -12 16 7 5 9 -3 7Z','#97e8df');
      shape(c,'M9 -4 L15 -4 14 6 21 7 15 13 5 8Z','#dfb16d');
      break;
    case 2:
      shape(c,'M-16 -15 L-10 -23 15 -23 23 -16 45 -14 51 -6 49 8 19 12 -11 11 -19 3Z','#586779');
      shape(c,'M-10 -17 L9 -18 15 -11 -10 -10Z','#9faeb7',null);
      shape(c,'M30 -13 L46 -11 49 -5 46 6 30 7Z','#d5a361');
      shape(c,'M35 -6 L46 -5 44 0 34 1Z',INK,null);
      break;
    case 3:
      shape(c,'M-6 -3 L4 -10 20 -12 33 -7 44 -6 46 2 34 6 17 5 12 14 2 10Z','#355469');
      shape(c,'M4 -8 L19 -9 28 -5 19 -3 4 -4Z','#8ff1d4',null);
      break;
    case 4:
      shape(c,'M-5 -9 L4 -14 14 -11 24 -9 33 -13 38 -10 34 -1 36 7 30 10 22 6 6 8 -4 3Z','#526974');
      shape(c,'M8 -6 L25 -3 35 -6 33 -1 23 2 7 -1Z','#a2eee4',null);
      break;
    case 5:
      shape(c,'M-6 0 L0 -5 22 -5 27 -12 36 -10 41 -2 37 7 29 10 22 4 0 5Z','#4b666b');
      chrome(c,31,-1,6,m.firing?'#f0fff4':'#7be3c8');
      break;
  }
  if(m.firing && id!==1 && id!==4 && id!==5){
    c.translate(pose.length+recoil,0);
    shape(c,'M0 -3 L8 -8 6 -3 20 -1 6 4 10 9 0 5Z',id===3?'#c3fff3':'#ffdd93',null);
  }
  c.restore();
}
export function drawToonHero(c,id,m,pose) {
  const g=gait(m,id);
  if(id===1)tentacles(c,m,g);else feet(c,m,g,id);
  // Faces and optics occlude the rear weapon mount, but the barrel extends
  // beyond the face. This preserves expressions at shallow aim angles.
  drawWeapon(c,m,g,id,pose);
  c.save();c.translate(g.x,-40+g.y);c.rotate(g.lean);c.scale(1+g.squash,1-g.squash);c.translate(0,40);
  drawBody[id](c,m,g);
  c.restore();
}
