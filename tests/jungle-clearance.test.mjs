import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP,W,PLATFORMS,PADS} from '../dist/data.js';

test('jungle ascent decks have room for a hero and a single jump under solid roofs',()=>{
 const climb=/-(pump-step|lower-step|middle-step|high-step|relay-\d|grotto-landing|lookout-turn)/;
 for(const deck of PLATFORMS.filter(p=>climb.test(p.id))){
  for(const roof of PLATFORMS.filter(p=>p.solid && p.y<deck.y)){
   // Include the largest actor's horizontal collision radius at deck edges.
   if(roof.x>=deck.x+deck.w+26 || roof.x+roof.w<=deck.x-26)continue;
   assert.ok(deck.y-roof.y-roof.h>=290,deck.id+' under '+roof.id);
  }
 }
});

test('all six kits can climb either jungle staircase to the canopy without a pad',()=>{
 for(const side of [0,1])for(let hero=0;hero<6;hero++){
  const g=new Game({hero}),p=g.player;
  g.entities=[p];g.creepIn=g.waveIn=1e6;
  p.x=side?W-5485:5485;p.y=MAP.floor;p.grounded=true;
  function ascend(target){
   const start=p.y;
   g.step(1/60,{jump:true,jumpHeld:true});
   for(let frame=0;frame<200 && !p.grounded;frame++){
    const stopFlight=p.flying && p.y<target-12;
    g.step(1/60,{jump:stopFlight,jumpHeld:p.flying && !stopFlight});
   }
   assert.ok(p.grounded && p.y<=target,'kit '+hero+' climbing from '+start+' to '+target+', reached '+p.y);
  }
  for(const level of [1430,1350,1280,1160,1050,960])if(p.y>level)ascend(level);
  assert.equal(p.y,960);
  const move=side?1:-1;
  const turn=side?W-5210:5210;
  for(let frame=0;frame<140 && (turn-p.x)*move>0;frame++)g.step(1/60,{move});
  assert.ok(Math.abs(p.x-turn)<10 && p.grounded);
  for(const level of [845,735,630,MAP.upper])if(p.y>level)ascend(level);
  assert.ok(p.padCD<=0);assert.equal(p.y,MAP.upper);
 }
});

test('a full-speed launch follows its rising arc without clipping a roof',()=>{
 for(const pad of PADS)for(const move of [-1,1])for(let hero=0;hero<6;hero++){
  const g=new Game({hero}),p=g.player;
  g.entities=[p];g.waveIn=g.creepIn=1e6;
  p.x=pad-move*252;p.y=MAP.floor;p.grounded=true;
  let launched=false;
  for(let frame=0;frame<300;frame++){
   const previous=p.vy;
   g.step(1/60,{move});
   launched ||= p.padCD>0;
   // Gravity adds 30 units/s each frame. A roof zeroes upward speed early.
   if(launched && previous < -31)assert.ok(p.vy<0,'roof hit above pad '+pad+' by kit '+hero);
   if(launched && p.grounded)break;
  }
  assert.ok(launched && p.grounded && p.y<=MAP.upper);
 }
});
