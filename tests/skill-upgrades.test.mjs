import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {HEROES,MAP,SKILL_UPGRADES,getShopItems} from '../dist/data.js';
import {tickKit,tickGadget} from '../dist/kits.js';
import {upgradeIcon} from '../dist/upgrade-art.js';

function arena(def,slot,col,rank) {
 const g=new Game({hero:def}),p=g.player;
 g.entities=[p];g.healthPacks=[];g.waveIn=g.creepIn=1e9;
 p.x=3800;p.y=MAP.floor;p.vx=p.vy=0;p.grounded=true;p.safe=0;p.hp=p.maxHp-700;
 p.upgrades[slot][col]=rank;p.aim={x:p.x+900,y:p.y-p.h*.55};
 return {g,p,cast:()=>g.releaseAbility(p,slot,p.aim)};
}
function dummy(g,p,dx=80,team=1,dy=0,h=65) {
 const target=g.entity('droid',team,p.x+dx,p.y+dy,10000,25);
 Object.assign(target,{h,attackCD:1e9,speed:0,lane:0});return target;
}
const dealt=target=>target.maxHp-target.hp;
const gadget=(g,type)=>g.entities.find(e=>e.type===type&&e.alive);
function explodeDynamite(g,shot,target) {
 // Place a released stick on an unobstructed contact trajectory; the actual
 // swept-contact/explosion code decides damage, blast reach and status effects.
 Object.assign(shot,{x:target.x-40,y:target.y-target.h*.5,vx:400,vy:0,gravity:0,life:1});
 g.stepDynamite(shot,.1);
}
function duration(g,p,key) {
 let time=0;while(p[key]>0&&time<40){tickKit(g,p,.01,{});time+=.01;}return time;
}
function gadgetDuration(g,unit) {
 let time=0;while(unit.alive&&time<40){tickGadget(g,unit,.05);time+=.05;}return time;
}
function movement(g,p) {
 const start=p.x;for(let n=0;n<45;n++)g.heroStep(p,1/60,{move:1});return p.x-start;
}
function sampleReach(def,slot,col,rank,positions,configure,observe) {
 return positions.reduce((count,position)=>{
  const a=arena(def,slot,col,rank),target=configure(a,position);a.cast();
  return count+(observe(a,target)?1:0);
 },0);
}

// Each observer exercises a released skill, a target collision, movement,
// damage mitigation, or a ticking deployable. It does not read catalog deltas.
const observations=[
 [
  [
   a=>{const t=dummy(a.g,a.p);a.cast();explodeDynamite(a.g,a.g.shots[0],t);return dealt(t);},
   a=>{const direct=dummy(a.g,a.p),others=[100,125,150,175].map(x=>dummy(a.g,a.p,80+x));a.cast();explodeDynamite(a.g,a.g.shots[0],direct);return others.filter(t=>dealt(t)>0).length;},
   a=>{a.g.ability(a.p,0);return-a.p.cd[0];},
   a=>{a.cast();return a.g.shots.length;},
   a=>{a.cast();return Math.hypot(a.g.shots[0].vx,a.g.shots[0].vy);},
   a=>{const t=dummy(a.g,a.p);a.cast();explodeDynamite(a.g,a.g.shots[0],t);return t.slow;}
  ],
  [
   a=>{const t=dummy(a.g,a.p);a.cast();tickGadget(a.g,gadget(a.g,'bull'),.01);return dealt(t);},
   a=>{a.cast();const b=gadget(a.g,'bull');a.g.damage(b,100,{type:'droid',team:1});return b.hp;},
   a=>{a.cast();return gadgetDuration(a.g,gadget(a.g,'bull'));},
   a=>{a.cast();const b=gadget(a.g,'bull'),start=b.x;tickGadget(a.g,b,.1);return b.x-start;},
   a=>{a.cast();return a.p.shield;},
   a=>{a.g.ability(a.p,1);return-a.p.cd[1];}
  ]
 ],
 [
  [
   a=>{const t=dummy(a.g,a.p);a.cast();return dealt(t);},
   (a,rank)=>sampleReach(1,0,1,rank,[420,480,550],({g,p},x)=>dummy(g,p,x),(_,t)=>dealt(t)>0),
   a=>{const t=dummy(a.g,a.p);a.cast();return t.stun;},
   (a,rank)=>sampleReach(1,0,3,rank,[42,52,62],({g,p},offset)=>dummy(g,p,200,1,-offset,p.h),(_,t)=>dealt(t)>0),
   a=>{a.g.ability(a.p,0);return-a.p.cd[0];},
   a=>{const t=dummy(a.g,a.p);a.cast();return t.slow;}
  ],
  [
   a=>{a.cast();const d=gadget(a.g,'decoy');a.g.damage(d,100,{type:'droid',team:1});return d.hp;},
   a=>{a.cast();return duration(a.g,a.p,'cloak');},
   a=>{a.cast();return movement(a.g,a.p);},
   a=>{const t=dummy(a.g,a.p,60);a.cast();a.g.primary(a.p);return dealt(t);},
   a=>{const t=dummy(a.g,a.p,60);a.cast();a.g.damage(gadget(a.g,'decoy'),10000,t);return dealt(t);},
   a=>{a.cast();const before=a.p.hp;tickKit(a.g,a.p,.5,{});return a.p.hp-before;}
  ]
 ],
 [
  [
   a=>{const t=dummy(a.g,a.p);a.cast();return dealt(t);},
   a=>{const targets=[130,160,185].map(x=>dummy(a.g,a.p,x));a.cast();return targets.filter(t=>dealt(t)>0).length;},
   a=>{dummy(a.g,a.p);const hp=a.p.hp;a.cast();return a.p.hp-hp;},
   a=>{dummy(a.g,a.p);a.cast();return a.p.shield;},
   a=>{a.g.ability(a.p,0);return-a.p.cd[0];},
   a=>{const t=dummy(a.g,a.p);a.cast();return t.slow;}
  ],
  [
   a=>{const t=dummy(a.g,a.p);a.cast();tickKit(a.g,a.p,2,{});return dealt(t);},
   a=>{const targets=[210,235,270,305].map(x=>dummy(a.g,a.p,x));a.cast();tickKit(a.g,a.p,2,{});return targets.filter(t=>dealt(t)>0).length;},
   a=>{a.cast();return-duration(a.g,a.p,'explodeCharge');},
   a=>{a.cast();const hp=a.p.hp;tickKit(a.g,a.p,2,{});return a.p.hp-hp;},
   a=>{a.cast();return a.p.shield;},
   a=>{const t=dummy(a.g,a.p);a.cast();tickKit(a.g,a.p,2,{});return-t.vy;}
  ]
 ],
 [
  [
   a=>{const t=dummy(a.g,a.p,50);a.cast();a.g.heroStep(a.p,.02,{});return dealt(t);},
   a=>{a.cast();const start=a.p.x;for(let n=0;n<60&&a.p.dash>0;n++)a.g.heroStep(a.p,.01,{});return a.p.x-start;},
   a=>{const t=dummy(a.g,a.p,50);a.cast();a.g.heroStep(a.p,.02,{});return t.stun;},
   a=>{a.g.ability(a.p,0);return-a.p.cd[0];},
   a=>{a.cast();return a.p.shield;},
   a=>{const targets=[85,105,125].map(x=>dummy(a.g,a.p,x));a.cast();a.g.heroStep(a.p,.001,{});return targets.filter(t=>dealt(t)>0).length;}
  ],
  [
   a=>{const t=dummy(a.g,a.p,70);a.cast();tickKit(a.g,a.p,.02,{});return dealt(t);},
   a=>{const targets=[90,120,145,165].map(x=>dummy(a.g,a.p,x));a.cast();tickKit(a.g,a.p,.02,{});return targets.filter(t=>dealt(t)>0).length;},
   a=>{a.cast();return duration(a.g,a.p,'tornado');},
   a=>{const t=dummy(a.g,a.p),before=a.p.hp;a.cast();a.g.damage(a.p,300,t);return 300-(before-a.p.hp);},
   a=>{const t=dummy(a.g,a.p),start=t.x;a.cast();tickKit(a.g,a.p,.02,{});a.g.physics(t,.1);return start-t.x;},
   a=>{a.cast();return movement(a.g,a.p);}
  ]
 ],
 [
  [
   a=>{const t=dummy(a.g,a.p,40);a.cast();tickGadget(a.g,gadget(a.g,'mine'),.51);return dealt(t);},
   a=>{dummy(a.g,a.p,10);const targets=[120,160,185,210].map(x=>dummy(a.g,a.p,x));a.cast();tickGadget(a.g,gadget(a.g,'mine'),.51);return targets.filter(t=>dealt(t)>0).length;},
   (a,rank)=>sampleReach(4,0,2,rank,[80,100,120],({g,p},x)=>dummy(g,p,x,1,0,20),(a,t)=>{tickGadget(a.g,gadget(a.g,'mine'),.51);return dealt(t)>0;}),
   a=>{dummy(a.g,a.p,40);a.cast();const m=gadget(a.g,'mine');let time=0;while(m.alive&&time<1){tickGadget(a.g,m,.01);time+=.01;}return-time;},
   a=>{for(let n=0;n<7;n++)a.cast();return a.g.entities.filter(e=>e.type==='mine'&&e.alive).length;},
   a=>{const t=dummy(a.g,a.p,40);a.cast();tickGadget(a.g,gadget(a.g,'mine'),.51);return t.slow;}
  ],
  [
   a=>{a.cast();return duration(a.g,a.p,'timewarp');},
   a=>{const targets=[170,200,235].map(x=>dummy(a.g,a.p,x,1,0,a.p.h));a.cast();tickKit(a.g,a.p,.01,{});return targets.filter(t=>t.slow>0).length;},
   a=>{const t=a.g.spawnHero(0,1,false,false);t.x=a.p.x+100;t.y=a.p.y;t.safe=0;a.cast();tickKit(a.g,a.p,.01,{});return-a.g.stats(t).speed;},
   a=>{a.cast();a.g.primary(a.p);return-a.p.attackCD;},
   a=>{a.cast();const hp=a.p.hp;tickKit(a.g,a.p,.5,{});return a.p.hp-hp;},
   a=>{a.g.ability(a.p,1);return-a.p.cd[1];}
  ]
 ],
 [
  [
   a=>{const t=dummy(a.g,a.p,200);a.cast();tickGadget(a.g,gadget(a.g,'drone'),.01);for(let n=0;n<60;n++)a.g.updateShots(1/60);return dealt(t);},
   (a,rank)=>sampleReach(5,0,1,rank,[520,600,680],({g,p},x)=>dummy(g,p,x),(a)=>{tickGadget(a.g,gadget(a.g,'drone'),.01);return a.g.shots.length>0;}),
   a=>{a.cast();return gadgetDuration(a.g,gadget(a.g,'drone'));},
   a=>{dummy(a.g,a.p,200);a.cast();const d=gadget(a.g,'drone');tickGadget(a.g,d,.01);return-d.attackCD;},
   a=>{a.cast();return a.g.entities.filter(e=>e.type==='drone'&&e.alive).length;},
   a=>{a.cast();const hp=a.p.hp;for(const d of a.g.entities.filter(e=>e.type==='drone'))tickGadget(a.g,d,.5);return a.p.hp-hp;}
  ],
  [
   a=>{const t=dummy(a.g,a.p,100,0);t.hp-=1000;a.cast();const hp=t.hp;tickGadget(a.g,gadget(a.g,'healbot'),.5);return t.hp-hp;},
   a=>{const targets=[190,220,260].map(x=>dummy(a.g,a.p,45+x,0));targets.forEach(t=>t.hp-=1000);a.cast();tickGadget(a.g,gadget(a.g,'healbot'),.1);return targets.filter(t=>t.hp>9000).length;},
   a=>{a.cast();return gadgetDuration(a.g,gadget(a.g,'healbot'));},
   a=>{a.cast();const b=gadget(a.g,'healbot');a.g.damage(b,100,{type:'droid',team:1});return b.hp;},
   a=>{const t=dummy(a.g,a.p,100,0);t.hp-=1000;a.cast();return t.hp-9000;},
   a=>{const t=dummy(a.g,a.p,100,0);a.cast();tickGadget(a.g,gadget(a.g,'healbot'),.5);return t.shield;}
  ]
 ]
];

test('all six shops expose 72 uniquely named, illustrated skill choices',()=>{
 const names=[],images=[];
 for(let def=0;def<6;def++)for(let slot=0;slot<2;slot++){
  assert.equal(getShopItems(def)[slot].length,6);
  getShopItems(def)[slot].forEach((entry,col)=>{names.push(entry[0]);images.push(upgradeIcon(def,slot,col));assert.ok(entry[1].length>12);});
 }
 assert.equal(names.length,72);assert.equal(new Set(names).size,72);assert.equal(new Set(images).size,72);
});

for(let def=0;def<6;def++)for(let slot=0;slot<2;slot++)for(let col=0;col<6;col++){
 const name=SKILL_UPGRADES[def][slot][col][0];
 test(HEROES[def].name+' / '+HEROES[def].skills[slot].name+' / '+name+': both tiers change the real effect',()=>{
  const outcomes=[0,1,2].map(rank=>observations[def][slot][col](arena(def,slot,col,rank),rank));
  assert.ok(outcomes.every(Number.isFinite),'finite observations: '+outcomes);
  assert.ok(outcomes[1]>outcomes[0]+.00001,'tier one improves its effect: '+outcomes);
  assert.ok(outcomes[2]>outcomes[1]+.00001,'tier two improves its effect: '+outcomes);
 });
}

test('all hero skill rows retain the three-choice and two-tier purchase rules',()=>{
 for(let def=0;def<6;def++)for(let slot=0;slot<2;slot++){
  const {g,p}=arena(def,slot,0,0);p.atBase=true;p.solar=10000;
  for(const col of [0,2,5])assert.equal(g.buy(p,slot,col).ok,true);
  assert.equal(g.buy(p,slot,1).ok,false);
  for(const col of [0,2,5]){assert.equal(g.buy(p,slot,col).ok,true);assert.equal(g.buy(p,slot,col).ok,false);}
  assert.equal(p.upgrades[slot].filter(Boolean).length,3);
 }
});

test('Backstab boosts one cloak-breaking slash, not subsequent attacks',()=>{
 const a=arena(1,1,3,2),t=dummy(a.g,a.p,60);a.cast();a.g.primary(a.p);const first=dealt(t);
 a.p.attackCD=0;a.g.primary(a.p);assert.equal(dealt(t)-first,96);assert.equal(first,144);
});
test('Ink trap bursts exactly once on expiry and does not burst after its owner dies',()=>{
 const a=arena(1,1,4,2),t=dummy(a.g,a.p,60);a.cast();const d=gadget(a.g,'decoy');
 tickGadget(a.g,d,8);assert.equal(dealt(t),180);tickGadget(a.g,d,.1);assert.equal(dealt(t),180);
 const b=arena(1,1,4,2),victim=dummy(b.g,b.p,60);b.cast();b.p.alive=false;tickGadget(b.g,gadget(b.g,'decoy'),8);assert.equal(dealt(victim),0);
});
test('Tough hide requires a successful bite and Barrier mist respects its shield cap',()=>{
 const bite=arena(2,0,3,2);bite.cast();assert.equal(bite.p.shield,0);
 const a=arena(5,1,5,2),friend=dummy(a.g,a.p,100,0);a.cast();const bot=gadget(a.g,'healbot');bot.life=30;
 for(let n=0;n<200;n++)tickGadget(a.g,bot,.05);assert.equal(friend.shield,240);
 friend.shield=400;tickGadget(a.g,bot,.05);assert.equal(friend.shield,400,'do not reduce a larger shield from another source');
});
