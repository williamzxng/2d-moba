import {W,H,clamp} from './data.js';
// Bias the player toward their home side, leaving space ahead into the lane.
// Vertical slack absorbs ordinary jumps; launcher trips still pan smoothly.
export function followCamera(camera,hero,vw,vh,dt){
 const anchorY=hero.y-hero.h*.6;
 const look=vw*.13*(hero.team===1?-1:1),halfX=vw*.055,halfY=vh*.15;
 if(camera.subject!==hero.id||Math.abs(hero.x-camera.x)>vw*1.2||Math.abs(anchorY-camera.y)>vh){
  camera.x=hero.x+look;camera.y=hero.y-vh*.21;camera.subject=hero.id;
 }
 const dx=hero.x-(camera.x-look),dy=anchorY-(camera.y+vh*.09);
 const targetX=camera.x+(Math.abs(dx)>halfX?dx-Math.sign(dx)*halfX:0);
 const targetY=camera.y+(Math.abs(dy)>halfY?dy-Math.sign(dy)*halfY:0);
 camera.x=clamp(camera.x+(targetX-camera.x)*(1-Math.exp(-dt*9)),vw/2,Math.max(vw/2,W-vw/2));
 // A launch is much faster than an ordinary jump. Catch up at the edge of
 // the safe area while retaining vertical slack during ground combat.
 const easedY=camera.y+(targetY-camera.y)*(1-Math.exp(-dt*7));
 const framedY=clamp(easedY,anchorY-vh*.36,anchorY+vh*.34);
 camera.y=clamp(framedY,vh/2,Math.max(vh/2,H-vh/2));
 return camera;
}
