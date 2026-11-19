import {HEROES,W,H,PLATFORMS,PADS,MAP,getShopItems,skillStats,TURRET_RANGE,TURRET_LANE_HEIGHT,MID_CAMPS,QUARRY,clamp,distance} from './data.js';
import {moveBody,standingPlatform,terrainHit,obstacleAhead,projectileEntry} from './collision.js';
import {primaryAttack,releaseSkill,tickKit,tickGadget,applySlow,onGadgetDestroyed} from './kits.js';
import {assignRunners,rotationInput,leadingDroid,siegePosition} from './rotations.js';
import {planCombat,skirmishInput} from './bot-combat.js';
export class Game {
 constructor({hero=0,spectate=false,seed=42}={}) {this.seed=seed;this.time=0;this.tick=0;this.nextId=1;this.entities=[];this.shots=[];this.effects=[];this.pickups=[];this.healthPacks=MAP.health.map(p=>({...p,cooldown:0}));this.events=[];this.feed=[];this.killSequence=0;this.teamXP=[0,0];this.teamKills=[0,0];this.turretsDown=[0,0];this.winner=null;this.spectate=spectate;this.camera={x:1000,y:640};this.waveIn=3;this.wave=0;this.creepIn=0;this.announcement={text:'WELCOME TO MOSSBITE HOLLOW',sub:'Escort your droids. Break their core.',until:5};
  this.impact={outgoing:0,incoming:0,power:0,side:1};
  this.bossRespawn=Infinity;
  this.camps=[...MAP.creeps.map(x=>({x,y:MAP.jungle})),...MID_CAMPS];
  const squads=[[0,2,5],[1,3,4]], own=squads.find(s=>s.includes(hero)),other=squads.find(s=>s!==own),order=[hero,...own.filter(n=>n!==hero),...other];
  for(let i=0;i<6;i++){const def=order[i];this.spawnHero(def,i<3?0:1,i===0,!spectate&&i===0);}
  this.player=this.entities.find(e=>e.player);this.follow=this.player;assignRunners(this.entities);
  this.announcement={text:'WELCOME TO MOSSBITE HOLLOW',sub:'Push the upper gate or both lower gates. Break their core.',until:5};
  for(let t=0;t<2;t++){this.structure('core',t,MAP.cores[t],MAP.floor,4400);this.structure('turret',t,MAP.topGates[t],MAP.upper,6400);this.structure('turret',t,MAP.outerGates[t],MAP.floor,5600);this.structure('turret',t,MAP.innerGates[t],MAP.floor,5000);}
  for(const camp of this.camps)this.spawnCreep(camp.x,camp.y);
  this.spawnBoss();
 }
 takeControl(){
  this.spectate=false;this.player.human=true;this.follow=this.player;
  if(this.player.runner){
   this.player.runner=false;this.player.rotation=null;this.player.tactic=null;
   assignRunners(this.entities.filter(e=>e.type==='hero'&&e.team===this.player.team));
  }
 }
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 emit(type,data={}){this.events.push({type,...data});if(this.events.length>160)this.events.shift();}
 entity(type,team,x,y,hp,r=24){const e={id:this.nextId++,type,team,x,y,vx:0,vy:0,hp,maxHp:hp,r,h:type==='hero'?64:40,alive:true,grounded:false,face:team===0?1:-1,attackCD:0,anim:0,slow:0,stun:0,shield:0,shieldTime:0,hurt:0,kills:0,deaths:0,damageDealt:0,structureDamage:0};this.entities.push(e);return e;}
 emitFrom(type, actor, detail={}) {
  this.emit(type, {id:actor.id, voice:actor.def, x:actor.x, y:actor.y, player:actor.player, ...detail});
 }
 spawnHero(def,team,player,human){const d=HEROES[def],index=this.entities.filter(e=>e.type==='hero'&&e.team===team).length,e=this.entity('hero',team,MAP.shops[team]+(team?-1:1)*index*65,MAP.floor,d.hp, d.id==='bront'?40:24);Object.assign(e,{def,player,human,h:[102,80,100,106,108,116][def],solar:230,cd:[0,0],upgrades:Array.from({length:4},()=>Array(6).fill(0)),jumps:0,drop:0,padCD:0,recall:0,respawn:0,aiTimer:0,lane:index%2,aim:{x:W/2,y:MAP.floor-60},runPhase:0,landTime:0,jumpTime:0,hitTime:0,lean:0,retreat:false,buff:0,history:[],safe:1,level:1});return e;}
 structure(type,team,x,y,hp){
  const core=type==='core',e=this.entity(type,team,x,y,hp,core?140:100);
  Object.assign(e,{h:core?360:278,mountHeight:core?177:205,barrelLength:core?42:152,aimAngle:team?Math.PI:0,grounded:true});
  e.barrelReach=e.barrelLength;return e;
 }
 spawnCreep(x,y=MAP.jungle){const elite=y===MID_CAMPS[0].y;const e=this.entity('creep',2,x,y,elite?900:300,elite?26:22);e.elite=elite;e.home=x;e.homeY=y;e.h=elite?43:35;e.attackCD=1;return e;}
 spawnBoss(){
  const e=this.entity('boss',2,QUARRY.x,QUARRY.y,QUARRY.hp,72);
  Object.assign(e,{h:104,grounded:true,windup:0,attackCD:1,face:1});
  this.bossRespawn=Infinity;
  return e;
 }
 bossStep(e,dt){
  if(e.windup>0){
   e.windup=Math.max(0,e.windup-dt);
   if(e.windup===0){
    const {x,y}=e.strike;
    this.fx('slam',x,y,2,.42,110);
    this.emit('blast',{x,y});
    for(const t of this.entities){
     if(t.type==='hero' && t.alive && Math.abs(t.x-x)<110+t.r*.5 && Math.abs(t.y-y)<78)this.damage(t,210,e);
    }
    e.anim=.32;e.attackCD=1.65;
   }
   return;
  }
  const target=this.entities.filter(t=>t.alive&&t.type==='hero'&&!t.cloak&&Math.abs(t.y-QUARRY.y)<210&&Math.abs(t.x-QUARRY.x)<890&&!terrainHit(e.x,e.y-65,t.x,t.y-t.h*.5)).sort((a,b)=>distance(e,a)-distance(e,b))[0];
  if(!target){
   e.x+=clamp(QUARRY.x-e.x,-75*dt,75*dt);
   if(!e.hurt)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.045*dt);
   return;
  }
  e.face=Math.sign(target.x-e.x)||e.face;
  if(Math.abs(target.x-e.x)>135)e.x=clamp(e.x+e.face*85*dt,QUARRY.left+e.r,QUARRY.right-e.r);
  if(e.attackCD===0){
   e.strike={x:target.x,y:QUARRY.y};
   e.windup=.8;this.fx('quarryTell',e.strike.x,e.strike.y,2,e.windup,110);
  }
 }
 level(t){return 1+Math.floor(Math.sqrt(this.teamXP[t]/90));}
 stats(e){const d=HEROES[e.def],u=e.upgrades,level=this.level(e.team),cloakSpeed=e.def===1&&e.cloak>0?skillStats(e,1).cloakSpeed:0,tornadoSpeed=e.tornado>0?(e.tornadoStats?.moveBonus||0):0,fireBonus=e.timewarp>0?(e.warpStats?.fireBonus||0):0;return {hp:d.hp+u[3][0]*160+(level-1)*40,speed:d.speed*(1+u[3][1]*.08)*(e.slow>0?(e.slowScale??.6):1)*(e.buff>0?1.28:1)*(1+cloakSpeed+tornadoSpeed),jump:d.jump*(1+u[3][2]*.08),damage:d.damage*(1+u[2][0]*.18+(level-1)*.025),rate:d.rate/(1+u[2][1]*.12)/(1+fireBonus),range:d.range*(1+u[2][2]*.14),regen:5+u[3][3]*10,income:1.8+u[3][5]*.7};}
 step(dt,input={}){if(this.winner!==null)return;dt=Math.min(dt,.05);this.time+=dt;this.tick++;this.waveIn-=dt;this.creepIn-=dt;
  this.impact.outgoing=Math.max(0,this.impact.outgoing-dt);this.impact.incoming=Math.max(0,this.impact.incoming-dt);
  if(this.time>=this.bossRespawn)this.spawnBoss();
  if(this.waveIn<=0){this.spawnWave();this.waveIn=16;}
  if(this.creepIn<=0){for(const camp of this.camps)if(!this.entities.some(e=>e.type==='creep'&&e.alive&&e.home===camp.x&&e.homeY===camp.y))this.spawnCreep(camp.x,camp.y);this.creepIn=18;}
  for(const e of this.entities){if(!e.alive){if(e.type==='hero'){e.respawn-=dt;if(e.respawn<=0)this.revive(e);}continue;}
   e.hpTrail=Math.max(e.hp,(e.hpTrail??e.hp)-e.maxHp*dt*.45);e.landTime=Math.max(0,(e.landTime||0)-dt);e.jumpTime=Math.max(0,(e.jumpTime||0)-dt);e.hitTime=Math.max(0,(e.hitTime||0)-dt);e.castTime=Math.max(0,(e.castTime||0)-dt);e.hurt=Math.max(0,e.hurt-dt);e.slow=Math.max(0,e.slow-dt);if(e.slow<=0)e.slowScale=.6;e.stun=Math.max(0,e.stun-dt);e.shieldTime-=dt;if(e.shieldTime<=0)e.shield=0;e.attackCD=Math.max(0,e.attackCD-dt);e.anim=Math.max(0,e.anim-dt);e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);
   const startX=e.x,startY=e.y;
   if(e.type==='hero')this.heroStep(e,dt,e.human?input:this.botInput(e,dt));
   else if(e.type==='droid')this.droidStep(e,dt);
   else if(e.type==='turret'||e.type==='core'||e.type==='sentry')this.turretStep(e,dt);
   else if(e.type==='boss')this.bossStep(e,dt);else if(e.type==='creep')this.creepStep(e,dt);else tickGadget(this,e,dt);
   const dx=e.x-startX,dy=e.y-startY;
   // Recalls and respawns cut directly to base.
   const continuous=Math.abs(dx)<150&&Math.abs(dy)<150;
   e.stepDX=continuous?dx:0;e.stepDY=continuous?dy:0;
  }
  this.updateShots(dt,true);this.updateEffects(dt);this.updatePickups(dt);this.updateHealthPacks(dt);
  if(!this.spectate){
   if(this.player.alive)this.follow=this.player;
   else if(!this.follow.alive){
    const allies=this.livingTeammates();
    this.follow=allies.sort((a,b)=>distance(a,this.follow)-distance(b,this.follow))[0]||this.player;
   }
  }
  if(this.entities.length>110)this.entities=this.entities.filter(e=>e.alive||e.type==='hero'||e.type==='turret'||e.type==='core');
 }
 livingTeammates(){return this.entities.filter(h=>h.type==='hero'&&h!==this.player&&h.team===this.player.team&&h.alive);}
 cycleTeammate(direction){
  if(this.spectate||this.player.alive)return;
  const allies=this.livingTeammates();
  if(allies.length){const index=allies.indexOf(this.follow);this.follow=allies[(Math.max(0,index)+direction+allies.length)%allies.length];}
 }
 revive(e){if(e.runner){e.lane=0;e.rotation={stage:'escort',since:this.time,pushLane:0};e.tactic='escort';e.tacticLabel='Rejoin the wave';}e.alive=true;e.hitTime=0;e.hurt=0;e.landTime=0;e.jumpTime=0;e.castTime=0;e.attackAnim=0;e.dash=0;e.cloak=0;e.explodeCharge=0;e.tornado=0;e.timewarp=0;e.flying=false;e.laserTime=0;e.pull=null;e.lean=0;e.runPhase=0;e.hp=this.stats(e).hp;e.maxHp=e.hp;e.hpTrail=e.hp;e.x=MAP.shops[e.team];e.y=MAP.floor;e.vx=0;e.vy=0;e.shield=0;e.cd=[0,0];e.retreat=false;e.recall=0;e.safe=1.4;e.solar+=30;this.fx('arrival',e.x,e.y-35,e.team,.9,70);this.emitFrom('respawn',e);}
 spawnWave(){this.wave++;const wavePower=1+Math.min(1.5,this.wave*.055)+Math.max(0,this.wave-24)*.055;for(let t=0;t<2;t++)for(let lane=0;lane<2;lane++)for(let i=0;i<2;i++){const siege=i===0&&(this.wave>=12||(this.turretsDown[1-t]>0&&this.wave%2===0));const start=lane?MAP.upperExits[0]+180:MAP.cores[0]+20;const e=this.entity('droid',t,t?W-start+i*50:start-i*50,lane?MAP.upper:MAP.floor,(siege?740:400)*(wavePower),siege?26:19);Object.assign(e,{lane,siege,power:wavePower,h:siege?52:36,speed:siege?135:170});}if(this.wave===1)this.notify('DROIDS DEPLOYED','Stay behind your wave to attack turrets.');}
 physics(e,dt,drop=false,gravity=1800){if(e.pull?.time>0){e.vx=(e.pull.x-e.x)/Math.max(.04,e.pull.time);e.vy=(e.pull.y-e.y)/Math.max(.04,e.pull.time);e.pull.time-=dt;gravity=0;}moveBody(e,dt,drop,gravity);}
 heroStep(e,dt,i){const s=this.stats(e),d=HEROES[e.def];e.maxHp=s.hp;e.hp=Math.min(e.hp,s.hp);e.buff=Math.max(0,e.buff-dt);e.padCD-=dt;e.drop=Math.max(0,e.drop-dt);e.safe=Math.max(0,e.safe-dt);e.cd=e.cd.map(n=>Math.max(0,n-dt));e.solar+=s.income*dt;e.hp=Math.min(s.hp,e.hp+s.regen*dt);
  tickKit(this,e,dt,i);if(i.aim)e.aim=i.aim;let move=i.move||0;if(e.explodeCharge>0)move*=.7;if(e.def===4&&(i.attack||e.laserTime>0))move=0;if(e.stun>0)move=0;if(Math.abs(e.aim.x-e.x)>5)e.face=Math.sign(e.aim.x-e.x);
  const previousVx=e.vx,wasGrounded=e.grounded;e.vx+=(move*s.speed-e.vx)*Math.min(1,dt*(e.grounded?18:10));
  e.lean=(e.lean||0)+((move*.07+(e.vx-previousVx)*.002)*e.face-(e.lean||0))*Math.min(1,dt*12);if(e.grounded){
   const previousPhase=e.runPhase||0;
   e.runPhase=previousPhase+Math.abs(e.vx)*dt/30;
   const contactInterval=e.def===3||e.def===1?2*Math.PI:Math.PI;
   if(Math.abs(e.vx)>70 && !e.cloak && Math.floor(e.runPhase/contactInterval)>Math.floor(previousPhase/contactInterval))this.emitFrom('stride',e);
  }
  if(e.dash>0){e.dash-=dt;e.vx=e.dashDX*1200;e.vy=e.dashDY*1200;if(this.tick%3===0)this.fx('afterimage',e.x,e.y,e.team,.23,0,{def:e.def,face:e.face});for(const target of this.enemies(e,95*e.dashArea))if(!e.dashHits.has(target.id)){this.damage(target,e.dashDamage??160*e.dashPower,e);target.stun=e.dashStun??.6;e.dashHits.add(target.id);}}
  if(i.jump&&e.def!==4&&e.stun<=0&&(e.grounded||e.jumps<d.jumps)){
   const second=e.def===0&&!e.grounded&&e.jumps===1;
   e.vy=-s.jump*(second?1.12:1);e.jumpTime=.22;e.jumps++;e.grounded=false;
   this.fx('jump',e.x,e.y,e.team,.3,second?42:30);this.emitFrom('jump',e);
  }
  // Bots vault a lower-lane pad from its lip. A short hop also works for Wick’s ground stance.
  if(!e.human&&e.grounded&&move&&e.stun<=0&&e.y>=MAP.floor-3){
   const lip=PADS.find(x=>(x-e.x)*move>0&&(x-e.x)*move<65);
   if(lip!==undefined&&lip!==i.launchPad){
    e.vy=-420;e.grounded=false;e.jumps=1;e.jumpTime=.22;
    this.fx('jump',e.x,e.y,e.team,.22,18);this.emitFrom('jump',e);
   }
  }
  if(i.drop&&standingPlatform(e)?.drop){e.drop=.26;e.y+=3;e.grounded=false;}
  let gravity=1800;if(e.def===4&&e.flying){gravity=0;e.vy=i.jumpHeld?-230:i.drop?260:e.vy*Math.exp(-dt*9);}if(e.def===4&&(i.attack||e.laserTime>0)){e.vx=0;e.vy=0;gravity=0;}if(e.def===5&&i.jumpHeld&&e.vy>80)e.vy=80;
  const fallSpeed=e.vy;this.physics(e,dt,e.drop>0,gravity);if(!wasGrounded&&e.grounded&&fallSpeed>120){e.landTime=.24;e.landPower=clamp(fallSpeed/1000,.2,1);if(!e.cloak)this.emitFrom('land',e,{power:e.landPower});this.fx('land',e.x,e.y,e.team,.32,18+e.landPower*20);}
  if(e.padCD<=0&&e.y>MAP.floor-40&&PADS.some(x=>Math.abs(x-e.x)<30&&(e.human||i.launchPad===x))&&i.move&&!i.drop){e.vy=-MAP.launchSpeed;e.jumpTime=.25;e.grounded=false;e.padCD=1.8;e.jumps=1;this.fx('jump',e.x,MAP.floor,e.team,.55,65);this.emitFrom('pad',e);}
  if(e.stun<=0){if(i.attack)this.primary(e);if(i.skill0)this.ability(e,0,i.skillAim);if(i.skill1)this.ability(e,1,i.skillAim);}
  const atBase=Math.abs(e.x-MAP.shops[e.team])<130&&e.y>MAP.floor-100;e.atBase=atBase;
  if(atBase){e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.25*dt);if(!e.human&&e.solar>110&&this.tick%25===e.id%25)this.botBuy(e);}
  if(i.recall&&!move&&!i.attack&&e.stun<=0){e.recall+=dt;if(e.recall>=2.4){this.fx('recallDepart',e.x,e.y,e.team,.36,80);e.x=MAP.shops[e.team];e.y=MAP.floor;e.vx=0;e.vy=0;e.recall=0;e.retreat=false;this.fx('recallArrive',e.x,e.y,e.team,.55,90);this.emitFrom('recall',e);}}
  else e.recall=0;
 }
 targetY(t,y){return t.type==='turret'||t.type==='core'?clamp(y,t.y-t.h+25,t.y-25):t.y-t.h*.5;}
 enemies(e,range=Infinity){return this.entities.filter(t=>t.alive&&t.team!==e.team&&t.id!==e.id&&Math.hypot(t.x-e.x,this.targetY(t,e.y-e.h*.5)-(e.y-e.h*.5))<range);}
 targets(e,range){return this.enemies(e,range).filter(t=>(t.type!=='core'||!this.coreLocked(t))&&!(t.cloak>0));}
 coreLocked(e){if(e.type!=='core')return false;const towers=this.entities.filter(t=>t.type==='turret'&&t.team===e.team);return towers.some(t=>t.y===MAP.upper&&t.alive)&&towers.some(t=>t.y===MAP.floor&&t.alive);}
 primary(e){if(!e.alive||e.attackCD>0||e.stun>0)return;e.attackCD=this.stats(e).rate;e.anim=.16;e.attackAnim=.16;primaryAttack(this,e);this.emitFrom('shoot',e,{kind:HEROES[e.def].id});}
 projectile(owner,x,y,a,speed,damage,opts={}){this.shots.push({x,y,px:x,py:y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,damage,owner,team:owner.team,r:6,life:1,kind:'bullet',hit:new Set(),...opts});}
 ability(e,slot,aim=e.aim){if(!e.alive||e.cd[slot]>0||e.stun>0)return false;const d=HEROES[e.def],profile=skillStats(e,slot),origin={x:e.x,y:e.y-40};e.cd[slot]=Math.max(.2,profile.cooldown);e.anim=.35;
  e.castSlot=slot;e.castTime=.56;e.castDuration=.56;
  const delay=d.id==='bront'?.18:d.id==='nova'?.16:.1;
  this.fx('cast',origin.x,origin.y,e.team,delay+.1,0,{owner:e,slot,delay,aim:{...aim}});
  this.emitFrom('ability',e,{slot,kind:d.id});return true;
 }
 releaseAbility(e,slot,aim){releaseSkill(this,e,slot,aim);return true;}
 aimPoint(e,max){const dx=e.aim.x-e.x,dy=e.aim.y-(e.y-35),len=Math.hypot(dx,dy),scale=Math.min(1,max/(len||1));return{x:clamp(e.x+dx*scale,30,W-30),y:clamp(e.y-35+dy*scale,120,900)};}
 field(type,owner,x,y,r,life,power){this.effects.push({type,owner,team:owner.team,x,y,r,life,maxLife:life,power,pulse:0});}
 areaDamage(e,x,y,r,damage){for(const t of this.entities)if(t.alive&&t.team!==e.team&&Math.hypot(t.x-x,t.y-t.h*.5-y)<r+t.r)this.damage(t,damage,e);}
 damage(t,value,source,kind='ability'){if(!t.alive||this.coreLocked(t)||(t.safe>0&&t.type==='hero'))return;let amount=value;if(t.type==='hero'&&t.tornado>0)amount*=1-(t.tornadoStats?.mitigation||0);
  if(t.type==='turret' && (source.type==='hero'||source.owner?.type==='hero') && !this.hasEscort(source.team,t))amount*=.34;
  if(source.type==='turret'&&t.type==='hero')amount*=1.7;
  if(t.type==='turret'||t.type==='core')amount*=kind==='primary'?1:.7;if(t.shield>0){const blocked=Math.min(t.shield,amount);t.shield-=blocked;amount-=blocked;}t.hpTrail=Math.max(t.hpTrail||0,t.hp);t.hp-=amount;if(amount>0)t.cloak=0;t.hurt=.12;t.hitTime=.25;t.hitDir=Math.sign(t.x-(source.x??t.x-1))||1;t.hitPower=clamp(amount/150,.3,1);t.recall=0;const hero=source.type==='hero'?source:source.owner;if(hero){hero.damageDealt+=amount;if(t.type==='turret'||t.type==='core')hero.structureDamage+=amount;if(kind==='primary'){hero.hp=Math.min(hero.maxHp,hero.hp+amount*.1*hero.upgrades[2][4]);if(hero.upgrades[2][5])t.slow=.7*hero.upgrades[2][5];}}
  if(value>0&&t.type==='hero'&&!t.human&&hero?.type==='hero'&&hero.team!==t.team){
   if(hero.human||this.time>=(t.provokedUntil||0)||!t.attacker?.human){
    t.attacker=hero;t.provokedUntil=this.time+3;
   }
   if(!hero.human&&t.tactic==='escort'&&this.time>=(t.nextCounter||0)){
    t.counterUntil=this.time+1.4;t.nextCounter=this.time+6;
   }
  }
  if(amount>0 && (hero===this.follow||t===this.follow)){
   if(hero===this.follow)this.impact.outgoing=.18;
   if(t===this.follow){this.impact.incoming=.30;this.impact.side=Math.sign((source.x??t.x)-t.x)||1;}
   this.impact.power=clamp(amount/125,.35,1);
  }
  if(amount>12&&(hero?.player||t.player)){const number=this.effects.find(f=>f.type==='number'&&f.target===t.id&&!f.solar&&f.life>.38);if(number){number.text+=Math.round(amount);number.life=.65;}else this.fx('number',t.x,t.y-t.h-25,source.team,.65,0,{text:Math.round(amount),crit:kind!=='primary',target:t.id});}
  if(t.hp<=0)this.kill(t,source);
 }
 creditCrystals(hero,amount){
  hero.solar+=amount;hero.lastPayout=this.time;
  if(hero.human)this.emit('coin');
 }
 bountyMarker(target,amount,team,recipient){
  this.fx('bounty',target.x,target.y-target.h-5,team,1.15,48,{amount,recipient});
 }
 kill(t,source){if(!t.alive)return;t.alive=false;t.hp=0;onGadgetDestroyed(this,t);const hero=source.type==='hero'?source:source.owner;if(t.type!=='bull')this.fx('explosion',t.x,t.y-t.h*.4,t.team,.65,t.type==='hero'?85:t.type==='turret'?150:45);this.emitFrom('kill',t,{kind:t.type});
  if(t.type==='hero'){t.deaths++;t.respawn=6+Math.min(18,this.time/35);t.solar=Math.max(0,t.solar-25);if(source.team<2)this.teamKills[source.team]++;if(hero){hero.kills++;this.creditCrystals(hero,80);this.bountyMarker(t,80,hero.team,hero);}if(source.team<2)this.teamXP[source.team]+=85;this.feed.unshift({id:++this.killSequence,killerDef:hero?.def,sourceType:source.type,victimDef:t.def,victimTeam:t.team,time:this.time,killer:hero?HEROES[hero.def].name:(source.type==='boss'?'QUARRY KING':source.type.toUpperCase()),victim:HEROES[t.def].name,team:source.team,until:this.time+7});this.feed=this.feed.slice(0,4);}
  else if(t.type==='boss'){
   this.bossRespawn=this.time+QUARRY.respawn;
   this.teamXP[source.team]+=120;
   for(const h of this.entities.filter(e=>e.type==='hero'&&e.team===source.team)){
    const award=h===hero?QUARRY.reward:QUARRY.allyReward;
    this.creditCrystals(h,award);
   }
   this.bountyMarker(t,hero?QUARRY.reward:QUARRY.allyReward,source.team,hero);
   this.notify('QUARRY KING DEFEATED',(hero?HEROES[hero.def].name+' earned '+QUARRY.reward+' crystals. ':'')+'Allies +'+QUARRY.allyReward+' each.');
  }
  else if(t.type==='turret'){this.turretsDown[t.team]++;this.teamXP[1-t.team]+=150;for(const h of this.entities.filter(a=>a.type==='hero'&&a.team!==t.team))this.creditCrystals(h,95);this.bountyMarker(t,95,1-t.team);const core=this.entities.find(a=>a.type==='core'&&a.team===t.team);this.notify('TURRET DESTROYED',this.coreLocked(core)?'The lower route has one more gate. Keep pushing!':t.team===0?'Our core is exposed. Defend the base!':'Their core is exposed. Push the advantage!');}
  else if(t.type==='core'){this.winner=1-t.team;this.notify('CORE DESTROYED','The hollow belongs to you.');this.emit('victory',{team:this.winner});}
  else if(t.type==='creep'||t.type==='droid'){const reward=t.type==='creep'?(t.elite?32:18):t.siege?22:12;if(hero?.type==='hero'){
    this.creditCrystals(hero,reward);this.bountyMarker(t,reward,hero.team,hero);
   }else this.pickups.push({x:t.x,y:t.y-30,vy:-120,life:14,value:reward,team:source.team});if(source.team<2)this.teamXP[source.team]+=t.type==='creep'?10:8;if(t.type==='creep'&&hero?.rotation)hero.rotation.farmed++;
   if(t.type==='creep'&&hero)hero.hp=Math.min(hero.maxHp,hero.hp+140);}
  else if(hero?.type==='hero'&&t.owner&&hero.team!==t.team){this.creditCrystals(hero,5);this.bountyMarker(t,5,hero.team,hero);}
 }
 notify(text,sub){this.announcement={text,sub,until:this.time+3.7};}
 fx(type,x,y,team,life,r=20,extra={}){this.effects.push({type,x,y,team,life,maxLife:life,r,...extra});if(this.effects.length>360)this.effects.splice(0,30);}
 stepDynamite(s,dt){
  const travel=Math.min(dt,s.life);
  s.px=s.x;s.py=s.y;
  s.vy+=s.gravity*travel;
  const dx=s.vx*travel,dy=s.vy*travel;
  const wall=terrainHit(s.x,s.y,s.x+dx,s.y+dy,s.r,true);
  let first=wall?.t??1, direct=null;
  for(const t of this.entities){
   if(!t.alive||t.team===s.team)continue;
   let entry=0,exit=first;
   for(const [origin,delta,min,max] of [[s.x,dx,t.x-t.r-s.r,t.x+t.r+s.r],[s.y,dy,t.y-t.h-s.r,t.y+s.r]]){
    if(Math.abs(delta)<1e-8){if(origin<min||origin>max){entry=Infinity;break;}}
    else{
     const a=(min-origin)/delta,b=(max-origin)/delta;
     entry=Math.max(entry,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
    }
   }
   if(entry<=exit&&entry<first){first=entry;direct=t;}
  }
  s.x+=dx*first;s.y+=dy*first;s.life-=dt;
  if(!direct&&!wall&&s.life>0)return;
  s.life=0;
  for(const t of this.entities){
   if(!t.alive||t.team===s.team)continue;
   const y=this.targetY(t,s.y);
   if(t===direct||Math.hypot(t.x-s.x,y-s.y)<s.explode+t.r&&!terrainHit(s.x,s.y,t.x,y)){this.damage(t,s.damage,s.owner);applySlow(t,s.slow||0);}
  }
  this.fx('explosion',s.x,s.y,s.team,.5,s.explode);
  this.emit('blast',{x:s.x,y:s.y});
 }
 // A projectile consumes contacts in travel order, up to the first piece of cover.
 traceShot(s,endX,endY,motionFraction){
  const x=s.x,y=s.y,dx=endX-x,dy=endY-y;
  const wall=terrainHit(x,y,endX,endY,s.r);
  const limit=wall?.t??Infinity;
  let contacts;
  if(!s.timed)for(const target of this.entities){
   if(!target.alive||target.team===s.team||s.hit.has(target.id))continue;
   if(s.owner.type==='turret'&&Math.abs(target.y-s.owner.y)>TURRET_LANE_HEIGHT)continue;
   const t=projectileEntry(x,y,dx,dy,target,s.r,motionFraction);
   if(t<limit)(contacts??=[]).push({t,target});
  }
  if(contacts){
   contacts.sort((a,b)=>a.t-b.t);
   for(const {t,target} of contacts){
    if(!target.alive)continue;
    s.x=x+dx*t;s.y=y+dy*t;s.hit.add(target.id);
    if(s.explode){s.life=0;return;}
    this.damage(target,s.damage,s.owner,s.primary?'primary':'ability');
    applySlow(target,s.slow||0);
    if(s.knock){target.vx=Math.sign(s.vx)*s.knock;target.vy=-240;target.stun=.35;}
    if(s.flak){
     for(const other of this.entities){
      if(other===target||!other.alive||other.team===s.team||this.coreLocked(other))continue;
      const otherY=this.targetY(other,s.y);
      if(Math.hypot(other.x-s.x,otherY-s.y)<95&&!terrainHit(s.x,s.y,other.x,otherY))
       this.damage(other,s.damage*.25*s.flak,s.owner,'primary');
     }
     this.fx('explosion',s.x,s.y,s.team,.25,95);
    }
    this.fx('contactSpark',s.x,s.y,s.team,.16,16,{angle:Math.atan2(s.vy,s.vx)});
    if(s.extraHits>0)s.extraHits--;
    else if(!s.pierce){s.life=0;s.endedOnUnit=true;return;}
   }
  }
  s.x=wall?wall.x:endX;s.y=wall?wall.y:endY;
  if(wall){
   if(s.timed){s.resting=true;s.vx=0;s.vy=0;}
   else s.life=0;
  }
 }
 updateShots(dt,movingTargets=false){for(const s of this.shots){
   if(s.impact){this.stepDynamite(s,dt);continue;}
   s.px=s.x;s.py=s.y;
   if(s.barrelStart){
    const muzzleX=s.x,muzzleY=s.y;
    s.x=s.barrelStart.x;s.y=s.barrelStart.y;s.barrelStart=null;
    this.traceShot(s,muzzleX,muzzleY,0);
   }
   if(s.life>0){
    const speed=Math.hypot(s.vx,s.vy);
    const travel=s.remaining===undefined?Math.min(dt,s.life):Math.min(dt,s.remaining/(speed||1));
    if(!s.resting){
     s.vy+=(s.gravity||0)*travel;
     this.traceShot(s,s.x+s.vx*travel,s.y+s.vy*travel,movingTargets&&dt>0?travel/dt:0);
    }
    if(s.remaining===undefined)s.life-=dt;
    else s.remaining=Math.max(0,s.remaining-speed*travel);
   }
   if(s.remaining!==undefined && s.remaining<.001)s.life=0;
   if(s.y>MAP.floor||s.x<0||s.x>W)s.life=0;
   if(s.life<=0&&!s.explode&&!s.endedOnUnit)this.fx('trailEnd',s.x,s.y,s.team,.16,s.kind==='water'?17:12,{kind:s.kind,angle:Math.atan2(s.vy,s.vx)});
   if(s.life<=0&&s.explode&&!s.exploded){s.exploded=true;this.areaDamage(s.owner,s.x,s.y,s.explode,s.damage);if(s.stun)for(const t of this.enemies(s.owner,1000))if(Math.hypot(t.x-s.x,t.y-t.h*.5-s.y)<s.explode)t.stun=s.stun;this.fx(s.kind==='orb'?'shock':'explosion',s.x,s.y,s.team,.5,s.explode);if(s.cluster)for(let k=-1;k<=1;k++){this.areaDamage(s.owner,s.x+k*60,s.y+10,65,s.damage*.2);this.fx('explosion',s.x+k*60,s.y+10,s.team,.6,45);}this.emit('blast',{x:s.x,y:s.y});}
  }this.shots=this.shots.filter(s=>s.life>0);
 }
 updateEffects(dt){for(const f of this.effects){f.life-=dt;if(f.type==='cast'){f.delay-=dt;if(f.delay<=0&&!f.done){f.done=true;if(f.owner.alive)this.releaseAbility(f.owner,f.slot,f.aim);}}if(f.type==='meteor'){f.delay-=dt;if(f.delay<=0&&!f.done){f.done=true;this.areaDamage(f.owner,f.x,f.y,f.r,f.damage);this.fx('starburst',f.x,f.y,f.team,.5,f.r);this.emit('blast',{x:f.x,y:f.y});}}
   if(f.type==='heal'||f.type==='stasis'){f.pulse-=dt;if(f.pulse<=0){f.pulse=.25;for(const e of this.entities)if(e.alive&&e.type==='hero'&&Math.hypot(e.x-f.x,e.y-e.h*.5-f.y)<f.r){if(f.type==='heal'&&e.team===f.team)e.hp=Math.min(e.maxHp,e.hp+f.power*.25);if(f.type==='stasis'&&e.team!==f.team){e.slow=.5;this.damage(e,f.power*.25,f.owner);}}}}
  }this.effects=this.effects.filter(f=>f.life>0);}
 updatePickups(dt){for(const p of this.pickups){p.life-=dt;const previousY=p.y;p.vy+=400*dt;p.y+=p.vy*dt;
  if(p.vy>=0){for(const surface of PLATFORMS){const stop=surface.y-18;if(p.x>=surface.x&&p.x<=surface.x+surface.w&&previousY<=stop&&p.y>=stop){p.y=stop;p.vy=0;}}}const h=this.entities.filter(e=>e.alive&&e.type==='hero'&&distance({x:e.x,y:e.y-30},p)<150*(1+e.upgrades[3][4]*.4)).sort((a,b)=>distance(a,p)-distance(b,p))[0];if(h){const dx=h.x-p.x,dy=h.y-30-p.y;p.x+=dx*dt*9;p.y+=dy*dt*9;if(Math.abs(dx)+Math.abs(dy)<40){this.creditCrystals(h,p.value);p.life=0;this.fx('number',h.x,h.y-90,h.team,.8,0,{text:'+'+p.value,solar:true});}}}this.pickups=this.pickups.filter(p=>p.life>0);}
 updateHealthPacks(dt){for(const p of this.healthPacks){p.cooldown=Math.max(0,p.cooldown-dt);if(p.cooldown>0)continue;const h=this.entities.find(e=>e.alive&&e.type==='hero'&&e.hp<e.maxHp-5&&Math.hypot(e.x-p.x,e.y-e.h*.45-p.y)<42);if(h){h.hp=Math.min(h.maxHp,h.hp+p.amount);p.cooldown=p.respawn;this.fx('healthPickup',p.x,p.y,h.team,.65,40);}}}
 droidStep(e,dt){const targets=this.targets(e,e.siege?430:145).filter(t=>Math.abs(this.targetY(t,e.y-e.h*.5)-(e.y-e.h*.5))<125&&!terrainHit(e.x,e.y-25,t.x,this.targetY(t,e.y-25))).sort((a,b)=>distance(e,a)-distance(e,b));const target=targets[0];e.vx=target||e.stun>0?0:e.face*e.speed*(e.slow>0?(e.slowScale??.6):1);if(e.grounded&&obstacleAhead(e,e.face))e.vy=-610;
  if(e.lane===1&&((e.team===0&&e.x>MAP.upperExits[1])||(e.team===1&&e.x<MAP.upperExits[0]))){e.y+=8;e.drop=.3;e.lane=0;}e.drop=Math.max(0,(e.drop||0)-dt);this.physics(e,dt,e.drop>0||e.lane===0);
  if(target&&e.attackCD<=0&&e.stun<=0){e.attackCD=e.siege?1.4:.8;e.anim=.2;this.emitFrom('unitFire',e,{kind:e.siege?'siege':'droid'});if(e.siege)this.projectile(e,e.x,e.y-30,Math.atan2(this.targetY(target,e.y-30)-(e.y-30),target.x-e.x),550,100*(e.power||1),{r:9,life:1.2,kind:'orb'});else this.damage(target,36*(e.power||1),e,'primary');}
 }
 hasEscort(team,tower){
  return this.entities.some(d=>d.type==='droid'&&d.team===team&&d.alive&&Math.abs(d.y-tower.y)<130&&Math.abs(d.x-tower.x)<TURRET_RANGE-75&&!terrainHit(tower.x,tower.y-178,d.x,d.y-d.h*.55));
 }
 turretStep(e,dt){if(e.type==='sentry'){e.life-=dt;if(e.life<=0){e.alive=false;return;}this.physics(e,dt);}
  if(e.type==='core'&&this.coreLocked(e))return;
  const gate=e.type==='turret',range=e.reach||(gate?TURRET_RANGE:e.type==='core'?430:550);
  const y=e.y-(e.mountHeight??33);
  const targets=this.entities.filter(t=>{
   if(!t.alive||t.team===e.team||t.team===2||t.cloak>0||t.type==='core'||t.type==='turret')return false;
   if(gate&&Math.abs(t.y-e.y)>TURRET_LANE_HEIGHT)return false;
   const ty=t.y-t.h*.55;
   return Math.hypot(t.x-e.x,ty-y)<range && !terrainHit(e.x,y,t.x,ty);
  });
  targets.sort((a,b)=>(a.type==='droid'?0:1)-(b.type==='droid'?0:1)||distance(e,a)-distance(e,b));const target=targets[0];e.target=target;
  if(!target)return;
  const dx=target.x-e.x,dy=target.y-target.h*.55-y;
  e.aimAngle=Math.atan2(dy,dx);
  // Retract the barrel against very close targets so its muzzle cannot pass them.
  e.barrelReach=Math.min(e.barrelLength||0,Math.hypot(dx,dy)*.72);
  if(e.attackCD>0)return;e.attackCD=gate?.30:e.type==='sentry'?.55:.33;
  const speed=gate?1160:940;
  const muzzleX=e.x+Math.cos(e.aimAngle)*e.barrelReach,muzzleY=y+Math.sin(e.aimAngle)*e.barrelReach;
  let travel=range+(gate?0:45)-e.barrelReach;
  if(gate&&dy!==0){
   // End missed shots at the lane boundary, including steep shots at jumping heroes.
   const edgeY=e.y+(dy<0?-TURRET_LANE_HEIGHT-64:TURRET_LANE_HEIGHT);
   travel=Math.min(travel,(edgeY-muzzleY)/Math.sin(e.aimAngle));
  }
  this.projectile(e,muzzleX,muzzleY,e.aimAngle,speed,gate?67:e.type==='sentry'?40*e.power:55,{r:gate?9:7,life:travel/speed,kind:'turret'});this.emitFrom('unitFire',e,{kind:e.type});e.anim=.2;}
 creepStep(e,dt){const target=this.entities.find(t=>t.alive&&t.type==='hero'&&distance(e,t)<120);e.vx=clamp((e.home+Math.sin(this.time*1.2+e.id)*23-e.x)*3,-60,60);this.physics(e,dt);if(target&&e.attackCD<=0){e.attackCD=1.3;this.damage(target,25,e);}}
 botInput(e,dt){
  const duel=skirmishInput(this,e);
  if(duel)return duel;
  const tactic=rotationInput(this,e);
  if(tactic)return tactic;
  const s=this.stats(e),ratio=e.hp/e.maxHp;const atHome=Math.abs(e.x-MAP.shops[e.team])<180;if(ratio<.25)e.retreat=true;if(atHome&&ratio>.9)e.retreat=false;
  const origin={x:e.x,y:e.y-e.h*.5};let targets=this.targets(e,950).filter(t=>(t.type!=='creep'||ratio<.6)&&(t.type!=='boss'||Math.abs(e.y-t.y)<120&&Math.abs(e.x-t.x)<500)).sort((a,b)=>{const score=t=>Math.hypot(t.x-e.x,(t.y-e.y)*1.6)+(t.type==='hero'?-180:0)+(t.type==='turret'?80:0);return score(a)-score(b);});let target=targets[0];
  const rivalCore=this.entities.find(t=>t.type==='core'&&t.team!==e.team);let dest=MAP.cores[1-e.team],goalY=e.lane?MAP.upper:MAP.floor;
  const coreOpen=!this.coreLocked(rivalCore);
  // On respawn take the open approach. A bruiser sent back through the
  // canopy can miss several siege waves when both lower turrets are down.
  if(coreOpen&&(atHome||e.lane===1&&e.y>MAP.upper+150)){
   const lowerGuarded=this.entities.some(t=>t.alive&&t.type==='turret'&&t.team===rivalCore.team&&t.y===MAP.floor);
   if(!lowerGuarded)e.lane=0;
   else if(atHome&&e.runner)e.lane=1;
  }
  if(!e.retreat&&coreOpen&&Math.abs(rivalCore.x-e.x)<1000)target=rivalCore;
  // One hero on each crew maintains lane pressure instead of joining every chase.
  if(!e.retreat&&e.lane===1&&(!target||distance(e,target)>220)){
   const objective=coreOpen?rivalCore:this.entities.filter(t=>t.alive&&t.team!==e.team&&t.type==='turret'&&t.y===MAP.upper).sort((a,b)=>distance(e,a)-distance(e,b))[0];
   if(objective){dest=objective.x;goalY=objective.y;target=Math.abs(objective.x-e.x)<1000?objective:null;}
  }
  // Keep the upper-lane flanker on its route after opening a core; do not collapse both lanes into a permanent mid-lane fight.
  if(coreOpen){const exit=MAP.upperExits[1-e.team],upperRoute=e.lane===1&&(e.team===0?e.x<exit:e.x>exit);goalY=upperRoute?MAP.upper:MAP.floor;dest=upperRoute?exit+(e.team===0?90:-90):rivalCore.x;if(upperRoute)target=targets.find(t=>Math.abs(t.y-MAP.upper)<120)||null;}
  if(e.retreat){dest=MAP.shops[e.team];goalY=MAP.floor;}
  else if(target&&Math.abs(target.y-e.y)<250){dest=target.x;goalY=target.y;}
  let move=Math.sign(dest-e.x),jump=false,drop=false,attack=false,jumpHeld=false;const vertical=target?Math.abs(this.targetY(target,e.y-e.h*.5)-(e.y-e.h*.5)):0,desiredRange=s.range<150?Math.sqrt(Math.max(400,s.range*s.range-vertical*vertical))*.65:s.range*.6;
  if(target&&!e.retreat&&Math.abs(target.y-e.y)<150){const dx=target.x-e.x;if(Math.abs(dx)<desiredRange)move=Math.abs(dx)<desiredRange*.55?-Math.sign(dx):0;
   if(target.type==='turret'||target.type==='core'){const cover=this.hasEscort(e.team,target);if(!cover&&Math.abs(dx)<TURRET_RANGE+40&&ratio<.78){move=-Math.sign(dx);}}
   attack=distance(origin,{x:target.x,y:this.targetY(target,origin.y)})<s.range+40&&!terrainHit(origin.x,origin.y,target.x,this.targetY(target,origin.y));
  }
  if(target&&!e.retreat&&vertical<170&&terrainHit(origin.x,origin.y,target.x,this.targetY(target,origin.y))){move=Math.sign(target.x-e.x);if(e.grounded)jump=true;attack=false;}
  let launchPad=null;
  if(goalY<e.y-120&&!e.retreat){
   const pad=PADS.reduce((a,b)=>Math.abs(a-e.x)<Math.abs(b-e.x)?a:b);
   launchPad=pad;
   move=e.vy<0&&e.padCD>0?Math.sign(dest-e.x):Math.sign(pad-e.x)||e.face;
   // From a jungle catwalk the lift is below the bot. Descend the grates,
   // then release drop at the foot of the shaft so the launcher can engage.
   if(e.def!==4&&e.padCD<=0&&Math.abs(pad-e.x)<55&&e.y<MAP.floor-40)drop=true;
  }
  if(goalY>e.y+100&&e.grounded){const surface=standingPlatform(e);if(surface?.drop){drop=true;move=Math.sign(dest-e.x);}else if(surface){if(e.exitSurface!==surface.id){
    e.exitSurface=surface.id;
    e.exitEdge=Math.abs(e.x-surface.x)<Math.abs(e.x-surface.x-surface.w)?surface.x-48:surface.x+surface.w+48;
   }
   move=Math.sign(e.exitEdge-e.x);}}
  if(e.grounded&&obstacleAhead(e,move))jump=true;
  if(e.def===4){
   const ahead=e.x+move*(e.r*.65+30);
   const wall=move&&PLATFORMS.find(p=>p.solid&&p.kind==='cover'&&ahead>p.x&&ahead<p.x+p.w&&e.y>p.y+3&&e.y-e.h<p.y+p.h);
   if(wall)e.flightRoute={direction:move,edge:move>0?wall.x+wall.w+35:wall.x-35,altitude:wall.y-25,until:this.time+4};
   const route=e.flightRoute;
   if(route&&this.time<route.until&&(route.edge-e.x)*route.direction>0&&!e.retreat){
    jump=!e.flying;jumpHeld=e.y>route.altitude;move=route.direction;attack=false;
   }else if(launchPad!==null&&(e.y>=MAP.floor-40||e.padCD>0)){jump=!!e.flying;attack=false;}else if(goalY<e.y-120){jump=!e.flying;jumpHeld=true;move=Math.sign(dest-e.x);attack=false;}else if(e.flying&&e.y<goalY-30){jump=true;attack=false;}}
  if(e.def===5&&!e.grounded&&e.vy>0&&goalY<e.y+100)jumpHeld=true;
  if(goalY>=e.y-80&&e.y>MAP.floor-40&&PADS.some(x=>Math.abs(x-e.x)<50))drop=true;
  if(target&&target.type==='hero'&&e.grounded&&!e.retreat&&this.random()<dt*.45)jump=true;
  if(e.vy<0&&e.y<MAP.upper+40&&Math.abs(dest-e.x)<180)move=Math.sign(dest-e.x);
  e.aiTimer-=dt;if(e.aiTimer<=0){e.aiTimer=.18+this.random()*.12;e.botAim=target?{x:target.x+target.vx*.1+(this.random()-.5)*80,y:this.targetY(target,origin.y)+(this.random()-.5)*50}:{x:e.x+move*300,y:e.y-35};}
  const dir=e.team?-1:1;
  const gate=!e.retreat&&Math.abs(e.y-goalY)<125&&this.entities.find(t=>t.alive&&t.type==='turret'&&t.team!==e.team&&
   Math.abs(t.y-e.y)<100&&(t.x-e.x)*dir>-t.r*2&&(t.x-e.x)*dir<1700);
  let fallingBack=false;
  e.tactic=null;e.tacticLabel=e.retreat?'Return to base':e.lane?'Hold the canopy':'Push the lower lane';
  if(gate){
   const wave=leadingDroid(this,e,gate.y===MAP.upper?1:0);
   const siege=siegePosition(this,e,gate,wave);
   const vy=this.targetY(gate,origin.y),gap=(gate.x-e.x)*dir;
   const rival=targets.find(t=>t.team<2&&t.type!=='core'&&t.type!=='turret'&&Math.abs(t.y-e.y)<110&&
    Math.abs(t.x-e.x)<s.range&&!terrainHit(origin.x,origin.y,t.x,this.targetY(t,origin.y)));
   target=rival||gate;
   const delta=siege.x-e.x;
   fallingBack=delta*dir<-25;
   move=rival&&!fallingBack?0:Math.abs(delta)<20?0:Math.sign(delta);
   if(e.grounded&&move&&obstacleAhead(e,move))jump=true;
   const aimY=this.targetY(target,origin.y);
   e.botAim={x:target.x,y:aimY};
   attack=rival?true:siege.covered&&gap<s.range+(e.def===4?0:gate.r)-8&&!terrainHit(origin.x,origin.y,gate.x,vy);
   if(fallingBack&&e.def===4)attack=false;
   e.tactic='escort';e.tacticLabel=siege.covered?'Push behind droids':'Regroup with the next wave';
  }else if(target?.type==='core'&&!e.retreat&&Math.abs(e.y-target.y)<125){
   const gap=target.r+e.r+Math.min(155,s.range*.45),delta=target.x-dir*gap-e.x;
   move=Math.abs(delta)<18?0:Math.sign(delta);
   attack=Math.abs(target.x-e.x)<s.range+(e.def===4?0:target.r)-8&&!terrainHit(origin.x,origin.y,target.x,this.targetY(target,origin.y));
   e.botAim={x:target.x,y:this.targetY(target,origin.y)};
  }
  let aim=e.botAim||e.aim;
  const recall=e.retreat&&!atHome&&!this.enemies(e,600).some(t=>{
   const reach=t.type==='turret'?TURRET_RANGE:t.type==='hero'?500:t.siege?450:170;
   return Math.abs(t.x-e.x)<reach&&!terrainHit(t.x,this.targetY(t,origin.y),origin.x,origin.y);
  });
  if(recall||e.retreat&&e.atBase)move=0;
  const input={launchPad,move,jump,jumpHeld,drop,attack:attack&&!e.retreat,aim,recall};
  const coveredTarget=target?.type!=='turret'||this.hasEscort(e.team,target);
  return planCombat(this,e,coveredTarget?target:null,input,!!gate);
 }
 price(e,row,col){return 85+e.upgrades[row][col]*55+(row<2?15:0);}
 buy(e,row,col){if(!e.alive||!e.atBase)return {ok:false,reason:'Return to your base to buy upgrades.'};if(!getShopItems(e.def)[row]?.[col])return{ok:false,reason:'Unknown upgrade.'};const u=e.upgrades[row];if(u[col]>=2)return{ok:false,reason:'Fully upgraded.'};if(u[col]===0&&u.filter(n=>n>0).length>=3)return{ok:false,reason:'Three upgrades per row. Choose another row.'};const cost=this.price(e,row,col);if(e.solar<cost)return{ok:false,reason:'Not enough crystals.'};e.solar-=cost;u[col]++;if(row===3&&col===0)e.hp+=160;this.emitFrom('buy',e);return{ok:true};}
 botBuy(e){
  // A reliable primary gets the first wave through the camps. Specialize on the next supply visit.
  if(e.upgrades[2][0]<2&&this.buy(e,2,0).ok)return;
  const signature=[[0,2],[1,4],[1,5],[1,4],[0,5],[0,4]][e.def];
  const choices=[signature,[2,3],[3,0],[0,0],[1,0],[3,3],[2,1],[3,1]];
  for(const tier of [0,1])for(const [row,col] of choices){
   if(e.upgrades[row][col]===tier&&e.solar>=this.price(e,row,col)&&this.buy(e,row,col).ok)return;
  }
 }
 snapshot(){return{time:this.time,winner:this.winner,wave:this.wave,teamXP:this.teamXP,teamKills:this.teamKills,heroes:this.entities.filter(e=>e.type==='hero').map(e=>({id:e.id,hero:HEROES[e.def].id,team:e.team,player:e.player,x:Math.round(e.x),y:Math.round(e.y),hp:Math.round(e.hp),alive:e.alive,solar:Math.floor(e.solar),kills:e.kills,deaths:e.deaths,upgrades:e.upgrades,cd:e.cd})),structures:this.entities.filter(e=>e.type==='turret'||e.type==='core').map(e=>({id:e.id,type:e.type,team:e.team,hp:Math.round(e.hp),alive:e.alive})),droids:this.entities.filter(e=>e.type==='droid'&&e.alive).length};}
}
