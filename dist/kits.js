import {heroPose} from './weapon-motion.js';
import {HEROES,WEAPON_POSES,clamp} from './data.js';
import {terrainHit,obstacleAhead} from './collision.js';
const middle=e=>({x:e.x,y:e.y-e.h*.55});
export function ray(g,e,aim,range,width=22,friendly=false,origin=null){const o=origin||middle(e),angle=Math.atan2(aim.y-o.y,aim.x-o.x);let end={x:o.x+Math.cos(angle)*range,y:o.y+Math.sin(angle)*range};const wall=terrainHit(o.x,o.y,end.x,end.y);if(wall)end=wall;const length=Math.hypot(end.x-o.x,end.y-o.y),dx=Math.cos(angle),dy=Math.sin(angle);let hit=null,best=length;
 for(const t of g.entities){if(!t.alive||t===e)continue;if(friendly?(t.team!==e.team||!['hero','droid'].includes(t.type)):(t.team===e.team||g.coreLocked(t)))continue;const cy=g.targetY(t,o.y),along=(t.x-o.x)*dx+(cy-o.y)*dy,across=Math.abs((t.x-o.x)*dy-(cy-o.y)*dx);if(along>=0&&along<=best&&across<width+t.r){hit=t;best=along;}}
 if(hit)end={x:o.x+dx*best,y:o.y+dy*best};return{origin:o,end,hit,angle};
}
export function primaryAttack(g,e){
 const d=HEROES[e.def],s=g.stats(e);
 // Direct callers (including bots) may supply a new aim immediately before firing.
 if(Math.abs(e.aim.x-e.x)>5)e.face=Math.sign(e.aim.x-e.x);
 const {origin,muzzle,shotAngle}=heroPose(e,g.time).weapon;
 const dx=Math.cos(shotAngle),dy=Math.sin(shotAngle);
 const nominal=WEAPON_POSES[e.def],spent=(muzzle.x-e.x-e.face*nominal.x)*dx+(muzzle.y-e.y+nominal.y)*dy;
 const remaining=Math.max(0,s.range-spent);
 e.cloak=0;
 if(d.id==='vex'){
  g.fx('slash',origin.x,origin.y,e.team,.2,s.range,{face:e.face});
  for(const t of g.targets(e)){
   const structure=t.type==='core'||t.type==='turret';
   const contactX=structure?clamp(e.x,t.x-t.r,t.x+t.r):t.x;
   const cy=e.y-e.h*.5;
   if((t.x-e.x)*e.face>-20 && Math.hypot(contactX-e.x,g.targetY(t,cy)-cy)<s.range &&
      !terrainHit(origin.x,origin.y,contactX,g.targetY(t,origin.y)))g.damage(t,s.damage,e,'primary');
  }
  return;
 }
 if(terrainHit(origin.x,origin.y,muzzle.x,muzzle.y))return;
 if(d.id==='mox'||d.id==='luma'){
  const friendly=d.id==='luma';
  const aim={x:muzzle.x+dx*remaining,y:muzzle.y+dy*remaining};
  // Trace the small grip-to-aperture section as well for point-blank contacts.
  const r=ray(g,e,aim,remaining+Math.hypot(muzzle.x-origin.x,muzzle.y-origin.y),friendly?30:14,friendly,origin);
  if(r.hit){
   if(friendly){r.hit.hp=Math.min(r.hit.maxHp,r.hit.hp+s.damage);r.hit.healed=.16;}
   else g.damage(r.hit,s.damage,e,'primary');
  }
  g.fx(friendly?'healRay':'laser',muzzle.x,muzzle.y,e.team,.14,0,{source:e,end:r.end,hit:!!r.hit});
  if(!friendly)e.laserTime=.15;
  return;
 }
 g.projectile(e,muzzle.x,muzzle.y,shotAngle,d.shotSpeed,s.damage,{
  life:remaining/d.shotSpeed,remaining,r:d.id==='bront'?9:5+e.upgrades[2][3]*2,
  kind:d.id==='bront'?'rocket':d.id==='nova'?'water':'bullet',primary:true
 });
}

export function releaseSkill(g,e,slot,aim){const id=HEROES[e.def].id,u=e.upgrades[slot],power=1+u[0]*.22,area=1+u[2]*.18,o=middle(e),a=Math.atan2(aim.y-o.y,aim.x-o.x);e.cloak=0;
 if(id==='rook'&&slot===0)for(let n=-1;n<=1;n++)g.projectile(e,o.x,o.y,a+e.face*(-.22+n*.14),580+n*65,100*power,{kind:'dynamite',life:1.45+n*.06,r:7,gravity:720,explode:105*area,impact:true});
 if(id==='rook'&&slot===1){const b=g.entity('bull',e.team,e.x+e.face*42,e.y,480,57);Object.assign(b,{owner:e,life:2.4,h:94,power,face:e.face,speed:580,hit:new Set()});}
 if(id==='vex'&&slot===0){const r=ray(g,e,aim,430*area,20);if(r.hit){g.damage(r.hit,100*power,e);if(!['turret','core','boss'].includes(r.hit.type)){r.hit.pull={x:e.x+e.face*65,y:e.y,time:.22};r.hit.stun=.3;}}g.fx('tongue',o.x,o.y,e.team,.28,430*area,{end:r.end,hit:!!r.hit});}
 if(id==='vex'&&slot===1){const decoy=g.entity('decoy',e.team,e.x,e.y,300*power,24);Object.assign(decoy,{owner:e,def:e.def,face:e.face,aim:{...aim},h:e.h,life:7,grounded:e.grounded});e.cloak=7;g.fx('smoke',e.x,e.y-40,e.team,.6,65);}
 if(id==='bront'&&slot===0){let stolen=0;for(const t of g.targets(e,155*area))if((t.x-e.x)*e.face>-30&&!terrainHit(o.x,o.y,t.x,g.targetY(t,o.y))){const before=t.hp;g.damage(t,210*power,e);stolen+=Math.max(0,before-t.hp);}e.hp=Math.min(e.maxHp,e.hp+Math.min(380*power,stolen));g.fx('bite',e.x+e.face*60,e.y-40,e.team,.4,85*area,{face:e.face});}
 if(id==='bront'&&slot===1){e.explodeCharge=1.5;e.explodePower=power;e.explodeArea=area;}
 if(id==='nova'&&slot===0){e.dash=.24;e.dashDX=Math.cos(a);e.dashDY=Math.sin(a);e.safe=Math.max(e.safe,.26);e.dashHits=new Set();e.dashPower=power;e.dashArea=area;}
 if(id==='nova'&&slot===1){e.tornado=1.6;e.tornadoPulse=0;e.tornadoPower=power;e.tornadoArea=area;}
 if(id==='mox'&&slot===0){const old=g.entities.filter(t=>t.type==='mine'&&t.owner===e&&t.alive);if(old.length>=4)old[0].alive=false;const m=g.entity('mine',e.team,e.x,e.y,80,16);Object.assign(m,{owner:e,life:24,h:20,arm:.5,power,area});g.fx('deploy',m.x,m.y-10,e.team,.4,40);}
 if(id==='mox'&&slot===1){e.timewarp=3;e.warpArea=area;}
 if(id==='luma'&&slot===0){for(const t of g.entities)if(t.type==='drone'&&t.owner===e)t.alive=false;for(let n=0;n<3;n++){const drone=g.entity('drone',e.team,e.x,e.y-55,100,13);Object.assign(drone,{owner:e,life:16,h:22,index:n,power,area,attackCD:n*.2});}}
 if(id==='luma'&&slot===1){const bot=g.entity('healbot',e.team,e.x+e.face*45,e.y,380*power,24);Object.assign(bot,{owner:e,life:6,h:52,power,area});g.fx('deploy',bot.x,bot.y-25,e.team,.5,65);}
}
export function tickKit(g,e,dt,input){e.cloak=Math.max(0,(e.cloak||0)-dt);e.laserTime=Math.max(0,(e.laserTime||0)-dt);
 if(e.explodeCharge>0){e.explodeCharge-=dt;if(e.explodeCharge<=0){g.areaDamage(e,e.x,e.y-40,220*e.explodeArea,450*e.explodePower);e.hp=Math.max(1,e.hp-180);g.fx('explosion',e.x,e.y-40,e.team,.65,230*e.explodeArea);g.emit('blast',{x:e.x,y:e.y});}}
 if(e.tornado>0){e.tornado-=dt;e.tornadoPulse-=dt;if(e.tornadoPulse<=0){e.tornadoPulse=.16;g.areaDamage(e,e.x,e.y-40,105*e.tornadoArea,43*e.tornadoPower);}}
 if(e.timewarp>0){e.timewarp-=dt;for(const t of g.enemies(e,190*e.warpArea))if(!['turret','core'].includes(t.type))t.slow=Math.max(t.slow,.2);}
 if(e.def===4&&input.jump&&e.stun<=0){e.flying=!e.flying;e.jumpTime=.22;g.emitFrom(e.flying?'jump':'land',e);}
}
export function tickGadget(g,e,dt){e.life-=dt;if(e.life<=0||!e.owner.alive){e.alive=false;return;}const o=middle(e);
 if(e.type==='bull'){e.vx=e.face*e.speed;if(e.grounded&&obstacleAhead(e,e.face))e.vy=-620;g.physics(e,dt);for(const t of g.enemies(e,118))if(!e.hit.has(t.id)&&Math.abs(g.targetY(t,o.y)-o.y)<90){e.hit.add(t.id);g.damage(t,95*e.power,e.owner);if(!['turret','core','boss'].includes(t.type)){t.vx=e.face*680;t.vy=-180;t.stun=.35;t.pull={x:t.x+e.face*155,y:t.y-20,time:.22};}}}
 if(e.type==='decoy')g.physics(e,dt);
 if(e.type==='mine'){g.physics(e,dt);e.arm-=dt;if(e.arm<=0&&g.enemies(e,85).some(t=>t.type!=='creep'&&!terrainHit(e.x,e.y-10,t.x,g.targetY(t,e.y-10)))){g.areaDamage(e.owner,e.x,e.y-20,150*e.area,270*e.power);g.fx('explosion',e.x,e.y-20,e.team,.55,150*e.area);e.alive=false;g.emit('blast',{x:e.x,y:e.y});}}
 if(e.type==='drone'){const a=g.time*1.8+e.index*Math.PI*2/3;e.x=e.owner.x+Math.cos(a)*67;e.y=e.owner.y-78+Math.sin(a)*23;e.face=e.owner.face;const target=g.targets(e,500*e.area).filter(t=>!terrainHit(e.x,e.y-10,t.x,g.targetY(t,e.y-10))).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];e.target=target;if(target&&e.attackCD<=0){e.attackCD=.7;g.emitFrom('unitFire',e,{kind:'drone'});g.projectile(e.owner,e.x,e.y-10,Math.atan2(g.targetY(target,e.y-10)-(e.y-10),target.x-e.x),800,34*e.power,{life:.8,r:5,kind:'star'});}}
 if(e.type==='healbot'){g.physics(e,dt);for(const t of g.entities)if(t.alive&&t.team===e.team&&['hero','droid'].includes(t.type)&&Math.hypot(t.x-e.x,t.y-e.y)<205*e.area&&!terrainHit(e.x,e.y-20,t.x,t.y-20))t.hp=Math.min(t.maxHp,t.hp+120*e.power*dt);}
}
