import {TEAM} from './data.js';
import {drawHero} from './art.js';
// Rasterize each articulated pose once, then dilate its alpha for a clean outer
// team contour. Internal ink/shading remains untouched; no glow over the face.
export class TeamPainter {
 constructor(){this.layers=new Map();}
 paint(c,e,time,viewerTeam=0){
  let layer=this.layers.get(e.id);if(!layer){const body=document.createElement('canvas'),mask=document.createElement('canvas');body.width=mask.width=512;body.height=mask.height=416;layer={body,mask,b:body.getContext('2d'),m:mask.getContext('2d')};this.layers.set(e.id,layer);}
  const{body,mask,b,m}=layer,x=128,y=184;
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,512,416);b.setTransform(2,0,0,2,0,0);
  drawHero(b,{...e,x,y,aim:{x:(e.aim?.x??e.x+100)-e.x+x,y:(e.aim?.y??e.y-60)-e.y+y}},time);
  if(e.recall>0){
   // Tint the actual pose so the lift light catches wings and held weapons too.
   b.save();b.globalCompositeOperation='source-atop';
   const charge=Math.min(1,e.recall/2.4);
   const tint=b.createLinearGradient(0,y,0,y-e.h*1.4);
   tint.addColorStop(0,'rgba(72,234,255,'+(.5+.35*charge)+')');
   tint.addColorStop(.7,'rgba(44,154,255,'+(.22+.38*charge)+')');
   tint.addColorStop(1,'rgba(155,231,255,.14)');
   b.fillStyle=tint;b.fillRect(0,0,256,208);b.restore();
  }
  if((e.team===0||e.team===1)&&!(e.cloak>0&&e.team!==viewerTeam)){
   m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,512,416);m.globalCompositeOperation='source-over';m.drawImage(body,0,0);m.globalCompositeOperation='source-in';m.fillStyle=TEAM[e.team===viewerTeam?0:1];m.fillRect(0,0,512,416);m.globalCompositeOperation='source-over';
   const r=e.player?2.5:2;for(const[dx,dy]of[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])c.drawImage(mask,e.x-x+dx,e.y-y+dy,256,208);
  }
  c.drawImage(body,e.x-x,e.y-y,256,208);
  if(this.layers.size>24){for(const id of this.layers.keys())if(id!==e.id&&id>6)this.layers.delete(id);}
 }
}
