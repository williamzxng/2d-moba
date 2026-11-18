import {H,clamp} from './data.js';

export const WORLD_ZOOM = .5;

export function followCamera(camera,hero,vw,vh,dt){
 const jumpFrame=vh*WORLD_ZOOM;
 const anchor=hero.y-hero.h*.6;
 const cut=camera.subject!==hero.id||Math.abs(hero.x-camera.x)>vw*.5||Math.abs(anchor-camera.y)>jumpFrame;
 camera.x=hero.x;
 camera.subject=hero.id;
 if(cut)camera.y=hero.y-jumpFrame*.21;
 const delta=anchor-(camera.y+jumpFrame*.09);
 const slack=jumpFrame*.15;
 const travel=Math.sign(delta)*Math.max(0,Math.abs(delta)-slack);
 const eased=camera.y+travel*(1-Math.exp(-dt*7));
 const framed=clamp(eased,anchor-jumpFrame*.36,anchor+jumpFrame*.34);
 camera.y=clamp(framed,jumpFrame/2,Math.max(jumpFrame/2,H-vh/2));
 return camera;
}
