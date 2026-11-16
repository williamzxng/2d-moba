export const HEROES = [
  {id:'rook',name:'ROOK',role:'GUNNER',tag:'Trouble, delivered.',color:'#ffb744',dark:'#985021',hp:1320,speed:285,jump:690,jumps:2,damage:57,rate:.27,range:700,shotSpeed:1050,body:'rook',desc:'A fearless little scrapper with a cannon far too big for him. Clear waves, scatter enemies, keep firing.',skills:[{name:'Cluster pop',icon:'bomb',cd:7,desc:'Lob an explosive shell. Bursts into three smaller blasts.'},{name:'Ram rocket',icon:'rocket',cd:10,desc:'Launch a charging rocket that knocks enemies away.'}],stats:[4,3,3]},
  {id:'vex',name:'VEX',role:'ASSASSIN',tag:'Catch me. I dare you.',color:'#ff729a',dark:'#8e2d60',hp:1000,speed:345,jump:730,jumps:2,damage:100,rate:.38,range:105,shotSpeed:0,body:'vex',desc:'A nimble starcat who turns every ledge into an escape route. Dive in, burst a target, disappear.',skills:[{name:'Rift dash',icon:'dash',cd:6,desc:'Dash through enemies, dealing damage and briefly stunning them.'},{name:'Blade bloom',icon:'star',cd:9,desc:'Unleash a whirling burst of blades around you.'}],stats:[5,5,1]},
  {id:'bront',name:'BRONT',role:'BRUISER',tag:'Built like a bad idea.',color:'#a4df68',dark:'#46774b',hp:1860,speed:230,jump:760,jumps:1,damage:130,rate:.52,range:130,shotSpeed:0,body:'bront',desc:'A moss-covered mountain with a soft spot for his crew. Soak up fire and send the opposition flying.',skills:[{name:'Groundbreaker',icon:'fist',cd:7,desc:'Smash a wide area, damaging and launching nearby enemies.'},{name:'Ironbark',icon:'shield',cd:12,desc:'Gain a powerful shield and restore health.'}],stats:[3,1,5]},
  {id:'nova',name:'NOVA',role:'MARKSMAN',tag:'One shot ahead.',color:'#68deff',dark:'#336f9d',hp:1050,speed:280,jump:720,jumps:2,damage:85,rate:.39,range:950,shotSpeed:1500,body:'nova',desc:'A precision-built scout with an inconvenient sense of humor. Own the sightlines and punish exposed targets.',skills:[{name:'Rail lance',icon:'crosshair',cd:8,desc:'Fire a piercing high-velocity beam through enemies.'},{name:'Stasis field',icon:'field',cd:11,desc:'Create a field that slows and damages enemies.'}],stats:[5,3,1]},
  {id:'mox',name:'MOX',role:'ENGINEER',tag:'Some assembly required.',color:'#ffd86c',dark:'#9d702d',hp:1180,speed:275,jump:700,jumps:2,damage:44,rate:.24,range:650,shotSpeed:950,body:'mox',desc:'A three-eyed tinkerer with an army in his backpack. Build a sentry, lob a shock orb, claim your turf.',skills:[{name:'Pocket sentry',icon:'turret',cd:13,desc:'Deploy an autonomous sentry for 14 seconds.'},{name:'Shock orb',icon:'bolt',cd:8,desc:'Launch an explosive orb that stuns enemies on impact.'}],stats:[4,2,3]},
  {id:'luma',name:'LUMA',role:'SUPPORT',tag:'A little light. A lot of bite.',color:'#c2a1ff',dark:'#6c4b9b',hp:1150,speed:290,jump:680,jumps:2,damage:52,rate:.32,range:710,shotSpeed:900,body:'luma',desc:'A luminous wanderer who keeps the crew in the fight. Restore allies, then make the stars fall on your enemies.',skills:[{name:'Healing grove',icon:'heart',cd:10,desc:'Grow a healing field that restores nearby teammates.'},{name:'Starfall',icon:'comet',cd:9,desc:'Call down three bursts of starlight at your aim point.'}],stats:[2,3,4]}
];
export const W = 8400, H = 1150;
export const TEAM = ['#55d9ff','#ff725c'];
export const MAP = {name:'MOSSBITE HOLLOW',floor:920,upper:510,jungle:735,shops:[820,7580],creeps:[3260,5140],cores:[380,8020],topGates:[2500,5900],outerGates:[2980,5420],innerGates:[1520,6880],upperExits:[1300,7100]};
export const PLATFORMS = [
 {x:0,y:920,w:4200,h:230,kind:'floor'},
 {x:600,y:510,w:1320,h:100,kind:'island'}, {x:2280,y:510,w:1320,h:100,kind:'island'},
 {x:1920,y:510,w:360,h:18,kind:'bridge'},
 {x:420,y:710,w:210,h:22,kind:'float'}, {x:3570,y:710,w:210,h:22,kind:'float'},
 {x:1590,y:735,w:360,h:48,kind:'garden'}, {x:2250,y:735,w:360,h:48,kind:'garden'},
 {x:1680,y:315,w:300,h:24,kind:'float'}, {x:2220,y:315,w:300,h:24,kind:'float'}
].map(p=>({...p,x:p.x*2,w:p.w*2}));
export const PADS = [1320,2600,4200,5800,7080];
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
