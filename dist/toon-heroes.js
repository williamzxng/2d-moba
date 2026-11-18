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
function eyes(c,x,y,m,kind,color=LIGHT) {
  c.save();c.translate(x,y);
  const tight=m.recoil*.20+m.cast*.13;
  c.scale([.88,.91,.93,.89,1,.84][kind],1-tight);
  const brow=['#5f383e','#584363','#566747','#33595f','#415969','#695268'][kind];
  const blinks=m.blink<.3||m.hit>.85;
  if(blinks){
    shape(c,'M-11 -1 Q-7 2 -2 0 M3 -1 Q8 0 12 -4',null,INK,2);
  }else{
    const lift=kind===0||kind===5?-1:0;
    c.save();c.translate(0,lift);
    shape(c,'M-13 -4 Q-9 -6 -1 -3 Q0 4 -5 5 Q-11 6 -13 -4Z',color,INK,1.5);
    c.restore();
    shape(c,'M2 -3 Q7 -3 13 -7 Q13 0 9 2 Q5 5 2 1Z',color,INK,1.5);
    oval(c,-4.2,-.2+lift,2.3,2.9,INK);oval(c,8.4,-1.2,2,2.6,INK);
    const brows=[
      'M-14 -5 Q-10 -10 -1 -4 M3 -4 Q8 -5 13 -9',
      'M-14 -6 Q-8 -4 -1 -4 M3 -3 Q10 -5 15 -10',
      'M-14 -6 Q-8 -6 -1 -3 M3 -4 Q9 -4 14 -7',
      'M-15 -8 Q-7 -6 -1 -4 M2 -4 Q9 -6 14 -9',
      '',
      'M-13 -5 Q-8 -10 -1 -5 M3 -5 Q9 -10 13 -8'
    ];
    shape(c,brows[kind],null,brow,kind===2?3:2);
  }
  c.restore();
}

// Thick, tapered limb shapes meet at the joints instead of stacking circles.
function muscle(c, ax, ay, bx, by, root, tip, color, bend=0) {
  const dx=bx-ax, dy=by-ay, length=Math.hypot(dx,dy)||1;
  const nx=-dy/length, ny=dx/length;
  const mx=(ax+bx)*.5+nx*bend, my=(ay+by)*.5+ny*bend;
  c.beginPath();c.moveTo(ax+nx*root,ay+ny*root);
  c.quadraticCurveTo(mx+nx*root,my+ny*root,bx+nx*tip,by+ny*tip);
  c.quadraticCurveTo(bx+dx/length*tip,by+dy/length*tip,bx-nx*tip,by-ny*tip);
  c.quadraticCurveTo(mx-nx*tip,my-ny*tip,ax-nx*root,ay-ny*root);
  c.quadraticCurveTo(ax-dx/length*root,ay-dy/length*root,ax+nx*root,ay+ny*root);
  c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=2.6;c.stroke();
}
function socket(torso,x,y) {
  return [torso[0]*x+torso[2]*y+torso[4],torso[1]*x+torso[3]*y+torso[5]];
}
// Two bones meet at the flex joint while both ends stay attached. The sign
// chooses the anatomical bend (elbow, ankle or reversed bat knee).
function flexJoint(sx,sy,tx,ty,upper,lower,bend) {
  const dx=tx-sx,dy=ty-sy,d=Math.max(.001,Math.hypot(dx,dy));
  const along=Math.max(-upper,Math.min(upper,(upper*upper-lower*lower+d*d)/(2*d)));
  const height=bend*Math.sqrt(Math.max(0,upper*upper-along*along));
  return [sx+(along*dx-height*dy)/d,sy+(along*dy+height*dx)/d];
}
function toolPoint(w,x,y) {
  const co=Math.cos(w.angle),si=Math.sin(w.angle);
  return [w.x+x*co-y*si,w.y+x*si+y*co];
}
function footInReach(hipX,hipY,stepX,footY,reach) {
  const dy=footY-hipY,spread=Math.sqrt(Math.max(0,reach*reach-dy*dy));
  return Math.max(hipX-spread,Math.min(hipX+spread,stepX));
}
// Solve vertical placement in stage space so a leaning body cannot tip a
// planted shoe through the floor. Swing feet blend back into the body frame.
function floorContact(root,x,y,weight) {
  return y+weight*((y-root[1]*x-root[5])/root[3]-y);
}
function courierLegs(c,m,g,torso,root) {
  for(const side of [-1,1]) {
    const phase=g.phase+(side<0?Math.PI:0), dir=m.backwards?-1:1;
    const [hipX,hipY]=socket(torso,-15+side*5,-42);
    const swing=Math.max(0,Math.cos(phase))*g.run;
    const support=m.air?0:Math.max(0,1-swing*4);
    const stepY=-3.25-swing*14-(m.air?(side<0?13:7):0);
    const stepX=-11+side*9+Math.sin(phase)*21*g.run*dir+(m.air?side*7:0);
    const footX=footInReach(hipX,hipY,stepX,stepY,37.5);
    const footY=floorContact(root,footX,stepY,support);
    const [kneeX,kneeY]=flexJoint(hipX,hipY,footX,footY,18,20,-1);
    const hockX=kneeX+(footX-kneeX)*.65-2.5,hockY=kneeY+(footY-kneeY)*.65;
    muscle(c,hipX,hipY,kneeX,kneeY,7.4,4.3,side<0?'#824854':'#c55d4e',-2);
    muscle(c,kneeX,kneeY,hockX,hockY,4.8,3.3,side<0?'#5c5158':'#627381',1);
    muscle(c,hockX,hockY,footX,footY,3.3,2.4,'#d59763');
    c.save();c.translate(footX,footY);c.rotate(-swing*.17-support*Math.atan2(root[1],root[3]));c.scale(.83,1);
    shape(c,'M-6 -9 Q-3 -13 1 -10 L5 -5 Q15 -6 22 -1 Q15 1 7 0 L1 2 -6 1 -11 -2 -6 -3Z',side<0?'#4b5563':'#526f78');
    shape(c,'M11 -3 Q16 -3 21 -1 M-6 -2 L-9 -1',null,'#d9b78a',1.5);c.restore();
  }
}
function tentacles(c,m,g,torso) {
  // Six walking arms in two rows. The distinct front pair is reserved for
  // the blade and the lash, so neither weapon ever grows an extra appendage.
  for(let i=0;i<6;i++){
    const rear=i<3,s=[-1.55,-.1,1.45,-2.1,.35,2.15][i];
    const t=(g.phase/TAU+[.10,.42,.76,.58,.91,.23][i])%1,direction=m.backwards?-1:1;
    const plant=t<.62, swing=(t-.62)/.38;
    const stride=plant?26-50*t/.62:-24+50*swing;
    const tipX=s*17+direction*stride*g.run-g.b*s*4+(i===5?g.a*6:0);
    const tipY=(rear?-10:-4)-(plant?0:Math.sin(Math.PI*swing)*18*g.run)-(m.air?10+i:0);
    const [rootX,rootY]=socket(torso,s*5,-39);
    const arch=(s<0?-1:1)*(9+Math.abs(s)*3);
    c.beginPath();c.moveTo(rootX-6,rootY-4);
    c.bezierCurveTo(rootX+arch,rootY-9,tipX-arch*1.2,tipY-17,tipX-9,tipY-5);
    c.quadraticCurveTo(tipX-4,tipY,tipX+8,tipY-4);
    c.quadraticCurveTo(tipX+6,tipY+3,tipX-4,tipY+3);
    c.bezierCurveTo(tipX-23,tipY+4,rootX+arch*.7,rootY+11,rootX+4,rootY+9);
    c.closePath();c.fillStyle=['#655a8d','#766092','#8d70ab','#956cb4','#b184cb','#bc96d5'][i];c.fill();
    c.lineWidth=2.6;c.strokeStyle=INK;c.stroke();oval(c,tipX-4,tipY,3.5,1.4,'#efc2da');
    if(!rear)oval(c,tipX-9,tipY-2,2.4,1.25,'#e9bad4',.25);
  }
}
function chassisLegs(c,m,g,torso) {
  // Diagonal pairs move together beneath the shell. Opposite hips remain
  // visible through the gap between the near legs.
  for(const near of [false,true])for(const side of [-1,1]){
    const ph=g.phase+((side<0)===near?Math.PI:0);
    const [hipX,hipY]=socket(torso,side*(near?29:22),near?-38:-44);
    const stepX=side*((near?34:19)+g.b*4)+Math.sin(ph)*13*g.run*(m.backwards?-1:1);
    const footY=(near?-4:-9)-Math.max(0,Math.cos(ph))*(near?12:10)*g.run-(m.air?10:0);
    const footX=footInReach(hipX,hipY,stepX,footY-7,41.5);
    const [knee,ky]=flexJoint(hipX,hipY,footX,footY-7,22,20,-side);
    muscle(c,hipX,hipY,knee,ky,near?12:9,near?9:6,near?'#65785e':'#485b58');
    muscle(c,knee,ky,footX,footY-7,near?7:5,near?6:4,near?'#8a9d76':'#59695e');
    c.save();c.translate(knee,ky);
    if(!near)c.scale(.74,.74);
    shape(c,'M-11 -7 Q-7 -15 2 -13 Q12 -10 13 -1 L8 6 Q-4 10 -12 4Z',near?'#a4b777':'#758574');
    c.restore();
    c.save();c.translate(footX,footY);
    if(!near)c.scale(.74,.74);
    shape(c,'M-13 -12 Q-8 -16 1 -13 L9 -8 Q18 -7 21 -2 L20 2 -13 2 Q-21 0 -18 -5Z',near?'#849778':'#55685f');
    shape(c,'M3 1 Q5 -5 8 -5 L12 1Z M11 1 Q13 -5 16 -4 L20 1Z',near?'#d5ca93':'#849485',INK,1.25);c.restore();
  }
}
function hareLegs(c,m,g,torso,root) {
  for(const side of [-1,1]) {
    const u=(g.step+(side<0?.09:0))%1;
    const air=(u>.45?Math.sin((u-.45)/.55*Math.PI):0)*g.run;
    const travel=u<.45 ? 17-38*u/.45 : -21+38*(u-.45)/.55;
    const sideX=side*9, dir=m.backwards?-1:1;
    const [hipX,hipY]=socket(torso,-27+sideX*.5,-44);
    const stepX=sideX-19+dir*travel*g.run-(m.air?9:0);
    const support=m.air?0:Math.max(0,1-air*4);
    const stepY=-6.3-air*23-(m.air?(side<0?14:10):0);
    const ankleX=footInReach(hipX,hipY,stepX,stepY,43.5);
    const ankleY=floorContact(root,ankleX,stepY,support);
    const [kneeX,kneeY]=flexJoint(hipX,hipY,ankleX,ankleY,21,23,-1);
    muscle(c,hipX,hipY,kneeX,kneeY,side<0?11:14,8,side<0?'#387f83':'#68c8b4',-6);
    if(side>0){
      c.save();c.translate(hipX,hipY);c.rotate(Math.atan2(kneeY-hipY,kneeX-hipX));
      shape(c,'M0 -8 Q9 -11 16 -7 L19 -5 Q11 -8 3 -5Z','#b1e3c8',null);c.restore();
    }
    muscle(c,kneeX,kneeY,ankleX,ankleY,7,4,side<0?'#435b6a':'#466879',3);
    c.save();c.translate(ankleX,ankleY);c.rotate(air*.19-support*Math.atan2(root[1],root[3]));c.scale(.73,1);
    shape(c,'M-7 -9 Q-3 -14 3 -11 L6 -5 4 -2 -6 -3Z',side<0?'#558787':'#7fb8ad',INK,1.6);
    shape(c,'M-5 -9 L3 -10 9 -3 28 -2 40 2 41 4 32 5 1 5 -7 2Z',side<0?'#61a99f':'#a3d9c5');
    shape(c,'M5 1 L30 1 36 3 8 3Z','#edf2d4',null);c.restore();
  }
}
function zip(c,m,g,w) {
  // A narrow, forward-pitched body counterbalances an express bag and long tail.
  c.save();c.translate(-20,-53);c.rotate(.08*Math.sin(g.phase)*g.run-.18*g.a);
  shape(c,'M4 -9 Q-8 -13 -22 -7 Q-36 -4 -50 -10 Q-46 -3 -34 0 Q-46 4 -56 1 Q-51 10 -37 8 L-49 14 Q-24 18 4 3Z','#924956');
  shape(c,'M-33 6 L-17 0 3 -2 -7 5Z','#e27e64',null);c.restore();
  shape(c,'M-25 -79 Q-30 -65 -23 -48 Q-19 -40 -11 -40 Q-1 -40 6 -52 Q18 -67 22 -82 Q26 -96 12 -100 Q-7 -102 -25 -79Z','#df5d4f');
  shape(c,'M-26 -70 L-18 -63 -8 -71 -7 -80 4 -80 9 -73 -2 -51 -12 -43 -24 -49Z','#a2464b',null);
  shape(c,'M8 -92 L16 -94 20 -85 12 -74 1 -76Z','#f0c49b',null);
  shape(c,'M-15 -47 L-1 -48 5 -58 -7 -60 -20 -55Z',SUIT);
  shape(c,'M6 -96 L12 -91 -16 -54 -22 -57Z','#f0b766',INK,1.6);
  c.save();c.translate(-26,-58);c.rotate(.06*Math.sin(g.phase)*g.run-g.a*.14);
  shape(c,'M-15 -11 L1 -18 12 -14 15 6 7 14 -11 17 -16 11Z','#395c69');
  shape(c,'M-16 -10 L3 -17 12 -13 10 -2 -10 2Z','#839c94');
  shape(c,'M-7 -6 L1 -8 2 -2 -6 0Z','#f9be6f',null);c.restore();
  const lookUp=Math.max(0,Math.min(1,(-w.angle-.22)/1.04));
  c.save();c.translate(12-lookUp*8,-99-lookUp*2);c.rotate(-.08-g.attack*.12-g.a*.15-lookUp*.10);
  shape(c,'M-18 0 Q-26 -1 -33 -10 L-24 -11 Q-35 -13 -43 -21 Q-34 -19 -24 -22 Q-31 -26 -36 -35 Q-24 -35 -12 -30 L-20 -44 Q-8 -42 2 -36 Q18 -38 25 -24 Q32 -12 22 -3 Q7 8 -8 5Z','#ec6254');
  shape(c,'M-20 -18 L-8 -17 -13 -25 Q6 -29 23 -22 L22 -9 5 1 -11 1Z','#f5dcb6',null);
  eyes(c,8,-18,m,0);
  shape(c,'M16 -10 Q25 -13 46 -16 Q41 -7 24 0 Q19 2 15 -2Z','#efa64d');
  shape(c,'M18 -7 Q26 -5 41 -12',null,INK,1.6);
  shape(c,'M-11 -5 Q-7 -1 2 -1',null,'#ad715d',1.4);c.restore();
  // The far hand normally steadies the fore-end. It releases for a throw or
  // to signal the stampede, then meets the same moving surface again.
  const [foreX,foreY]=toolPoint(w,15,4);
  const hx=foreX*(1-g.a-g.b)-32*g.a+36*g.b,hy=foreY*(1-g.a-g.b)-96*g.a-88*g.b;
  gripArm(c,3,-82,hx,hy,20,21,1,'#bf5046','#d99469',6.6);
  c.save();c.translate(hx,hy);c.rotate(w.angle*(1-g.a-g.b)-.4*g.a);
  if(g.a>.14){
    shape(c,'M-7 -14 Q-4 -17 -1 -14 L4 2 0 6 -4 3Z','#fa9559');
    shape(c,'M1 -13 L6 -15 10 2 6 6Z','#eb7454');
    shape(c,'M-4 -15 Q-8 -20 -4 -22',null,'#fff0b2',1.7);
  }
  shape(c,'M-4 0 Q-2 -4 1 -3 L3 0 6 -3 Q9 -2 6 2 L2 5 Q-2 6 -4 3Z','#e6ab78',INK,1.7);
  c.restore();
}
function inky(c,m,g) {
  // The blade-shaped mantle *is* the torso. The face sits at its low forward tip.
  c.save();c.translate(g.a*7-g.b*4,-3+g.b*4);c.rotate(-g.attack*.09);
  shape(c,'M-50 -103 Q-34 -109 -15 -98 C1 -91 9 -78 19 -73 Q34 -65 29 -49 Q23 -35 4 -34 Q-20 -30 -32 -50 Q-38 -62 -38 -76 Q-39 -94 -50 -103Z','#9a78bc');
  shape(c,'M-46 -103 Q-26 -94 -16 -76 L-7 -65 -23 -71 Q-32 -75 -38 -84Z','#cca3de',null);
  shape(c,'M-38 -75 Q-22 -61 -6 -63 Q9 -66 19 -69 L30 -59 27 -51 Q14 -46 1 -45 Q-24 -42 -35 -54Z','#56466c');
  shape(c,'M-17 -58 Q2 -56 19 -65 L24 -60 19 -55 -8 -51Z','#ece0dd',null);
  eyes(c,11,-56,m,1,'#e0f8cb');
  shape(c,'M-23 -72 Q-16 -70 -11 -71 M-25 -77 Q-20 -75 -16 -76',null,'#745786',1.6);
  shape(c,'M-29 -46 Q-16 -40 -1 -44 Q15 -46 28 -53 Q31 -40 18 -33 L9 -31 Q9 -36 2 -35 Q-6 -33 -13 -28 Q-14 -35 -19 -34 L-29 -29 Q-26 -38 -29 -46Z','#735982');
  shape(c,'M-36 -86 L-30 -88 -11 -63 -15 -61Z','#d8ae70',INK,1.5);c.restore();
  // A hooked guard limb signals snatch and folds across the mantle on cloak.
  const ex=-23+g.a*54+g.b*20,ey=-34-g.a*21-g.b*35;
  c.beginPath();c.moveTo(-3,-50);
  c.bezierCurveTo(-19,-46,-31,-20,ex-4,ey+3);
  c.quadraticCurveTo(ex+5,ey+5,ex+6,ey-4);
  c.quadraticCurveTo(ex+3,ey,ex-2,ey-1);
  c.bezierCurveTo(-26,-19,-15,-44,0,-40);
  c.closePath();c.fillStyle='#a781c1';c.fill();c.lineWidth=2.2;c.strokeStyle=INK;c.stroke();
  oval(c,ex-2,ey+1,2.8,1.2,'#edd3e7');
}
function chomp(c,m,g) {
  // Shell, cheek and rear stabiliser form a low, asymmetric siege carriage.
  shape(c,'M-56 -52 L-71 -46 -81 -45 -70 -54 -78 -56 -58 -68Z','#698779');
  shape(c,'M-55 -31 Q-69 -43 -65 -67 Q-63 -88 -47 -99 Q-43 -109 -34 -105 C-13 -112 4 -107 19 -93 Q37 -77 36 -57 Q36 -37 13 -28 Q-22 -15 -55 -31Z','#536f61');
  shape(c,'M-63 -68 Q-60 -88 -44 -96 L-27 -97 -20 -83 -34 -68 -59 -63Z','#a4c36d');
  shape(c,'M-23 -100 Q0 -102 15 -89 L18 -79 3 -69 -16 -79Z','#bec383');
  shape(c,'M-62 -58 L-37 -64 -24 -53 -27 -39 -50 -36Z','#788f64');
  shape(c,'M-30 -68 L-18 -78 -1 -65 -5 -48 -23 -48Z','#98a16a');
  shape(c,'M-58 -87 L-43 -98 -34 -99 -49 -92Z','#d6d396',null);
  shape(c,'M-62 -38 Q-39 -34 -12 -40 L22 -53 36 -48 27 -36 Q-9 -19 -44 -25 L-59 -28Z','#546475');
  shape(c,'M-52 -33 L-35 -32 M-22 -33 L-11 -36',null,'#a3b2a4',2);
  c.save();c.translate(32+g.a*14,-52+g.b*6);c.rotate(-.06-g.a*.17);
  shape(c,'M-22 -18 Q-18 -33 1 -30 Q13 -28 18 -19 Q21 -15 28 -17 Q39 -18 43 -10 Q46 -2 35 3 Q21 10 2 9 Q-15 12 -24 3 Q-28 -6 -22 -18Z','#a5b373');
  shape(c,'M-6 -23 L10 -24 21 -18 7 -15 -7 -16Z','#778856',null);
  eyes(c,6,-15,m,2,'#fff1a7');
  oval(c,32,-11,2.2,1.4,'#576346',-.24);
  shape(c,'M17 -11 L35 -11 38 -7 18 -2Z','#d3cb8f',null);
  c.save();c.translate(-10,3);c.rotate(.12+g.a*.59);
  shape(c,'M-8 -4 Q13 0 48 -7 Q45 5 31 10 Q12 17 -4 10 Q-12 8 -11 3Z','#c3ae76');
  shape(c,'M28 -2 L32 -10 36 -5Z M8 1 L12 -5 15 0Z','#f3e1ab',INK,1.4);c.restore();c.restore();
  c.save();c.translate(-44,-77);c.rotate(-.12-g.attack*.14+g.b*.21);
  shape(c,'M-18 -19 L-11 -23 3 -21 12 -14 11 7 -2 13 -14 9Z','#516575');
  shape(c,'M-13 -18 L-7 -20 2 -18 6 -13 -10 -12Z','#bb9361');
  shape(c,'M-16 -8 L1 -7 M-13 -2 L3 -1',null,'#293b49',2.7);c.restore();
  if(g.b||m.explode)chrome(c,-4,-58,5,'#ffe39a');
}
function skip(c,m,g,w) {
  // Long spine and ears trail a small forward head. The folded haunches supply the mass.
  c.save();c.translate(g.a*5,0);c.rotate(-.045-g.a*.055);
  // The far elbow folds under the chest. The wrist follows the lower hem,
  // well below the forward hand and its trigger.
  const pump=Math.sin(g.phase-.4)*g.run*(m.backwards?-1:1)*(1-Math.max(g.a,g.b));
  const ex=6-5*pump-5*g.a-2*g.b,ey=-45-2*pump-3*g.a-5*g.b-(m.air?2:0);
  gripArm(c,11,-67,ex,ey,12,14,-1,'#3d797f','#579e99',5.3);
  c.save();c.translate(ex,ey);c.rotate(.35+.16*pump);
  shape(c,'M-5 0 Q-6 -4 -3 -5 L1 -4 3 -6 Q6 -6 7 -3 Q8 -1 4 1 L1 3 -3 3Z','#82b5a7',INK,1.7);
  shape(c,'M0 -2 L4 -3',null,'#548780',1.2);c.restore();
  shape(c,'M-27 -52 Q-36 -47 -47 -51 Q-44 -56 -39 -58 Q-46 -58 -49 -62 Q-39 -71 -24 -65Z','#c6ddd0');
  shape(c,'M-37 -54 Q-38 -68 -17 -77 Q6 -88 17 -91 Q31 -96 32 -85 Q33 -71 9 -58 Q-7 -50 -20 -43 Q-35 -41 -37 -54Z','#55bdb2');
  shape(c,'M-32 -63 Q-17 -76 10 -81 L21 -80 -1 -72 -20 -59Z','#8ed9c5',null);
  shape(c,'M-9 -55 Q6 -61 20 -76 L31 -79 24 -65 9 -52 -8 -46 -18 -47Z','#395968');
  shape(c,'M0 -73 L10 -80 19 -79 8 -69Z','#d6eece',null);
  c.restore();
  const lookUp=Math.max(0,Math.min(1,(-w.angle-.18)/1.12));
  c.save();c.translate(24+g.a*7-lookUp*9,-88-lookUp*3);c.rotate(-g.a*.19+g.b*.16-lookUp*.13);
  c.save();c.translate(-11,-12);c.rotate(-.20-g.run*.18+Math.cos(g.phase)*g.run*.12);
  shape(c,'M3 4 Q-13 -2 -36 -17 Q-53 -29 -50 -38 Q-43 -40 -30 -32 Q-9 -20 4 -4Z','#399894');
  shape(c,'M-3 -3 Q-27 -18 -44 -31 Q-33 -28 -13 -17Z','#cb9d96',null);c.restore();
  c.save();c.translate(0,-16);c.rotate(-.14-g.run*.18+Math.sin(g.phase)*g.run*.12);
  shape(c,'M0 5 Q-15 -1 -31 -22 Q-45 -43 -44 -50 Q-35 -53 -24 -40 Q-2 -18 4 -2Z','#6acbb9');
  shape(c,'M-5 -6 Q-24 -24 -37 -43 Q-28 -38 -18 -26Z','#e8ac98',null);c.restore();
  shape(c,'M-17 -1 L-24 -7 Q-16 -11 -17 -18 Q-17 -30 -3 -31 Q11 -32 16 -21 Q18 -17 18 -13 Q25 -12 30 -7 Q35 -2 28 2 Q14 10 -2 6 Q-12 5 -17 -1Z','#69c6b6');
  shape(c,'M-18 -18 L-4 -23 15 -21 19 -16 8 -11 -14 -10Z','#395765');
  eyes(c,2,-16,m,3,'#ccf8dc');
  shape(c,'M5 -4 L21 -7 29 -5 21 1 4 4Z','#e3e7d0',null);
  shape(c,'M25 -9 Q31 -10 32 -6 L29 -3 26 -4Z',INK,null);
  shape(c,m.recoil>.5?'M11 1 Q16 -1 21 0':'M10 1 Q16 4 22 0',null,'#41675f',1.4);c.restore();
}
function nacelle(c,x,y,rot,front,thrust) {
  c.save();c.translate(x,y);c.rotate(rot);
  c.save();c.translate(0,0);c.scale(1,thrust);
  shape(c,'M-9 0 Q-9 8 -6 15 L-4 12 0 25 5 13 8 15 9 1Z','#62c8cf',null);
  shape(c,'M-5 1 L0 16 4 3Z','#e9f8cf',null);c.restore();
  shape(c,'M-14 -41 Q-13 -54 -4 -56 Q8 -60 12 -49 Q17 -34 14 -20 L12 -6 Q11 3 -4 3 Q-16 2 -16 -11 Q-18 -26 -14 -41Z',front?'#de9d3c':'#956f43');
  shape(c,'M-9 -47 L-3 -51 3 -51 6 -44 3 -28 -8 -25Z',front?'#ffd66b':'#c6a15b',null);
  shape(c,'M-16 -13 L12 -19 11 -4 6 1 -10 2 -15 -3Z','#4d606c');
  shape(c,'M-10 -3 L7 -6 6 -1 -9 1Z','#a0e5d7',null);c.restore();
}
function wick(c,m,g) {
  // The pilot hangs in a little vector-thrust sled. Exhaust is the ground contact.
  const beat=Math.sin(m.time*12), bank=.11*g.run+.2*g.b;
  nacelle(c,19,-28,-.24-bank,false,.65+.18*beat+.2*g.run);
  shape(c,'M-33 -55 Q-12 -50 12 -58 L24 -67 28 -60 18 -49 Q-3 -39 -32 -45Z','#83949b');
  shape(c,'M-40 -72 L-26 -84 2 -86 18 -75 16 -44 -2 -33 -23 -35 -37 -48Z','#495966');
  shape(c,'M-32 -69 Q-18 -82 3 -79 Q16 -79 17 -68 Q15 -55 2 -48 Q-11 -38 -22 -42 Q-37 -48 -32 -69Z','#dba348');
  shape(c,'M-29 -60 L-14 -58 -3 -47 -15 -43 -29 -46Z','#efbd56',null);
  shape(c,'M-24 -40 L1 -43 13 -51 20 -49 15 -39 -7 -30 -22 -31Z','#78868a');
  c.save();c.translate(-2,-86);c.rotate(-g.attack*.1+bank);
  // The comet trail streams horizontally from the helmet even when hovering still.
  c.save();c.rotate(.07*beat-.14*g.run);
  shape(c,'M-8 -18 Q-26 -35 -40 -32 L-58 -39 -49 -25 -66 -26 Q-58 -10 -39 -7 L-48 -4 Q-31 5 -9 -3Z','#df813d');
  shape(c,'M-12 -16 L-44 -25 -33 -14 -43 -14 Q-28 -4 -12 -6Z','#ffd462',null);c.restore();
  shape(c,'M-22 -13 Q-24 -32 -5 -37 Q1 -38 1 -45 L7 -37 Q27 -31 25 -14 Q25 -2 9 5 Q-10 11 -19 -2Z','#efb84b');
  shape(c,'M-18 -17 Q-13 -25 -2 -25 Q12 -25 22 -20 Q28 -17 24 -11 Q19 -3 7 -4 L-10 -7 Q-17 -9 -18 -17Z','#374b5a');
  shape(c,'M-11 -16 Q-8 -21 0 -21 Q10 -21 17 -17 Q18 -12 9 -10 L-3 -12Z','#9ae8d4',null);
  c.save();c.translate(0,-15);c.scale(1,m.blink<.3?.22:1-m.recoil*.25);
  shape(c,'M-8 -2 Q-7 -5 -4 -4 L-1 0 Q-3 2 -5 1Z M6 -3 Q11 -4 13 -6 Q12 0 8 1 Q6 1 6 -3Z','#254854',null);c.restore();
  shape(c,'M-18 -4 L-6 -2 6 0 16 -4 13 4 -1 8 -15 5Z','#bc8d4c');c.restore();
  const tilt=.1+bank+g.a*.17+g.attack*.08;
  nacelle(c,-33,-29,tilt,true,.89+.13*beat+.25*g.run+(m.flying?.30:0));
  const throttleX=-12+g.b*4,throttleY=-63+bank*12;
  shape(c,'M-18 -47 Q-20 -52 -15 -59 L-11 -59 -12 -51 -7 -48Z','#6f828c',INK,1.8);
  const handX=throttleX+(-9-throttleX)*g.a,handY=throttleY+(-52-throttleY)*g.a;
  gripArm(c,-15,-75,handX,handY,12,14,1,'#bd9244','#d8ad63',5.3);
  c.save();c.translate(handX,handY);
  if(g.a>.16){
    shape(c,'M-9 0 L-6 -7 4 -8 10 -2 8 3 -8 4Z','#a67542');
    oval(c,0,-4,2.4,2,'#ffde66');
  }else{
    shape(c,'M-3 0 Q-4 -4 -1 -6 L3 -6 Q5 -5 4 -2 L2 4Z','#3b525b',INK,1.6);
  }
  shape(c,'M-5 -1 Q-4 -4 -1 -3 L2 -1 4 -2 Q5 2 2 4 L-3 4Z','#e4c179',INK,1.5);
  c.restore();
}
function medWing(c,side,m,g) {
  c.save();c.translate(-4,-73);c.scale(side,1);
  c.rotate(-g.beat*(m.air?.21:.075)-g.a*.30+g.b*.32+(side>0?-.10:.03)+g.attack*(side<0?-.10:.12));
  // Arched spars divide large, readable membrane cells. The tips narrow below the elbow.
  shape(c,'M-2 4 Q8 -19 25 -40 Q41 -60 57 -57 L64 -54 Q75 -48 78 -34 L91 -5 Q81 -14 70 -11 Q63 -9 65 -1 Q54 -11 45 -7 Q39 -3 41 9 Q30 1 23 9 L14 21 0 16Z',side<0?'#916577':'#c78786');
  shape(c,'M5 4 Q23 -26 42 -41 Q31 -18 25 -8 L16 6Z',side<0?'#b37e87':'#e0a098',null);
  shape(c,'M43 -41 Q60 -43 69 -18 Q54 -27 48 -15Z',side<0?'#a97582':'#de9b96',null);
  shape(c,'M1 9 Q14 -18 30 -34 Q47 -52 59 -52 Q72 -46 86 -14 M44 -44 Q39 -25 40 -6 M57 -51 Q68 -37 70 -17',null,'#674d62',2.8);
  shape(c,'M0 9 Q17 -27 43 -49 L55 -55',null,'#ebbaa6',2.3);c.restore();
}
function piper(c,m,g) {
  c.save();c.transform(...g.harness);
  medWing(c,1,m,g);medWing(c,-1,m,g);
  // A slim hanging keel with a split tail replaces the grounded infantry stance.
  // The short tail membrane spans the hips. Both feet fold in alongside it,
  // with just their curled toes visible below the jacket.
  shape(c,'M-12 -53 Q-14 -44 -18 -35 Q-10 -38 -4 -29 Q1 -36 7 -33 L11 -45 4 -53Z','#9e7081');
  for(const side of [-1,1]){
    c.save();c.translate(side*6,-46+(side>0?2:0));c.scale(side,1);
    c.rotate(.12+g.run*.15+(m.air?.12:0));
    shape(c,'M-3 -2 Q3 -6 7 -2 L10 4 Q9 8 4 9 L0 8 Q3 6 4 4 L0 3Z',side<0?'#b08486':'#cf9a91',INK,1.8);
    shape(c,'M4 6 Q8 5 9 3 Q11 6 7 10 Q4 12 2 10 Q6 9 6 7Z','#ebc3a7',INK,1.2);c.restore();
  }
  shape(c,'M-15 -74 Q-18 -56 -9 -43 L0 -34 11 -45 17 -66 11 -81 -3 -84Z','#526973');
  shape(c,'M-14 -72 L0 -77 13 -71 8 -54 -2 -46 -10 -57Z','#e8b69b');
  shape(c,'M-15 -65 Q-8 -57 6 -57 L9 -53 Q-6 -52 -15 -61Z','#705b67',INK,1.5);
  shape(c,'M-7 -64 L-3 -65 -3 -70 2 -70 2 -66 7 -66 7 -61 2 -61 1 -56 -3 -56 -3 -61 -7 -60Z','#f1f5df',null);
  c.translate(2,-79);c.rotate(-.035-g.beat*.023+g.b*.07);c.translate(0,-6);
  shape(c,'M-17 -3 Q-33 -14 -32 -39 Q-15 -36 -9 -21 Q-2 -24 7 -23 Q14 -38 28 -43 Q32 -26 20 -11 Q25 -5 19 2 Q13 10 4 11 Q-10 11 -17 -3Z','#d99d8d');
  shape(c,'M-27 -32 Q-22 -30 -15 -22 L-16 -15Z M15 -19 Q20 -31 25 -35 L21 -22Z','#986d80',null);
  eyes(c,-1,-11,m,5,'#e9f9d9');
  shape(c,'M-13 -2 Q-11 -8 -5 -7 L2 -4 Q9 -9 15 -5 Q17 0 11 4 Q2 11 -9 5Z','#edd1b5',null);
  shape(c,'M-5 -5 Q0 -9 6 -5 Q5 -2 2 -1Z',INK,null);
  shape(c,'M2 0 Q4 4 9 1',null,'#875f68',1.4);c.restore();
}
const drawBody=[zip,inky,chomp,skip,wick,piper];
function gripArm(c,sx,sy,tx,ty,upper,lower,bend,upperColor,lowerColor,width) {
  const [ex,ey]=flexJoint(sx,sy,tx,ty,upper,lower,bend);
  muscle(c,sx,sy,ex,ey,width,width*.67,upperColor,2);
  muscle(c,ex,ey,tx,ty,width*.73,width*.60,lowerColor,-1);
}
function drawWeapon(c,m,g,id,weapon) {
  const {x,y,angle,joint}=weapon,[sx,sy]=joint;
  const [hx,hy]=toolPoint(weapon,id===5?-.5:5,id===5?1:6);
  switch(id){
    case 0:gripArm(c,sx,sy,hx,hy,14,15,1,'#bd5048','#e6ac7c',6.8);break;
    case 1:
      c.beginPath();c.moveTo(sx-4,sy-7);
      c.bezierCurveTo(sx+14,sy-3,x-13,y+13,x+4,y+3);
      c.quadraticCurveTo(x+7,y+5,x+5,y+9);
      c.bezierCurveTo(x-10,y+19,sx+10,sy+10,sx-2,sy+3);
      c.closePath();c.fillStyle='#b38ac8';c.fill();c.strokeStyle=INK;c.lineWidth=2.5;c.stroke();
      break;
    case 2:{
      const [cradleX,cradleY]=toolPoint(weapon,-12,9);
      muscle(c,sx,sy,-4,-85,9,8,'#62726e');
      muscle(c,-16,-64,cradleX,cradleY,5.2,3.8,'#adb3a3');
      chrome(c,-16,-64,5,'#aba478');chrome(c,-4,-85,10,'#899781');
      break;
    }
    case 3:gripArm(c,sx,sy,hx,hy,12,14,1,'#468f90','#b3d6c2',6);break;
    case 4:
      gripArm(c,sx,sy,hx,hy,12,14,1,'#b99752','#677f85',6);
      chrome(c,sx,sy,5.3,'#d1ba72');break;
    case 5:
      // The emitter swivels from the field harness at the sternum.
      muscle(c,sx,sy,x,y,6.5,5,'#69818a');
      chrome(c,sx,sy,5.5,'#bcb4a2');break;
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
  switch(id){
    case 0:
      shape(c,'M1 3 Q0 -1 4 -1 L9 1 13 1 Q15 3 12 5 L8 5 10 8 8 12 4 11 1 8Z','#e0a773',INK,1.6);
      shape(c,'M5 6 L9 7 M4 9 L8 10',null,'#92664e',1.1);
      if(g.a<.12&&g.b<.12)shape(c,'M11 4 Q11 -1 14 0 L15 3 16 0 Q19 0 19 2 L18 6 13 7Z','#eabe89',INK,1.4);
      break;
    case 1:
      shape(c,'M-5 7 Q-5 3 0 2 L5 -1 Q11 -1 10 4 Q9 8 3 9 Q10 6 7 3 L2 6 Q0 11 -4 10Z','#d1a8d8',INK,1.6);
      oval(c,0,6,2,1.4,'#f0d5e1',-.45);break;
    case 2:
      chrome(c,-17,3,6.5,'#ceb276');
      shape(c,'M-20 3 L-14 3',null,'#796745',1.6);break;
    case 3:
      shape(c,'M1 2 Q4 -2 7 1 L12 0 Q15 1 12 4 L8 5 9 8 7 11 3 10 0 6Z','#b1d7c4',INK,1.5);
      shape(c,'M5 7 L8 7',null,'#568983',1.1);break;
    case 4:
      shape(c,'M-4 2 Q0 -1 4 0 L10 2 10 6 5 10 -1 8Z','#dfb468',INK,1.6);
      shape(c,'M1 4 L7 5 M1 7 L6 8',null,'#8a704c',1.2);break;
    case 5:
      shape(c,'M-6 -5 Q-1 -8 4 -5 L6 0 2 5 -5 4 -8 0Z','#839e9c',INK,1.8);
      oval(c,-1,-.5,2,2,'#b1e9d0');break;
  }
  if(m.firing && (id===0||id===2||id===3)){
    c.translate(...weapon.tip);
    const down=Math.max(0,Math.min(1,(Math.sin(weapon.shotAngle)-.45)/.40));
    c.scale(1-down*.55,1-down*.16);
    shape(c,'M0 -3 L8 -8 6 -3 20 -1 6 4 10 9 0 5Z',id===3?'#c3fff3':'#ffdd93',null);
  }
  c.restore();
}
export function drawToonHero(c,id,pose) {
  const {m,g,torso,root,weapon}=pose;
  if(id===0)courierLegs(c,m,g,torso,root);
  if(id===1)tentacles(c,m,g,torso);
  if(id===2)chassisLegs(c,m,g,torso);
  if(id===3)hareLegs(c,m,g,torso,root);
  c.save();c.transform(...torso);
  drawBody[id](c,m,g,weapon);
  // The trigger wrist is on the near side. Keep its depth stable as the
  // runner's torso tips beneath the aim line.
  drawWeapon(c,m,g,id,weapon);
  c.restore();
}
