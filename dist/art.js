import {HEROES,WEAPON_POSES,clamp} from './data.js';
import {drawToonHero} from './toon-heroes.js';
export const ICONS={
 bomb:'M13 8a9 9 0 1 0 11 11M20 6l4-4m-3 6 5-1M18 9l4 4M12 15l-2 4',
 rocket:'M11 20 5 22l2-7L20 3l7-1-1 7-12 13-3-2Zm5-8 4 4M7 24l-4 4m7-2-2 3',
 dash:'M3 9h11M1 16h9M4 23h10M19 4l8 12-8 12M13 9l6 7-6 7',
 star:'m16 2 4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1Z',
 fist:'M6 16V9a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v3-4a2 2 0 0 1 4 0v4-2a2 2 0 0 1 4 0v10l3-4 3 2-6 12H10L5 19Z',
 shield:'m16 3 11 4v9c0 6-11 13-11 13S5 22 5 16V7Zm-5 13 4 4 7-9',
 crosshair:'M16 1v7m0 16v7M1 16h7m16 0h7M25 16a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-2v4m-2-2h4',
 field:'M8 6h16l6 10-6 10H8L2 16Zm8-2v24M4 11l24 10M4 21l24-10',
 turret:'M8 21h16l3 7H5Zm2-2V9h12v10M16 9V3h12v5H16M7 15h18',
 bolt:'m18 2-13 17h10l-2 11 14-18H17Z',
 heart:'M16 27 4 15C-3 4 10 0 16 9 22 0 35 4 28 15Z',
 comet:'m28 3-10 6m13 2-7 3M24 3l-8 9M20 22a8 8 0 1 1-16-3 8 8 0 0 1 16 3Z',
 burst:'m16 1 3 9 9-5-5 10 8 3-10 3 5 9-10-5-7 6 1-10-9-4 10-3-3-9 8 5Z',
 clock:'M27 16A11 11 0 1 1 16 5m0-4v7m-5-6h10M16 10v7l6 3',
 home:'m3 15 13-11 13 11M7 12v16h7v-8h5v8h6V12',
 jump:'M5 26h22M16 23V4m-8 9 8-9 8 9',
 sound:'M3 12h7l8-7v22l-8-7H3Zm19-4c6 5 6 11 0 16m3-20c10 7 10 17 0 24',
 pause:'M10 5v22M22 5v22',
 full:'M3 12V3h9m8 0h9v9M3 20v9h9m8 0h9v-9',
 play:'m9 3 19 13L9 29Z',
 crystal:'m16 2 11 9-11 19L5 11Zm-11 9h22M16 2v28',
 eye:'M2 16S7 6 16 6s14 10 14 10-5 10-14 10S2 16 2 16Zm19 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
 bull:'M10 9C4 10 2 6 4 2c0 5 4 3 7 4m10 3c7 1 9-3 7-7 0 5-4 3-7 4M10 7h12l4 10-5 11H11L6 17Zm0 8 4 2m8-2-4 2m-6 7h8m-7-5h.1m5 0h.1',
 blade:'m6 24 5-5M3 24l5 5m-1-9 5 5m-2-5L25 4l4-2-2 8-15 14m1-6 11-9',
 tongue:'M3 10q5-7 13 0l-2 8H5Zm3 4h8m-5 4v7c0 5 8 6 9 1l1-7c1-6 8-5 9-1m-2-4 2 4-5 1',
 bite:'M4 7q12-7 24 0l-3 9-5-7-4 7-4-7-5 7Zm0 18q12 7 24 0l-3-8-5 7-4-7-4 7-5-7Z',
 water:'M14 3C12 10 4 14 5 21c2 10 17 10 19 0 1-7-6-11-10-18Zm-4 17q-1 6 5 6m9-19c0 4 5 4 5 0l-3-5Zm2 20h4',
 tornado:'M4 5c-7 5 27 5 24 0M5 11c-5 4 25 4 22 0M7 17c-3 4 20 4 18 0M11 23c-1 3 12 3 11 0m-7 6h4',
 mine:'M5 20h22l3 6H2ZM8 20v-5a8 8 0 0 1 16 0v5M16 4V1M5 9 2 6m25 3 3-3M12 12l8 5m-8 0 8-5',
 drone:'M9 10h14l4 8-6 7H11l-6-7Zm7 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M3 5h8m10 0h8M7 3v7m18-7v7M3 17H1m30 0h-2M11 27l-3 3m13-3 3 3',
 healbot:'M7 10h18v16H7Zm5-7h8v7M4 13H1v9h3m24-9h3v9h-3M11 29v2m10-2v2M16 14v8m-4-4h8M13 3V1m6 2V1'
};
export function icon(name){return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]||ICONS.star}"/></svg>`;}
export function drawHero(c,e,time=0,scale=1,portrait=false){
 const d=HEROES[e.def];if(!d)return;const f=e.face||1,speed=Math.abs(e.vx||0),air=e.grounded===false&&!portrait;
 const phase=e.runPhase??time*10,pace=clamp(speed/(d.speed||280),0,1),moving=speed>18&&!portrait;
 const land=Math.sin(Math.PI*clamp((e.landTime||0)/.24,0,1))*(e.landPower||0),takeoff=Math.sin(Math.PI*clamp((e.jumpTime||0)/.22,0,1));
 const hit=Math.sin(Math.PI*clamp((e.hitTime||0)/.25,0,1))*(e.hitPower||0),casting=(e.castTime||0)>0,progress=casting?1-e.castTime/(e.castDuration||.56):1,cast=casting?Math.sin(progress*Math.PI):0;
 const pose=WEAPON_POSES[e.def],aim=portrait?-.08:clamp(Math.atan2((e.aim?.y??e.y-pose.y)-(e.y-pose.y),((e.aim?.x??e.x+100)-e.x)*f-pose.x),-1.05,1.05),recoil=Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI);
 const blink=e.hurt>0?.6:Math.sin(time*.85+(e.id||0)*1.7)>.997?.16:1;
 const m={time,portrait,face:f,velocity:e.vx||0,phase,pace,moving,air,rising:(e.vy||0)<-80,flying:!!e.flying,land,hit,cast,casting,slot:e.castSlot,aim,recoil,firing:(e.attackAnim||0)>.045,blink,explode:e.explodeCharge||0,tornado:e.tornado||0};
 c.save();c.translate(e.x,e.y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
 // Ground shadows are supplied by the world renderer, outside the team silhouette.
 if(e.cloak>0&&!portrait)c.globalAlpha*=.42;c.scale(f,1);
 if(!portrait){c.translate(hit*(e.hitDir||1)*f*5,0);c.rotate((e.lean||0)*.48+hit*(e.hitDir||1)*f*.1);c.scale(1+land*.09-takeoff*.025,1-land*.1+takeoff*.04);}
 const floating=(d.id==='mox'&&e.flying)||d.id==='luma',bob=floating?Math.sin(time*4.4)*1.8-2:air?-1:moving?-Math.abs(Math.cos(phase))*2*pace:Math.sin(time*2.4+(e.id||0))*.45;c.translate(0,bob);
 if(!portrait&&e.dash>0){c.rotate(.12);c.scale(1.12,.93);}else if(!portrait&&casting)c.rotate((d.id==='bront'?-.04:d.id==='vex'?.06:.025)*cast);
 drawToonHero(c,e.def,m,pose);
 if(e.hurt>0){const side=-(e.hitDir||1)*f;c.strokeStyle='#fff1bd';c.lineWidth=2;c.beginPath();for(let k=0;k<3;k++){c.moveTo(side*32,-83+k*13);c.lineTo(side*(40+k%2*4),-87+k*14);}c.stroke();}c.restore();
}
