import {clamp} from './data.js';

export const WORLD_ZOOM=.75;

export function followCamera(camera,hero,vw,vh,dt){
 const anchor=hero.y-hero.h*.62;
 const cut=camera.subject!==hero.id||Math.abs(hero.x-camera.x)>vw*.5||Math.abs(anchor-camera.y)>vh*.7;
 camera.x=hero.x;
 camera.subject=hero.id;
 if(cut){camera.y=anchor;return camera;}
 const delta=anchor-camera.y;
 // Let short airborne movements breathe. On landing, settle onto the body.
 const slack=hero.grounded?0:vh*.035;
 const shift=Math.sign(delta)*Math.max(0,Math.abs(delta)-slack);
 const eased=camera.y+shift*(1-Math.exp(-dt*10));
 camera.y=clamp(eased,anchor-vh*.12,anchor+vh*.12);
 return camera;
}
