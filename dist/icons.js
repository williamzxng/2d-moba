// Flat inked illustrations. The four deployables use the same drawings at
// inventory scale and in the arena, so their silhouettes stay recognizable.
const ink = '#28203c';
const paper = '#fff6da';
const red = '#fa665b';
const violet = '#be8aed';
const green = '#8fd26c';
const aqua = '#51d5cc';
const yellow = '#ffd559';
const peach = '#ffa27f';
const paths = new Map();

const cell = (d, fill, width = 3) => ({d, fill, width});
const stroke = (d, width = 3, color = ink) => ({d, stroke: color, width});
const eyes = (x, y) => stroke(`M${x} ${y}l2 4m6-6 1 4`, 3);
const spark = (color = yellow) => cell('M30 6l6 13 16-7-6 14 13 5-14 6 5 16-15-7-9 12-1-15-18 2 11-12-13-9 18 1Z', color);
const cross = cell('M27 22h9v8h9v9h-9v8h-9v-8h-8v-9h8Z', paper, 2);
const clock = (color = yellow) => [
  cell('M11 33q-2-18 19-20 18-2 22 15 5 21-15 24-22 5-26-19Z',color),
  stroke('M30 20l3 13 11-6',4),stroke('M23 44l2-2m17-2 2 1')
];
const heart = (color = peach) => cell('M31 54Q2 35 9 20q7-15 22-2Q44 1 54 16q12 15-23 38Z',color);
const flash = cell('M35 4L12 35h16l-6 23 30-36-17 1 8-19Z', yellow);
const boot = (color = aqua) => cell('M14 12l24-2-3 20 15 3q12 3 7 14l-6 6-40-2q-5-6 0-16l8-10Z',color);
const shoeLace = stroke('M25 31l9 4m-13 2 10 4',2.7);
const stripes = stroke('M7 15l7 1M3 23l11 1M4 32h6',2.5);
const satchel = (color = peach) => [
  stroke('M22 19l1-8q7-6 16-2l2 8',4),
  cell('M10 19l40-4 7 32q1 7-7 8l-34 1q-6 0-6-5L7 23Z',color),cross
];

const glyphs = {
  bomb: () => [
    cell('M9 25l10-8 24 26-9 11Z',red),
    cell('M20 21l10-8 24 27-10 10Z','#ff9660'),
    cell('M10 27l10-8 25 28-11 9Z',red),
    cell('M20 25l9-8 15 17-10 8Z',yellow),
    stroke('M29 15q-4-8 7-7',2.8),stroke('M41 7l5-3m-4 9 6 2',2.5)
  ],
  bull: color => [
    cell('M6 27l13-6 7-8 5 8 9-5 2 8 11-3 5 8-4 11-11 5-23 2-10-7Z',color || red),
    cell('M39 28q11 3 18-15 4 16-10 22Z',paper,2.5),
    cell('M32 35l10 1-8 6Z',paper,2),stroke('M12 22l-7-8m7 22-10 4'),eyes(39,30)
  ],
  blade: () => [
    cell('M18 42Q39 29 51 6q9 27-25 43Z',paper),
    cell('M13 38q10 5 17 15l-6 5-6-9-7 7-5-5 8-7-6-4Z',violet),
    stroke('M10 30q3-14 18-19',2.5)
  ],
  tongue: color => [
    cell('M6 48q24 5 23-17-3-18 10-24 16-4 19 9 2 13-11 15-9 1-11-8 0 32-27 32Z',color || violet),
    stroke('M39 15q9-8 12 1t-8 7',2.4),
    stroke('M13 48l-1 3m9-6 1 3m5-8 2 2',2.4,paper)
  ],
  eye: color => [
    cell('M7 51q4-8 9-7-8-8-3-13 4-5 9-4-2-14 12-17 17-4 19 12 12 9 2 17-2 9-15 9-9 8-17 1Z',color || violet),
    cell('M20 29q14-15 28-5-8 14-28 5Z',paper,2),stroke('M36 24l-2 5',3),stroke('M4 38l6-2M4 54h9',2)
  ],
  bite: () => [
    cell('M6 29Q11 11 32 9q18-1 25 10L38 32l8-12-14 8 1-9-12 13-2-7Z',green),
    cell('M7 40l12 4 7-9 2 9 12-10-2 9 18-10q-4 18-24 22Q12 57 7 40Z',green),
    stroke('M5 13l6 3m40 35 6 3',2)
  ],
  rocket: color => [
    cell('M8 51q-1-12 10-19l12 10q-7 14-23 15l8-8Z',red),
    cell('M14 30l9-9 8 1Q39 8 57 5q2 18-14 34l-1 9-10 6-1-11-12-11Z',color || green),
    cell('M43 10l9 12 5-17Z',paper,2),eyes(31,23)
  ],
  burst: () => [spark(red),cell('M28 18l6 9 9-2-4 9 5 7-12-2-7 6 2-10-8-5 10-1Z',yellow,0)],
  water: () => [cell('M4 42q16 4 22-8-10 0-12-5 14-1 18-12Q40 4 56 9q-13 6-11 14 19 8 10 22Q40 63 9 51Z',aqua),stroke('M21 45q15 6 23-7',3,paper)],
  tornado: () => [cell('M5 18q16-15 47-8 15 7-2 17l-3 8-10 5-2 8-11 11 1-13-8-8 3-6-11-4Z',aqua),stroke('M12 21q20 4 38-5M22 33q13 2 20-4M27 43l8-3',3,paper)],
  dash: () => [stripes,boot(aqua),shoeLace,cell('M11 38Q0 36 1 25q12 3 19 12Q7 22 14 16l12 21Z',paper,2)],
  bolt: () => [flash,stripes],
  mine: color => [
    cell('M12 20q0-13 14-13l3 7-12 10Zm29-9q13-9 16 5l-7 5Z',red,2.5),
    ...clock(color || yellow),stroke('M22 49l-5 8m26-9 6 6',4),
    stroke('M18 29l7 2m14-6 6-5',3)
  ],
  clock: () => [...clock(yellow),cell('M8 22Q15 3 38 5l-1-4 12 9-12 7 1-6Q20 8 8 22Z',aqua,2)],
  heart: color => [heart(color || peach),cross],
  drone: color => [
    cell('M22 31Q8 16 3 20l3 20 6-4 8 8 7-10Zm18-4Q52 6 60 11l-2 21-6-3-7 9-7-6Z',color || peach),
    cell('M17 28l2-11 9 7 9-4 5-10 5 16q7 15-8 22-17 10-24-4Z','#a17fbd'),eyes(24,32),
    cell('M28 42l5 1-3 5Z',paper,1.5)
  ],
  healbot: color => [cell('M8 30q7-21 24-24 17 2 24 19l-12-1-7 5-9-4-9 7Z',color || peach),stroke('M31 25l2 7',3),stroke('M19 49l-5 8m29-8 6 7',3),cell('M14 36l36-6 2 20-34 4Z',green),cell('M29 35h5v5h6v5h-6v6h-5v-6h-5v-5h5Z',paper,1.5)],
  crosshair: () => [cell('M8 20l42-7 5 19-18 3-7 19-13-1 5-18-10 1Z',red),cell('M39 15l13-2 5 20-14 2Z',yellow),stroke('M13 25l16-3',2.5,paper)],
  jump: () => [cell('M8 31l24-24 22 18-12 1 2 16-17 3-1-16Z',yellow),stroke('M13 45l11 2m8 5 12-2',3)],
  home: () => [cell('M7 32L29 9l27 17-4 7-5-2 2 21-32 2-1-24-5 7Z',peach),cell('M26 53l-1-17 12-2 3 18Z',aqua,2.5)],
  shield: color => [cell('M9 16l21-9 23 6q3 28-19 43Q13 51 9 16Z',color || aqua),stroke('M20 22l8 9 14-15',4,paper)],
  star: () => [spark(yellow)],
  fist: color => [
    cell('M10 33l4-13q4-8 10-3 2-12 10-6 7-9 11-1l3 12q9-7 11 2l-4 15-11 12-23 3Z', color || green),
    stroke('M23 21l3 10m8-15 2 10m11-1-6 8',2.5)
  ],
  field: color => [
    cell('M7 39Q3 15 28 8q23-7 29 21 2 21-21 25-21 4-29-15Z', color || aqua),
    stroke('M15 32q9-15 31-12m-27 22q10-14 28-15',3,paper)
  ],
  turret: color => [
    cell('M8 54l9-12 3-19 25-5 1 22 10 8Z', color || red),
    cell('M28 18l23-7 7 16-25 9Z', paper), stroke('M21 33l4 3',3)
  ],
  comet: color => [
    cell('M6 52Q1 40 11 30L34 9l-5 14 26-17-11 20 16-2-21 24Q19 65 6 52Z',color || yellow),
    cell('M14 37q7-8 14-1t-1 14q-12 5-15-3Z',red,2)
  ],
};
const shell = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
function svg(shapes) {
  return shell(shapes.map(({d, fill, width, stroke}) =>
    `<path d="${d}" fill="${fill || 'none'}" stroke="${width === 0 ? 'none' : stroke || ink}" stroke-width="${width}"/>`
  ).join(''));
}
export function abilityIcon(name, color) {
  const checked = /^#[a-f0-9]{3,8}$/i.test(color || '') ? color : undefined;
  return svg((Object.hasOwn(glyphs,name) ? glyphs[name] : glyphs.star)(checked));
}
export function drawGadgetCel(c, name, teamColor) {
  for (const {d,fill,width,stroke:color} of glyphs[name](teamColor)) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const path = paths.get(d);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (width) { c.lineWidth = width; c.strokeStyle = color || ink; c.stroke(path); }
  }
}

const gear = [
  // Power, cycle, reach, guard, recovery, and afterburn for the two skill rows.
  [
    [cell('M12 19l34-5 8 38-37 3Z',red),flash],
    [...clock(aqua),stroke('M6 14l9 2m-12 8h8',3)],
    [cell('M32 41l10-9 16 14-11 11Z',peach),cell('M8 32Q0 13 20 8q23-6 28 13 5 18-13 25-17 6-27-14Z',aqua),stroke('M14 24q2-9 10-10',3,paper)],
    glyphs.shield(aqua),
    [cell('M14 49Q11 33 28 26q-4 18-14 23Zm8 3q20-16 33-10-12 14-33 10Z',green),heart(red)],
    glyphs.rocket(red)
  ],
  [
    [cell('M12 27l13-3 5 28-13 3Zm20-13 14-2 9 35-15 5Z',violet),stroke('M12 22l6-9 5 4 6-11',3),stroke('M34 27l12-3m-9 12 10-2',3,paper)],
    [cell('M12 12l36-6 1 10q-2 11-12 15 15 6 16 20L15 56q-2-13 10-23-13-5-13-21Z',paper),cell('M21 19l19-3-8 13ZM21 47l10-10 11 7Z',violet,1.5)],
    [cell('M7 32l5-17 11-5 10 14 9-14 11 3 7 21-8 13-16-3-6-9-5 14-16 1Z',violet),stroke('M13 38l9-4m20 0 9 2',3,paper)],
    [cell('M6 30q11-25 28-23 13 2 22 18l-13 1-7 8-10-7-9 6Z',violet),stroke('M32 29l4 19q-5 12-14 5',4)],
    [cell('M21 15l20-2 1 10q16 10 13 24-1 9-18 10Q9 60 8 45 8 33 22 25Z',peach),cell('M21 8l17-2 4 9-20 2Z',yellow),cross],
    [cell('M9 31l18-12 16 13-17 18Z',violet),cell('M22 48l-8 11-2-9-9 4 8-16Z',red),cell('M29 18l12-12q13 5 14 14L42 33Z',aqua)]
  ],
  [
    [cell('M7 29l32-12 12 22-34 12Z',red),cell('M34 17l16-5 9 25-13 5Z',yellow),stroke('M18 30l4 10m4-14 4 11',3)],
    [cell('M14 14l29-6 9 18-9 9-8-4-8 22-13 3 8-26Z',peach),stroke('M31 30q4 19 15 9',4)],
    [cell('M5 28l44-17 8 19-44 20Z',aqua),cell('M43 12l10-4 8 23-10 4Z',yellow),stroke('M14 34l13-5',3,paper)],
    [cell('M9 48V28l7-13 9 9v21Zm16-3V21l7-14 9 12v24Zm17-2V27l6-12 10 10v16Z',yellow),cell('M7 45l51-7 1 10-50 9Z',red)],
    [cell('M10 17l40-5q-2 17-12 26l-1-12-9 10-3 9-10-17Z',paper),cell('M43 31q17 19 5 25-17 6-5-25Z',red)],
    [cell('M29 6l18 15-2 24-20 13-13-21Z',aqua),stroke('M30 16l-2 27 9-10M20 31l8 4',2.8,paper)]
  ],
  [
    [cell('M9 19l16-9 7 8 8-9 13 8-4 15 6 17-14 8-25-4-6-13 5-10Z',green),cross],
    [boot(peach),shoeLace,stripes],
    [cell('M15 8l21-2-2 13 15 5 5 10-40 5Z',red),stroke('M20 39l22 1-22 7 23 1-22 8',4),stroke('M15 59l34-4',3)],
    satchel(red),
    [cell('M8 11l14 1-2 24q3 12 15 7 7-4 8-25l14 2q0 27-13 35-23 12-33-10Z',red),cell('M8 11l14 1-1 10-13-1Zm35 7 14 2-1 9-14-2Z',paper,2)],
    [cell('M16 15l29-4 9 41-34 5Z',yellow),cell('M22 8l13-2 2 7-13 2Z',aqua),stroke('M35 19l-9 15 11-2-5 13',3.5)]
  ]
];
export function itemIcon(row, col) { return svg(gear[row]?.[col] || gear[0][0]); }
