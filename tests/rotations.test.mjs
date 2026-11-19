import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP,PLATFORMS} from '../dist/data.js';

test('dynamite bursts at the first enemy, solid wall, floor or descending grate crossing',()=>{
 const grate=PLATFORMS.find(p=>p.id==='west-shaft');
 const block=PLATFORMS.find(p=>p.id==='west-cover');
 const examples=[
  {x:880,y:MAP.floor-30,vx:0,vy:1800,contactY:MAP.floor-7},
  {x:block.x-40,y:block.y+36,vx:1800,vy:0,contactX:block.x-7},
  {x:grate.x+60,y:grate.y-30,vx:0,vy:1800,contactY:grate.y-7},
  {x:4000,y:MAP.floor-40,vx:3000,vy:0,enemy:true,contactX:4027}
 ];
 for(const example of examples){
  const g=new Game(),p=g.player;
  g.entities=[p];
  const target=example.enemy?g.entity('droid',1,4058,MAP.floor,400,24):null;
  if(target)target.h=60;
  g.releaseAbility(p,0,p.aim);
  const stick=g.shots[0];g.shots=[stick];
  Object.assign(stick,{...example,gravity:0,life:1.4});
  g.updateShots(.05);
  assert.equal(g.shots.length,0);
  const blast=g.effects.find(f=>f.type==='explosion');
  if(example.contactX!==undefined)assert.ok(Math.abs(blast.x-example.contactX)<.01);
  if(example.contactY!==undefined)assert.ok(Math.abs(blast.y-example.contactY)<.01);
  if(target)assert.equal(target.hp,300);
 }
});

test('a gate defender without a wave regroups, then takes a firing position outside the plating',()=>{
 const g=new Game({hero:1}),p=g.player;
 const gate=g.entities.find(t=>t.type==='turret'&&t.team===1&&t.x===MAP.outerGates[1]);
 g.entities=g.entities.filter(e=>e===p||e.type==='core'||e.type==='turret');
 p.y=gate.y;p.x=gate.x-990;p.lane=0;p.grounded=true;
 assert.equal(g.botInput(p,1/60).move,-1);
 p.x-=30;assert.equal(g.botInput(p,1/60).move,-1,'crossing detection range keeps the regroup order');
 const cover=g.entity('droid',0,gate.x-140,gate.y,400);
 Object.assign(cover,{lane:0,h:36});
 assert.equal(g.botInput(p,1/60).move,1);
 p.x=gate.x-176;const atk=g.botInput(p,1/60);
 assert.equal(atk.move,0);assert.equal(atk.attack,true);assert.ok(gate.x-p.x>gate.r+p.r);
 p.x=gate.x-10;assert.equal(g.botInput(p,1/60).move,-1);
});

test('both runners farm, contest the same boss, return to their droids and threaten a gate',()=>{
 const g=new Game({hero:0,spectate:true,seed:42});
 const farm=new Set(),contest=new Set(),escorts=new Set();
 let waveHit=false;
 const damage=g.damage.bind(g);
 g.damage=(target,amount,source,kind)=>{
  const hp=target.hp;
  damage(target,amount,source,kind);
  if(!source.runner||target.hp>=hp)return;
  if(source.tactic==='farm'&&target.type==='creep')farm.add(source.team);
  if(source.tactic==='boss'&&target.type==='boss')contest.add(source.team);
  if(source.tactic==='escort'&&target.type==='turret'&&g.hasEscort(source.team,target))waveHit=true;
 };
 // Allow for a second escorted wave when the first one is intercepted at midfield.
 for(let i=0;i<60*210&&!waveHit;i++){
  g.step(1/60);
  if(i%20===0)for(const h of g.entities.filter(t=>t.runner&&t.alive&&t.rotation?.stage==='escort')){
   const droidAhead=g.entities.some(d=>d.type==='droid'&&d.team===h.team&&d.alive&&Math.abs(h.y-d.y)<75&&(d.x-h.x)*(h.team?-1:1)>0&&Math.abs(d.x-h.x)<190);
   if(droidAhead)escorts.add(h.team);
  }
 }
 assert.equal(farm.size,2);assert.equal(contest.size,2);
 assert.equal(escorts.size,2);assert.ok(waveHit);
});
