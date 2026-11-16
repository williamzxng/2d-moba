export const HEROES = [
 {id:'rook',name:'ROOK',role:'OUTLAW',tag:'Three sticks. One stampede.',color:'#ffb744',dark:'#985021',hp:1320,speed:285,jump:690,jumps:2,damage:57,rate:.27,range:700,shotSpeed:1050,body:'rook',reference:'Sheriff Lonestar',primary:'Blaster',primaryIcon:'crosshair',desc:'A battle-worn frontier outlaw. Fan three sticks of dynamite, then send a horned stampede through the lane.',skills:[{name:'Triple dynamite',icon:'bomb',cd:7,desc:'Throw three arcing dynamite sticks. Each explodes after a short fuse.'},{name:'Bull rush',icon:'bull',cd:10,desc:'Summon a charging beast that pushes enemies and blocks their shots.'}],stats:[4,3,3]},
 {id:'vex',name:'VEX',role:'INFILTRATOR',tag:'Now you see me.',color:'#ff729a',dark:'#8e2d60',hp:1120,speed:325,jump:820,jumps:1,damage:96,rate:.32,range:115,shotSpeed:0,body:'vex',reference:'Leon Chameleon',primary:'Blade slash',primaryIcon:'blade',desc:'A prowling reptilian duelist. Snatch a victim with a long tongue, then vanish behind a convincing decoy.',skills:[{name:'Tongue snatch',icon:'tongue',cd:7,desc:'Lash out in your aim direction and pull the first enemy toward you.'},{name:'Vanish & decoy',icon:'eye',cd:12,desc:'Leave a decoy and cloak for 7 seconds. Attacking or casting breaks concealment.'}],stats:[4,4,2]},
 {id:'bront',name:'BRONT',role:'JUGGERNAUT',tag:'A very short fuse.',color:'#a4df68',dark:'#46774b',hp:1860,speed:230,jump:760,jumps:1,damage:120,rate:.63,range:720,shotSpeed:610,body:'bront',reference:'Clunk',primary:'Siege missile',primaryIcon:'rocket',desc:'A hulking boiler-armored boar with a missile bank. Bite to steal health, then wind up a spectacular self-destruct.',skills:[{name:'Siphon bite',icon:'bite',cd:7,desc:'Bite nearby enemies and heal for the damage dealt.'},{name:'Overload',icon:'burst',cd:13,desc:'Charge for 1.5 seconds, then explode around you. Also costs 180 health.'}],stats:[5,1,5]},
 {id:'nova',name:'NOVA',role:'SKIRMISHER',tag:'Make a splash.',color:'#68deff',dark:'#336f9d',hp:1050,speed:315,jump:800,jumps:1,damage:50,rate:.23,range:500,shotSpeed:1100,body:'nova',reference:'Froggy G',primary:'Splash blaster',primaryIcon:'water',desc:'A restless amphibian daredevil. Dash through a target to stun, then keep moving inside a roaring waterspout.',skills:[{name:'Splash dash',icon:'dash',cd:7,desc:'Dash in your aim direction, briefly invulnerable, damaging and stunning enemies.'},{name:'Tornado',icon:'tornado',cd:10,desc:'Spin into a moving waterspout that damages nearby enemies for 1.6 seconds.'}],stats:[4,5,2]},
 {id:'mox',name:'MOX',role:'TIME PILOT',tag:'Ahead of your time.',color:'#ffd86c',dark:'#9d702d',hp:1180,speed:265,jump:660,jumps:1,damage:24,rate:.12,range:580,shotSpeed:0,body:'mox',reference:'Yuri',primary:'Continuous laser',primaryIcon:'bolt',desc:'A three-eyed jetpack pilot who bends time. Lock on with a laser, leave proximity mines, and slow anyone who gets close.',skills:[{name:'Proximity mine',icon:'mine',cd:5,desc:'Drop a stationary mine. Arms after 0.5 seconds and explodes when an enemy approaches.'},{name:'Time warp',icon:'clock',cd:12,desc:'A bubble follows you for 3 seconds, slowing nearby enemies.'}],stats:[4,4,2]},
 {id:'luma',name:'LUMA',role:'FIELD MEDIC',tag:'Stay close. Stay alive.',color:'#c2a1ff',dark:'#6c4b9b',hp:1150,speed:280,jump:730,jumps:1,damage:28,rate:.18,range:410,shotSpeed:0,body:'luma',reference:'Voltar',primary:'Healing ray',primaryIcon:'heart',desc:'A regal winged field medic. Heal the crew with a ray, summon orbiting attack drones, and plant a healing robot.',skills:[{name:'Drone swarm',icon:'drone',cd:9,desc:'Summon three orbiting drones that fire at nearby enemies.'},{name:'Healing bot',icon:'healbot',cd:12,desc:'Place a destructible robot that heals nearby allies continuously for 6 seconds.'}],stats:[2,3,4]}
];
export const WEAPON_POSES=[{x:12,y:87,length:53},{x:12,y:60,length:32},{x:12,y:93,length:48},{x:12,y:78,length:45},{x:12,y:87,length:36},{x:12,y:123,length:31}];
export const W=13200,H=1600;
export const TEAM=['#19b8ff','#ff405c'];
export const MAP={name:'MOSSBITE HOLLOW',floor:1320,upper:530,jungle:995,launchSpeed:1840,shops:[900,12300],creeps:[5810,6030,7170,7390],cores:[400,12800],topGates:[4100,9100],outerGates:[4800,8400],innerGates:[2350,10850],upperExits:[1720,11480],
 health:[{id:'crown-west',x:6450,y:240,amount:420,respawn:20},{id:'crown-east',x:6750,y:240,amount:420,respawn:20},{id:'grove-west',x:5910,y:960,amount:280,respawn:16},{id:'grove-east',x:7290,y:960,amount:280,respawn:16},{id:'approach-west',x:1400,y:1285,amount:250,respawn:18},{id:'approach-east',x:11800,y:1285,amount:250,respawn:18}],
 zones:[{x:1400,y:1230,title:'WEST APPROACH',sub:'Launch shaft ahead ↑'},{x:4100,y:180,title:'CANOPY OUTPOST',sub:'Break the upper gate'},{x:6600,y:195,title:'CROWN SANCTUARY',sub:'Health caches · 20s respawn'},{x:5910,y:910,title:'FERN GROTTO',sub:'Critters + health'},{x:7290,y:910,title:'ORCHID GROTTO',sub:'Critters + health'},{x:6600,y:1240,title:'CENTRAL UPDRAFT',sub:'Launch to canopy ↑'},{x:9100,y:180,title:'CANOPY OUTPOST',sub:'Break the upper gate'}]};
// Short islands and long open trusses leave a tall, airy lower battlefield.
const westPlatforms=[
 {id:'west-cover',x:3320,y:1230,w:360,h:90,kind:'cover',solid:true},
 {id:'west-canopy-cover',x:2920,y:445,w:250,h:85,kind:'cover',solid:true},
 {id:'west-entry',x:1600,y:530,w:240,h:18,kind:'bridge',drop:true},
 {id:'west-base-island',x:1840,y:530,w:840,h:100,kind:'island',solid:true},
 {id:'west-open-crossing',x:2680,y:530,w:940,h:18,kind:'bridge',drop:true},
 {id:'west-outpost',x:3620,y:530,w:1060,h:110,kind:'island',solid:true},
 {id:'west-shaft',x:4680,y:530,w:800,h:18,kind:'bridge',drop:true},
 {id:'west-jungle-roof',x:5480,y:530,w:720,h:100,kind:'island',solid:true},
 {id:'west-approach',x:1300,y:1100,w:300,h:18,kind:'float',drop:true},
 {id:'west-grotto',x:5620,y:995,w:640,h:70,kind:'garden',solid:true},
 {id:'west-lower-step',x:5320,y:1130,w:240,h:18,kind:'float',drop:true},
 {id:'west-middle-step',x:5900,y:850,w:260,h:18,kind:'float',drop:true},
 {id:'west-high-step',x:5510,y:715,w:240,h:18,kind:'float',drop:true},
 {id:'crown-step-west',x:6030,y:400,w:350,h:18,kind:'float',drop:true}
];
export const PLATFORMS=[{id:'bedrock',x:0,y:MAP.floor,w:W,h:H-MAP.floor,kind:'floor',solid:true},...westPlatforms,...westPlatforms.map(p=>({...p,id:p.id.replace('west','east'),x:W-p.x-p.w})),
 {id:'central-crossing',x:6200,y:530,w:800,h:18,kind:'bridge',drop:true},
 {id:'crown',x:6380,y:275,w:440,h:65,kind:'garden',solid:true}
];
export const PADS=[1720,5080,6600,8120,11480];
export const SHOP_ROWS = ['SKILL I','SKILL II','PRIMARY','UTILITY'];
const abilityItems = [
 ['Overcharge','+22% ability power','burst'], ['Quick cycle','12% shorter cooldown','clock'], ['Wide lens','+18% reach / shield strength','field'],
 ['Flux shield','Gain 90 shield on cast','shield'], ['Recovery loop','Restore 80 health on cast','heart'], ['Afterburn','Speed boost after casting','rocket']
];
export const ITEMS = [abilityItems,abilityItems,[
 ['Hot barrel','+18% primary damage','burst'], ['Hair trigger','+12% fire rate','bolt'], ['Long shot','+14% attack range','crosshair'],
 ['Heavy rounds','Larger shots / melee reach','bomb'], ['Life siphon','Heal for 10% primary damage','heart'], ['Frost tip','Primary attacks slow enemies','field']
],[
 ['Vital plating','+160 maximum health','heart'], ['Fast feet','+8% movement speed','rocket'], ['Spring heels','+8% jump power','dash'],
 ['Repair kit','+10 health regeneration/sec','shield'], ['Solar magnet','+40% pickup radius','star'], ['Field battery','+0.7 crystals per second','bolt']
]];
export const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
