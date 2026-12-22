import { $, $$, T, still, sound, whenNear } from './site.js';
import { wrapLabel } from './labels.js';
import { flame } from './flame.js';
/* The fire triangle. The flame is redrawn every frame from a few moving points. */
const off = new Set(), say = $('.tri-s'), WHY = { heat: 'That is what water does. It soaks up the heat faster than the fire can make it.', fuel: 'That is what shutting the gas valve does. Nothing left to burn.', air: 'That is what foam and a pan lid do. Powder also breaks the burning itself.' };
let size = 1, v = 0, on = true, raf; const paths = [$('.f1'), $('.f2'), $('.f3')], tri = $('.tri-g');
let was = 0;
const frame = t => { t /= 1000; const want = off.size ? 0 : 1, dt = Math.min(.03, Math.max(0, t - was) || .016); was = t; v += ((want - size) * 60 - v * 9) * dt; size = Math.max(0, size + v * dt); if (!want && size < .02) size = 0; [[230, 300, 0], [150, 190, 1], [78, 96, 2]].forEach(([w, h, s], i) => paths[i].setAttribute('d', size ? flame(320, 468, w * Math.min(1, size), h * size * (1 + Math.sin(t * 6 + i) * .03), t, s) : '')); raf = on && !still && (size || want) ? requestAnimationFrame(frame) : 0; };
const go = () => { if (still) { size = off.size ? 0 : 1; frame(1000); } else if (!raf) raf = requestAnimationFrame(frame); };
$$('.tri-b button').forEach(b => { b.onclick = () => { const k = b.dataset.side, had = off.has(k); off.clear(); if (!had) off.add(k); $$('.tri-b button').forEach(x => x.setAttribute('aria-pressed', off.has(x.dataset.side))); ['heat', 'fuel', 'air'].forEach(x => $('.s-' + x).classList.toggle('off', off.has(x))); say.textContent = had ? '' : T(WHY[k]); sound.click(had ? 1400 : 420, .06, .1); go(); }; });
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) go(); }).observe(tri); go();
/* Rows and columns light up */
const mx = $('.mx'), cells = $$('tbody tr', mx).map(r => $$('td', r));
mx.addEventListener('pointerover', e => { const c = e.target.closest('td,th'); if (!c) return; const r = c.closest('tr'), i = c.cellIndex - 1, row = $$('tbody tr', mx).indexOf(r); mx.classList.add('sel'); cells.forEach((l, y) => l.forEach((d, x) => d.classList.toggle('hot', c.tagName === 'TD' ? x === i && y === row : row >= 0 ? y === row : x === i))); if (c.tagName === 'TH' && row < 0 && i < 0) mx.classList.remove('sel'); });
mx.addEventListener('pointerleave', () => mx.classList.remove('sel'));
/* A magnifying glass over the real label */
whenNear($('.read'), async () => {
  await Promise.all(['700 20px Khand', '600 20px Hind', '500 20px Hind'].map(f => document.fonts.load(f, 'JANGRA'))); const art = wrapLabel({ px: 3600 }), c = $('.lab'), w = $('.lens-w'), lens = $('.lens'), lc = $('.lens canvas'), g = c.getContext('2d'), k = 2.4;
  c.width = Math.min(2400, art.width); c.height = Math.round(c.width * art.height / art.width); g.imageSmoothingQuality = 'high'; g.drawImage(art, 0, 0, c.width, c.height); const p = { x: .5, y: .3, tx: .5, ty: .3 }; let run;
  const draw = () => { const W = c.clientWidth, H = c.clientHeight, d = Math.min(300, Math.max(180, W * .24)), dp = Math.min(devicePixelRatio, 2); w.style.setProperty('--d', d + 'px'); if (lc.width !== Math.round(d * dp)) lc.width = lc.height = Math.round(d * dp); lens.style.transform = `translate(${p.x * W}px,${p.y * H}px)`; const s = art.width / W, sw = d / k * s, q = lc.getContext('2d'); q.fillStyle = '#d9dcdd'; q.fillRect(0, 0, lc.width, lc.height); q.imageSmoothingQuality = 'high'; q.drawImage(art, p.x * art.width - sw / 2, p.y * art.height - sw / 2, sw, sw, 0, 0, lc.width, lc.height); };
  let last = 0;
  const tick = t => { const f = 1 - Math.exp(-11 * Math.min(.05, (t - last) / 1000)); last = t; p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f; draw(); run = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > .0006 ? requestAnimationFrame(tick) : 0; }, to = (x, y) => { p.tx = x; p.ty = y; if (!run) { last = performance.now() - 16; run = requestAnimationFrame(tick); } };
  w.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); to(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))); }); $$('.lab-l button').forEach(b => { const f = () => { w.classList.add('on'); to(+b.dataset.x, +b.dataset.y); $$('.lab-l button').forEach(x => x.classList.toggle('on', x === b)); w.scrollTo({ left: b.dataset.x * c.clientWidth - w.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); }; b.onclick = f; b.onpointerenter = e => e.pointerType === 'mouse' && f(); }); new ResizeObserver(draw).observe(w); draw();
});
whenNear($('.five'), () => import('./five.js').then(m => m.five($('.five'))));
