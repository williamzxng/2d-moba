import {PLATFORMS,W,H,MAP,clamp} from './data.js';
export function standingPlatform(e){return PLATFORMS.find(p=>Math.abs(e.y-p.y)<2&&e.x+e.r*.6>p.x&&e.x-e.r*.6<p.x+p.w);}
export function moveBody(e,dt,drop=false,gravity=1800){
 const oldX=e.x,oldY=e.y,half=e.r*.65;e.vy+=gravity*dt;e.x=clamp(e.x+e.vx*dt,half+8,W-half-8);e.blocked=false;
 for(const p of PLATFORMS){if(!p.solid||oldY<=p.y+.5||oldY-e.h>=p.y+p.h-.5)continue;
  if(e.vx>0&&oldX+half<=p.x+.5&&e.x+half>p.x){e.x=p.x-half;e.vx=0;e.blocked=true;}
  else if(e.vx<0&&oldX-half>=p.x+p.w-.5&&e.x-half<p.x+p.w){e.x=p.x+p.w+half;e.vx=0;e.blocked=true;}
 }
 e.y+=e.vy*dt;e.grounded=false;e.platformId=null;
 let floor=Infinity,ceiling=-Infinity,land=null;
 for(const p of PLATFORMS){if(e.x+half<=p.x+.1||e.x-half>=p.x+p.w-.1)continue;
  if(e.vy>=0&&!(drop&&p.drop)&&oldY<=p.y+1&&e.y>=p.y&&p.y<floor){floor=p.y;land=p;}
  if(p.solid&&e.vy<0&&oldY-e.h>=p.y+p.h-.5&&e.y-e.h<=p.y+p.h)ceiling=Math.max(ceiling,p.y+p.h);
 }
 if(land){e.y=floor;e.vy=0;e.grounded=true;e.jumps=0;e.platformId=land.id;}
 else if(ceiling>-Infinity){e.y=ceiling+e.h;e.vy=0;}
 if(e.y>H+100){e.y=MAP.floor;e.vy=0;}
 if(e.y-e.h<8){e.y=e.h+8;e.vy=Math.max(0,e.vy);}
}
// Entry time along a finite segment, including a start inside the bounds.
function boxEntry(x,y,dx,dy,left,top,right,bottom){
 if(Math.max(x,x+dx)<left||Math.min(x,x+dx)>right||
    Math.max(y,y+dy)<top||Math.min(y,y+dy)>bottom)return Infinity;
 const nearX=dx===0?-Infinity:((dx>0?left:right)-x)/dx;
 const farX=dx===0?Infinity:((dx>0?right:left)-x)/dx;
 const nearY=dy===0?-Infinity:((dy>0?top:bottom)-y)/dy;
 const farY=dy===0?Infinity:((dy>0?bottom:top)-y)/dy;
 const entry=Math.max(0,nearX,nearY);
 return entry<=Math.min(1,farX,farY)?entry:Infinity;
}

// Each weapon can hit the body from boots to shoulders and the visible head.
// Wings, ears, tails and held weapons extend beyond these damageable parts.
const heads=[[21,98,24,23],[2,58,28,32],[44,52,29,23],[26,89,23,24],[0,89,31,29],[5,83,22,22]];
export function projectileEntry(x,y,dx,dy,target,radius,motionFraction=0){
 const mx=motionFraction?(target.stepDX||0):0,my=motionFraction?(target.stepDY||0):0;
 x-=target.x-mx;y-=target.y-my;dx-=mx*motionFraction;dy-=my*motionFraction;
 let width=target.r,height=target.h;
 if(target.type==='droid'){
  width=Math.max(width,target.siege?37:30);
  height=Math.max(height,target.siege?82:48);
 }
 let entry=boxEntry(x,y,dx,dy,-width-radius,-height-radius,width+radius,radius);
 if((target.type==='hero'||target.type==='decoy')&&heads[target.def]){
  const [forward,up,rx,ry]=heads[target.def],cx=forward*(target.face||1);
  entry=Math.min(entry,boxEntry(x,y,dx,dy,cx-rx-radius,-up-ry-radius,cx+rx+radius,-up+ry+radius));
 }
 return entry;
}

export function terrainHit(x,y,x2,y2,radius=0,catchGrates=false){
 const dx=x2-x,dy=y2-y;
 let best=Infinity,surface=null;
 for(const p of PLATFORMS){
  let t;
  if(p.solid)t=boxEntry(x,y,dx,dy,p.x-radius,p.y-radius,p.x+p.w+radius,p.y+p.h+radius);
  else{
   if(!catchGrates||dy<=0||y+radius>p.y+.01||y2+radius<p.y)continue;
   t=Math.max(0,(p.y-radius-y)/dy);
   const at=x+dx*t;
   if(at<p.x-radius||at>p.x+p.w+radius)continue;
  }
  if(t<best){best=t;surface=p;}
 }
 return surface?{x:x+dx*best,y:y+dy*best,t:best,p:surface}:null;
}
export function obstacleAhead(e,move){const x=e.x+Math.sign(move)*(e.r*.65+28);return PLATFORMS.some(p=>p.solid&&p.kind!=='floor'&&x>p.x&&x<p.x+p.w&&e.y>p.y+5&&e.y-e.h<p.y+p.h&&e.y-p.y<180);}
