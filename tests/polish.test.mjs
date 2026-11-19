import {obstacleAhead} from '../dist/collision.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MouseButtons} from '../dist/controls.js';
import {followCamera} from '../dist/camera.js';
import {Game} from '../dist/engine.js';
import {MAP,W,HEROES,PLATFORMS,MID_CAMPS,QUARRY} from '../dist/data.js';

test('held fire permits both other mouse buttons; release order is independent',()=>{
 const m=new MouseButtons();m.update(1);assert.deepEqual(m.consume(),{attack:true,skill0:false,skill1:false});
 m.update(3);assert.deepEqual(m.consume(),{attack:true,skill0:true,skill1:false});
 m.update(7);assert.deepEqual(m.consume(),{attack:true,skill0:true,skill1:true});
 m.update(5);assert.deepEqual(m.consume(),{attack:true,skill0:false,skill1:true});
 m.update(4);assert.deepEqual(m.consume(),{attack:false,skill0:false,skill1:true});m.reset();assert.deepEqual(m.consume(),{attack:false,skill0:false,skill1:false});
});
test('a click between simulation frames survives release for one step',()=>{
 const m=new MouseButtons();m.update(1);m.consume();m.update(3);m.update(1);assert.equal(m.consume().skill0,true);assert.equal(m.consume().skill0,false);assert.equal(m.consume().attack,true);
});
test('all six heroes fire and start both skills in the same simulation step',()=>{
 for(let hero=0;hero<6;hero++){const g=new Game({hero}),p=g.player;g.entities=[p];g.waveIn=999;g.creepIn=999;g.step(1/60,{attack:true,skill0:true,skill1:true,aim:{x:p.x+200,y:p.y-30}});assert.ok(p.attackCD>0);assert.ok(p.cd.every(n=>n>0));assert.equal(g.effects.filter(f=>f.type==='cast').length,2);}
});
test('75% camera centers the body at every lane, eases through jumps and cuts on recall',()=>{
 const e={id:1,team:0,x:2500,y:MAP.floor,h:102,grounded:true},c={x:0,y:600};
 const width=2032,height=1136;
 for(const [x,y] of [[0,MAP.floor],[W/2,MAP.jungle],[W,MAP.upper]]){
  e.x=x;e.y=y;for(let n=0;n<120;n++)followCamera(c,e,width,height,1/60);
  assert.equal(c.x,e.x);assert.ok(Math.abs(c.y-(e.y-e.h*.62))<1);
 }
 e.grounded=false;const rest=c.y;e.y-=25;followCamera(c,e,width,height,1/60);
 assert.ok(Math.abs(rest-c.y)<.01);
 e.y-=100;followCamera(c,e,width,height,1/60);assert.ok(c.y<rest&&c.y>e.y-e.h*.62);
 e.id=2;e.y=MAP.floor;e.x=MAP.shops[0];followCamera(c,e,width,height,1/60);
 assert.equal(c.y,e.y-e.h*.62);assert.equal(c.x,e.x);
});
test('core to midfield takes twenty seconds at base Rook speed',()=>{assert.equal(W,13200);assert.equal((W/2-MAP.cores[0])/HEROES[0].speed,20);assert.ok(MAP.floor-MAP.upper>=1000 && MAP.floor-MAP.upper<=1030);});
test('on both sides the shop and every respawn sit behind the core',()=>{
 const g=new Game();
 for(const hero of g.entities.filter(t=>t.type==='hero')){
  const dir=hero.team?-1:1;
  const core=g.entities.find(t=>t.type==='core'&&t.team===hero.team);
  assert.ok((core.x-hero.x)*dir>core.r);
  g.revive(hero);
  assert.equal(hero.x,MAP.shops[hero.team]);
  assert.ok((core.x-hero.x)*dir>core.r);
 }
});
test('both reed wells lead into the market and both field branches reconnect to the valley',()=>{
 for(const side of [-1,1]){
  const g=new Game(),p=g.player;g.entities=[p];g.waveIn=g.creepIn=1e6;
  p.x=side===-1?MID_CAMPS[0].x:MID_CAMPS.at(-1).x;p.y=MAP.upper;p.grounded=true;
  for(let i=0;i<90;i++)g.step(1/60,{drop:true});
  assert.equal(p.y,MID_CAMPS[0].y,'drop well reaches camp');
  const destination=side===-1?QUARRY.x:W-QUARRY.x;
  for(let i=0;i<510&&(p.x-destination)*side<0;i++)g.step(1/60,{move:side});
  assert.ok((p.x-destination)*side>=0);assert.equal(p.y,QUARRY.y);
  p.x=side===-1?4800:W-4800;p.y=MID_CAMPS[0].y;p.vx=p.vy=0;
  for(let i=0;i<100;i++)g.step(1/60,{drop:true});
  assert.equal(p.y,MAP.floor,'marked grating reaches valley floor');
 }
});
test('animation enters takeoff, landing compression and directional impact states',()=>{
 const g=new Game(),p=g.player;g.entities=[p];g.waveIn=999;g.creepIn=999;g.step(1/60);g.step(1/60,{jump:true});assert.ok(p.jumpTime>0);assert.equal(p.grounded,false);
 let landed=false;for(let i=0;i<100;i++){g.step(1/60,{move:1,drop:true});if(p.landTime>0){landed=true;assert.ok(p.landPower>0);break;}}assert.ok(landed);
 const phase=p.runPhase;g.step(1/60,{move:1,drop:true});assert.ok(p.runPhase>phase);p.safe=0;g.damage(p,100,{type:'droid',team:1,x:p.x-100});assert.equal(p.hitDir,1);assert.ok(p.hitTime>0);assert.ok(p.hpTrail>p.hp);
});
test('enlarged turret capsule accepts low fire and remains reachable by melee',()=>{
 const g=new Game({hero:1}),p=g.player,t=g.entities.find(t=>t.type==='turret'&&t.team===1&&t.y===MAP.floor);g.entities=[p,t];p.x=t.x-75;p.y=t.y;p.face=1;p.safe=0;p.aim={x:t.x,y:t.y-35};const hp=t.hp;g.primary(p);assert.ok(t.hp<hp);assert.ok(t.h>p.h*2.5);
 const before=t.hp;g.projectile(p,p.x,p.y-25,0,1000,100,{life:1,primary:true});for(let i=0;i<8;i++)g.updateShots(1/60);assert.ok(t.hp<before);
});
test('upper-lane bots continue flanking after a core opens and descend at the exit',()=>{
 const g=new Game(),p=g.player;p.lane=1;p.x=5700;p.y=MAP.upper;p.grounded=true;g.entities=g.entities.filter(e=>e.type!=='hero'||e===p);g.entities.find(e=>e.type==='turret'&&e.team===1&&e.y===MAP.upper).alive=false;
 assert.equal(g.botInput(p,1/60).drop,false);p.x=MAP.upperExits[1]+30;assert.equal(g.botInput(p,1/60).drop,true);
});

test('the run from the rear shop reaches mid on time including solid cover',()=>{const g=new Game(),p=g.player;g.entities=[p];g.waveIn=g.creepIn=99999;while(p.x<W/2&&g.time<25){g.step(1/60,{move:1,drop:true,jump:p.grounded&&obstacleAhead(p,1),aim:{x:W,y:MAP.floor-80}});}const travel=(W/2-MAP.shops[0])/HEROES[p.def].speed;assert.ok(g.time>=travel-.2&&g.time<=travel+1.2, 'mid reached at '+g.time);assert.ok(p.x>=W/2);const ceiling=PLATFORMS.filter(p=>p.y===MAP.upper&&p.solid).reduce((n,p)=>n+p.w,0);assert.ok(ceiling<W*.45);});
