// Original, resolution-independent cel illustrations. These are deliberately
// built as colored objects, rather than recolored UI glyphs, to read at 40–64px.
const INK = '#202c3b';
const CREAM = '#fff2c7';
const p = (d, fill, stroke = INK, width = 2.7) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const circle = (x, y, r, fill, stroke = INK, width = 2.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const ellipse = (x, y, rx, ry, fill, stroke = 'none', width = 2.7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const box = (x, y, w, h, r, fill, stroke = INK, width = 2.7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, color = INK, width = 2.7) => p(d, 'none', color, width);
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const shine = (x, y, size = 5) => p(`M${x} ${y-size}l2 ${size-2} ${size-2} 2-${size-2} 2-2 ${size-2}-2-${size-2}-${size-2}-2 ${size-2}-2Z`, CREAM, 'none');
const bolt = (fill = '#ffe388') => p('m35 10-17 25h13l-5 20 23-30H35l5-15Z', fill);
const heart = (fill = '#ff8c8a') => p('M32 51 13 34C-1 19 20 7 32 23 44 7 65 19 51 34Z', fill);
const shell = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g>${body}</g></svg>`;
const shadow = ellipse(33, 55, 22, 4, '#10243130');
const star = (color = '#f8df85') => p('m32 7 7 16 18 2-14 12 4 19-15-10-15 10 4-19L7 25l18-2Z', color);

function grenade(color = '#ffb64c') {
  return group('rotate(16 32 34)',
    box(24, 10, 15, 10, 3, '#688481') +
    line('M34 13h9l4 7', '#fff0b2', 4) +
    p('M20 19h23l9 16-5 15-15 7-16-8-5-17Z', color) +
    p('m33 21 10 2 8 13-6 13-12 6Z', '#dc7c47', 'none') +
    box(17, 27, 30, 17, 5, '#667d78') +
    p('m26 28 6 5 6-5-3 8 4 7-7-4-7 4 3-7Z', '#ffdf86', 'none') +
    line('M20 22h10', CREAM, 3) +
    circle(45, 16, 3, '#fff6c4', 'none'));
}
function rocket(color = '#ffb659') {
  return group('rotate(38 32 32)',
    p('m23 43 2 10 7 9 7-9 2-10Z', '#ee774d') +
    p('m28 43 4 13 4-13Z', '#fff1a4', 'none') +
    p('m23 30-9 10-1 10 13-7 12 0 13 7-1-10-9-10Z', '#ce6670') +
    p('M32 4Q48 18 43 43H21Q17 18 32 4Z', color) +
    p('M32 5Q48 18 43 43H34Z', '#df884e', 'none') +
    p('M23 16 32 4l9 12Z', CREAM) +
    circle(32, 27, 7, '#335c72') +
    circle(30, 25, 3, '#9cf0f1', 'none') +
    box(22, 41, 20, 7, 2, '#476279'));
}
function shield(color = '#82dfc9') {
  return p('M32 8 52 16l-3 24Q42 51 32 57 22 51 15 40L12 16Z', '#697b8c') +
    p('m32 12 16 7-3 19-13 14-13-14-3-19Z', color) +
    p('m32 13 16 6-3 19-13 14Z', '#439caa', 'none') +
    p('m32 20 7 12-7 14-7-14Z', CREAM) +
    line('m20 21 8-3', '#e2fff1', 3) +
    circle(32, 10, 2.5, CREAM, 'none');
}
function scope(color = '#73dbef') {
  return group('rotate(-33 32 32)',
    box(8, 26, 42, 16, 4, '#58748b') +
    box(22, 21, 15, 26, 3, '#aac4c8') +
    box(42, 19, 13, 30, 5, '#e7d4a0') +
    ellipse(52, 34, 5, 11, color, INK, 2.7) +
    ellipse(53, 31, 2, 6, '#d5fffa') +
    box(8, 24, 9, 20, 3, '#8a9aa6') +
    line('M25 26h8M25 41h8', '#5c7485', 2.2) +
    p('m23 47-4 8h20l-4-8Z', '#6b8992'));
}
function turret(color = '#ffbf6a') {
  return p('m17 44-8 12h46l-8-12Z', '#687c8b') +
    box(24, 32, 17, 19, 4, '#8ca7ad') +
    box(15, 17, 32, 24, 7, color) +
    box(25, 21, 32, 13, 4, '#5e7c8c') +
    box(49, 18, 10, 19, 3, '#c3d0c5') +
    box(53, 23, 6, 9, 1, '#fff0b3') +
    circle(24, 28, 7, '#ed8c57') +
    circle(24, 28, 3, CREAM, 'none') +
    line('M20 15V8h8', '#adbdba', 3) +
    circle(30, 8, 3, '#acee9d', 'none') +
    line('M18 51h27', '#d7e1c4', 3);
}

const abilities = {
  bomb: color => grenade(color),
  rocket: color => rocket(color),
  dash: color => line('M3 21h17M1 32h13M5 43h17', '#f8c1d5', 4) +
    p('m30 10 22 19-22 24 5-19-17-1Z', color || '#ff96ba') +
    p('m30 10 22 19-16-4Z', CREAM, 'none') +
    p('m44 7 16 22-15 23 5-21Z', '#9be7e2') +
    line('m23 42 8-8', '#ffe9f5', 3),
  star: color => group('rotate(12 32 32)', star(color || '#f4a7d4') +
    p('m32 7 7 16-7 10-7-10Z', CREAM, 'none') +
    p('m32 33 25-8-14 12 4 19Z', '#bf70aa', 'none') +
    circle(32, 33, 7, '#33465e') + circle(32, 32, 3, '#e9ffd9', 'none')),
  fist: color => group('rotate(-18 31 34)',
    p('m15 37 5 17h25l8-17-3-10-7 1V17q-5-7-10-1-5-6-10 0-8-2-9 5Z', color || '#badb7a') +
    p('m34 21 9-5v12l7-1 3 10-8 17H33Z', '#789c55', 'none') +
    box(18, 43, 29, 13, 3, '#6d7b58') +
    line('M23 21v13m10-14v13m10-5-8 8', '#4c654b', 3) +
    line('m19 20 3-3', '#f2ffc4', 4) +
    line('M22 48h17', '#ccdba0', 3)),
  shield: color => shield(color),
  crosshair: color => scope(color) + shine(52, 11, 6),
  field: color => p('m32 6 22 13v26L32 58 10 45V19Z', '#586fa4') +
    p('m32 13 16 10v18L32 51 16 41V23Z', color || '#83dfe9') +
    p('m32 13 16 10v18L32 51Z', '#5791d5', 'none') +
    p('m32 23 8 10-8 10-8-10Z', CREAM) +
    line('M15 21 8 17m41 4 7-4M32 51v10M8 45l7-4m34 0 7 4', '#d6ffff', 2.7),
  turret: color => turret(color),
  bolt: color => circle(32, 33, 23, '#7463aa') +
    p('m13 34 7 17 15 5 13-7-13 2-12-7Z', '#463e73', 'none') + bolt(color || '#ffe394') +
    shine(12, 13, 4),
  heart: color => p('m16 42-9 3 4-16 9 10m24 3 13 3-4-16-9 10', '#83ae74') +
    heart(color || '#c8f099') +
    p('M32 24q12-15 22-5 8 12-22 32Z', '#7abf85', 'none') +
    line('M20 23q-5 0-5 6', '#f2ffcf', 4) +
    p('M29 28h6v7h7v6h-7v7h-6v-7h-7v-6h7Z', CREAM, 'none'),
  comet: color => p('m50 7-4 20 14-6-16 27-20-23Z', color || '#dfb0ff') +
    p('m49 10-10 26 14-9-15 19-12-14Z', CREAM, 'none') +
    circle(24, 40, 16, '#c599df') +
    p('m23 27 4 8 9 1-6 6 1 9-8-5-7 4 1-9-6-6 9-1Z', '#fff0b4') +
    line('m34 8-7 12m30 21-5 4', '#dcd7ff', 3),
  jump: color => p('m32 5 21 19H41v16H23V24H11Z', color || '#f7daa1') +
    p('m32 5 21 19H41v16h-9Z', '#c79265', 'none') +
    p('m10 45 11 3 11-3 11 3 11-3v10H10Z', '#7f9e90') +
    line('M14 51h36', '#dcf3c2', 3),
  home: color => p('M8 31 32 11l24 20-6 5-3-3v22H17V33l-3 3Z', color || '#8de6d2') +
    p('m32 11 24 20-6 5-18-16Z', '#548ca2', 'none') +
    box(26, 35, 12, 20, 3, '#334f68') +
    line('m22 31 10-8', '#dffff3', 3) +
    shine(49, 10, 5),
  burst: color => p('m31 5 5 14 15-9-6 17 15 5-15 7 8 15-17-7-5 14-7-14-15 5 6-15-14-5 15-6-8-14 15 7Z', color || '#ffba6a') +
    p('m31 20 4 8 10 2-9 6-4 10-5-10-9-5 10-3Z', CREAM, 'none'),
};

/** Colored, illustrated abilities. Unknown names safely fall back to a star. */
export function abilityIcon(name, color) {
  const safeColor = typeof color === 'string' && /^#[a-f\d]{3,8}$/i.test(color) ? color : undefined;
  return shell((abilities[name] || abilities.star)(safeColor));
}

const items = [
  [
    // Overcharge: a brass lightning capacitor.
    () => group('rotate(-16 32 32)',
      box(22, 7, 20, 10, 3, '#bacebb') +
      box(16, 16, 32, 37, 8, '#e5a458') +
      p('M35 18h6q5 0 5 7v19q0 7-6 7h-5Z', '#b16b4d', 'none') +
      box(20, 21, 24, 24, 5, '#38495c') +
      p('m34 23-9 12h8l-4 9 12-15h-8l4-6Z', '#ffdc81', 'none') +
      line('M22 12h20M22 48h6', '#fff1bf', 3)) + shine(50, 11),
    // Quick cycle: a spring-driven mechanical stopwatch.
    () => group('rotate(12 32 32)',
      box(26, 6, 13, 9, 3, '#ffcf86') + box(43, 13, 7, 9, 2, '#a4c9bc') +
      circle(32, 35, 22, '#dfad71') + circle(32, 35, 16, '#d7f2ca') +
      p('M32 21a14 14 0 0 1 0 28Z', '#95bfb2', 'none') +
      line('M32 25v11l10 5', '#45606e', 3.4) + circle(32, 35, 3, CREAM) +
      line('M19 35h2M32 47v2M44 35h2', '#637c70', 2.3)),
    // Wide lens: an oversized emerald magnifier.
    () => group('rotate(-20 32 32)',
      box(25, 39, 12, 20, 4, '#b98062') + box(25, 43, 12, 7, 2, '#e8be7d') +
      circle(31, 26, 21, '#92b8b6') + circle(31, 26, 15, '#3d8593') +
      p('M20 22q9-12 22 3-9 14-22-3Z', '#b7f1cd', 'none') +
      ellipse(32, 25, 5, 9, '#315366') +
      line('M21 15q7-5 13-2', '#f0ffe3', 3)),
    // Flux shield: a reinforced wrist guard with an inset energy crystal.
    () => group('rotate(14 32 32)',
      box(13, 24, 38, 22, 6, '#577584') +
      box(20, 14, 25, 41, 7, '#a3cfbf') +
      p('M32 9 48 17l-3 23-13 14-13-14-3-23Z', '#6bb5ba') +
      p('m32 16 9 16-9 15-9-15Z', '#b9f5d9') +
      p('m32 16 9 16-9 15Z', '#70d3c2', 'none') + line('m21 20 5-3', CREAM, 3)),
    // Recovery loop: a living heart flower in a copper pot.
    () => line('M31 51V30', '#6d8d5b', 5) +
      p('M29 44Q9 44 9 30q16-3 20 14ZM33 40q6-19 22-15 0 16-22 15Z', '#95c882') +
      p('M32 34 19 22q-8-13 5-14 5-1 8 6 5-10 13-5 10 6 0 15Z', '#ee8c9d') +
      p('M32 34V14q5-10 13-5 10 6 0 15Z', '#c56482', 'none') +
      p('m19 45 4 14h18l5-14Z', '#d7a76e') + line('M24 49h16', CREAM, 3) + shine(14, 13, 4),
    // Afterburn: an orange auxiliary booster, with a broad flame silhouette.
    () => group('rotate(35 32 32)',
      p('m23 39-4 13 7-2 7 12 5-12 7 3-5-14Z', '#f27a55') +
      p('m28 39 5 17 5-17Z', '#fff0a7', 'none') +
      p('m20 18 12-12 13 12v23H20Z', '#e9b775') +
      p('m32 6 13 12v23H32Z', '#bd7a53', 'none') +
      box(15, 34, 35, 10, 3, '#6c8e97') +
      box(25, 17, 14, 15, 4, '#476475') + circle(32, 24, 4, '#a7eddf', 'none') +
      line('M24 37h17', '#cce6d0', 3)),
  ],
  [
    // The second skill row uses a separate family of violet laboratory parts.
    () => group('rotate(-12 32 32)',
      box(9, 22, 14, 30, 4, '#a9a9cb') + box(40, 14, 14, 38, 4, '#ba99d0') +
      box(7, 49, 49, 9, 3, '#586c85') +
      circle(16, 19, 8, '#d8e8e4') + circle(47, 11, 8, '#e8d1ea') +
      line('M12 30h8m-8 7h8m-8 7h8m24-23h6m-6 8h6m-6 8h6m-6 8h6', '#6f789b', 3) +
      p('m34 8-13 20 12 1-6 17 16-23-12-1Z', '#ffe4ad')),
    () => group('rotate(12 32 32)',
      box(16, 8, 32, 8, 3, '#b497cb') + box(16, 50, 32, 8, 3, '#b497cb') +
      p('M19 16h26v9L35 33l10 8v9H19v-9l10-8-10-8Z', '#ddedf0') +
      p('m23 21 9 9 9-9Zm-1 25 10-10 10 10Z', '#d7a1dd', 'none') +
      line('M22 13h20M22 54h20', '#f4dfed', 3) +
      p('m5 20 9 5-9 5Zm54 20-9-5 9-5Z', '#ffdb9d', 'none')),
    () => group('rotate(-12 32 32)',
      p('m13 14 11-4 6 13h7l4-13 11 4 6 28-8 10-14-3-5-13-5 13-14 3-8-10Z', '#b397be') +
      box(24, 22, 15, 14, 4, '#d9bcdd') +
      circle(17, 40, 11, '#efd4ae') + circle(47, 40, 11, '#efd4ae') +
      circle(17, 40, 7, '#5c7ea3') + circle(47, 40, 7, '#5c7ea3') +
      line('m13 38 5-3m25 3 5-3', '#c9ffef', 3) + line('M29 26h5', CREAM, 3)),
    () => circle(32, 33, 18, '#455e83') +
      p('m32 20 9 12-9 14-9-14Z', '#e0d0f5') +
      p('m32 20 9 12-9 14Z', '#a88cca', 'none') +
      p('m18 8 27 1-4 10-19 1Z', '#b7c7dc') +
      p('m51 24 7 24-11 6-5-20Z', '#829ec2') +
      p('m16 30-3 24-10-7 5-24Z', '#829ec2') +
      line('M23 13h14m12 27 2 7M9 35l-1 7', '#e4eddf', 3),
    () => group('rotate(12 32 32)',
      box(24, 6, 16, 10, 3, '#ddc58b') +
      p('M22 16h20v7l9 9v18q0 8-19 8t-19-8V32l9-9Z', '#e7d6db') +
      p('M16 34q13 4 32-2v17q0 6-16 6t-16-6Z', '#d9759c', 'none') +
      p('M32 48 23 40q-7-8 0-11 5-2 9 5 6-9 11-2 3 5-11 16Z', '#ffdab5') +
      line('M20 30v10M27 11h10', '#fffae9', 3)),
    () => group('rotate(25 32 32)',
      p('m13 43 2 13 6-6 5 10 4-18m7 1 4 17 5-10 6 6 1-13', '#f3b47f') +
      box(10, 17, 20, 29, 5, '#a5b5c4') + box(35, 17, 20, 29, 5, '#a5b5c4') +
      box(23, 10, 19, 33, 6, '#c3a4cd') +
      box(27, 16, 11, 16, 3, '#486781') +
      p('m34 18-5 7h5l-3 6 7-10h-5Z', '#c5f2d0', 'none') +
      line('M15 24v13m35-13v13', '#f0d9eb', 3)),
  ],
  [
    // Primary weapon parts: warm steel and ammunition.
    () => group('rotate(-33 32 32)',
      p('m39 10 6-8 3 9 8-4-2 14-13 5Z', '#ffad67', 'none') +
      box(13, 17, 38, 27, 5, '#798e98') + box(42, 14, 14, 33, 5, '#cfc6a5') +
      box(48, 20, 9, 21, 3, '#59435c') +
      box(18, 22, 23, 17, 3, '#bc6e51') +
      line('M23 26v9m7-9v9m7-9v9', '#ffd48d', 3.5) +
      p('m17 45 4 12h15l-3-12Z', '#587287') + line('M19 19h17', '#c8dad6', 3)),
    () => group('rotate(15 32 32)',
      p('M21 8h23v15l-9 12 1 22H19l-5-10 8-24Z', '#d5ae78') +
      p('M36 26h13v15q0 11-16 8l2-8q9 2 9-4v-6h-8Z', '#728a99') +
      p('M24 32h9v19h-9l-4-7Z', '#745b59', 'none') +
      p('m42 7-9 13h8l-4 11 14-17h-9l4-7Z', '#ffdf7f') +
      line('M24 37h6m-7 6h7m-6 5h6', '#a7927a', 2.3)),
    () => scope('#b8edb4') +
      p('m12 9 4 6 7 1-6 4-2 7-3-7-6-3 7-2Z', '#e7db9e', 'none'),
    () => group('rotate(15 32 32)',
      p('M8 49V24l7-12 7 12v25Zm19 3V16L35 3l8 13v36Zm21-3V24l7-12 7 12v25Z', '#d5ac6b') +
      p('M8 25V24l7-12 7 12v1Zm19-8v-1L35 3l8 13v1Zm21 8v-1l7-12 7 12v1Z', '#b47763') +
      p('M15 26h7v23h-7Zm20-8h8v34h-8Zm20 8h7v23h-7Z', '#ba8a52', 'none') +
      box(4, 45, 59, 11, 3, '#789082') +
      line('M12 30v10m19-18v18m21-10v10', '#fff0bb', 3)),
    () => group('rotate(-15 32 32)',
      p('M13 16q18-10 39 1l-5 21-15 17-14-16Z', '#708c94') +
      p('m17 20 7 2 3 17-7-7Zm22 1 8-2-3 14-8 6Z', '#fff1ce') +
      p('M32 21q20 21 9 31-9 9-18 0-11-10 9-31Z', '#cb7197') +
      p('M32 24q16 20 6 28l-6 3Z', '#a24e7f', 'none') +
      line('m26 40-1 5q0 4 3 5', '#ffc5ca', 3)),
    () => group('rotate(35 32 32)',
      p('m32 5 14 22-6 7v19H24V34l-6-7Z', '#8ec8dc') +
      p('m32 5 14 22-14 9Z', '#d9fcf0') +
      p('m32 5-14 22 14 9Z', '#a9e6ee') +
      p('m32 36 8-2v19h-8Z', '#4d95bb', 'none') +
      box(21, 48, 22, 10, 3, '#7794af') +
      line('M10 25h8m29 0h8M32 5V1', '#dcfff9', 3)) + shine(10, 45, 4),
  ],
  [
    // Utility gear: a clear inventory object for every upgrade.
    () => p('M13 13 25 7l7 7 7-7 12 6-3 18 7 13-9 13H18L9 44l7-13Z', '#769a8d') +
      p('m25 13 7 6 7-6 6 4-4 19 6 10-5 6H22l-5-6 6-10-4-19Z', '#bad49f') +
      p('M32 19 39 13l6 4-4 19 6 10-5 6H32Z', '#87b08b', 'none') +
      p('M29 24h6v7h7v6h-7v7h-6v-7h-7v-6h7Z', '#fff1b6', INK, 1.8),
    () => group('rotate(-13 32 32)',
      p('M16 10h22l-1 23 13 4q9 2 8 16H11l-3-8 7-16Z', '#bd916b') +
      p('m36 34 14 3q8 2 8 12H30l-7-13Z', '#d4b480', 'none') +
      box(9, 48, 50, 10, 3, '#5e7982') +
      box(13, 10, 27, 10, 3, '#ddc394') +
      line('M23 24h12m-13 7h12m-8 7h11', '#edf0c8', 3) +
      p('m12 25-11 9h8l-5 8 15-11h-9Z', '#a9e4ce', 'none')),
    () => group('rotate(12 32 32)',
      p('M18 7h21v16l15 6v10H12V24Z', '#b99d83') +
      box(12, 30, 43, 9, 3, '#d9c7a3') +
      line('m18 40 23 4-23 5 23 5-23 5', '#a2d3c0', 5) +
      line('m21 40 17 4-17 5 17 5-17 5', INK, 1.4) +
      box(14, 56, 32, 6, 2, '#77989b') +
      line('M25 13h9m-11 7h11', CREAM, 3)),
    () => group('rotate(-10 32 32)',
      p('M24 18V9h17v9', 'none', '#d8c69d', 5) +
      box(8, 18, 48, 38, 7, '#c89572') +
      p('M10 38h44v11q0 6-6 6H16q-6 0-6-6Z', '#a36f5c', 'none') +
      box(7, 18, 50, 14, 4, '#e8c09a') +
      box(21, 27, 22, 24, 4, '#f9e7bd') +
      p('M29 31h6v5h5v6h-5v5h-6v-5h-5v-6h5Z', '#c97070', 'none') +
      circle(14, 25, 2, '#fff5d9', 'none') + circle(50, 25, 2, '#fff5d9', 'none')),
    () => group('rotate(-22 32 32)',
      p('M10 11h15v24q0 8 8 8t8-8V11h15v25q0 22-23 22T10 36Z', '#ca7982') +
      p('M33 44q8-1 8-9V11h15v25q0 22-23 22Z', '#9f5d78', 'none') +
      box(9, 10, 17, 11, 2, '#d1ddd5') + box(40, 10, 17, 11, 2, '#d1ddd5') +
      line('M16 26v10q0 12 10 15', '#f3b29c', 3)) +
      p('m31 3 7 6-4 10-9-6Z', '#ffda7d') +
      p('m47 5 7 5-4 8-6-7Z', '#ffedb7', 'none'),
    () => group('rotate(12 32 32)',
      box(24, 5, 16, 9, 2, '#d5dfbc') +
      box(15, 12, 34, 45, 6, '#d6ac71') +
      p('M35 14h6q6 0 6 6v29q0 6-6 6h-6Z', '#ac7f5a', 'none') +
      box(20, 20, 24, 29, 4, '#435e6c') +
      p('m34 23-11 15h9l-4 11 15-20h-9l5-6Z', '#ffe199', 'none') +
      line('M22 16h10', '#ffedc1', 3)) + shine(54, 9, 4),
  ],
];

/** Twenty-four distinct inventory illustrations, indexed like ITEMS[row][col]. */
export function itemIcon(row, col) {
  const illustration = items[row]?.[col] || items[0][0];
  return shell(shadow + illustration());
}
