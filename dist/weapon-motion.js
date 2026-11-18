import {HEROES,clamp} from './data.js';
const TAU = Math.PI * 2;
function gait(m, kind) {
  const rates=[1.3,1.12,.96,1.18,1.0,1.05];
  const phase=m.phase*rates[kind], step=(phase/TAU)%1;
  const run=m.moving && !m.air ? m.pace : 0;
  let x=0, y=0, lean=0, squash=0;
  const breath=Math.sin(m.time*[3.1,2.1,1.65,2.7,4.2,2.8][kind]+kind);
  switch(kind) {
    case 0: y=14-Math.abs(Math.cos(phase))*4*run; lean=.12*run; break;
    case 1: x=(Math.sin(phase-.7)*7)*run; y=4+(Math.cos(phase)*3-2)*run; lean=.07*Math.cos(phase)*run; break;
    case 2: y=(Math.abs(Math.sin(phase))*4-1)*run; lean=Math.sin(phase)*.055*run; break;
    case 3: {
      const flight=step<.45 ? 0 : Math.sin(Math.PI*(step-.45)/.55);
      const compression=step<.45 ? Math.sin(Math.PI*step/.45) : 0;
      y=16+(compression*5-flight*20)*run; squash=(compression*.09-flight*.038)*run;
      lean=(compression*.15-flight*.12)*run;
      break;
    }
    case 4: y=-4-breath*(m.flying?3:1.5)-3*run; lean=.125*run; break;
    case 5: y=-3-3*run; lean=.09*run; break;
  }
  if (kind < 4) y+=breath*(1-run)*.8;
  if(m.backwards)lean-=run*[.19,.08,.03,.10,.22,.15][kind];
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
  if(m.recall){
    const brace=Math.min(1,m.recall*4);
    y+=brace*[4,4,6,7,-3,-6][kind];
    lean+=brace*[-.08,-.10,-.04,-.14,-.09,-.04][kind];
  }
  const g={phase,step,run,x,y,lean,squash,a,b,attack};
  if(kind===5){
    // A downstroke lifts the same shoulder cradle that carries the collar,
    // head and harness. A slight delay gives the suspended body some weight.
    const wingPhase=m.time*5.2+phase*.16;
    g.beat=Math.sin(wingPhase);
    const lift=Math.sin(wingPhase-.32);
    g.y+=lift*(m.air?3.8:2.7);
    const roll=.048*lift+run*.065-b*.14;
    g.harness=affine(roll,1,1,-4,-73+b*2);
    g.harness[4]+=4*g.harness[0]+73*g.harness[2];
    g.harness[5]+=4*g.harness[1]+73*g.harness[3];
  }
  return g;
}
// Local joint, weapon grip and barrel length for each hero. These points are in
// the same torso space as the field art, in units relative to the planted feet.
const MOUNTS = [
  {joint:[8,-80],grip:[19,-75],tip:[53,0],kick:7,carry:.14},
  {joint:[4,-44],grip:[21,-39],tip:[49,-37],kick:-6,carry:-.20},
  {joint:[-28,-76],grip:[-1,-86],tip:[50,-1],kick:10,carry:-.08},
  {joint:[13,-74],grip:[23,-68],tip:[46,0],kick:5,carry:-.22},
  {joint:[-2,-64],grip:[14,-66],tip:[34,-2],kick:2.5,carry:-.08},
  {joint:[7,-63],grip:[18,-63],tip:[31,-2],kick:1.5,carry:-.35}
];
function affine(angle,sx,sy,x=0,y=0) {
  const co=Math.cos(angle),si=Math.sin(angle);
  return [co*sx,si*sx,-si*sy,co*sy,x,y];
}
function compose(a,b) {
  return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],
    a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],
    a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
}
function project(matrix,x,y) {
  return {x:matrix[0]*x+matrix[2]*y+matrix[4],y:matrix[1]*x+matrix[3]*y+matrix[5]};
}
function unproject(matrix,x,y) {
  const dx=x-matrix[4],dy=y-matrix[5],det=matrix[0]*matrix[3]-matrix[1]*matrix[2];
  return {x:(dx*matrix[3]-dy*matrix[2])/det,y:(dy*matrix[0]-dx*matrix[1])/det};
}
function pulse(time,duration) {return Math.sin(Math.PI*clamp((time||0)/duration,0,1));}

export function heroPose(e,time=0,portrait=false) {
  const def=HEROES[e.def],face=e.face||1,speed=Math.abs(e.vx||0),air=e.grounded===false&&!portrait;
  const land=pulse(e.landTime,.24)*(e.landPower||0),takeoff=pulse(e.jumpTime,.22);
  const hit=pulse(e.hitTime,.25)*(e.hitPower||0), hitSide=(e.hitDir||1)*face;
  const recoil=pulse(e.attackAnim,.16), casting=(e.castTime||0)>0;
  const m={time,portrait,face,backwards:(e.vx||0)*face<0,phase:e.runPhase??time*10,
    pace:clamp(speed/def.speed,0,1),moving:speed>18&&!portrait,air,rising:(e.vy||0)<-80,
    flying:!!e.flying,land,hit,cast:casting?pulse(e.castTime,e.castDuration||.56):0,
    recall:portrait||e.attackAnim>.04?0:clamp((e.recall||0)/2.4,0,1),
    slot:e.castSlot,recoil,firing:(e.attackAnim||0)>.045,explode:e.explodeCharge||0,
    blink:Math.sin(time*.85+(e.id||0)*1.7)>.997?.16:1};
  const g=gait(m,e.def);
  const roll=portrait?0:(e.lean||0)*.48+hit*hitSide*.1;
  let root=affine(roll,1+land*.09-takeoff*.025,1-land*.10+takeoff*.04,hit*hitSide*5);
  if(!portrait&&e.dash>0)root=compose(root,affine(.12,1.1,.94));
  root=compose([face,0,0,1,0,0],root);
  const torso=affine(g.lean,1+g.squash,1-g.squash,g.x,g.y-40);
  torso[4]+=40*torso[2];torso[5]+=40*torso[3];
  const body=compose(root,torso),mount=MOUNTS[e.def];
  let joint=mount.joint,gripX=mount.grip[0],gripY=mount.grip[1]+(air?(m.rising?-2:2):0);
  // Piper's emitter shares the wing-driven ribcage frame used by the art.
  if(e.def===5){
    const socket=project(g.harness,...joint),swivel=project(g.harness,...mount.grip);
    joint=[socket.x,socket.y];gripX=swivel.x;gripY=swivel.y;
  }
  // Inside the character, use a short forward ray. It keeps the hand from
  // turning back through the arm whenever the cursor crosses the muzzle.
  const target=unproject(body,(e.aim?.x??e.x+face*150)-e.x,(e.aim?.y??e.y+gripY)-e.y);
  const dx=target.x-gripX,dy=target.y-gripY;
  const forward=Math.max(9,dx);
  const boreOffset=e.def===1?0:mount.tip[1];
  const aimAt=Math.atan2(dy,forward)-Math.asin(boreOffset/Math.hypot(forward,dy));
  const holster=Math.min(1,m.recall*3);
  const aim=portrait?mount.carry:aimAt*(1-holster)+mount.carry*holster;
  // The duelist's wrist carries a diagonal blade. Limit its follow-through
  // below the planted tentacles when the cursor sits underneath the character.
  const tilt=Math.atan2(body[1],face*body[0]);
  const angle=e.def===1?clamp(aim+(m.firing?-.95+recoil*1.75:-.14),-1.48-tilt,(air?1.30:1.05)-tilt):aim;
  const co=Math.cos(angle),si=Math.sin(angle),kick=mount.kick*recoil;
  const x=gripX-co*kick,y=gripY-si*kick;
  const tipX=x+co*mount.tip[0]-si*mount.tip[1],tipY=y+si*mount.tip[0]+co*mount.tip[1];
  const origin=project(body,x-si*boreOffset,y+co*boreOffset),muzzle=project(body,tipX,tipY);
  origin.x+=e.x;origin.y+=e.y;muzzle.x+=e.x;muzzle.y+=e.y;
  const shotAngle=Math.atan2(body[1]*co+body[3]*si,body[0]*co+body[2]*si);
  return {m,g,root,torso,weapon:{x,y,joint,angle,tip:mount.tip,origin,muzzle,shotAngle}};
}

