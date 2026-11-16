import {W,H,clamp} from './data.js';
// The hero may travel across 38% of the screen before the camera follows.
// Vertical slack absorbs ordinary jumps; launcher trips still pan smoothly.
export function followCamera(camera,hero,vw,vh,dt){
 const anchorY=hero.y-hero.h*.6;
 const halfX=vw*.19,halfY=vh*.19;
 if(camera.subject!==hero.id||Math.abs(hero.x-camera.x)>vw*1.2){
  camera.x=hero.x;camera.y=hero.y-vh*.21;camera.subject=hero.id;
 }
 const dx=hero.x-camera.x,dy=anchorY-(camera.y+vh*.09);
 const targetX=camera.x+(Math.abs(dx)>halfX?dx-Math.sign(dx)*halfX:0);
 const targetY=camera.y+(Math.abs(dy)>halfY?dy-Math.sign(dy)*halfY:0);
 camera.x=clamp(camera.x+(targetX-camera.x)*(1-Math.exp(-dt*9)),vw/2,Math.max(vw/2,W-vw/2));
 camera.y=clamp(camera.y+(targetY-camera.y)*(1-Math.exp(-dt*7)),vh/2,Math.max(vh/2,H-vh/2));
 return camera;
}
