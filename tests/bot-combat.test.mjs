import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP} from '../dist/data.js';
import {planCombat} from '../dist/bot-combat.js';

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
