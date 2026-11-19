import {skillStats,clamp} from './data.js';
import {terrainHit} from './collision.js';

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
