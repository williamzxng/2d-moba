import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../dist/engine.js';

test('a dead player can watch only living allies and regains their own camera on revive',()=>{
 const g=new Game(),p=g.player,allies=g.livingTeammates();
 const killer=g.entities.find(e=>e.type==='hero'&&e.team!==p.team);
 g.kill(p,killer);g.step(1/60);
 assert.ok(allies.includes(g.follow));
 const first=g.follow;
 g.cycleTeammate(1);assert.notEqual(g.follow,first);
 g.kill(g.follow,killer);g.step(1/60);assert.equal(g.follow,first);
 g.kill(first,killer);g.step(1/60);assert.equal(g.follow,p);
 g.revive(first);g.step(1/60);assert.equal(g.follow,first);
 g.revive(p);g.step(1/60);assert.equal(g.follow,p);
 g.cycleTeammate(-1);assert.equal(g.follow,p);
 assert.deepEqual(g.feed.map(f=>f.id),[3,2,1]);
 assert.equal(g.feed[2].killerDef,killer.def);
 assert.equal(g.feed[2].victimDef,p.def);
});

test('free spectating retains its current camera independently of the selected hero',()=>{
 const g=new Game({spectate:true}),p=g.player;
 const enemy=g.entities.find(e=>e.type==='hero'&&e.team!==p.team);
 g.follow=enemy;g.kill(p,enemy);g.step(1/60);g.cycleTeammate(1);
 assert.equal(g.follow,enemy);
});
