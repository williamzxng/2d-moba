// Each entry is [name, exact per-tier benefit, illustration, per-tier deltas].
// A rank-zero profile is the launch kit; buying an upgrade only changes its
// named skill. Weapon/utility rows stay separate in data.js.
export const SKILL_BASE = [
 [{damage:100,radius:105,count:3,speed:580,slow:0}, {damage:95,hp:480,duration:2.4,speed:580,shield:0}],
 [{damage:100,range:430,width:20,stun:.3,slow:0}, {hp:300,duration:7,cloakSpeed:0,ambush:0,burst:0,regen:0}],
 [{damage:210,range:155,healRatio:1,healCap:380,shield:0,slow:0}, {damage:450,radius:220,charge:1.5,selfCost:180,shield:0,launch:0}],
 [{damage:160,duration:.24,stun:.6,shield:0,radius:95}, {damage:43,radius:105,duration:1.6,mitigation:0,pull:0,moveBonus:0}],
 [{damage:270,radius:150,trigger:85,arm:.5,capacity:4,slow:0}, {duration:3,radius:190,slowScale:.6,fireBonus:0,regen:0}],
 [{damage:34,range:500,duration:16,interval:.7,count:3,regen:0}, {heal:120,radius:205,duration:6,hp:380,burstHeal:0,shieldRate:0,shieldCap:0}]
];

export const SKILL_UPGRADES = [
 [
  [
   ['Packed powder','+25 damage per dynamite stick','burst',{damage:25}],
   ['Wide fuse','+22 dynamite blast radius','field',{radius:22}],
   ['Express stamp','−0.65s dynamite cooldown','clock',{cooldown:-.65}],
   ['Extra postage','+1 dynamite stick per throw','bomb',{count:1}],
   ['Long throw','+90 dynamite launch speed','rocket',{speed:90}],
   ['Sticky sparks','Dynamite blasts slow enemies for +0.6s','water',{slow:.6}]
  ],
  [
   ['Steel horns','+30 bull contact damage','bite',{damage:30}],
   ['Bullplate','+180 bull health','shield',{hp:180}],
   ['Long haul','+0.55s bull lifetime','bull',{duration:.55}],
   ['Turbo hooves','+75 bull running speed','dash',{speed:75}],
   ['Flank guard','Gain 90 shield when summoning the bull','heart',{shield:90}],
   ['Frequent freight','−1s Bull rush cooldown','clock',{cooldown:-1}]
  ]
 ],
 [
  [
   ['Serrated suckers','+35 Tentacle snatch damage','blade',{damage:35}],
   ['Long arm','+75 tentacle reach','tongue',{range:75}],
   ['Knot work','+0.2s snatch stun','bolt',{stun:.2}],
   ['Wide grip','+10 tentacle contact width','field',{width:10}],
   ['Quick reel','−0.65s Tentacle snatch cooldown','clock',{cooldown:-.65}],
   ['Wet blanket','Snatched enemies are slowed for +1s','water',{slow:1}]
  ],
  [
   ['Thick ink','+180 decoy health','shield',{hp:180}],
   ['Deep cover','+1.2s cloak and decoy duration','eye',{duration:1.2}],
   ['Slipstream','+12% movement speed while cloaked','dash',{cloakSpeed:.12}],
   ['Backstab','First slash from cloak deals +25% damage','blade',{ambush:.25}],
   ['Ink trap','Decoy destruction or expiry bursts for +90 damage','burst',{burst:90}],
   ['Quiet recovery','Restore 30 health/s while cloaked','heart',{regen:30}]
  ]
 ],
 [
  [
   ['Razortooth','+45 Siphon bite damage','bite',{damage:45}],
   ['Longjaw','+25 bite reach','tongue',{range:25}],
   ['Good digestion','Bite restores 30% more of damage dealt as health','heart',{healRatio:.3,healCap:100}],
   ['Tough hide','A successful bite grants 65 shield','shield',{shield:65}],
   ['Jaw spring','−0.75s Siphon bite cooldown','clock',{cooldown:-.75}],
   ['Sticky bite','Bitten enemies are slowed for +0.7s','water',{slow:.7}]
  ],
  [
   ['Reactor mix','+90 Overload damage','burst',{damage:90}],
   ['Wide blast','+35 Overload blast radius','field',{radius:35}],
   ['Quick ignition','−0.22s Overload charge time','bolt',{charge:-.22}],
   ['Heat shielding','−60 Overload self-damage','water',{selfCost:-60}],
   ['Insulated shell','Gain 130 shield when Overload starts charging','shield',{shield:130}],
   ['Escape valves','Overload launches enemies upward with +230 force','jump',{launch:230}]
  ]
 ],
 [
  [
   ['Hard splash','+38 Splash dash damage','water',{damage:38}],
   ['Long slide','+0.05s dash travel and invulnerability','dash',{duration:.05}],
   ['Heavy water','+0.18s dash stun','bolt',{stun:.18}],
   ['Rinse cycle','−0.65s Splash dash cooldown','clock',{cooldown:-.65}],
   ['Slip shield','Gain 85 shield when dashing','shield',{shield:85}],
   ['Wide wake','+18 dash contact radius','field',{radius:18}]
  ],
  [
   ['High pressure','+10 damage per Tornado pulse','tornado',{damage:10}],
   ['Wide funnel','+22 Tornado radius','field',{radius:22}],
   ['Long spin','+0.35s Tornado duration','clock',{duration:.35}],
   ['Spin guard','Take 12% less damage while Tornado is active','shield',{mitigation:.12}],
   ['Whirlpool','Each Tornado pulse pulls enemies 18% closer','tongue',{pull:.18}],
   ['Rushing current','+12% movement speed during Tornado','dash',{moveBonus:.12}]
  ]
 ],
 [
  [
   ['Overpacked','+60 proximity mine damage','mine',{damage:60}],
   ['Big bang','+28 mine blast radius','burst',{radius:28}],
   ['Hair sensor','+22 mine trigger radius','eye',{trigger:22}],
   ['Rapid arm','−0.15s mine arming time','clock',{arm:-.15}],
   ['Deep pockets','Keep +1 armed mine on the field','cargo',{capacity:1}],
   ['Frozen scraps','Mine blasts slow enemies for +0.8s','water',{slow:.8}]
  ],
  [
   ['Stretch time','+0.65s Time warp duration','clock',{duration:.65}],
   ['Wide bubble','+35 Time warp radius','field',{radius:35}],
   ['Heavy seconds','Time warp slows movement by 8% more','water',{slowScale:-.08}],
   ['Fast clock','+16% primary fire rate during Time warp','bolt',{fireBonus:.16}],
   ['Mending time','Restore 24 health/s during Time warp','heart',{regen:24}],
   ['Reserve cell','−1s Time warp cooldown','battery',{cooldown:-1}]
  ]
 ],
 [
  [
   ['Star tips','+9 damage per drone shot','star',{damage:9}],
   ['Scout optics','+85 drone targeting range','crosshair',{range:85}],
   ['Long sortie','+4s drone lifetime','drone',{duration:4}],
   ['Rapid rotors','−0.1s between drone shots','bolt',{interval:-.1}],
   ['Wingmate','Summon +1 attack drone','wingmates',{count:1}],
   ['Repair wings','Each drone restores 4 health/s to Piper','heart',{regen:4}]
  ],
  [
   ['Sweet medicine','+25 health/s restored by the healing bot','heart',{heal:25}],
   ['Wide canopy','+35 healing bot aura radius','field',{radius:35}],
   ['Spare battery','+1.5s healing bot lifetime','clock',{duration:1.5}],
   ['Armored casing','+150 healing bot health','shield',{hp:150}],
   ['First aid','Restore 100 health to nearby allies on deployment','healbot',{burstHeal:100}],
   ['Barrier mist','Aura grants 20 shield/s, up to 120 shield','barrier',{shieldRate:20,shieldCap:120}]
  ]
 ]
];

export function upgradedSkill(def, slot, ranks, cooldown) {
  const stats = {...SKILL_BASE[def][slot],cooldown};
  SKILL_UPGRADES[def][slot].forEach((entry,index) => {
    const rank = Math.max(0,Math.min(2,ranks?.[index] || 0));
    for (const [key,delta] of Object.entries(entry[3])) stats[key] = (stats[key] || 0) + delta*rank;
  });
  return stats;
}
