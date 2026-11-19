import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP} from '../dist/data.js';
import {WORLD_ZOOM} from '../dist/camera.js';

function setup(){
 const g=new Game(),owner=g.player;g.entities=[owner];
 const enemy=(x,y=MAP.floor)=>g.entity('droid',1,x,y,500,19);
 const shoot=(x,y,opts={})=>g.projectile(owner,x,y,0,3000,70,{primary:true,r:4,...opts});
 return {g,enemy,shoot};
}

test('shots hit the first enemy before cover even with reverse entity order',()=>{
 const {g,enemy,shoot}=setup();
 const behind=enemy(3370),second=enemy(3280),first=enemy(3230);
 shoot(3160,MAP.floor-44);g.updateShots(.10);
 assert.deepEqual([first.hp,second.hp,behind.hp],[430,500,500]);
 const hit=g.effects.find(f=>f.type==='contactSpark');assert.equal(hit.x,3196);
 assert.equal(g.shots.length,0);
});

test('piercing rounds hit each enemy once in order and stop on cover',()=>{
 const {g,enemy,shoot}=setup();
 const behind=enemy(3370),b=enemy(3270),a=enemy(3200);
 shoot(3150,MAP.floor-40,{extraHits:2});
 g.updateShots(.02);g.updateShots(.12);
 assert.deepEqual([a.hp,b.hp,behind.hp],[430,430,500]);
 assert.equal(g.shots.length,0);
});

test('a projectile catches a crossing body and point-blank barrel contact',()=>{
 const {g,enemy,shoot}=setup();
 const crossing=enemy(1270,1180);crossing.stepDY=140;
 shoot(1200,1090);g.updateShots(.05,true);assert.equal(crossing.hp,430);
 const near=enemy(1610,1000);shoot(1670,975,{barrelStart:{x:1560,y:975}});
 g.updateShots(.016);assert.equal(near.hp,430);assert.equal(g.shots.length,0);
});

test('the head above a hero’s movement hull takes a hit, and shots above it miss',()=>{
 const {g,shoot}=setup();const zip=g.spawnHero(0,1,false,false);
 Object.assign(zip,{x:1400,y:1000,face:1,safe:0});const before=zip.hp;
 shoot(1310,885);g.updateShots(.06);assert.ok(zip.hp<before);
 const hp=zip.hp;shoot(1310,858);g.updateShots(.06);assert.equal(zip.hp,hp);
 assert.equal(WORLD_ZOOM,.75);
});
