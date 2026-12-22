// A card to keep after the six practice fires: a picture, made on the visitor's own device.
import { T, lang, toast } from './site.js';
import { logo, howStrip } from './labels.js';
const W = 1200, H = 1500, HEAD = `Khand, "Arial Narrow", sans-serif`, TEXT = `Hind, Arial, sans-serif`, DOT = { good: '#0f7d34', half: '#ff8a00', bad: '#d6200f' };
export async function card({ name, results, score, max }) {
  await Promise.all(['700 80px Khand', '600 40px Khand', '500 30px Hind'].map(f => document.fonts.load(f, 'Aअ'))); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), good = results.filter(r => r.r === 'good').length;
  const say = (s, x, y, size, { w = 700, f = HEAD, fill = '#14120f', align = 'left', max: m } = {}) => { g.font = `${w} ${size}px ${f}`; g.fillStyle = fill; g.textAlign = align; g.fillText(s, x, y, m); };
  g.fillStyle = '#ffde00'; g.fillRect(0, 0, W, H); g.fillStyle = '#d6200f'; g.fillRect(0, 0, W, 330); g.textBaseline = 'alphabetic';
  say(T('Fire practice'), 70, 165, 130, { fill: '#fff', max: 720 }); say(new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), 70, 250, 56, { w: 600, fill: '#fff', max: 720 }); const l = logo(560); g.drawImage(l, W - 70 - 280, 52, 280, 280 * l.height / l.width);
  say(name || T('Your name'), 70, 470, 110, { max: W - 140 }); say(`${good} / 6`, 70, 690, 210); say(T('fires put out the right way'), 480, 640, 52, { w: 600, max: W - 550 }); say(`${score} ${T('points')}`, 480, 700, 46, { w: 500, f: TEXT, max: W - 550 });
  results.forEach((r, i) => { const y = 770 + i * 68; g.fillStyle = '#14120f'; g.fillRect(70, y, W - 140, 4); g.fillStyle = DOT[r.r] || DOT.bad; g.beginPath(); g.arc(96, y + 38, 18, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#14120f'; g.stroke(); say(T(r.t), 140, y + 52, 38, { w: 500, f: TEXT, max: W - 220 }); });
  const s = howStrip('ps'); g.drawImage(s, 70, 1205, W - 140, (W - 140) * s.height / s.width); say(T('Practice on a screen. It does not replace training with a real extinguisher.'), 70, 1430, 30, { w: 500, f: TEXT, max: W - 140 });
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
export async function keep(data) {
  const b = await card(data), file = new File([b], 'fire-practice.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === `AbortError`) return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(T('Saved'));
}
