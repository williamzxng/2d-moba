export const HEROES = [
 {id:'rook',name:'ROOK',role:'OUTLAW',tag:'Three sticks. One stampede.',color:'#ffb744',dark:'#985021',hp:1320,speed:285,jump:690,jumps:2,damage:57,rate:.27,range:700,shotSpeed:1050,body:'rook',reference:'Sheriff Lonestar',primary:'Blaster',primaryIcon:'crosshair',desc:'A grinning frontier scrapper. Fan three sticks of dynamite, then send a horned stampede through the lane.',skills:[{name:'Triple dynamite',icon:'bomb',cd:7,desc:'Throw three arcing dynamite sticks. Each explodes after a short fuse.'},{name:'Bull rush',icon:'bull',cd:10,desc:'Summon a charging beast that pushes enemies and blocks their shots.'}],stats:[4,3,3]},
 {id:'vex',name:'VEX',role:'INFILTRATOR',tag:'Now you see me.',color:'#ff729a',dark:'#8e2d60',hp:1120,speed:325,jump:820,jumps:1,damage:96,rate:.32,range:115,shotSpeed:0,body:'vex',reference:'Leon Chameleon',primary:'Blade slash',primaryIcon:'blade',desc:'A sly, scarf-tailed duelist. Snatch a victim with a long tongue, then vanish behind a convincing decoy.',skills:[{name:'Tongue snatch',icon:'tongue',cd:7,desc:'Lash out in your aim direction and pull the first enemy toward you.'},{name:'Vanish & decoy',icon:'eye',cd:12,desc:'Leave a decoy and cloak for 7 seconds. Attacking or casting breaks concealment.'}],stats:[4,4,2]},
 {id:'bront',name:'BRONT',role:'JUGGERNAUT',tag:'A very short fuse.',color:'#a4df68',dark:'#46774b',hp:1860,speed:230,jump:760,jumps:1,damage:120,rate:.63,range:720,shotSpeed:610,body:'bront',reference:'Clunk',primary:'Siege missile',primaryIcon:'rocket',desc:'A toothy boiler beast with a shoulder launcher. Bite to steal health, then wind up a spectacular self-destruct.',skills:[{name:'Siphon bite',icon:'bite',cd:7,desc:'Bite nearby enemies and heal for the damage dealt.'},{name:'Overload',icon:'burst',cd:13,desc:'Charge for 1.5 seconds, then explode around you. Also costs 180 health.'}],stats:[5,1,5]},
 {id:'nova',name:'NOVA',role:'SKIRMISHER',tag:'Make a splash.',color:'#68deff',dark:'#336f9d',hp:1050,speed:315,jump:800,jumps:1,damage:50,rate:.23,range:500,shotSpeed:1100,body:'nova',reference:'Froggy G',primary:'Splash blaster',primaryIcon:'water',desc:'A restless amphibian daredevil. Dash through a target to stun, then keep moving inside a roaring waterspout.',skills:[{name:'Splash dash',icon:'dash',cd:7,desc:'Dash in your aim direction, briefly invulnerable, damaging and stunning enemies.'},{name:'Tornado',icon:'tornado',cd:10,desc:'Spin into a moving waterspout that damages nearby enemies for 1.6 seconds.'}],stats:[4,5,2]},
 {id:'mox',name:'MOX',role:'TIME PILOT',tag:'Ahead of your time.',color:'#ffd86c',dark:'#9d702d',hp:1180,speed:265,jump:660,jumps:1,damage:24,rate:.12,range:580,shotSpeed:0,body:'mox',reference:'Yuri',primary:'Continuous laser',primaryIcon:'bolt',desc:'A three-eyed jetpack pilot who bends time. Lock on with a laser, leave proximity mines, and slow anyone who gets close.',skills:[{name:'Proximity mine',icon:'mine',cd:5,desc:'Drop a stationary mine. Arms after 0.5 seconds and explodes when an enemy approaches.'},{name:'Time warp',icon:'clock',cd:12,desc:'A bubble follows you for 3 seconds, slowing nearby enemies.'}],stats:[4,4,2]},
 {id:'luma',name:'LUMA',role:'FIELD MEDIC',tag:'Stay close. Stay alive.',color:'#c2a1ff',dark:'#6c4b9b',hp:1150,speed:280,jump:730,jumps:1,damage:28,rate:.18,range:410,shotSpeed:0,body:'luma',reference:'Voltar',primary:'Healing ray',primaryIcon:'heart',desc:'A bright-eyed moth medic. Heal the crew with a ray, summon orbiting attack drones, and plant a healing robot.',skills:[{name:'Drone swarm',icon:'drone',cd:9,desc:'Summon three orbiting drones that fire at nearby enemies.'},{name:'Healing bot',icon:'healbot',cd:12,desc:'Place a destructible robot that heals nearby allies continuously for 6 seconds.'}],stats:[2,3,4]}
];
export const W=8400,H=1150;
export const TEAM=['#55d9ff','#ff725c'];
export const MAP={name:'MOSSBITE HOLLOW',floor:920,upper:510,jungle:735,shops:[820,7580],creeps:[3340,3520,4880,5060],cores:[380,8020],topGates:[2500,5900],outerGates:[2980,5420],innerGates:[1520,6880],upperExits:[1300,7100],
 health:[{id:'crown-west',x:4050,y:210,amount:420,respawn:20},{id:'crown-east',x:4350,y:210,amount:420,respawn:20},{id:'grove-west',x:3450,y:700,amount:280,respawn:16},{id:'grove-east',x:4950,y:700,amount:280,respawn:16},{id:'approach-west',x:1020,y:680,amount:250,respawn:18},{id:'approach-east',x:7380,y:680,amount:250,respawn:18}],
 zones:[{x:1020,y:643,title:'WEST APPROACH',sub:'Upper route ↑'},{x:2480,y:455,title:'CANOPY LANE',sub:'Break the upper gate'},{x:4200,y:180,title:'CROWN SANCTUARY',sub:'Health caches · 20s respawn'},{x:3450,y:674,title:'FERN GROTTO',sub:'Critters + health'},{x:4950,y:674,title:'ORCHID GROTTO',sub:'Critters + health'},{x:4200,y:850,title:'CENTRAL UPDRAFT',sub:'Launch to canopy ↑'},{x:5920,y:455,title:'CANOPY LANE',sub:'Break the upper gate'}]};
// Rock-backed terrain blocks every side. Teal walkways are the only drop-through surfaces.
export const PLATFORMS=[
 {id:'bedrock',x:0,y:920,w:8400,h:230,kind:'floor',solid:true},
 {id:'west-cover',x:2070,y:835,w:280,h:85,kind:'cover',solid:true},{id:'east-cover',x:6050,y:835,w:280,h:85,kind:'cover',solid:true},
 {id:'west-canopy-cover',x:1830,y:430,w:280,h:80,kind:'cover',solid:true},{id:'east-canopy-cover',x:6290,y:430,w:280,h:80,kind:'cover',solid:true},
 {id:'west-entry',x:1200,y:510,w:240,h:18,kind:'bridge',drop:true},
 {id:'west-canopy',x:1440,y:510,w:1520,h:140,kind:'island',solid:true},
 {id:'west-shaft',x:2960,y:510,w:220,h:18,kind:'bridge',drop:true},
 {id:'west-jungle-roof',x:3180,y:510,w:690,h:130,kind:'island',solid:true},
 {id:'central-crossing',x:3870,y:510,w:660,h:18,kind:'bridge',drop:true},
 {id:'east-jungle-roof',x:4530,y:510,w:690,h:130,kind:'island',solid:true},
 {id:'east-shaft',x:5220,y:510,w:220,h:18,kind:'bridge',drop:true},
 {id:'east-canopy',x:5440,y:510,w:1520,h:140,kind:'island',solid:true},
 {id:'east-entry',x:6960,y:510,w:240,h:18,kind:'bridge',drop:true},
 {id:'west-approach',x:880,y:715,w:300,h:18,kind:'float',drop:true},{id:'east-approach',x:7220,y:715,w:300,h:18,kind:'float',drop:true},
 {id:'west-grotto',x:3230,y:735,w:450,h:75,kind:'garden',solid:true},{id:'east-grotto',x:4720,y:735,w:450,h:75,kind:'garden',solid:true},
 {id:'crown-step-west',x:3630,y:375,w:290,h:18,kind:'float',drop:true},{id:'crown-step-east',x:4480,y:375,w:290,h:18,kind:'float',drop:true},
 {id:'crown',x:3930,y:245,w:540,h:65,kind:'garden',solid:true},
 {id:'grotto-step-west',x:3000,y:735,w:170,h:18,kind:'float',drop:true},{id:'grotto-step-east',x:5230,y:735,w:170,h:18,kind:'float',drop:true}
];
export const PADS=[1320,3070,4200,5330,7080];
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
