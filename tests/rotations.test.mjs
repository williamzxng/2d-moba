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
 for(let i=0;i<60*180&&!waveHit;i++){
  g.step(1/60);
  if(i%20===0)for(const h of g.entities.filter(t=>t.runner&&t.alive&&t.rotation?.stage==='escort')){
   const droidAhead=g.entities.some(d=>d.type==='droid'&&d.team===h.team&&d.alive&&Math.abs(h.y-d.y)<75&&(d.x-h.x)*(h.team?-1:1)>0&&Math.abs(d.x-h.x)<190);
   if(droidAhead)escorts.add(h.team);
  }
 }
 assert.equal(farm.size,2);assert.equal(contest.size,2);
 assert.equal(escorts.size,2);assert.ok(waveHit);
});
