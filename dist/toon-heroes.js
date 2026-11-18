// Foot-relative rigs shared by world and character select. Animation uses distance
// travelled so the planted segment of each gait follows the actual ground speed.
const INK = '#192435', SUIT = '#29374a', LIGHT = '#efefe0';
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
function chrome(c,x,y,r,fill) {
  oval(c,x,y,r,r,INK); oval(c,x,y,r-1.7,r-1.7,fill);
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
// Thick, tapered limb shapes meet at the joints instead of stacking circles.
function muscle(c, ax, ay, bx, by, root, tip, color, bend=0) {
  const dx=bx-ax, dy=by-ay, length=Math.hypot(dx,dy)||1;
  const nx=-dy/length, ny=dx/length;
  const mx=(ax+bx)*.5+nx*bend, my=(ay+by)*.5+ny*bend;
  c.beginPath();c.moveTo(ax+nx*root,ay+ny*root);
  c.quadraticCurveTo(mx+nx*root,my+ny*root,bx+nx*tip,by+ny*tip);
  c.quadraticCurveTo(bx+dx*.04,by+dy*.04,bx-nx*tip,by-ny*tip);
  c.quadraticCurveTo(mx-nx*tip,my-ny*tip,ax-nx*root,ay-ny*root);
  c.quadraticCurveTo(ax-dx*.05,ay-dy*.05,ax+nx*root,ay+ny*root);
  c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=2.6;c.stroke();
}
function courierLegs(c,m,g) {
  for(const side of [-1,1]) {
    const phase=g.phase+(side<0?Math.PI:0), dir=m.backwards?-1:1;
    const hipX=-16+side*5+g.x, hipY=-46+g.y;
    const footX=side*17+Math.sin(phase)*36*g.run*dir+(m.air?side*12:0);
    const footY=-4-Math.max(0,Math.cos(phase))*25*g.run-(m.air?(side<0?21:11):0);
    const kneeX=(hipX+footX)*.50+13, kneeY=(hipY+footY)*.5-3;
    muscle(c,hipX,hipY,kneeX,kneeY,7,4,side<0?'#6d4751':'#bc5347',-2);
    muscle(c,kneeX,kneeY,footX,footY,3.5,2.5,'#d59763');
    c.save();c.translate(footX,footY);c.rotate(-Math.cos(phase)*.20*g.run);
    shape(c,'M-6 -11 L1 -12 4 -5 17 -4 23 0 16 1 7 0 0 2 -6 1 -9 -2Z',side<0?'#4b5563':'#476575');c.restore();
  }
}
function tentacles(c,m,g) {
  for(let i=0;i<5;i++){
    const t=(g.phase/TAU+i*.21)%1,s=i-2,direction=m.backwards?-1:1;
    const plant=t<.62, swing=(t-.62)/.38;
    const stride=plant?36-70*t/.62:-34+70*swing;
    const tipX=s*23+direction*stride*g.run-g.b*s*6+(i===4?g.a*16:0);
    const tipY=-4-(plant?0:Math.sin(Math.PI*swing)*24*g.run)-(m.air?11+i*2:0);
    const rootX=g.x+s*5,rootY=-41+g.y;
    const arch=(s<0?-1:1)*(12+Math.abs(s)*4);
    c.beginPath();c.moveTo(rootX-6,rootY-4);
    c.bezierCurveTo(rootX+arch,rootY-9,tipX-arch*1.2,tipY-17,tipX-9,tipY-5);
    c.quadraticCurveTo(tipX-4,tipY,tipX+8,tipY-4);
    c.quadraticCurveTo(tipX+6,tipY+3,tipX-4,tipY+3);
    c.bezierCurveTo(tipX-23,tipY+4,rootX+arch*.7,rootY+11,rootX+4,rootY+9);
    c.closePath();c.fillStyle=['#655a8d','#786294','#9976bb','#ad86d0','#bc96d5'][i];c.fill();
    c.lineWidth=2.6;c.strokeStyle=INK;c.stroke();oval(c,tipX-4,tipY,3.5,1.4,'#efc2da');
  }
}
function chassisLegs(c,m,g) {
  for(const side of [-1,1]){
    const ph=g.phase+(side<0?Math.PI:0);
    const hip=side*29+g.x,footX=side*(36+g.b*7)+Math.sin(ph)*18*g.run*(m.backwards?-1:1);
    const footY=-4-Math.max(0,Math.cos(ph))*14*g.run-(m.air?9:0);
    const knee=footX+side*6,ky=footY-16;
    muscle(c,hip,-43+g.y,knee,ky,12,9,'#54685e');
    c.save();c.translate(knee,ky);
    shape(c,'M-11 -8 L-3 -13 8 -10 13 -1 7 7 -8 6 -14 0Z',side<0?'#708774':'#a7b476');
    c.restore();
    c.save();c.translate(footX,footY);
    shape(c,'M-13 -14 L2 -14 8 -9 18 -7 22 -2 20 2 -13 2 -18 -2Z',side<0?'#4c6066':'#7f9480');
    shape(c,'M-13 -1 L17 -1',null,'#31464a',2.3);c.restore();
  }
}
function hareLegs(c,m,g) {
  for(const side of [-1,1]) {
    const u=(g.step+(side<0?.09:0))%1;
    const air=(u>.45?Math.sin((u-.45)/.55*Math.PI):0)*g.run;
    const travel=u<.45 ? 26-60*u/.45 : -34+60*(u-.45)/.55;
    const sideX=side*9, dir=m.backwards?-1:1;
    const hipX=-29+g.x+sideX*.5,hipY=-47+g.y;
    const ankleX=sideX-21+dir*travel*g.run-(m.air?12:0);
    const ankleY=-7-air*32-(m.air?(side<0?24:15):0);
    const kneeX=hipX+34+g.run*4+air*6,kneeY=hipY+16+air*6;
    muscle(c,hipX,hipY,kneeX,kneeY,side<0?13:16,9,side<0?'#387f83':'#68c8b4',-9);
    if(side>0){
      c.save();c.translate(hipX,hipY);c.rotate(Math.atan2(kneeY-hipY,kneeX-hipX));
      shape(c,'M0 -9 Q12 -12 23 -7 L26 -5 Q15 -8 3 -5Z','#b1e3c8',null);c.restore();
    }
    muscle(c,kneeX,kneeY,ankleX,ankleY,7,4,side<0?'#435b6a':'#466879',3);
    c.save();c.translate(ankleX,ankleY);c.rotate(air*.22-g.run*.06);
    shape(c,'M-5 -9 L3 -10 9 -3 28 -2 40 2 41 4 32 5 1 5 -7 2Z',side<0?'#61a99f':'#a3d9c5');
    shape(c,'M5 1 L30 1 36 3 8 3Z','#edf2d4',null);c.restore();
  }
}
function zip(c,m,g) {
  // A narrow, forward-pitched body counterbalances an express bag and long tail.
  c.save();c.translate(-20,-53);c.rotate(.08*Math.sin(g.phase)*g.run-.18*g.a);
  shape(c,'M4 -9 Q-9 -12 -22 -7 L-49 -9 -35 -1 -56 2 -37 7 -49 14 Q-24 18 4 3Z','#924956');
  shape(c,'M-33 6 L-17 0 3 -2 -7 5Z','#e27e64',null);c.restore();
  shape(c,'M-24 -79 Q-29 -66 -23 -47 L-10 -40 0 -46 17 -70 23 -89 12 -100 -2 -97Z','#df5d4f');
  shape(c,'M-26 -70 L-18 -63 -8 -71 -7 -80 4 -80 9 -73 -2 -51 -12 -43 -24 -49Z','#a2464b',null);
  shape(c,'M8 -92 L16 -94 20 -85 12 -74 1 -76Z','#f0c49b',null);
  shape(c,'M-15 -47 L-1 -48 5 -58 -7 -60 -20 -55Z',SUIT);
  shape(c,'M6 -96 L12 -91 -16 -54 -22 -57Z','#f0b766',INK,1.6);
  c.save();c.translate(-26,-58);c.rotate(.06*Math.sin(g.phase)*g.run-g.a*.14);
  shape(c,'M-15 -11 L1 -18 12 -14 15 6 7 14 -11 17 -16 11Z','#395c69');
  shape(c,'M-16 -10 L3 -17 12 -13 10 -2 -10 2Z','#839c94');
  shape(c,'M-7 -6 L1 -8 2 -2 -6 0Z','#f9be6f',null);c.restore();
  c.save();c.translate(12,-99);c.rotate(-.08-g.attack*.12-g.a*.15);
  shape(c,'M-19 -1 L-33 -10 -23 -12 -43 -20 -23 -22 -36 -35 -11 -31 -20 -44 Q-9 -43 2 -36 Q19 -37 24 -24 L28 -16 22 -4 7 3 -9 6Z','#ec6254');
  shape(c,'M-20 -18 L-8 -17 -13 -25 Q6 -29 23 -22 L22 -9 5 1 -11 1Z','#f5dcb6',null);
  eyes(c,8,-18,m);
  shape(c,'M16 -10 L46 -16 42 -9 23 0 15 -2Z','#efa64d');
  shape(c,'M21 -6 L41 -12',null,INK,1.6);c.restore();
  const handX=g.a?(-35+g.a*22):g.b?20+g.b*27:-38+Math.sin(g.phase)*g.run*12;
  const handY=g.a?-85-g.a*32:g.b?-75-g.b*13:-64+Math.cos(g.phase)*g.run*12;
  muscle(c,2,-86,-19,-67,8,5,'#c34f49',4);
  muscle(c,-19,-67,handX,handY,6,3.8,'#e89e69');
  if(g.a){c.save();c.translate(handX,handY);shape(c,'M-6 -10 L-1 -13 3 -5 6 -9 10 -5 7 4 -2 7Z','#f99151');c.restore();}
}
function inky(c,m,g) {
  // The blade-shaped mantle *is* the torso. The face sits at its low forward tip.
  c.save();c.translate(g.a*7-g.b*4,-3+g.b*4);c.rotate(-g.attack*.09);
  shape(c,'M-49 -104 Q-32 -105 -16 -99 Q0 -94 15 -77 Q32 -67 29 -50 Q24 -35 3 -34 Q-13 -31 -24 -41 Q-36 -55 -38 -75 Q-41 -94 -49 -104Z','#9a78bc');
  shape(c,'M-46 -103 Q-26 -94 -16 -76 L-7 -65 -23 -71 Q-32 -75 -38 -84Z','#cca3de',null);
  shape(c,'M-38 -75 Q-22 -61 -6 -63 Q9 -66 19 -69 L30 -59 27 -51 Q14 -46 1 -45 Q-24 -42 -35 -54Z','#56466c');
  shape(c,'M-17 -58 Q2 -56 19 -65 L24 -60 19 -55 -8 -51Z','#ece0dd',null);
  eyes(c,11,-56,m,'#e0f8cb');
  shape(c,'M-29 -46 Q-15 -40 -1 -44 Q15 -46 28 -53 L25 -39 13 -32 2 -35 -13 -28 -17 -35 -29 -30Z','#735982');
  shape(c,'M-36 -86 L-30 -88 -11 -63 -15 -61Z','#d8ae70',INK,1.5);c.restore();
  // A hooked guard limb signals snatch and folds across the mantle on cloak.
  const ex=-29+g.a*73+g.b*26,ey=-31-g.a*28-g.b*47;
  c.beginPath();c.moveTo(-5,-45);c.bezierCurveTo(-21,-45,-42,-15,ex,ey);
  c.strokeStyle=INK;c.lineWidth=10;c.stroke();c.strokeStyle='#9c78b2';c.lineWidth=6;c.stroke();
  oval(c,ex,ey,4,3,'#dab4d5');
}
function chomp(c,m,g) {
  // Shell, cheek and rear stabiliser form a low, asymmetric siege carriage.
  shape(c,'M-56 -52 L-71 -46 -81 -45 -70 -54 -78 -56 -58 -68Z','#698779');
  shape(c,'M-55 -31 Q-68 -45 -65 -66 Q-64 -88 -48 -99 L-44 -107 -33 -104 Q-2 -113 18 -94 Q34 -82 36 -56 L31 -38 12 -26 -23 -23Z','#536f61');
  shape(c,'M-63 -68 Q-60 -88 -44 -96 L-27 -97 -20 -83 -34 -68 -59 -63Z','#a4c36d');
  shape(c,'M-23 -100 Q0 -102 15 -89 L18 -79 3 -69 -16 -79Z','#bec383');
  shape(c,'M-62 -58 L-37 -64 -24 -53 -27 -39 -50 -36Z','#788f64');
  shape(c,'M-30 -68 L-18 -78 -1 -65 -5 -48 -23 -48Z','#98a16a');
  shape(c,'M-58 -87 L-43 -98 -34 -99 -49 -92Z','#d6d396',null);
  shape(c,'M-62 -38 Q-39 -34 -12 -40 L22 -53 36 -48 27 -36 Q-9 -19 -44 -25 L-59 -28Z','#546475');
  shape(c,'M-52 -33 L-35 -32 M-22 -33 L-11 -36',null,'#a3b2a4',2);
  c.save();c.translate(32+g.a*14,-52+g.b*6);c.rotate(-.06-g.a*.17);
  shape(c,'M-22 -18 Q-16 -31 1 -30 L12 -26 19 -18 33 -17 43 -10 38 0 15 7 -10 8 -25 1Z','#a5b373');
  shape(c,'M-6 -23 L10 -24 21 -18 7 -15 -7 -16Z','#778856',null);
  eyes(c,6,-15,m,'#fff1a7');
  shape(c,'M17 -11 L35 -11 38 -7 18 -2Z','#d3cb8f',null);
  c.save();c.translate(-10,3);c.rotate(.12+g.a*.59);
  shape(c,'M-8 -4 Q13 0 48 -7 L40 5 16 13 -4 10 -11 4Z','#c3ae76');
  shape(c,'M28 -2 L32 -10 36 -5Z M8 1 L12 -5 15 0Z','#f3e1ab',INK,1.4);c.restore();c.restore();
  c.save();c.translate(-44,-77);c.rotate(-.12-g.attack*.14+g.b*.21);
  shape(c,'M-18 -19 L-11 -23 3 -21 12 -14 11 7 -2 13 -14 9Z','#516575');
  shape(c,'M-13 -18 L-7 -20 2 -18 6 -13 -10 -12Z','#bb9361');
  shape(c,'M-16 -8 L1 -7 M-13 -2 L3 -1',null,'#293b49',2.7);c.restore();
  if(g.b||m.explode)chrome(c,-4,-58,5,'#ffe39a');
}
function skip(c,m,g) {
  // Long spine and ears trail a small forward head. The folded haunches supply the mass.
  c.save();c.translate(g.a*5,0);c.rotate(-.045-g.a*.055);
  shape(c,'M-31 -53 L-47 -50 -39 -59 -48 -61 -35 -67 -19 -64Z','#c6ddd0');
  shape(c,'M-37 -53 Q-35 -70 -16 -77 L17 -91 31 -88 29 -76 Q15 -60 -4 -54 L-21 -42Z','#55bdb2');
  shape(c,'M-32 -63 Q-17 -76 10 -81 L21 -80 -1 -72 -20 -59Z','#8ed9c5',null);
  shape(c,'M-9 -55 Q6 -61 20 -76 L31 -79 24 -65 9 -52 -8 -46 -18 -47Z','#395968');
  shape(c,'M0 -73 L10 -80 19 -79 8 -69Z','#d6eece',null);
  const ex=-16-g.run*12-g.a*13+g.b*18,ey=-46+g.run*7-g.b*30;
  muscle(c,14,-77,1,-57,6,4,'#419a9b');muscle(c,1,-57,ex,ey,4.5,3.2,'#a1cfc0');c.restore();
  c.save();c.translate(24+g.a*7,-88);c.rotate(-g.a*.19+g.b*.16);
  c.save();c.translate(-11,-12);c.rotate(-.20-g.run*.18+Math.cos(g.phase)*g.run*.12);
  shape(c,'M3 4 Q-13 -2 -36 -17 Q-53 -29 -50 -38 Q-43 -40 -30 -32 Q-9 -20 4 -4Z','#399894');
  shape(c,'M-3 -3 Q-27 -18 -44 -31 Q-33 -28 -13 -17Z','#cb9d96',null);c.restore();
  c.save();c.translate(0,-16);c.rotate(-.14-g.run*.18+Math.sin(g.phase)*g.run*.12);
  shape(c,'M0 5 Q-15 -1 -31 -22 Q-45 -43 -44 -50 Q-35 -53 -24 -40 Q-2 -18 4 -2Z','#6acbb9');
  shape(c,'M-5 -6 Q-24 -24 -37 -43 Q-28 -38 -18 -26Z','#e8ac98',null);c.restore();
  shape(c,'M-18 -2 L-24 -7 -17 -13 -16 -22 Q-6 -33 7 -28 L17 -20 18 -13 29 -8 32 -3 20 5 -1 6Z','#69c6b6');
  shape(c,'M-18 -18 L-4 -23 15 -21 19 -16 8 -11 -14 -10Z','#395765');
  eyes(c,2,-16,m,'#ccf8dc');
  shape(c,'M5 -4 L21 -7 29 -5 21 1 4 4Z','#e3e7d0',null);
  shape(c,'M25 -9 L31 -7 30 -3 26 -4Z',INK,null);c.restore();
}
function nacelle(c,x,y,rot,front,thrust) {
  c.save();c.translate(x,y);c.rotate(rot);
  c.save();c.translate(0,0);c.scale(1,thrust);
  shape(c,'M-9 0 Q-9 8 -6 15 L-4 12 0 25 5 13 8 15 9 1Z','#62c8cf',null);
  shape(c,'M-5 1 L0 16 4 3Z','#e9f8cf',null);c.restore();
  shape(c,'M-11 -47 L-5 -55 5 -56 12 -50 15 -36 12 -6 7 1 -9 2 -15 -5 -16 -26Z',front?'#de9d3c':'#956f43');
  shape(c,'M-9 -47 L-3 -51 3 -51 6 -44 3 -28 -8 -25Z',front?'#ffd66b':'#c6a15b',null);
  shape(c,'M-16 -13 L12 -19 11 -4 6 1 -10 2 -15 -3Z','#4d606c');
  shape(c,'M-10 -3 L7 -6 6 -1 -9 1Z','#a0e5d7',null);c.restore();
}
function wick(c,m,g) {
  // The pilot hangs in a little vector-thrust sled. Exhaust is the ground contact.
  const beat=Math.sin(m.time*12), bank=.11*g.run+.2*g.b;
  nacelle(c,19,-28,-.24-bank,false,.65+.18*beat+.2*g.run);
  shape(c,'M-40 -72 L-26 -84 2 -86 18 -75 16 -44 -2 -33 -23 -35 -37 -48Z','#495966');
  shape(c,'M-31 -68 Q-18 -82 8 -78 L16 -67 8 -50 -15 -39 -35 -49Z','#dba348');
  shape(c,'M-29 -60 L-14 -58 -3 -47 -15 -43 -29 -46Z','#efbd56',null);
  shape(c,'M-24 -40 L1 -43 13 -51 20 -49 15 -39 -7 -30 -22 -31Z','#78868a');
  c.save();c.translate(-2,-86);c.rotate(-g.attack*.1+bank);
  // The comet trail streams horizontally from the helmet even when hovering still.
  c.save();c.rotate(.07*beat-.14*g.run);
  shape(c,'M-8 -18 Q-26 -35 -40 -32 L-58 -39 -49 -25 -66 -26 Q-58 -10 -39 -7 L-48 -4 Q-31 5 -9 -3Z','#df813d');
  shape(c,'M-12 -16 L-44 -25 -33 -14 -43 -14 Q-28 -4 -12 -6Z','#ffd462',null);c.restore();
  shape(c,'M-21 -12 Q-23 -31 -4 -36 L1 -45 6 -37 Q22 -32 25 -15 L21 -3 7 5 -13 3Z','#efb84b');
  shape(c,'M-17 -17 L-4 -25 18 -22 25 -15 19 -6 8 -4 -9 -8Z','#374b5a');
  shape(c,'M-11 -16 L-2 -20 16 -18 18 -14 10 -10 -3 -13Z','#9ae8d4',null);
  shape(c,'M-18 -4 L-6 -2 6 0 16 -4 13 4 -1 8 -15 5Z','#bc8d4c');c.restore();
  const tilt=.1+bank+g.a*.17+g.attack*.08;
  nacelle(c,-33,-29,tilt,true,.89+.13*beat+.25*g.run+(m.flying?.30:0));
  if(g.a){
    c.save();c.translate(-6,-40+8*g.a);
    shape(c,'M-9 0 L-6 -7 4 -8 10 -2 8 3 -8 4Z','#a67542');
    oval(c,0,-4,2.4,2,'#ffde66');c.restore();
  }
}
function medWing(c,side,m,g) {
  const beat=Math.sin(m.time*(m.air?8:4)+g.phase*.38);
  c.save();c.translate(-4,-73);c.scale(side,1);
  c.rotate(-beat*(m.air?.21:.075)-g.a*.30+g.b*.32+(side>0?-.10:.03)+g.attack*(side<0?-.10:.12));
  // Arched spars divide large, readable membrane cells. The tips narrow below the elbow.
  shape(c,'M-2 4 Q8 -19 25 -40 Q41 -60 57 -57 L64 -54 Q75 -48 78 -34 L91 -5 Q81 -14 70 -11 Q63 -9 65 -1 Q54 -11 45 -7 Q39 -3 41 9 Q30 1 23 9 L14 21 0 16Z',side<0?'#916577':'#c78786');
  shape(c,'M5 4 Q23 -26 42 -41 Q31 -18 25 -8 L16 6Z',side<0?'#b37e87':'#e0a098',null);
  shape(c,'M43 -41 Q60 -43 69 -18 Q54 -27 48 -15Z',side<0?'#a97582':'#de9b96',null);
  shape(c,'M1 9 Q14 -18 30 -34 Q47 -52 59 -52 Q72 -46 86 -14 M44 -44 Q39 -25 40 -6 M57 -51 Q68 -37 70 -17',null,'#674d62',2.8);
  shape(c,'M0 9 Q17 -27 43 -49 L55 -55',null,'#ebbaa6',2.3);c.restore();
}
function piper(c,m,g) {
  medWing(c,1,m,g);medWing(c,-1,m,g);
  // A slim hanging keel with a split tail replaces the grounded infantry stance.
  c.save();c.translate(0,g.b*5);c.rotate(.09*Math.sin(m.time*3)+g.run*.12-g.b*.21);
  shape(c,'M-11 -58 Q-9 -38 -15 -24 L-21 -12 -14 -15 -12 -5 -4 -16 4 -38 5 -55Z','#9a7486');
  shape(c,'M2 -54 L13 -51 10 -34 17 -23 22 -12 13 -16 14 -8 5 -15 0 -27Z','#c58f91');
  shape(c,'M-15 -74 Q-18 -56 -9 -43 L0 -34 11 -45 17 -66 11 -81 -3 -84Z','#526973');
  shape(c,'M-14 -72 L0 -77 13 -71 8 -54 -2 -46 -10 -57Z','#e8b69b');
  shape(c,'M-7 -64 L-3 -65 -3 -70 2 -70 2 -66 7 -66 7 -61 2 -61 1 -56 -3 -56 -3 -61 -7 -60Z','#f1f5df',null);c.restore();
  c.save();c.translate(2,-85);c.rotate(-.035+g.b*.13);
  shape(c,'M-17 -3 Q-32 -19 -32 -39 Q-16 -37 -9 -21 L7 -23 Q14 -37 28 -43 Q30 -29 20 -11 L22 -6 15 5 3 10 -12 6Z','#d99d8d');
  shape(c,'M-27 -32 Q-22 -30 -15 -22 L-16 -15Z M15 -19 Q20 -31 25 -35 L21 -22Z','#986d80',null);
  eyes(c,-1,-11,m,'#e9f9d9');
  shape(c,'M-12 -3 L-4 -6 2 -4 9 -6 16 -4 11 3 0 7 -10 3Z','#edd1b5',null);
  shape(c,'M-5 -5 L2 -7 6 -4 2 -1Z',INK,null);c.restore();
}
const drawBody=[zip,inky,chomp,skip,wick,piper];
function drawWeapon(c,m,g,id,pose) {
  // Aiming uses simulation-space muzzle pivots. Each figure bridges to its own
  // grip or hardpoint so the hands and barrels remain connected during recoil.
  const portraitPivots=[[13,-77],[26,-39],[4,-88],[23,-66],[17,-60],[23,-64]];
  const centerX=m.portrait?portraitPivots[id][0]:pose.x;
  const centerY=m.portrait?portraitPivots[id][1]:-pose.y;
  let angle=m.portrait?[.17,-.18,-.09,-.25,-.08,-.78][id]:m.aim;
  if(id===1)angle+=m.firing?-.98+g.attack*1.70:-.14;
  const kick=[8,-7,12,6,3,3][id]*g.attack;
  const x=centerX-kick*Math.cos(angle),y=centerY-kick*Math.sin(angle);
  switch(id){
    case 0:
      muscle(c,8+g.x,-81+g.y,1+g.x,-65+g.y,6,4,'#bd5048');
      muscle(c,1+g.x,-65+g.y,x+4,y+4,4.5,4,'#e6ac7c');break;
    case 1:
      c.beginPath();c.moveTo(3+g.x,-46+g.y);
      c.bezierCurveTo(27+g.x,-27+g.y,x-18,y+22,x+3,y+2);
      c.strokeStyle=INK;c.lineWidth=13;c.stroke();c.strokeStyle='#ba90ce';c.lineWidth=8;c.stroke();break;
    case 2:
      muscle(c,-30+g.x,-75+g.y,x-10,y+5,10,9,'#556575');
      chrome(c,-29+g.x,-75+g.y,8,'#bb9d67');break;
    case 3:
      muscle(c,12+g.x,-74+g.y,4+g.x-g.attack*6,-60+g.y,6,3.6,'#468f90');
      muscle(c,4+g.x-g.attack*6,-60+g.y,x+5,y+4,4.4,3.3,'#b3d6c2');break;
    case 4:
      muscle(c,-3+g.x,-64+g.y,x-3,y+3,6.5,5,'#627881');
      break;
    case 5:{
      // The outer elbow is clear of the medic's face when the ray lifts.
      const elbowX=x+(m.portrait?-7:23),elbowY=y+20;
      muscle(c,11+g.x,-73+g.y,elbowX,elbowY,4.2,3,'#b68584');
      muscle(c,elbowX,elbowY,x+3,y,3.7,2.7,'#e7b499');break;
    }
  }
  c.save();c.translate(x,y);c.rotate(angle);
  switch(id){
    case 0:
      shape(c,'M-5 -6 L4 -11 23 -10 30 -6 51 -6 54 1 48 5 20 6 11 16 4 13 6 5 -5 4Z','#415b69');
      shape(c,'M15 -7 L26 -6 30 -3 48 -3 44 0 18 -1Z','#a7eed3',null);
      chrome(c,10,-2,4,'#f6ba69');break;
    case 1:
      shape(c,'M-4 6 L5 -2 10 -2 16 -18 Q32 -22 49 -37 Q43 -17 24 -2 L14 4 6 10Z','#9bddce');
      shape(c,'M14 -4 Q32 -14 42 -27 Q32 -21 19 -17Z','#e5f7d8',null);
      shape(c,'M4 -5 L10 -10 11 -3 18 1 21 6 12 8 5 5 -2 10 -5 7Z','#d49e68');break;
    case 2:
      shape(c,'M-32 -9 L-26 -23 -9 -24 8 -19 16 -11 37 -12 48 -8 50 -4 48 6 13 9 -3 15 -22 13 -33 6Z','#536572');
      shape(c,'M-25 -17 L-10 -19 2 -15 7 -10 -25 -9Z','#aec77c',null);
      shape(c,'M15 -10 L37 -11 37 6 13 7Z','#8c9c88');
      shape(c,'M32 -11 L47 -10 51 -5 49 6 34 7Z','#cca464');
      shape(c,'M39 -5 L48 -5 46 1 38 2Z',INK,null);break;
    case 3:
      shape(c,'M-7 -4 L3 -12 18 -14 31 -9 44 -7 47 0 40 5 20 5 12 13 2 10Z','#335969');
      shape(c,'M0 -7 L16 -11 28 -7 18 -4 2 -2Z','#a7efcb',null);
      shape(c,'M32 -5 L43 -4 43 0 34 1Z','#71d5cb',null);break;
    case 4:
      shape(c,'M-7 -9 L1 -15 12 -15 21 -8 33 -12 37 -10 32 -2 37 6 29 9 20 5 7 10 -6 5Z','#466671');
      shape(c,'M4 -6 L16 -4 21 -1 32 -6 29 0 21 3 7 0Z','#9be6d7',null);break;
    case 5:
      shape(c,'M-9 1 L-9 -3 20 -5 26 -15 33 -15 38 -9 32 -10 28 -7 28 3 34 5 40 1 37 9 28 12 19 4Z','#63818a');
      chrome(c,31,-2,5,m.firing?'#eeffdd':'#98e6c6');break;
  }
  if(m.firing && (id===0||id===2||id===3)){
    c.translate(pose.length+kick,0);
    shape(c,'M0 -3 L8 -8 6 -3 20 -1 6 4 10 9 0 5Z',id===3?'#c3fff3':'#ffdd93',null);
  }
  c.restore();
}
export function drawToonHero(c,id,m,pose) {
  const g=gait(m,id);
  if(id===0)courierLegs(c,m,g);
  if(id===1)tentacles(c,m,g);
  if(id===2)chassisLegs(c,m,g);
  if(id===3)hareLegs(c,m,g);
  // Long barrels pass behind a moving face when aimed across its silhouette.
  const rearWeapon=(id===0||id===3||id===4)&&!m.portrait&&(m.aim<-.24||(id===3&&g.run>.5));
  if(rearWeapon)drawWeapon(c,m,g,id,pose);
  c.save();c.translate(g.x,-40+g.y);c.rotate(g.lean);c.scale(1+g.squash,1-g.squash);c.translate(0,40);
  drawBody[id](c,m,g);
  c.restore();
  if(!rearWeapon)drawWeapon(c,m,g,id,pose);
}
