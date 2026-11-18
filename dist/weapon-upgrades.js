// The first three slots tune the base weapon. The fourth changes its firing pattern.
const weapons=[
 ['blaster','Express load','Rapid dispatch','Long barrel','Through stamp','Blaster rounds pass through one extra target','bolt'],
 ['cutlass','Honed edge','Quick wrist','Long blade','Backhand','Slash also hits foes up to 55 units behind Inky','blade'],
 ['siege missile','Dense charge','Auto-loader','Flight fins','Flak casing','Missiles splash nearby enemies for 25% of hit damage','burst'],
 ['water blaster','Jet pressure','Fast pump','Long nozzle','Split stream','Fire two side jets, each dealing 18% of the main shot','water'],
 ['laser','Hot filament','Pulse clock','Focus lens','Arc relay','Laser chains to one nearby enemy for 25% damage','bolt'],
 ['healing ray','Potent serum','Rapid pulse','Long filament','Relay stitch','Healing ray also mends one nearby ally for 30%','healbot']
];
export const WEAPON_UPGRADES=weapons.map(([weapon,power,speed,reach,pattern,detail,glyph],def)=>[
 [power,def===5?'+18% healing ray strength':'+18% '+weapon+' damage',def===5?'heart':'burst'],
 [speed,'+12% '+weapon+' fire rate','clock'],
 [reach,'+14% '+weapon+' range','crosshair'],
 [pattern,detail,glyph],
 def===5?['Shared serum','Piper recovers 15% of health restored to the first ally','heart']:['Life siphon','Heal for 10% of primary damage dealt','heart'],
 def===5?['Aftercare','Healing ray grants its first ally 6 shield, up to 45','shield']:['Frost tip','Each primary hit slows its target for 0.7s','field']
]);
