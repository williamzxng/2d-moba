// Drawn in foot-relative coordinates so that a pose is shared by portraits,
// the arena renderer and its team silhouette. Only fixed outlines are cached.
const INK = '#292136';
const PAPER = '#fff5d9';
const outlines = new Map();

function cel(c, d, color, edge = INK, width = 3) {
  let path = outlines.get(d);
  if (!path) {
    path = new Path2D(d);
    outlines.set(d, path);
  }
  if (color) { c.fillStyle = color; c.fill(path); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(path); }
}

function ellipse(c, x, y, rx, ry, color, edge, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = 2.3; c.stroke(); }
}

function tube(c, x, y, bendX, bendY, endX, endY, width, color) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(bendX, bendY, endX, endY);
  c.strokeStyle = INK; c.lineWidth = width + 4; c.stroke();
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}

function eye(c, x, y, w, h, motion, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  if (motion.blink < .3) {
    cel(c, 'M-6 0 Q0 -5 7 0', null, INK, 2.5);
  } else {
    ellipse(c, 0, 0, w, h, PAPER, INK);
    const pupilY = Math.sin(motion.aim) * h * .32;
    ellipse(c, w * .35, pupilY, w*.42, h*.54, INK);
    ellipse(c, w*.5, pupilY-h*.23, 1.3, 1.7, '#fff');
  }
  c.restore();
}

function animatedHead(c, m, x, y, draw, temperament = 1) {
  const step = m.moving ? Math.sin(m.phase)*.055 : Math.sin(m.time*2)*.025;
  c.save();
  c.translate(x,y);
  c.rotate(step*temperament + (m.hit*.18 - m.recoil*.07 - m.cast*.12));
  draw();
  c.restore();
}

function stride(c, m, {hipX=0,hipY=-32,spread=12,reach=21,width=7,skin,sole,foot=1}) {
  for (const side of [-1, 1]) {
    const phase = m.phase + (side < 0 ? Math.PI : 0);
    let x = hipX + side*spread;
    let y = -5;
    if (m.moving) {
      x += reach * Math.sin(phase)*m.pace;
      y -= Math.max(0,Math.cos(phase))*16*m.pace;
    }
    if (m.air) { x += side*12; y -= side>0?13:5; }
    tube(c,hipX+side*spread*.55,hipY,x-10,hipY*.45,x,y-2,width,skin);
    c.save(); c.translate(x,y); c.rotate(m.moving?.22*Math.cos(phase):0); c.scale(foot,1);
    cel(c,'M-6 -7 Q-1 -10 4 -6 Q16 -12 20 -6 Q25 1 12 3 L-3 3 Q-10 3 -6 -7Z',sole);
    c.restore();
  }
}

function handTool(c,m,pose,draw) {
  c.save();
  const resting = m.portrait;
  c.translate(pose.x,resting?-49:-pose.y);
  c.rotate(resting?.18:m.aim);
  c.translate(-m.recoil*3,0);
  draw(pose.length);
  if (m.firing) {
    c.translate(pose.length,0);
    cel(c,'M0 -3 L11 -9 9 -3 24 0 10 3 14 9 2 5Z','#ffe761',null);
  }
  c.restore();
}

// The courier leads with his beak and crest. His mailbag and scarf establish
// which way he is moving even when the blaster is aimed up or down.
function zip(c,m,p) {
  stride(c,m,{hipX:-3,hipY:-33,spread:10,reach:22,skin:'#ed9e45',sole:'#ffa944',foot:1.1});
  cel(c,'M-13 -36 Q-43 -30 -57 -48 L-42 -48 -58 -63 Q-33 -61 -15 -48Z','#543951');
  cel(c,'M-18 -77 Q-38 -75 -37 -56 Q-41 -42 -28 -29 Q-9 -16 13 -32 Q29 -45 12 -69Z','#df4246');
  cel(c,'M-18 -70 Q0 -69 12 -61 Q18 -51 14 -40 Q7 -29 -10 -29 Q-18 -32 -20 -43 Q-13 -56 -18 -70Z','#ffde98',null);
  cel(c,'M-24 -69 L-19 -75 8 -37 1 -32Z','#664355',INK,1.5);
  cel(c,'M-39 -46 Q-39 -51 -32 -53 L-19 -54 -17 -32 -34 -29 Q-42 -29 -39 -46Z','#268f98');
  cel(c,'M-40 -48 L-21 -53 -24 -42 -35 -39Z','#7ad8bf',INK,1.8);
  c.save(); c.translate(-17,-72); c.rotate(Math.sin(m.time*6)*.09 - m.pace*.14);
  cel(c,'M0 -2 Q-16 -9 -37 -4 L-28 1 -41 6 Q-18 10 2 4Z','#52c6b9'); c.restore();
  handTool(c,m,p,len=>{
    cel(c,'M0 5 Q6 -3 15 -2 L27 0 21 10 8 15 Q-1 16 -5 11Z','#b92e42');
    cel(c,'M12 -6 L44 -7 51 -4 51 3 42 6 26 6 21 17 12 14 15 5Z','#435077');
    cel(c,'M23 -4 L44 -5 47 -3 29 -1Z','#93ddd5',null);
    ellipse(c,16,7,8,6,'#ee5751',INK);
  });
  animatedHead(c,m,-4,-74,()=>{
    cel(c,'M-31 -9 Q-41 -9 -44 -16 L-34 -18 Q-55 -24 -54 -36 Q-42 -30 -30 -34 Q-45 -47 -41 -58 Q-25 -51 -18 -43 Q-17 -52 -22 -62 Q-2 -55 3 -43 Q24 -45 32 -26 Q38 -13 28 -1 Q18 12 -1 10 Q-23 11 -31 -9Z','#ed4846');
    cel(c,'M-29 -22 Q-37 -27 -41 -30 Q-29 -29 -20 -30 L-24 -38 Q-9 -32 0 -33 Q22 -34 31 -19 Q36 -4 20 4 Q4 15 -14 4Z','#fff0c7',null);
    eye(c,1,-22,8.4,12,m,-.18); eye(c,16,-22,7.2,10.5,m,-.19);
    cel(c,'M8 -12 Q22 -19 48 -18 L34 -8 Q44 -10 48 -11 Q37 7 23 7 Q15 6 8 -3Z','#ffb838');
    cel(c,'M13 -5 Q29 -6 40 -10 Q30 1 22 2 Q16 2 13 -5Z',INK,null);
    cel(c,'M-5 -36 Q3 -40 10 -32 M14 -35 Q20 -38 24 -33',null,INK,3.2);
  });
}

function inky(c,m,p) {
  const skin='#ad75dc';
  for(let i=0;i<5;i++){
    const wave=m.phase+(i*1.3), base=(i-2)*9;
    const bounce=m.moving?Math.sin(wave)*13:m.air?-6:Math.sin(m.time*2+i)*2;
    tube(c,base,-46,base-21,-4+bounce,base*1.7+Math.cos(wave)*m.pace*10,-9+bounce,10,i%2?'#885bb7':skin);
  }
  cel(c,'M-24 -63 Q-12 -74 6 -67 Q23 -66 28 -50 L20 -29 Q3 -22 -23 -34 Q-34 -45 -24 -63Z','#364a73');
  cel(c,'M-24 -45 Q2 -34 22 -46 L22 -38 Q2 -28 -25 -38Z','#fa8d67',INK,1.5);
  handTool(c,m,p,()=>{
    cel(c,'M4 8 Q16 1 18 -6 Q25 -4 29 -11 Q40 -20 47 -36 Q51 -12 28 4 L22 11 15 13Z','#a7e6db');
    cel(c,'M9 -1 Q19 6 28 -1 Q25 14 13 13 Q4 11 9 -1Z','#f5b45d');
    ellipse(c,5,11,9,7,skin,INK);
  });
  animatedHead(c,m,-2,-61,()=>{
    cel(c,'M-33 -4 Q-40 -25 -28 -46 Q-20 -61 7 -74 Q0 -59 15 -46 Q36 -30 30 -11 Q28 8 4 15 Q-19 21 -33 -4Z',skin);
    cel(c,'M-29 -34 Q-19 -48 -1 -59 Q-7 -42 2 -34 Q-9 -37 -29 -24Z','#dec1ee',null);
    cel(c,'M-32 -30 Q-7 -39 23 -26 L28 -19 Q3 -27 -34 -18Z','#ee776d');
    cel(c,'M-32 -22 Q-46 -29 -54 -17 L-43 -17 -53 -11 Q-38 -8 -30 -17Z','#e66466');
    eye(c,-6,-10,8,10,m,-.31); eye(c,13,-12,7,9,m,-.18);
    cel(c,'M-16 -21 Q-5 -21 0 -16 M8 -18 L20 -24',null,INK,3.2);
    cel(c,'M-4 4 Q8 9 22 -2 Q16 14 3 12Z',INK,null);
    cel(c,'M9 6 L17 2 14 8Z',PAPER,null);
  },1.3);
}

function chomp(c,m,p) {
  stride(c,m,{hipX:-4,hipY:-32,spread:19,reach:15,width:12,skin:'#8aab53',sole:'#b1cb70'});
  cel(c,'M-45 -36 Q-63 -60 -47 -85 L-54 -89 -40 -94 Q-28 -111 -8 -105 Q15 -105 28 -76 L19 -40Z','#276f6a');
  cel(c,'M-51 -63 Q-43 -90 -22 -94 L-18 -79 -33 -63Z','#58a879',INK,2);
  cel(c,'M-28 -60 L-14 -78 5 -77 16 -58 -9 -48Z','#70bb75',INK,2);
  cel(c,'M-44 -45 Q-35 -70 -10 -69 Q23 -72 37 -52 Q43 -31 24 -21 Q0 -13 -28 -23 Q-44 -28 -44 -45Z','#b3c966');
  cel(c,'M-13 -54 Q3 -64 24 -54 Q42 -42 27 -28 Q8 -17 -17 -28 Q-29 -44 -13 -54Z','#ffdb88',INK,2);
  cel(c,'M-7 -46 L21 -44 M-8 -36 L19 -34',null,'#c58c53',2.5);
  handTool(c,m,p,()=>{
    cel(c,'M-12 2 Q-18 -19 -5 -24 L18 -22 Q30 -21 32 -13 L47 -12 49 4 18 10 -2 11Z','#545274');
    cel(c,'M29 -13 L47 -14 50 3 31 5Z','#fa9568');
    cel(c,'M-5 -19 L13 -18 15 -14 -4 -14Z','#92a1b0',null);
  });
  animatedHead(c,m,6,-70,()=>{
    cel(c,'M-34 -13 Q-41 -34 -24 -43 Q-8 -55 10 -44 Q23 -45 28 -33 Q47 -35 51 -17 L45 -8 Q48 11 21 15 Q-5 16 -19 5 Q-29 3 -34 -13Z','#9cc750');
    cel(c,'M-22 -4 Q-6 4 10 -2 Q26 -9 47 -14 Q49 4 34 10 Q4 22 -15 8Z','#f5d184',null);
    eye(c,-4,-26,8,10,m,-.1); eye(c,12,-27,7,9,m,.12);
    cel(c,'M-16 -38 Q-3 -38 4 -31 M6 -33 L20 -38',null,INK,4);
    ellipse(c,36,-23,2.5,2,INK); ellipse(c,44,-24,2,1.5,INK);
    cel(c,'M-4 0 Q11 1 40 -10 Q30 5 15 8 Q4 10 -4 0Z',INK,null);
    cel(c,'M4 1 L12 0 10 7Z M25 -4 L33 -7 30 1Z',PAPER,null);
  },.65);
}

function skip(c,m,p) {
  stride(c,m,{hipX:-8,hipY:-43,spread:13,reach:27,width:6,skin:'#4caeaa',sole:'#ff9555',foot:1.25});
  ellipse(c,-30,-44,12,10,'#e1ffd9',INK,-.4);
  cel(c,'M-17 -77 Q0 -83 11 -68 Q25 -53 8 -39 Q-9 -25 -24 -37 Q-36 -50 -17 -77Z','#54d3c5');
  cel(c,'M-22 -69 Q-8 -59 14 -64 L16 -56 Q-5 -48 -28 -59Z','#ff9b4b');
  c.save();c.translate(-22,-66);c.rotate(Math.sin(m.time*7)*.12);
  cel(c,'M0 0 Q-18 -14 -36 -9 L-27 -3 -41 -1 Q-21 10 1 5Z','#ffe47a');c.restore();
  handTool(c,m,p,()=>{
    cel(c,'M0 4 Q10 -7 29 -8 Q39 -11 44 -5 L46 2 39 7 22 6 18 15 9 12 8 6Z','#407994');
    cel(c,'M19 -6 Q31 -15 37 -5 Q36 1 20 1Z','#8cf5db',INK,2);
    ellipse(c,8,7,9,6,'#70dacc',INK);
  });
  animatedHead(c,m,-2,-76,()=>{
    c.save();c.translate(-17,-20);c.rotate(-.1-Math.sin(m.phase)*m.pace*.14);
    cel(c,'M-5 1 Q-20 -3 -39 -30 Q-54 -51 -46 -54 Q-31 -58 -12 -36 Q6 -14 4 2Z','#48bcae');
    cel(c,'M-8 -4 Q-23 -16 -37 -40 Q-18 -29 -6 -12Z','#f6c29d',null);c.restore();
    c.save();c.translate(-3,-26);c.rotate(Math.sin(m.time*4)*.06+m.cast*.2);
    cel(c,'M-5 4 Q-18 -19 -17 -42 Q-17 -58 -11 -58 Q0 -56 5 -34 Q10 -10 4 5Z','#64d9c7');
    cel(c,'M-5 -3 Q-13 -25 -11 -44 Q-3 -33 -2 -14Z','#ffc5a6',null);c.restore();
    cel(c,'M-29 -11 Q-28 -30 -10 -35 Q9 -43 22 -29 Q33 -22 31 -9 Q44 -6 39 3 Q30 16 8 14 Q-16 16 -31 3 L-38 3 -30 -3 -37 -3Z','#64d9c7');
    cel(c,'M-13 1 Q-6 -10 7 -7 Q18 -14 29 -10 Q44 -4 35 4 Q23 16 4 12 Q-7 12 -13 1Z','#fff1cc',null);
    eye(c,1,-18,8,12,m,-.2);eye(c,17,-18,7.5,11,m,-.16);
    cel(c,'M22 -7 Q28 -13 34 -9 Q33 -4 28 -2Z',INK,null);
    cel(c,'M-3 1 Q9 10 26 -1 Q20 12 8 11 Q0 10 -3 1Z',INK,null);
    cel(c,'M11 6 L17 4 15 10 11 10Z',PAPER,null);
  },1.5);
}

function wick(c,m,p) {
  c.save();c.translate(-6,-46);c.rotate(Math.sin(m.time*5)*.07);
  cel(c,'M6 10 Q-23 22 -42 4 Q-67 14 -69 -10 Q-82 -18 -81 -36 Q-66 -19 -50 -24 Q-52 -40 -46 -48 Q-37 -26 -18 -33 Q7 -44 21 -25Z','#ed6d45');
  cel(c,'M-1 6 Q-24 11 -37 -2 Q-53 3 -59 -11 Q-41 -6 -37 -22 Q-25 -6 -7 -17Z','#ffb548',null);c.restore();
  stride(c,m,{hipX:-3,hipY:-31,spread:11,reach:18,width:5,skin:'#635071',sole:'#705581',foot:.86});
  cel(c,'M-27 -71 Q-17 -77 8 -68 Q24 -61 26 -39 Q25 -23 9 -23 Q-17 -19 -27 -33 Q-36 -53 -27 -71Z','#75518b');
  cel(c,'M-31 -42 Q-1 -35 24 -48 L25 -39 Q7 -26 -27 -34Z','#89d6c4',INK,2);
  handTool(c,m,p,()=>{
    cel(c,'M-3 4 Q8 -10 23 -6 L30 -11 37 -7 35 3 22 9 13 8 10 15 2 14Z','#528c9c');
    ellipse(c,0,8,8,6,'#ffcb4e',INK);
  });
  animatedHead(c,m,-5,-73,()=>{
    cel(c,'M-31 -8 Q-45 -20 -40 -37 Q-36 -30 -30 -29 Q-39 -49 -30 -65 Q-29 -50 -11 -48 Q-13 -59 -3 -66 Q-3 -51 12 -46 Q35 -37 35 -16 Q36 7 19 14 Q-3 24 -22 11Z','#ffda51');
    cel(c,'M-28 -26 Q-30 -41 -23 -49 Q-21 -37 -6 -32 Q-9 -40 -3 -46 Q2 -33 11 -30 Q-9 -35 -28 -17Z','#fff39b',null);
    cel(c,'M-32 -13 Q-17 -29 9 -28 L31 -24 34 -13 Q12 -21 -30 -3Z','#5e4d72');
    eye(c,-7,-14,11,11,m,-.16);eye(c,16,-17,9,10,m,-.08);
    cel(c,'M-1 1 Q9 5 20 -3 Q16 13 6 12 Q1 11 -1 1Z',INK,null);
    cel(c,'M6 8 Q12 5 14 7 Q10 13 6 10Z','#ec7979',null);
  });
}

function piper(c,m,p) {
  const flap=Math.sin(m.time*(m.air?9:4))*.18;
  for (const side of [-1,1]){
    c.save();c.translate(-4,-67);c.scale(side,1);c.rotate(flap+m.cast*.22);
    cel(c,'M0 2 Q15 -30 37 -42 L38 -34 Q62 -41 72 -52 Q74 -23 66 -5 Q57 -17 47 -10 Q38 -6 36 7 Q27 -3 18 4 Q10 13 4 25Z','#98558c');
    cel(c,'M5 0 Q25 -25 34 -30 Q22 -12 17 -1Z M22 -6 Q38 -24 62 -35 Q47 -22 40 -11Z','#d089ac',null);
    c.restore();
  }
  c.save();c.translate(-2,-33);c.rotate(Math.sin(m.time*4)*.12);
  tube(c,-10,0,-14,15,-8,21,5,'#d97d75');tube(c,10,0,8,17,13,19,5,'#f09b82');c.restore();
  cel(c,'M-18 -73 Q2 -76 17 -65 Q28 -52 20 -25 Q12 -28 9 -22 L0 -17 -9 -25 -19 -24 Q-30 -51 -18 -73Z','#db7e78');
  cel(c,'M-17 -62 Q-4 -53 19 -65 L17 -52 2 -42 -17 -50Z','#87cbb8');
  cel(c,'M-6 -52 H0 V-57 H5 V-52 H10 V-47 H5 V-42 H0 V-47 H-6Z',PAPER,null);
  const angle = m.portrait ? -.32 : m.aim;
  const endX=p.x+Math.cos(angle)*p.length, endY=-p.y+Math.sin(angle)*p.length;
  tube(c,12,-55,endX+7,-54,endX,endY+3,5,'#efa084');
  c.save();c.translate(endX,endY);c.rotate(Math.sin(m.time*4)*.13);
  cel(c,'M0 -12 L4 -4 14 -2 7 4 8 12 0 8 -8 12 -6 3 -13 -2 -4 -4Z','#ffe879',INK,2.5);c.restore();
  animatedHead(c,m,-4,-76,()=>{
    cel(c,'M-27 -8 Q-48 -28 -45 -51 Q-43 -62 -37 -58 Q-20 -54 -9 -35 Q1 -39 12 -34 Q22 -56 34 -58 Q40 -40 31 -17 Q42 -2 26 10 Q12 24 -7 18 Q-23 20 -34 8 L-30 5 -39 2Z','#f4a385');
    cel(c,'M-30 -20 Q-40 -36 -40 -48 Q-28 -43 -21 -29Z M18 -29 Q24 -44 31 -48 Q31 -34 26 -24Z','#b76280',null);
    cel(c,'M-26 -6 Q-16 -13 -5 -7 Q12 -13 29 -9 Q38 0 24 10 Q8 20 -9 14 Q-23 16 -26 -6Z','#ffdbc1',null);
    eye(c,-12,-14,7.5,10,m,-.2); eye(c,10,-16,8,11,m,-.06);
    cel(c,'M-7 -2 Q0 -6 7 -3 Q5 4 0 5Z',INK,null);
    cel(c,'M-12 3 Q3 11 18 0 Q13 15 2 16 Q-8 15 -12 3Z',INK,null);
    cel(c,'M-7 6 L-1 7 -3 12Z M9 6 L15 3 12 10Z',PAPER,null);
    cel(c,'M-22 -25 Q-17 -32 -9 -29 M6 -31 Q14 -37 19 -31',null,INK,2.4);
  });
}

const drawCast = [zip, inky, chomp, skip, wick, piper];
export function drawToonHero(context, hero, motion, pose) {
  drawCast[hero](context,motion,pose);
}
