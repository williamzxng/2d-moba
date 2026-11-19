import {heroPose} from './weapon-motion.js';
import {HEROES,WEAPON_POSES,skillStats,clamp} from './data.js';
import {terrainHit,obstacleAhead} from './collision.js';
const middle=e=>({x:e.x,y:e.y-e.h*.55});
export function ray(g,e,aim,range,width=22,friendly=false,origin=null){const o=origin||middle(e),angle=Math.atan2(aim.y-o.y,aim.x-o.x);let end={x:o.x+Math.cos(angle)*range,y:o.y+Math.sin(angle)*range};const wall=terrainHit(o.x,o.y,end.x,end.y);if(wall)end=wall;const length=Math.hypot(end.x-o.x,end.y-o.y),dx=Math.cos(angle),dy=Math.sin(angle);let hit=null,best=length;
 for(const t of g.entities){if(!t.alive||t===e)continue;if(friendly?(t.team!==e.team||!['hero','droid'].includes(t.type)):(t.team===e.team||g.coreLocked(t)))continue;const cy=g.targetY(t,o.y),along=(t.x-o.x)*dx+(cy-o.y)*dy,across=Math.abs((t.x-o.x)*dy-(cy-o.y)*dx);if(along>=0&&along<=best&&across<width+t.r){hit=t;best=along;}}
 if(hit)end={x:o.x+dx*best,y:o.y+dy*best};return{origin:o,end,hit,angle};
}
export function primaryAttack(g,e){
 const d=HEROES[e.def],s=g.stats(e);
 const ranks=e.upgrades[2],pattern=ranks[3];
 // Direct callers (including bots) may supply a new aim immediately before firing.
 if(Math.abs(e.aim.x-e.x)>5)e.face=Math.sign(e.aim.x-e.x);
 const {origin,muzzle,shotAngle}=heroPose(e,g.time).weapon;
 const dx=Math.cos(shotAngle),dy=Math.sin(shotAngle);
 const nominal=WEAPON_POSES[e.def],spent=(muzzle.x-e.x-e.face*nominal.x)*dx+(muzzle.y-e.y+nominal.y)*dy;
 const remaining=Math.max(0,s.range-spent);
 if(d.id==='vex'&&e.cloak>0)s.damage*=1+skillStats(e,1).ambush;
 e.cloak=0;
 if(d.id==='vex'){
  g.fx('slash',origin.x,origin.y,e.team,.2,s.range,{face:e.face});
  for(const t of g.targets(e)){
   const structure=t.type==='core'||t.type==='turret';
   const contactX=structure?clamp(e.x,t.x-t.r,t.x+t.r):t.x;
   const cy=e.y-e.h*.5;
   if((t.x-e.x)*e.face>-(20+55*pattern) && Math.hypot(contactX-e.x,g.targetY(t,cy)-cy)<s.range &&
      !terrainHit(origin.x,origin.y,contactX,g.targetY(t,origin.y)))g.damage(t,s.damage,e,'primary');
  }
  return;
 }
 if(d.id==='mox'||d.id==='luma'){
  const friendly=d.id==='luma';
  const aim={x:muzzle.x+dx*remaining,y:muzzle.y+dy*remaining};
  // Trace the small grip-to-aperture section as well for point-blank contacts.
  const r=ray(g,e,aim,remaining+Math.hypot(muzzle.x-origin.x,muzzle.y-origin.y),friendly?30:14,friendly,origin);
  if(r.hit){
   if(friendly){
    const restored=Math.min(s.damage,r.hit.maxHp-r.hit.hp);
    r.hit.hp+=restored;r.hit.healed=.16;
    e.hp=Math.min(e.maxHp,e.hp+restored*.15*ranks[4]);
    if(ranks[5]&&r.hit.shield<45*ranks[5]){
     r.hit.shield=Math.min(45*ranks[5],r.hit.shield+6*ranks[5]);
     r.hit.shieldTime=Math.max(1.4,r.hit.shieldTime||0);
    }
   }
   else g.damage(r.hit,s.damage,e,'primary');
   if(pattern){
    const relay=g.entities.filter(t=>t!==e&&t!==r.hit&&t.alive&&
     (friendly?t.team===e.team&&['hero','droid'].includes(t.type)&&t.hp<t.maxHp:t.team!==e.team&&!g.coreLocked(t))&&
     Math.hypot(t.x-r.hit.x,t.y-r.hit.y)<120&&!terrainHit(r.hit.x,r.hit.y-r.hit.h*.5,t.x,t.y-t.h*.5))
     .sort((a,b)=>Math.abs(a.x-r.hit.x)-Math.abs(b.x-r.hit.x))[0];
    if(relay){
     if(friendly){relay.hp=Math.min(relay.maxHp,relay.hp+s.damage*.30*pattern);relay.healed=.16;}
     else g.damage(relay,s.damage*.25*pattern,e,'primary');
     g.fx(friendly?'healRay':'laser',r.end.x,r.end.y,e.team,.14,0,{end:{x:relay.x,y:relay.y-relay.h*.5},hit:true});
    }
   }
  }
  g.fx(friendly?'healRay':'laser',muzzle.x,muzzle.y,e.team,.14,0,{source:e,end:r.end,hit:!!r.hit});
  if(!friendly)e.laserTime=.15;
  return;
 }
 const projectile={
  life:remaining/d.shotSpeed,remaining,barrelStart:origin,r:d.id==='bront'?9:5,
  kind:d.id==='bront'?'rocket':d.id==='nova'?'water':'bullet',primary:true
 };
 g.projectile(e,muzzle.x,muzzle.y,shotAngle,d.shotSpeed,s.damage,{...projectile,extraHits:d.id==='rook'?pattern:0,flak:d.id==='bront'?pattern:0});
 if(d.id==='nova'&&pattern)for(const spread of [-.16,.16])
  g.projectile(e,muzzle.x,muzzle.y,shotAngle+spread,d.shotSpeed,s.damage*.18*pattern,{...projectile,r:3});
}

export function applySlow(target,duration,scale=.6) {
 if(duration<=0||target.safe>0||['turret','core'].includes(target.type))return;
 target.slowScale=target.slow>0?Math.min(target.slowScale??.6,scale):scale;
 target.slow=Math.max(target.slow||0,duration);
}
function grantShield(target,amount,duration=6){
 if(amount<=0)return;
 target.shield+=amount;target.shieldTime=Math.max(target.shieldTime||0,duration);
}
const movable=target=>!['turret','core','boss'].includes(target.type);
function blast(g,owner,x,y,radius,damage,{slow=0,launch=0,pull=0}={}){
 for(const target of g.entities){
  if(!target.alive||target.team===owner.team||Math.hypot(target.x-x,target.y-target.h*.5-y)>=radius+target.r)continue;
  g.damage(target,damage,owner);
  if(target.safe>0)continue;
  applySlow(target,slow);
  if(launch&&movable(target)){target.vy=-launch;target.vx=(Math.sign(target.x-x)||owner.face)*launch*.75;target.stun=Math.max(target.stun,.12);}
  if(pull&&movable(target))target.pull={x:target.x+(x-target.x)*pull,y:target.y,time:.16};
 }
}
function healCrew(g,bot,amount){
 for(const target of g.entities)if(target.alive&&target.team===bot.team&&['hero','droid'].includes(target.type)&&Math.hypot(target.x-bot.x,target.y-bot.y)<bot.radius&&!terrainHit(bot.x,bot.y-20,target.x,target.y-20)){
  target.hp=Math.min(target.maxHp,target.hp+amount);target.healed=.16;
 }
}

export function releaseSkill(g,e,slot,aim){
 const id=HEROES[e.def].id,c=skillStats(e,slot),o=middle(e),a=Math.atan2(aim.y-o.y,aim.x-o.x);e.cloak=0;
 if(id==='rook'&&slot===0){
  for(let index=0;index<c.count;index++){
   const n=index-(c.count-1)/2;
   g.projectile(e,o.x,o.y,a+e.face*(-.22+n*.14),c.speed+n*65,c.damage,{kind:'dynamite',life:1.45+n*.06,r:7,gravity:720,explode:c.radius,impact:true,slow:c.slow});
  }
 }
 if(id==='rook'&&slot===1){
  const bull=g.entity('bull',e.team,e.x+e.face*42,e.y,c.hp,57);
  Object.assign(bull,{owner:e,life:c.duration,h:94,power:c.damage/95,damage:c.damage,face:e.face,speed:c.speed,hit:new Set()});grantShield(e,c.shield);
 }
 if(id==='vex'&&slot===0){
  const r=ray(g,e,aim,c.range,c.width);
  if(r.hit){g.damage(r.hit,c.damage,e);applySlow(r.hit,c.slow);if(movable(r.hit)){r.hit.pull={x:e.x+e.face*65,y:e.y,time:.22};r.hit.stun=c.stun;}}
  g.fx('tongue',o.x,o.y,e.team,.28,c.range,{end:r.end,hit:!!r.hit});
 }
 if(id==='vex'&&slot===1){
  const decoy=g.entity('decoy',e.team,e.x,e.y,c.hp,24);
  Object.assign(decoy,{owner:e,def:e.def,face:e.face,aim:{...aim},h:e.h,life:c.duration,grounded:e.grounded,burst:c.burst});
  e.cloak=c.duration;g.fx('smoke',e.x,e.y-40,e.team,.6,65);
 }
 if(id==='bront'&&slot===0){
  let stolen=0,hit=false;
  for(const target of g.targets(e,c.range))if((target.x-e.x)*e.face>-30&&!terrainHit(o.x,o.y,target.x,g.targetY(target,o.y))){
   const before=target.hp;g.damage(target,c.damage,e);const dealt=Math.max(0,before-target.hp);stolen+=dealt;hit||=dealt>0;applySlow(target,c.slow);
  }
  e.hp=Math.min(e.maxHp,e.hp+Math.min(c.healCap,stolen*c.healRatio));if(hit)grantShield(e,c.shield);
  g.fx('bite',e.x+e.face*60,e.y-40,e.team,.4,85*c.range/155,{face:e.face});
 }
 if(id==='bront'&&slot===1){e.explodeCharge=c.charge;e.explodeStats=c;e.explodePower=c.damage/450;e.explodeArea=c.radius/220;grantShield(e,c.shield);}
 if(id==='nova'&&slot===0){
  e.dash=c.duration;e.dashDX=Math.cos(a);e.dashDY=Math.sin(a);e.safe=Math.max(e.safe,c.duration+.02);e.dashHits=new Set();e.dashPower=c.damage/160;e.dashDamage=c.damage;e.dashStun=c.stun;e.dashArea=c.radius/95;grantShield(e,c.shield);
 }
 if(id==='nova'&&slot===1){e.tornado=c.duration;e.tornadoPulse=0;e.tornadoStats=c;e.tornadoPower=c.damage/43;e.tornadoArea=c.radius/105;}
 if(id==='mox'&&slot===0){
  const old=g.entities.filter(target=>target.type==='mine'&&target.owner===e&&target.alive);
  while(old.length>=c.capacity)old.shift().alive=false;
  const mine=g.entity('mine',e.team,e.x,e.y,80,16);
  Object.assign(mine,{owner:e,life:24,h:20,arm:c.arm,power:c.damage/270,area:c.radius/150,damage:c.damage,radius:c.radius,trigger:c.trigger,slowDuration:c.slow});g.fx('deploy',mine.x,mine.y-10,e.team,.4,40);
 }
 if(id==='mox'&&slot===1){e.timewarp=c.duration;e.warpStats=c;e.warpArea=c.radius/190;}
 if(id==='luma'&&slot===0){
  for(const target of g.entities)if(target.type==='drone'&&target.owner===e)target.alive=false;
  for(let index=0;index<c.count;index++){
   const drone=g.entity('drone',e.team,e.x,e.y-55,100,13);
   Object.assign(drone,{owner:e,life:c.duration,h:22,index,count:c.count,power:c.damage/34,area:c.range/500,damage:c.damage,range:c.range,interval:c.interval,regen:c.regen,attackCD:index*.2});
  }
 }
 if(id==='luma'&&slot===1){
  const bot=g.entity('healbot',e.team,e.x+e.face*45,e.y,c.hp,24);
  Object.assign(bot,{owner:e,life:c.duration,h:52,power:c.heal/120,area:c.radius/205,radius:c.radius,healRate:c.heal,shieldRate:c.shieldRate,shieldCap:c.shieldCap});
  if(c.burstHeal)healCrew(g,bot,c.burstHeal);
  g.fx('deploy',bot.x,bot.y-25,e.team,.5,65);
 }
}
export function tickKit(g,e,dt,input){
 if(e.cloak>0){e.hp=Math.min(e.maxHp,e.hp+skillStats(e,1).regen*Math.min(dt,e.cloak));e.cloak=Math.max(0,e.cloak-dt);}
 e.laserTime=Math.max(0,(e.laserTime||0)-dt);
 if(e.explodeCharge>0){
  e.explodeCharge-=dt;
  if(e.explodeCharge<=0){
   const c=e.explodeStats||skillStats(e,1);
   blast(g,e,e.x,e.y-40,c.radius,c.damage,{launch:c.launch});e.hp=Math.max(1,e.hp-c.selfCost);
   g.fx('explosion',e.x,e.y-40,e.team,.65,c.radius*230/220);g.emit('blast',{x:e.x,y:e.y});
  }
 }
 if(e.tornado>0){
  e.tornado-=dt;e.tornadoPulse-=dt;
  if(e.tornadoPulse<=0){const c=e.tornadoStats||skillStats(e,1);e.tornadoPulse=.16;blast(g,e,e.x,e.y-40,c.radius,c.damage,{pull:c.pull});}
 }
 if(e.timewarp>0){
  const c=e.warpStats||skillStats(e,1);e.hp=Math.min(e.maxHp,e.hp+c.regen*Math.min(dt,e.timewarp));e.timewarp-=dt;
  for(const target of g.enemies(e,c.radius))applySlow(target,.2,c.slowScale);
 }
 if(e.def===4&&input.jump&&e.stun<=0){e.flying=!e.flying;e.jumpTime=.22;g.emitFrom(e.flying?'jump':'land',e);}
}
export function onGadgetDestroyed(g,e){
 if(e.type==='bull'&&!e.burstDone){
  e.burstDone=true;
  const {x,y}=middle(e);
  blast(g,e.owner,x,y,128,80);
  g.fx('explosion',x,y,e.team,.42,128);
  g.emit('blast',{x,y});
  return;
 }
 if(e.type!=='decoy'||e.burstDone||!e.owner?.alive||!e.burst)return;
 e.burstDone=true;blast(g,e.owner,e.x,e.y-40,120,e.burst);g.fx('explosion',e.x,e.y-40,e.team,.45,120);g.emit('blast',{x:e.x,y:e.y});
}
export function tickGadget(g,e,dt){
 e.life-=dt;if(e.life<=0||!e.owner.alive){e.alive=false;onGadgetDestroyed(g,e);return;}const o=middle(e);
 if(e.type==='bull'){
  e.vx=e.face*e.speed*(e.slow>0?(e.slowScale??.6):1);if(e.grounded&&obstacleAhead(e,e.face))e.vy=-620;g.physics(e,dt);
  for(const target of g.enemies(e,118))if(!e.hit.has(target.id)&&Math.abs(g.targetY(target,o.y)-o.y)<90){
   e.hit.add(target.id);g.damage(target,e.damage??95*e.power,e.owner);
   if(movable(target)){target.vx=e.face*680;target.vy=-180;target.stun=.35;target.pull={x:target.x+e.face*155,y:target.y-20,time:.22};}
  }
 }
 if(e.type==='decoy')g.physics(e,dt);
 if(e.type==='mine'){
  g.physics(e,dt);e.arm-=dt;
  if(e.arm<=0&&g.enemies(e,e.trigger??85).some(target=>target.type!=='creep'&&!terrainHit(e.x,e.y-10,target.x,g.targetY(target,e.y-10)))){
   blast(g,e.owner,e.x,e.y-20,e.radius??150*e.area,e.damage??270*e.power,{slow:e.slowDuration});
   g.fx('explosion',e.x,e.y-20,e.team,.55,e.radius??150*e.area);e.alive=false;g.emit('blast',{x:e.x,y:e.y});
  }
 }
 if(e.type==='drone'){
  const a=g.time*1.8+e.index*Math.PI*2/(e.count||3);e.x=e.owner.x+Math.cos(a)*67;e.y=e.owner.y-78+Math.sin(a)*23;e.face=e.owner.face;
  if(e.regen)e.owner.hp=Math.min(e.owner.maxHp,e.owner.hp+e.regen*dt);
  const range=e.range??500*e.area,target=g.targets(e,range).filter(target=>!terrainHit(e.x,e.y-10,target.x,g.targetY(target,e.y-10))).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];e.target=target;
  if(target&&e.attackCD<=0){e.attackCD=e.interval??.7;g.emitFrom('unitFire',e,{kind:'drone'});g.projectile(e.owner,e.x,e.y-10,Math.atan2(g.targetY(target,e.y-10)-(e.y-10),target.x-e.x),800,e.damage??34*e.power,{life:Math.max(.8,range/800+.1),r:5,kind:'star'});}
 }
 if(e.type==='healbot'){
  g.physics(e,dt);healCrew(g,e,(e.healRate??120*e.power)*dt);
  if(e.shieldRate)for(const target of g.entities)if(target.alive&&target.team===e.team&&['hero','droid'].includes(target.type)&&Math.hypot(target.x-e.x,target.y-e.y)<e.radius&&!terrainHit(e.x,e.y-20,target.x,target.y-20)){
   if(target.shield<e.shieldCap)target.shield=Math.min(e.shieldCap,target.shield+e.shieldRate*dt);
   target.shieldTime=Math.max(target.shieldTime||0,2);
  }
 }
}
