// Each layer describes a short pitch or filtered-noise sweep. Times are in seconds.
const layer = (wave, from, to, duration, level, delay = 0) =>
  ({wave, from, to, duration, level, delay});
const sine = (...args) => layer('sine', ...args);
const reed = (...args) => layer('triangle', ...args);
const buzz = (...args) => layer('sawtooth', ...args);
const air = (...args) => layer('noise', ...args);

// Index order follows the six playable kits: Zip, Inky, Chomp, Skip, Wick, Piper.
const weapons = [
  [air(3800, 1100, .042, .62), reed(620, 116, .095, .46), sine(115, 58, .075, .35)],
  [air(720, 4200, .115, .91), reed(1850, 740, .09, .14, .055)],
  [sine(175, 36, .25, .95), air(530, 1750, .17, .86), buzz(146, 58, .13, .22)],
  [sine(720, 140, .095, .55), air(2400, 780, .09, .49), sine(1150, 320, .045, .18, .045)],
  [buzz(128, 124, .15, .16), sine(554, 546, .16, .47), reed(1108, 950, .07, .12)],
  [sine(660, 740, .22, .31), sine(990, 1110, .22, .22), reed(1320, 1480, .12, .12, .04)]
];
const skills = [
  // Fuse sputter, then a low mechanical stampede.
  [[air(4300, 2200, .24, .78), reed(1050, 460, .055, .4), reed(880, 380, .055, .4, .075), reed(690, 280, .055, .4, .15)],
   [buzz(84, 126, .37, .37), sine(150, 39, .14, .72), sine(138, 36, .14, .64, .17), air(400, 1400, .3, .49)]],
  // Elastic cable whip, phase-cloak collapse.
  [[reed(155, 1150, .13, .55), air(1250, 5300, .065, .72, .11), sine(650, 145, .15, .43, .13)],
   [air(4100, 270, .36, .65), sine(750, 153, .39, .36), sine(780, 141, .33, .22)]],
  // Pincer lock, charging reactor warning.
  [[air(2800, 700, .065, .79), sine(145, 58, .1, .65), air(1800, 460, .075, .65, .09)],
   [buzz(70, 192, .61, .29), reed(410, 450, .11, .34), reed(495, 530, .09, .36, .19), reed(630, 720, .08, .36, .36)]],
  // Pressure jet and three sweeping water blades.
  [[air(540, 5300, .16, 1), sine(185, 890, .13, .33), air(3100, 850, .12, .56, .14)],
   [air(620, 2800, .22, .97), air(2100, 450, .23, .85, .18), air(620, 2900, .24, .73, .38), reed(225, 130, .52, .19)]],
  // Mine latch and a detuning time field.
  [[air(1350, 490, .07, .65), sine(1260, 1100, .08, .42, .12), sine(1650, 1650, .08, .25, .24)],
   [sine(663, 164, .68, .45), sine(660, 175, .68, .42), reed(330, 82, .58, .22, .07)]],
  // Three drone telemetry calls, then an ascending medical-system chord.
  [[reed(920, 1480, .14, .3), reed(1160, 1840, .14, .31, .085), reed(1380, 2220, .14, .28, .17), air(850, 1900, .23, .36)],
   [sine(440, 441, .3, .33), sine(554, 555, .31, .32, .08), sine(659, 660, .36, .32, .16), reed(880, 882, .29, .15, .24)]]
];
const contacts = [
  [air(2300, 760, .043, .54), reed(280, 100, .05, .22)],
  [sine(390, 126, .09, .52), air(850, 310, .07, .32)],
  [sine(94, 35, .14, .91), air(1300, 370, .08, .64)],
  [sine(190, 69, .08, .56), air(1500, 3100, .075, .42)],
  [air(640, 1750, .1, .49), reed(215, 290, .08, .19)],
  [air(1800, 460, .15, .55), sine(410, 345, .09, .14)]
];
const units = {
  turret: [buzz(193, 68, .18, .36), sine(98, 42, .21, .84), air(2150, 520, .135, .69)],
  core: [sine(410, 82, .25, .65), buzz(310, 129, .16, .32)],
  sentry: [reed(790, 245, .09, .42), air(3200, 840, .052, .66)],
  droid: [air(2500, 850, .04, .55), reed(375, 106, .058, .43)],
  siege: [sine(160, 43, .17, .69), air(690, 350, .14, .66)],
  drone: [sine(1530, 730, .065, .38), reed(760, 360, .07, .17)]
};
const utility = {
  pad: [air(450, 3300, .32, .69), reed(110, 660, .28, .37)],
  blast: [air(1550, 145, .33, 1.25), sine(120, 29, .39, .92)],
  coin: [sine(1175, 1568, .08, .36)],
  buy: [reed(660, 660, .12, .3), sine(880, 885, .2, .32, .10)],
  recall: [sine(220, 880, .36, .44), sine(330, 1320, .34, .2)],
  respawn: [sine(330, 440, .24, .39), sine(550, 880, .3, .25, .12)],
  victory: [0,4,7,12].map((n,i) => reed(330*2**(n/12),330*2**(n/12),.55,.35,i*.14)),
  knockout: [reed(440, 165, .25, .38), sine(330, 82, .34, .44)],
  collapse: [air(1600, 180, .7, 1.4), sine(105, 29, .65, 1)]
};
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function cueFor(event) {
  switch (event.type) {
    case 'shoot': return weapons[event.voice];
    case 'ability': return skills[event.voice]?.[event.slot];
    case 'stride':
    case 'jump':
    case 'land': return contacts[event.voice];
    case 'unitFire': return units[event.kind];
    case 'kill': return event.kind === 'hero' ? utility.knockout : event.kind === 'turret' ? utility.collapse : null;
    default: return utility[event.type];
  }
}

export class AudioDirector {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nextBeat = 0;
    this.beat = 0;
    this.recent = new Map();
  }

  start() {
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.ctx = new Context();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : .43;
      this.master.connect(this.ctx.destination);
      this.bus = this.ctx.createDynamicsCompressor();
      this.bus.threshold.value = -13;
      this.bus.ratio.value = 4;
      this.bus.connect(this.master);
      const rate = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, rate * 2, rate);
      const samples = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      this.nextBeat = this.ctx.currentTime;
    }
    this.ctx.resume().catch(() => {});
  }

  setMuted(value) {
    this.muted = value;
    if (this.master) this.master.gain.setTargetAtTime(value ? 0 : .43, this.ctx.currentTime, .015);
  }

  playLayer(sound, output, when, level, pitch = 1) {
    const ctx = this.ctx;
    const start = when + sound.delay, end = start + sound.duration;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(.00001, start);
    amp.gain.exponentialRampToValueAtTime(Math.max(.00002, sound.level * level), start + .007);
    amp.gain.exponentialRampToValueAtTime(.00001, end);
    amp.connect(output);
    const noisy = sound.wave === 'noise';
    const source = noisy ? ctx.createBufferSource() : ctx.createOscillator();
    let filter;
    if (noisy) {
      source.buffer = this.noiseBuffer;
      filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = .78;
      source.connect(filter);
      filter.connect(amp);
    } else {
      source.type = sound.wave;
      source.connect(amp);
    }
    const frequency = (filter || source).frequency;
    frequency.setValueAtTime(sound.from * pitch, start);
    frequency.exponentialRampToValueAtTime(sound.to * pitch, end);
    if (noisy) source.start(start, Math.random() * .7);
    else source.start(start);
    source.stop(end + .005);
    source.onended = () => { source.disconnect(); filter?.disconnect(); amp.disconnect(); };
  }

  event(event, listener) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const cue = cueFor(event);
    if (!cue) return;
    const own = listener ? event.id === listener.id : event.player;
    if (event.type === 'buy' && !own) return;
    const dx = listener && Number.isFinite(event.x) ? event.x - listener.x : 0;
    const dy = listener && Number.isFinite(event.y) ? event.y - listener.y : 0;
    const movement = ['stride','jump','land'].includes(event.type);
    const radius = movement ? 470 : event.type === 'blast' ? 1450 : 1120;
    const distance = Math.hypot(dx, dy);
    if (!own && distance >= radius) return;
    const now = this.ctx.currentTime;
    // Separate the followed character's channels from the nearby crowd. Dense
    // minion waves can use one firing channel without stealing a hero's cast.
    const group = own ? 'follow' : 'field';
    const key = group + ':' + event.type + ':' + (event.kind ?? event.voice ?? '') + ':' + (event.slot ?? '');
    const interval = event.type === 'stride' ? .17 : own ? .03 : event.type === 'unitFire' ? .12 : .075;
    if (now - (this.recent.get(key) ?? -Infinity) < interval) return;
    this.recent.set(key, now);
    let volume = own ? .84 : .52 * (1 - distance / radius) ** 1.45;
    let pitch = 1;
    if (movement) {
      volume *= event.type === 'stride' ? .23 : event.type === 'land' ? .35 + .34 * (event.power ?? .5) : .55;
      pitch = event.type === 'jump' ? 1.55 : event.type === 'land' ? .78 : 1;
    }
    let output = this.bus;
    if (!own && Math.abs(dx) > 30 && this.ctx.createStereoPanner) {
      output = this.ctx.createStereoPanner();
      output.pan.value = clamp(dx / 720, -.83, .83);
      output.connect(this.bus);
      // Web Audio releases the panner once its inputs are disconnected.
    }
    for (const sound of cue) this.playLayer(sound, output, now, volume, pitch);
  }

  update(active) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (!active || this.muted || this.ctx.state !== 'running') { this.nextBeat = now; return; }
    if (this.nextBeat < now - .5) this.nextBeat = now;
    const melody = [12,0,7,0,10,0,7,5,0,3,0,5,7,0,3,0,12,0,15,0,10,7,0,5,3,0,5,7,0,3,0,7];
    while (this.nextBeat < now + .1) {
      const n = this.beat++, chord = Math.floor(n / 32) % 4;
      const root = [130.81,103.83,155.56,116.54][chord], step = n % 32;
      const note = (freq, duration, wave, level, end = freq) =>
        this.playLayer(layer(wave, freq, end, duration, level), this.bus, this.nextBeat, .22);
      if (n % 2 === 0) note(root * (n % 8 === 6 ? 1.5 : 1), .19, 'triangle', .17);
      if (n % 4 === 0) note(130, .12, 'sine', .32, 36);
      if (n % 4 === 2) note(400, .065, 'triangle', .065, 95);
      if (n % 2 === 1) note(3300, .025, 'square', .012, 1500);
      if (melody[step]) note(root * 2 ** (melody[step] / 12), .24, 'sine', .07);
      this.nextBeat += 60 / 108 / 2;
    }
  }
}
