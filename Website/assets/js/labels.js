// The printed labels, drawn from the firm's own artwork. Each function returns a canvas.
import { OVAL, JANGRA, FIRE } from './mark.js';

const BLUE = '#0a3f8f', RED = '#d6200f', YELLOW = '#ffe100', OCHRE = '#f7b500', INK = '#14120f';
const HEAD = 'Khand, "Arial Narrow", sans-serif', TEXT = 'Hind, Arial, sans-serif';

const sheet = (w, h, scale = 1) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const g = c.getContext('2d');
  g.scale(scale, scale);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  return [c, g];
};

function text(g, s, x, y, size, { font = HEAD, weight = 700, fill = INK, align = 'center', max } = {}) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = fill; g.textAlign = align;
  max ? g.fillText(s, x, y, max) : g.fillText(s, x, y);
}

function wrap(g, s, x, y, width, line, size) {
  g.font = `500 ${size}px ${TEXT}`; g.fillStyle = INK; g.textAlign = 'left';
  let row = '';
  for (const word of s.split(' ')) {
    if (g.measureText(row + word).width > width && row) { g.fillText(row, x, y); y += line; row = ''; }
    row += word + ' ';
  }
  g.fillText(row, x, y);
  return y + line;
}

function oval(g, x, y, width, ink, paper) {
  g.save();
  g.translate(x, y); g.scale(width / 1690, width / 1690); g.translate(-828, -521);
  const o = new Path2D(OVAL);
  g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = ink; g.lineWidth = 96; g.stroke(o); g.fill(o);
  g.strokeStyle = paper; g.lineWidth = 19; g.stroke(o);
  g.fillStyle = paper; g.fill(new Path2D(JANGRA), 'evenodd');
  g.restore();
}

export function logo(px = 1024) {
  const [c, g] = sheet(754, 658, px / 754);
  g.translate(-62, -116);
  const tilt = () => { g.translate(548, 297); g.rotate(-Math.PI / 6); g.scale(1 / 3, 1 / 3); g.translate(-828, -520); };
  const o = new Path2D(OVAL);
  g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#fff';
  g.fillRect(66, 398, 746, 372);
  g.save(); tilt(); g.lineWidth = 156; g.stroke(o); g.restore();
  g.strokeStyle = g.fillStyle = BLUE; g.lineWidth = 4; g.strokeRect(80, 412, 718, 344); g.fillRect(100, 432, 678, 305);
  g.fillStyle = '#fff'; g.fill(new Path2D(FIRE), 'evenodd');
  g.save(); tilt();
  g.strokeStyle = '#fff'; g.lineWidth = 144; g.stroke(o);
  g.fillStyle = g.strokeStyle = BLUE; g.lineWidth = 96; g.stroke(o); g.fill(o);
  g.strokeStyle = '#fff'; g.lineWidth = 17; g.stroke(o);
  g.fillStyle = '#fff'; g.fill(new Path2D(JANGRA), 'evenodd');
  g.restore();
  return c;
}

// Small figures for "Method of operation".
function flame(g, x, y, s) {
  g.fillStyle = RED; g.beginPath();
  g.moveTo(x, y - s); g.quadraticCurveTo(x + s * .75, y - s * .2, x + s * .5, y + s * .4); g.quadraticCurveTo(x, y + s * .75, x - s * .5, y + s * .4);
  g.quadraticCurveTo(x - s * .7, y, x - s * .3, y - s * .35); g.quadraticCurveTo(x - s * .15, y - s * .1, x, y - s); g.fill();
}
function cylinder(g, x, y, s) {
  g.fillStyle = RED; g.beginPath(); g.roundRect(x - s * .25, y - s * .5, s * .5, s * 1.1, s * .16); g.fill();
  g.fillStyle = INK; g.fillRect(x - s * .1, y - s * .7, s * .2, s * .2); g.fillRect(x - s * .1, y - s * .84, s * .5, s * .1); g.fillRect(x - s * .1, y - s * .7, s * .42, s * .07);
  g.strokeStyle = INK; g.lineWidth = s * .07; g.beginPath(); g.moveTo(x - s * .1, y - s * .62); g.quadraticCurveTo(x - s * .6, y - s * .6, x - s * .4, y + s * .3); g.stroke();
}
function person(g, x, y, s) {
  g.fillStyle = INK; g.beginPath(); g.arc(x, y - s * .85, s * .17, 0, 7); g.fill();
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = s * .24;
  g.beginPath(); g.moveTo(x, y - s * .5); g.lineTo(x + s * .05, y + s * .02); g.stroke(); g.lineWidth = s * .16;
  g.beginPath(); g.moveTo(x + s * .05, y); g.lineTo(x - s * .22, y + s * .68); g.moveTo(x + s * .05, y); g.lineTo(x + s * .32, y + s * .68); g.moveTo(x, y - s * .5); g.lineTo(x - s * .45, y - s * .25); g.stroke();
}
function method(g, x, y, w, h, steps) {
  const n = steps.length, cw = w / n;
  steps.forEach(([art, words], i) => {
    const l = x + cw * i + 5, cx = l + cw / 2 - 5;
    g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(l, y, cw - 10, h);
    g.fillStyle = RED; g.beginPath(); g.arc(l + 20, y + 20, 14, 0, 7); g.fill(); text(g, i + 1, l + 20, y + 22, 21, { fill: '#fff' });
    const cy = y + h * .4, s = h * .34;
    if (art === 'gauge') { g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, s * .72, 0, 7); g.stroke(); g.strokeStyle = '#128a35'; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, s * .5, -2, -1.1); g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - s * .48); g.stroke(); }
    if (art === 'hold') cylinder(g, cx, cy + 6, s);
    if (art === 'aim' || art === 'sweep') { flame(g, cx - s * 1.05, cy + s * .35, s * .55); person(g, cx + s * .8, cy, s * .9); g.strokeStyle = INK; g.lineWidth = 2.5; const k = art === 'sweep' ? 3 : 1; for (let j = 0; j < k; j++) { g.beginPath(); g.moveTo(cx + s * .32, cy - s * .2); g.lineTo(cx - s * .5, cy + s * (.35 + (j - (k - 1) / 2) * .28)); g.stroke(); } }
    if (art === 'strike') { cylinder(g, cx, cy + 10, s); g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy - s * 1.35); g.lineTo(cx, cy - s * .95); g.moveTo(cx - 10, cy - s * 1.1); g.lineTo(cx, cy - s * .93); g.lineTo(cx + 10, cy - s * 1.1); g.stroke(); }
    words.forEach((t, j) => text(g, t, cx, y + h * .78 + j * 14, 13.5, { font: TEXT, weight: 600, max: cw - 18 }));
  });
}

function marks(g, letters, x, y, s, gap, words) {
  const all = { A: 'Wood, paper, cloth', B: 'Oil, petrol, paint', C: 'Gas under pressure', E: 'Electrical fires' };
  letters.split('').forEach((k, i) => {
    const cx = x + (i - (letters.length - 1) / 2) * gap;
    g.fillStyle = BLUE; g.fillRect(cx - s / 2, y - s / 2, s, s);
    g.fillStyle = '#fff';
    if (k === 'A') { g.beginPath(); g.moveTo(cx, y - s * .44); g.lineTo(cx + s * .45, y + s * .42); g.lineTo(cx - s * .45, y + s * .42); g.fill(); text(g, 'A', cx, y + s * .17, s * .58, { fill: BLUE, font: TEXT }); }
    if (k === 'B') text(g, 'B', cx, y + s * .08, s * 1.02, { fill: '#fff', font: TEXT });
    if (k === 'C') { g.beginPath(); g.arc(cx, y, s * .43, 0, 7); g.fill(); text(g, 'C', cx, y + s * .07, s * .78, { fill: BLUE, font: TEXT }); }
    if (k === 'E') { g.beginPath(); [[.34, -.42], [-.12, -.05], [.04, .02], [-.36, .43], [.16, .1], [0, .03]].forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](cx + a * s, y + b * s)); g.fill(); }
    if (words) text(g, all[k], cx, y + s * .5 + 17, 16, { font: TEXT, weight: 600, max: gap - 6 });
  });
}

const PRESS = [['gauge', ['Check the needle', 'is in the green']], ['hold', ['Hold upright, pull', 'the pin, squeeze']], ['aim', ['Aim at the base', 'of the fire']], ['sweep', ['Sweep from', 'side to side']]];
const STRIKE = [['strike', ['Remove the clip,', 'strike the knob']], ['hold', ['Hold upright,', 'open the nozzle']], ['aim', ['Aim at the base', 'and sweep']]];

// The long yellow label on the stored pressure models.
export function wrapLabel({ letters = 'ABCE', title = 'DRY POWDER', klass = 'CLASS A B C', px = 2400 } = {}) {
  const [c, g] = sheet(1500, 560, px / 1500);
  g.fillStyle = YELLOW; g.fillRect(0, 0, 1500, 560);
  g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(14, 14, 1472, 532);
  g.lineWidth = 5; g.beginPath(); g.moveTo(372, 14); g.lineTo(372, 546); g.moveTo(1130, 14); g.lineTo(1130, 546); g.stroke();
  let y = 48;
  for (const [h, b] of [['Recharge after use', 'Turn the extinguisher upside down and press the lever to release all pressure. Remove and clean the valve and nozzle. Fill with the right quantity of powder, refit the valve, and pressurise with dry nitrogen until the needle stands in the green. Refit the locking pin.'], ['Maintenance', 'Check the pressure gauge periodically. If it reads below the required value, recharge. Make sure the nozzle is clear and the locking pin is in position.'], ['Precaution', 'Do not rely on a partially used or discharged extinguisher.']]) {
    text(g, h, 193, y, 29, { fill: RED }); y = wrap(g, b, 34, y + 27, 322, 20.5, 16.5) + 11;
  }
  text(g, 'For use on fires involving', 751, 46, 29, { fill: RED });
  marks(g, letters, 751, 142, 132, 172, true);
  text(g, 'Method of operation', 751, 268, 30, { fill: RED });
  method(g, 384, 294, 734, 236, PRESS);
  oval(g, 1308, 88, 286, RED, YELLOW);
  text(g, title, 1308, 172, 47); text(g, 'FIRE EXTINGUISHER', 1308, 213, 43, { max: 320 }); text(g, klass, 1308, 253, 37); text(g, 'STORED PRESSURE TYPE', 1308, 288, 28);
  g.lineWidth = 2.5; g.strokeRect(1235, 312, 228, 36); g.strokeRect(1235, 356, 228, 36);
  text(g, 'Sl. No.', 1150, 331, 21, { align: 'left', font: TEXT, weight: 500 }); text(g, 'Capacity', 1150, 375, 21, { align: 'left', font: TEXT, weight: 500, max: 80 });
  g.lineWidth = 5; g.beginPath(); g.moveTo(1130, 408); g.lineTo(1486, 408); g.stroke();
  text(g, 'Manufactured by', 1308, 430, 20, { font: TEXT, weight: 500 }); text(g, 'JANGRA ENGINEERING WORKS', 1308, 458, 34, { fill: RED, max: 330 });
  text(g, '4/1, New Rohtak Road,', 1308, 485, 19, { font: TEXT, weight: 500 }); text(g, 'Anand Parbat Industrial Area,', 1308, 506, 19, { font: TEXT, weight: 500 }); text(g, 'New Delhi 110005', 1308, 527, 19, { font: TEXT, weight: 500 });
  return c;
}

// The upright oval label on the cartridge models.
export function ovalLabel({ letters = 'ABC', title = 'DRY POWDER EXTINGUISHER', sub = 'Gas cartridge type', head = INK, px = 1000 } = {}) {
  const [c, g] = sheet(600, 880, px / 600);
  const el = (a, b) => { g.beginPath(); g.ellipse(300, 440, a, b, 0, 0, 7); };
  g.fillStyle = OCHRE; el(298, 438); g.fill();
  g.save(); el(282, 421); g.clip();
  g.fillStyle = head; g.fillRect(0, 0, 600, 232);
  g.fillStyle = INK; g.fillRect(0, 472, 600, 46);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 5; el(282, 421); g.stroke();
  oval(g, 300, 142, 344, head, OCHRE);
  text(g, title, 300, 262, 40, { max: 480 }); text(g, sub, 300, 297, 25, { font: TEXT, weight: 600 });
  const cx = letters.length, gap = cx > 2 ? 158 : 176;
  letters.split('').forEach((k, i) => {
    const x = 300 + (i - (cx - 1) / 2) * gap, y = 394;
    if (k === 'A') { g.beginPath(); g.moveTo(x, y - 72); g.lineTo(x + 76, y + 62); g.lineTo(x - 76, y + 62); g.closePath(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); text(g, 'A', x, y + 24, 86, { font: TEXT }); }
    if (k === 'B') { g.fillStyle = BLUE; g.fillRect(x - 62, y - 62, 124, 124); text(g, 'B', x, y + 9, 126, { fill: '#fff', font: TEXT }); }
    if (k === 'C') { g.fillStyle = BLUE; g.beginPath(); g.arc(x, y, 65, 0, 7); g.fill(); text(g, 'C', x, y + 8, 112, { fill: '#fff', font: TEXT }); }
  });
  text(g, 'METHOD OF OPERATION', 300, 497, 34, { fill: OCHRE });
  method(g, 76, 532, 448, 152, STRIKE);
  text(g, 'Recharge immediately after use', 300, 710, 25, { fill: RED });
  text(g, 'Manufactured by', 300, 742, 17, { font: TEXT, weight: 500 }); text(g, 'JANGRA ENGINEERING WORKS', 300, 766, 28);
  text(g, 'Anand Parbat Industrial Area', 300, 791, 17, { font: TEXT, weight: 500 }); text(g, 'New Delhi 110005', 300, 811, 17, { font: TEXT, weight: 500 });
  return c;
}

export function endUp(px = 768) {
  const [c, g] = sheet(700, 210, px / 700);
  const path = () => { g.beginPath(); g.moveTo(60, 176); g.quadraticCurveTo(16, 164, 26, 122); g.quadraticCurveTo(52, 70, 130, 48); g.quadraticCurveTo(350, -6, 570, 48); g.quadraticCurveTo(648, 70, 674, 122); g.quadraticCurveTo(684, 164, 640, 176); g.quadraticCurveTo(350, 112, 60, 176); g.closePath(); };
  g.lineJoin = 'round'; path(); g.strokeStyle = YELLOW; g.lineWidth = 34; g.stroke(); g.fillStyle = YELLOW; g.fill(); g.strokeStyle = RED; g.lineWidth = 9; g.stroke();
  const s = 'KEEP THIS END UP'; g.font = `700 82px ${HEAD}`; g.fillStyle = RED;
  const total = g.measureText(s).width, R = 900; let at = -total / 2;
  for (const ch of s) { const w = g.measureText(ch).width, a = (at + w / 2) / R; g.save(); g.translate(350 + Math.sin(a) * R, 92 + R - Math.cos(a) * R); g.rotate(a); g.fillText(ch, 0, 0); g.restore(); at += w; }
  return c;
}

export function gauge(px = 512) {
  const [c, g] = sheet(200, 200, px / 200);
  g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(100, 100, 100, 0, 7); g.fill();
  const arc = (a, b, col) => { g.strokeStyle = col; g.lineWidth = 20; g.beginPath(); g.arc(100, 100, 68, a, b); g.stroke(); };
  arc(Math.PI * .83, Math.PI * 1.3, RED); arc(Math.PI * 1.3, Math.PI * 1.7, '#128a35'); arc(Math.PI * 1.7, Math.PI * 2.17, RED);
  text(g, 'RECHARGE', 62, 138, 15, { fill: INK, max: 60 }); text(g, 'OVER', 142, 138, 15); text(g, 'JANGRA', 100, 164, 20, { fill: BLUE });
  return c;
}

export function cartridgeLabel(px = 512) {
  const [c, g] = sheet(400, 460, px / 400);
  g.fillStyle = '#f36a1d'; g.fillRect(0, 0, 400, 460);
  oval(g, 200, 70, 230, '#fff', '#c8300c');
  text(g, 'CO₂ GAS CARTRIDGE', 200, 156, 44, { fill: '#fff', max: 370 });
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  ['Full mass', 'Empty mass', 'Mass of gas', 'Date filled'].forEach((t, i) => { g.strokeRect(20, 190 + i * 46, 360, 46); text(g, t, 36, 214 + i * 46, 24, { fill: '#fff', align: 'left', font: TEXT, weight: 500 }); });
  text(g, 'Jangra Engineering Works', 200, 402, 26, { fill: '#fff', font: TEXT, weight: 600, max: 370 }); text(g, 'New Delhi 110005', 200, 432, 22, { fill: '#fff', font: TEXT, weight: 500 });
  return c;
}

// Just the pictures of how to use one, for the wall notice, where the words sit underneath in either language.
export function howStrip(kind) {
  const steps = (kind === 'pc' ? STRIKE : PRESS).map(([art]) => [art, []]), [c, g] = sheet(steps.length * 200, 128, 2);
  method(g, 0, 2, steps.length * 200, 166, steps); g.fillStyle = INK; steps.forEach((_, i) => g.fillRect(i * 200 + 4, 125, 192, 2.5)); return c;
}
