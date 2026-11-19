import {MAP,MID_CAMPS,PADS,QUARRY,TURRET_RANGE} from './data.js';
import {obstacleAhead,terrainHit} from './collision.js';
import {planCombat} from './bot-combat.js';

// Assign a damage dealer to rotate while two teammates keep lane pressure.
export function assignRunners(heroes){
 for(const team of [0,1]){
  const crew=heroes.filter(h=>h.team===team&&!h.human);
  const runner=[0,3,2,1,4].map(id=>crew.find(h=>h.def===id)).find(Boolean);
  if(runner)runner.runner=true;
 }
}

function stage(e,name,time){
 e.rotation.stage=name;e.rotation.since=time;
 e.tactic=['approach','well','farm'].includes(name)?'farm':name==='quarry'?'boss':'escort';
 e.tacticLabel={approach:'Rotate to Reed Market',well:'Drop into Reed Market',farm:'Farm Reed Market',quarry:'Contest Quarry King',exit:'Regroup with droids',escort:'Escort droid wave'}[name];
}

function moveTo(e,x){
 const delta=x-e.x;
 return Math.abs(delta)<12?0:Math.sign(delta);
}

function travel(e,x,drop=false){
 const move=moveTo(e,x);
 return {move,drop,jump:e.grounded&&move!==0&&obstacleAhead(e,move),
  aim:{x:e.x+(move||e.face)*240,y:e.y-e.h*.6}};
}

function fight(g,e,target,holdDistance){
 const stats=g.stats(e),dx=target.x-e.x;
 const y=g.targetY(target,e.y-e.h*.5);
 const gap=Math.hypot(dx,y-(e.y-e.h*.5));
 const visible=!terrainHit(e.x,e.y-e.h*.5,target.x,y);
 const input=travel(e,target.x);
 if(visible&&gap<holdDistance)input.move=0;
 input.aim={x:target.x,y};
 input.attack=visible&&gap<stats.range-5;
 if(target.type==='boss'&&target.windup>0&&target.windup<.37&&Math.abs(e.x-target.strike.x)<130){
  input.jump=e.grounded;input.jumpHeld=true;
 }
 return input;
}

export function leadingDroid(g,e,lane){
 const dir=e.team?-1:1;
 let lead=null;
 for(const unit of g.entities){
  if(unit.type==='droid'&&unit.alive&&unit.team===e.team&&unit.lane===lane&&(!lead||(unit.x-lead.x)*dir>0))lead=unit;
 }
 return lead;
}

// Work in distance from the gate so the same formation works for either team.
export function siegePosition(g,hero,gate,wave){
 const dir=hero.team?-1:1,range=g.stats(hero).range;
 const covered=g.hasEscort(hero.team,gate);
 const waveGap=wave?(gate.x-wave.x)*dir:Infinity;
 const firingGap=gate.r+hero.r+Math.min(range*.50,190);
 // A siege droid can tank from farther back than a melee hero can strike.
 const effectiveReach=hero.def===4?range-24:gate.r+range-24;
 const gap=covered
  ? Math.max(firingGap,Math.min(effectiveReach,waveGap+(range<160?26:90)))
  : Math.max(TURRET_RANGE+95,Math.min(TURRET_RANGE+530,waveGap+78));
 return {x:gate.x-dir*gap,covered};
}

export function rotationInput(g,e){
 if(!e.runner||e.human)return null;
 const core=g.entities.find(t=>t.type==='core'&&t.team!==e.team);
 if(!core||!g.coreLocked(core)){
  e.rotation=null;e.tactic=null;e.tacticLabel='Push the exposed core';
  return null;
 }
 const home=MAP.shops[e.team],dir=e.team?-1:1;
 const camp=MID_CAMPS[e.team?3:0];
 if(!e.rotation){
  if(g.time<(e.nextRotation||0))return null;
  const safePads=[MAP.upperExits[e.team],PADS[e.team?3:1]];
  const pad=safePads.reduce((best,x)=>Math.abs(x-e.x)<Math.abs(best-e.x)?x:best);
  e.rotation={farmed:0,pad};
  stage(e,'approach',g.time);
 }
 const r=e.rotation;
 if(e.hp<e.maxHp*.22&&r.stage!=='escort'){
  e.nextRotation=g.time+35;e.rotation=null;e.tactic=null;e.tacticLabel='Return to base';return null;
 }
 if(r.stage==='approach'){
  const pad=r.pad;
  if(e.y<=MAP.upper+12&&e.grounded)stage(e,'well',g.time);
  else if(e.y<MAP.floor-60 && e.padCD>0)return travel(e,pad+dir*430);
  else if(e.grounded&&Math.abs(e.y-camp.y)<15&&Math.abs(e.x-camp.x)<2200)stage(e,'farm',g.time);
  else{
   const input=travel(e,pad);
   input.launchPad=pad;
   if(e.grounded&&e.y<MAP.floor-120)input.drop=true;
   if(Math.abs(e.x-pad)<28)input.move=dir;
   return input;
  }
 }
 if(r.stage==='well'){
  const inWell=Math.abs(e.x-camp.x)<70;
  if(e.y>=camp.y-15&&e.y<=camp.y+65&&e.grounded)stage(e,'farm',g.time);
  else if(e.y>camp.y+90){stage(e,'exit',g.time);}
  else return travel(e,camp.x,inWell);
 }
 if(r.stage==='farm'){
  const creeps=g.entities.filter(t=>t.alive&&t.type==='creep'&&t.homeY===camp.y&&Math.abs(t.home-camp.x)<320);
  if(creeps.length&&g.time-r.since<14&&r.farmed<(e.team?1:2)){
   creeps.sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x));
   return planCombat(g,e,creeps[0],fight(g,e,creeps[0],Math.min(105,g.stats(e).range*.7)));
  }
  stage(e,'quarry',g.time);
 }
 if(r.stage==='quarry'){
  const boss=g.entities.find(t=>t.type==='boss'&&t.alive);
  if(!boss||g.time-r.since>37||e.y>QUARRY.y+120)stage(e,'exit',g.time);
  else{
   const rival=Math.abs(e.x-QUARRY.x)<440&&g.entities.find(t=>t.alive&&t.team!==e.team&&t.type==='hero'&&!t.cloak&&Math.abs(t.y-QUARRY.y)<80&&Math.abs(t.x-e.x)<220);
   const target=rival&&boss.hp>boss.maxHp*.32?rival:boss;
   const input=fight(g,e,target,Math.min(g.stats(e).range*.7,235));
   // Skip can clear the long market bridge in a burst en route to the pit.
   // Keep the dash for combat once within striking distance, or near a drop.
   if(e.def===3&&e.grounded&&e.cd[0]<=0&&Math.abs(boss.x-e.x)>650){
    const landing=e.x+Math.sign(boss.x-e.x)*290;
    const floor=terrainHit(landing,e.y-10,landing,e.y+65,0,true);
    if(floor&&!terrainHit(e.x,e.y-55,landing,e.y-55)){
     input.skill0=true;input.skillAim={x:landing,y:e.y-e.h*.55};return input;
    }
   }
   return planCombat(g,e,target,input);
  }
 }
 if(r.stage==='exit'){
  // Choose once, while leaving the pit. A wave already beyond midfield can
  // offer a faster route to a gate even when it is on the canopy.
  if(r.pushLane===undefined){
   const upper=leadingDroid(g,e,1),lower=leadingDroid(g,e,0);
   const upperGate=g.entities.find(t=>t.type==='turret'&&t.team!==e.team&&t.y===MAP.upper&&t.alive);
   const upperGap=upper&&upperGate?Math.abs(upperGate.x-upper.x):Infinity;
   const lowerGap=lower?Math.abs(MAP.outerGates[1-e.team]-lower.x):Infinity;
   r.pushLane=upperGap<2400&&upperGap+450<lowerGap?1:0;
  }
  if(r.pushLane&&e.grounded&&Math.abs(e.y-MAP.upper)<5){e.lane=1;stage(e,'escort',g.time);}
  else if(!r.pushLane&&e.grounded&&e.y>=MAP.floor-95){e.lane=0;stage(e,'escort',g.time);}
  else{
   const shaft=PADS[e.team?3:1],input=travel(e,shaft,Math.abs(e.x-shaft)<70);
   if(r.pushLane)input.launchPad=shaft;
   if(r.pushLane&&e.y>=MAP.floor-40){input.drop=false;input.move=Math.sign(shaft-e.x)||dir;}
   if(r.pushLane&&e.padCD>0&&e.vy<0)return travel(e,shaft+dir*430);
   // Step up from the quarry's recessed floor onto the escape grating.
   if(e.platformId==='quarry-pit'&&e.x>QUARRY.right-90)input.jump=true;
   return input;
  }
 }
 if(r.stage==='escort'){
  if(g.time-r.since>55){
   e.rotation=null;e.nextRotation=Math.max(g.time+25,Number.isFinite(g.bossRespawn)?g.bossRespawn-16:0);return null;
  }
  const wave=leadingDroid(g,e,e.lane);
  const target=g.entities.filter(t=>t.alive&&t.team!==e.team&&t.team<2&&!t.cloak&&Math.abs(t.y-e.y)<110&&Math.abs(t.x-e.x)<g.stats(e).range)
   .sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
  const input=target?fight(g,e,target,g.stats(e).range*.65):travel(e,home);
  const laneY=e.lane?MAP.upper:MAP.floor;
  const enemyGate=g.entities.filter(t=>t.alive&&t.team!==e.team&&t.type==='turret'&&t.y===laneY).sort((a,b)=>(a.x-b.x)*dir)[0];
  let combatTarget=target,holdFormation=false;
  let dest=wave?wave.x-dir*(e.def===1?30:95):(e.lane?MAP.topGates:MAP.outerGates)[e.team];
  if(target)dest=dir>0?Math.min(dest,target.x-80):Math.max(dest,target.x+80);
  if(enemyGate&&Math.abs(enemyGate.x-e.x)<1700){
   const siege=siegePosition(g,e,enemyGate,wave);
   holdFormation=true;
   dest=target&&target!==enemyGate?dir*Math.min(dir*dest,dir*siege.x):siege.x;
   if(!target||target===enemyGate){
    const aimY=g.targetY(enemyGate,e.y-e.h*.5);
    input.aim={x:enemyGate.x,y:aimY};
    input.attack=e.def!==5&&siege.covered&&Math.abs(enemyGate.x-e.x)<(e.def===4?0:enemyGate.r)+g.stats(e).range-8&&
     !terrainHit(e.x,e.y-e.h*.5,enemyGate.x,aimY);
    combatTarget=siege.covered?enemyGate:null;
   }
   if(!siege.covered&&(e.x-siege.x)*dir>26&&e.def===4)input.attack=false;
  }
  // Hold a formation pocket instead of reversing on each moving droid.
  input.move=Math.abs(dest-e.x)<26?0:moveTo(e,dest);
  input.jump=e.grounded&&input.move!==0&&obstacleAhead(e,input.move);
  input.drop=!e.lane;
  if(e.def===4&&e.flying)input.jump=true;
  return planCombat(g,e,combatTarget,input,holdFormation);
 }
 return null;
}
