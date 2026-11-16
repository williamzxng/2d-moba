import {MAP,TEAM} from './data.js';
const ink='#25213e',tau=Math.PI*2;
const shape=(c,d,fill,stroke=ink,lw=3)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p);}};
const oval=(c,x,y,rx,ry,fill,stroke=ink,lw=3)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}};
const box=(c,x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();};
export function drawShop(c,x,team,t,label){const col=TEAM[team],dark=team?'#813654':'#30548b';c.save();c.translate(x,MAP.floor);
 shape(c,'M-143 -8 L-135 -145 Q-131 -180 -106 -188 L111 -188 Q134 -181 140 -152 L149 -9Z','#d8a45e',ink,5);
 shape(c,'M-135 -145 Q-128 -172 -105 -174 L-88 -168 L-93 -13 -141 -13Z',dark);
 shape(c,'M102 -174 Q129 -166 131 -140 L140 -13 109 -13Z','#875a68');
 box(c,-94,-166,194,156,12,'#344465');shape(c,'M-89 -159 L89 -159 89 -136 -89 -136Z','#657b9d',null);
 box(c,-76,-136,92,126,8,'#151f3f');shape(c,'M-69 -129 L9 -129 9 -18 -69 -18Z','#46819d',null);shape(c,'M-62 -118 L-36 -118 -50 -28 -62 -28Z','#77b8bb',null);
 box(c,-61,-120,57,43,5,'#dbefd0');shape(c,'M-39 -112 L-25 -112 -25 -102 -15 -102 -15 -88 -25 -88 -25 -78 -39 -78 -39 -88 -49 -88 -49 -102 -39 -102Z','#259a7d',null);
 box(c,29,-141,61,79,8,'#14223e');
 // A masked pit mechanic in the hatch, with a narrow visor and welded headset.
 shape(c,'M41 -77 L39 -108 Q41 -134 61 -133 Q80 -132 82 -109 L78 -78Z','#e5a654');
 shape(c,'M43 -111 L77 -111 74 -92 47 -96Z','#293551');shape(c,'M47 -108 L74 -105 67 -100 51 -102Z','#82e9ef',null);
 shape(c,'M43 -126 L63 -137 78 -124 72 -115 45 -116Z','#826273');shape(c,'M46 -124 L62 -132 72 -122 54 -119Z','#d3ad87',null);
 box(c,35,-112,7,24,3,'#e9c98b');box(c,78,-112,7,24,3,'#e9c98b');shape(c,'M78 -93 Q90 -79 67 -79',null,'#aac5c9',3);
 shape(c,'M40 -65 L45 -83 72 -83 80 -65 80 -25 36 -25Z','#b46c48');shape(c,'M41 -63 L75 -63 72 -38 45 -38Z',dark);box(c,29,-40,64,27,4,'#b78f62');
 // Copper conduits, fan housing, beveled foot plates and rivets.
 shape(c,'M-117 -25 L-119 -126 Q-118 -145 -104 -146',null,ink,16);shape(c,'M-117 -25 L-119 -126 Q-118 -145 -104 -146',null,'#b97b56',9);shape(c,'M-121 -29 L-123 -125 Q-122 -149 -106 -150',null,'#f1c573',2);
 oval(c,119,-102,18,24,'#303651');for(let n=0;n<4;n++){c.save();c.translate(119,-102);c.rotate(t*.4+n*tau/4);shape(c,'M0 0 Q-15 -14 -3 -18 L5 -4Z','#7193a2',null);c.restore();}oval(c,119,-102,4,5,'#f0cf8e');
 shape(c,'M-152 -187 Q-143 -210 -113 -210 L118 -210 Q144 -203 154 -183 L143 -166 -146 -166Z',dark,ink,5);
 shape(c,'M-143 -185 Q-134 -201 -110 -201 L115 -201 Q134 -198 142 -183Z',col);shape(c,'M-142 -181 L142 -181 139 -172 -139 -172Z','#f6cf74',null);
 for(const xx of[-118,-88,93,123])oval(c,xx,-188,3,3,'#fff1ba',ink,1);
 box(c,-100,-254,200,39,7,'#ffd882');shape(c,'M-91 -247 L91 -247 91 -239 -91 -239Z','#fff2b9',null);label('THE PIT STOP',0,-229,'#fff0c4',18);
 shape(c,'M-151 -17 L151 -17 160 -2 -160 -2Z','#607892',ink,4);shape(c,'M-148 -13 L148 -13 153 -8 -153 -8Z','#edcb82',null);
 for(const xx of[-138,137])for(const yy of[-154,-32])oval(c,xx,yy,3,3,'#ffe5a4',ink,1);
 label('SHOP [Q]  +  HEAL',0,-272,'#fff1ce',11);c.restore();}
export function drawDroid(c,e,t){c.save();c.translate(e.x,e.y);const s=e.siege?1.2:1;c.scale(e.face*s,s);const col=TEAM[e.team],dark=e.team?'#78334f':'#254576';
 for(const xx of[-18,17]){oval(c,xx,-8,12,12,'#292943');oval(c,xx,-8,7,7,'#74839c',ink,2);c.save();c.translate(xx,-8);c.rotate(t*e.face*9);shape(c,'M-5 0 L5 0 M0 -5 L0 5',null,'#c6d4d0',2);c.restore();}
 shape(c,'M-29 -19 L-24 -42 Q-7 -53 16 -45 L27 -29 22 -15 -22 -15Z',dark,ink,3);
 shape(c,'M-23 -40 Q-8 -48 13 -41 L20 -33 -25 -29Z',col);shape(c,'M-21 -39 Q-7 -45 11 -39 L-6 -36Z','#d4f4e9',null);
 shape(c,'M-26 -27 L18 -31 19 -18 -21 -18Z','#4c4569',null);box(c,-12,-35,25,9,3,'#18253e');box(c,-8,-33,15,4,1,'#b9fff6');
 box(c,15,-28,24,11,3,'#8f9eb7');shape(c,'M19 -26 L35 -26 35 -23 19 -23Z','#e5e6cb',null);oval(c,38,-23,3,5,'#263249');
 if(e.siege){shape(c,'M-18 -45 L-13 -67 23 -67 32 -52 19 -43Z','#9e8969');box(c,-9,-64,42,14,4,'#708aa5');shape(c,'M-6 -61 L31 -61',null,'#f0cf87',2);}
 c.restore();if(e.hp<e.maxHp*.95){c.fillStyle=ink;c.fillRect(e.x-19,e.y-(e.siege?87:59),38,6);c.fillStyle=col;c.fillRect(e.x-17,e.y-(e.siege?86:58),34*e.hp/e.maxHp,3);}}
