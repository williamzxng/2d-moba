import {drawHero,icon} from './art.js';

// Frame faces at the same apparent size despite the different body plans.
const faceCenters=[[21,-98],[2,-58],[44,-52],[26,-89],[0,-89],[5,-83]];
export function paintPortrait(canvas,def){
 const c=canvas.getContext('2d'),[x,y]=faceCenters[def],scale=canvas.height/76;
 c.clearRect(0,0,canvas.width,canvas.height);
 drawHero(c,{def,x:canvas.width/2-x*scale,y:canvas.height/2-y*scale,face:1,id:def,vx:0,grounded:true},0,scale,true);
}

function badge(def,team,fallback){
 const frame=document.createElement('span');
 frame.className='ko-face';
 frame.dataset.team=team;
 if(def===undefined){
  frame.innerHTML=icon(fallback==='turret'||fallback==='sentry'?'turret':fallback==='boss'?'fist':'burst');
 }else{
  const canvas=document.createElement('canvas');
  canvas.width=84;canvas.height=84;paintPortrait(canvas,def);frame.append(canvas);
 }
 frame.setAttribute('aria-hidden','true');
 return frame;
}

export class KillBanner {
 constructor(element){this.element=element;this.reset();}
 reset(){this.last=0;this.until=0;this.queue=[];this.element.hidden=true;}
 update(game){
  for(const kill of game.feed.slice().reverse()){
   if(kill.id<=this.last)continue;
   this.last=kill.id;
   this.queue.push(kill);
  }
  if(game.time<this.until)return;
  const kill=this.queue.shift();
  if(!kill){this.element.hidden=true;return;}
  this.until=game.time+(this.queue.length?1.55:2.7);
  const killer=document.createElement('b'),victim=document.createElement('b');
  killer.textContent=kill.killer;victim.textContent=kill.victim;
  killer.dataset.team=kill.team;victim.dataset.team=kill.victimTeam;
  const line=document.createElement('div');line.append(killer,' eliminated ',victim);
  const emblems=document.createElement('div');emblems.className='ko-emblems';
  const mark=document.createElement('i');mark.innerHTML=icon('crosshair');mark.setAttribute('aria-hidden','true');
  emblems.append(badge(kill.killerDef,kill.team,kill.sourceType),mark,badge(kill.victimDef,kill.victimTeam));
  this.element.replaceChildren(line,emblems);this.element.hidden=false;
 }
}
