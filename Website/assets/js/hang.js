// A tag on a cord. Take hold of it anywhere and it swings, throws and settles like the real thing. A tap turns it over.
// The cord is a short rope of links worked out sixty times a second whatever the screen, and drawn in between, so it is smooth on any of them.
import { still } from './site.js';
export function hang({ host, tag, cord, flip }) {
  const N = 7; let pt = null, L = 1, C = 1, ax = 0, ay = 0, cx = 0, cy = 0, drag = null, raf = 0, last = 0, owed = 0, quiet = 0, seen = true;
  const set = a => {
    tag.style.transform = ''; const h = host.getBoundingClientRect(), r = tag.getBoundingClientRect(); cx = ax = r.left + r.width / 2 - h.left; cy = r.top - h.top + 26; ay = -Math.max(8, h.top + scrollY - (document.querySelector('.top')?.offsetHeight || 0)); if (cy - ay > 420) ay = cy - 74; /* Below a form, as on a phone, it hangs from just above itself. */ L = (cy - ay) / N; C = r.height * .5;
    pt = Array.from({ length: N + 2 }, (_, i) => { const d = i <= N ? i * L : N * L + C, x = ax + Math.sin(a) * d, y = ay + Math.cos(a) * d; return { x, y, ox: x, oy: y, px: x, py: y }; });
  };
  const step = () => {
    pt.forEach((p, i) => { p.px = p.x; p.py = p.y; if (!i) return; const vx = (p.x - p.ox) * .976, vy = (p.y - p.oy) * .976; p.ox = p.x; p.oy = p.y; p.x += Math.max(-40, Math.min(40, vx)); p.y += Math.max(-40, Math.min(40, vy)) + (i > N ? 1.5 : .6); });
    const A = pt[N], B = pt[N + 1]; if (drag?.x != null) { const dx = drag.x - (A.x + B.x) / 2, dy = drag.y - (A.y + B.y) / 2; A.x += dx; A.y += dy; B.x += dx; B.y += dy; }
    for (let k = 0; k < 14; k++) { for (let i = 0; i <= N; i++) { const a = pt[i], b = pt[i + 1], ex = b.x - a.x, ey = b.y - a.y, l = Math.hypot(ex, ey) || 1, f = (l - (i === N ? C : L)) / l; if (!i) { b.x -= ex * f; b.y -= ey * f; } else { a.x += ex * f * .5; a.y += ey * f * .5; b.x -= ex * f * .5; b.y -= ey * f * .5; } } pt[0].x = ax; pt[0].y = ay; }
  };
  const draw = k => {
    const at = p => [p.px + (p.x - p.px) * k, p.py + (p.y - p.py) * k], q = pt.map(at), [A, B] = [q[N], q[N + 1]], sway = pt[N].x - pt[N].ox, a = Math.atan2(A[0] - B[0], B[1] - A[1]), rest = !drag && Math.abs(a) < .002 && Math.abs(sway) < .03 && Math.abs(A[1] - cy) < .6;
    tag.style.transform = rest ? '' : `translate3d(${(A[0] - cx).toFixed(2)}px,${(A[1] - cy).toFixed(2)}px,0) rotate(${a.toFixed(4)}rad)`;
    let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`; for (let i = 1; i < N; i++) d += `Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`; cord.setAttribute('d', d + `L${A[0].toFixed(1)} ${A[1].toFixed(1)}`); return rest;
  };
  const frame = t => { raf = 0; owed += Math.min(.1, last ? (t - last) / 1000 : 1 / 60); last = t; let n = 0; while (owed >= 1 / 60 && n++ < 4) { step(); owed -= 1 / 60; } quiet = draw(Math.min(1, owed * 60)) ? quiet + 1 : 0; if (seen && quiet < 40) raf = requestAnimationFrame(frame); else last = 0; };
  const wake = () => { quiet = 0; if (!raf && pt && !still && seen && !document.hidden) raf = requestAnimationFrame(frame); };
  const again = a => { set(still ? 0 : a); draw(1); wake(); };
  const spot = e => { const h = host.getBoundingClientRect(); return [e.clientX - h.left, e.clientY - h.top]; };
  tag.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; if (e.pointerType === 'mouse') e.preventDefault(); const [x, y] = spot(e), A = pt[N], B = pt[N + 1]; drag = { sx: e.clientX, sy: e.clientY, m: 0, gx: x - (A.x + B.x) / 2, gy: y - (A.y + B.y) / 2 }; tag.setPointerCapture(e.pointerId); });
  tag.addEventListener('pointermove', e => { if (!drag) return; drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy)); if (still || drag.m < 6) return; const [x, y] = spot(e); drag.x = x - drag.gx; drag.y = y - drag.gy; tag.classList.add('held'); wake(); });
  for (const n of ['pointerup', 'pointercancel']) tag.addEventListener(n, () => { if (!drag) return; const tap = drag.m < 6 && n === 'pointerup'; drag = null; tag.classList.remove('held'); if (tap) flip(); wake(); });
  tag.addEventListener('keydown', e => { if (e.target === tag && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } }); tag.addEventListener('dragstart', e => e.preventDefault());
  let w = 0, tm = 0; new ResizeObserver(() => { if (Math.abs(host.clientWidth - w) < 1) return; w = host.clientWidth; clearTimeout(tm); tm = setTimeout(() => again(0), 80); }).observe(host); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(host); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  document.fonts.ready.then(() => again(.13));
  return { nudge(v) { if (!pt || still) return; pt[N].ox -= v; pt[N + 1].ox -= v * 1.7; wake(); } };
}
