import {W,H,MAP,PLATFORMS,PADS,TEAM,QUARRY,MID_CAMPS} from './data.js';
import {wayfindingFamily} from './world-art.js';
export function drawMapGuide(canvas,g){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,sx=(w-80)/W,sy=(h-70)/H;c.clearRect(0,0,w,h);c.fillStyle='#233d4b';c.fillRect(0,0,w,h);c.save();c.translate(40,35);
 for(const p of PLATFORMS){c.fillStyle=p.drop?'#75d6c5':'#788780';c.fillRect(p.x*sx,p.y*sy,p.w*sx,p.drop?3:Math.max(6,p.h*sy));if(p.solid){c.fillStyle='#e5d9a9';c.fillRect(p.x*sx,p.y*sy,p.w*sx,3);}}
 for(const well of PLATFORMS.filter(p=>p.kind==='well')){
  const x=(well.x+well.w/2)*sx;
  c.strokeStyle='#d9cc95';c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();c.moveTo(x,well.y*sy+6);c.lineTo(x,MID_CAMPS[0].y*sy-12);c.stroke();c.setLineDash([]);
  c.fillStyle='#e9db9f';c.beginPath();c.moveTo(x-3,MID_CAMPS[0].y*sy-15);c.lineTo(x+3,MID_CAMPS[0].y*sy-15);c.lineTo(x,MID_CAMPS[0].y*sy-10);c.closePath();c.fill();
 }
 c.font='600 12px '+wayfindingFamily;c.textAlign='center';for(const x of PADS){const xx=x*sx,y=MAP.floor*sy;c.strokeStyle='#edd390';c.lineWidth=2;c.setLineDash([3,5]);c.beginPath();c.moveTo(xx,y-7);c.lineTo(xx,MAP.upper*sy+7);c.stroke();c.setLineDash([]);c.fillStyle='#edd390';c.fillText('↑',xx,y-12);}
 for(const p of g.healthPacks){c.fillStyle=p.cooldown?'#738979':'#d4ff9c';c.fillRect(p.x*sx-5,p.y*sy-2,10,4);c.fillRect(p.x*sx-2,p.y*sy-5,4,10);}
 for(const e of g.entities){if(!e.alive||!['core','turret','hero'].includes(e.type)||(e.cloak>0&&e.team!==g.player.team))continue;const x=e.x*sx,y=e.y*sy;c.fillStyle=TEAM[e.team];if(e.type==='hero'){c.beginPath();c.arc(x,y-6,e===g.follow?6:3,0,Math.PI*2);c.fill();if(e===g.follow){c.strokeStyle='#fff4ca';c.lineWidth=2;c.stroke();}}else{c.fillRect(x-5,y-17,10,17);}}
 for(const camp of MID_CAMPS){
  const alive=g.entities.some(e=>e.type==='creep'&&e.alive&&e.home===camp.x&&e.homeY===camp.y);
  c.fillStyle=alive?'#a5e980':'#687578';c.beginPath();c.arc(camp.x*sx,camp.y*sy-5,2.7,0,Math.PI*2);c.fill();
 }
 const quarryX=QUARRY.x*sx,quarryY=QUARRY.y*sy-7;
 const bossAlive=g.entities.some(e=>e.type==='boss'&&e.alive);
 c.fillStyle=bossAlive?'#ffba58':'#829096';c.beginPath();c.moveTo(quarryX,quarryY-7);c.lineTo(quarryX+7,quarryY);c.lineTo(quarryX,quarryY+7);c.lineTo(quarryX-7,quarryY);c.closePath();c.fill();
 const bossLabel=bossAlive?'QUARRY KING':`QUARRY • ${Math.ceil(Math.max(0,g.bossRespawn-g.time))}s`;
 const labels=[[bossLabel,QUARRY.x,QUARRY.y-153],['REED MARKET',W/2,MID_CAMPS[0].y-80],['WATERWORKS',9050,845],['AURORA BASE',MAP.cores[0],MAP.floor+120],['SHOP',MAP.shops[0],MAP.floor+70],['CANOPY',MAP.topGates[0],MAP.upper-180],['CROWN • HEALTH',W/2,160],['FERN GROTTO',MAP.health[2].x,MAP.jungle+70],['ORCHID GROTTO',MAP.health[3].x,MAP.jungle+70],['FIELD GALLERY',3200,952],['SERVICE GALLERY',10000,952],['CANOPY',MAP.topGates[1],MAP.upper-180],['SHOP',MAP.shops[1],MAP.floor+70],['EMBER BASE',MAP.cores[1],MAP.floor+120]];
 for(const[text,x,y]of labels){c.font='700 12px '+wayfindingFamily;c.letterSpacing='.4px';c.lineWidth=4;c.strokeStyle='#233d4b';c.strokeText(text,x*sx,y*sy);c.fillStyle='#e5e0bc';c.fillText(text,x*sx,y*sy);}c.restore();}
