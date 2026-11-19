import {skillStats,clamp,HEROES,TURRET_RANGE,PADS,MAP} from './data.js';
import {terrainHit,obstacleAhead,standingPlatform} from './collision.js';

// A champion in the lane can interrupt a formation order. Remember who
// landed the hit so a closer droid cannot immediately steal the bot's aim.
export function skirmishInput(g,e){
 const recent=g.time<e.provokedUntil&&e.attacker?.alive&&!e.attacker.cloak?e.attacker:null;
 let foe=null,best=Infinity;
 for(const hero of g.entities){
  if(hero.type!=='hero'||!hero.alive||hero.team===e.team||hero.cloak>0||hero.safe>.5)continue;
  const dx=Math.abs(hero.x-e.x),dy=Math.abs(hero.y-e.y);
  const provoked=hero===recent;
  // Lane escorts may break formation for a counterattack. Give their wave
  // a turn between exchanges and leave the dedicated jungle runner on duty.
  if(!hero.human&&(!provoked||e.runner||g.time>=(e.counterUntil||0)))continue;
  if(dx>(provoked?830:hero.human?650:440)||dy>(provoked?215:140))continue;
  if(!provoked&&terrainHit(e.x,e.y-e.h*.55,hero.x,hero.y-hero.h*.5))continue;
  const score=dx+dy*1.7-(provoked?400:0)-(hero===e.duelTarget?80:0);
  if(score<best){foe=hero;best=score;}
 }
 e.duelTarget=foe;
 if(!foe)return null;
 const dx=foe.x-e.x,dir=Math.sign(dx)||e.face,y=e.y-e.h*.55,ty=foe.y-foe.h*.5;
 const gap=Math.hypot(dx,ty-y),stats=g.stats(e),range=stats.range;
 const visible=!terrainHit(e.x,y,foe.x,ty);
 const wounded=e.hp<e.maxHp*.23;
 const reach=[range*.58,range*.60,140,155,range*.66,295][e.def];
 let move=dir;
 if(wounded||(gap<reach*.63&&e.def!==1&&e.def!==2))move=-dir;
 else if(visible&&gap<reach){
  // Move through tight exchanges in short steps, keeping the weapon on target.
  move=e.def===1||e.def===2?0:(Math.floor(g.time*1.75+e.id)%2?dir:-dir);
 }
 const lead=HEROES[e.def].shotSpeed?Math.min(.25,gap/HEROES[e.def].shotSpeed):.04;
 const input={move,aim:{x:foe.x+foe.vx*lead,y:ty+clamp(foe.vy*.07,-34,34)},
  attack:visible&&gap<range,recall:false};
 // An uncovered turret limits the advance, including the landing of a dash.
 let guard=0,blockedDirection=0,withdraw=false;
 for(const gate of g.entities){
  if(gate.type!=='turret'||!gate.alive||gate.team===e.team||Math.abs(gate.y-e.y)>150)continue;
  const distance=Math.abs(gate.x-e.x);
  if(distance>TURRET_RANGE+340||g.hasEscort(e.team,gate))continue;
  const toward=Math.sign(gate.x-e.x)||dir;
  if(distance<TURRET_RANGE+330&&dir===toward)guard=toward;
  if(distance<TURRET_RANGE+35){blockedDirection=toward;withdraw=distance<TURRET_RANGE-35;}
 }
 e.retreat=wounded;
 const order=planCombat(g,e,foe,input,!!guard);
 if(wounded)order.move=-dir;
 if(blockedDirection&&(withdraw||order.move===blockedDirection))order.move=withdraw?-blockedDirection:0;
 // Avoid a channelled laser pinning Wick in place while trying to evade fire.
 if(e.def===4&&recent&&order.move&&(wounded||g.time%1.35<.48))order.attack=false;
 const dodge=e.grounded&&recent&&visible&&e.def!==4&&gap<range+100&&g.time>=(e.nextDodge||0);
 if(dodge){e.nextDodge=g.time+1.7+(e.id%3)*.2;order.jump=true;}
 if(e.grounded&&order.move&&obstacleAhead(e,order.move))order.jump=true;
 if(foe.y>e.y+75&&standingPlatform(e)?.drop)order.drop=true;
 if(e.y>=MAP.floor-38&&foe.y>MAP.floor-100&&PADS.some(x=>Math.abs(x-e.x)<50))order.drop=true;
 e.tactic='duel';e.tacticLabel=wounded?'Return fire and fall back':'Engage '+HEROES[foe.def].name;
 return order;
}

// Routes supply navigation and a target. This layer chooses a single cast
// and only adjusts movement for an ongoing close-range combo.
export function planCombat(g,e,target,input,holdFormation=false){
 const originY=e.y-e.h*.5;
 const y=target?g.targetY(target,originY):originY;
 const dx=target?target.x-e.x:0;
 const gap=target?Math.hypot(dx,y-originY):Infinity;
 const visible=gap<760&&!terrainHit(e.x,originY,target.x,y);
 const structure=target?.type==='turret'||target?.type==='core';
 const retreat=e.retreat;
 const ready=slot=>e.cd[slot]<=0&&(e.castTime||0)<=.16&&e.stun<=0;
 const cast=slot=>{if(!ready(slot))return false;input[slot===0?'skill0':'skill1']=true;return true;};
 if(e.def===5){
  let friend=null,need=0;
  for(const unit of g.entities){
   if(unit===e||!unit.alive||unit.team!==e.team||(unit.type!=='hero'&&unit.type!=='droid'))continue;
   const missing=(1-unit.hp/unit.maxHp)*(unit.type==='hero'?1.4:1);
   if(missing<=need||unit.maxHp-unit.hp<25)continue;
   const cy=unit.y-unit.h*.5;
   if(Math.hypot(unit.x-e.x,cy-originY)>g.stats(e).range||terrainHit(e.x,originY,unit.x,cy))continue;
   need=missing;friend=unit;
  }
  input.attack=!!friend&&!retreat;
  if(friend)input.aim={x:friend.x,y:friend.y-friend.h*.5};
  const woundedNear=friend&&need>.18&&Math.hypot(friend.x-e.x,friend.y-e.y)<skillStats(e,1).radius;
  if((woundedNear||e.hp<e.maxHp*.72)&&cast(1))return input;
  if(visible&&gap<skillStats(e,0).range+140)cast(0);
  return input;
 }
 if(e.def===1&&e.cloak>0&&(retreat||gap>110||!visible))input.attack=false;
 if(!visible)return input;
 const chase=Math.sign(dx);
 const closing=chase*(target.vx||0)<-55;
 if(e.def===0){
  if(!retreat&&ready(0)&&gap<510){
   const flight=clamp(gap/640,.1,.65);
   // Lead a moving target and loft the throw to compensate for gravity.
   input.skillAim={x:target.x+(target.vx||0)*flight*.75,y:y+(target.vy||0)*.09-240*flight*flight};
   cast(0);
  }else if(Math.abs(y-originY)<110&&gap<730&&(gap>130||retreat))cast(1);
 }else if(e.def===1){
  if((retreat||e.hp<e.maxHp*.52)&&!e.cloak&&cast(1))input.attack=false;
  else if(!retreat&&!structure&&gap>105&&gap<skillStats(e,0).range&&cast(0))input.skillAim={x:target.x,y};
  else if(!retreat&&target.type==='hero'&&gap>225&&!e.cloak&&!ready(0)&&cast(1))input.attack=false;
 }else if(e.def===2){
  const bite=skillStats(e,0),burst=skillStats(e,1);
  if(gap<bite.range&&e.hp<e.maxHp*.9&&cast(0))return input;
  if(!retreat&&gap<burst.radius*.95&&e.hp>burst.selfCost+120)cast(1);
  if(!input.skill1&&gap<bite.range)cast(0);
  if(e.explodeCharge>0&&!holdFormation&&!retreat&&!structure)input.move=gap>90?chase:0;
 }else if(e.def===3){
  if(!retreat&&gap<skillStats(e,1).radius+30)cast(1);
  else if(!retreat&&!holdFormation&&!structure&&gap>135&&gap<370&&cast(0))input.skillAim={x:target.x+(target.vx||0)*.12,y};
  if(e.tornado>0&&!retreat&&!holdFormation&&!structure)input.move=gap>65?chase:0;
 }else if(e.def===4){
  if(gap<skillStats(e,1).radius&&cast(1))return input;
  if(gap<195||(closing&&gap<370))cast(0);
 }
 return input;
}
