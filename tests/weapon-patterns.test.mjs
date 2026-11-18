import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP,WEAPON_POSES} from '../dist/data.js';

function encounter(def,rank){
 const g=new Game({hero:def}),p=g.player;
 g.entities=[p];p.x=600;p.y=MAP.floor;p.upgrades[2][3]=rank;
 p.aim={x:p.x+300,y:p.y-WEAPON_POSES[def].y};
 const dummy=(offset,team=1)=>{const e=g.entity('droid',team,p.x+offset,p.y,1000,20);e.h=145;return e;};
 const fire=()=>{g.primary(p);for(let i=0;i<50;i++)g.updateShots(1/60);};
 return {g,p,dummy,fire};
}

test('Zip can penetrate two extra targets with tier two Through stamp',()=>{
 for(const rank of [0,1,2]){
  const {dummy,fire}=encounter(0,rank),line=[dummy(140),dummy(220),dummy(300)];
  fire();assert.equal(line.filter(d=>d.hp<1000).length,rank+1);
 }
});

test('Inky can backhand a target and Chomp can splash a second target',()=>{
 const a=encounter(1,1),behind=a.dummy(-53);a.fire();assert.ok(behind.hp<1000);
 const b=encounter(2,2),direct=b.dummy(175),near=b.dummy(215);b.fire();
 assert.ok(direct.hp<near.hp&&near.hp<1000);
});

test('Skip splits the blaster and Wick arcs to a second enemy',()=>{
 const a=encounter(3,1);a.g.primary(a.p);assert.equal(a.g.shots.length,3);
 assert.ok(a.g.shots[1].vy<a.g.shots[0].vy&&a.g.shots[2].vy>a.g.shots[0].vy);
 const b=encounter(4,1),first=b.dummy(130),other=b.dummy(190);b.fire();
 assert.ok(first.hp<other.hp&&other.hp<1000);
});

test('Piper can relay healing, recover health and shield the first ally',()=>{
 const {p,dummy,fire}=encounter(5,1),first=dummy(130,0),other=dummy(200,0);
 p.upgrades[2][4]=p.upgrades[2][5]=1;p.hp=500;first.hp=other.hp=300;
 // Cross the raised emitter's line of sight.
 first.h=other.h=210;fire();
 assert.ok(first.hp>other.hp&&other.hp>300);assert.ok(p.hp>500);assert.equal(first.shield,6);
});
