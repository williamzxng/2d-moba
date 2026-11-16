// Original procedural score and effects; no samples or external audio assets.
export class AudioDirector {
 constructor(){this.ctx=null;this.muted=false;this.nextBeat=0;this.beat=0;this.lastShot=0;this.lastBlast=0;}
 start(){if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.ctx=new A();this.master=this.ctx.createGain();this.master.gain.value=.18;this.master.connect(this.ctx.destination);this.nextBeat=this.ctx.currentTime;}this.ctx.resume().catch(()=>{});}
 setMuted(value){this.muted=value;if(this.master)this.master.gain.setTargetAtTime(value?0:.18,this.ctx.currentTime,.06);}
 tone(freq,duration,kind='sine',volume=.3,when=0,end){if(!this.ctx||this.muted)return;const now=when||this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=kind;o.frequency.setValueAtTime(freq,now);if(end)o.frequency.exponentialRampToValueAtTime(Math.max(20,end),now+duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(this.master);o.start(now);o.stop(now+duration+.02);}
 noise(duration=.15,volume=.15,filter=1200){if(!this.ctx||this.muted)return;const now=this.ctx.currentTime,length=Math.floor(this.ctx.sampleRate*duration),buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length)**2;const src=this.ctx.createBufferSource(),gain=this.ctx.createGain(),lp=this.ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=filter;src.buffer=buffer;gain.gain.value=volume;src.connect(lp);lp.connect(gain);gain.connect(this.master);src.start(now);}
 update(active){if(!this.ctx||!active||this.ctx.state!=='running'){if(this.ctx)this.nextBeat=this.ctx.currentTime+.1;return;}const now=this.ctx.currentTime;if(this.nextBeat<now-.5)this.nextBeat=now;while(this.nextBeat<now+.1){const n=this.beat++,b=n%32,chord=Math.floor(n/32)%4,root=[130.81,103.83,155.56,116.54][chord];if(n%2===0)this.tone(root*(n%8===6?1.5:1),.19,'triangle',.16,this.nextBeat);if(n%4===0)this.tone(130,.12,'sine',.32,this.nextBeat,36);if(n%4===2)this.tone(400,.065,'triangle',.065,this.nextBeat,95);if(n%2===1)this.tone(3300,.025,'square',.012,this.nextBeat,1500);const melody=[12,0,7,0,10,0,7,5,0,3,0,5,7,0,3,0,12,0,15,0,10,7,0,5,3,0,5,7,0,3,0,7];if(melody[b])this.tone(root*2**(melody[b]/12),.24,'sine',.07,this.nextBeat);this.nextBeat+=60/108/2;}}
 event(e){if(!this.ctx)return;const now=this.ctx.currentTime;
  if(e.type==='shoot'){if(now-this.lastShot<.08)return;this.lastShot=now;this.tone(e.kind==='nova'?850:360,.065,'triangle',e.player?.23:.045,0,e.kind==='nova'?170:90);}
  if(e.type==='jump'&&e.player)this.tone(200,.12,'sine',.12,0,460);
  if(e.type==='ability'){this.tone(150,.22,'sawtooth',e.player?.13:.03,0,680);if(e.player)this.noise(.15,.12,1300);}
  if(e.type==='blast'&&now-this.lastBlast>.12){this.lastBlast=now;this.noise(.18,.15,600);this.tone(100,.16,'sine',.18,0,32);}
  if(e.type==='coin')this.tone(1100,.07,'sine',.13,0,1600);
  if(e.type==='buy'){this.tone(660,.12,'sine',.25);this.tone(880,.2,'sine',.22,now+.1);}
  if(e.type==='kill'){if(e.kind==='hero'){this.tone(440,.1,'triangle',.15);this.tone(660,.25,'triangle',.13,now+.1);}else if(e.kind==='turret')this.noise(.65,.45,600);}
  if(e.type==='victory'){[0,4,7,12].forEach((n,i)=>this.tone(330*2**(n/12),.7,'triangle',.25,now+i*.15));}
  if(e.type==='recall'||e.type==='respawn')this.tone(250,.35,'sine',.2,0,900);
 }
}
