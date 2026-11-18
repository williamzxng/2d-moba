export const HEROES = [
 {id:'rook',name:'ZIP',role:'COURIER',tag:'Three sticks. One stampede.',color:'#ff7258',dark:'#985021',hp:1320,speed:285,jump:690,jumps:2,damage:57,rate:.27,range:445,shotSpeed:1050,body:'rook',reference:'Sheriff Lonestar',primary:'Blaster',primaryIcon:'crosshair',desc:'A woodpecker courier with an express blaster. Scatter dynamite across a lane or send a stampede ahead of your droids.',skills:[{name:'Triple dynamite',icon:'bomb',cd:7,desc:'Throw three arcing dynamite sticks. Each explodes on contact with an enemy or terrain, or when its fuse expires.'},{name:'Bull rush',icon:'bull',cd:10,desc:'Deploy a charging ram robot that pushes enemies and blocks their shots.'}],stats:[4,3,3]},
 {id:'vex',name:'INKY',role:'DUELIST',tag:'Now you see me.',color:'#b994ef',dark:'#8e2d60',hp:1120,speed:325,jump:820,jumps:1,damage:96,rate:.32,range:115,shotSpeed:0,body:'vex',reference:'Leon Chameleon',primary:'Blade slash',primaryIcon:'blade',desc:'This squid fights with a cutlass and a very long reach. Reel in a rival, then leave a decoy behind.',skills:[{name:'Tentacle snatch',icon:'tongue',cd:7,desc:'Stretch a tentacle in your aim direction and pull the first enemy toward you.'},{name:'Vanish & decoy',icon:'eye',cd:12,desc:'Leave a decoy and cloak for 7 seconds. Attacking or casting breaks concealment.'}],stats:[4,4,2]},
 {id:'bront',name:'CHOMP',role:'HEAVY',tag:'A very short fuse.',color:'#a1d266',dark:'#46774b',hp:1860,speed:230,jump:760,jumps:1,damage:120,rate:.63,range:480,shotSpeed:610,body:'bront',reference:'Clunk',primary:'Siege missile',primaryIcon:'rocket',desc:'A snapping turtle with a cannon on his shell. Bite to recover health, or wind up a blast that clears the lane.',skills:[{name:'Siphon bite',icon:'bite',cd:7,desc:'Bite nearby enemies and heal for the damage dealt.'},{name:'Overload',icon:'burst',cd:13,desc:'Charge for 1.5 seconds, then explode around you. Also costs 180 health.'}],stats:[5,1,5]},
 {id:'nova',name:'SKIP',role:'SPEEDSTER',tag:'Make a splash.',color:'#68dcd0',dark:'#336f9d',hp:1050,speed:315,jump:800,jumps:1,damage:50,rate:.23,range:355,shotSpeed:1100,body:'nova',reference:'Froggy G',primary:'Splash blaster',primaryIcon:'water',desc:'A river hare with a water blaster. Stun a rival with a headlong dash, then sweep through in a waterspout.',skills:[{name:'Splash dash',icon:'dash',cd:7,desc:'Dash in your aim direction, briefly invulnerable, damaging and stunning enemies.'},{name:'Tornado',icon:'tornado',cd:10,desc:'Spin into a moving waterspout that damages nearby enemies for 1.6 seconds.'}],stats:[4,5,2]},
 {id:'mox',name:'WICK',role:'PILOT',tag:'Ahead of your time.',color:'#ffd147',dark:'#9d702d',hp:1180,speed:265,jump:660,jumps:1,damage:24,rate:.12,range:415,shotSpeed:0,body:'mox',reference:'Yuri',primary:'Continuous laser',primaryIcon:'bolt',desc:'A comet with a jetpack and a short fuse. Hover above the lane, plant mines, and slow the chase.',skills:[{name:'Proximity mine',icon:'mine',cd:5,desc:'Drop a stationary mine. Arms after 0.5 seconds and explodes when an enemy approaches.'},{name:'Time warp',icon:'clock',cd:12,desc:'A bubble follows you for 3 seconds, slowing nearby enemies.'}],stats:[4,4,2]},
 {id:'luma',name:'PIPER',role:'MEDIC',tag:'Stay close. Stay alive.',color:'#ffb287',dark:'#6c4b9b',hp:1150,speed:280,jump:730,jumps:1,damage:28,rate:.18,range:375,shotSpeed:0,body:'luma',reference:'Voltar',primary:'Healing ray',primaryIcon:'heart',desc:'A fruit bat who glides on umbrella wings. Aim the healing ray at allies and send drones after their pursuers.',skills:[{name:'Drone swarm',icon:'drone',cd:9,desc:'Summon three orbiting drones that fire at nearby enemies.'},{name:'Healing bot',icon:'healbot',cd:12,desc:'Place a destructible robot that heals nearby allies continuously for 6 seconds.'}],stats:[2,3,4]}
];
export const WEAPON_POSES=[{x:12,y:87,length:53},{x:12,y:60,length:32},{x:12,y:93,length:48},{x:12,y:78,length:45},{x:12,y:87,length:36},{x:12,y:123,length:31}];
export const W=13200,H=1935;
export const TEAM=['#19b8ff','#ff405c'];
export const TURRET_RANGE=830;
export const QUARRY={x:4150,y:1000,left:3730,right:4570,hp:3200,reward:180,allyReward:60,respawn:90};
export const MID_CAMPS=[{x:5910,y:960},{x:6050,y:960},{x:7150,y:960},{x:7290,y:960}];
export const MAP={name:'MOSSBITE HOLLOW',floor:1545,upper:530,jungle:1280,launchSpeed:2025,shops:[900,12300],creeps:[5810,6030,7170,7390],cores:[400,12800],topGates:[4100,9100],outerGates:[4800,8400],innerGates:[2350,10850],upperExits:[1720,11480],
 health:[{id:'crown-west',x:6450,y:240,amount:420,respawn:20},{id:'crown-east',x:6750,y:240,amount:420,respawn:20},{id:'grove-west',x:5910,y:1245,amount:280,respawn:16},{id:'grove-east',x:7290,y:1245,amount:280,respawn:16},{id:'field-west',x:2950,y:965,amount:250,respawn:18},{id:'field-east',x:9050,y:965,amount:250,respawn:18}],
 zones:[{x:4150,y:815,title:'WEST QUARRY',sub:'Neutral bounty'},{x:9050,y:815,title:'EAST WATERWORKS',sub:'Field cache'},{x:6600,y:850,title:'REED MARKET',sub:'Mid-jungle crossing'},{x:1400,y:1455,title:'WEST APPROACH',sub:'Launch shaft ahead ↑'},{x:4100,y:180,title:'CANOPY OUTPOST',sub:'Break the upper gate'},{x:6600,y:195,title:'CROWN SANCTUARY',sub:'Health caches · 20s respawn'},{x:5910,y:1195,title:'FERN GROTTO',sub:'Critters + health'},{x:7290,y:1195,title:'ORCHID GROTTO',sub:'Critters + health'},{x:6600,y:1460,title:'CENTRAL UPDRAFT',sub:'Launch to canopy ↑'},{x:9100,y:180,title:'CANOPY OUTPOST',sub:'Break the upper gate'}]};
// The outside service galleries lead to the jungle without entering the lift shafts.
const westPlatforms=[
 {id:'west-cover',x:3320,y:1455,w:360,h:90,kind:'cover',solid:true},
 {id:'west-canopy-cover',x:2920,y:445,w:250,h:85,kind:'cover',solid:true},
 {id:'west-entry',x:1080,y:530,w:1100,h:18,kind:'bridge',drop:true},
 {id:'west-base-island',x:2180,y:530,w:500,h:100,kind:'island',solid:true},
 {id:'west-open-crossing',x:2680,y:530,w:940,h:18,kind:'bridge',drop:true},
 {id:'west-outpost',x:3620,y:530,w:1060,h:110,kind:'island',solid:true},
 {id:'west-shaft',x:4680,y:530,w:800,h:18,kind:'bridge',drop:true},
 {id:'west-jungle-roof',x:5480,y:530,w:310,h:100,kind:'island',solid:true},
 {id:'west-reed-well',x:5790,y:530,w:250,h:18,kind:'well',drop:true},
 {id:'west-roof-rim',x:6040,y:530,w:160,h:100,kind:'island',solid:true},
 {id:'west-approach',x:1300,y:1435,w:300,h:18,kind:'float',drop:true},
 {id:'west-service-foot',x:2330,y:1440,w:440,h:18,kind:'float',drop:true},
 {id:'west-service-lower',x:2640,y:1325,w:440,h:18,kind:'float',drop:true},
 {id:'west-service-ramp',x:2920,y:1215,w:390,h:18,kind:'float',drop:true},
 {id:'west-service-upper',x:3180,y:1105,w:440,h:18,kind:'float',drop:true},
 {id:'west-service-gallery',x:2750,y:1000,w:950,h:18,kind:'bridge',drop:true},
 {id:'west-lookout',x:2800,y:880,w:510,h:18,kind:'float',drop:true},
 {id:'west-lookout-turn',x:3210,y:765,w:280,h:18,kind:'float',drop:true},
 {id:'west-lookout-top',x:3240,y:645,w:310,h:18,kind:'float',drop:true},
 {id:'west-grotto-landing',x:5440,y:1280,w:285,h:18,kind:'bridge',drop:true},
 {id:'west-grotto',x:5725,y:1280,w:380,h:27,kind:'garden',solid:true},
 {id:'west-grotto-rim',x:6105,y:1280,w:155,h:18,kind:'bridge',drop:true},
 {id:'west-pump-step',x:5230,y:1430,w:370,h:18,kind:'float',drop:true},
 {id:'west-lower-step',x:5320,y:1350,w:300,h:18,kind:'float',drop:true},
 {id:'west-middle-step',x:5365,y:1160,w:240,h:18,kind:'float',drop:true},
 {id:'west-high-step',x:5425,y:1050,w:195,h:18,kind:'float',drop:true},
 {id:'west-relay-4',x:5155,y:845,w:255,h:18,kind:'float',drop:true},
 {id:'west-relay-5',x:5000,y:735,w:280,h:18,kind:'float',drop:true},
 {id:'west-relay-6',x:5140,y:630,w:270,h:18,kind:'float',drop:true},
 {id:'crown-step-west',x:6030,y:400,w:350,h:18,kind:'float',drop:true}
];
export const PLATFORMS=[{id:'bedrock',x:0,y:MAP.floor,w:W,h:H-MAP.floor,kind:'floor',solid:true},...westPlatforms,...westPlatforms.map(p=>({...p,id:p.id.replace('west','east'),x:W-p.x-p.w})),
 {id:'quarry-pit',x:3700,y:1000,w:900,h:85,kind:'nest',solid:true},
 {id:'quarry-catwalk',x:4600,y:960,w:1065,h:18,kind:'bridge',drop:true},
 {id:'west-reed-camp',x:5665,y:960,w:470,h:30,kind:'garden',solid:true},
 {id:'reed-market',x:6135,y:960,w:930,h:18,kind:'bridge',drop:true},
 {id:'east-reed-camp',x:7065,y:960,w:470,h:30,kind:'garden',solid:true},
 {id:'waterworks-catwalk',x:7535,y:960,w:1065,h:18,kind:'bridge',drop:true},
 {id:'waterworks-basin',x:8600,y:1000,w:900,h:85,kind:'garden',solid:true},
 {id:'central-crossing',x:6200,y:530,w:800,h:18,kind:'bridge',drop:true},
 {id:'crown',x:6380,y:275,w:440,h:20,kind:'garden',solid:true}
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
