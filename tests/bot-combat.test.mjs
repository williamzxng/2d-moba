import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP,PADS} from '../dist/data.js';
import {planCombat} from '../dist/bot-combat.js';

test('each lower-lane kit deliberately hops an unwanted pad and lands on the far side',()=>{
 for(let def=0;def<6;def++)for(const dir of [-1,1]){
  const g=new Game({hero:def}),p=g.player;
  g.entities=g.entities.filter(t=>t===p||t.type==='turret'||t.type==='core');
  g.waveIn=g.creepIn=1e5;
  const pad=PADS[dir===1?0:4];
  Object.assign(p,{team:dir===1?0:1,human:false,runner:false,lane:0,x:pad-dir*145,grounded:true});
  let clearance=0;
  for(let frame=0;frame<150&&(p.x-pad)*dir<125;frame++){
   g.step(1/60);
   if(Math.abs(p.x-pad)<30)clearance=Math.max(clearance,MAP.floor-p.y);
   assert.ok(p.padCD<=0);
  }
  assert.ok(clearance>22,'kit '+def+' clears the pad');
  assert.ok((p.x-pad)*dir>=125&&p.grounded);
 }
});

function lowerLaneDuel(def){
 const g=new Game({hero:[0,2,5].includes(def)?1:0}),player=g.player;
 const bot=g.entities.find(unit=>unit.def===def);
 g.entities=g.entities.filter(unit=>unit===player||unit===bot||unit.type==='turret'||unit.type==='core');
 g.waveIn=g.creepIn=1e5;
 for(const [unit,x] of [[player,6100],[bot,6560]]){
  Object.assign(unit,{x,y:MAP.floor,safe:0,grounded:true});
 }
 return {g,player,bot};
}

test('all six heroes pursue and deal return damage when a player fires on them in the lower lane',()=>{
 for(let def=0;def<6;def++){
  const {g,player,bot}=lowerLaneDuel(def);
  g.damage(bot,50,player,'primary');
  const order=g.botInput(bot,1/60);
  assert.equal(bot.duelTarget,player);
  assert.equal(order.move,-1);
  const start=bot.x;
  for(let frame=0;frame<180;frame++)g.step(1/60,{});
  assert.ok(bot.x<start-60,'the defender closed the gap: '+def);
  assert.ok(player.hp<player.maxHp,'the defender landed damage: '+def);
 }
});

test('Skip breaks formation, casts on the attacker, and gives up the chase after losing sight',()=>{
 const {g,player,bot}=lowerLaneDuel(3);
 const droid=g.entity('droid',player.team,bot.x-70,MAP.floor,450);
 bot.tactic='escort';
 g.damage(bot,45,player,'primary');
 g.damage(bot,20,droid,'primary');
 assert.equal(g.botInput(bot,1/60).aim.x,player.x);
 assert.equal(bot.duelTarget,player);
 for(let frame=0;frame<100;frame++)g.step(1/60,{});
 assert.ok(g.events.some(event=>event.id===bot.id&&event.type==='ability'));
 player.cloak=4;
 g.botInput(bot,1/60);
 assert.equal(bot.duelTarget,null);
});

test('an enemy fleeing behind an uncovered turret cannot bait Skip into a dash',()=>{
 const {g,player,bot}=lowerLaneDuel(3);
 const gate=MAP.outerGates[player.team];
 player.x=gate+590;bot.x=gate+800;
 g.damage(bot,50,player,'primary');
 const order=g.botInput(bot,1/60);
 assert.ok(order.move>=0);
 assert.ok(!order.skill0);
 assert.ok(order.attack);
});

test('Skip reserves the tornado for contact and spaces its cast after a dash',()=>{
 const g=new Game({hero:3}),e=g.player;
 e.x=4000;e.y=MAP.floor;
 const rival=g.entity('droid',1,e.x+265,e.y,500,24);
 rival.h=50;
 let input=planCombat(g,e,rival,{});
 assert.ok(input.skill0);assert.ok(!input.skill1);
 g.ability(e,0,input.skillAim);
 rival.x=e.x+65;
 assert.ok(!planCombat(g,e,rival,{}).skill1,'the dash windup is still playing');
 e.castTime=.1;
 assert.ok(planCombat(g,e,rival,{}).skill1);
 rival.x=e.x+265;e.cd[0]=0;
 assert.ok(!planCombat(g,e,rival,{},true).skill0,'stay in formation at a gate');
});

test('Zip’s first jump keeps its launch speed and his second jump rises higher',()=>{
 const g=new Game({hero:0}),p=g.player;
 g.entities=[p];g.waveIn=g.creepIn=1e6;
 p.x=4000;p.y=MAP.floor;p.grounded=true;
 const dt=1/60,speed=g.stats(p).jump;
 g.step(dt,{jump:true});
 assert.equal(p.vy,-speed+1800*dt);
 while(p.vy<0)g.step(dt);
 const apex=p.y;
 g.step(dt,{jump:true});
 assert.equal(p.vy,-speed*1.12+1800*dt);
 while(p.vy<0)g.step(dt);
 assert.ok(apex-p.y>(MAP.floor-apex)*1.2);
});

test('an upper-lane bot on the quarry catwalk drops to the pad and rides it up',()=>{
 const g=new Game({hero:2}),p=g.player;
 g.entities=g.entities.filter(t=>t===p||t.type==='turret'||t.type==='core');
 g.waveIn=g.creepIn=1e6;
 Object.assign(p,{x:PADS[1],y:960,lane:1,human:false,runner:false,grounded:true});
 let launched=false;
 for(let frame=0;frame<270&&p.y>MAP.upper;frame++){
  g.step(1/60);
  if(p.padCD>0)launched=true;
 }
 assert.ok(launched);assert.ok(p.y<=MAP.upper);
});
