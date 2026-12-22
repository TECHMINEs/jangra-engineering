// A conveyor of extinguishers. Each one hangs from its hook and swings with the real pull of the line.
import { $, $$, T, still } from './site.js';
const line = $('.line-in'), wrap = $('.hangers'), url = new URL(location.href), read = n => $(`.filters input[name=${n}]:checked`).value;
for (const n of ['c', 'g']) { const v = url.searchParams.get(n), i = v && $(`.filters input[name=${n}][value="${CSS.escape(v)}"]`); if (i) i.checked = true; }
const items = $$('.pcard', wrap).map((el, i) => ({ el, pic: $('.pcard-pic', el), i, slot: i, at: i, a: 0, w: 0, fall: 0, on: true, x: 0 }));
let W, H, gap, off = 0, vel = 0, held = null, moved = 0, run = false, last = 0, on = false, vis = items.length, dash = 0, drift = still ? 0 : 42, small = false;
const rails = $$('.rail path'), top = x => H * .075 + Math.sin(x / W * 5.2 + 1.1) * H * .034 + 14;
const size = () => {
  const w0 = W; W = line.clientWidth; H = line.clientHeight; small = W < 640; drift = still || small ? 0 : 42; gap = Math.max(small ? W * .7 : 290, (W + 260) / items.length); if (small && w0 !== W) off = (W - gap) / 2; const ph = small ? Math.max(170, Math.min(H - (document.documentElement.lang === 'hi' ? 262 : 240), W * .82)) : Math.max(210, Math.min(H * .6, H - (document.documentElement.lang === 'hi' ? 306 : 292), 560)); wrap.style.setProperty('--gap', gap + 'px'); wrap.style.setProperty('--ph', ph + 'px');
  let d = ''; for (let x = -40; x <= W + 40; x += 20) d += (d ? 'L' : 'M') + x + ' ' + top(x).toFixed(1); rails.forEach(p => p.setAttribute('d', d)); kick();
};
const loops = () => vis * gap >= W + gap * .9;
const filter = () => {
  const c = read('c'), g = read('g'); let n = 0; const mid = items.filter(i => i.on).length;
  items.forEach(k => { const d = k.el.dataset, ok = (!c || d.classes.includes(c)) && (!g || d.gas === g); if (ok && !k.on) { k.fall = 0; k.drop = -H * .9; k.w = 1.4; } if (!ok && k.on) { k.fv = -260; k.w = (Math.random() - .5) * 5; } k.on = ok; k.el.inert = !ok; if (ok) k.slot = n++; });
  vis = n; if (!loops()) { const want = (W - vis * gap) / 2; off = off % (vis * gap || 1); target = want; } else target = null;
  $('.shelf-n').textContent = c || g ? (n ? `${n} ${n === 1 ? T('fits') : T('fit')}` : T('Nothing in the range fits both. Try “Either”.')) : '';
  c ? url.searchParams.set('c', c) : url.searchParams.delete('c'); g ? url.searchParams.set('g', g) : url.searchParams.delete('g'); history.replaceState(null, '', url); kick();
};
let target = null;
const kick = () => { if (!run && on) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
function tick(t) {
  if (!on || document.hidden) { run = false; return; } const dt = Math.min(.04, (t - last) / 1000); last = t; const was = vel;
  if (!held) { if (target != null) { vel += ((target - off) * 26 - vel * 8) * dt; } else if (small && Math.abs(vel) < 520) { const mid = (W - gap) / 2, goal = mid + Math.round((off + vel * .12 - mid) / gap) * gap; vel += ((goal - off) * 90 - vel * 17) * dt; if (Math.abs(goal - off) < .3 && Math.abs(vel) < 2) { off = goal; vel = 0; } } else { const cruise = hover ? 0 : -drift; vel += (cruise - vel) * (1 - Math.exp(-(small ? 3.2 : 1.7) * dt)); } off += vel * dt; }
  const acc = Math.max(-5200, Math.min(5200, (vel - was) / Math.max(dt, .008))), L = vis * gap, loop = loops(); let busy = held || drift || Math.abs(vel) > 1;
  dash = (dash + vel * dt) % 36; rails[2].style.strokeDashoffset = -dash;
  for (const k of items) {
    k.at += (k.slot - k.at) * (1 - Math.exp(-7 * dt)); let x = k.at * gap + off; if (loop) x = ((x + gap) % L + L) % L - gap; const c = x + gap / 2;
    // Hanging weight: gravity pulls it straight, the line drags it back, the slope of the rail tips it.
    const slope = (top(c + 6) - top(c - 6)) / 12; k.w += (-Math.sin(k.a) * 46 - k.w * 1.5 + acc * .0052 * (1 + .12 * (k.i % 3)) - slope * vel * .012) * dt; k.a += k.w * dt; k.a = Math.max(-.9, Math.min(.9, k.a));
    if (k.on) { if (k.drop < 0) { k.drop += (0 - k.drop) * (1 - Math.exp(-6 * dt)); if (k.drop > -.5) k.drop = 0; busy = true; } k.fall = 0; } else if (k.fall < H * 1.6) { k.fv += 2600 * dt; k.fall += k.fv * dt; k.a += k.w * dt; busy = true; }
    if (Math.abs(k.w) + Math.abs(k.a) > .004) busy = true;
    k.x = x; k.el.style.transform = `translate3d(${x.toFixed(1)}px,${(top(c) + 62 + (k.drop || 0) + k.fall).toFixed(1)}px,0)`; k.el.style.visibility = k.fall > H * 1.4 || x > W + 60 || x < -gap - 60 ? 'hidden' : ''; k.pic.style.transform = `rotate(${k.a.toFixed(4)}rad)`;
  }
  if (busy) requestAnimationFrame(tick); else run = false;
}
let hover = false; wrap.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; }); wrap.addEventListener('pointerleave', () => { hover = false; kick(); });
wrap.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.cmp')) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; kick(); });
addEventListener('pointermove', e => {
  if (!held || e.pointerId !== held.id) { // Brushing past one sets it swinging.
    if (e.pointerType === 'mouse' && on && Math.abs(e.movementX) > 3) { const r = line.getBoundingClientRect(), y = e.clientY - r.top, x = e.clientX - r.left; if (y > 60 && y < H * .8) for (const k of items) if (k.on && Math.abs(x - k.x - gap / 2) < 60) { k.w += Math.max(-.5, Math.min(.5, -e.movementX * .012)); kick(); } } return;
  }
  const dx = e.clientX - held.x, n = performance.now(), dt = Math.max(.008, (n - held.t) / 1000); moved += Math.abs(dx); if (moved > 6) wrap.classList.add('held'); off += dx; vel = vel * .5 + dx / dt * .5; vel = Math.max(-3000, Math.min(3000, vel)); held.x = e.clientX; held.t = n;
}, { passive: true });
const drop = () => { held = null; wrap.classList.remove('held'); kick(); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
wrap.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); moved = 0; } }, true); wrap.addEventListener('dragstart', e => e.preventDefault());
wrap.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); vel -= e.deltaX * 6; vel = Math.max(-3000, Math.min(3000, vel)); kick(); } }, { passive: false });
wrap.addEventListener('focusin', e => { const k = items.find(i => i.el.contains(e.target)); if (!k || !e.target.matches(':focus-visible')) return; hover = true; wrap.scrollLeft = 0; off += W / 2 - gap / 2 - k.x; kick(); }); wrap.addEventListener('focusout', () => { hover = false; kick(); });
$('.filters').addEventListener('change', filter); new IntersectionObserver(([e]) => { on = e.isIntersecting; kick(); }).observe(line); document.addEventListener('visibilitychange', kick);
new ResizeObserver(size).observe(line); size(); filter(); items.forEach(k => { k.at = k.slot; k.drop = still ? 0 : -H * (.8 + k.i * .16); });
