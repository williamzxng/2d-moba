import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';
import {MAP,PADS,PLATFORMS} from '../dist/data.js';
import {terrainHit} from '../dist/collision.js';
const advance=(g,s,input={})=>{for(let i=0;i<Math.ceil(s*60);i++)g.step(1/60,input);};
function arena(def=0){const g=new Game({hero:def}),p=g.player;g.entities=[p];g.waveIn=g.creepIn=1e6;p.x=3800;p.y=MAP.floor;p.safe=0;p.aim={x:4100,y:MAP.floor-36};return{g,p};}
test('a running hero clears every launch shaft from either approach',()=>{
 for(const pad of PADS) for(const move of [-1,1]) for(let hero=0;hero<6;hero++){
  const {g,p}=arena(hero);
  p.x=pad-move*39;
  let launched=false;
  for(let frame=0;frame<240;frame++){
   g.step(1/60,{move});
   launched ||= p.padCD>0;
   if(launched && p.grounded) break;
  }
  assert.ok(launched && p.grounded && p.y<=MAP.upper,`hero ${hero}, pad ${pad}, direction ${move}`);
 }
});
function dummy(g,x=4000,team=1){const t=g.entity('droid',team,x,MAP.floor,4000,25);Object.assign(t,{speed:0,lane:0,h:65,attackCD:1e6});return t;}
test('Zip’s bull detonates once at its endpoint on expiry or destruction',()=>{
 for(const destroyed of [false,true]){
  const {g,p}=arena();
  g.releaseAbility(p,1,p.aim);
  const bull=g.entities.find(e=>e.type==='bull');
  assert.equal(bull.life,1.6);
  advance(g,destroyed?.25:1.59);
  assert.ok(bull.alive);
  const enemy=dummy(g,bull.x+70),ally=dummy(g,bull.x+60,0),outside=dummy(g,bull.x+230);
  if(destroyed)g.damage(bull,5000,enemy);
  advance(g,.08);
  assert.equal(bull.alive,false);
  assert.equal(enemy.hp,3920);
  assert.equal(ally.hp,4000);
  assert.equal(outside.hp,4000);
  const blasts=g.effects.filter(f=>f.type==='explosion'&&f.r===128);
  assert.equal(blasts.length,1);
  assert.equal(blasts[0].x,bull.x);
 }
});
test('solid land blocks dropping, side movement, head bumps and fire; grates pass upward',()=>{const{g,p}=arena(),rock=PLATFORMS.find(p=>p.id==='west-base-island');p.x=rock.x+150;p.y=rock.y;p.grounded=true;advance(g,.5,{drop:true});assert.equal(p.y,rock.y);p.x=rock.x-30;p.y=rock.y+90;p.vx=400;p.vy=0;g.physics(p,.05);assert.ok(p.x<=rock.x-p.r*.65+.01);p.x=rock.x+150;p.y=rock.y+rock.h+p.h+25;p.vy=-700;g.physics(p,.05);assert.equal(p.y,rock.y+rock.h+p.h);assert.equal(p.vy,0);p.x=PADS[0];p.y=MAP.upper+100;p.vy=-900;for(let n=0;n<10;n++)g.physics(p,.016);assert.ok(p.y<MAP.upper);assert.ok(terrainHit(rock.x+150,MAP.upper+300,rock.x+150,MAP.upper-200));assert.equal(terrainHit(PADS[0],MAP.upper+300,PADS[0],MAP.upper-200),null);});
test('health caches heal once, respawn, and remain available to full-health heroes',()=>{const{g,p}=arena();const h=g.healthPacks[0];p.x=h.x;p.y=275;p.hp=p.maxHp;g.updateHealthPacks(.1);assert.equal(h.cooldown,0);p.hp-=600;g.updateHealthPacks(.1);assert.equal(p.hp,p.maxHp-180);assert.equal(h.cooldown,20);g.updateHealthPacks(1);assert.equal(p.hp,p.maxHp-180);g.updateHealthPacks(20);assert.equal(p.hp,p.maxHp);assert.equal(h.cooldown,20);assert.equal(MAP.health.length,6);});
test('Rook throws three impact dynamites and the bull damages, pushes and absorbs fire',()=>{const{g,p}=arena();g.releaseAbility(p,0,p.aim);assert.equal(g.shots.length,3);assert.ok(g.shots.every(s=>s.impact&&s.explode>0));advance(g,1.2);assert.equal(g.shots.length,0);const target=dummy(g,3940);g.releaseAbility(p,1,p.aim);const bull=g.entities.find(e=>e.type==='bull');advance(g,.2);assert.ok(target.hp<4000);assert.ok(target.x>3940);const hp=bull.hp;g.damage(bull,50,target,'primary');assert.ok(bull.hp<hp);});
test('Vex tongue pulls the first enemy, decoy stays behind and firing breaks cloak',()=>{const{g,p}=arena(1),target=dummy(g,4080),rear=dummy(g,4140);g.releaseAbility(p,0,p.aim);assert.ok(target.hp<4000);assert.equal(rear.hp,4000);advance(g,.3);assert.ok(target.x<3920);g.releaseAbility(p,1,p.aim);assert.equal(p.cloak,7);const decoy=g.entities.find(e=>e.type==='decoy'),x=decoy.x;advance(g,.3,{move:-1});assert.equal(decoy.x,x);assert.ok(p.x<x);g.primary(p);assert.equal(p.cloak,0);});
test('Bront bite steals health and overload has a full warning before radial damage and self cost',()=>{const{g,p}=arena(2),target=dummy(g,3900);p.hp-=500;g.releaseAbility(p,0,p.aim);assert.equal(target.hp,3790);assert.equal(p.hp,p.maxHp-290);g.releaseAbility(p,1,p.aim);const before=target.hp;advance(g,1.4);assert.equal(target.hp,before);const hp=p.hp;advance(g,.15);assert.ok(target.hp<before);assert.ok(p.hp<hp-170);assert.ok(g.effects.some(e=>e.type==='explosion'));});
test('Nova dashes in aim direction, stuns and stays invulnerable briefly; tornado follows',()=>{const{g,p}=arena(3),target=dummy(g,3910);g.releaseAbility(p,0,p.aim);assert.ok(p.safe>0);advance(g,.12);assert.ok(p.x>3880);assert.ok(target.stun>0);assert.ok(target.hp<4000);p.x=3800;p.dash=0;target.x=3870;g.releaseAbility(p,1,p.aim);const hp=target.hp;advance(g,.35,{move:1});assert.ok(target.hp<hp);assert.ok(p.tornado>0);});
test('Mox laser damages and roots, jump toggles flight, mine arms and time warp slows',()=>{const{g,p}=arena(4),target=dummy(g,4070);advance(g,.2,{attack:true,move:1,aim:p.aim});assert.ok(target.hp<4000);assert.equal(p.x,3800);advance(g,.2);g.step(1/60,{jump:true,jumpHeld:true});assert.equal(p.flying,true);assert.ok(p.vy<0);g.step(1/60,{jump:true});assert.equal(p.flying,false);p.y=MAP.floor;p.vy=0;target.x=3850;g.releaseAbility(p,0,p.aim);const mine=g.entities.find(e=>e.type==='mine'),hp=target.hp;advance(g,.4);assert.equal(mine.alive,true);advance(g,.15);assert.equal(mine.alive,false);assert.ok(target.hp<hp);g.releaseAbility(p,1,p.aim);advance(g,.1);assert.ok(target.slow>0);});
test('Luma primary heals allies without hurting enemies, drones attack and healbot restores nearby crew',()=>{const{g,p}=arena(5),ally=dummy(g,3900,0),enemy=dummy(g,4070);ally.hp=3000;p.aim={x:ally.x,y:ally.y-ally.h*.55};g.primary(p);assert.equal(ally.hp,3028);assert.equal(enemy.hp,4000);p.attackCD=0;g.primary(p);assert.equal(enemy.hp,4000);g.releaseAbility(p,0,p.aim);assert.equal(g.entities.filter(e=>e.type==='drone').length,3);g.releaseAbility(p,1,p.aim);p.hp-=400;advance(g,1);assert.ok(enemy.hp<4000);assert.ok(ally.hp>3056);assert.ok(p.hp>p.maxHp-300);const bot=g.entities.find(e=>e.type==='healbot');g.damage(bot,10000,enemy);assert.equal(bot.alive,false);});
test('launcher routes reach the upper lane and both droid teams jump solid cover',()=>{for(const team of[0,1]){const{g}=arena();const d=g.entity('droid',team,team?9950:3250,MAP.floor,400,19);Object.assign(d,{lane:0,speed:170,h:36});for(let i=0;i<220;i++)g.droidStep(d,1/60);assert.ok(team?d.x<9520:d.x>3680);assert.equal(d.y,MAP.floor);}for(const x of PADS){const{g,p}=arena();p.x=x;p.grounded=true;g.step(1/60,{move:1});let min=p.y;for(let i=0;i<100;i++){g.step(1/60);min=Math.min(min,p.y);}assert.ok(min<MAP.upper,`pad ${x}`);}});

test('every launch kit can reach the crown through the stepping platforms',()=>{for(let def=0;def<6;def++){const{g,p}=arena(def);p.x=6150;p.y=MAP.upper;p.grounded=true;g.step(1/60,{jump:true,jumpHeld:true});if(def===0){advance(g,.16);g.step(1/60,{jump:true});}if(def===4){advance(g,.6,{jumpHeld:true});g.step(1/60,{jump:true});}advance(g,1.1);assert.equal(p.y,400,'side perch '+def);p.x=6340;p.y=400;p.grounded=true;p.vx=0;g.step(1/60,{jump:true,jumpHeld:true});if(def===0){advance(g,.16,{move:1});g.step(1/60,{jump:true,move:1});}if(def===4){advance(g,.6,{jumpHeld:true,move:1});g.step(1/60,{jump:true});}else advance(g,.55,{move:1,jumpHeld:true});advance(g,1);assert.equal(p.y,275,'crown '+def);}});

test('ranged bots advance and jump when cover blocks a nearby target',()=>{const g=new Game(),p=g.player;p.x=3260;p.y=MAP.floor;p.grounded=true;g.entities=g.entities.filter(e=>e.type!=='hero'||e===p);const t=g.entity('droid',1,3750,MAP.floor,500,20);t.h=40;p.upgrades[2][2]=2;const input=g.botInput(p,1/60);assert.equal(input.move,1);assert.equal(input.jump,true);assert.equal(input.attack,false);});
