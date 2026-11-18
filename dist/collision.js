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
// Earliest intersection of a line with solid terrain; thin walkways do not block fire.
export function terrainHit(x1,y1,x2,y2,radius=0,catchGrates=false){let nearest=null;
 for(const p of PLATFORMS){
  const dx=x2-x1,dy=y2-y1;
  if(!p.solid){
   if(catchGrates&&dy>0&&y1+radius<=p.y+.01&&y2+radius>=p.y){
    const t=Math.max(0,(p.y-radius-y1)/dy),x=x1+dx*t;
    if(x>=p.x-radius&&x<=p.x+p.w+radius&&(!nearest||t<nearest.t))nearest={x,y:p.y-radius,t,p};
   }
   continue;
  }
  let lo=0,hi=1;
  for(const [start,delta,min,max] of [[x1,dx,p.x-radius,p.x+p.w+radius],[y1,dy,p.y-radius,p.y+p.h+radius]]){
   if(Math.abs(delta)<.00001){if(start<min||start>max){lo=2;break;}}
   else{let a=(min-start)/delta,b=(max-start)/delta;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);}
  }
  if(lo<=hi&&lo>=0&&lo<=1&&(!nearest||lo<nearest.t))nearest={x:x1+dx*lo,y:y1+dy*lo,t:lo,p};
 }return nearest;
}
export function obstacleAhead(e,move){const x=e.x+Math.sign(move)*(e.r*.65+28);return PLATFORMS.some(p=>p.solid&&p.kind!=='floor'&&x>p.x&&x<p.x+p.w&&e.y>p.y+5&&e.y-e.h<p.y+p.h&&e.y-p.y<180);}
