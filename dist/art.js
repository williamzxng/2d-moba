import {HEROES,WEAPON_POSES,clamp} from './data.js';
const INK='#261e35';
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
// Frontier production rigs: small angular faces, long articulated limbs, and
// deliberately different silhouettes. All details are native vector artwork.
const paths=new Map();
function P(c,d,fill,stroke=INK,width=1.65){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}}
function E(c,x,y,rx,ry,fill,stroke=INK,width=1.3){c.beginPath();c.ellipse(x,y,Math.max(.15,rx),Math.max(.15,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function L(c,x,y,xx,yy,color=INK,width=1.2){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function metal(c,x,y,r=1.2){E(c,x,y,r,r,'#dfb56d',INK,.65);L(c,x-.4,y-.4,x+.4,y-.4,'#fff0b9',.6);}
function strap(c,x,y,angle,length=15){c.save();c.translate(x,y);c.rotate(angle);P(c,`M-2 0 2 0 2 ${length} -2 ${length}Z`,'#a97545',INK,.9);P(c,'M-3 3 3 3 3 9-3 9Z','#dcb86c',INK,.85);P(c,'M-1 4 1 4 1 8-1 8Z','#60474b',null);c.restore();}
function flash(c,x,y,t,col='#ffe27e'){c.save();c.translate(x,y);c.rotate(Math.sin(t*87)*.08);P(c,'M0-4 11-7 7-13 20-6 29-3 21 1 28 8 12 5 8 10 7 3 0 4Z',col,INK,1);P(c,'M0-2 12-4 21-2 12 2 0 2Z','#fff9dc',null);c.restore();}
function bone(c,a,b,w,col,shade,rim){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx)-Math.PI/2);c.beginPath();c.moveTo(-w*.6,0);c.quadraticCurveTo(-w*.8,len*.25,-w*.45,len);c.lineTo(w*.43,len);c.quadraticCurveTo(w*.38,len*.42,w*.55,0);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=INK;c.lineWidth=1.6;c.stroke();c.beginPath();c.moveTo(w*.05,1);c.lineTo(w*.4,len-1);c.lineTo(-w*.12,len-2);c.lineTo(-w*.28,len*.45);c.closePath();c.fillStyle=shade;c.fill();L(c,-w*.44,3,-w*.31,len*.65,rim,1);c.restore();}
function foot(c,x,y,angle,id,front){c.save();c.translate(x,y);c.rotate(angle);
 if(id==='nova'){P(c,'M-3-8 2-7 5-1 15 1 18 4 5 3 0 1-6 4-11 4-7 0Z',front?'#40d7dc':'#288caa',INK,1.5);P(c,'M0-4 4 1 12 2 5 2 0 0-5 2Z','#f5ad37',null);L(c,-7,2,-4,0,'#b5f8df',.9);}
 else if(id==='vex'){P(c,'M-3-9 3-8 4-2 12 1 14 4 8 3 3 1 5 5 0 4-2 1-6 5-10 4-6 0Z',front?'#d4519f':'#793d85',INK,1.4);P(c,'M11 1 15 4 12 4M2 2 6 5 3 5M-7 2-10 5-10 3','#bdebb5',INK,.7);}
 else if(id==='bront'){P(c,'M-10-11 6-13 13-6 16 0 12 4-12 3-15-2Z',front?'#6e625c':'#4b4657',INK,2);P(c,'M-10-9 4-10 9-5-8-4Z','#b29563',INK,.8);L(c,-11,1,12,2,'#222134',2);}
 else {P(c,'M-4-10 3-10 4-3 9-1 15 1 17 4-8 4-9 1-6-3Z',front?'#795049':'#463c4d',INK,1.5);P(c,'M-4-9 2-9 3-4-4-3Z','#d39b4c',INK,.8);P(c,'M-5-1 4-2 9 0 3 1-6 2Z',front?'#b37c52':'#765251',null);L(c,-7,3,16,3,'#e2bd76',1);metal(c,-1,-6,.8);}
 c.restore();}
function leg(c,m,id,front,hip,knee,heel,w,col,shade,rim){const sign=front?1:-1,p=m.phase+(front?0:Math.PI),stride=m.moving?Math.sin(p)*m.pace:0,dir=m.velocity*m.face<0?-1:1;
 let a=[...hip],b=[knee[0]+stride*9*dir,knee[1]],f=[heel[0]+stride*(id==='bront'?9:19)*dir,heel[1]-(m.moving?Math.max(0,Math.cos(p))*m.pace*14:0)];
 if(m.air){f[0]+=sign*(m.rising?11:5);f[1]-=m.rising?(front?20:11):(front?4:12);b[0]+=sign*5;b[1]-=front?5:2;}
 if(id==='mox'&&(m.flying||m.air)){f[1]-=front?15:3;f[0]+=Math.sin(m.time*4+sign)*3;b[1]-=front?5:0;}
 bone(c,a,b,w,col,shade,rim);bone(c,b,f,w*.72,col,shade,rim);
 if(id==='rook'||id==='mox'){c.save();c.translate(...b);P(c,'M-4-4 2-5 5-1 2 6-4 3Z','#c49a45',INK,1);P(c,'M-2-3 1-3 2 1-2 3Z','#f6ce70',null);c.restore();}
 foot(c,f[0],f[1],m.air?sign*.16:stride*.08,id,front);}
function narrowEye(c,x,y,scale=1,color='#edf696',blink=1){c.save();c.translate(x,y);c.scale(scale,scale);if(blink<.3){P(c,'M-5 0 Q0 1 6-3',null,INK,1.4);}else{P(c,'M-6-2 6-4 4 2-1 3Z',color,INK,.95);P(c,'M2-3 3-3 2 2 1 2Z',INK,null);L(c,-7,-3,5,-5,INK,1.6);}c.restore();}

function rook(c,m){
 // The coat's split hem and long legs define the silhouette before details.
 c.save();c.translate(-8,-70);c.rotate(Math.sin(m.time*5)*.025-m.pace*.13);
 P(c,'M-7-14 Q-11 6-28 25 L-43 47-33 42-31 54-21 47-16 58-8 44 0 48 6 29 8 1Z','#65414f',INK,2);P(c,'M-8-9-13 20-34 44-26 38-26 45-19 40-15 47-10 36 0 31 3 4Z','#ba7146',null);P(c,'M-12 16-27 34-16 28-9 34-2 21Z','#8e4b41',null);P(c,'M-9-5 Q-16 23-38 44',null,'#efad62',1.3);c.restore();
 leg(c,m,'rook',false,[-8,-51],[-21,-28],[-28,0],9,'#42374c','#2e283e','#817280');
 leg(c,m,'rook',true,[5,-51],[15,-26],[19,0],9,'#514355','#302b43','#9b8491');
 // Rear sleeve folded back at the hip.
 P(c,'M-11-83 Q-24-87-30-72 L-19-58-10-62-19-73-12-74Z','#5d3b46',INK,1.8);P(c,'M-25-72-16-61-11-64-19-75Z','#b57a51',null);
 P(c,'M-17-64-9-66-6-61-12-56-19-59Z','#cc8e40',INK,1.3);P(c,'M-12-65-7-61-12-58',null,'#f5c56c',1.1);
 P(c,'M-13-82-1-88 13-79 15-62 7-50-12-50-17-65Z','#3d434e',INK,1.9);P(c,'M2-83 11-76 10-58 4-52-2-56Z','#89aca7',null);P(c,'M-12-79-6-74-9-52-17-44-20-61Z','#6e4249',INK,1.2);P(c,'M9-82 17-77 18-59 11-43 6-49 11-62Z','#9a5c40',INK,1.2);
 P(c,'M-10-83-2-74-7-69-16-79Z','#d19b62',INK,1);P(c,'M4-86 12-80 5-71 1-77Z','#f0bc69',INK,1);
 strap(c,-8,-76,-.37,24);P(c,'M-12-54 12-56 13-51-13-49Z','#947044',INK,1.2);P(c,'M-1-56 5-56 5-50-1-50Z','#e6b34f',INK,1);P(c,'M1-54 3-54 3-52 1-52Z','#574143',null);
 P(c,'M-14-50-7-49-10-32-16-34Z','#573947',INK,1.1);P(c,'M-15-47-9-46-10-41-16-42Z','#bb8b50',INK,.8);metal(c,-12,-43,.7);
 // Wind-lifted red bandanna breaks the dark coat from the head.
 c.save();c.translate(3,-84);c.rotate(-m.pace*.1+Math.sin(m.time*7)*.04);P(c,'M-10-5 3-7 11-2 20-8 34-12 27-2 20-1 30 2 14 7 2 3-5 8-10 1Z','#b83242',INK,1.35);P(c,'M8-2 23-7 17 1 6 2Z','#ef6754',null);P(c,'M-6-2 1 2 6-1',null,'#f48859',1.1);c.restore();
 // Narrow hyena face, tapered muzzle, and ears projecting above the hat.
 c.save();c.translate(2,-94);c.rotate(m.aim*.1-m.hit*.09);
 P(c,'M-11-9-20-28-12-25-3-13 2-31 10-24 10-11Z','#c98735',INK,1.6);P(c,'M-14-24-10-14-7-12-12-23ZM4-25 3-14 7-13Z','#e9b64c',null);P(c,'M-17-25-13-28-10-24-6-17-12-20Z','#472d42',null);
 P(c,'M-9-13 6-16 16-9 14-3 24 1 19 7 11 7 7 13 3 8-3 12-3 6-12 5-7 1-13-2Z','#d79733',INK,1.6);P(c,'M-7-12 5-13 9-9 0-5-8-4Z','#f7ce68',null);P(c,'M4-3 13-4 22 2 17 5 7 4 2 8-2 5Z','#ffe4a0',INK,.85);P(c,'M19 0 25 1 22 4 18 3Z','#3b2c3c',INK,.8);
 narrowEye(c,8,-7,.85,'#fff5bd',m.blink);P(c,'M8 4 18 4 13 7 8 6Z','#402c3c',null);P(c,'M9 4 12 4 11 6Z','#fff0ba',null);L(c,-5,-1,-1,1,'#684135',1);L(c,-6,2,-2,3,'#684135',1);
 P(c,'M-28-11 Q-5-10 24-22 L22-17 31-20 25-12 12-8-4-5-22-6Z','#4f3249',INK,1.8);P(c,'M-22-10-5-9 22-18 16-12-2-7Z','#9e6345',null);P(c,'M-16-11-12-23-5-21 4-17 10-18 14-16-4-9Z','#52394d',INK,1.4);P(c,'M-13-13-9-20-5-19 3-15Z','#8c5d50',null);L(c,-12,-12,7,-17,'#f0bd66',1.1);metal(c,1,-14,.9);c.restore();
 // Gun, wrist and elbow are a single articulated firing assembly.
 c.save();c.translate(12,-87);c.rotate(m.aim-m.recoil*.12);c.translate(-1-m.recoil*3,9);
 P(c,'M-6-5 3-8 11-2 20-2 21 5 8 6-3 1Z','#72514d',INK,1.7);P(c,'M0-5 7-1 17 0 17 2 7 3Z','#dfab5f',null);
 P(c,'M16-7 24-7 28-2 26 6 20 9 16 6Z','#694957',INK,1.3);P(c,'M18-4 25-4 25 0 18 0Z','#a77d69',null);L(c,20,2,26,2,'#c79971',.9);
 P(c,'M22-10 31-10 35-5 32 2 27 2 27 9 22 7 21 2 18-1Z','#655965',INK,1.4);P(c,'M25-13 49-13 54-10 54-5 29-5Z','#c18b32',INK,1.5);P(c,'M27-12 50-12 51-10 29-9Z','#ffdc6e',null);P(c,'M28-5 51-5 49-3 30-3Z','#765329',null);P(c,'M33-14 36-15 36-3 33-2Z','#dbc489',INK,.9);P(c,'M45-15 48-14 48-3 45-3Z','#ddc990',INK,.9);E(c,54,-9,3,5,'#f1bd47',INK,1.2);E(c,54,-9,1.4,2.7,'#37384e',null);E(c,29,-5,3.3,4.1,'#c8a559',INK,1);L(c,28,-7,30,-7,'#fff0ac',1);if(m.firing)flash(c,57,-9,m.time);c.restore();
 if(m.casting&&m.slot===0){c.save();c.translate(-19,-65);c.rotate(-m.cast*.8);for(let n=0;n<3;n++){c.save();c.translate(n*4-3,0);P(c,'M-2-7 1-8 2 6-1 7Z','#e85243',INK,.8);P(c,'M-2-1 1-2 2 1-1 2Z','#e6c97e',null);P(c,'M0-8 Q-2-13 2-15',null,'#ecb65b',.8);c.restore();}c.restore();}
}

function vex(c,m){
 // Long coiled tail occupies the space above an intentionally low body.
 c.save();c.translate(-14,-40);c.rotate(Math.sin(m.time*4)*.045-m.pace*.07);
 P(c,'M8 2C-20 3-50-4-51-27C-53-51-16-61 8-62C38-65 42-49 29-47C36-53 26-58 8-56C-16-53-42-46-41-29C-40-12-19-10 10-7Z','#b6488e',INK,1.8);P(c,'M-43-22C-49-44-19-55 6-58C22-61 34-57 35-53',null,'#f080bb',1.6);P(c,'M-47-35-42-29-45-22-49-27ZM-39-48-33-43-38-39-43-42ZM-24-56-20-51-26-48-30-53ZM-7-61-3-56-9-55-12-59ZM11-61 13-57 7-57 5-61Z','#63315f',null);c.restore();
 leg(c,m,'vex',false,[-10,-35],[-26,-22],[-33,0],8,'#9a3e82','#5f3060','#f185b4');
 leg(c,m,'vex',true,[-2,-33],[17,-27],[8,0],9,'#c64c98','#703762','#ef9abe');
 P(c,'M-18-58-6-67 10-63 14-49 4-31-17-30-24-40Z','#433440',INK,1.9);P(c,'M-12-60 0-61 9-53 4-41-11-38-17-43Z','#6a5b64',null);P(c,'M-21-43-8-47 7-44 3-32-15-32Z','#2d283c',null);
 P(c,'M-18-57-14-61-2-51 7-45 3-40-11-49Z','#c5a57c',INK,1);strap(c,-7,-58,-.6,24);P(c,'M-17-34 4-37 7-32-15-28Z','#876648',INK,1.2);metal(c,0,-33,1.2);
 // Layered shoulder armour and a clawed support arm.
 P(c,'M-15-61-24-56-29-45-23-40-15-46-8-56Z','#937f72',INK,1.6);P(c,'M-22-55-26-47-20-46-14-55Z','#d8c4a0',null);L(c,-22,-52,-18,-50,'#4e4053',1);L(c,-23,-49,-19,-47,'#4e4053',1);
 bone(c,[-23,-43],[-28,-28],5,'#ae488e','#6b3168','#ed96bd');bone(c,[-28,-28],[-18,-20],4,'#ad428a','#6e3466','#f193ba');P(c,'M-22-24-15-22-12-17-17-18-21-20-24-19Z','#d363a7',INK,1.1);
 // A swept reptilian crest, pinched eye and long mischievous jaw.
 c.save();c.translate(13,-62);c.rotate(m.aim*.1-m.hit*.1);
 P(c,'M-13-11-28-27-17-24-20-33-3-25 7-22 12-13Z','#7e377c',INK,1.6);P(c,'M-20-26-7-22 0-17-10-18Z','#e561ad',null);P(c,'M-11-12-2-22 12-17 20-10 16-4 23 1 20 7 9 11-3 6-11-1Z','#c44c99',INK,1.65);P(c,'M-5-18 6-18 10-13 0-10-6-7Z','#ed77ba',null);P(c,'M1-3 15-4 23 1 19 6 7 7 0 3Z','#e778b3',INK,1);narrowEye(c,9,-8,.9,'#d8f26b',m.blink);P(c,'M4 4 18 3 14 7 8 8Z','#54304e',null);P(c,'M6 4 9 4 8 6ZM12 4 15 4 14 6Z','#f5edb4',null);E(c,19,0,1,.7,INK,null);P(c,'M-10 2 0 10 13 8 8 15-2 14-12 8Z','#513343',INK,1.1);P(c,'M-8 6 1 12 8 11',null,'#b7778b',1.2);c.restore();
 // Sword shoulder rotates; the long wrist and blade stay distinct from the torso.
 c.save();c.translate(6,-53);c.rotate(-m.recoil*.65+m.cast*.18);
 bone(c,[0,0],[12,15],5.6,'#c24e9e','#823671','#f8a0c9');P(c,'M9 12 16 13 19 21 13 24 9 19Z','#b7c1a2',INK,1.1);L(c,11,15,16,16,'#ecedbe',.9);L(c,12,18,17,19,'#465257',.9);bone(c,[15,22],[24,27],4,'#cf60a6','#84366c','#faacd0');
 P(c,'M21 22 28 24 31 28 28 31 23 28 18 29Z','#d566ab',INK,1.1);P(c,'M26 28 32 23 37 29 31 34Z','#a68d6a',INK,1.1);P(c,'M31 28 35 26 60 43 67 48 56 46 34 33Z','#caf0ba',INK,1.3);P(c,'M35 28 61 44 41 35 34 32Z','#75bb9b',null);L(c,35,27,61,44,'#f7f9d4',1);P(c,'M26 26 29 22 32 25 29 28Z','#704c5e',INK,.8);c.restore();
 if(m.casting&&m.slot===1)P(c,'M-34-39Q-48-5 8 9Q38 8 42-9',null,'#f4b1dd',1.6);
}
function boilerArm(c,x,y,angle,front){c.save();c.translate(x,y);c.rotate(angle);
 P(c,'M-14-4 Q-24 8-19 26 L-14 38 9 34 17 19 Q23 1 7-6Z',front?'#758050':'#56664d',INK,2.2);P(c,'M-15-1-19 11-11 18 9 14 14 5 4-4Z','#a2a16c',INK,1);P(c,'M-16 7-10 0 2-1-2 8Z','#d5b66b',null);P(c,'M-19 17-11 21 10 18 8 27-13 30Z','#514753',INK,1.4);P(c,'M-16 15-10 18-9 23-15 21Z','#e6bf77',null);
 P(c,'M-16 29Q-24 37-23 49L-17 62 2 65 19 59 20 45Q16 31 7 28Z',front?'#6b4e59':'#463c50',INK,2.1);P(c,'M-17 33-20 43-10 47-1 41 0 30Z','#8a6970',null);P(c,'M7 33 15 39 18 50 12 52 7 43Z','#a28678',null);
 P(c,'M-20 45-9 43-4 54-7 64-18 62Z','#b28a60',INK,1.2);P(c,'M-7 45 4 44 9 55 6 65-5 65Z','#c8a075',INK,1.2);P(c,'M7 45 17 45 21 54 17 61 8 63Z','#a78567',INK,1.2);P(c,'M-18 47-10 47-8 51-17 51ZM-4 47 3 47 5 51-3 52ZM10 47 16 48 18 52 11 52Z','#e7c795',null);
 P(c,'M-17-1-13-6-9-5-11 0-7-2-4 3-9 1-12 7-14 2-19 7Z','#9eae43',INK,.65);P(c,'M3 15 8 11 10 17 15 16 12 22 8 20 5 25Z','#a6b746',INK,.6);L(c,-13,33,-5,30,'#e5c98e',1.2);L(c,6,5,10,7,'#433b40',1.1);metal(c,-16,13,1.3);metal(c,12,11,1.2);c.restore();}
function bront(c,m){
 // Back pressure vessel and three red warheads make a clear asymmetric skyline.
 c.save();c.translate(13,-81);c.rotate(m.aim*.12-m.recoil*.06);
 P(c,'M-22-14-18-28 7-31 22-21 23 11-18 13Z','#76573e',INK,2);P(c,'M-17-24 1-27 7-19 6 6-16 8Z','#b08b4c',INK,1.1);P(c,'M-20-18-15-20-12 4-17 6Z','#e2bd6b',INK,.9);P(c,'M9-28 22-34 34-26 30 5 13 10 5 0Z','#8c6948',INK,1.7);P(c,'M14-26 20-29 27-24 23 3 16 4Z','#b79a60',null);P(c,'M19-27 30-30 37-25 33-14 21-11Z','#494452',INK,1.4);P(c,'M21-14 34-16 42-10 37 0 24 1Z','#494452',INK,1.4);P(c,'M22 1 35 0 42 6 37 17 25 16Z','#494452',INK,1.4);
 P(c,'M24-27 Q33-33 45-31L36-22 25-20Z','#b63a3a',INK,1.2);P(c,'M25-25 39-30 33-25Z','#ff8a54',null);P(c,'M27-12 Q39-19 49-15L41-7 29-5Z','#cb4b3e',INK,1.2);P(c,'M29-10 42-15 37-10Z','#ffac63',null);P(c,'M28 4Q39-1 49 4L40 11 29 12Z','#bf3c3c',INK,1.2);P(c,'M30 5 43 3 36 8Z','#ff8e4b',null);c.restore();
 P(c,'M-28-91-26-105-19-112-6-110 2-99',null,INK,7);P(c,'M-28-91-26-105-19-112-6-110 2-99',null,'#a16c36',4.5);P(c,'M-25-104-19-109-8-107',null,'#edb959',1.2);L(c,-23,-107,-20,-102,'#59443b',1.1);L(c,-13,-110,-13,-105,'#59443b',1.1);
 leg(c,m,'bront',false,[-19,-30],[-26,-17],[-25,0],16,'#706454','#473d4b','#b2a17b');leg(c,m,'bront',true,[19,-31],[24,-15],[27,0],17,'#82715c','#51444d','#d3b47e');
 P(c,'M-39-80 Q-32-101-8-100L24-92Q45-84 41-58L30-28 15-18-20-20-39-36-45-57Z','#69754c',INK,2.5);P(c,'M-32-82Q-27-95-9-94L12-88 5-65-24-54-39-59Z','#95965d',INK,1.2);P(c,'M-33-77-24-87-14-88-17-77-29-70Z','#b3af65',null);P(c,'M9-89 29-81 34-63 20-53 2-65Z','#4d5d47',null);P(c,'M-34-52-16-60 9-58 31-47 26-24 10-18-19-24-34-35Z','#51404d',INK,1.8);
 // Heavy flange around the open furnace, with a bright readable orange core.
 P(c,'M-17-56Q-3-66 14-55L23-43 17-27-2-22-22-31-25-45Z','#9a7651',INK,1.8);P(c,'M-14-51Q-2-59 12-51L17-42 12-31-2-27-17-34-20-43Z','#302738',INK,1.4);P(c,'M-13-49Q0-55 10-48L14-41 9-34-2-30-15-36-17-42Z',m.explode?'#fff294':'#ff9f24',INK,1.2);P(c,'M-8-50-11-34-6-32-2-51ZM3-51 1-31 6-34 8-49Z','#ffde45',null);P(c,'M-14-51-17-35M-4-55-8-29M7-54 3-29M16-48 10-30',null,'#76504b',2.7);P(c,'M-21-45-18-52-14-54',null,'#dfb56c',1.2);metal(c,-21,-42,1.2);metal(c,19,-42,1.2);metal(c,-3,-59,1.3);metal(c,-1,-25,1.2);
 // Corrugated chest hoses avoid a large undifferentiated flat torso.
 P(c,'M-27-71C-38-65-34-51-23-52L-15-59M24-73C37-69 37-53 26-51',null,INK,7);P(c,'M-27-71C-38-65-34-51-23-52L-15-59M24-73C37-69 37-53 26-51',null,'#b17d45',4.5);for(let k=0;k<4;k++){L(c,-33+k*.8,-65+k*3,-28+k*.8,-63+k*3,'#59443d',.9);L(c,30,-67+k*3,35,-66+k*3,'#59443d',.9);}
 // Small hostile face inside a deep helmet: tusks, snout, glowing slit eyes.
 c.save();c.translate(9,-77);c.rotate(m.hit*-.08);P(c,'M-18-12Q-9-25 7-20L20-11 17 6 7 11-10 9-20 0Z','#676f45',INK,1.7);P(c,'M-14-13-6-20 8-17 13-11-1-13Z','#a09c54',null);P(c,'M-14-10 12-9 16-1 8 6-10 3-17-4Z','#322734',INK,1.2);P(c,'M-10-7-3-6-4-3-8-3ZM5-6 12-5 9-2 5-3Z','#f79c34',null);P(c,'M-3-2 8-2 15 6 11 14-1 16-10 11-8 4Z','#a37659',INK,1.4);P(c,'M-1 0 6 1 10 7 1 8-6 6Z','#c49a6a',null);P(c,'M0 8 2 11 0 14-3 12ZM8 7 11 9 8 12 6 10Z','#3b2a32',null);
 c.save();c.translate(0,m.casting&&m.slot===0?m.cast*4:0);P(c,'M-11 0Q-18-1-17-13Q-27 4-14 10L-8 8Z','#d3bd8b',INK,1.1);P(c,'M-17-8Q-20 3-13 7',null,'#fff0bd',1.2);P(c,'M13 1Q23-2 20-12Q32 2 20 11L12 10Z','#d9c38e',INK,1.1);P(c,'M22-7Q26 2 18 8',null,'#fff3c3',1.2);c.restore();P(c,'M-16-14-20-21-13-18-11-24-6-19-2-22 2-16Z','#a9ba3c',INK,.6);c.restore();
 boilerArm(c,-36,-75,Math.sin(m.phase)*m.pace*.07+m.hit*.1,false);boilerArm(c,35,-72,-Math.sin(m.phase)*m.pace*.05-m.cast*.1,true);
 // Paint chips and moss break up the plated surfaces without changing values.
 P(c,'M-32-87-27-91-23-87-28-85ZM-20-96-15-95-17-91-21-91ZM20-88 25-86 23-81 19-83Z','#d2b16c',null);P(c,'M-31-89-27-90-26-88M21-86 24-84',null,'#4e4a3d',.8);P(c,'M-33-96-38-99-32-99-34-104-27-100-23-105-22-99-16-103-18-96Z','#bacb42',INK,.7);
 if(m.explode){c.save();c.globalAlpha=.4+Math.sin(m.time*30)*.2;P(c,'M-20-102Q-29-114-19-120M0-105Q8-114 1-121',null,'#ffe69d',2);c.restore();}
}

function nova(c,m){
 // Long sprung runner's legs; the back arm counterbalances the aim arm.
 leg(c,m,'nova',false,[-8,-46],[-23,-23],[-33,0],6.8,'#41bfcb','#226e8b','#c0f3df');
 leg(c,m,'nova',true,[0,-45],[22,-26],[32,0],7.2,'#59dde0','#2b91ac','#d0ffee');
 c.save();c.translate(-13,-66);c.rotate(-Math.sin(m.phase)*m.pace*.24-m.cast*.08);bone(c,[0,0],[-11,15],4.9,'#39b7c3','#23768a','#a9f0d6');bone(c,[-11,15],[-14,32],3.8,'#45c8cf','#287987','#baf8e5');P(c,'M-17 29-11 31-9 37-7 44-10 43-13 37-13 47-16 46-16 37-20 44-22 43-19 35-23 39-25 37-20 31Z','#46c9cf',INK,1.1);P(c,'M-19 32-16 34-17 40',null,'#b8f4dc',.9);c.restore();
 P(c,'M-15-70-3-77 11-68 8-53-2-44-14-48-19-59Z','#334f5b',INK,1.7);P(c,'M-4-73 6-68 6-57-3-49-8-53Z','#c2d6b6',null);P(c,'M-14-69-9-68-11-50-16-53-18-62Z','#d1a345',INK,1);P(c,'M2-74 9-72 13-62 7-56 5-65Z','#d59733',INK,1);L(c,-12,-64,-13,-55,'#ffe5a0',1.2);P(c,'M-13-47 0-50 5-45-9-42-15-44Z','#9b722f',INK,1.2);metal(c,-2,-46,1.1);
 strap(c,-6,-68,.4,16);P(c,'M-16-55-21-54-22-45-16-43-13-47Z','#ba8c37',INK,1);P(c,'M-20-52-17-52-17-46-20-47Z','#e2b552',null);metal(c,-18,-49,.7);
 c.save();c.translate(1,-79);c.rotate(m.aim*.08-m.hit*.15);
 // A swept dorsal fin and wedge-shaped goggles, with no oversized cute eyes.
 P(c,'M-8-3-29-15-43-19-30-22-37-31-21-26-21-37-8-26 2-20 10-10Z','#29b8cc',INK,1.6);P(c,'M-33-20-25-23-28-28-17-24-17-30-8-23 1-16-5-13Z','#f7a534',INK,.7);P(c,'M-27-18-10-12-5-6',null,'#8eeddf',1.2);
 P(c,'M-13-12-4-20 8-17 19-10 17-2 21 2 14 10 3 12-8 5-15-3Z','#36bcc8',INK,1.6);P(c,'M-10-11-2-17 8-14 12-8-2-4Z','#87e6d9',null);P(c,'M1 3 16 0 20 3 12 10 4 10-3 6Z','#b3f2da',INK,1);P(c,'M5 5 15 3 12 7 7 8Z','#24536c',null);P(c,'M7 5 11 5 10 6Z','#fff8cf',null);
 P(c,'M-12-12-1-14 14-11 16-2 5 1-6-3Z','#bf842c',INK,1.5);P(c,'M-9-10 0-11 12-9 12-4 5-2-4-5Z','#ffd45b',INK,.8);P(c,'M-6-9 1-10 9-8 10-5 4-3-2-5Z','#ff9d20',null);P(c,'M-5-9-1-9 3-4-1-5Z','#fff5ad',null);P(c,'M8-8 10-7 10-5 8-4Z','#fff5c8',null);P(c,'M-15-13-12-11-8-4-11-2-16-8Z','#405a64',INK,.8);c.restore();
 // Compact pressure pistol with a transparent cyan reservoir.
 c.save();c.translate(12,-78);c.rotate(m.aim-m.recoil*.1);c.translate(-2-m.recoil*2,14);bone(c,[0,0],[13,7],4.6,'#42c5ca','#22788f','#baf6df');bone(c,[13,7],[23,-5],4,'#51d6d6','#24869b','#c7fae3');P(c,'M20-9 27-10 29-6 27 0 22 1 19-3Z','#45c1c8',INK,1.1);P(c,'M23-13 29-14 32-8 30-1 25-2 24-6Z','#4a6471',INK,1);P(c,'M25-18 42-19 47-15 46-9 28-8 24-12Z','#bd8b31',INK,1.4);P(c,'M29-17 40-18 43-15 42-11 29-10Z','#5ce2dc',INK,.8);P(c,'M31-16 39-17 39-15 31-14Z','#d7ffde',null);P(c,'M25-18 29-18 29-9 25-9ZM39-20 43-19 43-9 39-9Z','#eec55d',INK,.85);E(c,47,-14,3.7,5.2,'#e8b64d',INK,1.1);E(c,48,-14,2.3,3.6,'#45c9da',INK,.8);E(c,48,-15,1.1,2,'#d8ffed',null);if(m.firing){P(c,'M53-16 64-18 71-14 64-11 54-12Z','#b3ffee',INK,.8);E(c,61,-6,1.9,2.8,'#6deae8',INK,.6);}c.restore();
 if(m.tornado){c.save();c.globalAlpha=.6;P(c,'M-39-29Q-4-42 34-30M-33-51Q0-60 29-51M-42-10Q0 2 38-15',null,'#a0f8ed',2.2);c.restore();}
}
function turbine(c,x,y,angle,front,m){c.save();c.translate(x,y);c.rotate(angle);
 P(c,'M-17-19Q-22-8-19 8L-11 22 8 22 18 12 19-8 10-23-7-27Z',front?'#8c9b84':'#657e78',INK,1.9);P(c,'M-14-18-7-24 8-20 12-13 4-8-12-9Z','#d3c58c',INK,1);P(c,'M-17-4-14 9-8 18 4 19 11 12 6 5Z','#3c626d',null);P(c,'M-10-25-6-27-2-23-4-17-8-19Z','#f4c46d',INK,.85);P(c,'M11-18 15-13 17-4 13-3 11-10Z','#e7ba63',INK,.85);P(c,'M-19 0-15-1-11 10-14 13Z','#c6a46b',INK,.85);
 E(c,2,0,14,18,'#285360',INK,1.5);E(c,3,1,10.5,14,'#397f84',INK,1.1);E(c,4,2,7,10,'#274554',INK,1.2);P(c,'M-3-9 0-10 4-3 1-1ZM8-9 11-6 7 0 4-2ZM12 2 12 6 6 7 6 4ZM5 12 2 12 1 6 4 5ZM-5 6-6 2 0 1 1 4Z','#7bc6bc',INK,.5);E(c,4,2,4.5,6,'#5bf0e8',INK,1);E(c,4,1,2.3,3.7,'#d3fff0',null);L(c,-13,-16,-8,-21,'#fff0b0',1.1);metal(c,-16,-8,.9);metal(c,13,11,.9);P(c,'M-9 19 6 20 7 28-5 29-11 25Z','#466673',INK,1.4);P(c,'M-6 21 4 22 3 26-5 26Z','#89b5b4',null);
 if(m.flying||m.air){const flick=Math.round(Math.sin(m.time*38)*3);c.save();c.translate(-3,26);c.scale(1,1+flick*.03);P(c,'M-4 0 6 0 5 19 1 36-3 19Z','#31c8db',null);P(c,'M-1 1 3 1 2 26 0 20Z','#b5fff0',null);c.restore();}c.restore();}
function mox(c,m){
 // Twin full-sized turbines frame a very thin pilot, not a large round head.
 turbine(c,-23,-102,-.3,false,m);turbine(c,16,-111,.25,true,m);
 P(c,'M-18-88-10-72 13-74 20-94',null,INK,5);P(c,'M-18-88-10-72 13-74 20-94',null,'#a48558',3);P(c,'M-17-86-10-78',null,'#edc477',1);
 leg(c,m,'mox',false,[-7,-53],[-15,-26],[-17,0],6,'#ab813e','#675143','#e8b35d');
 leg(c,m,'mox',true,[4,-53],[20,-38],[11,-14],6.4,'#bd9546','#7b5841','#ffd476');
 P(c,'M-11-82 0-88 11-80 10-60 3-50-10-52-16-66Z','#51404a',INK,1.8);P(c,'M-4-83 5-80 8-67 2-57-6-57-8-70Z','#b37746',null);P(c,'M-6-82-1-77 4-81 7-77 1-68-5-72Z','#d9bc88',INK,.85);P(c,'M-14-79-10-78-8-57-12-55-17-70Z','#8a5942',INK,1);strap(c,-7,-79,.19,24);strap(c,5,-77,-.3,21);
 P(c,'M-12-55 10-59 11-54-11-50Z','#b58c4c',INK,1.1);P(c,'M-1-57 5-58 6-52 0-51Z','#ebc572',INK,.85);P(c,'M1-55 4-55 4-53 1-53Z','#58434b',null);
 P(c,'M-15-59-21-55-23-38-16-34-11-43Z','#6d4c48',INK,1.3);P(c,'M-20-53-15-52-17-42-21-43Z','#b3895d',INK,.8);metal(c,-17,-48,.8);P(c,'M-13-48-9-46-13-30-17-33Z','#786064',INK,.9);L(c,-14,-44,-16,-36,'#c2a482',.8);
 // Rear glove is hooked into the harness.
 bone(c,[-12,-76],[-23,-66],5,'#775145','#453442','#d29a59');bone(c,[-23,-66],[-18,-56],4.4,'#d9a449','#895c34','#fbe194');P(c,'M-22-59-15-61-11-56-14-52-20-52-24-55Z','#6b4b49',INK,1);L(c,-20,-57,-14,-56,'#bd9564',1);
 c.save();c.translate(0,-88);c.rotate(m.aim*.12-m.hit*.1);
 P(c,'M-13-14-10-22 3-24 14-16 11-5 4 7-3 9-12 1-18-11Z','#c99736',INK,1.5);P(c,'M-10-15-7-20 2-20 7-13 5-5-3 4-9-1Z','#f3d26a',null);P(c,'M-12-10-21-17-19-10-12-3ZM11-13 21-18 17-9 9-5Z','#e9bb4b',INK,1.1);P(c,'M-9-5-3-3 0-8 5-5 10-2 5 5-3 6Z','#ffe08a',null);
 narrowEye(c,-8,-8,.65,'#fff4bd',m.blink);narrowEye(c,7,-7,.7,'#fff2bb',m.blink);
 P(c,'M-3-15 0-21 4-16 2-11-1-10Z','#bcebd9',INK,1);P(c,'M0-18 2-17 1-13 0-13Z','#354554',null);P(c,'M0-7-2-1 3 0 4-2Z','#b88330',INK,.8);P(c,'M-3 3 6 1 3 6-2 6Z','#563541',null);P(c,'M-1 3 3 2 2 4 0 4Z','#fff4ba',null);
 P(c,'M-13-17-12-25-2-29 9-25 14-18 7-19 4-24-3-24-7-19Z','#75523e',INK,1.3);P(c,'M-8-24-4-27 4-25 5-23-3-24Z','#c09959',null);P(c,'M-10-21-4-24 0-21-2-16-8-16Z','#c19535',INK,1);P(c,'M2-23 8-23 12-19 9-15 3-17Z','#c19535',INK,1);P(c,'M-8-20-4-22-2-20-4-18-7-18Z','#57bfbd',null);P(c,'M4-21 7-21 9-19 7-17 4-18Z','#73d3c4',null);L(c,-8,-20,-4,-21,'#cffff0',.7);c.restore();
 // Slender forearm and compact scientific ray emitter.
 c.save();c.translate(12,-87);c.rotate(m.aim-m.recoil*.07);c.translate(-2,13);c.scale(.8,1);bone(c,[0,0],[12,2],4.7,'#c5993e','#805d37','#f6da7e');bone(c,[12,2],[23,-8],3.7,'#d9b24e','#92662d','#ffeb9e');P(c,'M20-11 27-13 30-8 27-3 22-2 19-6Z','#74514e',INK,1.1);L(c,22,-9,27,-9,'#c59a67',1);
 P(c,'M24-18 29-21 41-20 48-14 46-7 31-8 29-2 25-2 24-8 20-10Z','#9b763c',INK,1.3);P(c,'M28-18 40-18 44-14 42-10 28-11Z','#e4b44e',null);P(c,'M31-20 34-20 34-7 31-7Z','#6b7979',INK,.9);P(c,'M37-21 41-20 41-7 37-7Z','#d3ceb0',INK,.9);E(c,47,-13,4,6,'#d4a247',INK,1.1);E(c,48,-13,2.7,4.3,'#52e8e3',INK,.8);E(c,48,-14,1.3,2.6,'#d3fff1',null);if(m.firing){E(c,51,-13,2,3,'#e3fff2',null);P(c,'M54-13 61-17 65-13 61-9Z','#a1f8ec',null);}c.restore();
}

function luma(c,m){
 const flap=Math.sin(m.time*3.7)*.035;
 // Tapered, angular stained-glass wings; the silhouette is regal and predatory.
 c.save();c.translate(-5,-94);c.rotate(-flap-m.pace*.06);
 P(c,'M6 2-16-6-44-18-32-3-25 2-49 68-33 55-20 42-33 87-15 71 0 42 9 9Z','#7850ae',INK,1.8);P(c,'M-14 7-36 51-25 41-8 14-27 69-14 55 3 16Z','#c28df2',null);P(c,'M-12 12-31 46-21 37-4 11Z','#e4c4fa',null);P(c,'M-21 45-30 76-12 59-1 32Z','#a977de',null);P(c,'M-16 0-37-12-27-1-19 2Z','#d6a9e9',null);P(c,'M-13 8-43 62-19 38 0 12M-22 44-31 78-10 55 5 17',null,'#f6d47b',1);P(c,'M-23 27-33 47-29 43M-14 48-22 66-16 58',null,'#f7e6ff',1.4);c.restore();
 c.save();c.translate(5,-93);c.rotate(flap+m.pace*.06);
 P(c,'M-4 2 14-5 34-17 30-4 25 2 47 66 30 51 19 42 27 87 12 69-2 36-9 10Z','#6f45a0',INK,1.8);P(c,'M10 7 34 49 23 39 2 11 21 69 9 52-5 14Z','#bc83e7',null);P(c,'M11 12 29 43 20 35 0 9Z','#efd0ff',null);P(c,'M18 43 24 77 8 57-2 30Z','#975bc4',null);P(c,'M14 0 29-12 24-1 18 2Z','#dcb2ee',null);P(c,'M10 8 40 60 17 36-2 10M17 43 24 79 6 52-6 14',null,'#f0cc77',1);P(c,'M22 27 30 45 25 40M9 47 16 64 10 56',null,'#f4deff',1.3);c.restore();
 // The robe flows from a narrow rib cage, not a spherical torso.
 c.save();c.translate(0,-74);c.rotate(Math.sin(m.time*3)*.018-m.pace*.055);
 P(c,'M-10-24 8-23 14-1 10 23 6 57 1 72-5 59-11 25-17 2Z','#563767',INK,1.8);P(c,'M-5-16 0-17 5 8 4 34 0 58-4 36-8 8Z','#ac91b7',null);P(c,'M4-19 9-10 13 4 7 31 4 59 0 67 0 35 3 15Z','#35283e',null);
 P(c,'M-11-20-4-15-7 7-13 36-16 54-21 47-18 24-15-1Z','#ded2b4',INK,1.1);P(c,'M-10-12-9-6-11 15-16 40-18 43-15 19Z','#a298a4',null);P(c,'M7-21 12-16 16 11 21 44 16 52 11 39 6 8Z','#e9ddba',INK,1.1);P(c,'M10-14 12-4 15 25 18 43 15 42 10 22Z','#bda5aa',null);P(c,'M-12-19-6-16-10 15-18 47M9-19 13 15 19 46',null,'#e4b65a',1.2);
 P(c,'M10 31 14 28 17 31 17 37 13 41 9 36Z','#9e6fb2',INK,.9);P(c,'M13 31 13 38M10.5 34.5h5',null,'#eee1b8',1.3);c.restore();
 P(c,'M-12-101-3-107 11-102 13-83 5-72-8-74-15-87Z','#77577a',INK,1.5);P(c,'M-5-104 6-99 7-85 1-77-4-83Z','#c1a1bc',null);P(c,'M-11-100-4-94 8-99 13-95 6-88-4-90-15-96Z','#e6d1ac',INK,1.1);P(c,'M-3-94 2-92 5-95',null,'#f7edce',1);P(c,'M-7-76 9-79 11-74-7-71Z','#b49b61',INK,1);P(c,'M0-79 6-78 5-72-1-73Z','#75beac',INK,.9);metal(c,2,-76,.8);
 // Ribbed feather collar and slender hanging left arm.
 P(c,'M-9-101-22-109-32-109-26-104-33-105-21-96-16-97-17-92-7-96Z','#704590',INK,1.25);P(c,'M-15-100-25-105-19-99-11-97Z','#c18cce',null);P(c,'M8-102 18-109 29-110 23-104 29-106 19-97 11-94Z','#805399',INK,1.2);P(c,'M13-101 24-107 20-101Z','#d5a2dc',null);
 bone(c,[-12,-94],[-20,-76],3.7,'#b99ebe','#685274','#f6d9de');bone(c,[-20,-76],[-16,-61],3.1,'#bfa4c5','#765980','#f7dbe6');P(c,'M-19-64-14-64-9-61-9-58-15-60-13-55-16-55-19-59-23-58-23-61Z','#cab3ce',INK,.9);
 strap(c,-7,-90,.27,27);for(let n=0;n<3;n++){c.save();c.translate(-8+n*4,-67+n*1.5);c.rotate(.19);P(c,'M-1-5 2-5 3 6 1 8-2 7-3 5Z','#5e746e',INK,.8);P(c,'M-1-1 2-1 2 5 0 6-1 5Z','#77dbc2',null);P(c,'M-2-6 2-6 2-3-2-3Z','#dbb56d',INK,.7);c.restore();}
 c.save();c.translate(2,-111);c.rotate(m.aim*.07-m.hit*.1);
 P(c,'M-9-9-3-18 5-17 12-10 6 1 3 8-1 3-6 4-8-2Z','#c8b3d4',INK,1.35);P(c,'M-7-9-2-15 3-14 6-9 1-2-4-1Z','#eee1e9',null);P(c,'M-8-9-12-16-3-13 2-9-3-6Z','#71497f',INK,.9);P(c,'M4-11 12-15 9-6 4-2 1-4Z','#6d437c',INK,.9);narrowEye(c,-2,-8,.57,'#f5dfef',m.blink);P(c,'M6-10 9-11 7-7 5-6Z','#ffe1e9',INK,.6);P(c,'M3-3 4 0 2 1',null,'#775376',.8);L(c,1,3,4,2,'#704367',.7);
 P(c,'M-5-15Q-14-27-28-25M5-17Q9-31 5-37',null,'#6c3a83',1.3);P(c,'M-27-25-34-23-31-28-25-30-29-31-20-31-14-27-18-28-13-22-21-25Z','#9757b3',INK,.75);P(c,'M5-31 1-37 3-43 7-37 6-34 9-36 8-30Z','#9860b2',INK,.8);L(c,-28,-28,-17,-26,'#d797e4',.7);L(c,4,-39,6,-32,'#d797e4',.7);c.restore();
 // Upturned hand, healing focus and a light animation; never another gun.
 c.save();c.translate(12,-95);const ox=31*Math.cos(m.aim),oy=-28+31*Math.sin(m.aim),elbow=[Math.max(8,ox*.48),10];bone(c,[0,0],elbow,3.8,'#b99ac1','#72557e','#ecd6de');bone(c,elbow,[ox-4,oy+20],3.1,'#c7aad0','#7d5b87','#f5e1ea');c.translate(ox-26,oy+28);P(c,'M20-10 19-16 21-18 23-12 26-14 28-19 30-18 29-11 25-7 21-7Z','#d7bdd9',INK,.9);P(c,'M23-13 23-18 25-20 25-14',null,'#ead5e4',1.1);
 const pulse=1+Math.sin(m.time*5)*.035;E(c,26,-28,10*pulse,10*pulse,'#4bbd82',INK,1.2);E(c,26,-28,7,7,'#a8eaa5',null);P(c,'M24-34h4v4h4v4h-4v4h-4v-4h-4v-4h4Z','#f1ffd1',null);P(c,'M17-36 12-30 14-22M33-36 39-29 36-20M18-17 25-13 32-17',null,'#8cdea6',1.3);P(c,'M17-36 15-40 21-39M39-29 42-26 38-24M25-13 29-12 27-16','#d6f0a4',null);if(m.firing){E(c,26,-28,13,13,null,'#c5ffc5',1.1);P(c,'M42-29 49-34 51-29 47-24Z','#c3fbc0',null);}c.restore();
}

export function drawHero(c,e,time=0,scale=1,portrait=false){
 const d=HEROES[e.def];if(!d)return;const f=e.face||1,speed=Math.abs(e.vx||0),air=e.grounded===false&&!portrait;
 const phase=e.runPhase??time*10,pace=clamp(speed/(d.speed||280),0,1),moving=speed>18&&!portrait;
 const land=Math.sin(Math.PI*clamp((e.landTime||0)/.24,0,1))*(e.landPower||0),takeoff=Math.sin(Math.PI*clamp((e.jumpTime||0)/.22,0,1));
 const hit=Math.sin(Math.PI*clamp((e.hitTime||0)/.25,0,1))*(e.hitPower||0),casting=(e.castTime||0)>0,progress=casting?1-e.castTime/(e.castDuration||.56):1,cast=casting?Math.sin(progress*Math.PI):0;
 const pose=WEAPON_POSES[e.def],aim=portrait?-.08:clamp(Math.atan2((e.aim?.y??e.y-pose.y)-(e.y-pose.y),((e.aim?.x??e.x+100)-e.x)*f-pose.x),-1.05,1.05),recoil=Math.sin(clamp((e.attackAnim||0)/.16,0,1)*Math.PI);
 const blink=e.hurt>0?.6:Math.sin(time*.85+(e.id||0)*1.7)>.997?.16:1;
 const m={time,face:f,velocity:e.vx||0,phase,pace,moving,air,rising:(e.vy||0)<-80,flying:!!e.flying,land,hit,cast,casting,slot:e.castSlot,aim,recoil,firing:(e.attackAnim||0)>.045,blink,explode:e.explodeCharge||0,tornado:e.tornado||0};
 c.save();c.translate(e.x,e.y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
 // Ground shadows are supplied by the world renderer, outside the team silhouette.
 if(e.cloak>0&&!portrait)c.globalAlpha*=.42;c.scale(f,1);
 if(!portrait){c.translate(hit*(e.hitDir||1)*f*5,0);c.rotate((e.lean||0)*.48+hit*(e.hitDir||1)*f*.1);c.scale(1+land*.09-takeoff*.025,1-land*.1+takeoff*.04);}
 const floating=(d.id==='mox'&&e.flying)||d.id==='luma',bob=floating?Math.sin(time*4.4)*1.8-2:air?-1:moving?-Math.abs(Math.cos(phase))*2*pace:Math.sin(time*2.4+(e.id||0))*.45;c.translate(0,bob);
 if(!portrait&&e.dash>0){c.rotate(.12);c.scale(1.12,.93);}else if(!portrait&&casting)c.rotate((d.id==='bront'?-.04:d.id==='vex'?.06:.025)*cast);
 if(d.id==='rook')rook(c,m);else if(d.id==='vex')vex(c,m);else if(d.id==='bront')bront(c,m);else if(d.id==='nova')nova(c,m);else if(d.id==='mox')mox(c,m);else luma(c,m);
 if(e.hurt>0){const side=-(e.hitDir||1)*f;for(let k=0;k<3;k++)L(c,side*32,-83+k*13,side*(40+k%2*4),-87+k*14,'#fff1bd',1.2);}c.restore();
}