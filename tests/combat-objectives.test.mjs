import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP, QUARRY, TURRET_RANGE, WEAPON_POSES} from '../dist/data.js';

function arena(hero) {
 const g=new Game({hero}), p=g.player;
 const tower=g.entities.find(e=>e.type==='turret' && e.team!==p.team && e.y===MAP.floor);
 g.entities=[p,tower];
 p.safe=0;p.face=1;p.y=tower.y;
 return {g,p,tower};
}

test('even with both reach upgrades every damaging primary exposes its user to turret fire',()=>{
 for(let hero=0;hero<6;hero++){
  const {g,p,tower}=arena(hero);
  p.upgrades[2][2]=p.upgrades[2][3]=2;
  const reach=g.stats(p).range,pose=WEAPON_POSES[hero];
  assert.ok(reach+pose.x+tower.r+12<TURRET_RANGE-60);
  for(const gap of [TURRET_RANGE+12,Math.round(reach*.85)]){
   p.x=tower.x-gap;p.attackCD=0;tower.attackCD=0;
   p.aim={x:tower.x,y:p.y-pose.y};
   const before=tower.hp;
   g.primary(p);
   for(let frame=0;frame<90;frame++)g.updateShots(1/60);
   if(gap>TURRET_RANGE||hero===5) assert.equal(tower.hp,before);
   else assert.ok(tower.hp<before,'within weapon range, hero '+hero);
   g.turretStep(tower,1/60);
   if(gap<TURRET_RANGE)assert.equal(tower.target,p);
   g.shots=[];
  }
 }
});

test('turret plating rewards a droid escort and only actual health damage triggers feedback',()=>{
 const {g,p,tower}=arena(0);
 p.x=tower.x-300;
 const start=tower.hp;
 g.damage(tower,100,p,'primary');
 assert.equal(start-tower.hp,34);
 assert.ok(g.impact.outgoing>0);
 g.entity('droid',p.team,tower.x-250,tower.y,420);
 const before=tower.hp;
 g.damage(tower,100,p,'primary');
 assert.equal(before-tower.hp,100);
 p.shield=200;g.damage(p,45,tower);
 assert.equal(g.impact.incoming,0);
 p.shield=0;g.damage(p,45,tower);
 assert.ok(g.impact.incoming>0 && g.impact.side===1);
});

test('lane turrets release targets on other decks, and missed bolts stay near their lane',()=>{
 for(const team of [0,1])for(const lane of [MAP.floor,MAP.upper]){
  const g=new Game(),p=g.player;
  const gate=g.entities.find(e=>e.team===team&&e.type==='turret'&&e.y===lane);
  g.entities=[p,gate];p.team=1-team;p.safe=0;p.x=gate.x+45;
  for(const y of [MAP.jungle,960,lane===MAP.upper?MAP.floor:MAP.upper]){
   p.y=y;g.turretStep(gate,1/60);
   assert.equal(gate.target,undefined);assert.equal(g.shots.length,0);
  }
  // Fire at a jumping hero, then let it escape while the bolt is in flight.
  p.y=lane-198;g.turretStep(gate,1/60);
  assert.equal(gate.target,p);assert.equal(g.shots.length,1);
  const bolt=g.shots[0],hp=p.hp;
  p.y=lane-265;
  for(let n=0;n<60;n++)g.updateShots(1/60);
  assert.equal(p.hp,hp);assert.equal(g.shots.length,0);
  assert.ok(bolt.y>=lane-290);
  p.y=lane;p.x=gate.x+TURRET_RANGE+5;g.turretStep(gate,1/60);
  assert.equal(gate.target,undefined);
 }
});

test('structure fire clears its muzzle at point blank and Inky reaches the outside armor',()=>{
 for(const team of [0,1])for(const type of ['core','turret']){
  const g=new Game({hero:1}),p=g.player;
  const structure=g.entities.find(e=>e.team===team && e.type===type && e.y===MAP.floor);
  const direction=team?-1:1;
  g.entities=[p,structure];p.team=1-team;p.safe=0;
  const mount=structure.y-structure.mountHeight;
  p.x=structure.x+direction*16;p.y=mount+p.h*.55;
  structure.attackCD=0;g.turretStep(structure,1/60);
  const shot=g.shots[0];
  assert.ok(Math.abs(Math.hypot(shot.x-structure.x,shot.y-mount)-structure.barrelReach)<1e-6);
  const start=p.hp;g.updateShots(1/60);assert.ok(p.hp<start);
  p.x=structure.x+direction*(structure.r+75);p.y=structure.y;p.aim={x:structure.x,y:p.y-45};
  const hp=structure.hp;g.primary(p);assert.ok(structure.hp<hp);
 }
});

test('boss marks a position before its slam, credits the killing team once, and respawns',()=>{
 const g=new Game({hero:0}),p=g.player,boss=g.entities.find(e=>e.type==='boss');
 p.x=QUARRY.x+185;p.y=QUARRY.y;p.safe=0;
 boss.attackCD=0;
 g.bossStep(boss,1/60);
 assert.equal(boss.windup,.8);
 const hp=p.hp;
 p.x+=195;g.bossStep(boss,.81);
 assert.equal(p.hp,hp);
 boss.attackCD=0;g.bossStep(boss,1/60);g.bossStep(boss,.81);
 assert.ok(p.hp<hp);
 const heroes=g.entities.filter(e=>e.type==='hero'),balances=heroes.map(h=>h.solar);
 g.damage(boss,10000,p);g.damage(boss,10000,p);
 heroes.forEach((h,i)=>assert.equal(h.solar-balances[i],h===p?QUARRY.reward:h.team===p.team?QUARRY.allyReward:0));
 assert.equal(g.bossRespawn,g.time+QUARRY.respawn);
 const marker=g.effects.find(f=>f.type==='bounty');
 assert.equal(marker.amount,QUARRY.reward);assert.equal(marker.x,boss.x);
 g.time=g.bossRespawn;g.step(1/60);
 assert.equal(g.entities.filter(e=>e.type==='boss'&&e.alive).length,1);
});

test('last hits pay the hero at the defeated unit, including a summoned attacker',()=>{
 const g=new Game(),p=g.player,drone=g.entity('drone',p.team,p.x,p.y,100);
 drone.owner=p;
 for(const [type,props,payout] of [['droid',{},12],['droid',{siege:true},22],['creep',{},18],['creep',{elite:true},32],['hero',{},80]]){
  const victim=type==='hero'?g.entities.find(t=>t.type==='hero'&&t.team!==p.team):g.entity(type,1,p.x+360,p.y,10);
  Object.assign(victim,props,{safe:0});
  const before=p.solar;
  g.damage(victim,5000,drone);g.damage(victim,5000,drone);
  assert.equal(p.solar-before,payout);
  const marker=g.effects.filter(f=>f.type==='bounty').at(-1);
  assert.equal(marker.recipient,p);assert.equal(marker.x,victim.x);
  assert.equal(marker.amount,payout);assert.equal(g.pickups.length,0);
 }
 const droid=g.entity('droid',0,p.x,p.y,400);
 g.kill(g.entity('droid',1,p.x+80,p.y,10),droid);
 assert.equal(g.pickups[0].value,12);
});
