import { $, $$, pages } from './site.js';

const html = document.documentElement;
if (html.classList.contains('film-ok')) {
  const go = () => import('./3d/film.js').then(m => m.film()).catch(e => { console.error(e); html.classList.remove('film-ok', 'filming'); });
  document.readyState === 'complete' ? go() : addEventListener('load', go);
}

/* What is burning? Pick one with a press or the arrow keys */
const tabs = $$('.burn-tabs button'), pick = (i, focus) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#' + t.getAttribute('aria-controls')).classList.toggle('on', i === j); }); if (focus) tabs[i].focus(); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }; });

/* The range: drag it along with the mouse. Fingers and trackpads scroll it as they would anything else. */
const row = $('.stands-w'); let held = null, moved = 0;
row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; held = { x: e.clientX, at: row.scrollLeft, v: 0, l: e.clientX }; moved = 0; });
addEventListener('pointermove', e => { if (!held) return; const d = e.clientX - held.x; moved = Math.max(moved, Math.abs(d)); if (moved > 5) row.classList.add('held'); held.v = held.v * .6 + (held.l - e.clientX) * .4; held.l = e.clientX; row.scrollLeft = held.at - d; }, { passive: true });
addEventListener('pointerup', () => { if (!held) return; let v = held.v; held = null; setTimeout(() => row.classList.remove('held')); let l = performance.now(); const glide = t => { const f = Math.min(3, Math.max(0, (t - l) / 16.7)); l = t; if (held || Math.abs(v) < .4) return; row.scrollLeft += v * f; v *= .94 ** f; requestAnimationFrame(glide); }; requestAnimationFrame(glide); });
row.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true); row.addEventListener('dragstart', e => e.preventDefault());

/* A quick count */
const area = $('#q-area'), out = $('.quick-n'), per = { low: 300, mid: 150, high: 100 }; let floor;
const sum = () => { const a = +area.value, r = $('input[name=q-risk]:checked').value, n = Math.max(a < 100 ? 1 : 2, Math.ceil(a / per[r])); $('.quick-a').textContent = a.toLocaleString('en-IN'); out.textContent = n; floor?.set(a, n); $('.quick-go').href = `${pages}plan.html?area=${a}&risk=${r}#count`; };
area.oninput = sum; $$('input[name=q-risk]').forEach(i => { i.onchange = sum; }); sum();
// Built once the extinguisher is ready and nobody is waiting, so scrolling to it costs nothing.
if (html.classList.contains('film-ok')) addEventListener('film', () => (window.requestIdleCallback || setTimeout)(() => import('./3d/count.js').then(m => m.count($('.quick-gl'))).then(f => { floor = f; sum(); }).catch(console.error)), { once: true });
