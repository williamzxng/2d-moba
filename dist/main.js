import {drawMapGuide} from './map-guide.js';
import {standingPlatform} from './collision.js';
import {Game} from './engine.js';
import {HEROES,MAP,ITEMS,TEAM,QUARRY,TURRET_RANGE,clamp} from './data.js';
import {drawHero,icon} from './art.js';
import {MouseButtons} from './controls.js';
import {abilityIcon,itemIcon} from './icons.js';
import {Renderer} from './scene.js';
import {AudioDirector} from './audio.js';
const $=id=>document.getElementById(id), renderer=new Renderer($('arena')),sound=new AudioDirector();
let selected=0,game=new Game({spectate:true,seed:115}),mode='menu',paused=false,shopOpen=false,clean=false,last=0,accumulator=0,uiClock=0,toastTimer=0,resultsShown=false,menuTime=0;
let mouse={x:innerWidth*.65,y:innerHeight*.5,down:false,right:false,middle:false},keys=new Set(),pressed=new Set();
const buttons=new MouseButtons();
let shopSelection=[0,0];
const director={auto:false,lastCut:0,nextLook:0};
function followHero(hero,manual=false){
  if(!game.spectate||!hero)return;
  if(manual)director.auto=false;
  if(game.follow!==hero){game.follow=hero;director.lastCut=game.time;setupHud();}
  updateCameraControl();
}
function updateCameraControl(){
  $('autoFollow').setAttribute('aria-pressed',String(director.auto));
  $('autoFollow').setAttribute('aria-label',director.auto?'Turn off automatic camera':'Resume automatic camera');
  $('autoFollow').title=director.auto?'Following live fights and objectives. Select a hero to take over the camera.':'Resume automatic camera direction';
  $('cameraMode').textContent=director.auto?'AUTO':'AUTO OFF';
}
function highlightScore(hero){
  if(!hero.alive)return -100;
  const close=target=>Math.abs(target.x-hero.x)<700&&Math.abs(target.y-hero.y)<210;
  const nearby=game.entities.filter(target=>target!==hero&&target.alive&&close(target));
  const rivals=nearby.filter(target=>target.type==='hero'&&target.team!==hero.team&&!target.cloak);
  const boss=nearby.find(target=>target.type==='boss');
  const creeps=nearby.filter(target=>target.type==='creep');
  const gate=nearby.find(target=>(target.type==='turret'||target.type==='core')&&target.team!==hero.team);
  const escort=nearby.some(target=>target.type==='droid'&&target.team===hero.team);
  const attacking=hero.attackAnim>0||hero.castTime>0||hero.hurt>0;
  let score=rivals.length?4+Math.min(2,rivals.length)+(attacking?3:0):0;
  if(boss)score=Math.max(score,3+(boss.windup>0||attacking?4:0));
  if(creeps.length)score=Math.max(score,2+(attacking?3:0));
  if(gate&&escort)score=Math.max(score,3+(attacking?3:0));
  if(hero.tactic&&Math.abs(hero.vx)>30)score+=.6;
  if(hero.retreat||hero.atBase)score-=2;
  return score;
}
function directCamera(force=false){
  if(!game.spectate||!director.auto||paused||game.winner!==null||!force&&game.time<director.nextLook)return;
  director.nextLook=game.time+.7;
  const candidates=game.entities.filter(hero=>hero.type==='hero'&&hero.alive).map(hero=>({hero,score:highlightScore(hero)})).sort((a,b)=>b.score-a.score||a.hero.id-b.hero.id);
  if(!candidates.length)return;
  const best=candidates[0],current=highlightScore(game.follow),held=game.time-director.lastCut;
  // Stay with a readable sequence. A cut needs a real event, a meaningful
  // improvement, and nine seconds of dwell; deaths can release the camera.
  const lostSubject=!game.follow.alive&&held>1.5;
  const strongerScene=held>=9&&best.score>=3&&best.score>current+2.5;
  const sustainedScene=held>=22&&best.score>=4&&best.score>current+.4;
  if(best.hero!==game.follow&&((force&&best.score>current+.4)||lostSubject||strongerScene||sustainedScene))followHero(best.hero);
}
let storedMute=false;try{storedMute=localStorage.getItem('rift-muted')==='true';}catch{}sound.setMuted(storedMute);
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
function fmtTime(t){return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;}
// Foot-relative extents include the duelist's blade, heavy shell and medic wings.
const portraitHeight = [144, 111, 113, 151, 138, 145];
const portraitRadius = [78, 63, 83, 70, 71, 97];
function heroCanvas(canvas,index,scale,x,y){
  const ctx=canvas.getContext('2d');
  const available=Math.min(x,canvas.width-x)-3;
  const fit=Math.min(scale,available/portraitRadius[index]);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawHero(ctx,{def:index,x,y,face:1,id:index,vx:0,grounded:true,anim:0},0,fit,true);
}
let previewPose = 'move';
const previewControls = document.querySelectorAll('[data-pose]');
for (const button of previewControls) {
  button.onclick = () => {
    previewPose = button.dataset.pose;
    for (const control of previewControls) control.setAttribute('aria-pressed', String(control === button));
  };
}

function drawPreview(time) {
  const canvas = $('heroArt');
  const ctx = canvas.getContext('2d');
  const hero = HEROES[selected];
  const x = canvas.width * .49, y = 428;
  const scale = Math.min(355 / portraitHeight[selected], (x - 18) / portraitRadius[selected]);
  const moving = previewPose === 'move';
  const firing = previewPose === 'attack';
  const entity = {
    def: selected, id: selected, x, y, face: 1, grounded: true,
    vx: moving ? hero.speed : 0, vy: 0, runPhase: time * hero.speed / 30,
    attackAnim: firing ? Math.max(0, .16 - time % hero.rate) : 0,
    aim: { x: x + 180, y: y - 90 }
  };
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(29, 50, 61, .19)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 44 * scale, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawHero(ctx, entity, time, scale, previewPose === 'idle');
}
function selectHero(index) {
  selected = index;
  const hero = HEROES[index];
  document.documentElement.style.setProperty('--hero', hero.color);
  $('heroName').textContent = hero.name;
  $('heroRole').textContent = hero.role;
  $('heroTag').textContent = hero.desc;
  $('heroArt').setAttribute('aria-label', hero.name + ' character art');
  $('heroSkills').innerHTML = hero.skills.map(skill => `<div class="cast-skill" title="${skill.desc}">${abilityIcon(skill.icon, hero.color)}<span>${skill.name}</span><small>${skill.cd}s</small></div>`).join('');
  document.querySelectorAll('.cast-choice').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}
function buildRoster() {
  HEROES.forEach((hero, i) => {
    const button = document.createElement('button');
    button.className = 'cast-choice';
    button.style.setProperty('--swatch', hero.color);
    button.setAttribute('aria-label', hero.name + ', ' + hero.role);
    button.innerHTML = `<canvas width="260" height="220" aria-hidden="true"></canvas><strong>${hero.name}</strong>`;
    button.onclick = () => selectHero(i);
    $('roster').append(button);
    heroCanvas(button.querySelector('canvas'), i, 181 / portraitHeight[i], 126, 202);
  });
}
function bindAbility(el,iconName,key,label){$(el).innerHTML=`${abilityIcon(iconName,HEROES[game.follow.def].color)}<kbd>${key}</kbd><span class="cooldown"></span><span class="ability-label">${label}</span>`;$(el).setAttribute('aria-label',label+' ('+key+')');}
function setupHud(){const d=HEROES[game.follow.def];$('dockName').textContent=d.name;$('dockRole').textContent=d.role;bindAbility('abilityPrimary',d.primaryIcon,'LMB',d.primary);bindAbility('ability0',d.skills[0].icon,'RMB',d.skills[0].name);bindAbility('ability1',d.skills[1].icon,'MMB / E',d.skills[1].name);bindAbility('jumpButton','jump','␣',d.id==='mox'?'Toggle flight · hold to rise':d.id==='luma'?'Jump · hold to float':'Jump');bindAbility('recallButton','home','F','Hold F to recall');for(let team=0;team<2;team++){const holder=$(team===0?'blueRoster':'redRoster');holder.replaceChildren();for(const e of game.entities.filter(e=>e.type==='hero'&&e.team===team)){const b=document.createElement('button');b.className='team-chip';b.id='chip'+e.id;b.setAttribute('aria-label',HEROES[e.def].name+' status');b.title=HEROES[e.def].name;b.innerHTML='<canvas width="88" height="90" aria-hidden="true"></canvas><span class="dead-time hidden"></span>';b.onclick=()=>followHero(e,true);holder.append(b);heroCanvas(b.querySelector('canvas'),e.def,83/portraitHeight[e.def],44,88);}}}
function start(spectate=false){director.auto=spectate;director.lastCut=0;director.nextLook=0;selected=clamp(selected,0,5);game=new Game({hero:selected,spectate,seed:Math.floor(Math.random()*1e8)});game.camera.x=MAP.shops[0];game.camera.y=MAP.floor-200;mode='playing';paused=false;shopOpen=false;resultsShown=false;accumulator=0;keys.clear();pressed.clear();buttons.reset();mouse.down=false;mouse.right=false;sound.start();$('menu').classList.add('hidden');for(const id of['results','pauseMenu','shop','scoreboard','mapGuide'])$(id).classList.add('hidden');$('hud').classList.remove('hidden');document.body.classList.add('playing');document.body.classList.toggle('spectating',spectate);$('spectator').classList.toggle('hidden',!spectate);setupHud();updateCameraControl();updateHud();$('arena').focus();}
function showMenu(){mode='menu';paused=false;shopOpen=false;keys.clear();buttons.reset();mouse.down=false;document.body.classList.remove('playing');for(const id of['hud','shop','pauseMenu','results','scoreboard','mapGuide'])$(id).classList.add('hidden');$('menu').classList.remove('hidden');game=new Game({hero:selected,spectate:true,seed:115});game.camera.x=1800;game.camera.y=630;}
function togglePause(value){if(mode!=='playing'||game.winner!==null)return;if(shopOpen){closeShop();return;}paused=value??!paused;keys.clear();pressed.clear();buttons.reset();mouse.down=false;mouse.right=false;$('pauseMenu').classList.toggle('hidden',!paused);document.body.classList.toggle('playing',!paused);if(!paused)$('arena').focus();}
function openShop(){if(mode!=='playing'||game.winner!==null||!game.player.alive)return;if(game.spectate){toast('Take control of your hero to visit the shop.');return;}if(!game.player.atBase){toast('Return to your base to shop. Hold F to recall.');return;}shopOpen=true;paused=false;keys.clear();pressed.clear();buttons.reset();mouse.down=false;mouse.right=false;document.body.classList.remove('playing');$('shop').classList.remove('hidden');renderShop();}
function closeShop(){shopOpen=false;paused=false;buttons.reset();$('shop').classList.add('hidden');document.body.classList.add('playing');$('arena').focus();}
function renderShop(){const e=game.player,d=HEROES[e.def];$('shopCurrency').textContent=Math.floor(e.solar);$('shopHero').textContent=d.name+'’S LOADOUT';$('shopRows').innerHTML=ITEMS.map((row,r)=>`<div class="shop-row" style="--row-color:${[d.color,'#b3d2f1','#efc473','#a5cf8a'][r]}"><div class="row-label"><i>${abilityIcon(r<2?d.skills[r].icon:r===2?d.primaryIcon:'shield',d.color)}</i><div>${['SKILL I','SKILL II','PRIMARY','UTILITY'][r]}<strong>${r<2?d.skills[r].name:r===2?'Your weapon':'Your hero'}</strong><small>${e.upgrades[r].filter(n=>n>0).length} / 3 chosen</small></div></div>${row.map((it,c)=>{const tier=e.upgrades[r][c],locked=tier===0&&e.upgrades[r].filter(n=>n>0).length>=3,maxed=tier===2,affordable=e.solar>=game.price(e,r,c);return `<button class="item-card ${tier?'purchased':''} ${maxed?'maxed':''} ${!affordable||locked?'unavailable':''}" data-row="${r}" data-col="${c}" aria-disabled="${locked||maxed||!affordable}" aria-label="${it[0]}, ${it[1]} per tier. ${maxed?'Fully upgraded':locked?'Row full':game.price(e,r,c)+' crystals'}. Tier ${tier} of 2"><span class="item-icon">${itemIcon(r,c)}</span><strong>${it[0]}</strong><span class="price">${maxed?'MAX':locked?'FULL':'◈ '+game.price(e,r,c)}</span><span class="pips"><i class="${tier>=1?'on':''}"></i><i class="${tier===2?'on':''}"></i></span></button>`;}).join('')}</div>`).join('');$('shopRows').querySelectorAll('button').forEach(b=>{const select=()=>{shopSelection=[Number(b.dataset.row),Number(b.dataset.col)];shopDetail();};b.onpointerenter=select;b.onfocus=select;b.onclick=()=>{select();const result=game.buy(e,...shopSelection);if(!result.ok)toast(result.reason);renderShop();updateHud();for(const event of game.events.splice(0))sound.event(event,game.follow);};});shopDetail();}
function refreshShopBalance(){const e=game.player;$('shopCurrency').textContent=Math.floor(e.solar);for(const b of $('shopRows').querySelectorAll('.item-card')){const r=Number(b.dataset.row),c=Number(b.dataset.col),tier=e.upgrades[r][c],locked=tier===0&&e.upgrades[r].filter(n=>n>0).length>=3,affordable=e.solar>=game.price(e,r,c);b.classList.toggle('unavailable',!affordable||locked);b.setAttribute('aria-disabled',String(locked||tier===2||!affordable));}}
function shopDetail(){const [r,c]=shopSelection,e=game.player,item=ITEMS[r][c],tier=e.upgrades[r][c],maxed=tier===2,locked=tier===0&&e.upgrades[r].filter(n=>n>0).length>=3,cost=game.price(e,r,c);$('itemDetail').innerHTML=`<span class="detail-eyebrow">${r<2?HEROES[e.def].skills[r].name:['','','Primary attack','Hero upgrades'][r]}</span><div class="detail-icon">${itemIcon(r,c)}</div><h3>${item[0]}</h3><p>${item[1]} <span>per tier</span></p><div class="detail-tier">TIER ${tier} / 2 <b>${'▰'.repeat(tier)}${'▱'.repeat(2-tier)}</b></div><strong class="detail-price">${maxed?'FULLY UPGRADED':locked?'ROW COMPLETE':'◈ '+cost}</strong><small>${maxed?'Ready for trouble.':locked?'Three upgrades chosen in this row.':e.solar<cost?'Earn more crystals in the lanes.':'Click this item to purchase.'}</small>`;$('shopRows').querySelectorAll('.item-card').forEach(b=>b.classList.toggle('inspecting',Number(b.dataset.row)===r&&Number(b.dataset.col)===c));}
function updateHud(){if(mode!=='playing')return;const e=game.follow;if(shopOpen){if(!game.player.alive||!game.player.atBase)closeShop();else refreshShopBalance();}$('clock').textContent=fmtTime(game.time);$('killCount').innerHTML=`<b class="score-blue">${game.teamKills[0]}</b><i>KO</i><b class="score-red">${game.teamKills[1]}</b>`;for(let team=0;team<2;team++){const prefix=team?'red':'blue',level=game.level(team);$(prefix+'Level').textContent=level;$(prefix+'Level').title=`${team?'Ember':'Aurora'} team level ${level}`;const start=(level-1)**2*90,end=level**2*90;$(prefix+'XP').style.width=((game.teamXP[team]-start)/(end-start)*100)+'%';}
  for(const h of game.entities.filter(e=>e.type==='hero')){const b=$('chip'+h.id);if(!b)continue;b.classList.toggle('dead',!h.alive);b.classList.toggle('focus',h===e);b.setAttribute('aria-pressed',String(h===e));b.querySelector('.dead-time').classList.toggle('hidden',h.alive);b.querySelector('.dead-time').textContent=Math.ceil(h.respawn);b.setAttribute('aria-label',`${HEROES[h.def].name}, ${h.alive?Math.round(h.hp)+' health':'respawning in '+Math.ceil(h.respawn)+' seconds'}`);}
  $('currency').textContent=Math.floor(e.solar);$('personalStat').innerHTML=`<small>K / D</small> ${e.kills} / ${e.deaths}`;$('healthFill').style.width=(100*clamp(e.hp/e.maxHp,0,1))+'%';$('healthFill').style.background=e.team===game.player.team?'linear-gradient(#7cdeff,#209ddd)':'linear-gradient(#ff91a0,#e3435b)';$('shieldFill').style.width=(100*clamp(e.shield/e.maxHp,0,.5))+'%';$('healthText').textContent=`${Math.ceil(e.hp)} / ${e.maxHp}${e.shield>0?' + '+Math.ceil(e.shield):''}`;$('healthTrack').setAttribute('aria-valuemax',String(e.maxHp));$('healthTrack').setAttribute('aria-valuenow',String(Math.ceil(e.hp)));$('healthTrack').setAttribute('aria-label',HEROES[e.def].name+' health');
  for(let slot=0;slot<2;slot++){const ability=$('ability'+slot),cd=ability.querySelector('.cooldown'),skill=HEROES[e.def].skills[slot];cd.classList.toggle('running',e.cd[slot]>.05||!e.alive);cd.style.setProperty('--cooldown',clamp(e.cd[slot]/skill.cd*100,0,100)+'%');cd.textContent=e.alive?(e.cd[slot]>=1?Math.ceil(e.cd[slot]):e.cd[slot].toFixed(1)):'—';ability.setAttribute('aria-disabled',String(e.cd[slot]>.05||!e.alive));ability.title=skill.name+' · '+(e.cd[slot]>.05?e.cd[slot].toFixed(1)+'s':'Ready');}
  const recall=$('recallButton').querySelector('.cooldown');recall.classList.toggle('running',e.recall>0);recall.textContent=(2.4-e.recall).toFixed(1);$('waveTimer').textContent=`WAVE IN ${String(Math.ceil(game.waveIn)).padStart(2,'0')}s`;
  const an=game.announcement;$('announcement').style.opacity=game.time<an.until?1:0;$('announcement').style.top=game.spectate?'116px':'';$('announcement').querySelector('strong').textContent=an.text;$('announcement').querySelector('span').textContent=an.sub;
  $('killFeed').innerHTML=game.feed.filter(f=>f.until>game.time).slice(0,2).map(f=>`<div class="feed-item"><span style="color:${TEAM[f.team]||'#efc46d'}">${f.killer}</span><i>✦</i><span>${f.victim}</span></div>`).join('');
  const watching=game.spectate;$('objectiveEyebrow').textContent=watching?(director.auto?'AUTO CAMERA · ':'FOLLOWING · ')+HEROES[e.def].name:'MATCH OBJECTIVE';$('objectiveText').textContent=watching?(!e.alive?'Returning to the field':e.tacticLabel||'Advance with the wave'):'Escort droids. Break the core.';$('objective').dataset.intent=watching?(e.tactic||'advance'):'escort';
  const context=$('context');let hint='';if(!game.spectate&&e.alive){if(e.atBase)hint='THE PIT STOP · Q to shop · Restoring health';else if(Math.abs(e.x-QUARRY.x)<520 && Math.abs(e.y-QUARRY.y)<160)hint=game.time<game.bossRespawn&&Number.isFinite(game.bossRespawn)?'QUARRY · King returns in '+Math.ceil(game.bossRespawn-game.time)+'s':'QUARRY KING · Dodge the marked strike · 180 crystals';else if(game.entities.some(t=>t.type==='turret'&&t.alive&&t.team!==e.team&&Math.abs(e.y-t.y)<160&&Math.abs(t.x-e.x)<TURRET_RANGE+100&&!game.hasEscort(e.team,t)))hint='ARMORED TURRET · Push with a droid wave';else if(standingPlatform(e)?.drop)hint='TEAL WALKWAY · Hold S to drop · M for routes';else if(e.hp/e.maxHp<.3)hint='LOW HEALTH · Hold F to recall somewhere safe';else if(game.time<16)hint=`A / D move · SPACE ${e.def===4?'toggle flight (hold to rise)':e.def===5?'jump (hold to float)':HEROES[e.def].jumps===2?'double jump':'jump'} · Hold left mouse to fire`;}context.textContent=hint;context.classList.toggle('visible',!!hint);
  $('respawn').classList.toggle('hidden',e.alive);$('respawn').querySelector('strong').textContent=Math.max(1,Math.ceil(e.respawn));$('followName').textContent=HEROES[e.def].name;renderer.minimap($('minimap'),game);$('crosshair').style.opacity=!e.alive||paused||shopOpen||game.spectate?'0':'1';$('crosshair').classList.toggle('firing',e.attackAnim>.08);
  if(game.winner!==null&&!resultsShown)showResults();
}
function scores(){return [0,1].map(team=>`<table class="score-table ${team?'red':'blue'}"><thead><tr><th>${team?'EMBER':'AURORA'} CREW</th><th>K / D</th><th>CRYSTALS</th><th>DAMAGE</th><th>STRUCTURES</th></tr></thead><tbody>${game.entities.filter(e=>e.type==='hero'&&e.team===team).map(e=>`<tr class="${e.player?'you':''}"><td>${HEROES[e.def].name}${e.player?'<small>YOU</small>':'<small>BOT</small>'}</td><td>${e.kills} / ${e.deaths}</td><td>${Math.floor(e.solar)}</td><td>${Math.floor(e.damageDealt).toLocaleString()}</td><td>${Math.floor(e.structureDamage).toLocaleString()}</td></tr>`).join('')}</tbody></table>`).join('');}
function showResults(){resultsShown=true;document.body.classList.remove('playing');const win=game.winner===game.player.team;$('resultTitle').textContent=win?'VICTORY!':'GOOD FIGHT.';$('resultEyebrow').textContent=win?'THE HOLLOW IS OURS':'THEY WON THIS ROUND';$('resultSummary').textContent=`${game.winner===0?'Aurora':'Ember'} crew destroyed the enemy core in ${fmtTime(game.time)}.`;$('resultStats').innerHTML=`<div><strong>${game.player.kills}</strong><small>TAKEDOWNS</small></div><div><strong>${Math.round(game.player.damageDealt).toLocaleString()}</strong><small>DAMAGE DEALT</small></div><div><strong>${game.wave}</strong><small>DROID WAVES</small></div>`;$('results').classList.remove('hidden');}
function toggleSound(){sound.start();sound.setMuted(!sound.muted);updateSound();try{localStorage.setItem('rift-muted',sound.muted);}catch{}}
function updateSound(){$('sound').innerHTML=icon('sound');$('sound').classList.toggle('muted',sound.muted);$('sound').setAttribute('aria-label',sound.muted?'Enable audio':'Mute audio');}
function toggleClean(){clean=!clean;document.body.classList.toggle('clean-view',clean);$('clean').classList.toggle('active',clean);toast(clean?'Recording view on. Press H to bring controls back.':'Controls restored.');}
function toggleMap(){if(mode!=='playing'||game.winner!==null)return;const open=$('mapGuide').classList.contains('hidden');if(open){if(shopOpen)closeShop();$('pauseMenu').classList.add('hidden');drawMapGuide($('routeMap'),game);}paused=open;keys.clear();pressed.clear();buttons.reset();$('mapGuide').classList.toggle('hidden',!open);if(!open)$('arena').focus();}
$('openMap').onclick=toggleMap;$('closeMap').onclick=toggleMap;
function cycleFollow(dir){const heroes=game.entities.filter(e=>e.type==='hero'),index=heroes.indexOf(game.follow);followHero(heroes[(index+dir+heroes.length)%heroes.length],true);}
$('autoFollow').onclick=()=>{director.auto=!director.auto;updateCameraControl();if(director.auto)directCamera(true);};
$('play').onclick=()=>start(false);$('watch').onclick=()=>start(true);$('pause').onclick=()=>togglePause();$('resume').onclick=()=>togglePause(false);$('restart').onclick=()=>start(game.spectate);$('backMenu').onclick=showMenu;$('playAgain').onclick=()=>start(game.spectate);$('resultMenu').onclick=showMenu;$('closeShop').onclick=closeShop;$('shopButton').onclick=()=>shopOpen?closeShop():openShop();$('sound').onclick=toggleSound;$('clean').onclick=toggleClean;$('fullscreen').innerHTML=icon('full');$('pause').innerHTML=icon('pause');$('currencyIcon').innerHTML=icon('crystal');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Fullscreen is unavailable here. Open the game in a browser tab.');}};
$('prevHero').onclick=()=>cycleFollow(-1);$('nextHero').onclick=()=>cycleFollow(1);$('takeControl').onclick=()=>{director.auto=false;game.spectate=false;document.body.classList.remove('spectating');game.takeControl();$('spectator').classList.add('hidden');setupHud();$('arena').focus();toast('You’re in control. Go make some trouble.');};
for(let i=0;i<2;i++)$('ability'+i).onclick=()=>{if(!paused&&!shopOpen&&!game.spectate)game.ability(game.player,i);};$('abilityPrimary').onpointerdown=()=>{if(!paused&&!shopOpen&&!game.spectate)game.primary(game.player);};$('jumpButton').onclick=()=>pressed.add('Space');$('recallButton').onpointerdown=()=>keys.add('KeyF');$('recallButton').onpointerup=()=>keys.delete('KeyF');$('recallButton').onpointerleave=()=>keys.delete('KeyF');
addEventListener('keydown',event=>{if(mode!=='playing')return;const k=event.code;if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS'].includes(k))event.preventDefault();if(!keys.has(k))pressed.add(k);keys.add(k);if(event.repeat)return;
 if(k==='KeyM'){toggleMap();return;}if(k==='Escape'&&!$('mapGuide').classList.contains('hidden')){toggleMap();return;}if(k==='Escape'){if(shopOpen)closeShop();else togglePause();}if(k==='KeyQ'&&!$('pauseMenu').classList.contains('hidden'))return;if(k==='KeyQ'){if(shopOpen)closeShop();else if(!paused)openShop();}if(k==='KeyH')toggleClean();if(k==='Tab'&&!shopOpen&&!paused){$('scores').innerHTML=scores();$('scoreboard').classList.remove('hidden');}
});
addEventListener('keyup',event=>{keys.delete(event.code);if(event.code==='Tab')$('scoreboard').classList.add('hidden');});
addEventListener('blur',()=>{keys.clear();pressed.clear();buttons.reset();mouse.down=false;mouse.right=false;mouse.middle=false;if(mode==='playing'&&!game.spectate&&!paused&&!shopOpen&&game.winner===null)togglePause(true);});
addEventListener('pointermove',event=>{mouse.x=event.clientX;mouse.y=event.clientY;$('crosshair').style.left=mouse.x+'px';$('crosshair').style.top=mouse.y+'px';});
$('arena').addEventListener('mousedown',event=>{if(mode!=='playing'||paused||shopOpen)return;event.preventDefault();$('arena').focus();buttons.update(event.buttons);});
addEventListener('mouseup',event=>{buttons.update(event.buttons);keys.delete('KeyF');});
$('arena').addEventListener('auxclick',event=>event.preventDefault());
addEventListener('contextmenu',event=>{if(mode==='playing')event.preventDefault();});
function input(){const mouseInput=buttons.consume();if(shopOpen)return {};return{move:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),jumpHeld:keys.has('Space')||keys.has('KeyW')||keys.has('ArrowUp'),jump:pressed.has('Space')||pressed.has('KeyW')||pressed.has('ArrowUp'),drop:keys.has('KeyS')||keys.has('ArrowDown'),attack:mouseInput.attack,skill0:mouseInput.skill0,skill1:keys.has('KeyE')||pressed.has('KeyE')||mouseInput.skill1,recall:keys.has('KeyF'),aim:renderer.screenToWorld(mouse.x,mouse.y)};}
// Preserve real-time travel through ordinary rendering hitches; simulation stays at 60 Hz.
function frame(timestamp){const dt=last?Math.min(.2,(timestamp-last)/1000):1/60;last=timestamp;menuTime+=dt;if(mode==='menu'){drawPreview(menuTime);}else{
  if(!paused&&game.winner===null){accumulator+=dt;while(accumulator>=1/60){game.step(1/60,input());pressed.clear();mouse.firePressed=false;mouse.rightPressed=false;mouse.middlePressed=false;accumulator-=1/60;}}
  directCamera();renderer.render(game,dt);uiClock+=dt;if(uiClock>.08){updateHud();uiClock=0;}for(const event of game.events.splice(0))sound.event(event,game.follow);
 }sound.update(mode==='playing'&&!paused&&game.winner===null);requestAnimationFrame(frame);}
buildRoster();selectHero(0);updateSound();requestAnimationFrame(frame);
