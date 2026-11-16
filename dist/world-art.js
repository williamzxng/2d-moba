import {W,TEAM,MAP,clamp} from './data.js';
const INK='#202c40',TAU=Math.PI*2;
function path(c,pts,fill,stroke=INK,lw=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function box(c,x,y,w,h,r,fill,stroke=INK,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,xx,yy,color,width=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');}
function region(x,a,b,d){const t=clamp(x/W,0,1);return t<.5?mix(a,b,t*2):mix(b,d,(t-.5)*2);}
function leaf(c,x,y,size,col,flip=1){c.save();c.translate(x,y);c.scale(flip,1);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-size*.25,-size*.8,size*.35,-size*1.1,size,-size);c.bezierCurveTo(size*.9,-size*.35,size*.4,size*.1,0,0);c.fillStyle=col;c.fill();c.restore();}
function flower(c,x,y,size,col){line(c,x,y,x+4,y-size*1.7,'#3d7e70',3);leaf(c,x+2,y-size*.5,size*.8,'#67a774');for(let k=0;k<5;k++){const a=k*TAU/5;oval(c,x+4+Math.cos(a)*size*.5,y-size*1.7+Math.sin(a)*size*.5,size*.42,size*.42,col);}oval(c,x+4,y-size*1.7,size*.3,size*.3,'#ffdb7f');}

export function backdrop(c,w,h,camera){
 const sky=region(camera.x,'#91c9cc','#c5afb8','#9eadd2'),bottom=region(camera.x,'#548d99','#8c7e9e','#697ca9');
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,sky);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,w,h);
 const moonX=w*.72-camera.x*.012,moonY=h*.15-camera.y*.015;
 oval(c,moonX,moonY,70,70,'#f8ddbb');oval(c,moonX+24,moonY-19,56,54,sky);
 // Broad painted clouds, kept pale so silhouettes in play remain dominant.
 for(let k=0;k<5;k++){const x=((k*390-camera.x*.035)%(w+420)+w+420)%(w+420)-190,y=55+(k%3)*52;box(c,x,y,150,13,7,'#e0d7cd50',null);box(c,x+45,y-13,75,20,10,'#e0d7cd50',null);}
 for(let layer=0;layer<2;layer++){
  const spacing=layer?520:650,offset=camera.x*(layer?.14:.065),col=region(camera.x,layer?'#4b8591':'#7ba6b0',layer?'#7c7b9b':'#a19aaa',layer?'#66789b':'#919ebe');
  for(let k=-2;k<Math.ceil(w/spacing)+3;k++){
   const x=k*spacing-offset%spacing,base=h*.69+(layer?65:-30)-camera.y*.04,top=base-220-(k%2)*50;
   path(c,[[x-55,h],[x-34,base],[x-20,top],[x+15,top-13],[x+40,base+50],[x+95,h]],col,null);
   c.beginPath();c.moveTo(x-190,top+25);c.bezierCurveTo(x-155,top-60,x-90,top-70,x-37,top-60);c.bezierCurveTo(x+6,top-115,x+106,top-92,x+126,top-46);c.bezierCurveTo(x+208,top-43,x+231,top+18,x+190,top+36);c.bezierCurveTo(x+78,top+70,x-90,top+62,x-190,top+25);const treeIndex=k-Math.floor(offset/spacing),canopy=treeIndex%3===0?mix(col,'#b78ca8',.42):mix(col,'#6eac91',.28);c.fillStyle=canopy;c.fill();
   const light=mix(canopy,treeIndex%3===0?'#edbbac':'#c1c791',.24);path(c,[[x-170,top+24],[x-85,top-20],[x+18,top-31],[x+129,top-9],[x+174,top+24],[x+70,top+6],[x-43,top+2]],light,null);
   if(layer){line(c,x-3,top+30,x+8,base+75,mix(col,sky,.16),8);leaf(c,x+18,base-80,55,mix(col,sky,.2));}
  }
 }
 // Distant ruins establish scale without adding small noisy textures.
 for(let k=-1;k<5;k++){const x=k*480-(camera.x*.23)%480,yy=h*.76+Math.sin(k*2)*23;const col=region(camera.x,'#397281','#686987','#53678b');path(c,[[x-85,h],[x-70,yy-90],[x-44,yy-125],[x+38,yy-125],[x+62,h]],col,null);path(c,[[x-60,yy-90],[x-32,yy-110],[x-23,h],[x-48,h]],mix(col,sky,.17),null);box(c,x-13,yy-82,24,54,12,mix(col,sky,.25),null);}
}

export function terrain(c,p){
 const{x,y,w,h,kind}=p;
 if(kind==='float'||kind==='bridge'){
  path(c,[[x+9,y-2],[x+w-9,y-2],[x+w,y+12],[x+w-18,y+28],[x+18,y+28],[x,y+12]],'#47637a',INK,4);
  box(c,x+12,y-5,w-24,14,5,'#e1dfb4',INK,2.5);line(c,x+22,y-2,x+w-22,y-2,'#fff7d4',3);
  path(c,[[x+23,y+12],[x+w-23,y+12],[x+w-33,y+20],[x+33,y+20]],'#779caa',null);
  for(const edge of[x+8,x+w-8]){oval(c,edge,y+8,11,13,'#687f8c',INK,3);oval(c,edge,y+8,4,5,'#dfcfab',INK,1.5);}
  for(let i=70;i<w-20;i+=180){path(c,[[x+i,y-2],[x+i+8,y-2],[x+i+2,y+5],[x+i-6,y+5]],'#fff4d0',null);}
  return;
 }
 const base=region(x+w/2,'#4e626b','#6e5263','#575b81'),rock=region(x+w/2,'#38515e','#513f56','#3d4765'),cap=kind==='garden'?'#a2cf79':'#c6d1b5';
 path(c,[[x,y],[x+w,y],[x+w-17,y+h-20],[x+w*.8,y+h+30],[x+w*.47,y+h+6],[x+w*.22,y+h+43],[x+13,y+h-8]],rock,INK,5);
 path(c,[[x+15,y+18],[x+w-15,y+18],[x+w-32,y+h-28],[x+w*.75,y+h-3],[x+w*.5,y+h-24],[x+35,y+h-10]],base,null);
 for(let xx=x+55;xx<x+w-80;xx+=330){
  path(c,[[xx,y+52],[xx+130,y+42],[xx+180,y+92],[xx+147,y+h-10],[xx+62,y+h-26]],rock,null);
  line(c,xx+28,y+57,xx+123,y+50,mix(base,'#a9a4a0',.25),4);
  box(c,xx-28,y+32,29,Math.max(25,h-28),5,'#354758',INK,3);line(c,xx-21,y+41,xx-21,y+h-8,'#758695',4);
  oval(c,xx-13,y+42,4,4,'#c6c7b2',INK,1.5);
 }
 // A solid walkable lip and a dark underside separate collision from scenery.
 box(c,x,y-7,w,21,6,cap,INK,4);line(c,x+9,y-3,x+w-9,y-3,'#f5edc6',4);
 line(c,x+10,y+17,x+w-10,y+17,'#283d50',6);
 if(kind!=='floor'){
  for(let xx=x+130;xx<x+w-100;xx+=540){
   box(c,xx-42,y+24,84,26,5,'#334958',INK,3);box(c,xx-28,y+30,56,12,4,'#e5b775',null);line(c,xx-21,y+32,xx+21,y+32,'#ffdfa2',2);
   path(c,[[xx+54,y+20],[xx+78,y+20],[xx+69,y+31],[xx+45,y+31]],'#dba16b',null);
  }
  for(const edge of[x+22,x+w-30]){leaf(c,edge,y-9,25,'#539f78');leaf(c,edge,y-9,20,'#86bf80',-1);flower(c,edge+14,y-8,7,x<W/2?'#eb9b91':'#c7a3ed');}
 }
}

export function landmarks(c,g,left,right){
 // Sheltered jungle pockets have their own warm orchid palette.
 for(const x of[3180,4500]){if(x+720<left||x>right)continue;
  box(c,x+20,600,680,133,35,'#394e69',null);
  for(const edge of[x+50,x+650]){line(c,edge,610,edge-13,717,'#529a84',10);leaf(c,edge-5,660,35,'#6fb18f');leaf(c,edge-7,692,25,'#ae8cba',-1);flower(c,edge+15,728,15,'#e3a7b9');}
  oval(c,x+360,707,175,17,'#b57c9e20');
 }
 // One recognizable central landmark: a dormant brass launch engine.
 if(W/2+230>left&&W/2-230<right){const x=W/2;
  box(c,x-170,680,340,228,32,'#4b536a',null);box(c,x-145,703,290,187,30,'#697089',null);
  oval(c,x,792,81,81,'#424c65');oval(c,x,792,65,65,'#ba947c');oval(c,x,792,51,51,'#52546d');
  for(let k=0;k<6;k++){const a=k*TAU/6;path(c,[[x+Math.cos(a)*18,792+Math.sin(a)*18],[x+Math.cos(a+.25)*46,792+Math.sin(a+.25)*46],[x+Math.cos(a+.9)*40,792+Math.sin(a+.9)*40]],'#bd9c7c',null);}
  for(const side of[-1,1]){box(c,x+side*148-14,712,28,144,8,'#47636e',null);box(c,x+side*148-6,737,12,65,5,'#8fb6a5',null);}
 }
}

export function tower(c,e,g){
 const team=TEAM[e.team],armor=e.team?'#d56a59':'#4d9fb5',light=e.team?'#f8a477':'#90d5d4',dark=e.team?'#823f4e':'#35677e';
 c.save();c.translate(e.x,e.y);
 if(!e.alive){path(c,[[-80,0],[-67,-27],[-41,-44],[0,-17],[42,-43],[81,0]],'#4e5265',INK,4);box(c,-42,-23,71,17,5,dark,INK,3);c.restore();return;}
 if(e.type==='core'){
  path(c,[[-114,0],[-105,-43],[-80,-62],[80,-62],[105,-43],[114,0]],'#536c7d',INK,5);
  path(c,[[-78,-48],[-91,-230],[-56,-294],[56,-294],[91,-230],[78,-48]],armor,INK,6);
  path(c,[[-68,-230],[-44,-277],[39,-277],[62,-230]],light,INK,3);
  box(c,-61,-229,122,166,38,'#293c53',INK,5);box(c,-48,-217,96,143,33,dark,null);
  const pulse=1+Math.sin(g.time*2.5)*.04;c.save();c.translate(0,-148);c.scale(pulse,pulse);
  path(c,[[0,-62],[37,-18],[27,31],[0,58],[-28,31],[-37,-18]],team,'#dbf7dc',3);path(c,[[0,-62],[0,58],[-28,31],[-37,-18]],light,null);path(c,[[0,-44],[20,-17],[0,29],[-14,-16]],'#e8ffe2',null);c.restore();
  for(const side of[-1,1]){box(c,side*84-17,-207,34,137,10,'#3b5167',INK,4);box(c,side*84-7,-180,14,76,6,team,INK,2);for(let k=0;k<3;k++)line(c,side*84-13,-97+k*10,side*84+13,-97+k*10,'#adbdba',4);}
  box(c,-44,-309,88,26,7,'#c5ceb9',INK,4);line(c,-29,-297,29,-297,team,5);
  if(g.coreLocked(e)){oval(c,0,-154,119,167,null,team+'65',2);}
 }else{
  // Counterweighted tripod, hydraulic column and independently aiming cannon.
  for(const side of[-1,1]){line(c,side*28,-94,side*69,-30,INK,25);line(c,side*28,-94,side*69,-30,'#abb8b2',14);line(c,side*39,-78,side*62,-41,'#f0dcaa',5);}
  path(c,[[-98,0],[-91,-34],[-64,-51],[-33,-39],[33,-39],[64,-51],[91,-34],[98,0]],'#456075',INK,5);
  for(const side of[-1,1]){box(c,side*67-25,-37,50,35,10,armor,INK,4);oval(c,side*67,-21,12,12,'#d8d9b9',INK,3);oval(c,side*67,-21,6,6,team,INK,2);}
  box(c,-35,-140,70,103,12,'#3b5267',INK,4);path(c,[[-31,-115],[31,-115],[28,-48],[-28,-48]],dark,INK,3);
  for(let k=0;k<4;k++)box(c,-23,-105+k*12,46,5,2,'#81a6a7',null);
  path(c,[[-76,-252],[-51,-281],[44,-281],[73,-251],[66,-179],[44,-147],[-50,-147],[-78,-186]],armor,INK,5);
  path(c,[[-65,-247],[-43,-268],[38,-268],[60,-248],[43,-233],[-42,-233]],light,INK,3);
  path(c,[[-70,-228],[-47,-214],[-44,-172],[-61,-185]],dark,null);
  box(c,-33,-259,66,14,5,'#304958',INK,3);for(let k=0;k<5;k++)box(c,-27+k*12,-255,8,6,1,'#d6ed86',null);
  oval(c,0,-195,49,47,dark,INK,4);oval(c,0,-195,37,35,'#bbc9b4',INK,4);
  const angle=e.target?Math.atan2(e.target.y-e.target.h*.5-(e.y-178),e.target.x-e.x):e.team?Math.PI:0;
  c.save();c.translate(0,-178);c.rotate(angle);const kick=e.anim>0?Math.sin(e.anim/.2*Math.PI)*8:0;c.translate(-kick,0);
  path(c,[[6,-28],[61,-28],[80,-20],[80,20],[61,28],[6,28]],armor,INK,5);box(c,27,-22,40,10,3,light,null);
  box(c,59,-23,62,46,7,'#354a60',INK,5);for(let k=0;k<3;k++)box(c,64+k*16,-23,8,46,2,'#bac4b3',INK,2);
  box(c,113,-30,23,60,5,armor,INK,4);box(c,127,-20,9,40,3,'#ffda87',INK,2);
  if(e.anim>.09){path(c,[[139,-9],[157,-22],[152,-8],[177,0],[151,8],[156,20],[139,9]],'#ffe9a8',INK,2);}
  c.restore();oval(c,-4,-179,24,24,armor,INK,4);oval(c,-4,-179,13,13,'#ffdf8c',INK,3);oval(c,-8,-184,5,5,'#fff8cf');
  for(const side of[-1,1])oval(c,side*48,-260,4,4,'#fff0c6',INK,1.5);
 }
 if(e.hurt>0){line(c,-38,-e.h-7,38,-e.h-7,'#fff3c6',4);}
 c.restore();
}
